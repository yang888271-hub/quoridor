# 쿼리도 (Quoridor) vs AI — 프로젝트 인수인계서

- **최초 작성일**: 2026-12-05 · **최종 업데이트**: 2026-12-07 (이번 커밋 기준 — 학습 북 확장 1606국면)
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
| `5bd2f54` | 인수인계서 갱신: 변경 이력·도움말 메모 |
| `76f42d3` | **끊긴 뒤 재접속**(대국 ID로 이어 두기, 새로고침 후 복원, 로컬 2인으로 이어 두기) → 6.5절 · **AI 반복 페널티 부호 버그 수정** + 오프닝 북 195국면 재생성 + `tools/ai_match.mjs` → 5.3·5.4절 |
| `88adcbf` | 인수인계서 갱신: 변경 이력·재접속 저장 메모 |
| `aa2b3e0` | **모바일 배포(PWA)**: 매니페스트·서비스 워커(오프라인)·앱 아이콘 4종·링크 미리보기·안드로이드 설치 버튼 → 6.6절 |
| `f44f923` | **AI 대폭 강화**: 남은 벽 가치(`WALL_CURVE`) 3배 상향 — 기존 AI 대비 수당 1.5초 60판 57승 3패, 600ms 120판 109승 9패 2무 · 오프닝 북 94국면 재생성 → 5.1·5.4절 |
| `83addc7` | **테마**: 말 모양 6종(동그라미·물고기·고양이·펭귄·병아리 — 모두 오리지널 그림 · 내 사진) + 보드 테마 7종 → 6.7절 · **여러 기보 한 번에 넣기 + 브라우저 AI 학습**(학습 북) · 사용자 기보 15판으로 **내장 학습 북** 생성 → 5.5절 · **보통 난이도 깊이 5→7**(+164 Elo) → 5.1절 · 기보 복사 시 선공 표시 오류 수정 |
| `90fdbe8` | **대국 종료 자동 학습**: 2인 대국이 끝나면 AI 차례 국면을 학습 전용 워커에서 자동 복습(설정으로 끄기 가능, 학습 중 요청은 대기열) → 5.5절 |
| `5d941ef` | 인수인계서 갱신: 자동 학습 커밋 번호 반영 |
| `75f9b95` | **완료 대국 목록이 안 보이던 버그 수정**(모달 안 스크롤 영역이 0 높이로 눌림 → `.modal-card > * { flex-shrink: 0 }`) · **[기록·학습 내용 내보내기]**(기록 전체 + `#LEARNED` 줄) · 붙여넣기 시 `#LEARNED` 합치기 · `learn_from_games.mjs`가 내보낸 텍스트를 그대로 읽음 · 사용자 기보 1판 추가 학습(내장 학습 북 530국면) → 5.5절 |
| `e0f5047` | 인수인계서 갱신: 날짜·커밋 번호 |
| `eba80ee` | **사용자 기록·학습 반영**: 엣지에서 [기록·학습 내용 내보내기]한 20판 + 브라우저 학습 416국면을 `learn_from_games.mjs`로 합침 → 새 AI 차례 국면 153개 6초 학습 + 브라우저 학습 1개 추가(나머지는 이미 6초 학습본 존재) · 내장 학습 북 684국면 (사람 9승 · AI 11승) → 5.5절 |
| `6400921` | 인수인계서 갱신: 엣지 학습 반영 커밋 번호 |
| `53bdac6` | 인수인계서 갱신: 변경 이력 순서 정리, 기록 삭제·학습 보존 안내(5.5절) |
| `73e822e` | **사용자 기보 5판 추가 학습**: 내보내기 텍스트(5판 + `#LEARNED` 브라우저 학습)를 `learn_from_games.mjs`로 합침 → 새 AI 차례 국면 114개 6초 학습(브라우저 학습 국면은 모두 이미 존재) · 내장 학습 북 **798국면** (AI 4승 · 사람 1승) → 5.5절 |
| (이번 커밋) | **학습 북 확장(사람 응수 펼치기)**: 새 도구 `tools/expand_learned_book.mjs` — 지금까지의 기보 41판에서 AI 차례 국면 798개마다 "AI가 둔 뒤 사람이 다르게 응수했다면?"(최단 경로를 줄이는 말 이동 전부 + 사람 입장 최선수 1초 탐색)을 펼쳐 그다음 AI 차례 국면 808개를 6초 학습 → 내장 학습 북 **1606국면**. 표본 200개 중 34개(17%)는 실전 어려움(2.5초)이 다른 수를 두던 국면 → 5.5절 · 인수인계서 갱신(5판 학습 이력·줄 번호) |

### 0.2 검증 현황
| 항목 | 상태 | 방법 |
| :--- | :--- | :--- |
| 규칙·AI 자가진단 14개 스위트 (기보 학습 추가) | ✅ 전부 통과 | 7.1절 Node 헤드리스 명령 |
| 오프닝 북 94국면 × 4시점 | ✅ 통과 | 자가진단 `오프닝 북` 스위트 |
| 온라인 대국 (직접 P2P) + 재접속 시나리오 | ✅ 25/25 통과 | `tools/e2e_online_test.mjs` (헤드리스 Chrome 2탭) |
| TURN 설정 전달·입력 검증·Metered 호출 | ✅ 확인 | 헤드리스 Chrome (가짜 키 → HTTP 401 응답 확인) |
| **TURN 서버를 실제로 경유한 연결** | ⚠️ 미검증 | Metered 키 확보 후 `중계 연결 테스트` 버튼으로 확인 필요 |
| **서로 다른 실제 기기(아이폰 ↔ 맥 등) 간 온라인 대국** | ⚠️ 미검증 | 같은 Wi-Fi에서 먼저 시험 권장 |
| 도움말 6번(온라인 대국 사용법) 표시 | ✅ 확인 | 미리보기 브라우저에서 도움말 창 열어 확인 |
| 홈 화면 앱(PWA) 설치 조건·오프라인 실행 | ✅ 확인 | 로컬 서버 + 헤드리스 Chrome: 매니페스트 오류 0, 설치 가능 판정 오류 0, 오프라인 새로고침 정상 |
| **실제 폰에서 홈 화면 설치·오프라인 실행** | ⚠️ 미검증 | 배포 후 아이폰 Safari·안드로이드 Chrome에서 확인 |
| AI 반복 부호 수정 효과 | ✅ 측정 | `tools/ai_match.mjs`: AI끼리 무승부 27% → 0% (5.4절) |
| 말 모양 6종 · 보드 테마 7종 표시 | ✅ 확인 | 미리보기 브라우저에서 캐릭터 확대 렌더링·보드 색 적용 확인 |
| 대국 종료 자동 학습 · 학습 중 새 대국 AI 응답 | ✅ 확인 | 미리보기 브라우저: 승리 직후 7국면 자동 학습 시작, 학습 중 AI가 바로 응수 |
| 여러 기보 붙여넣기 · 브라우저 학습(진행·멈춤·저장) | ✅ 확인 | 미리보기 브라우저에서 2판 추가·학습 시작/멈춤·`localStorage` 저장 확인 |
| 보통 난이도 깊이 7 | ✅ 측정 | 기존 보통 상대 200판 144승 56패 (+164 Elo, 5.1절) |
| **실제 폰에서 사진 말 고르기 · 학습 실행** | ⚠️ 미검증 | 아이폰 Safari 사진 선택·백그라운드 탭 학습 속도 확인 필요 |

