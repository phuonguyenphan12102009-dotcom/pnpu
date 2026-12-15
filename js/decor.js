// Món đồ bạn bè đã gửi: treo lên cây hoặc đặt dưới gốc. Vị trí do người gửi chọn (trường p), nếu không có thì tính từ id.
// p của món treo = [tầng 0-2, góc, độ cao 0-1 trong tầng]; p của hộp quà = [x, z].
// Món treo được móc ra ngoài đầu cành (có cành nhỏ nối), đủ xa để không bị tán cây che.
(function () {
  const X = Scene3D.ctx, T = THREE, objs = new Map(); let cur = 0, first = true;
  const TIERS = [[.1, 1.7, 2], [1.2, 1.4, 1.8], [2.2, 1.05, 1.6]], AVOID = [[2.2, 2], [-2.4, 2.4], [4, -1.5], [-2.4, -3.2], [-4.8, -2.4]], SC = 1.5, FRONT = .96; // FRONT: hướng nhìn của camera lúc đầu
  const D = window.Decor = { delay: 0, TIERS, SC };
  const TWIG = new T.CylinderGeometry(.008, .012, 1, 5), TWM = new T.MeshStandardMaterial({ color: 0x1f2a1c, roughness: 1 });
  const hash = s => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return h >>> 0; };
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const okP = (tree, p) => Array.isArray(p) && p.length === (tree ? 3 : 2) && p.every(v => typeof v === 'number' && isFinite(v)) && (!tree || p[0] === 0 || p[0] === 1 || p[0] === 2);
  D.at = (tree, p, h) => {
    if (!tree) return { pos: new T.Vector3(p[0], 0, p[1]), rot: 0 };
    const [yb, R, H] = TIERS[p[0]], f = Math.min(.9, Math.max(.1, p[2])), r = R * (1 - f), a = p[1], out = (h || .4) * SC * (R / H) + .24;
    return { pos: new T.Vector3(Math.cos(a) * (r + out), yb + f * H, Math.sin(a) * (r + out)), rot: Math.PI / 2 - a, out: out + r * .2 };
  };
  D.free = (tree, p) => {
    const q = D.at(tree, p).pos; if (!tree && AVOID.some(a => Math.hypot(a[0] - q.x, a[1] - q.z) < .9)) return false;
    for (const o of objs.values()) if (o.userData.tree === tree && o.position.distanceTo(q) < (tree ? .55 : .8)) return false; return true;
  };
  const rand = (tree, r) => { // chưa chọn chỗ: tự chọn, ưu tiên mặt hướng về camera để dễ thấy
    if (tree) { const w = r(); return [w < .45 ? 0 : w < .8 ? 1 : 2, FRONT + (r() - .5) * 3.4, .2 + r() * .65]; }
    let x = 0, z = 0; for (let k = 0; k < 12; k++) { const a = FRONT + (r() - .5) * 4.2, d = 2.3 + r() * 1.4; x = Math.cos(a) * d; z = Math.sin(a) * d; if (AVOID.every(p => Math.hypot(p[0] - x, p[1] - z) > 1)) break; } return [x, z];
  };
  D.go = () => { D.went = true; objs.forEach(o => { const u = o.userData; if (u.t0 === Infinity) u.t0 = cur + 2.4 + u.idx * .07; }); }; // món đồ có sẵn bắt đầu rơi vào cây sau màn bay vào
  D.count = () => objs.size;
  D.sync = list => {
    const ids = new Set(list.map(d => d.id));
    objs.forEach((o, id) => { if (!ids.has(id)) { X.scene.remove(o); X.hit.splice(X.hit.indexOf(o), 1); objs.delete(id); } });
    list.slice().reverse().forEach((d, i) => {
      if (objs.has(d.id) || !Items.D[d.item]) return;
      const o = Items.make(d.item), r = rng(hash(d.id)), tree = Items.D[d.item].g === 'tree', u = o.userData, p = okP(tree, d.p) ? d.p : rand(tree, r), a = D.at(tree, p, Items.h(d.item));
      o.position.copy(a.pos); o.rotation.y = tree ? a.rot : r() * 6.283; u.s = tree ? SC : .75 + r() * .4;
      if (tree) { const tw = new T.Mesh(TWIG, TWM); tw.rotation.x = Math.PI / 2; tw.scale.y = a.out / SC; tw.position.z = -a.out / SC / 2; o.add(tw); }
      const hb = new T.Mesh(new T.SphereGeometry(tree ? .22 : .5, 8, 6), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); hb.position.y = tree ? -.2 : .3; o.add(hb);
      Object.assign(u, { type: 'deco', tree, label: d.from ? 'Từ ' + d.from : 'Từ một người bạn', ph: r() * 6.28, t0: first && !D.went ? Infinity : cur + (first ? .9 + i * .07 : D.delay), idx: i });
      o.scale.setScalar(.001); X.hit.push(o); X.scene.add(o); objs.set(d.id, o);
    });
    if (list.length) first = false;
  };
  X.tick.push(t => {
    cur = t;
    objs.forEach(o => { const u = o.userData, k = Math.min(Math.max((t - u.t0) / .7, 0), 1), e = 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2);
      o.scale.setScalar(Math.max(u.s * e, .001)); if (u.tree) o.rotation.z = Math.sin(t * 1.4 + u.ph) * .05 * k; else o.position.y = (1 - k) * (1 - k) * 2.2; });
  });
})();
