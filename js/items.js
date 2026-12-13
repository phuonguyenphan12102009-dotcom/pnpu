// Món đồ 3D: g:'tree' = treo lên cây (gốc tọa độ ở điểm móc, thả xuống dưới), g:'floor' = hộp quà đặt dưới gốc.
// Thêm món mới: viết hàm dựng, thêm vào bảng D bên dưới, rồi thêm khóa vào validItem trong firestore.rules.
window.Items = (function () {
  const T = THREE, I = {};
  // shiny > 0: vật liệu bóng (Phong, có đốm sáng) cho quả châu, chuông, sao; còn lại là vật liệu nhám
  const mat = (c, o = {}) => {
    const { shiny, metalness, roughness, ...rest } = o, base = new T.Color(c);
    const m = shiny ? new T.MeshPhongMaterial(Object.assign({ color: c, specular: base.clone().lerp(new T.Color(0xffffff), .6).multiplyScalar(Math.min(shiny, 1.2)), shininess: 40 + 90 * (1 - (roughness == null ? .5 : roughness)), emissive: c, emissiveIntensity: 0 }, rest))
      : new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .7, emissive: c, emissiveIntensity: 0 }, o));
    m.userData.base = 0; return m;
  };
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const ell = (g, m, rx, ry, rz, x, y, z, a = 0) => { const o = add(g, new T.SphereGeometry(1, 20, 14), m, x, y, z); o.scale.set(rx, ry, rz); o.rotation.z = a; return o; };
  const sph = (g, m, r, x, y, z) => add(g, new T.SphereGeometry(r, 16, 12), m, x, y, z);
  const tube = (g, m, pts, r) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 16, r, 8), m);
  const string = (g, len) => add(g, new T.CylinderGeometry(.004, .004, len, 5), mat(0xe8d9b0), 0, -len / 2, 0);
  const ext = (pts, o) => { const s = new T.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return new T.ExtrudeGeometry(s, Object.assign({ depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }, o)); };
  const RED = 0xa3202f, CREAM = 0xf3e3c0;

  const ball = c => () => { const g = new T.Group(); string(g, .12); add(g, new T.CylinderGeometry(.03, .03, .04, 12), mat(0xc4a05a, { metalness: .7, roughness: .3, shiny: 1 }), 0, -.14, 0); sph(g, mat(c, { roughness: .16, metalness: .5, shiny: 1.3 }), .11, 0, -.25, 0); return g; };
  const ginger = () => {
    const g = new T.Group(), b = mat(0xb06a36), w = mat(0xfaf3e3), d = mat(0x3a2418); string(g, .06);
    ell(g, b, .075, .07, .035, 0, -.13, 0); ell(g, b, .1, .12, .035, 0, -.27, 0);
    ell(g, b, .075, .028, .03, -.14, -.22, 0, .7); ell(g, b, .075, .028, .03, .14, -.22, 0, -.7);
    ell(g, b, .035, .075, .03, -.05, -.4, 0, .15); ell(g, b, .035, .075, .03, .05, -.4, 0, -.15);
    [-.025, .025].forEach(x => sph(g, d, .009, x, -.14, .033)); [-.22, -.27, -.32].forEach(y => sph(g, w, .014, 0, y, .034)); return g;
  };
  const deer = () => {
    const g = new T.Group(), br = mat(0x8a5a38), tan = mat(0xd9bd8c); string(g, .1);
    ell(g, br, .1, .09, .085, 0, -.3, 0); ell(g, tan, .055, .045, .05, 0, -.34, .075); sph(g, mat(0xb3202f, { roughness: .3, shiny: .6 }), .028, 0, -.33, .118);
    [-.04, .04].forEach(x => sph(g, mat(0x2a1a14), .012, x, -.28, .082));
    ell(g, br, .045, .025, .02, -.105, -.245, 0, .6); ell(g, br, .045, .025, .02, .105, -.245, 0, -.6);
    [-1, 1].forEach(s => { tube(g, tan, [[.045 * s, -.22, 0], [.08 * s, -.16, 0], [.07 * s, -.1, 0]], .009); tube(g, tan, [[.075 * s, -.15, 0], [.125 * s, -.13, 0]], .007); }); return g;
  };
  const stripes = () => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff6e6'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#b3202f';
    for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 16, 0); x.lineTo(i * 32 + 48, 64); x.lineTo(i * 32 + 32, 64); x.fill(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 2); return t;
  };
  const candy = () => { const g = new T.Group(); tube(g, mat(0xffffff, { map: stripes(), roughness: .35, shiny: .5 }), [[.09, -.42, 0], [.09, -.14, 0], [.08, -.06, 0], [.05, -.015, 0], [.01, -.01, 0], [-.02, -.05, 0]], .02).position.x = -.03; return g; };
  const bell = () => {
    const g = new T.Group(), gm = mat(0xc9a24d, { metalness: .75, roughness: .3, shiny: 1, side: T.DoubleSide }); string(g, .06);
    add(g, new T.LatheGeometry([[0, 0], [.025, -.005], [.04, -.04], [.055, -.11], [.09, -.17], [.105, -.19], [0, -.19]].map(p => new T.Vector2(p[0], p[1])), 24), gm, 0, -.07, 0);
    sph(g, gm, .02, 0, -.27, 0); add(g, new T.TorusGeometry(.105, .006, 8, 24), mat(RED), 0, -.255, 0).rotation.x = Math.PI / 2; return g;
  };
  const star = () => {
    const g = new T.Group(), p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .06 : .15; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
    string(g, .06); add(g, ext(p, { depth: .04, bevelSize: .015, bevelThickness: .015, bevelSegments: 3 }), mat(0xd9b45f, { metalness: .5, roughness: .35, shiny: .8 }), 0, -.21, -.02); return g;
  };
  const flake = () => {
    const g = new T.Group(), m = mat(0xeaf3fb, { roughness: .3, metalness: .15, shiny: .9 }), bar = new T.BoxGeometry(.3, .022, .02), v = new T.BoxGeometry(.07, .018, .018); string(g, .06);
    for (let i = 0; i < 3; i++) add(g, bar, m, 0, -.21, 0).rotation.z = i * Math.PI / 3;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; [-1, 1].forEach(s => { add(g, v, m, Math.cos(a) * .09, -.21 + Math.sin(a) * .09, 0).rotation.z = a + s * .8; add(g, v, m, Math.cos(a) * .13, -.21 + Math.sin(a) * .13, 0).rotation.z = a + s * .8; }); } return g;
  };
  const heart = () => {
    const g = new T.Group(), s = new T.Shape(); s.moveTo(0, -.12); s.bezierCurveTo(-.18, .02, -.1, .13, 0, .05); s.bezierCurveTo(.1, .13, .18, .02, 0, -.12); string(g, .09);
    add(g, new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 16 }), mat(RED, { roughness: .45, shiny: .5 }), 0, -.2, -.025); return g;
  };
  const sock = () => {
    const g = new T.Group(); string(g, .04);
    add(g, ext([[-.06, 0], [.06, 0], [.06, -.17], [.16, -.2], [.17, -.29], [0, -.3], [-.06, -.24]]), mat(RED, { roughness: .9 }), 0, -.04, -.025);
    const cuff = Scene3D.ctx.box(.15, .06, .09, CREAM); cuff.position.set(0, -.07, 0); g.add(cuff); return g;
  };
  const snowman = () => {
    const g = new T.Group(), w = mat(0xf2f6f8, { roughness: .8 }); string(g, .05); sph(g, w, .07, 0, -.12, 0); sph(g, w, .1, 0, -.27, 0);
    add(g, new T.ConeGeometry(.012, .06, 8), mat(0xd9701f), 0, -.12, .08).rotation.x = Math.PI / 2; add(g, new T.TorusGeometry(.065, .02, 8, 16), mat(RED), 0, -.185, 0).rotation.x = Math.PI / 2;
    [-.025, .025].forEach(x => sph(g, mat(0x222222), .009, x, -.13, .062)); [-.24, -.29].forEach(y => sph(g, mat(0x222222), .01, 0, y, .095)); return g;
  };
  const mitten = () => {
    const g = new T.Group(), m = mat(RED, { roughness: .95 }); string(g, .04); ell(g, m, .075, .11, .035, 0, -.17, 0); ell(g, m, .035, .06, .03, -.085, -.15, 0, .5);
    add(g, new T.CylinderGeometry(.068, .068, .05, 16), mat(CREAM, { roughness: 1 }), 0, -.075, 0); return g;
  };
  const bow = () => {
    const g = new T.Group(), m = mat(RED, { roughness: .5, shiny: .5 }); string(g, .05); ell(g, m, .1, .06, .03, -.1, -.12, 0, .35); ell(g, m, .1, .06, .03, .1, -.12, 0, -.35); sph(g, m, .035, 0, -.12, 0);
    ell(g, m, .03, .12, .015, -.04, -.24, 0, .2); ell(g, m, .03, .12, .015, .04, -.24, 0, -.2); return g;
  };
  const santa = () => {
    const g = new T.Group(), w = mat(0xfaf3e3, { roughness: 1 }); string(g, .02); add(g, new T.ConeGeometry(.1, .24, 20), mat(RED, { roughness: .9 }), 0, -.17, 0);
    add(g, new T.TorusGeometry(.1, .03, 10, 24), w, 0, -.285, 0).rotation.x = Math.PI / 2; sph(g, w, .035, 0, -.045, 0); return g;
  };
  const gift = (c, rb) => () => {
    const g = new T.Group(), s = .6, B = Scene3D.ctx.box, rm = mat(rb);
    [B(s, s, s, c), B(s * 1.03, s * 1.03, s * .16, rb), B(s * .16, s * 1.03, s * 1.03, rb)].forEach(p => { p.position.y = s / 2; g.add(p); });
    [-1, 1].forEach(k => ell(g, rm, s * .12, s * .07, s * .05, k * s * .12, s * 1.06, 0, k * .4)); sph(g, rm, s * .05, 0, s * 1.05, 0); return g;
  };
  const D = {
    ball_red: { n: 'Quả châu đỏ', g: 'tree', mk: ball(0x8e1f33) }, ball_gold: { n: 'Quả châu vàng', g: 'tree', mk: ball(0xc4a05a) },
    ball_pine: { n: 'Quả châu xanh', g: 'tree', mk: ball(0x2a6045) }, ball_cream: { n: 'Quả châu kem', g: 'tree', mk: ball(CREAM) },
    gingerbread: { n: 'Bánh gừng', g: 'tree', mk: ginger }, reindeer: { n: 'Tuần lộc', g: 'tree', mk: deer }, snowman: { n: 'Người tuyết', g: 'tree', mk: snowman },
    candy: { n: 'Kẹo gậy', g: 'tree', mk: candy }, bell: { n: 'Chuông vàng', g: 'tree', mk: bell }, star: { n: 'Ngôi sao nhỏ', g: 'tree', mk: star },
    snowflake: { n: 'Bông tuyết', g: 'tree', mk: flake }, heart: { n: 'Trái tim', g: 'tree', mk: heart }, stocking: { n: 'Tất Giáng sinh', g: 'tree', mk: sock },
    mitten: { n: 'Găng tay len', g: 'tree', mk: mitten }, bow: { n: 'Nơ đỏ', g: 'tree', mk: bow }, santahat: { n: 'Nón ông già Noel', g: 'tree', mk: santa },
    gift_red: { n: 'Hộp quà đỏ', g: 'floor', mk: gift(0x8e1f33, CREAM) }, gift_gold: { n: 'Hộp quà vàng', g: 'floor', mk: gift(0xc4a05a, 0x8e1f33) }, gift_pine: { n: 'Hộp quà xanh', g: 'floor', mk: gift(0x2a6045, CREAM) }
  };
  // Mỗi loại chỉ dựng một mẫu, các món trong cảnh là bản sao dùng chung hình khối và vật liệu (nhẹ bộ nhớ)
  const cache = {}, hh = {};
  const build = k => { const g = D[k].mk(); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };
  const make = (k, fresh) => { if (fresh) return build(k); if (!cache[k]) { cache[k] = build(k); hh[k] = new T.Box3().setFromObject(cache[k]).getSize(new T.Vector3()).y; } return cache[k].clone(true); };
  let tr, ts, tc;
  function thumb(k) {
    if (!tr) { tr = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); tr.setSize(112, 112); ts = new T.Scene(); ts.add(new T.HemisphereLight(0xffffff, 0x8a6a5a, 1.1)); const l = new T.DirectionalLight(0xfff0d8, 1.2); l.position.set(2, 3, 4); ts.add(l); tc = new T.PerspectiveCamera(30, 1, .05, 10); }
    const m = make(k, true); m.rotation.y = -.5; ts.add(m);
    const bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()), s = bb.getSize(new T.Vector3()); m.position.sub(c); tc.position.set(0, 0, Math.max(s.x, s.y, s.z) * 2.4); tc.lookAt(0, 0, 0); tr.render(ts, tc); const u = tr.domElement.toDataURL(); ts.remove(m); return u;
  }
  const thumbDone = () => { if (tr) { tr.dispose(); tr.forceContextLoss(); tr = null; } }; // trả lại WebGL context sau khi dựng ảnh xem trước
  return Object.assign(I, { D, make, h: k => { if (!hh[k]) make(k); return hh[k]; }, thumb, thumbDone });
})();