### 0.3 남은 작업 (우선순위 순)
1. **Metered 무료 계정 생성 → 앱 이름·API 키를 `TURN_DEFAULT`에 입력** (6.5절). 대시보드에서 허용 도메인을 `yang888271-hub.github.io`로 제한.
2. 실제 기기 두 대로 온라인 대국 확인 (같은 Wi-Fi → LTE ↔ Wi-Fi 순서).
3. ~~도움말 모달에 온라인 대국 사용법 추가~~ → 완료.
4. ~~끊긴 뒤 재접속~~ → 완료 (6.5절 "끊긴 뒤 재접속"). 실제 기기에서 Wi-Fi 끊김 → 재초대 흐름 확인 권장.
5. ~~AI 벽 낭비~~ → 벽 가치 3배로 해결 (5.4절, 기존 대비 +400 Elo 수준). 추가 강화는 5.4절 시사점 참고.
6. ~~사용자 기보 분석·학습~~ → 완료 (5.5절). 사용자가 새 기보를 주면 `tools/learn_from_games.mjs`로 내장 학습 북에 추가.
7. 학습 북 국면 수가 크게 늘면(수천 개) `index.html` 크기·매 수 `learnedBook` 전달 비용 점검.

---

## 1. 프로젝트 개요 및 핵심 설계 원칙 (유지보수 시 필수 준수)

본 프로젝트는 설치·빌드·별도 웹서버 없이 **맥북 Finder에서 `index.html` 더블클릭(`file://` 프로토콜)** 만으로 즉시 실행되며, 동시에 **아이폰(iOS Safari / 홈 화면 웹앱)** 에서도 한 화면 터치 조작으로 플레이할 수 있는 쿼리도 보드게임입니다.

코드를 수정하거나 기능을 추가할 때 아래 **4가지 핵심 제약**을 반드시 유지해야 합니다.

