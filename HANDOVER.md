# 쿼리도 (Quoridor) vs AI — 프로젝트 인수인계서

- **최초 작성일**: 2026-12-05 · **최종 업데이트**: 2026-12-05 (코드 기준 커밋 `7bc814b`)
- **프로젝트 폴더**: `/Users/yang-eunseog/Downloads/쿼리도`
- **핵심 실행 파일**: `index.html` (단일 파일 완결형 HTML + CSS + JS)
- **GitHub 저장소**: https://github.com/yang888271-hub/quoridor
- **실시간 서비스 주소 (GitHub Pages)**: https://yang888271-hub.github.io/quoridor/
- **규칙·AI 자가진단 주소**: https://yang888271-hub.github.io/quoridor/?test

## 0. 현재 상태 요약 (다음 담당자가 가장 먼저 읽을 것)

### 0.1 변경 이력
| 커밋 | 내용 |
| :--- | :--- |
| `ea80baf` | 단일 파일 쿼리도 vs AI 최초 배포 (macOS · iPhone) |
| `2802658` | AI 엔진 강화: PVS, Zobrist 정확 반복 판정, 점프 헌납 방지, 함정 방어, 벽 절제 |
| `f30c034` | 인수인계서(`HANDOVER.md`) 작성 |
| `9c78778` | **오프닝 북** 추가 (148개 국면, 수당 6초 깊이 탐색) → 5.2절 |
| `cec0249` | **온라인 1:1 대국** 추가 (서버 없는 WebRTC P2P, 초대 링크 ↔ 응답 코드) → 6.5절 |
| `cfc02db` | 온라인 대국 **TURN 중계 서버 지원** (Metered/직접 입력, 중계 테스트, 연결 경로 표시) → 6.5절 |
| `610b48b` | 인수인계서 갱신: 현재 상태 요약(0장), 검증 현황, `tools/`·E2E 테스트 안내 |
| `7bc814b` | **도움말 창에 온라인 대국 사용법**(6번 항목) 추가, 코드 지도 라인 번호 갱신 |

### 0.2 검증 현황
| 항목 | 상태 | 방법 |
| :--- | :--- | :--- |
| 규칙·AI 자가진단 12개 스위트 | ✅ 전부 통과 | 7.1절 Node 헤드리스 명령 |
| 오프닝 북 148국면 × 4시점 | ✅ 통과 | 자가진단 `오프닝 북` 스위트 |
| 온라인 대국 (직접 P2P) | ✅ 13/13 통과 | `tools/e2e_online_test.mjs` (헤드리스 Chrome 2탭) |
| TURN 설정 전달·입력 검증·Metered 호출 | ✅ 확인 | 헤드리스 Chrome (가짜 키 → HTTP 401 응답 확인) |
| **TURN 서버를 실제로 경유한 연결** | ⚠️ 미검증 | Metered 키 확보 후 `중계 연결 테스트` 버튼으로 확인 필요 |
| **서로 다른 실제 기기(아이폰 ↔ 맥 등) 간 온라인 대국** | ⚠️ 미검증 | 같은 Wi-Fi에서 먼저 시험 권장 |
| 도움말 6번(온라인 대국 사용법) 표시 | ✅ 확인 | 미리보기 브라우저에서 도움말 창 열어 확인 |

### 0.3 남은 작업 (우선순위 순)
1. **Metered 무료 계정 생성 → 앱 이름·API 키를 `TURN_DEFAULT`에 입력** (6.5절). 대시보드에서 허용 도메인을 `yang888271-hub.github.io`로 제한.
2. 실제 기기 두 대로 온라인 대국 확인 (같은 Wi-Fi → LTE ↔ Wi-Fi 순서).
3. ~~도움말 모달에 온라인 대국 사용법 추가~~ → 완료 (`#help-modal` 6번 항목: 초대·참가·연결 절차, 진영/선공, 재대국, 제한 기능, 연결 안 될 때, 새로고침 주의).

---

## 1. 프로젝트 개요 및 핵심 설계 원칙 (유지보수 시 필수 준수)

