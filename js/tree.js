// Cây thông thật hơn: tán là hàng trăm cành kim thông (InstancedMesh, 1 lần vẽ) phủ tuyết, bên trong là lõi tối. Dùng chung cho rừng nền.
window.Fir = (function () {
  const T = THREE; let tex, geo, mat;
  function needle() { // vẽ một cành thông: thân cành, kim tỏa chéo, vài mảng tuyết
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    x.lineCap = 'round'; x.translate(0, 64); x.strokeStyle = '#3b2a1c'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(250, 0); x.stroke();
    for (let i = 0; i < 280; i++) {
      const u = r() * 240, side = r() < .5 ? -1 : 1, len = 16 + r() * 36 * (1 - u / 320), ang = .5 + r() * .5;
      x.strokeStyle = `rgb(${16 + r() * 16},${52 + r() * 52},${34 + r() * 22})`; x.lineWidth = 1.6 + r() * 1.2; x.beginPath(); x.moveTo(u, 0); x.lineTo(u + Math.cos(ang) * len, side * Math.sin(ang) * len); x.stroke();
    }
    for (let i = 0; i < 22; i++) { x.fillStyle = `rgba(245,250,255,${.5 + r() * .4})`; x.beginPath(); x.ellipse(20 + r() * 220, (r() - .5) * 44, 5 + r() * 12, 2 + r() * 4, 0, 0, 6.3); x.fill(); }
    tex = new T.CanvasTexture(c); tex.anisotropy = 4; return tex;
  }
  function parts() {
    if (!geo) {
      geo = new T.PlaneGeometry(1, 1, 4, 1); geo.rotateX(-Math.PI / 2); geo.translate(.5, 0, 0); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i); p.setY(i, p.getY(i) - .14 * u * u); } geo.computeVertexNormals();
      mat = new T.MeshStandardMaterial({ map: needle(), alphaTest: .4, side: T.DoubleSide, roughness: .9, metalness: 0 });
    }
    return [geo, mat];
  }
  // list: [{x,z,s}], tiers: [[đáy, bán kính, cao]], levels: số vòng cành mỗi tầng, dens: độ dày
  function make(list, tiers, levels, seed, dens = 1) {
    const [g, m] = parts(), mats = [], d = new T.Object3D(); d.rotation.order = 'YZX'; let sd = seed || 3; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    list.forEach(({ x, z, s }) => tiers.forEach(([yb, R, H]) => {
      for (let l = 0; l < levels; l++) {
        const f = .05 + .9 * (l + r() * .7) / levels, ty = (yb + f * H) * s, rad = (R * (1 - f) + .03) * s, n = Math.max(6, Math.round((7 + 24 * rad / (1.7 * s)) * dens)), phi = .22 + r() * .25;
        for (let k = 0; k < n; k++) {
          const L = rad / Math.cos(phi) * (1.08 + r() * .12), a = (k + r() * .8) / n * 6.283 + l * 1.3;
          d.position.set(x, ty + L * Math.sin(phi), z); d.rotation.set(0, a, -phi); d.scale.set(L, 1, Math.max(.3 * s, rad * 6.283 / n * 1.8)); d.updateMatrix(); mats.push(d.matrix.clone());
        }
      }
    }));
    const im = new T.InstancedMesh(g, m, mats.length), c = new T.Color(); mats.forEach((mx, i) => { im.setMatrixAt(i, mx); im.setColorAt(i, c.setScalar(.7 + r() * .4)); }); im.frustumCulled = false; return im;
  }
  function core(list, tiers) {
    const im = new T.InstancedMesh(new T.ConeGeometry(1, 1, 14), new T.MeshStandardMaterial({ color: 0x0f2619, roughness: 1 }), list.length * tiers.length), d = new T.Object3D(); let i = 0;
    list.forEach(({ x, z, s }) => tiers.forEach(([yb, R, H]) => { d.position.set(x, (yb + H / 2) * s, z); d.scale.set(R * s * .9, H * s, R * s * .9); d.updateMatrix(); im.setMatrixAt(i++, d.matrix); }));
    im.frustumCulled = false; return im;
  }
  return { make, core };
})();
(function () {
  const X = Scene3D.ctx, tree = X.tree;
  tree.children.filter(o => o.geometry && o.geometry.type === 'TorusGeometry').forEach(o => tree.remove(o)); // bỏ vòng tuyết giả
  tree.children.filter(o => o.geometry && o.geometry.type === 'ConeGeometry').forEach(c => { c.material.color.set(0x10281a); c.material.emissive.set(0x10281a); c.scale.set(.9, 1, .9); }); // lõi tối, cũng là mặt để chạm chọn chỗ
  X.scene.add(Fir.make([{ x: 0, z: 0, s: 1 }], [[.1, 1.7, 2], [1.2, 1.4, 1.8], [2.2, 1.05, 1.6]], 8, 11));
})();