1. **단일 HTML 파일 유지**: 모든 스타일(`<style>`), 마크업(`<body>`), 스크립트(`<script>`)는 `index.html` 한 파일 안에 위치해야 합니다.
   - 예외(선택 파일): 홈 화면 앱 설치·오프라인용 `manifest.webmanifest`, `sw.js`, `icons/*.png` (6.6절). 이 파일들이 없어도 `index.html` 단독으로 게임은 100% 동작해야 합니다 (아이콘은 캔버스로 대체, 서비스 워커는 https에서만 등록).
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
| `L1 ~ L1440` | `<head>` & `<style>` | iOS/안드로이드 웹앱 메타태그, 링크 미리보기(Open Graph), 매니페스트·아이콘 링크, 라이트/다크 CSS 변수, 데스크톱 2단 레이아웃 및 모바일(`<= 780px`) 한 화면 반응형 스타일 |
| `L1442 ~ L1874` | `<body>` HTML | 보드 영역, 기보 모달의 **여러 기보 넣기·AI 학습** 칸, 도움말 7번(테마·학습), 터치 벽 확인 바(`#touch-wall-bar`), 리플레이/분석 바, 사이드 패널, 모바일 드로어, 모달 4종(승패·기보·**온라인**·도움말 — 도움말 6번에 온라인 대국 사용법), SelfTest 테이블 |
| `L1875 ~ L2519` | **`SECTION 1: ENGINE`** (`createEngine`) | 2인/4인 초기 상태 생성, 말 이동·점프·대각선 생성, 벽 겹침·교차·경로 차단(BFS) 판정, 승리 판정, 기보 변환(`e2`, `e3h`, `e3v`) |
| `L2521 ~ L5906` | **`SECTION 2: AI Core`** (`createAICore`) | PVS Negamax + 알파베타 + 반복 심화, Zobrist 해싱 + 트랜스포지션 테이블(`2^18`), 다중 최단경로(DAG) 분석, 선제 방어벽 탐색, **오프닝 북(`OPENING_BOOK`)**, **학습 북(`LEARNED_BOOK`, `L3595` 부근, 1606국면 · `learnPosition`)**, 4인 AI, 사후 수 분석(`analyzeGame`) |
| `L5908 ~ L6110` | **`SECTION 2: AI Manager`** (`createAIManager`) | `Blob` URL Web Worker 생성·통신 관리 및 특수 보안 제한 환경용 `setTimeout` 비동기 안전 폴백 |
| `L6112 ~ L9555` | **`SECTION 3: UI`** (`createUI`) | **온라인 대국 컨트롤러**(모달·동기화·보드 180° 반전·**끊긴 뒤 재접속/이어 두기**), SVG 7개 레이어 분리 렌더링, 200ms 이동·벽 애니메이션, 마우스 호버 vs 터치 드래그 2단계 벽 설치 분기, 무르기/다시하기, 힌트, 형세 바, 리플레이·수 분석 차트, `localStorage` 자동 저장/복원, `<canvas>` 홈 화면 아이콘 생성, **말 모양·보드 테마**(캐릭터 4종 SVG·사진 말·보드 7종, 6.7절), **여러 기보 넣기·브라우저 AI 학습**(5.5절) |
| `L9557 ~ L9929` | **`SECTION 6: ONLINE`** (`createOnline`) | 서버 없는 WebRTC DataChannel P2P 전송: 초대/응답 코드 생성·압축(`deflate-raw` + base64url), **TURN 설정·Metered 자격 증명 조회·중계 테스트**, 연결 경로 판별, 연결 상태 이벤트 |
| `L9931 ~ L10101` | **`SECTION 4: AUDIO`** (`createAudio`) | 나무 말 이동음('톡'), 벽 설치음('탁'), 불법 수 경고음, 승리/패배 화음 합성 및 음소거 상태 저장 |
| `L10103 ~ L10714` | **`SECTION 5: SELFTEST`** (`createSelfTest`) | URL에 `?test` 포함 시 2인 점프/벽 규칙, 4인 규칙, 오프닝 북 전수 검증, AI 반복 회피, 무작위 300국면 합법성, AI vs AI 20판 자가대국 자동 검증 |
| `L10716 ~ L10770` | `bootstrap()` | 모듈 인스턴스 연결, `?test` 파라미터 감지 분기, **서비스 워커 등록·앱 설치 버튼**(6.6절) |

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
| `quoridor_active_game_v1` | 진행 중인 대국의 설정·전체 기보·무르기 스택 위치 자동 저장 (온라인 대국은 `onlineGameId`·내 진영 포함) | 새로고침 시 자동 복원 (온라인 대국은 '끊긴 온라인 대국'으로 복원 → 재접속 시 이어 두기) |
| `quoridor_finished_records_v1` | 종료된 대국 기록 목록 (최대 200건 — `MAX_RECORDS`, 가져온 기보는 `imported: true`: 일시, 모드, 난이도, 승패, 기보 문자열) | 리플레이 및 사후 수 분석 연동 |
| `quoridor_theme_pref_v1` | 화면 테마 설정 (`'auto'` / `'light'` / `'dark'`) | 기본값 `'auto'` (OS 설정 추종) |
| `quoridor_turn_config_v1` | 이 기기 전용 중계(TURN) 서버 설정 (Metered 앱/키, 직접 입력 서버, 중계 전용 여부) | 없으면 코드의 `TURN_DEFAULT` 사용 |
| `quoridor_board_theme_v1` | 보드 테마 (`wood`·`ocean`·`sakura`·`forest`·`night`·`candy`·`stone`) | 6.7절. `<html data-board>`로 적용 |
| `quoridor_auto_learn_v1` | 대국 종료 자동 학습 여부 (`'1'` 기본 / `'0'`) | 5.5절 |
| `quoridor_learned_book_v1` | 이 기기에서 학습한 국면 `{ v:1, book: {키: 수}, meta: {키: 깊이} }` | 5.5절. 국면당 약 60바이트 |
| `quoridor_piece_theme_v1` | 말 모양 `{ style: 'classic'|'fish'|'cat'|'penguin'|'chick'|'photo', me, opp }` (`me`/`opp`는 160px JPEG data URL 또는 `null`) | 6.7절. 사진 2장 합계 약 20~30KB |
| `quoridor_audio_muted_v1` | 효과음 음소거 여부 (`'1'` / `'0'`) | Safari 오디오 언락 자동 처리 |

---

## 5. AI 엔진 핵심 원리 및 튜닝 가이드

AI 강도나 성향을 조정하고 싶을 때는 `SECTION 2: AI` 상단(`EVAL_WEIGHTS`, `L2526` 부근)의 상수만 수정하면 됩니다.

### 5.1 주요 튜닝 상수 (`EVAL_WEIGHTS` & `WALL_CURVE` & `DIFFICULTY_LIMITS`)
- `PATH_DIFF_W1` (`110`): `(상대 최단거리 - 내 최단거리)` 1칸당 점수.
- `WALL_CURVE` (`[0, 216, 402, 570, 726, 870, 1008, 1140, 1266, 1389, 1506]`): 남은 벽 개수(`0~10개`)에 따른 누적 가치. **2026-12-05에 기존(`[0, 72, … 502]`)의 3배로 상향** — AI가 경로 +1 정도의 작은 이득에 벽을 낭비하던 것이 가장 큰 약점이었습니다 (5.4절 측정). `PATH_DIFF_W1`(110)과의 비율이 핵심이므로 둘 중 하나를 바꾸면 반드시 대전 측정하세요.
  - 벽이 많을 때(10→9개)는 벽 1개 소모 비용이 `39점`이지만, 마지막 벽(1→0개)은 `72점`으로 급등하여 **초반 무의미한 벽 낭비를 막고 종반 결정적 방어벽을 아끼게** 만듭니다.
  - AI가 벽을 더 공격적으로 쓰게 하려면 배열 간격을 줄이고, 벽을 더 아끼게 하려면 간격을 넓히면 됩니다.
- `JUMP_TEMPO_BONUS` (`90`): 두 말이 인접했을 때 다음 차례 플레이어가 점프로 1턴을 단축할 수 있는 이득을 즉시 반영하여, **상대 코앞에 걸어가 공짜 점프를 헌납하는 실수**를 차단합니다.
- `DIFFICULTY_LIMITS`:
  - `easy`: 깊이 1 + 일정 확률로 차선책/비효율 벽 선택
  - `medium`: 최대 깊이 **7**, 시간 제한 `850ms` (2026-12-06 깊이 5→7: 사용자 기보의 손해 수 56개 중 보통(깊이 5)은 21개를 그대로 반복했고, 깊이 7은 기존 보통 상대 200판 144승 56패 +164 Elo)
  - `hard`: 최대 깊이 16 반복 심화(PVS + Killer 휴리스틱), 시간 제한 `2500ms`

