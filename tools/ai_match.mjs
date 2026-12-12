// AI 대전 측정 장치: 두 버전의 index.html AI를 같은 초반 국면에서 흑백 교대로 맞붙여 승률·Elo 차이 측정
// 사용법: node tools/ai_match.mjs <기준.html> <새버전.html> [대국수=200] [수당ms=300] [워커수=8]
// 팬 소음 방지: nice -n 19 로 실행하고 워커 수를 2 정도로 낮게 유지하세요.
// 예:     git show HEAD:index.html > /tmp/base.html && node tools/ai_match.mjs /tmp/base.html index.html 200 300 8
// - 오프닝 북은 끄고(useBook:false) 순수 탐색·평가 실력만 비교합니다.
//   USE_BOOK=1 이면 양쪽 모두 북(오프닝·내장 학습 북)을 켭니다. 북 비교용으로 OPEN_MAX=2 OPEN_WALL=0 과 함께 쓰면
//   시작 국면이 0~2수 말 이동만이라 북 국면에 들어가고, 시작 국면 종류가 적으면 같은 시작을 반복합니다.
// - 초반 다양화: 시드 고정 무작위 2~4수(말 이동 위주)로 시작 국면을 만들고, 같은 국면을 흑백 바꿔 한 쌍으로 둡니다.
// - 여러 코어 탐색: CAND_THREADS=4 (또는 BASE_THREADS=4)를 주면 그 쪽 AI가 도우미 워커와 공유 TT(SharedArrayBuffer)로
//   여러 코어를 씁니다. 동시 대국 수(워커수) × 코어 수가 CPU 코어 수를 넘지 않게 하세요 (예: CAND_THREADS=4 … 200 1000 2).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function loadCore(htmlPath) {
  const code = readFileSync(htmlPath, 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace(/\(function bootstrap\(\)[\s\S]*$/, '');
  const m = new Function(code + '; return { createEngine, createAICore };')();
  const Engine = m.createEngine();
  return { Engine, AI: m.createAICore(Engine) };
}

// 여러 코어 AI: 주 탐색은 이 스레드에서 동기로, 도우미(threads-1개)는 같은 TT를 공유하며 병렬로 탐색
function createPlayer(htmlPath, threads) {
  const core = loadCore(htmlPath);
  if (threads <= 1) return { AI: core.AI, chooseMove: (st, o) => core.AI.chooseMove(st, o) };
  const tt = new SharedArrayBuffer(core.AI.TT_BYTES);
  const ctrl = new SharedArrayBuffer(core.AI.SMP_CTRL_BYTES);
  const ctrlArr = new Int32Array(ctrl);
  core.AI.attachSharedTT(tt, ctrl);
  const helpers = [];
  for (let i = 1; i < threads; i++) {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { smpHelper: true, html: htmlPath, tt, ctrl, id: i } });
    w.unref();
    helpers.push(w);
  }
  let gen = 0;
  return {
    AI: core.AI,
    chooseMove(st, opts) {
      gen++;
      Atomics.store(ctrlArr, 0, gen);
      for (const h of helpers) h.postMessage({ st, gen, maxDepth: opts.maxDepth });
      const r = core.AI.chooseMove(st, Object.assign({}, opts, { smpGen: gen }));
      Atomics.store(ctrlArr, 0, -gen);
      return r;
    }
  };
}

