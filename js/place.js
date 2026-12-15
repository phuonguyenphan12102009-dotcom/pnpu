// Chế độ chọn chỗ: người gửi chạm vào cây thông (hoặc nền tuyết) để đặt món đồ, có bóng mờ xem trước.
(function () {
  const X = Scene3D.ctx, T = THREE, dom = X.ren.domElement, ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const cones = X.tree.children.filter(o => o.geometry && o.geometry.type === 'ConeGeometry').sort((a, b) => a.position.y - b.position.y);
  const bar = document.getElementById('placeBar'), msg = document.getElementById('placeMsg'), ok = document.getElementById('placeOk'), say = t => msg.textContent = t, rd = (v, n) => Math.round(v * n) / n;
  let st = null, down = null;
  function sample(e) {
    const r = dom.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, X.cam);
    if (st.tree) { const h = ray.intersectObjects(cones, false)[0]; if (!h) return null; const t = cones.indexOf(h.object), [yb, , H] = Decor.TIERS[t]; return [t, rd(Math.atan2(h.point.z, h.point.x), 1000), rd(Math.min(.88, Math.max(.15, (h.point.y - yb) / H)), 1000)]; }
    const p = new T.Vector3(); if (!ray.ray.intersectPlane(plane, p)) return null; const d = Math.hypot(p.x, p.z); return d < 2.3 || d > 4.4 ? null : [rd(p.x, 100), rd(p.z, 100)];
  }
  function show(p) { if (!p) { st.g.visible = false; return; } const a = Decor.at(st.tree, p, Items.h(st.item)); st.g.position.copy(a.pos); st.g.rotation.y = a.rot; st.g.scale.setScalar(st.tree ? Decor.SC : .95); st.g.visible = true; }
  dom.addEventListener('pointermove', e => { if (!st || e.pointerType === 'touch') return; const p = sample(e); show(p && Decor.free(st.tree, p) ? p : st.spot); });
  dom.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  dom.addEventListener('pointerup', e => {
    if (!st || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const p = sample(e);
    if (!p) return say(st.tree ? 'Chạm vào thân cây thông để chọn chỗ treo.' : 'Chạm vào nền tuyết quanh gốc cây, không quá xa và không sát hộp quà khác.');
    if (!Decor.free(st.tree, p)) return say('Chỗ này đã có đồ rồi, bạn chọn chỗ khác nhé.');
    st.spot = p; show(p); ok.disabled = false; say('Đã chọn chỗ. Bấm "Chọn chỗ này" để xác nhận, hoặc chạm chỗ khác.');
  });
  function end(res) {
    if (!st) return; X.scene.remove(st.g); const cb = st.cb; st = null; Scene3D.lock = false; bar.hidden = true; document.body.classList.remove('placing'); Scene3D.focus(false); cb(res);
  }
  document.getElementById('placeCancel').onclick = () => end(null); ok.onclick = () => end(st.spot);
  window.Place = {
    start(item, cb, prev) {
      const tree = Items.D[item].g === 'tree', g = Items.make(item, true); g.traverse(o => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = .65; o.castShadow = false; } }); g.visible = false; X.scene.add(g);
      st = { tree, g, cb, item, spot: prev || null }; Scene3D.lock = true; bar.hidden = false; document.body.classList.add('placing'); ok.disabled = !st.spot; Scene3D.focus(true, 8.5); if (st.spot) show(st.spot);
      say(tree ? 'Chạm vào cây thông để chọn chỗ treo. Kéo để xoay xem các mặt khác.' : 'Chạm vào nền tuyết quanh gốc cây để chọn chỗ đặt hộp quà.');
    }
  };
})();
