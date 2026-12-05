// 사용법: node tools/e2e_online_test.mjs  (Google Chrome 설치 필요)
//        TURN_URL=turn:<루프백이 아닌 IP>:3478 node tools/e2e_online_test.mjs  → coturn(qtest/qpass)으로 중계 전용 연결까지 검증 (Chrome은 127.0.0.1 TURN을 쓰지 않음)
// 헤드리스 Chrome 2탭으로 실제 WebRTC 온라인 대국 E2E 검증 (CDP 직접 구동)
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FILE = 'file:///Users/yang-eunseog/Downloads/%EC%BF%BC%EB%A6%AC%EB%8F%84/index.html';
const PORT = 9337;
const TURN = process.env.TURN_URL || ''; // 예: TURN_URL=turn:192.168.0.10:3478 (사용자 qtest / 비밀번호 qpass)
const profile = mkdtempSync(join(tmpdir(), 'quoridor-e2e-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--disable-features=WebRtcHideLocalIpsWithMdns', '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files', 'about:blank'
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(path, method = 'GET') {
  for (let i = 0; i < 50; i++) {
    try { return await (await fetch(`http://127.0.0.1:${PORT}${path}`, { method })).json(); } catch { await sleep(200); }
  }
  throw new Error('CDP not reachable');
}

// 브라우저 수준 CDP (격리 컨텍스트 생성용)
let browserWs = null; let bId = 0; const bPend = new Map();
async function browserSend(method, params = {}) {
  if (!browserWs) {
    const v = await json('/json/version');
    browserWs = new WebSocket(v.webSocketDebuggerUrl);
    await new Promise((r) => browserWs.addEventListener('open', r));
    browserWs.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && bPend.has(m.id)) { bPend.get(m.id)(m); bPend.delete(m.id); } });
  }
  return new Promise((r) => { const i = ++bId; bPend.set(i, r); browserWs.send(JSON.stringify({ id: i, method, params })); });
}

// isolated=true: 별도 브라우저 컨텍스트(저장소 분리) = 다른 기기처럼 동작
async function openTab(url, isolated) {
  let wsUrl;
  if (isolated) {
    const ctx = await browserSend('Target.createBrowserContext');
    const tgt = await browserSend('Target.createTarget', { url, browserContextId: ctx.result.browserContextId });
    for (let i = 0; i < 30 && !wsUrl; i++) {
      const list = await json('/json/list');
      const hit = list.find((x) => x.id === tgt.result.targetId);
      if (hit) wsUrl = hit.webSocketDebuggerUrl; else await sleep(150);
    }
  } else {
    wsUrl = (await json('/json/new?' + encodeURIComponent(url), 'PUT')).webSocketDebuggerUrl;
  }
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pend = new Map(); const logs = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('ERR ' + m.params.args.map((a) => a.value || a.description).join(' '));
  });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable');
  const ev = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval error');
    return r.result.result.value;
  };
  const reload = async () => { await send('Page.reload'); await sleep(1500); };
  return { ev, logs, reload, close: () => ws.close() };
}

// 페이지 내 헬퍼: 보드 좌표 클릭 (뒤집힌 보드면 화면 좌표도 회전)
const HELPERS = `
window.__clickSvg = function (sx, sy) {
  const svg = document.getElementById('board-svg');
  const r = svg.getBoundingClientRect();
  if (svg.classList.contains('flipped')) { sx = 700 - sx; sy = 700 - sy; }
  svg.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + sx / 700 * r.width, clientY: r.top + sy / 700 * r.height }));
};
window.__cell = function (n) { const x = 'abcdefghi'.indexOf(n[0]), y = +n[1] - 1; __clickSvg(38 + x * 71 + 28, 38 + (8 - y) * 71 + 28); };
window.__hist = function () { return [...document.querySelectorAll('#history-list .ply-chip')].map(e => e.textContent).join(' '); };
window.__info = function () { return { turn: document.getElementById('turn-text').textContent, fb: document.getElementById('feedback-msg').textContent, hist: __hist(), flipped: document.getElementById('board-svg').classList.contains('flipped'), btn: document.getElementById('btn-online').textContent, undo: document.getElementById('btn-undo').disabled, hint: document.getElementById('btn-hint').disabled }; };
return true;`;