본 프로젝트는 설치·빌드·별도 웹서버 없이 **맥북 Finder에서 `index.html` 더블클릭(`file://` 프로토콜)** 만으로 즉시 실행되며, 동시에 **아이폰(iOS Safari / 홈 화면 웹앱)** 에서도 한 화면 터치 조작으로 플레이할 수 있는 쿼리도 보드게임입니다.

코드를 수정하거나 기능을 추가할 때 아래 **4가지 핵심 제약**을 반드시 유지해야 합니다.

1. **단일 HTML 파일 유지**: 모든 스타일(`<style>`), 마크업(`<body>`), 스크립트(`<script>`)는 `index.html` 한 파일 안에 위치해야 합니다.
2. **외부 의존성 0개**: 외부 JS/CSS 라이브러리, CDN, 폰트 URL, 외부 이미지(`.png`/`.svg`), 외부 오디오(`.mp3`/`.wav`) 파일을 일절 사용하지 않습니다. (보드 그래픽은 인라인 SVG, 앱 아이콘은 `<canvas>`, 효과음은 `Web Audio API` 실시간 합성으로 자체 구현됨) — 예외는 온라인 대국의 네트워크 주소뿐입니다: **공용 STUN 주소**(구글·클라우드플레어, NAT 너머 자기 공인 주소 확인용)와, 설정한 경우에만 쓰이는 **TURN 중계 서버 / Metered 자격 증명 조회 URL**. 어느 쪽도 코드를 내려받지 않으며 오프라인·AI 대국에는 영향이 없습니다.
3. **Web Worker 직렬화 격리 규칙 (매우 중요)**:
   - `createEngine()`과 `createAICore(Engine)` 함수는 `.toString()`으로 문자열화되어 `Blob` URL 기반 Web Worker 내부에서 실행됩니다.
   - 따라서 **`createEngine`과 `createAICore` 함수 본문 안에서는 절대 `window`, `document`, `localStorage` 또는 함수 바깥 상위 스코프 변수를 참조하면 안 됩니다.**
4. **공식 규칙 불변성**: `Engine`이 반환하는 모든 `GameState`는 `Object.freeze`로 동결된 불변(Immutable) 객체입니다. 상태를 직접 변이(mutate)하지 말고 반드시 `Engine.applyMove(state, move)`를 통해 새 상태를 생성해야 합니다.

---

## 2. 아키텍처 및 `index.html` 섹션별 코드 지도

전체 코드는 약 7,970줄이며, 유지보수가 쉽도록 아래와 같이 엄격히 섹션이 분리되어 있습니다.

```mermaid
flowchart LR
  UI["SECTION 3: UI<br/>(SVG 렌더링 · 입력 · 저장소)"]
  AUDIO["SECTION 4: AUDIO<br/>(Web Audio API 합성)"]
  AIMGR["SECTION 2: AIManager<br/>(메인 스레드 브리지)"]
  WORKER["Web Worker (Blob URL)<br/>createEngine + createAICore"]
  ENG["SECTION 1: ENGINE<br/>(불변 상태 · 합법수 · BFS)"]
  TEST["SECTION 5: SELFTEST<br/>(?test 검증 대시보드)"]

  UI --> ENG
  UI --> AUDIO
  UI --> AIMGR
  UI --> NET["SECTION 6: ONLINE<br/>(WebRTC P2P)"]
  NET <-->|"DataChannel"| PEER["상대 기기"]
  AIMGR <-->|"postMessage (비동기)"| WORKER
  TEST --> ENG
  TEST --> AIMGR
```

