(function () {
  const stage = document.getElementById('stage');
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0c1712); scene.fog = new THREE.FogExp2(0x0c1712, .03);
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 80); cam.position.set(7, 4.5, 10);
  const coarse = matchMedia('(pointer: coarse)').matches, ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); ren.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 1.75)); stage.appendChild(ren.domElement);
  const ctl = new THREE.OrbitControls(cam, ren.domElement);
  Object.assign(ctl, { enableDamping: true, minDistance: 5, maxDistance: 20, maxPolarAngle: Math.PI * .49, autoRotate: true, autoRotateSpeed: .5 });
  ctl.target.set(0, 2, 0);
  scene.add(new THREE.HemisphereLight(0xffecd0, 0x2a3d33, 1.1));
  const sun = new THREE.DirectionalLight(0xffe6c0, .9); sun.position.set(5, 10, 6); scene.add(sun);
  const gold = new THREE.PointLight(0xffc860, 1.2, 14); gold.position.set(0, 5, 1); scene.add(gold);
  const M = (c, e = 0) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .1, emissive: c, emissiveIntensity: e }); m.userData.base = e; return m; };
  const box = (w, h, d, c, e) => {
    const r = Math.min(.07, Math.min(w, h, d) / 2.3), g = new THREE.BoxGeometry(w, h, d, 6, 6, 6), p = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), nq = q.clone().negate();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = v.clone().clamp(nq, q); v.sub(k).normalize().multiplyScalar(r).add(k); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return new THREE.Mesh(g, M(c, e));
  };
  const hit = [];
  const hitbox = (g, r, y) => { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); h.position.y = y; g.add(h); };
  const reg = (g, type, extra) => { g.userData = { type, ...extra }; hit.push(g); scene.add(g); return g; };

  const ground = new THREE.Mesh(new THREE.CircleGeometry(13, 48), M(0xf6ecd9)); ground.rotation.x = -Math.PI / 2; scene.add(ground);

  // Cây thông + ngôi sao
  const tree = new THREE.Group();
  const wob = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .05 * Math.sin(Math.atan2(z, x) * 9 + y * 3); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
  [[1.1, 1.7, 2], [2.1, 1.4, 1.8], [3, 1.05, 1.6]].forEach(([y, r, h]) => {
    const c = new THREE.Mesh(wob(new THREE.ConeGeometry(r, h, 48, 8)), M(0x2a6045)); c.position.y = y; tree.add(c);
    const sk = new THREE.Mesh(new THREE.TorusGeometry(r, .11, 8, 48), M(0xeef3f6)); sk.rotation.x = Math.PI / 2; sk.position.y = y - h / 2 + .06; tree.add(sk);
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, .6, 10), M(0x5a3a22)); trunk.position.y = .3; tree.add(trunk);
  const ss = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? .21 : .46; ss[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(ss, { depth: .14, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 4 }), M(0xd9b45f, .4)); star.geometry.translate(0, 0, -.07); star.position.y = 4.15; tree.add(star);
  hitbox(star, .85, 0); star.userData = { type: 'star' }; hit.push(star); scene.add(tree);

  // Hộp quà
  const gifts = [];
  function gift(x, z, s, c, rb, card) {
    const g = new THREE.Group(), b = box(s, s, s, c), r1 = box(s * 1.03, s * 1.03, s * .18, rb), r2 = box(s * .18, s * 1.03, s * 1.03, rb);
    [b, r1, r2].forEach(m => { m.position.y = s / 2; g.add(m); });
    const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(s * .13, s * .04, 40, 6), M(rb)); bow.position.y = s * 1.12; g.add(bow);
    hitbox(g, s * .9, s / 2); g.position.set(x, 0, z); gifts.push(g); return reg(g, 'gift', { card });
  }
  gift(2.2, 2, 1, 0x8a1c30, 0xd4af37, 'red'); gift(-2.4, 2.4, .8, 0xd4af37, 0x8a1c30, 'gold');

  // Hòm thư
  const mb = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 1.6, 8), M(0x5a3a22)); post.position.y = .8; mb.add(post);
  const bx = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, 1.1, 28), M(0x8a2a38)); bx.rotation.z = Math.PI / 2; bx.position.y = 1.9; mb.add(bx);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 10), M(0xeef3f6)); cap.scale.set(1.3, .3, .75); cap.position.y = 2.24; mb.add(cap);
  const flag = box(.08, .5, .3, 0xc4a05a, 0); flag.position.set(.56, 2.1, 0); mb.add(flag);
  hitbox(mb, 1, 1.9); mb.position.set(4, 0, -1.5); mb.rotation.y = -.5; reg(mb, 'mailbox');

  // Lò sưởi
  const fp = new THREE.Group(); fp.position.set(-5, 0, -2.5); fp.rotation.y = .6;
  const stone = box(2.4, 1.8, .9, 0x6b5a50); stone.position.y = .9; fp.add(stone);
  const hole = box(1.3, .9, .1, 0xff7a30, .8); hole.position.set(0, .6, .46); fp.add(hole);
  scene.add(fp); const fire = new THREE.PointLight(0xff7a30, 1.5, 8); fire.position.set(-4.6, 1, -2); scene.add(fire);

  // Tuyết
  const N = coarse ? 700 : 1400, pos = new Float32Array(N * 3), sp = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 28; pos[i * 3 + 1] = Math.random() * 14; pos[i * 3 + 2] = (Math.random() - .5) * 28; sp[i] = .01 + Math.random() * .02; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .09, transparent: true, opacity: .9 })));

  // Nhãn ảnh động (HTML) bám theo vị trí 3D
  const tags = [...document.querySelectorAll('.tag')].map(el => ({ el, p: new THREE.Vector3(...el.dataset.pos.split(',').map(Number)) }));

  // Tương tác
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let hover = null, down = null, starClicks = 0, starT;
  const pick = e => {
    const r = ren.domElement.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(hit, true)[0]; if (!h) return null;
    let o = h.object; while (o && !(o.userData && o.userData.type)) o = o.parent; return o;
  };
  const glow = (o, on) => o && o.userData.type !== 'deco' && o.traverse(m => { const mt = m.material; if (mt && mt.emissive) mt.emissiveIntensity = mt.userData.base + (on ? .22 : 0); });
  ren.domElement.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || Scene3D.lock) return; const o = pick(e);
    if (o !== hover) { glow(hover, false); glow(o, true); hover = o; ren.domElement.style.cursor = o ? 'pointer' : 'grab'; }
    Scene3D.onHover && Scene3D.onHover(o, e);
  });
  ren.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  ren.domElement.addEventListener('pointerup', e => {
    if (Scene3D.lock || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const o = pick(e); if (!o) return; const t = o.userData.type, S = window.Scene3D;
    if (t === 'gift') S.onGift(o.userData.card); else if (t === 'mailbox') S.onGift('red');
    else if (t === 'deco') S.onDeco && S.onDeco(o, e); else if (t === 'star') { clearTimeout(starT); starClicks++; starT = setTimeout(() => starClicks = 0, 1500); star.scale.setScalar(1.6); if (starClicks >= 5) { starClicks = 0; S.onStar(); } }
  });
  window.Scene3D = { onGift() { }, onStar() { }, pulse() { gold.intensity = 5; }, ctx: { scene, cam, ren, ctl, M, box, hit, reg, tree, tick: [], render: null, resize: null } };

  function resize() { const w = innerWidth, h = innerHeight; ren.setSize(w, h); Scene3D.ctx.resize && Scene3D.ctx.resize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const ONE = new THREE.Vector3(1, 1, 1), clk = new THREE.Clock(), v = new THREE.Vector3(); let first = true;
  (function loop() {
    requestAnimationFrame(loop); const dt = Math.min(clk.getDelta(), .05) * 60 || 1, t = clk.elapsedTime;
    ctl.update(); star.rotation.y = Math.sin(t * .8) * .35; star.scale.lerp(ONE, .1);
    gifts.forEach((g, i) => g.position.y = Math.abs(Math.sin(t * 1.5 + i)) * .06);
    fire.intensity = 1.3 + Math.sin(t * 13) * .3 + Math.random() * .3; gold.intensity += (1.2 - gold.intensity) * .05;
    for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= sp[i] * dt; pos[i * 3] += Math.sin(t + i) * .002; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 14; }
    sg.attributes.position.needsUpdate = true;
    tags.forEach(({ el, p }) => { v.copy(p).project(cam); const vis = v.z < 1; el.style.opacity = vis ? 1 : 0; el.style.transform = `translate(${(v.x * .5 + .5) * innerWidth}px,${(-v.y * .5 + .5) * innerHeight}px) translate(-50%,-50%)`; });
    Scene3D.ctx.tick.forEach(f => f(t, dt)); (Scene3D.ctx.render || (() => ren.render(scene, cam)))();
    if (first) { first = false; setTimeout(() => document.body.classList.add('loaded'), 700); }
  })();
})();
