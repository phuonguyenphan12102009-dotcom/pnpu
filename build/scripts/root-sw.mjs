import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeSw } from './sw.mjs';
// Sinh lại sw.js cho bản không cần build (thư mục gốc). Chạy sau mỗi lần bạn sửa code: npm run sw:root
console.log('service worker:', writeSw(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')));
