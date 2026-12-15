// Dựng cảnh cho thật hơn: ánh sáng, mặt đất tuyết, bầu trời, rừng thông, đèn dây, phản chiếu, tự giảm độ phân giải khi máy yếu
(function () {
  const S = Scene3D, X = S.ctx, { scene, cam, ren, ctl, M, tick } = X, T = THREE;
  const rnd = (a, b) => a + Math.random() * (b - a), still = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;
  if (still) ctl.autoRotate = false;
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1; ren.shadowMap.enabled = !coarse; ren.shadowMap.type = T.PCFSoftShadowMap;
  scene.fog.color.set(0x14231d); scene.fog.density = .024;

  // Ánh sáng: đèn ấm phía trước có bóng mềm, ánh lạnh phía sau, trời đêm
  const hemi = scene.children.find(o => o.isHemisphereLight), sun = scene.children.find(o => o.isDirectionalLight);
  hemi.intensity = .7; sun.intensity = .95; sun.castShadow = !coarse; sun.shadow.mapSize.set(coarse ? 512 : 1024, coarse ? 512 : 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0005;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  const rim = new T.DirectionalLight(0x8ab4ff, .45); rim.position.set(-6, 5, -8); scene.add(rim);

  // Hạt sáng mềm dùng chung cho tuyết, quầng sáng, bóng đèn
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g2 = cv.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64); const tex = new T.CanvasTexture(cv);

  // Mặt đất: gò tuyết thoai thoải, có hạt tuyết li ti
  scene.children.filter(o => o.geometry && o.geometry.type === 'CircleGeometry').forEach(o => scene.remove(o));
  const gg = new T.PlaneGeometry(60, 60, coarse ? 60 : 120, coarse ? 60 : 120); gg.rotateX(-Math.PI / 2); const gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), k = Math.min(Math.max((Math.hypot(x, z) - 6.5) / 5, 0), 1), s = k * k * (3 - 2 * k); gp.setY(i, s * (Math.sin(x * .35) * Math.cos(z * .3) * .35 + Math.sin(x * .9 + z * .7) * .12)); }
  gg.computeVertexNormals();
  const nc = document.createElement('canvas'); nc.width = nc.height = 256; const nx = nc.getContext('2d'), id = nx.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) { const v = 110 + Math.random() * 100 | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } nx.putImageData(id, 0, 0);
  const bump = new T.CanvasTexture(nc); bump.wrapS = bump.wrapT = T.RepeatWrapping; bump.repeat.set(18, 18);
  const gm0 = M(0xdce6ee); gm0.roughness = .95; gm0.bumpMap = bump; gm0.bumpScale = .15; const ground = new T.Mesh(gg, gm0); scene.add(ground);

  // Bầu trời, sao, trăng
  scene.add(new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(vec3(.12,.19,.16),vec3(.03,.05,.10),smoothstep(-.05,.6,h)),1.);}' })));
  const sp = new Float32Array(380 * 3);
  for (let i = 0; i < 380; i++) { const a = rnd(0, 6.28), e = rnd(.12, 1.4); sp.set([Math.cos(a) * Math.cos(e) * 55, Math.sin(e) * 55, Math.sin(a) * Math.cos(e) * 55], i * 3); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xf3e9d4, size: .22, fog: false, transparent: true, opacity: .7 })));
  const moon = new T.Mesh(new T.SphereGeometry(2.4, 24, 16), new T.MeshBasicMaterial({ color: 0xf0e4c6, fog: false })); moon.position.set(-26, 21, -34); scene.add(moon);

  // Rừng thông nền: bớt cây, xếp thành cụm hai lớp (gần thấp, xa cao) rồi thêm vật dụng ngoài trời cho cảnh đầy đặn
  const gh = (x, z) => { const k = Math.min(Math.max((Math.hypot(x, z) - 6.5) / 5, 0), 1); return k * k * (3 - 2 * k) * (Math.sin(x * .35) * Math.cos(z * .3) * .35 + Math.sin(x * .9 + z * .7) * .12); };
  const list = [], farCab = (x, z, d) => Math.hypot(x + 14, z + 12) > d, nt = coarse ? 5 : 7;
  for (let i = 0; i < nt; i++) { const a = i / nt * 6.283 + rnd(-.25, .25), r = rnd(19, 23); for (let k = 0; k < 2; k++) list.push({ x: Math.cos(a + k * .13) * (r + k * 1.8), z: Math.sin(a + k * .13) * (r + k * 1.8), s: rnd(1.5, 2.3) }); }   // cụm cây cao
  for (let i = 0, N = coarse ? 4 : 8; i < N; i++) { const a = i / N * 6.283 + rnd(-.3, .3), r = rnd(16.8, 18.5); list.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: rnd(.75, 1.1) }); }   // thông non phía trước
  for (let i = 0, N = coarse ? 4 : 8; i < N; i++) { const a = i / N * 6.283 + rnd(-.3, .3), r = rnd(28, 34); list.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: rnd(2.6, 3.4) }); }   // lớp xa mờ trong sương
  scene.add(...Fir.impostors(list.filter(t => farCab(t.x, t.z, 5)), gh)); // bỏ cây trùng chỗ nhà gỗ

  // Đồ vật rải trên tuyết: đụn tuyết, đá phủ tuyết, bụi cây có quả đỏ, cỏ khô nhô lên, đèn lồng
  const D0 = new T.Object3D(), inst = (geo, m, arr) => { const im = new T.InstancedMesh(geo, m, arr.length); arr.forEach(o => { D0.position.set(o[0], o[1], o[2]); D0.rotation.set(o[7] || 0, o[6] || 0, o[8] || 0); D0.scale.set(o[3], o[4], o[5]); D0.updateMatrix(); im.setMatrixAt(o.i, D0.matrix); }); im.frustumCulled = false; im.receiveShadow = true; scene.add(im); return im; };
  const bank = []; const mk = () => { const o = []; bank.push(o); return o; }; const fin = (o, geo, m) => { o.forEach((q, i) => q.i = i); return inst(geo, m, o.map(q => Object.assign(q.slice(), { i: q.i }))); };
  const ring = (n, r0, r1, f) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), r = rnd(r0, r1), x = Math.cos(a) * r, z = Math.sin(a) * r; if (farCab(x, z, 6.5) && Math.hypot(x + 5, z + 2.5) > 2.4 && Math.hypot(x + 2.4, z + 3.2) > 1.6) f(x, z, gh(x, z)); } };
  const snowM = M(0xe3ecf3); snowM.roughness = .95;
  const jit = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + f * Math.sin(x * 5 + z * 3) * Math.cos(y * 4); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; };
  const mounds = mk(), rocks = mk(), caps = mk(), bushes = mk(), berries = mk(), tufts = mk();
  ring(coarse ? 12 : 26, 8, 17, (x, z, y) => mounds.push([x, y - .08, z, rnd(1, 2.6), rnd(.22, .5), rnd(1, 2.2), rnd(0, 3)]));
  ring(coarse ? 7 : 14, 8.5, 16, (x, z, y) => { const s = rnd(.35, .9), sx = s * rnd(1, 1.5), sy = s * .7, sz = s * rnd(.9, 1.3), ry = rnd(0, 3); rocks.push([x, y + sy * .3, z, sx, sy, sz, ry]); caps.push([x, y + sy * .3 + sy * .55, z, sx * .78, sy * .42, sz * .78, ry]); });
  ring(coarse ? 8 : 16, 8.5, 16, (x, z, y) => { for (let k = 0; k < 3; k++) { const ox = rnd(-.5, .5), oz = rnd(-.5, .5), r = rnd(.35, .65), px = x + ox, pz = z + oz; bushes.push([px, y + r * .5, pz, r * 1.15, r * .8, r * 1.15, rnd(0, 3)]); caps.push([px, y + r * .5 + r * .62, pz, r * .85, r * .3, r * .85, 0]); for (let q = 0; q < (coarse ? 3 : 5); q++) { const a = rnd(0, 6.283), e = rnd(.2, 1.1); berries.push([px + Math.cos(a) * Math.cos(e) * r * 1.1, y + r * .5 + Math.sin(e) * r * .8, pz + Math.sin(a) * Math.cos(e) * r * 1.1, 1, 1, 1, 0]); } } });
  ring(coarse ? 30 : 70, 6.8, 15, (x, z, y) => { for (let k = 0; k < 3; k++) tufts.push([x + rnd(-.15, .15), y + .12, z + rnd(-.15, .15), 1, rnd(.6, 1.3), 1, 0, rnd(-.35, .35), rnd(-.35, .35)]); });
  fin(mounds, new T.SphereGeometry(1, 18, 10), snowM); fin(rocks, jit(new T.DodecahedronGeometry(1, 1), .22), M(0x6c7580)); fin(caps, new T.SphereGeometry(1, 14, 8), snowM);
  fin(bushes, jit(new T.IcosahedronGeometry(1, 2), .12), M(0x1d4a30)); fin(berries, new T.SphereGeometry(.05, 8, 6), M(0xc01f2f, .12)); fin(tufts, new T.ConeGeometry(.022, .36, 4), M(0x8a7a52));
  const lampM = M(0x1b1815), glowM = new T.MeshBasicMaterial({ color: new T.Color(0xffc878).multiplyScalar(1.4) }), lampGlow = [];
  [[7.5, -6], [-8, 6.5], [-9, -8.5]].forEach(([x, z]) => {
    const L = new T.Group(); L.position.set(x, gh(x, z), z); scene.add(L); const part = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y; o.castShadow = true; L.add(o); return o; };
    part(new T.CylinderGeometry(.04, .06, 2, 8), lampM, 1); part(new T.CylinderGeometry(.11, .14, .14, 8), lampM, .07); part(new T.BoxGeometry(.22, .34, .22), glowM, 2.2); part(new T.CylinderGeometry(.02, .26, .2, 4), lampM, 2.47).rotation.y = Math.PI / 4;
    const sc = part(new T.SphereGeometry(1, 12, 8), snowM, 2.58); sc.scale.set(.2, .06, .2);
    if (coarse) return; // điện thoại: bỏ quầng sáng đèn lồng, chỉ giữ ô kính phát sáng
    const gl = new T.Sprite(new T.SpriteMaterial({ map: tex, color: 0xffb860, transparent: true, opacity: .6, depthWrite: false, blending: T.AdditiveBlending })); gl.scale.set(2, 2, 1); gl.position.y = 2.2; L.add(gl); lampGlow.push(gl);
    const pool = new T.Mesh(new T.CircleGeometry(1.7, 24), new T.MeshBasicMaterial({ map: tex, color: 0xffc070, transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.y = .06; L.add(pool);
  });
  tick.push(t => lampGlow.forEach((s, i) => s.material.opacity = .55 + Math.sin(t * 3 + i * 2) * .06));

  // Người tuyết
  const sn = new T.Group(), ball = (r, y) => { const m = new T.Mesh(new T.SphereGeometry(r, 24, 16), M(0xf2f6f8)); m.position.y = y; sn.add(m); };
  ball(.65, .65); ball(.47, 1.5); ball(.33, 2.1);
  const carrot = new T.Mesh(new T.ConeGeometry(.06, .4, 10), M(0xd9701f)); carrot.rotation.x = Math.PI / 2; carrot.position.set(0, 2.1, .4); sn.add(carrot);
  [-.1, .1].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(.04, 8, 8), M(0x222222)); e.position.set(x, 2.2, .3); sn.add(e); });
  const scarf = new T.Mesh(new T.TorusGeometry(.3, .08, 10, 24), M(0x9c2a3a)); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.85; sn.add(scarf);
  const hat = new T.Mesh(new T.CylinderGeometry(.2, .24, .35, 18), M(0x2a2420)); hat.position.y = 2.6; sn.add(hat); sn.position.set(-2.4, 0, -3.2); sn.rotation.y = .6; scene.add(sn);

  // Đèn dây: bóng nhỏ ngay ngoài đầu cành, có quầng sáng, nhấp nháy chậm
  const TR = [[.1, 1.7, 2], [1.2, 1.4, 1.8], [2.2, 1.05, 1.6]], rad = y => Math.max(.1, ...TR.map(([yb, R, H]) => y >= yb && y <= yb + H ? R * (1 - (y - yb) / H) : 0));
  const cols = [0xffe2a8, 0xffcf8a], lm = cols.map(k => M(k, 1)), sm = cols.map(k => new T.SpriteMaterial({ map: tex, color: k, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending }));
  for (let i = 0; i < 30; i++) {
    const t = i / 29, y = .7 + t * 2.95, r = rad(y) * 1.03 + .12, a = t * 6.283 * 4, p = [Math.cos(a) * r, y, Math.sin(a) * r];
    const b = new T.Mesh(new T.SphereGeometry(.05, 10, 8), lm[i % 2]); b.position.set(...p); scene.add(b); const s = new T.Sprite(sm[i % 2]); s.scale.setScalar(.34); s.position.set(...p); scene.add(s);
  }
  tick.push(t => { lm.forEach((m, k) => m.emissiveIntensity = .95 + Math.sin(t * 1.6 + k * 2) * .25); sm.forEach((m, k) => m.opacity = .45 + Math.sin(t * 1.6 + k * 2) * .12); });

  // Hạt tuyết tròn mềm, quầng sáng ngôi sao
  scene.traverse(o => { if (o.isPoints && o.material.size === .09) { Object.assign(o.material, { map: tex, size: .2, depthWrite: false }); o.material.needsUpdate = true; } });
  const halo = new T.Sprite(new T.SpriteMaterial({ map: tex, color: 0xffe2a0, transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(1.8, 1.8, 1); halo.position.set(0, 4.15, 0); scene.add(halo);
  tick.push(t => halo.material.opacity = .4 + Math.sin(t * 1.6) * .1);
  scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.material.isMeshStandardMaterial) { o.castShadow = o !== ground; o.receiveShadow = true; } });

  // Tia sáng vàng khi gửi lời chúc
  const bn = 150, bp = new Float32Array(bn * 3), bv = [], bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3));
  const bm = new T.PointsMaterial({ color: 0xe9c98a, size: .24, map: tex, transparent: true, opacity: 0, depthWrite: false }), bpts = new T.Points(bg, bm); bpts.frustumCulled = false; scene.add(bpts);
  let life = 0; const oldPulse = S.pulse;
  S.pulse = () => { oldPulse(); life = 1; for (let i = 0; i < bn; i++) { bp.set([4, 2, -1.5], i * 3); bv[i] = [rnd(-.09, .09), rnd(.04, .17), rnd(-.09, .09)]; } };
  tick.push((t, dt) => { if (life <= 0) return; life -= .011 * dt; bm.opacity = Math.max(life, 0); for (let i = 0; i < bn; i++) { bv[i][1] -= .004 * dt; for (let k = 0; k < 3; k++) bp[i * 3 + k] += bv[i][k] * dt; } bg.attributes.position.needsUpdate = true; });

  // Camera lia vào khi mở form, lùi ra khi đóng (dùng vector dùng lại, không tạo rác mỗi khung hình)
  let goal = null; const dv = new T.Vector3();
  S.focus = (on, d) => { ctl.autoRotate = !on && !still; goal = on ? (d || 6.5) : 10; };
  tick.push(() => { if (goal === null) return; dv.copy(cam.position).sub(ctl.target); const l = dv.length(); dv.setLength(l + (goal - l) * .06); cam.position.copy(ctl.target).add(dv); if (Math.abs(goal - l) < .05) goal = null; });

  // Tự điều chỉnh độ phân giải: máy yếu giảm bớt để giữ mượt, máy khỏe tăng lại (thêm ?noadapt vào URL để tắt)
  if (!/noadapt/.test(location.search)) {
    let pr = ren.getPixelRatio(), top = pr, acc = 0, nf = 0;
    tick.push((t, dt) => {
      acc += dt; if (++nf < 90) return; const avg = acc / nf; acc = nf = 0; let np = pr;
      if (avg > 1.5 && pr > .8) np = Math.max(.75, pr - .25); else if (avg < 1.08 && pr < top) np = Math.min(top, pr + .25);
      if (np !== pr) { pr = np; ren.setPixelRatio(pr); ren.setSize(innerWidth, innerHeight); }
    });
  }
})();
