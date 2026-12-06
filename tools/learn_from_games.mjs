// 기보 학습 북 생성기: 사람이 둔 실제 기보에서 AI 차례 국면을 깊게 다시 탐색해 index.html의 LEARNED_BOOK에 주입
// 사용법: node tools/learn_from_games.mjs <기보.txt> [국면당ms=6000] [워커수=8] [--both]
//   - 기보.txt: 게임의 [기보 저장·불러오기]에서 복사한 텍스트를 여러 판 그대로 붙여넣은 파일 ([모드:…] 머리말마다 한 판, 없으면 빈 줄로 구분)
//   - 기본은 2p-ai 대국의 AI(상단, 진영 1) 차례 국면만 학습. --both 를 주면 양쪽 차례 모두 학습
//   - 이미 LEARNED_BOOK에 있는 국면은 건너뛰고 새 항목만 추가 (기존 항목 유지)
//   - 팬 소음이 신경 쓰이면 nice -n 19 로 실행하고 워커 수를 2로
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HTML = join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
const BEGIN = '/*LEARNED_DATA_BEGIN*/';
const END = '/*LEARNED_DATA_END*/';

function loadCore() {
  const code = readFileSync(HTML, 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace(/\(function bootstrap\(\)[\s\S]*$/, '');
  const m = new Function(code + '; return { createEngine, createAICore };')();
  const Engine = m.createEngine();
  return { Engine, AI: m.createAICore(Engine) };
}

function replay(Engine, moves, first) {
  let st = Engine.createInitialState({ mode: 2, firstPlayer: first });
  const states = [st];
  for (const mv of moves) {
    st = Engine.applyMove(st, mv);
    states.push(st);
  }
  return states;
}

if (!isMainThread) {
  const { Engine, AI } = loadCore();
  parentPort.on('message', (job) => {
    const states = replay(Engine, job.moves.map((n) => Engine.notationToMove(n)), job.first);
    const r = AI.learnPosition(states[job.ply], { timeLimitMs: workerData.ms });
    parentPort.postMessage({ i: job.i, r });
  });
} else {
  const args = process.argv.slice(2);
  const both = args.includes('--both');
  const [file, msArg, wArg] = args.filter((a) => a !== '--both');
  if (!file) {
    console.error('사용법: node tools/learn_from_games.mjs <기보.txt> [국면당ms=6000] [워커수=8] [--both]');
    process.exit(1);
  }
  const ms = Number(msArg || 6000);
  const nW = Number(wArg || 8);
  const { Engine, AI } = loadCore();

  const text = readFileSync(file, 'utf8').replace(/\r/g, '');
  const chunks = (/\[모드:/.test(text) ? text.split(/(?=\[모드:)/) : text.split(/\n\s*\n/))
    .map((c) => c.replace(/\s+/g, ' ').trim()).filter((c) => /[a-i][1-9]/.test(c));

  const existing = AI.learnedBook;
  const seen = new Set();
  const jobs = [];
  let gamesOk = 0;
  for (const chunk of chunks) {
    const h = chunk.match(/^\[모드:([a-z0-9-]+)\s+선공:(\d+)\]/i);
    const modeKey = h ? h[1] : '2p-ai';
    if (modeKey === '4p-ai') continue;
    const body = h ? chunk.slice(h[0].length) : chunk;
    const toks = body.replace(/\d+\./g, ' ').split(/[\s,;]+/).filter(Boolean);
    const moves = toks.map((t) => Engine.notationToMove(t));
    if (moves.some((m) => !m)) { console.warn('표기 오류로 건너뜀:', chunk.slice(0, 40)); continue; }
    const hdrFirst = h ? Number(h[2]) || 0 : 0;
    let states = null, first = 0;
    for (const f of [hdrFirst, 1 - hdrFirst]) {
      try { states = replay(Engine, moves, f); first = f; break; } catch (e) { /* 반대 선공 시도 */ }
    }
    if (!states) { console.warn('재생 실패로 건너뜀:', chunk.slice(0, 40)); continue; }
    gamesOk++;
    const allSides = both || modeKey !== '2p-ai';
    for (let p = 0; p < states.length - 1; p++) {
      const st = states[p];
      if (st.winner !== null) break;
      if (!allSides && st.currentPlayer !== 1) continue;
      const k = AI.getOpeningBookKey(st, false);
      const km = AI.getOpeningBookKey(st, true);
      if (seen.has(k) || seen.has(km) || existing[k] || existing[km]) continue;
      seen.add(k);
      jobs.push({ i: jobs.length, moves: toks, first, ply: p });
    }
  }
  console.log(`대국 ${gamesOk}판 · 새로 학습할 국면 ${jobs.length}개 · 국면당 ${ms}ms · 워커 ${nW}개 (예상 ${Math.ceil(jobs.length * ms / nW / 60000)}분)`);
  if (jobs.length === 0) process.exit(0);

  const results = new Array(jobs.length);
  let next = 0, done = 0;
  await new Promise((resolve) => {
    for (let w = 0; w < Math.min(nW, jobs.length); w++) {
      const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { ms } });
      const feed = () => { if (next < jobs.length) wk.postMessage(jobs[next++]); else wk.terminate(); };
      wk.on('message', ({ i, r }) => {
        results[i] = r;
        done++;
        if (done % 20 === 0 || done === jobs.length) console.log(`  ${done}/${jobs.length}`);
        if (done === jobs.length) resolve();
        feed();
      });
      feed();
    }
  });

  const merged = Object.assign({}, existing);
  let added = 0;
  for (const r of results) {
    if (r && r.key && r.note && !merged[r.key]) { merged[r.key] = r.note; added++; }
  }
  const keys = Object.keys(merged).sort();
  const body = keys.map((k) => '        ' + JSON.stringify(k).replace(/"/g, "'") + ': ' + JSON.stringify(merged[k]).replace(/"/g, "'")).join(',\n');
  const html = readFileSync(HTML, 'utf8');
  const a = html.indexOf(BEGIN), b = html.indexOf(END);
  if (a < 0 || b < 0) { console.error('LEARNED_DATA 마커를 찾지 못했습니다.'); process.exit(1); }
  const out = html.slice(0, a + BEGIN.length) + (keys.length ? '\n' + body + '\n        ' : '\n        ') + html.slice(b);
  writeFileSync(HTML, out);
  console.log(`LEARNED_BOOK: ${added}개 추가 → 총 ${keys.length}개 국면 (index.html 갱신)`);
}