| 구간 (대략적 라인) | 섹션 / 함수명 | 주요 역할 |
| :--- | :--- | :--- |
| `L1 ~ L1316` | `<head>` & `<style>` | iOS 웹앱 메타태그, 라이트/다크 CSS 변수, 데스크톱 2단 레이아웃 및 모바일(`<= 780px`) 한 화면 반응형 스타일 |
| `L1318 ~ L1677` | `<body>` HTML | 보드 영역, 터치 벽 확인 바(`#touch-wall-bar`), 리플레이/분석 바, 사이드 패널, 모바일 드로어, 모달 4종(승패·기보·**온라인**·도움말 — 도움말 6번에 온라인 대국 사용법), SelfTest 테이블 |
| `L1681 ~ L2324` | **`SECTION 1: ENGINE`** (`createEngine`) | 2인/4인 초기 상태 생성, 말 이동·점프·대각선 생성, 벽 겹침·교차·경로 차단(BFS) 판정, 승리 판정, 기보 변환(`e2`, `e3h`, `e3v`) |
| `L2327 ~ L4084` | **`SECTION 2: AI Core`** (`createAICore`) | PVS Negamax + 알파베타 + 반복 심화, Zobrist 해싱 + 트랜스포지션 테이블(`2^18`), 다중 최단경로(DAG) 분석, 선제 방어벽 탐색, **오프닝 북(`OPENING_BOOK`)**, 4인 AI, 사후 수 분석(`analyzeGame`) |
| `L4086 ~ L4226` | **`SECTION 2: AI Manager`** (`createAIManager`) | `Blob` URL Web Worker 생성·통신 관리 및 특수 보안 제한 환경용 `setTimeout` 비동기 안전 폴백 |
| `L4228 ~ L6841` | **`SECTION 3: UI`** (`createUI`) | **온라인 대국 컨트롤러**(모달·동기화·보드 180° 반전), SVG 7개 레이어 분리 렌더링, 200ms 이동·벽 애니메이션, 마우스 호버 vs 터치 드래그 2단계 벽 설치 분기, 무르기/다시하기, 힌트, 형세 바, 리플레이·수 분석 차트, `localStorage` 자동 저장/복원, `<canvas>` 홈 화면 아이콘 생성 |
| `L6843 ~ L7215` | **`SECTION 6: ONLINE`** (`createOnline`) | 서버 없는 WebRTC DataChannel P2P 전송: 초대/응답 코드 생성·압축(`deflate-raw` + base64url), **TURN 설정·Metered 자격 증명 조회·중계 테스트**, 연결 경로 판별, 연결 상태 이벤트 |
| `L7217 ~ L7387` | **`SECTION 4: AUDIO`** (`createAudio`) | 나무 말 이동음('톡'), 벽 설치음('탁'), 불법 수 경고음, 승리/패배 화음 합성 및 음소거 상태 저장 |
| `L7389 ~ L7946` | **`SECTION 5: SELFTEST`** (`createSelfTest`) | URL에 `?test` 포함 시 2인 점프/벽 규칙, 4인 규칙, 오프닝 북 전수 검증, 무작위 300국면 합법성, AI vs AI 20판 자가대국 자동 검증 |
| `L7949 ~ L7972` | `bootstrap()` | 모듈 인스턴스 연결, `?test` 파라미터 감지 분기 |

---

## 3. 좌표계 및 기보 표기 규격 (`기준 칸` 정의)

규칙 엔진·AI·SVG 렌더러·기보 입출력이 모두 동일한 좌표 규격을 사용합니다.

### 3.1 보드 칸 좌표 `(x, y)`
- **열(`x`)**: `0` ~ `8` ↔ `'a'` ~ `'i'` (좌측 `'a' = 0`, 우측 `'i' = 8`)
- **행(`y`)**: `0` ~ `8` ↔ `'1'` ~ `'9'` (**하단 `'1'행 = 0`**, **상단 `'9'행 = 8`**)
- **SVG 화면 행 변환**: SVG `y`축은 위에서 아래로 증가하므로 화면 행 인덱스는 `visRow = 8 - y`로 변환합니다.
- **플레이어 시작 위치 및 목표**:
  - **2인 모드**: `P0`(하단 `e1` `(4,0)` → 목표 `y = 8`), `P1`(상단 `e9` `(4,8)` → 목표 `y = 0`), 각 벽 10개
  - **4인 모드 (시계 방향)**: `P0`(하단 `e1` → `y = 8`) → `P1`(좌측 `a5` `(0,4)` → `x = 8`) → `P2`(상단 `e9` → `y = 0`) → `P3`(우측 `i5` `(8,4)` → `x = 0`), 각 벽 5개

