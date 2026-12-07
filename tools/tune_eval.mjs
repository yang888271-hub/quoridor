// 평가 상수 자동 튜닝 (SPSA): 상수들을 동시에 +c·δ / −c·δ 로 흔든 두 AI를 같은 초반 국면에서 흑백 바꿔 한 쌍 대국,
// 이긴 쪽 방향으로 조금씩 이동. 수천 쌍을 두면 잡음 속에서도 여러 상수가 함께 좋은 방향으로 모임.
// 사용법: node tools/tune_eval.mjs [쌍 수=6000] [수당ms=120] [워커=10] [--resume]
//   - 진행 상황은 tools/tune_state.json 에 100쌍마다 저장(--resume 으로 이어서). 결과 상수는 ai_match.mjs로 반드시 검증 후 반영
//   - index.html 의 createAICore(Engine, tuning) 선택 인자로 상수를 바꿔 넣음 (게임 코드는 기본값 사용)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const HTML = join(HERE, '..', 'index.html');
const STATE = join(HERE, 'tune_state.json');

// 이름: [시작값, 흔드는 폭 c, 최소, 최대]
const PARAMS = {
  PATH_DIFF_W1: [110, 12, 60, 200],
  TURN_BONUS: [48, 15, 0, 160],
  JUMP_TEMPO_BONUS: [90, 20, 0, 260],
  BLOCKED_STEP_PENALTY: [75, 20, 0, 260],
  PROGRESS_W: [2, 3, 0, 24],
  WALL_SCALE: [100, 10, 50, 180],
  LAST_WALL_BONUS: [0, 30, -120, 320]
};
const NAMES = Object.keys(PARAMS);

function loadMod() {
  const code = readFileSync(HTML, 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace(/\(function bootstrap\(\)[\s\S]*$/, '');
  return new Function(code + '; return { createEngine, createAICore };')();
}

if (!isMainThread) {
  const mod = loadMod();
  const Engine = mod.createEngine();
  parentPort.on('message', (job) => {
    // job.plus / job.minus: 상수 묶음. 한 쌍 = 같은 초반에서 plus가 0번 진영, 1번 진영 한 판씩
    const P = mod.createAICore(Engine, job.plus);
    const M = mod.createAICore(Engine, job.minus);
    let plusScore = 0;
    for (const plusSeat of [0, 1]) {
      let st = Engine.createInitialState({ mode: 2, firstPlayer: 0 });
      for (const n of job.opening) st = Engine.applyMove(st, Engine.notationToMove(n));
      P.clearTT(); M.clearTT();
      let plies = 0;
      while (st.winner === null && plies < 220) {
        const ai = st.currentPlayer === plusSeat ? P : M;
        const r = ai.chooseMove(st, { difficulty: 'hard', timeLimitMs: workerData.ms, maxDepth: 16, useBook: false });
        st = Engine.applyMove(st, r.move);
        plies++;
      }
      plusScore += st.winner === null ? 0.5 : (st.winner === plusSeat ? 1 : 0);
    }
    parentPort.postMessage({ id: job.id, delta: job.delta, outcome: plusScore - 1 }); // -1 ~ +1
  });
} else {
  const args = process.argv.slice(2);
  const resume = args.includes('--resume');
  const [nArg, msArg, wArg] = args.filter((a) => !a.startsWith('--'));
  const total = Number(nArg || 6000), ms = Number(msArg || 120), nW = Number(wArg || 10);
  const mod = loadMod();
  const Engine = mod.createEngine();

  let theta = Object.fromEntries(NAMES.map((k) => [k, PARAMS[k][0]]));
  let done = 0, sumOutcome = 0;
  if (resume && existsSync(STATE)) {
    const s = JSON.parse(readFileSync(STATE, 'utf8'));
    theta = s.theta; done = s.done;
  }
  let seed = 0x7a11 + done;
  const rand = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const clamp = (k, v) => Math.min(PARAMS[k][3], Math.max(PARAMS[k][2], v));
  // 학습률: 한 쌍에서 최대 lr·c 만큼 이동, 후반으로 갈수록 감소
  const lrAt = (k) => 0.05 * Math.pow(1 + k / 1500, -0.6);

  const makeOpening = () => {
    let st = Engine.createInitialState({ mode: 2, firstPlayer: 0 });
    const seq = [];
    const len = 2 + Math.floor(rand() * 3);
    for (let i = 0; i < len; i++) {
      let mv = null;
      if (rand() < 0.2) {
        for (let t = 0; t < 20 && !mv; t++) {
          const wx = Math.floor(rand() * 8), wy = Math.floor(rand() * 8), o = rand() < 0.5 ? 'H' : 'V';
          if (Engine.checkWallPlacement(st, wx, wy, o).valid) mv = { type: 'wall', wx, wy, orientation: o };
        }
      }
      if (!mv) { const ps = Engine.getLegalPawnMoves(st, st.currentPlayer); mv = ps[Math.floor(rand() * ps.length)]; }
      st = Engine.applyMove(st, mv);
      seq.push(st.lastMove.notation);
    }
    return seq;
  };
  const makeJob = (id) => {
    const delta = {}, plus = {}, minus = {};
    for (const k of NAMES) {
      const d = rand() < 0.5 ? -1 : 1;
      delta[k] = d;
      plus[k] = Math.round(clamp(k, theta[k] + PARAMS[k][1] * d));
      minus[k] = Math.round(clamp(k, theta[k] - PARAMS[k][1] * d));
    }
    return { id, delta, plus, minus, opening: makeOpening() };
  };
  const show = () => NAMES.map((k) => `${k}=${Math.round(theta[k] * 10) / 10}`).join(' ');
  console.log(`SPSA 시작: ${done}/${total}쌍 · 수당 ${ms}ms · 워커 ${nW}개\n  ${show()}`);
  const t0 = Date.now();
  let issued = done;

  await new Promise((resolve) => {
    let alive = 0;
    for (let w = 0; w < nW; w++) {
      const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { ms } });
      alive++;
      const feed = () => {
        if (issued < total) wk.postMessage(makeJob(issued++));
        else { wk.terminate(); if (--alive === 0) resolve(); }
      };
      wk.on('message', ({ delta, outcome }) => {
        const lr = lrAt(done);
        for (const k of NAMES) theta[k] = clamp(k, theta[k] + lr * PARAMS[k][1] * outcome * delta[k]);
        done++; sumOutcome += Math.abs(outcome);
        if (done % 100 === 0 || done === total) {
          writeFileSync(STATE, JSON.stringify({ done, theta, at: new Date().toISOString() }, null, 1));
          const mins = ((Date.now() - t0) / 60000).toFixed(0);
          console.log(`[${done}/${total}] ${mins}분 · 결과 난 쌍 비율 ${(sumOutcome / 100 * 100).toFixed(0)}%\n  ${show()}`);
          sumOutcome = 0;
        }
        feed();
      });
      feed();
    }
  });
  const final = Object.fromEntries(NAMES.map((k) => [k, Math.round(theta[k])]));
  console.log('최종 상수:', JSON.stringify(final));
}
