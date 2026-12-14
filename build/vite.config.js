import { defineConfig } from 'vite';
// Gom toàn bộ mã nguồn ở thư mục cha (../js, ../css) cùng Three.js và Firebase thành vài file nhỏ trong dist/
export default defineConfig({
  base: './',
  server: { fs: { allow: ['..'] } },
  build: { outDir: 'dist', emptyOutDir: true, assetsDir: 'bundle', target: 'es2019', chunkSizeWarningLimit: 1500 }
});
