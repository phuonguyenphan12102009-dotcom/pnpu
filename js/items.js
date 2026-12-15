// Món đồ 3D: g:'tree' = treo lên cây (gốc tọa độ ở điểm móc, thả xuống dưới), g:'floor' = hộp quà đặt dưới gốc.
// Thêm món mới: viết hàm dựng, thêm vào bảng D bên dưới, rồi thêm khóa vào validItem trong firestore.rules.
// Bản thực tế: vật liệu vật lý (kính, kim loại, sơn bóng) có phản chiếu môi trường, hoa văn vẽ bằng canvas, hình khối nhiều chi tiết hơn.
window.Items = (function () {
  const T = THREE, I = {};
  const RED = 0xa3202f, CREAM = 0xf3e3c0, GOLD = 0xd4af5a;
  const lite = matchMedia('(pointer: coarse)').matches, q = lite ? .5 : 1, sg = n => Math.max(8, Math.round(n * q)); // điện thoại: bớt mặt, bỏ phản chiếu, bỏ lớp bóng, bớt đổ bóng
  // ===== Môi trường phản chiếu: vài tấm đèn mềm trên nền tối, mỗi renderer cần một bản riêng =====
  let cur = null, me;
  const envOf = r => {
    try {
      const pm = new T.PMREMGenerator(r), s = new T.Scene(); s.background = new T.Color(0x16110d);
      const pn = (w, h, c, k, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
      pn(7, 5, 0xfff1d6, 4, 5, 7, 6); pn(4, 7, 0xffcf8a, 2.5, -8, 2, 3); pn(9, 3, 0x9ab8ff, 1.4, 0, 4, -9); pn(16, 16, 0x24402f, .7, 0, -8, 0); pn(3, 3, 0xff4a3a, 1.2, 7, 0, -5); pn(3, 3, 0x4aff8a, .9, -6, 1, -6);
      return pm.fromScene(s, .03).texture;
    } catch (e) { return null; }
  };
  const mainEnv = () => lite ? null : me === undefined ? (me = Scene3D.ctx && Scene3D.ctx.ren ? envOf(Scene3D.ctx.ren) : null) : me;
  // ===== Vật liệu và họa tiết =====
  const mat = (c, o = {}) => {
    const m = new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .7, metalness: 0, emissive: c, emissiveIntensity: 0, envMapIntensity: .6 }, o));
    if (cur) m.envMap = cur; else if (lite) { m.clearcoat = 0; m.metalness = Math.min(m.metalness, .4); m.roughness = Math.max(m.roughness, .3); } // không có phản chiếu thì kim loại phải bớt "kim" kẻo đen
    m.userData.base = 0; return m;
  };
  const gold = (o = {}) => mat(GOLD, Object.assign({ metalness: 1, roughness: .22, envMapIntensity: 1.4, side: T.DoubleSide }, o));
  const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  let nz; const noise = () => nz || (nz = cvs(128, 128, (x, w, h) => { const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 90 + Math.random() * 150 | 0; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }), nz.repeat.set(12, 12), nz);
  const knit = (bg, fg, rx, ry) => { const t = cvs(64, 64, x => { x.fillStyle = bg; x.fillRect(0, 0, 64, 64); x.strokeStyle = fg; x.lineWidth = 3; x.lineCap = 'round'; x.lineJoin = 'round'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const px = i * 16 + 8, py = j * 16 + 8; x.beginPath(); x.moveTo(px - 6, py - 7); x.lineTo(px, py + 6); x.lineTo(px + 6, py - 7); x.stroke(); } }); t.repeat.set(rx, ry); return t; };
  const stripes = (a, b, rx, ry) => { const t = cvs(64, 64, x => { x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b; for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 16, 0); x.lineTo(i * 32 + 48, 64); x.lineTo(i * 32 + 32, 64); x.fill(); } }); t.repeat.set(rx, ry); return t; };
  const ballTex = (base, a, b) => cvs(256, 128, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = a; x.fillRect(0, 46, w, 5); x.fillRect(0, 77, w, 5);
    for (let i = 0; i < 16; i++) { const px = i * 16 + 8; x.fillStyle = b; x.beginPath(); x.moveTo(px, 56); x.lineTo(px + 6, 64); x.lineTo(px, 72); x.lineTo(px - 6, 64); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(px + 8, 64, 2, 0, 6.3); x.fill(); }
  });
  const starPath = (x, cx, cy, r) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); };
  const wrap = (kind, c, f) => { const t = cvs(128, 128, x => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.fillStyle = f; if (kind === 0) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(i * 22 + (j % 2) * 11 + 10, j * 22 + 10, 4.5, 0, 6.3); x.fill(); } else if (kind === 1) for (let i = 0; i < 8; i++) x.fillRect(i * 16, 0, 6, 128); else for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) starPath(x, i * 32 + 16 + (j % 2) * 16, j * 32 + 16, 7); }); t.repeat.set(2, 2); return t; };
  // ===== Hàm dựng hình =====
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  const ell = (g, m, rx, ry, rz, x, y, z, a = 0) => { const o = add(g, new T.SphereGeometry(1, sg(28), sg(20)), m, x, y, z); o.scale.set(rx, ry, rz); o.rotation.z = a; return o; };
  const sph = (g, m, r, x, y, z) => add(g, new T.SphereGeometry(r, sg(32), sg(24)), m, x, y, z);
  const tube = (g, m, pts, r) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 24, r, 10), m);
  const string = (g, len) => add(g, new T.CylinderGeometry(.004, .004, len, 5), mat(0xe8d9b0, { roughness: .8 }), 0, -len / 2, 0);
  const ext = (pts, o) => { const s = new T.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return new T.ExtrudeGeometry(s, Object.assign({ depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 3 }, o)); };
  const smooth = (P, o) => { const c = new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0], p[1], 0)), true, 'centripetal'); return new T.ExtrudeGeometry(new T.Shape(c.getPoints(140).map(p => new T.Vector2(p.x, p.y))), Object.assign({ bevelEnabled: true, bevelSegments: 4, curveSegments: 1 }, o)); };
  // nơ ruy băng: hai vòng rỗng, nút giữa, hai đuôi chữ V
  const loopGeo = (rx, ry, w) => { const s = new T.Shape(), h = new T.Path(); s.absellipse(0, 0, rx, ry, 0, 6.2832, false); h.absellipse(0, 0, rx - w, ry - w * .8, 0, 6.2832, true); s.holes.push(h); return new T.ExtrudeGeometry(s, { depth: w * .5, bevelEnabled: true, bevelSize: w * .2, bevelThickness: w * .25, bevelSegments: 2, curveSegments: 24 }); };
  let tailG; const tail = () => tailG || (tailG = ext([[-.02, 0], [.02, 0], [.028, -.13], [0, -.108], [-.028, -.13]], { depth: .008, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }));
  const bowAt = (g, m, k, x, y, z) => {
    const b = new T.Group(); b.position.set(x, y, z); b.scale.setScalar(k); g.add(b);
    [-1, 1].forEach(s => { add(b, loopGeo(.09, .055, .022), m, s * .09, 0, -.007).rotation.z = s * .3; add(b, tail(), m, s * .022, -.03, -.006).rotation.z = s * .3; });
    ell(b, m, .032, .036, .03, 0, 0, 0); return b;
  };
  const leaf = () => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.02, .025, .055, .02, .075, 0); s.bezierCurveTo(.055, -.02, .02, -.025, 0, 0); return new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }); };

  const ball = (base, a, b, o) => () => {
    const g = new T.Group(), gm = gold(); string(g, .1);
    add(g, new T.TorusGeometry(.017, .0035, 8, 20), gm, 0, -.105, 0);
    add(g, new T.LatheGeometry([[0, .02], [.013, .02], [.016, .01], [.03, .006], [.034, -.004], [.034, -.016], [.04, -.026], [.046, -.032], [0, -.032]].map(p => new T.Vector2(p[0], p[1])), 24), gm, 0, -.135, 0);
    add(g, new T.SphereGeometry(.115, sg(48), sg(32)), mat(0xffffff, Object.assign({ map: ballTex(base, a, b), roughness: .1, metalness: .3, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.4 }, o)), 0, -.26, 0);
    return g;
  };
  const ginger = () => {
    const g = new T.Group(), R = [[0, -.06], [.045, -.075], [.065, -.12], [.05, -.165], [.035, -.185], [.07, -.195], [.14, -.195], [.185, -.215], [.19, -.255], [.15, -.265], [.075, -.255], [.062, -.3], [.1, -.37], [.105, -.42], [.07, -.435], [.03, -.41], [.012, -.345]];
    const geo = smooth(R.concat(R.slice(1).reverse().map(p => [-p[0], p[1]])), { depth: .035, bevelSize: .012, bevelThickness: .014 }); geo.translate(0, 0, -.0175);
    add(g, geo, mat(0xb9743c, { roughness: .9, bumpMap: noise(), bumpScale: 2, envMapIntensity: .35 })); string(g, .06);
    const ic = mat(0xfffaf0, { roughness: .35, clearcoat: .5 }), dk = mat(0x2a1a12, { roughness: .2, clearcoat: 1 }), Z = .033;
    [-1, 1].forEach(s => {
      tube(g, ic, [[.145 * s, -.2, Z], [.152 * s, -.215, Z], [.143 * s, -.235, Z], [.152 * s, -.25, Z], [.145 * s, -.262, Z]], .0045);
      tube(g, ic, [[.035 * s, -.393, Z], [.055 * s, -.402, Z], [.075 * s, -.392, Z], [.1 * s, -.4, Z]], .0045);
      sph(g, dk, .007, .016 * s, -.105, Z);
    });
    tube(g, dk, [[-.022, -.12, Z], [0, -.134, Z], [.022, -.12, Z]], .0035);
    [[-.225, 0xc01f2f], [-.265, 0x2f8a4a], [-.305, 0xc01f2f]].forEach(([y, c]) => { const b = sph(g, mat(c, { roughness: .15, clearcoat: 1, envMapIntensity: 1 }), .014, 0, y, Z); b.scale.z = .6; });
    return g;
  };
  const deer = () => {
    const g = new T.Group(), fur = mat(0x8a5a38, { roughness: .95, bumpMap: noise(), bumpScale: 2, envMapIntensity: .3 }), tan = mat(0xdcc193, { roughness: .95, bumpMap: noise(), bumpScale: 2, envMapIntensity: .3 }), ant = mat(0xc9a77a, { roughness: .6 }); string(g, .07);
    ell(g, fur, .062, .08, .062, 0, -.39, -.005); ell(g, fur, .075, .085, .07, 0, -.3, 0); ell(g, tan, .045, .048, .05, 0, -.345, .05);
    sph(g, mat(0xd01f2f, { roughness: .12, clearcoat: 1, envMapIntensity: 1.3 }), .021, 0, -.335, .1);
    [-1, 1].forEach(s => {
      sph(g, mat(0x120c0a, { roughness: .08, clearcoat: 1, envMapIntensity: 1.5 }), .012, .033 * s, -.285, .062); ell(g, fur, .045, .022, .016, .095 * s, -.25, 0, .6 * s); ell(g, tan, .028, .012, .01, .095 * s, -.25, .012, .6 * s);
      tube(g, ant, [[.04 * s, -.23, 0], [.07 * s, -.17, -.01], [.075 * s, -.1, -.02], [.06 * s, -.05, -.02]], .008); tube(g, ant, [[.07 * s, -.15, -.01], [.115 * s, -.14, -.01], [.14 * s, -.1, -.01]], .006); tube(g, ant, [[.075 * s, -.1, -.02], [.1 * s, -.075, -.02]], .006);
    });
    tube(g, mat(0xe8d9b0), [[-.06, -.05, -.02], [0, -.072, -.02], [.06, -.05, -.02]], .004);
    add(g, new T.TorusGeometry(.062, .017, 12, 28), mat(RED, { roughness: .6 }), 0, -.435, 0).rotation.x = Math.PI / 2; sph(g, gold(), .018, 0, -.458, .062); return g;
  };
  const candy = () => {
    const g = new T.Group(), P = [[.07, -.42], [.07, -.3], [.07, -.2], [.07, -.12]]; for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI; P.push([.07 * Math.cos(a), -.12 + .07 * Math.sin(a)]); } P.push([-.07, -.15]);
    add(g, new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0], p[1], 0))), 80, .021, 14), mat(0xffffff, { map: stripes('#fff6e6', '#b3202f', 10, 1), roughness: .18, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2 }));
    const rm = mat(0xb3202f, { roughness: .2, clearcoat: 1 }); sph(g, rm, .021, .07, -.42, 0); sph(g, rm, .021, -.07, -.15, 0); string(g, .05); bowAt(g, mat(0x2f8a4a, { roughness: .35, clearcoat: .4 }), .5, .07, -.22, .02); return g;
  };
  const bell = () => {
    const g = new T.Group(), gm = gold({ roughness: .2 }); string(g, .06);
    add(g, new T.LatheGeometry([[0, 0], [.024, -.003], [.04, -.02], [.048, -.055], [.054, -.095], [.07, -.14], [.095, -.185], [.112, -.213], [.12, -.224], [.115, -.232], [.105, -.23], [.09, -.215], [.065, -.17], [.04, -.12], [0, -.1]].map(p => new T.Vector2(p[0], p[1])), 36), gm, 0, -.06, 0);
    add(g, new T.TorusGeometry(.082, .007, 10, 36), mat(RED, { roughness: .35, clearcoat: .6 }), 0, -.218, 0).rotation.x = Math.PI / 2; sph(g, gm, .026, 0, -.3, 0);
    const lf = mat(0x1f6a3a, { roughness: .3, clearcoat: .8, envMapIntensity: 1 }), bm = mat(0xc01f2f, { roughness: .15, clearcoat: 1 });
    [-1, 1].forEach(s => { const o = add(g, leaf(), lf, 0, -.085, .05); o.rotation.set(.3, s > 0 ? .5 : Math.PI - .5, s * .5); }); [[0, 0], [.014, -.008], [-.014, -.008]].forEach(([x, y]) => sph(g, bm, .011, x, -.088 + y, .062)); return g;
  };
  const star = () => {
    const g = new T.Group(), o = [], pos = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .062 : .15; o.push([Math.cos(a) * r, Math.sin(a) * r]); }
    for (let i = 0; i < 10; i++) { const A = o[i], B = o[(i + 1) % 10]; pos.push(0, 0, .04, A[0], A[1], 0, B[0], B[1], 0, 0, 0, -.04, B[0], B[1], 0, A[0], A[1], 0); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    string(g, .06); add(g, geo, gold({ roughness: .18, envMapIntensity: 1.6 }), 0, -.21, 0); return g;
  };
  const flake = () => {
    const g = new T.Group(), m = mat(0xdcecff, { roughness: .06, metalness: .15, clearcoat: 1, envMapIntensity: 1.7 }), rod = (len, w) => new T.CylinderGeometry(w, w, len, 6); string(g, .06);
    for (let i = 0; i < 6; i++) {
      const arm = new T.Group(); arm.position.y = -.21; arm.rotation.z = i * Math.PI / 3; g.add(arm); add(arm, rod(.15, .008), m, 0, .075, 0); add(arm, new T.OctahedronGeometry(.016), m, 0, .155, 0);
      [[.055, .05], [.1, .035]].forEach(([h, L]) => [-1, 1].forEach(s => { add(arm, rod(L, .006), m, s * L / 2 * Math.sin(1.05), h + L / 2 * Math.cos(1.05), 0).rotation.z = -s * 1.05; }));
    }
    add(g, new T.CylinderGeometry(.034, .034, .016, 6), m, 0, -.21, 0).rotation.x = Math.PI / 2; return g;
  };
  const heart = () => {
    const g = new T.Group(), s = new T.Shape(); s.moveTo(0, -.12); s.bezierCurveTo(-.18, .02, -.1, .13, 0, .05); s.bezierCurveTo(.1, .13, .18, .02, 0, -.12); string(g, .09);
    add(g, new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .024, bevelThickness: .026, bevelSegments: 6, curveSegments: 24 }), mat(0xa3141f, { roughness: .3, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.3 }), 0, -.2, -.025);
    add(g, new T.TorusGeometry(.014, .003, 8, 16), gold(), 0, -.1, 0); return g;
  };
  const sock = () => {
    const g = new T.Group(), P = [[-.06, 0], [.06, 0], [.062, -.12], [.07, -.19], [.14, -.215], [.185, -.25], [.18, -.295], [.12, -.31], [.02, -.305], [-.04, -.27], [-.062, -.2]];
    const geo = smooth(P, { depth: .03, bevelSize: .012, bevelThickness: .012 }); geo.translate(0, -.04, -.027); string(g, .04);
    add(g, geo, mat(0xffffff, { map: knit('#a3202f', '#7a1420', 20, 20), roughness: 1, envMapIntensity: .3 }));
    const fur = mat(0xfaf3e3, { roughness: 1, bumpMap: noise(), bumpScale: 3, envMapIntensity: .3 }), cr = mat(0xffffff, { map: knit('#f3e3c0', '#d9c79e', 4, 4), roughness: 1, envMapIntensity: .3 });
    add(g, new T.TorusGeometry(.064, .03, 14, 32), fur, 0, -.045, 0).rotation.x = Math.PI / 2; add(g, new T.CylinderGeometry(.066, .066, .05, 28), fur, 0, -.06, 0);
    ell(g, cr, .042, .032, .012, .145, -.31, .036); ell(g, cr, .036, .03, .012, -.02, -.31, .036); return g;
  };
  const snowman = () => {
    const g = new T.Group(), w = mat(0xf4f8fb, { roughness: .9, bumpMap: noise(), bumpScale: 2, envMapIntensity: .5 }), coal = mat(0x15110f, { roughness: .2, clearcoat: 1 }), blk = mat(0x1a1614, { roughness: .25, clearcoat: 1, envMapIntensity: 1 }), wood = mat(0x5a3a22, { roughness: .9 }); string(g, .07);
    add(g, new T.CylinderGeometry(.038, .04, .05, 24), blk, 0, -.095, 0); add(g, new T.CylinderGeometry(.06, .06, .008, 28), blk, 0, -.121, 0); add(g, new T.CylinderGeometry(.0405, .0405, .012, 24), mat(RED, { roughness: .6 }), 0, -.11, 0);
    sph(g, w, .07, 0, -.19, 0); sph(g, w, .1, 0, -.34, 0);
    [-.025, .025].forEach(x => sph(g, coal, .009, x, -.18, .06)); add(g, new T.ConeGeometry(.012, .07, 12), mat(0xd9701f, { roughness: .6 }), 0, -.197, .1).rotation.x = Math.PI / 2;
    [-.04, -.015, .015, .04].forEach((x, i) => sph(g, coal, .006, x, -.218 - Math.abs(i - 1.5) * -.004 + .006, .063)); [-.3, -.34, -.38].forEach(y => sph(g, coal, .01, 0, y, .097));
    add(g, new T.TorusGeometry(.062, .02, 12, 28), mat(0xffffff, { map: stripes('#fff6e6', '#b3202f', 12, 1), roughness: .9 }), 0, -.255, 0).rotation.x = Math.PI / 2; const t = ell(g, mat(RED, { roughness: .9 }), .018, .05, .008, .05, -.3, .062, .12);
    [-1, 1].forEach(s => { tube(g, wood, [[.095 * s, -.33, 0], [.16 * s, -.29, 0], [.2 * s, -.31, 0]], .006); tube(g, wood, [[.165 * s, -.29, 0], [.185 * s, -.25, 0]], .004); }); return g;
  };
  const mitten = () => {
    const g = new T.Group(), kn = mat(0xffffff, { map: knit('#a3202f', '#7a1420', 6, 5), roughness: 1, envMapIntensity: .3 }); string(g, .04);
    ell(g, kn, .075, .11, .04, 0, -.17, 0); ell(g, kn, .035, .06, .032, -.085, -.15, 0, .5);
    add(g, new T.CylinderGeometry(.07, .07, .06, 28), mat(0xffffff, { map: knit('#f3e3c0', '#d9c79e', 6, 2), roughness: 1, envMapIntensity: .3 }), 0, -.075, 0); return g;
  };
  const bow = () => { const g = new T.Group(); string(g, .05); bowAt(g, mat(0xa3141f, { roughness: .35, clearcoat: .5, envMapIntensity: 1 }), 1.15, 0, -.13, 0); return g; };
  const santa = () => {
    const g = new T.Group(), h = new T.Group(), prof = []; h.position.x = -.045; g.add(h); string(g, .03);
    for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push(new T.Vector2(.105 * Math.pow(1 - t, .85) + .006, -.31 + t * .26)); }
    const geo = new T.LatheGeometry(prof, 32), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + .045 * Math.pow((p.getY(i) + .31) / .26, 2)); geo.computeVertexNormals();
    const w = mat(0xfaf3e3, { roughness: 1, bumpMap: noise(), bumpScale: 3, envMapIntensity: .3 });
    add(h, geo, mat(0xffffff, { map: knit('#b3202f', '#8c1722', 6, 6), roughness: .9, side: T.DoubleSide, envMapIntensity: .4 })); add(h, new T.TorusGeometry(.105, .03, 14, 36), w, 0, -.31, 0).rotation.x = Math.PI / 2; sph(h, w, .036, .045, -.045, 0); return g;
  };
  const gift = (c, rb, kind, base, fg) => () => {
    const g = new T.Group(), s = .6, B = Scene3D.ctx.box, sat = mat(rb, { roughness: .3, clearcoat: .6, envMapIntensity: 1 });
    const a = B(s, s, s, c), r1 = B(s * 1.03, s * 1.03, s * .16, rb), r2 = B(s * .16, s * 1.03, s * 1.03, rb);
    a.material = mat(0xffffff, { map: wrap(kind, base, fg), roughness: .5, clearcoat: .35, envMapIntensity: .5 }); r1.material = r2.material = sat;
    [a, r1, r2].forEach(m => { m.position.y = s / 2; g.add(m); }); bowAt(g, sat, 1.9, 0, s + .1, 0).rotation.x = -.6; return g;
  };
  const D = {
    ball_red: { n: 'Quả châu đỏ', g: 'tree', mk: ball('#8e1f33', '#d9b45f', '#f1dfae') }, ball_gold: { n: 'Quả châu vàng', g: 'tree', mk: ball('#c9a24d', '#8e1f33', '#fff3d6', { metalness: .9, roughness: .18, clearcoat: .5 }) },
    ball_pine: { n: 'Quả châu xanh', g: 'tree', mk: ball('#1f5a3f', '#d9b45f', '#f1dfae') }, ball_cream: { n: 'Quả châu kem', g: 'tree', mk: ball('#f1e1bd', '#c9a24d', '#a3202f', { metalness: .1, roughness: .3, clearcoat: .8 }) },
    gingerbread: { n: 'Bánh gừng', g: 'tree', mk: ginger }, reindeer: { n: 'Tuần lộc', g: 'tree', mk: deer }, snowman: { n: 'Người tuyết', g: 'tree', mk: snowman },
    candy: { n: 'Kẹo gậy', g: 'tree', mk: candy }, bell: { n: 'Chuông vàng', g: 'tree', mk: bell }, star: { n: 'Ngôi sao nhỏ', g: 'tree', mk: star },
    snowflake: { n: 'Bông tuyết', g: 'tree', mk: flake }, heart: { n: 'Trái tim', g: 'tree', mk: heart }, stocking: { n: 'Tất Giáng sinh', g: 'tree', mk: sock },
    mitten: { n: 'Găng tay len', g: 'tree', mk: mitten }, bow: { n: 'Nơ đỏ', g: 'tree', mk: bow }, santahat: { n: 'Nón ông già Noel', g: 'tree', mk: santa },
    gift_red: { n: 'Hộp quà đỏ', g: 'floor', mk: gift(0x8e1f33, CREAM, 0, '#8e1f33', '#f3e3c0') }, gift_gold: { n: 'Hộp quà vàng', g: 'floor', mk: gift(0xc9a24d, 0x8e1f33, 1, '#c9a24d', '#b3862f') }, gift_pine: { n: 'Hộp quà xanh', g: 'floor', mk: gift(0x1f5a3f, CREAM, 2, '#1f5a3f', '#d9b45f') }
  };
  // Mỗi loại chỉ dựng một mẫu, các món trong cảnh là bản sao dùng chung hình khối và vật liệu (nhẹ bộ nhớ)
  const cache = {}, hh = {};
  const build = k => { const g = D[k].mk(); g.traverse(o => { if (o.isMesh) o.castShadow = !lite || D[k].g === 'floor'; }); return g; };
  const make = (k, fresh, th) => {
    const prev = cur; cur = th ? te : mainEnv();
    try { if (fresh) return build(k); if (!cache[k]) { cache[k] = build(k); hh[k] = new T.Box3().setFromObject(cache[k]).getSize(new T.Vector3()).y; } return cache[k].clone(true); } finally { cur = prev; }
  };
  let tr, ts, tc, te;
  function thumb(k) {
    if (!tr) {
      tr = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); tr.setSize(lite ? 96 : 144, lite ? 96 : 144); tr.toneMapping = T.ACESFilmicToneMapping; te = lite ? null : envOf(tr);
      ts = new T.Scene(); ts.add(new T.HemisphereLight(0xffffff, 0x8a6a5a, .9)); const l = new T.DirectionalLight(0xfff0d8, 1.3); l.position.set(2, 3, 4); ts.add(l); tc = new T.PerspectiveCamera(30, 1, .05, 10);
    }
    const m = make(k, true, true); m.rotation.y = -.5; ts.add(m);
    const bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()), s = bb.getSize(new T.Vector3()); m.position.sub(c); tc.position.set(0, 0, Math.max(s.x, s.y, s.z) * 2.4); tc.lookAt(0, 0, 0); tr.render(ts, tc); const u = tr.domElement.toDataURL(); ts.remove(m); return u;
  }
  const thumbDone = () => { if (tr) { tr.dispose(); tr.forceContextLoss(); tr = te = null; } }; // trả lại WebGL context sau khi dựng ảnh xem trước
  return Object.assign(I, { D, make, h: k => { if (!hh[k]) make(k); return hh[k]; }, thumb, thumbDone });
})();
