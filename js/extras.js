// Dựng cảnh cho thật hơn: ánh sáng, mặt đất tuyết, bầu trời, rừng thông, đèn dây, phản chiếu, tự giảm độ phân giải khi máy yếu
(function () {
  const S = Scene3D, X = S.ctx, { scene, cam, ren, ctl, M, tick } = X, T = THREE;
  const rnd = (a, b) => a + Math.random() * (b - a), still = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;
  if (still) ctl.autoRotate = false;
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  scene.fog.color.set(0x14231d); scene.fog.density = .024;

  // Ánh sáng: đèn ấm phía trước có bóng mềm, ánh lạnh phía sau, trời đêm
  const hemi = scene.children.find(o => o.isHemisphereLight), sun = scene.children.find(o => o.isDirectionalLight);
  hemi.intensity = .7; sun.intensity = .95; sun.castShadow = true; sun.shadow.mapSize.set(coarse ? 512 : 1024, coarse ? 512 : 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0005;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  const rim = new T.DirectionalLight(0x8ab4ff, .45); rim.position.set(-6, 5, -8); scene.add(rim);

  // Hạt sáng mềm dùng chung cho tuyết, quầng sáng, bóng đèn
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g2 = cv.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64); const tex = new T.CanvasTexture(cv);

  // Mặt đất: gò tuyết thoai thoải, có hạt tuyết li ti
  scene.children.filter(o => o.geometry && o.geometry.type === 'CircleGeometry').forEach(o => scene.remove(o));
  const gg = new T.PlaneGeometry(60, 60, 120, 120); gg.rotateX(-Math.PI / 2); const gp = gg.attributes.position;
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

  // Rừng thông nền: cùng kiểu cành kim thông với cây chính
  const n = coarse ? 22 : 34, list = [], gy = (x, z) => Math.sin(x * .35) * Math.cos(z * .3) * .35 + Math.sin(x * .9 + z * .7) * .12;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.1, .1), r = rnd(17, 26); list.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: rnd(1.4, 2.5) }); }
  scene.add(...Fir.impostors(list.filter(t => Math.hypot(t.x + 14, t.z + 12) > 5), gy)); // bỏ cây trùng chỗ nhà gỗ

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