### 3.2 벽 교차점 `(wx, wy)` 및 기준 칸 정의
- `wx ∈ [0..7]` (`'a'` ~ `'h'`), `wy ∈ [0..7]` (`'1'` ~ `'8'`), 총 `8 × 8 × 2 = 128`개 슬롯
- **기준 칸**: 2×2 네 칸 `(wx, wy)`, `(wx+1, wy)`, `(wx, wy+1)`, `(wx+1, wy+1)`이 만나는 교차점의 **좌하단(남서쪽) 칸 `(wx, wy)`**
  - **가로벽 `"e3h"` (`wx=4, wy=2, orientation='H'`)**: `e3↔e4` 및 `f3↔f4` 상하 이동 차단 (`hWalls[wy * 8 + wx] = true`)
  - **세로벽 `"e3v"` (`wx=4, wy=2, orientation='V'`)**: `e3↔f3` 및 `e4↔f4` 좌우 이동 차단 (`vWalls[wy * 8 + wx] = true`)

---

## 4. 상태 스키마 및 브라우저 저장소(`localStorage`) 명세

### 4.1 `GameState` 주요 필드
```js
{
  mode: 2 | 4,
  players: [{ id, name, x, y, walls, goalAxis: 'x'|'y', goalValue: 0|8 }, ...],
  hWalls: Array(64), // boolean (불변 동결)
  vWalls: Array(64), // boolean (불변 동결)
  walls: [{ wx, wy, orientation: 'H'|'V', player }, ...],
  currentPlayer: 0..3,
  turnCount: Number,
  winner: null | 0..3,
  lastMove: null | { type: 'move'|'wall', player, notation, ... },
  history: [appliedMove, ...]
}
```

### 4.2 `localStorage` 키 목록
| 키 이름 | 용도 | 비고 |
| :--- | :--- | :--- |
| `quoridor_active_game_v1` | 진행 중인 대국의 설정·전체 기보·무르기 스택 위치 자동 저장 | 새로고침 시 자동 복원 |
| `quoridor_finished_records_v1` | 종료된 대국 기록 목록 (최대 40건: 일시, 모드, 난이도, 승패, 기보 문자열) | 리플레이 및 사후 수 분석 연동 |
| `quoridor_theme_pref_v1` | 화면 테마 설정 (`'auto'` / `'light'` / `'dark'`) | 기본값 `'auto'` (OS 설정 추종) |
| `quoridor_turn_config_v1` | 이 기기 전용 중계(TURN) 서버 설정 (Metered 앱/키, 직접 입력 서버, 중계 전용 여부) | 없으면 코드의 `TURN_DEFAULT` 사용 |
| `quoridor_audio_muted_v1` | 효과음 음소거 여부 (`'1'` / `'0'`) | Safari 오디오 언락 자동 처리 |

---

## 5. AI 엔진 핵심 원리 및 튜닝 가이드

AI 강도나 성향을 조정하고 싶을 때는 `SECTION 2: AI` 상단(`EVAL_WEIGHTS`, `L2331` 부근)의 상수만 수정하면 됩니다.

### 5.1 주요 튜닝 상수 (`EVAL_WEIGHTS` & `WALL_CURVE` & `DIFFICULTY_LIMITS`)
- `PATH_DIFF_W1` (`110`): `(상대 최단거리 - 내 최단거리)` 1칸당 점수.
- `WALL_CURVE` (`[0, 72, 134, 190, 242, 290, 336, 380, 422, 463, 502]`): 남은 벽 개수(`0~10개`)에 따른 누적 가치.
  - 벽이 많을 때(10→9개)는 벽 1개 소모 비용이 `39점`이지만, 마지막 벽(1→0개)은 `72점`으로 급등하여 **초반 무의미한 벽 낭비를 막고 종반 결정적 방어벽을 아끼게** 만듭니다.
  - AI가 벽을 더 공격적으로 쓰게 하려면 배열 간격을 줄이고, 벽을 더 아끼게 하려면 간격을 넓히면 됩니다.