if (!isMainThread && workerData.smpHelper) {
  const { AI } = loadCore(workerData.html);
  AI.attachSharedTT(workerData.tt, workerData.ctrl);
  const ctrl = new Int32Array(workerData.ctrl);
  parentPort.on('message', ({ st, gen, maxDepth }) => {
    if (Atomics.load(ctrl, 0) !== gen) return;
    AI.chooseMove(st, { difficulty: 'hard', maxDepth, timeLimitMs: 600000, useBook: false, smpHelper: workerData.id, smpGen: gen });
  });
} else if (!isMainThread) {
  const A = createPlayer(workerData.base, Number(process.env.BASE_THREADS || 1));
  const B = createPlayer(workerData.cand, Number(process.env.CAND_THREADS || 1));
  const Engine = loadCore(workerData.base).Engine;
  parentPort.on('message', (job) => {
    let st = Engine.createInitialState({ mode: 2, firstPlayer: 0 });
    for (const n of job.opening) st = Engine.applyMove(st, n);
    A.AI.clearTT(); B.AI.clearTT();
    // job.candSeat: 새 버전이 두는 진영
    let plies = 0;
    const MAX = 220;
    let candTime = 0, baseTime = 0, candDepth = 0, baseDepth = 0, candN = 0, baseN = 0;
    while (st.winner === null && plies < MAX) {
      const isCand = st.currentPlayer === job.candSeat;
      const ai = isCand ? B : A;
      const t0 = Date.now();
      // 깊이 상한은 각 버전의 기본값(어려움: 2026-12-10부터 30)을 쓴다. 고정하려면 MAXDEPTH=16 처럼 지정
      // CAND_MS=300 처럼 지정하면 새 버전만 다른 생각 시간 (예: 새 버전 0.3초 대 기존 1초로 시간 대비 실력 비교)
      const ms = isCand && process.env.CAND_MS ? Number(process.env.CAND_MS) : workerData.ms;
      const mo = { difficulty: 'hard', timeLimitMs: ms, useBook: process.env.USE_BOOK === '1' };
      if (process.env.MAXDEPTH) mo.maxDepth = Number(process.env.MAXDEPTH);
      const r = ai.chooseMove(st, mo);
      const dt = Date.now() - t0;
      if (isCand) { candTime += dt; candDepth += r.depth || 0; candN++; } else { baseTime += dt; baseDepth += r.depth || 0; baseN++; }
      st = Engine.applyMove(st, r.move);
      plies++;
    }
    const result = st.winner === null ? 0.5 : (st.winner === job.candSeat ? 1 : 0);
    parentPort.postMessage({
      id: job.id, result, plies,
      moves: st.history.map((h) => h.notation).join(' '),
      candAvgDepth: candN ? candDepth / candN : 0, baseAvgDepth: baseN ? baseDepth / baseN : 0,
      candAvgMs: candN ? candTime / candN : 0, baseAvgMs: baseN ? baseTime / baseN : 0
    });
  });
} else {
  const [base, cand, gamesArg, msArg, wArg] = process.argv.slice(2);
  if (!base || !cand) { console.error('사용법: node tools/ai_match.mjs <기준.html> <새버전.html> [대국수] [수당ms] [워커수]'); process.exit(1); }
  const games = Number(gamesArg || 200);
  const ms = Number(msArg || 300);
  const nW = Number(wArg || 8);
  const { Engine } = loadCore(base);

  // 시드 고정 PRNG (mulberry32)
  let seed = process.env.SEED ? Number(process.env.SEED) : 0x5eed1234; // SEED=숫자 로 다른 초반 국면 세트 사용
  const rand = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const openings = [];
  const seen = new Set();
  const openMax = process.env.OPEN_MAX !== undefined ? Number(process.env.OPEN_MAX) : -1; // 지정 시 0~OPEN_MAX수
  const wallRate = process.env.OPEN_WALL !== undefined ? Number(process.env.OPEN_WALL) : 0.2;
  let tries = 0;
  while (openings.length < Math.ceil(games / 2)) {
    let st = Engine.createInitialState({ mode: 2, firstPlayer: 0 });
    const len = openMax >= 0 ? Math.floor(rand() * (openMax + 1)) : 2 + Math.floor(rand() * 3);
    const seq = [];
    for (let i = 0; i < len; i++) {
      let mv = null;
      if (rand() < wallRate) {
        for (let k = 0; k < 20 && !mv; k++) {
          const wx = Math.floor(rand() * 8), wy = Math.floor(rand() * 8), o = rand() < 0.5 ? 'H' : 'V';
          if (Engine.checkWallPlacement(st, wx, wy, o).valid) mv = { type: 'wall', wx, wy, orientation: o };
        }
      }
      if (!mv) { const ps = Engine.getLegalPawnMoves(st, st.currentPlayer); mv = ps[Math.floor(rand() * ps.length)]; }
      st = Engine.applyMove(st, mv);
      seq.push(st.lastMove.notation);
    }
    const key = seq.join(' ');
    if (!seen.has(key) || ++tries > 2000) { seen.add(key); openings.push(seq); }
  }

  const jobs = [];
  openings.forEach((op, i) => { jobs.push({ id: jobs.length, opening: op, candSeat: 0 }); jobs.push({ id: jobs.length, opening: op, candSeat: 1 }); });
  jobs.length = games;

  let done = 0, score = 0, w = 0, l = 0, d = 0, sumCD = 0, sumBD = 0, sumPlies = 0;
  const drawSamples = [];
  const t0 = Date.now();
  const queue = jobs.slice();
  const workers = [];
  await new Promise((resolve) => {
    for (let i = 0; i < nW; i++) {
      const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { base, cand, ms } });
      workers.push(wk);
      const next = () => { const j = queue.shift(); if (j) wk.postMessage(j); };
      wk.on('message', (r) => {
        done++; score += r.result; sumCD += r.candAvgDepth; sumBD += r.baseAvgDepth; sumPlies += r.plies;
        if (r.result === 1) w++; else if (r.result === 0) l++; else { d++; if (drawSamples.length < 3) drawSamples.push(r.moves); }
        if (done % 10 === 0 || done === games) process.stderr.write(`[${done}/${games}] 새버전 ${w}승 ${l}패 ${d}무 (${(100 * score / done).toFixed(1)}%)\n`);
        if (done === games) resolve(); else next();
      });
      next();
    }
  });
  workers.forEach((wk) => wk.terminate());

  const p = score / games;
  const clamp = Math.min(0.999, Math.max(0.001, p));
  const elo = -400 * Math.log10(1 / clamp - 1);
  // 95% 신뢰구간 (정규 근사)
  const se = Math.sqrt(p * (1 - p) / games);
  const lo = Math.min(0.999, Math.max(0.001, p - 1.96 * se));
  const hi = Math.min(0.999, Math.max(0.001, p + 1.96 * se));
  const eloLo = -400 * Math.log10(1 / lo - 1);
  const eloHi = -400 * Math.log10(1 / hi - 1);
  console.log(JSON.stringify({
    games, msPerMove: ms, newWins: w, newLosses: l, draws: d,
    newScorePct: +(100 * p).toFixed(1),
    eloDiff: Math.round(elo), elo95: [Math.round(eloLo), Math.round(eloHi)],
    avgDepth: { new: +(sumCD / games).toFixed(2), base: +(sumBD / games).toFixed(2) },
    avgPlies: +(sumPlies / games).toFixed(1),
    seconds: Math.round((Date.now() - t0) / 1000),
    drawSamples: process.env.SHOW_DRAWS ? drawSamples : undefined
  }, null, 1));
}
