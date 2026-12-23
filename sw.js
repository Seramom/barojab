// OJOb 웹앱 서비스 워커: 화면(HTML)은 항상 최신을 먼저 받고, 인터넷이 끊기면 저장본·오프라인 안내를 보여줌.
// 로그인·인증·서버(Firebase, 본인인증 등 다른 주소) 요청은 건드리지 않음.
const CACHE = 'ojob-2026-12-23-permit';
const PRECACHE = ['/offline.html', '/icons/icon-192.png', '/icons/icon-512.png', '/OJOb_logo.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname === '/sw.js') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(url.pathname, copy)); }
      return r;
    }).catch(() => caches.match(url.pathname).then(r => r || caches.match('/offline.html'))));
    return;
  }
  if (/\.(png|jpe?g|webp|svg|ico|js|css|json)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
