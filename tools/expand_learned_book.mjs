// 학습 북 확장기: 기보의 AI 차례 국면마다 "AI가 둔 뒤 사람이 다르게 응수했다면?"을 펼쳐 그다음 AI 차례 국면까지 미리 학습
// 사용법: node tools/expand_learned_book.mjs <기보.txt> [기보2.txt …] [--ms=6000] [--workers=8] [--reply-ms=1000]
//   - 기보 형식은 learn_from_games.mjs와 같음 ([모드:…] 머리말마다 한 판, '#LEARNED' 줄은 무시)
//   - 사람 응수 후보: ① 최단 경로를 줄이는 말 이동 전부 ② AI가 사람 입장에서 고른 최선수(reply-ms 탐색, 대개 벽)
//   - 응수 뒤 AI 차례 국면 중 LEARNED_BOOK·오프닝 북에 없는 것만 국면당 ms 탐색으로 학습해 마커 사이에 추가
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

function replay(Engine, notes, first) {
  let st = Engine.createInitialState({ mode: 2, firstPlayer: first });
  for (const n of notes) st = Engine.applyMove(st, Engine.notationToMove(n));
  return st;
}

// 국면 P(AI 차례)에서: AI 수 → 사람 응수 후보들 → [AI 수, 응수] 목록
function expandReplies(Engine, AI, st, replyMs) {
  const ai = AI.chooseMove(st, { difficulty: 'hard', timeLimitMs: 2500, deterministic: true });
  if (!ai || !ai.move) return [];
  const q = Engine.applyMove(st, ai.move);
  if (q.winner !== null) return [];
  const h = q.currentPlayer;
  const d0 = Engine.bfsShortestPath(q, h).distance;
  const cands = new Set();
  for (const mv of Engine.getLegalPawnMoves(q, h)) {
    const q2 = Engine.applyMove(q, mv);
    if (q2.winner !== null) continue;
    if (Engine.bfsShortestPath(q2, h).distance < d0) cands.add(Engine.moveToNotation(mv));
  }
  AI.clearTT();
  const best = AI.chooseMove(q, { difficulty: 'hard', timeLimitMs: replyMs, deterministic: true, useBook: false });
  if (best && best.move) cands.add(Engine.moveToNotation(best.move));
  const out = [];
  for (const c of cands) {
    const r = Engine.applyMove(q, Engine.notationToMove(c));
    if (r.winner === null) out.push([ai.notation, c]);
  }
  return out;
}