### 5.2 오프닝 북 (`OPENING_BOOK`, 2인 전용)
- `chooseMove2P` 맨 앞의 `probeOpeningBook()`이 먼저 조회하며, 적중하면 탐색 없이 **0ms**로 응답합니다 (결과 객체에 `book: true`, 힌트에는 `· 정석` 표시).
- **보통 · 어려움 · 힌트**에서만 사용합니다. `쉬움`(의도적 실수 유지)과 사후 수 분석(`analyzeGame`, `useBook: false`)에서는 사용하지 않습니다.
- 데이터(`OPENING_BOOK`, `L3490` 부근의 `/*BOOK_DATA_BEGIN*/ … /*BOOK_DATA_END*/` 마커 사이, 현재 94개 국면 — 2026-12-05 벽 가치 3배 엔진으로 재생성. 벽을 아끼게 되어 벽 응수 분기가 줄어 국면 수가 감소)는 수당 **6초 깊이 탐색**(실전 어려움 2.5초보다 깊음)으로 오프라인 생성한 초반 최선수 테이블입니다. AI 선공/후공 모두, 상대의 전진·옆 이동 전부와 상대 최선수(대개 벽) 응수를 7수(ply)까지 펼쳐 계산했습니다.
- **키는 기보 순서가 아니라 국면**입니다: `"<내 말><상대 말>/<내 벽 수>/<상대 벽 수>/<정렬된 벽 목록>"`. 차례인 쪽이 항상 `e1 → 9행` 방향이 되도록 상하 반전하고, 좌우 대칭(a↔i) 국면은 미러링 조회하므로 수순이 달라도(전이) 같은 국면이면 적중합니다.
- 북에서 꺼낸 수도 `Engine.applyMove`로 합법성을 재검증하며, 불법이면 일반 탐색으로 폴백합니다. 한 키에 `[['e2', 3], ['d8h', 1]]`처럼 가중치 후보 목록을 넣으면 무작위 변화도 줄 수 있습니다(`deterministic` 옵션이면 첫 후보).
- **AI 평가 함수(`EVAL_WEIGHTS` 등)를 바꿨다면 북도 다시 생성**해야 성향이 일치합니다:
  ```zsh
  cd "/Users/yang-eunseog/Downloads/쿼리도"
  nice -n 19 /opt/homebrew/bin/node tools/build_opening_book.js index.html /tmp/book.json 6000 2   # 팬 소음 방지: 최저 우선순위 · 워커 2개 ≈ 5~10분
  /opt/homebrew/bin/node tools/build_opening_book.js index.html /tmp/book.json 6000 9              # 팬 소음 상관없을 때: 워커 9개 ≈ 1~2분
  /opt/homebrew/bin/node tools/inject_opening_book.js index.html /tmp/book.json          # BOOK_DATA 마커 사이 교체
  ```
  (`tools/` 스크립트는 오프라인 도구일 뿐이며 `index.html` 실행에는 필요 없습니다.)

### 5.3 AI 수정 시 주의사항
1. **반복 판정(`isPositionRepeated`)**: 단순 칸 좌표만 비교하면 상대가 새로 벽을 막아 되돌아 우회해야 할 때도 반복 페널티를 받아 이상한 벽을 버리게 됩니다. 현재처럼 **벽 상태를 포함한 전체 Zobrist 해시(`sHashHi`, `sHashLo`)** 일치 여부로만 판정해야 합니다.
   - **부호 주의 (2026-12-05 수정)**: `negamax` 안의 반복 판정은 "반복을 만든 수"를 받은 쪽(현재 차례) 시점이므로 **`+REPETITION_PENALTY`를 반환**해야 부모(반복을 만든 쪽)가 부호 반전 후 `-350`을 받습니다. 과거에는 `-`를 반환해 반복을 만든 쪽이 오히려 +350 보너스를 받았고, 그 결과 AI끼리 출발선에서 `e1↔f1`, `e8↔e9`를 220수 동안 왕복하는 무승부 루프(약 27%)가 생겼습니다. 자가진단 `AI 반복 회피` 스위트가 이 회귀를 잡습니다.
2. **PVS 루트 재정렬**: `chooseMove2P` 루트 루프에서 Null-Window(`-alpha-1, -alpha`) 탐색이 fail-low된 수의 반환값은 정확한 점수가 아닌 상한값이므로, `isExact === true`로 재탐색을 통과한 수만 최선수로 승격시켜야 합니다.

---

### 5.4 AI 대전 측정 장치 (`tools/ai_match.mjs`) 와 측정 기록
- AI를 바꿨다면 감으로 판단하지 말고 **기존(커밋된) 엔진과 맞붙여** 확인합니다. 같은 초반 국면을 흑백 바꿔 한 쌍으로 두고 승률·Elo 차이(95% 신뢰구간)를 냅니다. 오프닝 북은 끄고(`useBook:false`) 순수 탐색·평가만 비교합니다.
  ```zsh
  cd "/Users/yang-eunseog/Downloads/쿼리도"
  git show HEAD:index.html > /tmp/base.html
  nice -n 19 /opt/homebrew/bin/node tools/ai_match.mjs /tmp/base.html index.html 100 200 2   # 100판 · 수당 200ms · 워커 2개 ≈ 7분
  SEED=777 nice -n 19 /opt/homebrew/bin/node tools/ai_match.mjs /tmp/base.html index.html 100 200 2   # 다른 초반 국면 세트
  ```
- **팬 소음 주의**: 워커를 8개 이상 쓰면 맥 팬이 크게 돕니다. `nice -n 19` + 워커 2개를 기본으로 하세요. 100판의 95% 신뢰구간이 ±70 Elo 정도로 넓으므로, 작은 개선은 시드를 바꿔 200판 이상으로 판단합니다.
- **2026-12-05 측정 기록** (수당 200ms, 기준 = 반복 부호 수정본):
  | 시도 | 결과 | 판정 |
  | :--- | :--- | :--- |
  | 반복 페널티 부호 수정 (vs 수정 전) | 60판 30승 30패, **무승부 27% → 0%**, 평균 107수 → 67수 | ✅ 채택 (실전 왕복 루프 제거) |
  | LMR (뒤쪽 벽 수 감축 탐색) | 200판 98승 102패 (49%) | ❌ 효과 없음 → 코드 제거 |
  | LMR + 경주 연장 탐색 (골 2칸 이내 1수 연장) | 100판 42승 58패 (-56 Elo) | ❌ 손해 → 코드 제거 |
  | `TURN_BONUS` 48 → 110 | 100판 52승 48패 (+14 Elo, 유의하지 않음) | ❌ 보류 |