const results = [];
const check = (name, cond, extra) => { results.push((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + JSON.stringify(extra) : '')); };

try {
  await json('/json/version');
  const A = await openTab(FILE);
  await sleep(1500);
  await A.ev(HELPERS);

  // ── TURN 중계 전용 검증 (TURN_URL 환경변수 설정 시) ──
  if (TURN) {
    const fill = (user, pass) => `document.getElementById('btn-online').click();
      document.getElementById('turn-box').open = true;
      document.getElementById('turn-url').value = ${JSON.stringify(TURN)};
      document.getElementById('turn-user').value = '${'${user}'}';
      document.getElementById('turn-pass').value = '${'${pass}'}';
      document.getElementById('turn-relay-only').checked = true;
      document.getElementById('btn-turn-test').click(); return true;`;
    const waitFb = async () => { let fb = ''; for (let i = 0; i < 60; i++) { await sleep(250); fb = await A.ev(`return document.getElementById('turn-feedback').textContent`); if (/정상|응답 없음|실패/.test(fb)) break; } return fb; };
    await A.ev(fill('qtest', 'wrong-pass'));
    const bad = await waitFb();
    check('relay test fails with wrong password', /응답 없음|실패/.test(bad), bad);
    await A.ev(fill('qtest', 'qpass'));
    const good = await waitFb();
    check('relay test succeeds with correct password', /정상/.test(good), good);
    check('settings summary shows device relay-only', /이 기기 설정.*중계 전용/.test(await A.ev(`return document.getElementById('turn-summary').textContent`)));
    await A.ev(`document.getElementById('btn-online-close').click(); return true;`);
  }
  await A.ev(`document.getElementById('btn-online').click(); document.getElementById('btn-online-host').click(); return true;`);
  let invite = '';
  for (let i = 0; i < 40 && !invite; i++) { await sleep(250); invite = await A.ev(`return document.getElementById('online-invite-text').value`); }
  check('host invite link created', /#join=Q1[zp]/.test(invite), invite.length);
  const link = invite.match(/https:\S+/)[0];
  const code = link.split('#join=')[1];

  // 참가자: 초대 링크(#join=)로 열기 → 응답 코드 자동 생성
  const B = await openTab(FILE + '#join=' + code, true);
  await sleep(1500);
  await B.ev(HELPERS);
  let answer = '';
  for (let i = 0; i < 40 && !answer; i++) { await sleep(250); answer = await B.ev(`return document.getElementById('online-answer-text').value`); }
  check('guest auto-answer from join link', /^Q1[zp]/.test(answer), answer.length);
  check('join hash removed from URL', !(await B.ev(`return location.hash`)));

  await A.ev(`document.getElementById('online-answer-input').value = ${JSON.stringify('응답: ' + answer)}; document.getElementById('btn-online-connect').click(); return true;`);
  let ia, ib;
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    ia = await A.ev('return __info()'); ib = await B.ev('return __info()');
    if (ia.btn === '온라인 연결됨' && ib.btn === '온라인 연결됨' && ib.turn.includes('상대')) break;
  }
  if (TURN) {
    await sleep(800);
    const pathA = await A.ev(`return document.getElementById('btn-online').title`);
    check('connection goes through TURN relay', /중계/.test(pathA), pathA);
  }
  check('both connected', ia.btn === '온라인 연결됨' && ib.btn === '온라인 연결됨', { a: ia.btn, b: ib.btn });
  check('host sees own turn, not flipped', ia.turn === '나 차례' && !ia.flipped, ia);
  check('guest waits, board flipped', ib.turn === '상대 차례' && ib.flipped && ib.fb.includes('기다리는'), ib);
  check('undo/hint disabled online', ia.undo && ia.hint && ib.undo && ib.hint);

  // 수 진행: A e2 → B e8 (뒤집힌 보드 클릭) → A e3 → B 벽 → 기보 일치 확인
  const play = async (P, cellName) => { await P.ev(`__cell('${cellName}'); return true;`); await sleep(400); };
  await play(B, 'e8'); // 상대 차례에 둔 클릭은 무시되어야 함
  check('guest click ignored on opponent turn', (await B.ev('return __hist()')) === '');
  await play(A, 'e2');
  await play(B, 'e8');
  await play(A, 'e3');
  await play(B, 'e7');
  const ha = await A.ev('return __hist()'); const hb = await B.ev('return __hist()');
  check('moves synced both sides', ha === 'e2 e8 e3 e7' && ha === hb, { ha, hb });

  // 벽: 참가자 화면(뒤집힘)에서 교차점 클릭으로 벽 설치 → 정확한 좌표 동기화 확인
  await play(A, 'e4');
  await B.ev(`const ix = 38 + (3 + 1) * 71 - 7.5, iy = 38 + (8 - 4) * 71 - 7.5; __clickSvg(ix, iy); return true;`);
  await sleep(500);
  const ha2 = await A.ev('return __hist()'); const hb2 = await B.ev('return __hist()');
  check('guest wall synced', ha2 === hb2 && /[a-h][1-8][hv]$/.test(ha2), { ha2, hb2 });

  // 재대국: 방장 새 게임(N) → 양쪽 초기화
  await A.ev(`document.getElementById('btn-new-game').click(); return true;`);
  await sleep(600);
  check('rematch resets both', (await A.ev('return __hist()')) === '' && (await B.ev('return __hist()')) === '');

  // 연결 끊기 → 참가자에게 알림
  await A.ev(`document.getElementById('btn-online').click(); document.getElementById('btn-online-disconnect').click(); return true;`);
  await sleep(800);
  const ib3 = await B.ev('return __info()');
  check('guest notified of disconnect', ib3.btn === '온라인' && ib3.fb.includes('끊'), ib3);


  // ───────── 재접속 시나리오 ─────────
  const waitConn = async (P, Q) => { for (let i = 0; i < 60; i++) { await sleep(250); const a = await P.ev('return __info()'); const b = await Q.ev('return __info()'); if (a.btn === '온라인 연결됨' && b.btn === '온라인 연결됨' && a.hist === b.hist && !/맞추는/.test(await P.ev(`return document.getElementById('online-status').textContent`))) return true; } return false; };
  const hostInvite = async (P) => {
    await P.ev(`document.getElementById('btn-online').click(); document.getElementById('btn-online-host').click(); return true;`);
    let v = ''; for (let i = 0; i < 40 && !/Q1/.test(v); i++) { await sleep(250); v = await P.ev(`return document.getElementById('online-invite-text').value`); }
    return v.match(/Q1[zp][\w-]+/)[0];
  };
  const joinWith = async (P, code) => {
    await P.ev(`document.getElementById('btn-online').click(); document.getElementById('btn-online-join').click(); document.getElementById('online-join-input').value = '${code}'; document.getElementById('btn-online-make-answer').click(); return true;`);
    let v = ''; for (let i = 0; i < 40 && !v; i++) { await sleep(250); v = await P.ev(`return document.getElementById('online-answer-text').value`); }
    return v;
  };
  const hostConnect = async (P, ans) => P.ev(`document.getElementById('online-answer-input').value = '${ans}'; document.getElementById('btn-online-connect').click(); return true;`);

  // (R0) 새로 연결 → 새 대국 진행: A(진영0) e2, B e8, A e3
  {
    const c = await hostInvite(A); const ans = await joinWith(B, c); await hostConnect(A, ans);
    check('R0 fresh reconnect (no resumable game) connects', await waitConn(A, B));
    await play(A, 'e2'); await play(B, 'e8'); await play(A, 'e3');
    check('R0 moves before drop', (await A.ev('return __hist()')) === 'e2 e8 e3' && (await B.ev('return __hist()')) === 'e2 e8 e3');
  }
  // (R1) 방장 A가 연결 끊기 → B는 착수 불가 + 이어 두기 안내
  {
    await A.ev(`document.getElementById('btn-online').click(); document.getElementById('btn-online-disconnect').click(); document.getElementById('btn-online-close').click(); return true;`);
    await sleep(900);
    await play(B, 'e7');
    const ib = await B.ev('return __info()');
    check('R1 guest cannot move while disconnected', ib.hist === 'e2 e8 e3', ib.hist);
    check('R1 guest told game can be resumed', /이어서 둡니다/.test(ib.fb), ib.fb);
  }
  // (R2) 역할을 바꿔 재접속: 이번엔 B가 방장, A가 참가 → 진영·기보 유지
  {
    const c = await hostInvite(B); const ans = await joinWith(A, c); await hostConnect(B, ans);
    const ok = await waitConn(B, A);
    const ia = await A.ev('return __info()'); const ib = await B.ev('return __info()');
    check('R2 reversed-role reconnect resumes same game', ok && ia.hist === 'e2 e8 e3' && ib.hist === 'e2 e8 e3', { a: ia.hist, b: ib.hist });
    check('R2 seats preserved (A bottom, B flipped, B to move)', !ia.flipped && ib.flipped && ib.turn === '나 차례' && ia.turn === '상대 차례', { ia, ib });
    await play(B, 'e7');
    check('R2 play continues after resume', (await A.ev('return __hist()')) === 'e2 e8 e3 e7');
  }
  // (R3) B가 새로고침 → 끊긴 온라인 대국으로 복원 → A가 초대, B 참가 → 이어 두기
  {
    await B.reload(); await B.ev(HELPERS);
    const ib = await B.ev('return __info()');
    check('R3 reload restores disconnected online game', ib.hist === 'e2 e8 e3 e7' && ib.flipped && /연결 끊김/.test(ib.fb), ib);
    await sleep(1500);
    const ia0 = await A.ev('return __info()');
    check('R3 peer notices drop after reload', ia0.btn === '온라인', ia0.btn);
    const c = await hostInvite(A); const ans = await joinWith(B, c); await hostConnect(A, ans);
    const ok = await waitConn(A, B);
    const ia = await A.ev('return __info()'); const ib2 = await B.ev('return __info()');
    check('R3 resume after reload keeps moves and seats', ok && ia.hist === 'e2 e8 e3 e7' && ib2.hist === ia.hist && !ia.flipped && ib2.flipped && ia.turn === '나 차례', { ia, ib2 });
    await play(A, 'e4');
    check('R3 play continues', (await B.ev('return __hist()')) === 'e2 e8 e3 e7 e4');
  }
  // (R4) 끊긴 뒤 "로컬 2인으로 이어 두기"
  {
    await A.ev(`document.getElementById('btn-online').click(); document.getElementById('btn-online-disconnect').click(); document.getElementById('btn-online-close').click(); return true;`);
    await sleep(900);
    const shown = await B.ev(`document.getElementById('btn-online').click(); return getComputedStyle(document.getElementById('btn-online-local')).display !== 'none';`);
    await B.ev(`document.getElementById('btn-online-local').click(); return true;`);
    await sleep(300);
    const ib = await B.ev('return __info()');
    const mode = await B.ev(`return document.getElementById('select-mode').value`);
    check('R4 continue locally keeps position', shown && mode === '2p-local' && ib.hist === 'e2 e8 e3 e7 e4' && !ib.flipped && ib.turn.includes('사람 2'), { shown, mode, ib });
  }

  check('no page errors', A.logs.length === 0 && B.logs.length === 0, [...A.logs, ...B.logs]);
  A.close(); B.close();
} catch (e) {
  results.push('FAIL exception ' + e.message);
} finally {
  chrome.kill();
  console.log(results.join('\n'));
}
