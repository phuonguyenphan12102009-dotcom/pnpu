// Tự sinh bởi build/scripts/sw.mjs, đừng sửa tay (sửa mẫu trong file đó rồi chạy lại).
const V = 'xmas-0d856fac', FILES = ["./","assets/fire.svg","assets/fonts/afacad-latin-wght-normal.woff2","assets/fonts/afacad-vietnamese-wght-normal.woff2","assets/fonts/be-vietnam-pro-latin-400-normal.woff2","assets/fonts/be-vietnam-pro-latin-600-normal.woff2","assets/fonts/be-vietnam-pro-vietnamese-400-normal.woff2","assets/fonts/be-vietnam-pro-vietnamese-600-normal.woff2","assets/fonts/cormorant-latin-700-normal.woff2","assets/fonts/cormorant-vietnamese-700-normal.woff2","assets/fonts/great-vibes-latin-400-normal.woff2","assets/fonts/great-vibes-vietnamese-400-normal.woff2","assets/fonts/playfair-display-latin-600-normal.woff2","assets/fonts/playfair-display-vietnamese-600-normal.woff2","assets/gift.svg","assets/mail.gif","assets/mail.svg","css/style.css","firestore.rules","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon-maskable.svg","icons/icon.svg","index.html","js/app.js","js/config.js","js/decor.js","js/eve.js","js/extras.js","js/items.js","js/place.js","js/scene.js","js/scenery.js","js/store.js","js/thanks.js","js/tree.js","js/treemath.js","manifest.webmanifest"], CDN = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'www.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => r.ok && c.put(f, r)).catch(() => { })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // Không đụng dữ liệu Firebase và các yêu cầu range (âm thanh)
  if (r.method !== 'GET' || r.headers.has('range') || !(u.origin === location.origin || CDN.includes(u.hostname))) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(k => k.put('./', c)); return res; }).catch(() => caches.match('./'))); return; }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(V).then(k => k.put(r, c)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
