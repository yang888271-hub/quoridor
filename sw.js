// 쿼리도 서비스 워커: 홈 화면 앱 설치 + 오프라인 실행 지원 (GitHub Pages 등 https 배포에서만 등록됨)
// - index.html(페이지): 네트워크 우선 → 실패(오프라인) 시 캐시. 그래서 새 버전을 푸시하면 다음 접속 때 바로 반영됩니다.
// - 아이콘·매니페스트: 캐시 우선 + 백그라운드 갱신.
// - 다른 출처 요청(STUN/TURN, Metered API 등)은 건드리지 않습니다.
// - 페이지 응답에 교차 출처 격리 헤더(COOP/COEP)를 붙입니다. GitHub Pages는 헤더를 설정할 수 없어서, 이 헤더가 있어야
//   SharedArrayBuffer를 쓰는 AI 여러 코어 탐색(어려움)이 켜집니다. 서비스 워커가 페이지를 잡은 다음 접속부터 적용됩니다.
// 캐시 목록(PRECACHE)을 바꾸면 CACHE 이름의 숫자를 올리세요.
const CACHE = 'quoridor-v1';
const PRECACHE = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('quoridor-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function withIsolation(res) {
  if (!res || res.status === 0 || res.type === 'opaque') return res;
  const h = new Headers(res.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); }
        return withIsolation(res);
      }).catch(() => caches.match('./index.html').then((r) => withIsolation(r || null) || caches.match('./').then(withIsolation)))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