- `JUMP_TEMPO_BONUS` (`90`): 두 말이 인접했을 때 다음 차례 플레이어가 점프로 1턴을 단축할 수 있는 이득을 즉시 반영하여, **상대 코앞에 걸어가 공짜 점프를 헌납하는 실수**를 차단합니다.
- `DIFFICULTY_LIMITS`:
  - `easy`: 깊이 1 + 일정 확률로 차선책/비효율 벽 선택
  - `medium`: 최대 깊이 5, 시간 제한 `850ms`
  - `hard`: 최대 깊이 16 반복 심화(PVS + Killer 휴리스틱), 시간 제한 `2500ms`

### 5.2 오프닝 북 (`OPENING_BOOK`, 2인 전용)
- `chooseMove2P` 맨 앞의 `probeOpeningBook()`이 먼저 조회하며, 적중하면 탐색 없이 **0ms**로 응답합니다 (결과 객체에 `book: true`, 힌트에는 `· 정석` 표시).
- **보통 · 어려움 · 힌트**에서만 사용합니다. `쉬움`(의도적 실수 유지)과 사후 수 분석(`analyzeGame`, `useBook: false`)에서는 사용하지 않습니다.
- 데이터(`OPENING_BOOK`, `L3289` 부근의 `/*BOOK_DATA_BEGIN*/ … /*BOOK_DATA_END*/` 마커 사이, 현재 148개 국면)는 수당 **6초 깊이 탐색**(실전 어려움 2.5초보다 깊음)으로 오프라인 생성한 초반 최선수 테이블입니다. AI 선공/후공 모두, 상대의 전진·옆 이동 전부와 상대 최선수(대개 벽) 응수를 7수(ply)까지 펼쳐 계산했습니다.
- **키는 기보 순서가 아니라 국면**입니다: `"<내 말><상대 말>/<내 벽 수>/<상대 벽 수>/<정렬된 벽 목록>"`. 차례인 쪽이 항상 `e1 → 9행` 방향이 되도록 상하 반전하고, 좌우 대칭(a↔i) 국면은 미러링 조회하므로 수순이 달라도(전이) 같은 국면이면 적중합니다.
- 북에서 꺼낸 수도 `Engine.applyMove`로 합법성을 재검증하며, 불법이면 일반 탐색으로 폴백합니다. 한 키에 `[['e2', 3], ['d8h', 1]]`처럼 가중치 후보 목록을 넣으면 무작위 변화도 줄 수 있습니다(`deterministic` 옵션이면 첫 후보).
- **AI 평가 함수(`EVAL_WEIGHTS` 등)를 바꿨다면 북도 다시 생성**해야 성향이 일치합니다:
  ```zsh
  cd "/Users/yang-eunseog/Downloads/쿼리도"
  /opt/homebrew/bin/node tools/build_opening_book.js index.html /tmp/book.json 6000 5   # 워커 5개 기준 약 3~5분
  /opt/homebrew/bin/node tools/inject_opening_book.js index.html /tmp/book.json          # BOOK_DATA 마커 사이 교체
  ```
  (`tools/` 스크립트는 오프라인 도구일 뿐이며 `index.html` 실행에는 필요 없습니다.)

### 5.3 AI 수정 시 주의사항
1. **반복 판정(`isPositionRepeated`)**: 단순 칸 좌표만 비교하면 상대가 새로 벽을 막아 되돌아 우회해야 할 때도 반복 페널티를 받아 이상한 벽을 버리게 됩니다. 현재처럼 **벽 상태를 포함한 전체 Zobrist 해시(`sHashHi`, `sHashLo`)** 일치 여부로만 판정해야 합니다.
2. **PVS 루트 재정렬**: `chooseMove2P` 루트 루프에서 Null-Window(`-alpha-1, -alpha`) 탐색이 fail-low된 수의 반환값은 정확한 점수가 아닌 상한값이므로, `isExact === true`로 재탐색을 통과한 수만 최선수로 승격시켜야 합니다.

---

## 6. 데스크톱 vs 아이폰(모바일) 입력 · 레이아웃 구조

