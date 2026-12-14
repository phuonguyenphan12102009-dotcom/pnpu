import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeSw } from './sw.mjs';
// Sau khi Vite gom xong: chép ảnh, biểu tượng, manifest sang dist/ rồi sinh service worker
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..'), dist = path.resolve(here, '../dist');
for (const d of ['assets', 'icons']) fs.cpSync(path.join(root, d), path.join(dist, d), { recursive: true, filter: s => !s.includes(path.join('assets', 'fonts')) }); // phông đã được Vite gom
fs.copyFileSync(path.join(root, 'manifest.webmanifest'), path.join(dist, 'manifest.webmanifest'));
console.log('service worker:', writeSw(dist));
