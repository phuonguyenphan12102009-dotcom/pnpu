// Đêm Giáng sinh (24-25/12, hoặc thêm ?eve vào URL để xem thử): pháo hoa, đèn trời, ngôi sao rực hơn
(function () {
  if (!Season.eve) return;
  const X = Scene3D.ctx, { scene, tick } = X, T = THREE, rnd = (a, b) => a + Math.random() * (b - a), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g2 = cv.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64); const soft = new T.CanvasTexture(cv);
  const add = o => Object.assign({ map: soft, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }, o);

  // Ngôi sao rực hơn
  const sh = new T.Sprite(new T.SpriteMaterial(add({ color: 0xffd98a, opacity: .3 }))); sh.scale.set(5.5, 5.5, 1); sh.position.set(0, 4.15, 0); scene.add(sh);
  tick.push(t => sh.material.opacity = .26 + Math.sin(t * 2.2) * .1);

  // Đèn trời bay lên chậm rãi
  const lan = [];
  for (let i = 0; i < 14; i++) { const s = new T.Sprite(new T.SpriteMaterial(add({ color: 0xffb15c, opacity: .8 }))); s.scale.setScalar(rnd(1.1, 1.7)); s.userData = { a: rnd(0, 6.283), r: rnd(13, 24), y: rnd(.5, 16), v: rnd(.012, .026), ph: rnd(0, 6) }; scene.add(s); lan.push(s); }
  tick.push((t, dt) => lan.forEach(s => { const u = s.userData, a = u.a + Math.sin(t * .2 + u.ph) * .05; u.y += u.v * dt; if (u.y > 20) u.y = .5; s.position.set(Math.cos(a) * u.r, u.y, Math.sin(a) * u.r); s.material.opacity = .55 + Math.sin(t * 3 + u.ph) * .15; }));

  // Pháo hoa phía sau cây, mỗi vài giây một chùm
  if (still) return;
  const COLS = [0xffd27a, 0xff7a8a, 0xfff2cf, 0x9fd6ff, 0xffa24a], N = 90;
  const fw = [0, 1, 2, 3].map(i => {
    const pos = new Float32Array(N * 3), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const m = new T.PointsMaterial(add({ size: .8, opacity: 0 })), p = new T.Points(g, m); p.frustumCulled = false; scene.add(p); return { pos, g, m, vel: [], life: 0, next: 1.5 + i * 2.2 };
  });
  function launch(b) {
    const cx = rnd(-14, 6), cy = rnd(10, 16), cz = rnd(-26, -14); b.m.color.set(COLS[Math.random() * COLS.length | 0]);
    for (let i = 0; i < N; i++) { const a = rnd(0, 6.283), e = Math.acos(rnd(-1, 1)), s = rnd(.05, .14); b.vel[i] = [Math.sin(e) * Math.cos(a) * s, Math.cos(e) * s, Math.sin(e) * Math.sin(a) * s]; b.pos.set([cx, cy, cz], i * 3); } b.life = 1;
  }
  tick.push((t, dt) => fw.forEach(b => {
    if (b.life > 0) { b.life -= .008 * dt; b.m.opacity = Math.max(b.life, 0); for (let i = 0; i < N; i++) { const v = b.vel[i]; v[1] -= .0018 * dt; b.pos[i * 3] += v[0] * dt; b.pos[i * 3 + 1] += v[1] * dt; b.pos[i * 3 + 2] += v[2] * dt; } b.g.attributes.position.needsUpdate = true; }
    else if (t > b.next) { launch(b); b.next = t + rnd(4, 9); }
  }));
})();