- **마우스 / 맥북 트랙패드 (`evt.pointerType === 'mouse'`)**:
  - 홈 위에 커서를 올리면 즉시 반투명 벽 미리보기 표시 → **클릭 1회**로 즉시 설치 (`Space` / 우클릭 / 화면 버튼으로 `H⇄V` 전환).
- **아이폰 / 아이패드 터치 (`evt.pointerType === 'touch'`)**:
  - 마우스 오버가 없으므로 실수로 벽이 놓이는 것을 막기 위해 **드래그 + 2단계 확정 방식(`pendingTouchWall`)** 으로 동작합니다.
  - 보드 위를 탭하거나 드래그하면 손가락 위쪽 배지와 함께 벽 위치가 조정되며, 보드 하단 `#touch-wall-bar`(`벽 설치 ✓` / `방향 전환 ↻` / `취소 ✕`) 또는 동일 미리보기 벽 재탭으로 확정합니다.
- **모바일 한 화면 레이아웃 (`@media (max-width: 780px)`)**:
  - HTML 요소를 중복 생성하지 않고 `.board-area`와 `.side-panel`에 `display: contents`를 적용한 뒤 CSS `order`로 순서를 재배치하여 스크롤 없는 단일 화면을 구성합니다.
  - 모바일 `<select>`, `<textarea>`, `<input>`의 `font-size: 16px` 규칙을 유지해야 iOS Safari에서 탭할 때 화면이 강제 확대되지 않습니다.

---

## 6.5 온라인 1:1 대국 (`2p-online`, 서버 없는 P2P)

### 사용 흐름
1. **방장**: 헤더 `[온라인]` 버튼(또는 게임 모드 `2인 (온라인 친구 대국)`) → `방 만들기` → 생성된 **초대 링크**를 카톡 등으로 전송.
2. **참가자**: 링크(`https://yang888271-hub.github.io/quoridor/#join=Q1…`)를 열면 참가 화면이 자동으로 뜨고 **응답 코드**가 자동 생성됨 → 방장에게 전송. (링크 대신 코드만 붙여넣어도 됨)
3. **방장**: 응답 코드를 붙여넣고 `연결하기` → 양쪽 모두 즉시 대국 시작.
- 방장 = P0 진영, 참가자 = P1 진영. **참가자 화면은 보드를 CSS로 180° 회전**(`#board-svg.flipped`)해 자기 말이 아래에 오며, 좌표 글자만 다시 바로 세웁니다. 포인터 좌표는 `clientToSvg`에서 역변환합니다.
- 선/후공은 방장의 `선공 선택` 설정, 재대국은 아무 쪽이나 `새 게임(N)` (양쪽 동시 초기화).
- 온라인 대국 중에는 **무르기·다시하기·힌트·난이도 변경 불가**(공정성). 리플레이 보기는 가능하며 상대 수가 오면 자동 복귀합니다.
- 사용자용 설명은 도움말 창(`#help-modal`) **6번 항목**에 있습니다. 온라인 동작(절차·제한·연결 문제 대처)을 바꾸면 이 항목도 함께 고쳐 주세요.

### 구현 메모
- 시그널링 서버가 없으므로 **non-trickle ICE**(후보 수집 완료 또는 3.5초 후 SDP 일괄 전달)를 사용합니다. 코드 = `'Q1z' + base64url(deflate-raw(JSON{t,s}))` (압축 미지원 브라우저는 `'Q1p'` 평문).
- 초대 코드는 URL **해시(`#join=`)** 에 실어 서버 로그에 남지 않으며, 열자마자 `history.replaceState`로 주소창에서 지웁니다.
- DataChannel 메시지(JSON): `hello`, `new {first}`, `mv {i, n}`(i = 직전 기보 길이), `syncReq`, `sync {first, moves}`, `bye`. 기보 길이가 어긋나거나 불법 수면 **방장 기보를 기준으로 강제 동기화**합니다.
- 새로고침 시 P2P 연결은 사라지므로 진행 중 온라인 대국은 **같은 국면의 2인 로컬 대국으로 복원**됩니다.
- 연결이 열리면 `getStats()`로 실제 경로를 확인해 `[온라인 연결됨]` 버튼 툴팁/상태에 **직접 연결 / 중계 서버 경유**를 표시합니다.

