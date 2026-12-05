// 오프닝 북 생성기 (오프라인 전용, index.html 실행에는 불필요)
// 사용법: node tools/build_opening_book.js index.html book.json [수당ms=6000] [워커수=5]
const fs = require('fs');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

function loadCore(htmlPath) {
  const code = fs.readFileSync(htmlPath, 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace(/\(function bootstrap\(\)[\s\S]*$/, '');
  const m = new Function(code + '; return { createEngine, createAICore };')();
  const Engine = m.createEngine();
  return { Engine, AI: m.createAICore(Engine) };
}

function replay(Engine, hist) {
  let st = Engine.createInitialState({ mode: 2, firstPlayer: 0 });
  for (const n of hist) st = Engine.applyMove(st, n);
  return st;
}

if (!isMainThread) {
  const { Engine, AI } = loadCore(workerData.html);
  parentPort.on('message', (job) => {
    const st = replay(Engine, job.hist);
    AI.clearTT();
    const r = AI.chooseMove(st, { difficulty: 'hard', timeLimitMs: workerData.ms, maxDepth: 16, useBook: false, deterministic: true });
    parentPort.postMessage({ id: job.id, notation: r.notation, depth: r.depth, score: r.score });
  });
  return;
}

const [html, out, msArg, wArg] = process.argv.slice(2);
const ms = Number(msArg || 6000);
const nWorkers = Number(wArg || 5);
const { Engine, AI } = loadCore(html);

const workers = [];
const queue = [];
const pending = new Map();
let nextId = 0;
function runJob(hist) {
  return new Promise((resolve) => {
    queue.push({ id: nextId++, hist, resolve });
    pump();
  });
}
const idle = [];
function pump() {
  while (idle.length && queue.length) {
    const w = idle.pop();
    const job = queue.shift();
    pending.set(job.id, job);
    w.postMessage({ id: job.id, hist: job.hist });
  }
}
for (let i = 0; i < nWorkers; i++) {
  const w = new Worker(__filename, { workerData: { html, ms } });
  w.on('message', (msg) => {
    const job = pending.get(msg.id);
    pending.delete(msg.id);
    idle.push(w);
    job.resolve(msg);
    pump();
  });
  idle.push(w);
  workers.push(w);
}

// 정규화 키 → 정규화된 최선수 (좌우 대칭 국면은 한쪽만 저장)
const book = {};
const meta = {};
const inflight = new Map();

function normalizeMove(state, notation) {
  const mv = Engine.notationToMove(notation);
  const flipY = state.players[state.currentPlayer].goalValue === 0;
  const cols = 'abcdefghi';
  if (mv.type === 'move') return cols[mv.x] + String((flipY ? 8 - mv.y : mv.y) + 1);
  return cols[mv.wx] + String((flipY ? 7 - mv.wy : mv.wy) + 1) + (mv.orientation === 'H' ? 'h' : 'v');
}

async function bestFor(hist) {
  const st = replay(Engine, hist);
  const key = AI.getOpeningBookKey(st, false);
  const mkey = AI.getOpeningBookKey(st, true);
  if (book[key]) return { notation: denorm(st, book[key], false) };
  if (book[mkey]) return { notation: denorm(st, book[mkey], true) };
  if (inflight.has(key)) return inflight.get(key);
  if (inflight.has(mkey)) {
    await inflight.get(mkey);
    return { notation: denorm(st, book[mkey], true) };
  }
  const p = runJob(hist).then((r) => {
    book[key] = normalizeMove(st, r.notation);
    meta[key] = { depth: r.depth, score: r.score, line: hist.join(' ') };
    process.stderr.write(`[${Object.keys(book).length}] ${hist.join(' ') || '(start)'} -> ${r.notation} (d${r.depth})\n`);
    return r;
  });
  inflight.set(key, p);
  return p;
}

function denorm(st, note, mirror) {
  const flipY = st.players[st.currentPlayer].goalValue === 0;
  const mv = Engine.notationToMove(note);
  if (mv.type === 'move') {
    return Engine.moveToNotation({ type: 'move', x: mirror ? 8 - mv.x : mv.x, y: flipY ? 8 - mv.y : mv.y });
  }
  return Engine.moveToNotation({ type: 'wall', wx: mirror ? 7 - mv.wx : mv.wx, wy: flipY ? 7 - mv.wy : mv.wy, orientation: mv.orientation });
}

const AI_MAX_PLY = 7;
const visited = new Set();

// aiParity: AI가 두는 ply의 홀짝 (0 = AI 선공, 1 = 상대 선공)
async function explore(hist, aiParity) {
  const st = replay(Engine, hist);
  if (st.winner !== null || hist.length > AI_MAX_PLY) return;
  const vkey = aiParity + '|' + AI.getOpeningBookKey(st, false);
  const vkeyM = aiParity + '|' + AI.getOpeningBookKey(st, true);
  if (visited.has(vkey) || visited.has(vkeyM)) return;
  visited.add(vkey);

  if (hist.length % 2 === aiParity) {
    const r = await bestFor(hist);
    await explore(hist.concat([r.notation]), aiParity);
  } else {
    // 상대(사람) 응수 후보: 앞/옆 방향 말 이동 전부 + 상대 최선수(대개 벽)
    const me = st.currentPlayer;
    const pl = st.players[me];
    const dir = pl.goalValue === 8 ? 1 : -1;
    const replies = new Set();
    for (const mv of Engine.getLegalPawnMoves(st, me)) {
      if ((mv.y - pl.y) * dir >= 0) replies.add(mv.notation);
    }
    if (hist.length < AI_MAX_PLY) {
      const r = await bestFor(hist);
      replies.add(r.notation);
    }
    await Promise.all([...replies].map((n) => explore(hist.concat([n]), aiParity)));
  }
}

(async () => {
  const t0 = Date.now();
  await Promise.all([explore([], 0), explore([], 1)]);
  const keys = Object.keys(book).sort();
  const sorted = {};
  for (const k of keys) sorted[k] = book[k];
  fs.writeFileSync(out, JSON.stringify({ book: sorted, meta }, null, 1));
  process.stderr.write(`done: ${keys.length} entries in ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
  for (const w of workers) w.terminate();
})();