- **2026-12-05 2차 측정 (벽 가치 튜닝, 워커 10개)** — 각 200판·수당 200ms, "기준"은 직전 단계 채택본:
  | 시도 | 결과 | 판정 |
  | :--- | :--- | :--- |
  | `WALL_CURVE` ×1.4 (vs 기존) | 144승 56패 (**+164 Elo**) | 다음 단계로 |
  | ×2.3 (vs ×1.4) | 134승 66패 (+123) | 다음 단계로 |
  | **×3.0** (vs ×2.3) | 125승 75패 (+89) | ✅ **채택** |
  | ×4.0 / ×5.5 (vs ×2.3) | +38 / -53, ×4.0 vs ×3.0 직접 대결 96승 104패 | ❌ 과도하게 아끼면 오히려 약함 |
  | 곡선 모양: 선형 150/개 · 더 오목하게 (vs ×3.0) | 86승 113패 / 98승 102패 | ❌ 기존 모양 유지 |
  | `PATH_DIFF_W1` 140 / 90 (vs ×3.0) | 77승 123패 / 92승 108패 | ❌ 110 유지 |
  | 상대 첫 응수(ply 1)에도 루트 수준 정밀 분석(방어벽·준비벽) | 2회 합산 400판 212승 188패 (53%) | ❌ 유의하지 않음, 보류 |
  | **최종 확인: ×3.0 vs 기존, 수당 600ms** | **120판 109승 9패 2무 (+417 Elo)** | ✅ |
  | **최종 확인: 최종본 vs 기존, 수당 1500ms** (실전 어려움 2.5초에 근접) | **60판 57승 3패 (+512 Elo)** | ✅ |
- 남은 약점: 서로 막힌 통로에서 두 말이 비켜 주지 않고 왕복하는 교착(120판 중 2판, 220수 무승부)이 드물게 생깁니다.
- 시사점: 탐색 가속 기법(LMR·연장)은 효과가 없었고, **평가 함수 상수(특히 벽 가치)** 가 실력을 크게 좌우했습니다. 다음 후보: 경로 폭(최단경로 개수)·벽 잔량 비대칭 경주 판정 같은 평가 항목 추가, 교착 왕복 해소.

### 5.5 기보 학습 (학습 북 `LEARNED_BOOK` · 사용자 학습 북)
- **원리**: 실제로 둔 대국에서 AI 차례였던 국면을 실전보다 깊게(브라우저 4초 / 오프라인 도구 6초) 다시 탐색해 최선수를 "국면 → 수" 표로 저장합니다. 같은 국면이 다시 나오면 탐색 없이 그 수를 둡니다. 키·표기는 오프닝 북과 같은 정규화(차례인 쪽 시점, 좌우 대칭 조회)이며, **수 번호·벽 개수 제한 없이 정확히 같은 국면이면** 적용됩니다.
- **조회 순서** (`probeOpeningBook` → `probeLearnedBook`): ① 오프닝 북(12수 이내, 6초 탐색·가중치 변화) → ② 사용자 학습 북(`options.learnedBook`, UI가 매 수 전달) → ③ 내장 학습 북(`LEARNED_BOOK`). 보통·어려움·힌트에서만 쓰고 쉬움·사후 분석(`useBook:false`)에서는 쓰지 않습니다. 결과에 `learned: true`, 힌트에는 `· 학습` 표시.
- **브라우저 학습 (사용자)**: [기보 저장·불러오기] → **여러 기보 한 번에 넣기**. `splitBulkNotation()`이 `[모드:…]` 머리말(없으면 빈 줄)로 판을 나누고 기보 표기만 남깁니다(날짜·메모 무시). `importBulkGames()`가 같은 수순을 빼고 기록에 추가, `runLearning()`이 `collectLearnTargets()`(2p-ai는 상단 AI 차례, 사람끼리 대국은 양쪽, 이미 학습한 국면 제외)를 하나씩 `AIManager.learnPositionAsync()`(워커의 `LEARN_POSITION` → `AI.learnPosition`)로 학습합니다. 5국면마다 저장, 멈추기 가능.
- **대국 종료 자동 학습 (2026-12-06)**: `handleGameFinished()`가 기록을 처음 저장할 때 `autoLearnFinishedGame()`을 호출해 방금 끝난 2인 대국을 `runLearning()`에 넘깁니다. 승패 창에 "AI가 이 대국의 N국면을 복습합니다" 안내. 기보 창의 **[대국이 끝나면 AI가 자동으로 복습]** 체크로 끄기 가능(`quoridor_auto_learn_v1`). 학습이 진행 중이면 `learnQueue`에 쌓였다가 이어서 학습하고, [학습 멈추기]를 누르면 대기열도 비웁니다.
- **학습 전용 워커**: `AIManager.learnPositionAsync()`는 대국 AI 워커와 **별도의 워커**(`learnWorker`, 같은 `buildWorkerScript()`)를 씁니다. 그래서 학습(국면당 4초) 중에 새 대국을 시작해도 AI 응답이 밀리지 않습니다. 워커를 못 쓰는 환경에서는 메인 스레드에서 국면당 최대 1.2초로 학습합니다.
- **사용자 학습 → 모든 사용자 AI 반영 흐름**: 사용자가 [기록·학습 내용 내보내기]를 누르면 기록 전체(오래된 순, 한 줄에 한 판)와 마지막 줄 `#LEARNED {"v":1,"book":{…}}`가 복사됩니다. 이 텍스트를 파일로 저장해 `learn_from_games.mjs`에 넣으면 ① 기보의 AI 차례 국면을 6초 탐색으로 새로 학습하고 ② `#LEARNED`의 브라우저 학습 국면은 `isLegalBookEntry()`로 키를 국면으로 되살려 합법성을 확인한 뒤 합칩니다(같은 키는 6초 탐색 결과·기존 항목 우선). 커밋·푸시하면 모든 사용자에게 반영됩니다. 같은 텍스트를 다른 기기의 여러 기보 칸에 붙여넣으면 `mergeLearnedFromText()`가 학습 내용도 옮깁니다.
- **기록 삭제와 학습 보존**: 대국 기록(`quoridor_finished_records_v1`)과 학습 북(`quoridor_learned_book_v1`)은 따로 저장됩니다. [기록 전체 삭제]·기록별 [삭제]는 기록만 지우고, 학습 북을 지우는 것은 [학습 내용 지우기]뿐입니다. 내장 학습 북(`LEARNED_BOOK`)에 반영된 판은 사용자가 기록을 지워도 AI에서 사라지지 않습니다. 같은 판을 다시 학습시켜도 이미 있는 국면은 건너뜁니다. 사용자에게는 "반영이 끝난 기록은 지워도 된다, 다시 보고 싶으면 지우기 전에 내보내기 텍스트를 보관"하라고 안내했습니다(2026-12-07).
- **완료 대국 목록 버그 (2026-12-07 수정)**: 기보 창에 여러 기보·학습 칸이 추가되며 창 내용이 `max-height: 86vh`를 넘자, flex 열 안의 `overflow-y: auto` 목록(`#saved-games-list`)이 `min-height: 0` 취급으로 0 높이까지 줄어 기록이 있어도 안 보였습니다. `.modal-card > * { flex-shrink: 0; }`로 창 전체가 스크롤되게 고쳤습니다. 모달에 칸을 더 넣을 때 참고.
- **내장 학습 북 만들기 (개발자)**: 기보 텍스트 파일을 그대로 넣으면 AI 차례 국면을 학습해 `/*LEARNED_DATA_BEGIN*/ … /*LEARNED_DATA_END*/` 마커 사이에 **추가**합니다(기존 항목 유지, 이미 있는 국면 건너뜀).
  ```zsh
  /opt/homebrew/bin/node tools/learn_from_games.mjs ~/Desktop/games.txt 6000 10          # 국면당 6초 · 워커 10개
  nice -n 19 /opt/homebrew/bin/node tools/learn_from_games.mjs ~/Desktop/games.txt 6000 2   # 팬 소음 방지
  ```