### 중계(TURN) 서버
직접 P2P가 막히는 환경(양쪽 모두 대칭형 NAT인 일부 LTE/5G·회사망)에서도 연결되도록 TURN 중계를 지원합니다. 설정은 두 단계로 적용되며, **기기별 설정이 내장값보다 우선**합니다.

1. **내장값 (모든 사용자 공통, 권장)** — `SECTION 6: ONLINE`의 `TURN_DEFAULT`(`L6864` 부근, **현재 비어 있음** → 아래처럼 채우면 됨):
   ```js
   const TURN_DEFAULT = Object.freeze({
     meteredApp: 'myquoridor',      // dashboard.metered.ca 에서 만든 앱 이름 (myquoridor.metered.live)
     meteredApiKey: '<API 키>',     // 브라우저 공개용 키 — 대시보드에서 허용 도메인을 github.io로 제한
     servers: []                    // 직접 운영 coturn 등: { urls, username, credential }
   });
   ```
   Metered 키가 있으면 연결할 때마다 `https://<앱>.metered.live/api/v1/turn/credentials?apiKey=…`로 임시 자격 증명을 받아(10분 캐시, 4초 시간 제한) STUN 목록 뒤에 붙입니다. 조회에 실패해도 STUN만으로 계속 진행합니다.
2. **기기별 설정** — 온라인 팝업의 `중계(TURN) 서버 설정` 접이식 영역: Metered 앱 이름/API 키 또는 `turn:`/`turns:` 주소·사용자·비밀번호 입력, `항상 중계 서버로만 연결`(`iceTransportPolicy: 'relay'`, IP 비공개·테스트용), `중계 연결 테스트`(relay 전용으로 후보를 모아 실제 할당 여부 확인), `내장값으로`. 저장소 키: `quoridor_turn_config_v1`.
- 무료 Metered Open Relay는 월 20GB 정도로 알려져 있으며, 쿼리도는 수 하나가 수십 바이트라 사실상 무제한입니다(가입·대시보드에서 현재 한도 확인).
- TURN이 설정되면 ICE 수집 대기 시간이 3.5초 → 6초로 늘어나 초대/응답 코드 생성이 조금 느려질 수 있습니다.
- **검증 현황 (2026-12-05)**: 설정 폼 → `RTCPeerConnection` 설정 전달(`turn:`/`turns:`·사용자·비밀번호·relay 정책), 입력 검증, Metered 엔드포인트 호출(가짜 키로 HTTP 401 확인), 내장값 복귀는 헤드리스 Chrome에서 확인했습니다. **실제 TURN 서버를 경유한 대국 연결은 아직 검증하지 못했습니다** (로컬 coturn 시도 시 Chrome이 `127.0.0.1` TURN을 사용하지 않아 실패, LAN IP로 띄우는 것은 권한 검사에서 차단 → 테스트용으로 설치했던 coturn은 삭제함). 실제 키를 넣은 뒤 온라인 팝업의 `중계 연결 테스트`로 확인하세요.
- 내장 미리보기 브라우저처럼 WebRTC가 막힌 환경에서는 ICE 후보가 0개라 연결되지 않습니다. 검증은 실제 Chrome으로 하세요:
  ```zsh
  /opt/homebrew/bin/node tools/e2e_online_test.mjs   # 헤드리스 Chrome 2탭: 링크 참가·반전 보드·수/벽 동기화·재대국·끊김 13항목
  ```

## 7. 테스트 및 배포 운영 명령어

### 7.1 자가진단 테스트 실행 방법
1. **브라우저 화면에서 확인**:
   - 로컬 파일 뒤나 배포 URL 뒤에 `?test`를 붙여 접속합니다 (예: `https://yang888271-hub.github.io/quoridor/?test`).
   - 총 12개 스위트(2인 점프 4종, 벽 규칙 4종, 4인 특수 규칙, 오프닝 북 전수 검증, 무작위 300국면 합법성, AI vs AI 20판 완주 및 승률)가 모두 `통과(PASS)`인지 확인합니다.
