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
    // Cây vẽ từng cành: cành cong rủ xuống phủ kim thông, tuyết đọng thành cục nối nhau trên lưng cành, có bóng xanh bên dưới (không còn tầng tam giác)
    const lite = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent), W = 320, H = 500, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let sd = seed * 7919 + 13; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const cx = W / 2, top = 6, base = H - 44, maxW = 138, rows = lite ? 20 : 30, G = (l, k) => `rgb(${(10 + l * 34) * k | 0},${(38 + l * 78) * k | 0},${(24 + l * 40) * k | 0})`;
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#2a1f16'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, base + 34); x.lineTo(cx, top + 30); x.stroke();
    { const cg = x.createLinearGradient(0, top, 0, base); cg.addColorStop(0, G(.2, .8)); cg.addColorStop(1, G(.04, .8)); x.fillStyle = cg; x.beginPath(); x.moveTo(cx, top + 6); x.quadraticCurveTo(cx + maxW * .12, base * .55, cx + maxW * .5, base + 6); x.lineTo(cx - maxW * .5, base + 6); x.quadraticCurveTo(cx - maxW * .12, base * .55, cx, top + 6); x.fill(); }   // lõi tán cây, che thân
    function bough(y, side, reach, droop, t, k, snow) {
      const sx = cx + side * 2, ex = cx + side * reach, ey = y + droop, qx = sx + (ex - sx) * .5, qy = y - reach * .1;
      const pt = u => [(1 - u) * (1 - u) * sx + 2 * (1 - u) * u * qx + u * u * ex, (1 - u) * (1 - u) * y + 2 * (1 - u) * u * qy + u * u * ey];
      x.strokeStyle = '#2d2318'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(sx, y); x.quadraticCurveTo(qx, qy, ex, ey); x.stroke();
      const N = Math.round(reach * (lite ? 1.5 : 2.4));
      for (let i = 0; i < N; i++) {   // kim thông rủ xuống hai bên cành, đầu cành sáng hơn
        const u = .06 + r() * .94, [px, py] = pt(u), len = (9 + r() * 15) * (1 - u * .4), a = Math.PI / 2 - side * (.15 + r() * .85), e = Math.min(1, .15 + r() * .75 + u * .1);
        x.strokeStyle = G(e, k); x.lineWidth = 1.3 + r() * 1.2; x.beginPath(); x.moveTo(px, py + (r() - .5) * 3); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke();
      }
      if (!snow) return;
      const cover = .3 + r() * .6, u0 = .1 + r() * .12, u1 = Math.min(.97, u0 + (.9 - u0) * cover + .06), S = Math.round(8 + reach / 9), sc = .7 + t * .7, blobs = [];
      for (let q = 0; q <= S; q++) { const f = q / S, [px, py] = pt(u0 + (u1 - u0) * f); if (q === 0 || q === S || r() > .2) blobs.push([px, py, (1.6 + 4.4 * Math.sin(Math.PI * Math.min(1, f * 1.1)) * (.5 + r() * .8)) * sc]); }
      if (r() < .5) { const [px, py] = pt(u1); blobs.push([px, py + 2, (3 + r() * 3) * sc]); }   // cục tuyết nặng ở đầu cành
      x.fillStyle = 'rgba(96,124,160,.6)'; blobs.forEach(([px, py, w]) => { x.beginPath(); x.ellipse(px, py + w * .35, w * 1.25, w * .7, side * .25, 0, 6.3); x.fill(); });
      blobs.forEach(([px, py, w]) => { x.fillStyle = `rgba(${224 + r() * 14 | 0},${236 + r() * 10 | 0},255,${.9 + r() * .1})`; x.beginPath(); x.ellipse(px, py - w * .15, w * 1.2, w * .66, side * .2, 0, 6.3); x.fill(); });
      blobs.forEach(([px, py, w]) => { if (r() < .6) { x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(px - w * .15, py - w * .45, w * .6, w * .22, 0, 0, 6.3); x.fill(); } });
    }
    const list = [];
    for (let i = 0; i < rows; i++) { const t = (i + .3 + r() * .5) / rows; for (const side of [-1, 1]) for (let q = 0; q < 3; q++) list.push({ y: top + 16 + t * (base - top - 16) + r() * 8, side, reach: (maxW * Math.pow(t, .9) + 5) * (.72 + r() * .45) * (q ? 1 : .78), t, back: !q }); }
    list.forEach(b => b.droop = b.reach * (.16 + .3 * b.t + r() * .18));
    [true, false].forEach(back => list.filter(b => b.back === back).sort((a, b) => a.y - b.y).forEach(b => bough(b.y, b.side, b.reach, b.droop, b.t, back ? .55 : 1, r() < (back ? .2 : .6))));
    for (let i = 0; i < 70; i++) { const yy = top + 3 + r() * 40, a = -Math.PI / 2 + (r() - .5) * 1.2, len = 6 + r() * 12; x.strokeStyle = G(.2 + r() * .7, 1); x.lineWidth = 1.3 + r(); x.beginPath(); x.moveTo(cx, yy); x.lineTo(cx + Math.cos(a) * len, yy + Math.sin(a) * len); x.stroke(); }   // ngọn cây
    for (let i = 0, n = lite ? 380 : 700; i < n; i++) {   // kim thông phủ kín dọc thân, che vệt tối ở giữa
      const yy = top + 20 + r() * (base - top - 20), sp = (maxW * Math.pow((yy - top) / (base - top), .9) + 8) * .16, px = cx + (r() - .5) * 2 * sp, a = Math.PI / 2 + (px < cx ? -1 : 1) * r() * .9 + (r() - .5) * .5, len = 11 + r() * 14;
      x.strokeStyle = G(.2 + r() * .65, 1); x.lineWidth = 1.4 + r() * 1.2; x.beginPath(); x.moveTo(px, yy); x.lineTo(px + Math.cos(a) * len, yy + Math.sin(a) * len); x.stroke();
    }
    x.fillStyle = 'rgba(232,242,255,.9)'; x.beginPath(); x.ellipse(cx, top + 11, 3.2, 5.5, 0, 0, 6.3); x.fill();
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
  X.scene.add(Fir.make([{ x: 0, z: 0, s: 1 }], [[.1, 1.7, 2], [1.2, 1.4, 1.8], [2.2, 1.05, 1.6]], matchMedia('(pointer: coarse)').matches ? 10 : 15, 11, matchMedia('(pointer: coarse)').matches ? 1.05 : 1.5, .62));
})();
