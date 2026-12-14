import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
// Sinh service worker: lưu sẵn mọi file của trang để mở lại nhanh và dùng được khi mất mạng. Phiên bản đổi theo nội dung file.
const SKIP = /(^|\/)(node_modules|build|dist|shots|\.git)(\/|$)|\.(md|zip|mp3|m4a|map)$|(^|\/)sw\.js$/;
const walk = (dir, base = dir, out = []) => { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f), rel = path.relative(base, p).split(path.sep).join('/'); if (SKIP.test(rel)) continue; fs.statSync(p).isDirectory() ? walk(p, base, out) : out.push(rel); } return out; };
const TEMPLATE = `// Tự sinh bởi build/scripts/sw.mjs, đừng sửa tay (sửa mẫu trong file đó rồi chạy lại).
const V = 'xmas-__VER__', FILES = __FILES__, CDN = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'www.gstatic.com'];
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
`;
export function writeSw(dir) {
  const files = walk(dir).sort(), h = crypto.createHash('sha1');
  files.forEach(f => { h.update(f); h.update(fs.readFileSync(path.join(dir, f))); });
  const ver = h.digest('hex').slice(0, 8), list = ['./', ...files];
  fs.writeFileSync(path.join(dir, 'sw.js'), TEMPLATE.replace('__VER__', ver).replace('__FILES__', JSON.stringify(list)));
  return { ver, files: list.length };
}
