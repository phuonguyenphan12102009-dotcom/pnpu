// Cây thông thật hơn: tán là hàng trăm cành kim thông (InstancedMesh, 1 lần vẽ) phủ tuyết, bên trong là lõi tối. Dùng chung cho rừng nền.
window.Fir = (function () {
  const T = THREE; let tex, geo, mat;
  function needle() { // một cành thông dày kim: thân cành, hơn một nghìn cọng kim, gốc cành tối, đầu cành sáng, vài vệt tuyết
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    x.lineCap = 'round'; x.translate(0, 64); x.strokeStyle = '#3b2a1c'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(252, 0); x.stroke();
    for (let i = 0; i < 1100; i++) {
      const u = r() * 245, side = r() < .5 ? -1 : 1, len = 22 + r() * 40 * (1 - u / 330), ang = .35 + r() * .6, e = r();
      x.strokeStyle = `rgb(${14 + e * 22},${50 + e * 62},${30 + e * 26})`; x.lineWidth = 1.5 + r() * 1.3; x.beginPath(); x.moveTo(u, 0); x.lineTo(u + Math.cos(ang) * len, side * Math.sin(ang) * len); x.stroke();
    }
    x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(150,210,150,.18)'); x.fillStyle = g; x.fillRect(0, -64, 256, 128); x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(245,250,255,${.45 + r() * .35})`; x.beginPath(); x.ellipse(40 + r() * 190, (r() - .5) * 40, 4 + r() * 9, 2 + r() * 3, 0, 0, 6.3); x.fill(); }
    tex = new T.CanvasTexture(c); tex.anisotropy = 4; return tex;
  }
  function parts() {
    if (!geo) {
      geo = new T.PlaneGeometry(1, 1, 4, 1); geo.rotateX(-Math.PI / 2); geo.translate(.5, 0, 0); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i); p.setY(i, p.getY(i) - .14 * u * u); } geo.computeVertexNormals();
      mat = new T.MeshStandardMaterial({ map: needle(), alphaTest: .35, side: T.DoubleSide, roughness: .9, metalness: 0 });
    }
    return [geo, mat];
  }
  // list: [{x,z,s}], tiers: [[đáy, bán kính, cao]], levels: số vòng cành mỗi tầng, dens: độ dày
  function make(list, tiers, levels, seed, dens = 1, tone = 1) {
    const [g, m] = parts(), mats = [], d = new T.Object3D(); d.rotation.order = 'YZX'; let sd = seed || 3; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    list.forEach(({ x, z, s }) => tiers.forEach(([yb, R, H]) => {
      for (let l = 0; l < levels; l++) {
        const f = .05 + .9 * (l + r() * .7) / levels, ty = (yb + f * H) * s, rad = (R * (1 - f) + .03) * s, n = Math.max(6, Math.round((7 + 24 * rad / (1.7 * s)) * dens)), phi = .22 + r() * .25;
        for (let k = 0; k < n; k++) {
          const L = rad / Math.cos(phi) * (1.08 + r() * .12), a = (k + r() * .8) / n * 6.283 + l * 1.3;
          d.position.set(x, ty + L * Math.sin(phi), z); d.rotation.set((r() - .5) * .9, a, -phi); d.scale.set(L, 1, Math.max(.3 * s, rad * 6.283 / n * 2.1)); d.updateMatrix(); mats.push(d.matrix.clone());
        }
      }
    }));
    const im = new T.InstancedMesh(g, m, mats.length), c = new T.Color(); mats.forEach((mx, i) => { im.setMatrixAt(i, mx); im.setColorAt(i, c.setScalar((.7 + r() * .4) * tone)); }); im.frustumCulled = false; return im;
  }
  function core(list, tiers) {
    const im = new T.InstancedMesh(new T.ConeGeometry(1, 1, 14), new T.MeshStandardMaterial({ color: 0x0f2619, roughness: 1 }), list.length * tiers.length), d = new T.Object3D(); let i = 0;
    list.forEach(({ x, z, s }) => tiers.forEach(([yb, R, H]) => { d.position.set(x, (yb + H / 2) * s, z); d.scale.set(R * s * .9, H * s, R * s * .9); d.updateMatrix(); im.setMatrixAt(i++, d.matrix); }));
    im.frustumCulled = false; return im;
  }
  // ===== Rừng nền: cây thông vẽ tay dựng đứng (3 mặt phẳng cắt nhau), vừa đẹp vừa nhẹ hơn hàng nghìn cành 3D =====
  function paint(seed) {
    const W = 256, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let sd = seed; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const cx = W / 2, top = 8, base = H - 34, n = 6 + seed % 2, step = (base - top) / (n + .5), G = l => `rgb(${12 + l * 36 | 0},${42 + l * 80 | 0},${26 + l * 40 | 0})`;
    x.fillStyle = '#34261a'; x.fillRect(cx - 9, base - 18, 18, 52); x.lineCap = 'round';
    for (let i = 0; i < n; i++) {   // vẽ từ tầng trên xuống, tầng dưới đè lên mép tầng trên
      const y0 = top + i * step, th = step * 1.8, yb = y0 + th, w = 24 + (i + 1) * (96 / n) + r() * 6, pts = [[cx, y0]];
      for (let k = 0; k <= 10; k++) pts.push([cx - w + k / 10 * 2 * w, yb + (k % 2 ? -6 : 8) + (r() - .5) * 5]);
      const g = x.createLinearGradient(0, y0, 0, yb); g.addColorStop(0, G(.3)); g.addColorStop(1, G(.05)); x.fillStyle = g; x.beginPath(); pts.forEach((p, j) => j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill();
      for (let j = 0; j < 280; j++) {  // kim thông tỏa xuống và ra ngoài
        const t = r(), py = y0 + t * th * .96, px = cx + (r() * 2 - 1) * w * t * .98, side = px < cx ? -1 : 1, len = 9 + r() * 15, a = Math.PI / 2 - side * (.25 + r() * .55);
        x.strokeStyle = G(.15 + r() * .8); x.globalAlpha = .7 + r() * .3; x.lineWidth = 1.4 + r() * 1.3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke();
      }
      for (let j = 0; j < 80; j++) {  // đầu cành sáng ở mép dưới
        const t = r(), px = cx + (t * 2 - 1) * w, py = yb + (r() - .5) * 8, side = px < cx ? -1 : 1; x.strokeStyle = G(.55 + r() * .45); x.globalAlpha = .9; x.lineWidth = 1.5 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + side * 3, py + 9 + r() * 8); x.stroke();
      }
      x.globalAlpha = 1;
      for (let j = 0; j < 14; j++) {  // tuyết đọng dọc hai sườn và trên cành
        const t = r() * .95, side = r() < .5 ? -1 : 1, px = cx + side * (w * t * .9 - r() * 8), py = y0 + t * th * .93 - 2 - r() * 5;
        x.fillStyle = `rgba(${232 + r() * 23 | 0},${242 + r() * 13 | 0},255,${.82 + r() * .18})`; x.beginPath(); x.ellipse(px, py, 7 + r() * 14, 3 + r() * 5, side * -.28, 0, 6.3); x.fill();
      }
    }
    x.globalCompositeOperation = 'source-atop'; const s1 = x.createLinearGradient(0, 0, W, 0); s1.addColorStop(0, 'rgba(120,150,190,.12)'); s1.addColorStop(.5, 'rgba(0,0,0,0)'); s1.addColorStop(1, 'rgba(0,8,18,.4)'); x.fillStyle = s1; x.fillRect(0, 0, W, H);
    const s2 = x.createLinearGradient(0, H * .55, 0, H); s2.addColorStop(0, 'rgba(0,0,0,0)'); s2.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = s2; x.fillRect(0, 0, W, H);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function crossGeo(hw, h) {
    const pos = [], uv = [], idx = [];
    [0, Math.PI / 3, 2 * Math.PI / 3].forEach((a, j) => { const cx = Math.cos(a) * hw, sz = Math.sin(a) * hw, o = j * 4; pos.push(-cx, 0, sz, cx, 0, -sz, cx, h, -sz, -cx, h, sz); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function impostors(list, gy) {
    const out = [], geo = crossGeo(1.9, 5.94), d = new T.Object3D();
    [3, 8, 13].forEach((seed, v) => {
      const mine = list.filter((_, i) => i % 3 === v); if (!mine.length) return;
      const im = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ map: paint(seed), alphaTest: .45, side: T.DoubleSide, color: 0xb4c6ba, emissive: 0x08150e }), mine.length);
      mine.forEach((t, i) => { const s = t.s * .6; d.position.set(t.x, gy(t.x, t.z) - .12, t.z); d.rotation.y = Math.random() * 6.283; d.scale.set(s * (.85 + Math.random() * .3), s, s * (.85 + Math.random() * .3)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
      im.frustumCulled = false; out.push(im);
    });
    const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sx = sc.getContext('2d'), sg = sx.createRadialGradient(32, 32, 0, 32, 32, 32); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 64, 64);
    const sh = new T.InstancedMesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }), list.length);
    list.forEach((t, i) => { d.position.set(t.x, gy(t.x, t.z) + .03, t.z); d.rotation.set(0, 0, 0); d.scale.setScalar(t.s * 1.5); d.updateMatrix(); sh.setMatrixAt(i, d.matrix); }); sh.frustumCulled = false; out.push(sh);
    return out;
  }
  return { make, core, impostors };
})();
(function () {
  const X = Scene3D.ctx, tree = X.tree;
  tree.children.filter(o => o.geometry && o.geometry.type === 'TorusGeometry').forEach(o => tree.remove(o)); // bỏ vòng tuyết giả
  tree.children.filter(o => o.geometry && o.geometry.type === 'ConeGeometry').forEach(c => { c.material.color.set(0x10281a); c.material.emissive.set(0x10281a); c.scale.set(.9, 1, .9); }); // lõi tối, cũng là mặt để chạm chọn chỗ
  X.scene.add(Fir.make([{ x: 0, z: 0, s: 1 }], [[.1, 1.7, 2], [1.2, 1.4, 1.8], [2.2, 1.05, 1.6]], 15, 11, 1.5, .62));
})();