- **학습 북 확장 (사람 응수 펼치기, 2026-12-07)**: 사람이 기보와 다른 수를 두면 학습 북이 맞지 않으므로, `expand_learned_book.mjs`가 기보의 AI 차례 국면마다 AI 수(학습 북/2.5초) → 사람 응수 후보(① 최단 경로를 줄이는 말 이동 전부 ② 사람 입장 최선수 `--reply-ms` 탐색, 대개 벽) → 그다음 AI 차례 국면을 학습합니다. 오프닝 북·학습 북에 이미 있는 국면은 건너뜁니다. 41판 기준 808국면 추가(10워커 약 10분). 여러 번 돌리면 한 단계씩 더 넓어지지만 파일이 커지므로(현재 index.html 약 477KB, 국면당 약 65바이트) 필요할 때만.
  ```zsh
  /opt/homebrew/bin/node tools/expand_learned_book.mjs games1.txt games2.txt --ms=6000 --workers=10 --reply-ms=1000
  ```
- **평가 함수를 바꾸면** 학습 북도 성향이 어긋날 수 있으니 마커 사이를 비우고 다시 생성하세요.
- **2026-12-06 사용자 기보 15판 분석 결과** (사람 6승 · AI 9승, 9·10번은 같은 판):
  - AI가 둔 528수를 수당 2초 깊은 탐색과 비교 → 150점 이상 손해 수 80개(그중 이미 진 국면 제외 56개). 대표 유형: 초반에 자기 진영 쪽 방어벽(`c8h`·`a8h`·`e8h`, `f7h`·`h8h`·`f8h`)이나 효과 없는 벽(`a3h`·`g2v`·`a6h`)을 일찍 써 버림, 전진해야 할 때 벽을 두거나 그 반대, 같은 두 칸 왕복(`e6↔e7`, `g6↔g7`) 후 패배.
  - 같은 국면을 **현재 어려움**(2.5초)에 다시 두게 하면 56개 중 55개를 피함 → 그 기보들은 대부분 예전 엔진 또는 **보통 난이도**로 둔 것으로 보임. 현재 보통(깊이 5)은 21개를 그대로 반복 → 보통 깊이를 7로 올림.
  - 사용자는 같은 초반을 반복해서 두는 편(`e2 e2h d2 c2h…` 3판, `e8 e2 e7 e3…` 4판, `f1 e8 g1…` 2판) → AI 차례 국면 488개를 6초 탐색으로 학습해 내장 학습 북에 넣음. 분석 스크립트·기보 원본은 저장소에 넣지 않았습니다(필요하면 기보를 다시 받아 `learn_from_games.mjs`로 추가).
- **선공 표시 버그 (2026-12-06 수정)**: 다른 대국을 리플레이하며 [기보 복사]를 하면 머리말 `선공:`이 *현재 대국* 설정으로 찍혔습니다(사용자 기보 15판 중 11판이 이 상태). 이제 `serializeNotationText()`가 첫 수를 둔 진영으로 기록하고, `parseAndBuildStatesFromText()`는 머리말 선공으로 재생이 안 되면 반대 선공으로 다시 시도합니다.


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
- DataChannel 메시지(JSON): `hello {v:2, game}`, `resume {id, hostSeat, first, moves}`, `new {first, id, hostSeat|senderSeat}`, `mv {i, n}`(i = 직전 기보 길이), `syncReq`, `sync {first, moves}`, `bye`. 기보 길이가 어긋나거나 불법 수면 **진영 0(P0) 쪽 기보를 기준으로 강제 동기화**합니다.

### 끊긴 뒤 재접속 (이어 두기)
- 서버가 없으므로 끊긴 뒤에는 초대/응답 코드를 **한 번 더 교환**해야 합니다(자동 재연결 불가). 대신 다시 연결되면 **같은 판을 진영·기보 그대로 이어 둡니다.**
- **진영(seat)은 WebRTC 역할과 분리**되어 있습니다. 대국마다 `gameConfig.onlineGameId`(고유 ID)와 `humanPlayer`(내 진영)를 `localStorage`에 저장합니다.
- 연결 직후 참가자가 `hello {game: 진행 중 대국 정보 | null}`을 보내면, 방장이 `hostDecideSession()`에서 결정해 `resume` 또는 `new`로 통보합니다(참가자 hello가 2.5초 안에 없으면 정보 없음으로 간주).
  1. 둘 다 같은 대국 ID → 더 긴 기보로 이어 둠 (짧은 쪽이 앞부분과 일치할 때만, 아니면 방장 기보)
  2. 한쪽만 진행 중 대국 보유 → 그 대국을 이어 둠 (그쪽 진영 유지) — 다른 기기/브라우저로 다시 들어와도 이어짐
  3. 둘 다 없음 → 새 대국 (방장 = 진영 0)
