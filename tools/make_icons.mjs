// 앱 아이콘 PNG 생성: index.html의 /*ICON_DRAW_BEGIN*/ ~ /*ICON_DRAW_END*/ 사이 drawAppIcon()을
// 헤드리스 Chrome 캔버스로 그려 icons/ 폴더에 저장합니다. 아이콘 그림을 바꾼 뒤 다시 실행하세요.
// 사용법: node tools/make_icons.mjs   (Google Chrome 설치 필요)
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
const draw = html.match(/\/\*ICON_DRAW_BEGIN\*\/([\s\S]*?)\/\*ICON_DRAW_END\*\//)[1];
const TARGETS = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-maskable-512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: false }
];

const PORT = 9338;
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'quoridor-icons-'))}`,
  '--no-first-run', '--no-default-browser-check', 'about:blank'
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let list;
  for (let i = 0; i < 50 && !list; i++) { try { list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); } catch { await sleep(200); } }
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pend = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
  const evaluate = (expression) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: 'Runtime.evaluate', params: { expression, returnByValue: true } })); });
  mkdirSync(join(ROOT, 'icons'), { recursive: true });
  for (const t of TARGETS) {
    const r = await evaluate(`(function(){ ${draw}; const cv = document.createElement('canvas'); cv.width = cv.height = ${t.size};
      drawAppIcon(cv.getContext('2d'), ${t.size}, ${t.maskable}); return cv.toDataURL('image/png'); })()`);
    const url = r.result?.result?.value;
    if (!url) throw new Error('그리기 실패: ' + JSON.stringify(r.result));
    writeFileSync(join(ROOT, 'icons', t.file), Buffer.from(url.split(',')[1], 'base64'));
    console.log('icons/' + t.file, t.size + 'px');
  }
  ws.close();
} finally { chrome.kill(); }
