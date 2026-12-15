// Bối cảnh làng tuyết đêm Giáng sinh: cực quang, đồi xa, đống lửa trại, nhà gỗ sáng đèn, thảm lót gốc cây, nhiều lớp tuyết, bay vào máy quay
(function () {
  const S = Scene3D, X = S.ctx, { scene, cam, ctl, M, tick } = X, T = THREE, rnd = (a, b) => a + Math.random() * (b - a);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g2 = cv.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64); const soft = new T.CanvasTexture(cv);
  const spr = (parent, color, op, w, h, x, y, z, add = true) => { const s = new T.Sprite(new T.SpriteMaterial({ map: soft, color, transparent: true, opacity: op, depthWrite: false, fog: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.scale.set(w, h, 1); s.position.set(x, y, z); parent.add(s); return s; };

  // Cực quang trên bầu trời + quầng trăng
  const dome = scene.children.find(o => o.isMesh && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius === 60);
  if (dome) {
    const u = { t: { value: 0 } };
    dome.material = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: u,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float t;varying vec3 p;
        float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){vec3 d=normalize(p);float y=d.y,az=atan(d.x,d.z);
          vec3 col=mix(vec3(.12,.19,.16),vec3(.03,.05,.10),smoothstep(-.05,.6,y));
          float side=smoothstep(-.1,.7,cos(az+2.5)),cur=smoothstep(.08,.3,y)*(1.-smoothstep(.45,.8,y));
          float band=n(vec2(az*2.2+t*.05,t*.08)),rays=n(vec2(az*14.+sin(t*.15+az*3.)*2.,y*3.));
          float a=side*cur*smoothstep(.3,.75,band)*(.35+.65*rays);
          col+=mix(vec3(.1,.9,.55),vec3(.55,.35,.9),smoothstep(.3,.75,y))*a*.6;
          gl_FragColor=vec4(col,1.);}` });
    tick.push(t => { if (!still) u.t.value = t; else u.t.value = 4; });
  }
  spr(scene, 0xcfe0ff, .28, 11, 11, -26, 21, -34);

  // Đồi xa nhiều lớp
  const hill = (r, h, col, s) => {
    const g = new T.CylinderGeometry(r, r, h, 96, 1, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, h / 2 * (.3 + .7 * (.5 + .5 * Math.sin(a * 3 + s) * Math.cos(a * 5 + s * 2)))); }
    scene.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: col, side: T.BackSide, fog: false })));
  };
  hill(46, 12, 0x1b3036, 1); hill(35, 7, 0x142628, 4);

  // Thảm đỏ lót gốc cây
  const skirt = new T.Mesh(new T.CylinderGeometry(1.95, 2, .06, 48), M(0x7a1a2c)); skirt.position.y = .03; skirt.receiveShadow = true; scene.add(skirt);
  const trim = new T.Mesh(new T.TorusGeometry(1.97, .03, 8, 64), M(0xc4a05a)); trim.rotation.x = Math.PI / 2; trim.position.y = .06; scene.add(trim);

  // Đống lửa trại thay cho hộp lò sưởi cũ
  scene.children.filter(o => o.isGroup && o.position.x === -5 && o.position.z === -2.5).forEach(o => scene.remove(o));
  const fl = scene.children.find(o => o.isPointLight && o.color.getHex() === 0xff7a30); if (fl) fl.position.set(-5, .9, -2.5);
  const pit = new T.Group(); pit.position.set(-5, 0, -2.5); scene.add(pit);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, st = new T.Mesh(new T.DodecahedronGeometry(rnd(.2, .28), 0), M(0x6c6a68)); st.position.set(Math.cos(a) * .85, .1, Math.sin(a) * .85); st.scale.set(1, .7, 1); st.rotation.set(rnd(0, 3), rnd(0, 3), 0); st.castShadow = true; pit.add(st); }
  for (let i = 0; i < 4; i++) { const lg = new T.Mesh(new T.CylinderGeometry(.09, .1, 1.1, 8), M(0x4a2f1c)); lg.rotation.set(Math.PI / 2 - .25, i * 1.57 + .4, 0); lg.position.y = .2; lg.castShadow = true; pit.add(lg); }
  const ember = new T.Mesh(new T.CircleGeometry(.7, 24), new T.MeshBasicMaterial({ map: soft, color: 0xff6a20, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })); ember.rotation.x = -Math.PI / 2; ember.position.y = .16; pit.add(ember);
  const flames = [[0xff7a1c, .8, .9, 1.5, 0], [0xffb43a, .8, .6, 1.1, .1], [0xffe08a, .8, .4, .8, .2], [0xff5a14, .6, .7, 1.2, -.15]].map(([c, o, w, h, x]) => ({ s: spr(pit, c, o, w, h, x, .6, 0), w, h, x, ph: rnd(0, 6) }));
  const sn = 36, sp = new Float32Array(sn * 3), sv = [], sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const rs = i => { sp.set([rnd(-.3, .3), rnd(.3, .6), rnd(-.3, .3)], i * 3); sv[i] = [rnd(-.004, .004), rnd(.008, .02), rnd(-.004, .004)]; }; for (let i = 0; i < sn; i++) { rs(i); sp[i * 3 + 1] += rnd(0, 1.5); }
  const sparks = new T.Points(sg, new T.PointsMaterial({ color: 0xffb050, size: .1, map: soft, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending })); sparks.frustumCulled = false; pit.add(sparks);
  tick.push((t, dt) => {
    flames.forEach(f => { const k = 1 + Math.sin(t * 9 + f.ph) * .12 + Math.sin(t * 23 + f.ph * 2) * .06; f.s.scale.set(f.w * (2 - k) * .9, f.h * k, 1); f.s.position.y = .25 + f.h * k * .45; f.s.position.x = f.x + Math.sin(t * 5 + f.ph) * .04; });
    for (let i = 0; i < sn; i++) { sp[i * 3] += sv[i][0] * dt; sp[i * 3 + 1] += sv[i][1] * dt; sp[i * 3 + 2] += sv[i][2] * dt; if (sp[i * 3 + 1] > 2.4) rs(i); } sg.attributes.position.needsUpdate = true;
  });

  // Nhà gỗ nhỏ phía xa, cửa sổ sáng đèn, khói bay từ ống khói
  const cab = new T.Group(); cab.position.set(-14, 0, -12); cab.rotation.y = .96; cab.scale.setScalar(1.6); ctl.maxDistance = 15.5; scene.add(cab);
  const W = (w, h, d, c, x, y, z) => { const m = X.box(w, h, d, c); m.position.set(x, y, z); m.castShadow = true; cab.add(m); return m; };
  W(3.2, 2.6, 2.6, 0x6b4a32, 0, .7, 0); W(.45, 1.1, .45, 0x77706a, 1, 2.9, -.4); W(.6, 1.3, .1, 0x3b2616, 0, .65, 1.3);
  const rsh = new T.Shape(); rsh.moveTo(-1.85, 0); rsh.lineTo(1.85, 0); rsh.lineTo(0, 1.4); rsh.closePath();
  const roof = new T.Mesh(new T.ExtrudeGeometry(rsh, { depth: 3, bevelEnabled: false }), M(0xeef3f6)); roof.position.set(0, 2, -1.5); roof.castShadow = true; cab.add(roof);
  const lit = new T.MeshBasicMaterial({ color: new T.Color(0xffc878).multiplyScalar(1.3) });
  [-.9, .9].forEach(x => { const w = new T.Mesh(new T.PlaneGeometry(.6, .6), lit); w.position.set(x, 1.2, 1.31); cab.add(w); spr(cab, 0xffb860, .5, 1.8, 1.8, x, 1.2, 1.4); });
  const gl = new T.Mesh(new T.CircleGeometry(2.6, 24), new T.MeshBasicMaterial({ map: soft, color: 0xffc070, transparent: true, opacity: .4, depthWrite: false, blending: T.AdditiveBlending })); gl.rotation.x = -Math.PI / 2; gl.position.set(0, .05, 2.6); cab.add(gl);
  const smoke = [0, 1, 2, 3, 4, 5].map(i => ({ s: spr(cab, 0xcdd5dc, .3, .6, .6, 1, 3.5, -.4, false), i }));
  tick.push(t => smoke.forEach(m => { const k = ((t * .12 + m.i / 6) % 1); m.s.position.set(1 + k * 1.2 + Math.sin(k * 5 + m.i) * .1, 3.5 + k * 3.2, -.4); m.s.scale.setScalar(.5 + k * 1.8); m.s.material.opacity = .32 * (1 - k); }));

  // Hai lớp tuyết thêm: bông lớn gần máy quay (chiều sâu) và lấp lánh trên mặt đất
  const bn = coarse ? 90 : 170, bp = new Float32Array(bn * 3), bs = [];
  for (let i = 0; i < bn; i++) { bp.set([rnd(-11, 11), rnd(0, 10), rnd(-11, 11)], i * 3); bs[i] = rnd(.018, .04); }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3));
  const big = new T.Points(bg, new T.PointsMaterial({ color: 0xffffff, size: .36, map: soft, transparent: true, opacity: .55, depthWrite: false })); big.frustumCulled = false; scene.add(big);
  const gn = coarse ? 120 : 260, gp = new Float32Array(gn * 3); for (let i = 0; i < gn; i++) { const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * 12; gp.set([Math.cos(a) * r, .04, Math.sin(a) * r], i * 3); }
  const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(gp, 3));
  const glit = [0, 1].map(() => new T.PointsMaterial({ color: 0xcfe6ff, size: .07, map: soft, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })), gpts = new T.Points(gg, glit[0]); gpts.frustumCulled = false; scene.add(gpts);
  tick.push((t, dt) => {
    for (let i = 0; i < bn; i++) { bp[i * 3 + 1] -= bs[i] * dt; bp[i * 3] += Math.sin(t * .7 + i) * .003; if (bp[i * 3 + 1] < 0) bp[i * 3 + 1] = 10; } bg.attributes.position.needsUpdate = true;
    glit[0].opacity = .35 + Math.abs(Math.sin(t * 2.3)) * .6;
  });

  // Bay vào máy quay khi bấm "Bước vào"
  const home = cam.position.clone(), far = new T.Vector3(16, 11, 20); let intro = null;
  if (!still) { cam.position.copy(far); ctl.update(); }
  S.intro = () => { if (still) return; ctl.enabled = false; ctl.autoRotate = false; intro = { t0: -1 }; };
  tick.push(t => {
    if (!intro) return; if (intro.t0 < 0) intro.t0 = t; const k = Math.min(1, (t - intro.t0) / 3.4), e = 1 - Math.pow(1 - k, 3);
    cam.position.lerpVectors(far, home, e); if (k >= 1) { intro = null; ctl.enabled = true; ctl.autoRotate = true; }
  });
})();