- 끊긴 동안에는 `isPlayerHuman()`이 `false`를 돌려 **착수 불가**입니다. 새로고침해도 "끊긴 온라인 대국"으로 복원되며(보드 반전 유지), 온라인 창에 **로컬 2인으로 이어 두기** 버튼(`continueOnlineGameLocally()`)이 나타납니다.
- 일시적 끊김(`connectionState === 'disconnected'`)은 WebRTC가 스스로 복구를 시도하므로 `onlineUnstable` 경고만 표시하고, `failed` 또는 채널 종료일 때만 끊김으로 처리합니다.
- 주의: 끝나지 않은 온라인 대국이 남아 있는 상태로 **다른 친구**와 연결해도 그 대국을 이어 둡니다(온라인 창 상태 문구로 미리 안내). 새로 시작하려면 연결 후 `새 게임(N)`.
- 연결이 열리면 `getStats()`로 실제 경로를 확인해 `[온라인 연결됨]` 버튼 툴팁/상태에 **직접 연결 / 중계 서버 경유**를 표시합니다.

### 중계(TURN) 서버
직접 P2P가 막히는 환경(양쪽 모두 대칭형 NAT인 일부 LTE/5G·회사망)에서도 연결되도록 TURN 중계를 지원합니다. 설정은 두 단계로 적용되며, **기기별 설정이 내장값보다 우선**합니다.

1. **내장값 (모든 사용자 공통, 권장)** — `SECTION 6: ONLINE`의 `TURN_DEFAULT`(`L9578` 부근, **현재 비어 있음** → 아래처럼 채우면 됨):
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
  /opt/homebrew/bin/node tools/e2e_online_test.mjs   # 헤드리스 Chrome 2탭: 링크 참가·반전 보드·수/벽 동기화·재대국·끊김·재접속 25항목
  ```

## 6.6 모바일 배포 (홈 화면 앱 · PWA)

GitHub Pages 주소를 아이폰·안드로이드에서 **앱처럼 설치**하고 **오프라인으로 실행**할 수 있게 하는 구성입니다. 앱스토어 등록 없이 링크 하나로 배포됩니다.

| 파일 | 역할 |
| :--- | :--- |
| `manifest.webmanifest` | 앱 이름(`쿼리도`), 아이콘, `standalone` 전체 화면, 테마 색 — 안드로이드 Chrome "앱 설치" 조건 |
| `sw.js` | 서비스 워커. 페이지는 **네트워크 우선**(새 버전 푸시가 다음 접속에 바로 반영), 실패 시 캐시 → **오프라인 실행**. 아이콘·매니페스트는 캐시 우선. 다른 출처(STUN/TURN·Metered)는 건드리지 않음 |
| `icons/icon-192.png`, `icon-512.png` | 안드로이드·데스크톱 설치 아이콘, 링크 미리보기 이미지(`og:image`) |
| `icons/icon-maskable-512.png` | 안드로이드 원형/물방울 마스크용 (가장자리 10% 여백) |
| `icons/apple-touch-icon.png` | 아이폰 홈 화면 아이콘 (180px). 파일이 없으면 `installAppleTouchIcon()`이 캔버스로 대체 |

- **아이콘 그림 수정**: `index.html`의 `/*ICON_DRAW_BEGIN*/ … /*ICON_DRAW_END*/` 사이 `drawAppIcon()`만 고친 뒤 `node tools/make_icons.mjs`로 PNG 4개를 다시 생성합니다 (헤드리스 Chrome 사용). 마커는 지우지 마세요.
- **서비스 워커 등록 조건**: `bootstrap()`에서 https 또는 localhost일 때만 `sw.js`를 등록합니다. `file://`로 열 때는 등록하지 않습니다.
- **캐시 갱신**: `index.html`은 네트워크 우선이라 평소엔 아무것도 안 해도 됩니다. `sw.js`의 `PRECACHE` 목록을 바꿨을 때만 `CACHE = 'quoridor-v1'`의 숫자를 올리세요.
- **설치 안내**: 도움말 5번 "전체 화면 앱 설치"에 아이폰(공유 → 홈 화면에 추가)·안드로이드(메뉴 → 앱 설치) 방법이 있고, 안드로이드/데스크톱 Chrome이 설치 가능하다고 판단하면(`beforeinstallprompt`) 같은 줄에 **[지금 앱 설치]** 버튼이 나타납니다.
- **링크 미리보기**: `<head>`의 `og:*` 태그 덕분에 카톡·메시지로 주소나 온라인 초대 링크를 보내면 제목·설명·아이콘이 표시됩니다. `og:image`/`og:url`은 배포 주소 절대 경로이므로 주소가 바뀌면 함께 수정하세요.
- **로컬에서 PWA 확인**: `python3 -m http.server 8765` 후 Chrome에서 `http://localhost:8765/` → 개발자 도구 Application 탭(Manifest·Service workers), Network 탭 Offline 체크 후 새로고침.

## 6.7 말 모양 · 보드 테마

사이드 패널(모바일은 [설정·기보]) **대국 설정 → 말 모양**에서 고릅니다. 선택과 사진은 이 기기 `localStorage`(`quoridor_piece_theme_v1`)에만 저장되며 온라인 상대에게는 전송되지 않습니다(각자 자기 화면 설정).