2. **맥북 터미널(Node.js)에서 2초 만에 헤드리스 검증**:
   ```zsh
   cd "/Users/yang-eunseog/Downloads/쿼리도"
   /opt/homebrew/bin/node -e '
   const fs = require("fs");
   const code = fs.readFileSync("index.html", "utf8").match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\(function bootstrap\(\)[\s\S]*$/, "");
   const { createEngine, createAIManager, createSelfTest } = new Function(code + "; return { createEngine, createAICore, createAIManager, createSelfTest };")();
   const eng = createEngine();
   const res = createSelfTest(eng, createAIManager(eng)).runFullSuiteSync();
   console.table(res.results.map(r => ({ category: r.category, name: r.name, status: r.status })));
   '
   ```

### 7.2 온라인 대국 E2E 테스트 (실제 WebRTC)
- 앱 내장 미리보기 브라우저는 WebRTC가 막혀 있으므로 **Google Chrome이 설치된 맥에서 헤드리스로** 실행합니다 (약 15초):
  ```zsh
  cd "/Users/yang-eunseog/Downloads/쿼리도"
  /opt/homebrew/bin/node tools/e2e_online_test.mjs
  ```
- 검증 13항목: 초대 링크 생성 → `#join=` 링크로 참가·응답 코드 자동 생성 → 연결 → 방장/참가자 시점(보드 반전) → 무르기·힌트 비활성 → 상대 차례 클릭 무시 → 수·벽 동기화(반전 보드에서 벽 좌표 정확성 포함) → 재대국 → 연결 끊김 알림 → 페이지 오류 없음.
- 같은 브라우저의 두 탭끼리 연결하려고 `--disable-features=WebRtcHideLocalIpsWithMdns` 플래그를 씁니다. 스크립트 안 `FILE` 경로가 이 폴더의 절대 경로로 고정되어 있으니 폴더를 옮기면 함께 수정하세요.
- TURN까지 검증하려면 루프백이 아닌 주소의 TURN 서버(사용자 `qtest` / 비밀번호 `qpass`)를 준비한 뒤 `TURN_URL=turn:<IP>:3478 node tools/e2e_online_test.mjs`로 실행합니다 (중계 테스트 성공/실패·relay 경유 연결 3항목 추가).

### 7.3 `tools/` 폴더 (오프라인 개발 도구 · 배포 페이지 실행에는 불필요)
| 파일 | 용도 |
| :--- | :--- |
| `build_opening_book.js` | 초반 국면을 깊게 탐색해 오프닝 북 JSON 생성 (5.2절) |
| `inject_opening_book.js` | 생성한 JSON을 `index.html`의 `BOOK_DATA` 마커 사이에 주입 |
| `e2e_online_test.mjs` | 헤드리스 Chrome 2탭 온라인 대국 E2E 테스트 (7.2절) |

### 7.4 수정 사항 GitHub Pages 재배포 방법
`index.html`을 수정한 뒤 아이폰 접속 주소(`https://yang888271-hub.github.io/quoridor/`)에 반영하려면 아래 명령만 실행하면 됩니다 (푸시 후 약 30~60초 내 자동 반영).

```zsh
cd "/Users/yang-eunseog/Downloads/쿼리도"
git add index.html HANDOVER.md tools
git commit -m "업데이트 내용 요약"
git push origin main
```

---

## 8. 향후 확장 포인트 제안

- ~~**오프닝 북(Opening Book) 추가**~~ → **2026-12-05 구현 완료** (5.2절 참고).
- ~~**온라인 실시간 대국 확장**~~ → **2026-12-05 구현 완료** (6.5절, 서버 없는 WebRTC P2P + TURN 중계 지원).
- 추가 아이디어: 끊김 후 재접속 시 `sync` 메시지로 이어 두기(현재는 새로고침 시 로컬 2인 대국으로 전환), 대국 시간 제한(체스 클록), 온라인 채팅/이모지, 4인 온라인, 오프닝 북 가중치 후보로 포석 다양화, 4인 모드용 북.