if (!isMainThread) {
  const { Engine, AI } = loadCore();
  parentPort.on('message', (job) => {
    const st = replay(Engine, job.notes, job.first);
    if (job.type === 'expand') {
      parentPort.postMessage({ i: job.i, r: expandReplies(Engine, AI, st, workerData.replyMs) });
    } else {
      parentPort.postMessage({ i: job.i, r: AI.learnPosition(st, { timeLimitMs: workerData.ms }) });
    }
  });
} else {
  const args = process.argv.slice(2);
  const opt = (name, def) => { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? Number(a.split('=')[1]) : def; };
  const files = args.filter((a) => !a.startsWith('--'));
  if (!files.length) {
    console.error('사용법: node tools/expand_learned_book.mjs <기보.txt> [기보2.txt …] [--ms=6000] [--workers=8] [--reply-ms=1000]');
    process.exit(1);
  }
  const ms = opt('ms', 6000), nW = opt('workers', 8), replyMs = opt('reply-ms', 1000);
  const { Engine, AI } = loadCore();

  // 1) 기보 → AI 차례 국면(수순 목록)
  const roots = [];
  const rootKeys = new Set();
  let games = 0;
  for (const f of files) {
    const text = readFileSync(f, 'utf8').replace(/\r/g, '').replace(/^#LEARNED .*$/gm, '');
    const chunks = (/\[모드:/.test(text) ? text.split(/(?=\[모드:)/) : text.split(/\n\s*\n/))
      .map((c) => c.replace(/\s+/g, ' ').trim()).filter((c) => /[a-i][1-9]/.test(c));
    for (const chunk of chunks) {
      const h = chunk.match(/^\[모드:([a-z0-9-]+)\s+선공:(\d+)\]/i);
      const modeKey = h ? h[1] : '2p-ai';
      if (modeKey === '4p-ai') continue;
      const body = h ? chunk.slice(h[0].length) : chunk;
      const toks = body.replace(/\d+\./g, ' ').split(/[\s,;]+/).filter((t) => /^[a-i][1-9][hv]?$/.test(t));
      const hdrFirst = h ? Number(h[2]) || 0 : 0;
      let ok = false, first = 0;
      for (const fp of [hdrFirst, 1 - hdrFirst]) {
        try { replay(Engine, toks, fp); first = fp; ok = true; break; } catch (e) { /* 반대 선공 */ }
      }
      if (!ok) continue;
      games++;
      let st = Engine.createInitialState({ mode: 2, firstPlayer: first });
      for (let p = 0; p < toks.length; p++) {
        if (st.winner !== null) break;
        if ((modeKey !== '2p-ai' || st.currentPlayer === 1)) {
          const k = AI.getOpeningBookKey(st, false);
          if (!rootKeys.has(k)) { rootKeys.add(k); roots.push({ notes: toks.slice(0, p), first }); }
        }
        st = Engine.applyMove(st, Engine.notationToMove(toks[p]));
      }
    }
  }
  console.log(`대국 ${games}판 · AI 차례 국면 ${roots.length}개 → 사람 응수 펼치기 (응수 탐색 ${replyMs}ms, 워커 ${nW}개)`);

  const runPool = (jobs, data, label) => new Promise((resolve) => {
    const results = new Array(jobs.length);
    if (!jobs.length) return resolve(results);
    let next = 0, done = 0;
    const step = Math.max(20, Math.ceil(jobs.length / 20));
    for (let w = 0; w < Math.min(nW, jobs.length); w++) {
      const wk = new Worker(fileURLToPath(import.meta.url), { workerData: data });
      const feed = () => { if (next < jobs.length) wk.postMessage(jobs[next++]); else wk.terminate(); };
      wk.on('message', ({ i, r }) => {
        results[i] = r;
        done++;
        if (done % step === 0 || done === jobs.length) console.log(`  ${label} ${done}/${jobs.length}`);
        if (done === jobs.length) resolve(results);
        feed();
      });
      feed();
    }
  });

  // 2) 사람 응수 펼치기
  const exp = await runPool(roots.map((r, i) => ({ type: 'expand', i, notes: r.notes, first: r.first })), { ms, replyMs }, '펼치기');
  const existing = AI.learnedBook;
  const seen = new Set();
  const jobs = [];
  exp.forEach((lines, ri) => {
    for (const line of lines || []) {
      const notes = roots[ri].notes.concat(line);
      const st = replay(Engine, notes, roots[ri].first);
      const k = AI.getOpeningBookKey(st, false), km = AI.getOpeningBookKey(st, true);
      if (seen.has(k) || seen.has(km) || existing[k] || existing[km]) continue;
      if (AI.openingBook[k] || AI.openingBook[km]) continue; // 오프닝 북이 먼저 적용되는 국면
      seen.add(k);
      jobs.push({ type: 'learn', i: jobs.length, notes, first: roots[ri].first });
    }
  });
  console.log(`새로 학습할 국면 ${jobs.length}개 · 국면당 ${ms}ms (예상 ${Math.ceil(jobs.length * ms / nW / 60000)}분)`);

  // 3) 학습 → 주입
  const results = await runPool(jobs, { ms, replyMs }, '학습');
  const merged = Object.assign({}, existing);
  let added = 0;
  for (const r of results) if (r && r.key && r.note && !merged[r.key]) { merged[r.key] = r.note; added++; }
  const keys = Object.keys(merged).sort();
  const body = keys.map((k) => '        ' + JSON.stringify(k).replace(/"/g, "'") + ': ' + JSON.stringify(merged[k]).replace(/"/g, "'")).join(',\n');
  const html = readFileSync(HTML, 'utf8');
  const a = html.indexOf(BEGIN), b = html.indexOf(END);
  if (a < 0 || b < 0) { console.error('LEARNED_DATA 마커를 찾지 못했습니다.'); process.exit(1); }
  writeFileSync(HTML, html.slice(0, a + BEGIN.length) + '\n' + body + '\n        ' + html.slice(b));
  console.log(`LEARNED_BOOK: ${added}개 추가 → 총 ${keys.length}개 국면 (index.html 갱신)`);
}