- **역할 기준**: `pieceRoleOf(i)` — `gameConfig.humanPlayer` 진영이 `'me'`, 나머지(4인 AI 3명 포함)가 `'opp'`. 몸 색은 진영 색(`PLAYER_STYLES`)을 따르므로 목표선 색과 일치합니다.
- **캐릭터 말 4종** (모두 SVG로 직접 그린 **오리지널 그림**, `PIECE_STYLES`): 물고기 `buildFishCharacter`('me' 등지느러미 / 'opp' 리본·속눈썹), 고양이 `buildCatCharacter`('opp' 방울 목걸이·속눈썹), 펭귄 `buildPenguinCharacter`('me' 털모자 / 'opp' 리본), 병아리 `buildChickCharacter`('me' 진영 색 모자 / 'opp' 진영 색 리본). 공용 부품 `buildBow`, `appendFaceEyes`. 기존 캐릭터(산리오 등) 그림은 저작권 문제로 넣지 않았고, 원하는 캐릭터는 아래 사진 기능으로 각자 이미지를 넣도록 했습니다. 새 캐릭터를 넣을 때는 말 그룹 좌표(중심 0,0, 반지름 약 17) 안에 그리고 `PIECE_STYLES`·`<select id="select-piece">`·`appendPieceFace()`에 추가합니다.
- **보드 테마 7종** (`BOARD_THEMES`): `:root[data-board="…"]` CSS 규칙이 보드 관련 변수(`--board-frame`, `--groove-bg`, `--tile-bg`, `--wall-wood`, `--wall-stroke` 등)만 덮어씁니다. 라이트/다크 규칙보다 뒤에 있어 어느 화면 테마에서도 적용됩니다. `applyBoardTheme()`.
- **내 사진**: 파일을 고르면 `readPiecePhoto()`가 가운데 정사각형으로 잘라 160px JPEG(품질 0.85)로 줄여 저장합니다. 원형 클립은 `initBoardLayers()`의 `<clipPath id="piece-photo-clip">`(말 그룹 좌표 기준 r=17.5). 사진이 없는 쪽은 물고기로 대체됩니다. 저장 공간이 부족하면 알림 후 이번 접속에서만 표시합니다.
- **차례 표시**: 기존처럼 바깥 원(`body`)의 테두리 굵기·색으로 표시하므로 `renderDynamicBoard()`는 손대지 않았습니다. 테마를 바꾸면 `applyPieceTheme()`가 `rebuildGoalMarkersAndPawns()`로 말만 다시 그립니다.

---

## 7. 테스트 및 배포 운영 명령어

### 7.1 자가진단 테스트 실행 방법
1. **브라우저 화면에서 확인**:
   - 로컬 파일 뒤나 배포 URL 뒤에 `?test`를 붙여 접속합니다 (예: `https://yang888271-hub.github.io/quoridor/?test`).
   - 총 14개 스위트(2인 점프 4종, 벽 규칙 4종, 4인 특수 규칙, 오프닝 북 전수 검증, AI 반복 회피, 기보 학습, 무작위 300국면 합법성, AI vs AI 20판 완주 및 승률)가 모두 `통과(PASS)`인지 확인합니다.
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
- 검증 25항목 (기본 13 + 재접속 R0~R4 12): 초대 링크 생성 → `#join=` 링크로 참가·응답 코드 자동 생성 → 연결 → 방장/참가자 시점(보드 반전) → 무르기·힌트 비활성 → 상대 차례 클릭 무시 → 수·벽 동기화(반전 보드에서 벽 좌표 정확성 포함) → 재대국 → 연결 끊김 알림 → (재접속) 역할을 바꿔 다시 연결해도 이어 두기 · 새로고침 후 복원·이어 두기 · 끊긴 동안 수 차단 · 로컬 2인으로 이어 두기 → 페이지 오류 없음.
- 같은 브라우저의 두 탭끼리 연결하려고 `--disable-features=WebRtcHideLocalIpsWithMdns` 플래그를 씁니다. 스크립트 안 `FILE` 경로가 이 폴더의 절대 경로로 고정되어 있으니 폴더를 옮기면 함께 수정하세요.
- TURN까지 검증하려면 루프백이 아닌 주소의 TURN 서버(사용자 `qtest` / 비밀번호 `qpass`)를 준비한 뒤 `TURN_URL=turn:<IP>:3478 node tools/e2e_online_test.mjs`로 실행합니다 (중계 테스트 성공/실패·relay 경유 연결 3항목 추가).

### 7.3 `tools/` 폴더 (오프라인 개발 도구 · 배포 페이지 실행에는 불필요)
| 파일 | 용도 |
| :--- | :--- |
| `build_opening_book.js` | 초반 국면을 깊게 탐색해 오프닝 북 JSON 생성 (5.2절) |
| `inject_opening_book.js` | 생성한 JSON을 `index.html`의 `BOOK_DATA` 마커 사이에 주입 |
| `e2e_online_test.mjs` | 헤드리스 Chrome 2탭 온라인 대국 E2E 테스트 (7.2절) |
| `ai_match.mjs` | 두 버전 AI 대전으로 승률·Elo 차이 측정 (5.4절) |
| `make_icons.mjs` | `drawAppIcon()`으로 `icons/*.png` 앱 아이콘 4종 생성 (6.6절) |
| `learn_from_games.mjs` | 기보 텍스트 파일 → AI 차례 국면 깊은 탐색 → `LEARNED_BOOK` 주입 (5.5절) |
| `expand_learned_book.mjs` | 기보 텍스트 파일(여러 개) → AI 수 뒤 사람의 다른 응수까지 펼쳐 그다음 AI 차례 국면 학습 → `LEARNED_BOOK` 주입 (5.5절) |

### 7.4 수정 사항 GitHub Pages 재배포 방법
`index.html`을 수정한 뒤 아이폰 접속 주소(`https://yang888271-hub.github.io/quoridor/`)에 반영하려면 아래 명령만 실행하면 됩니다 (푸시 후 약 30~60초 내 자동 반영).

```zsh
cd "/Users/yang-eunseog/Downloads/쿼리도"
git add index.html HANDOVER.md tools manifest.webmanifest sw.js icons
git commit -m "업데이트 내용 요약"
git push origin main
```

---

## 8. 향후 확장 포인트 제안

- ~~**오프닝 북(Opening Book) 추가**~~ → **2026-12-05 구현 완료** (5.2절 참고).
- ~~**온라인 실시간 대국 확장**~~ → **2026-12-05 구현 완료** (6.5절, 서버 없는 WebRTC P2P + TURN 중계 지원).
- 추가 아이디어: 끊김 감지 시 자동 재초대(시그널링 서버 없이는 링크 재교환 필요 — 현재는 수동 재초대로 이어 두기), 대국 시간 제한(체스 클록), 온라인 채팅/이모지, 4인 온라인, 오프닝 북 가중치 후보로 포석 다양화, 4인 모드용 북.
