(function () {
  const C = CONFIG, fb = !!(C.firebase.apiKey && window.firebase);
  let db, auth;
  if (fb) {
    firebase.initializeApp(C.firebase);
    if (C.appCheckKey && firebase.appCheck) { // App Check: chỉ trang web thật của bạn mới gọi được Firestore
      if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
      firebase.appCheck().activate(C.appCheckKey, true);
    }
    db = firebase.firestore(); auth = firebase.auth();
  }
  const LS = 'xmas_wishes_v1', LD = 'xmas_decos_v1', SS = 'xmas_owner', rd = k => JSON.parse(localStorage.getItem(k) || '[]'), wr = (k, v) => localStorage.setItem(k, JSON.stringify(v)), subs = [];
  const sealed = () => { const e = new Error('Hòm thư chưa đến ngày mở'); e.sealed = true; return e; };
  window.Store = {
    mode: fb ? 'firebase' : 'local',
    // Mỗi lời chúc gồm 2 phần: lời nhắn riêng tư (wishes) và món đồ công khai không có chữ (decorations)
    async send(w) {
      const from = w.showName ? w.name.slice(0, 24) : '';
      if (fb) {
        // Mỗi thiết bị có một tài khoản ẩn danh; limits/{uid} ghi giờ gửi gần nhất và số lần gửi để Rules chặn gửi dồn dập
        if (!auth.currentUser) await auth.signInAnonymously();
        const lref = db.collection('limits').doc(auth.currentUser.uid), snap = await lref.get(), last = snap.exists ? snap.data() : null;
        if (last && last.t && last.t.toMillis && Date.now() - last.t.toMillis() < 46000) throw new Error('Bạn vừa gửi xong, đợi khoảng một phút rồi gửi tiếp nhé');
        if (last && last.n >= 30) throw new Error('Bạn đã gửi đủ số lời chúc cho phép');
        const id = db.collection('wishes').doc().id, ts = firebase.firestore.FieldValue.serverTimestamp(), b = db.batch();
        b.set(lref, { t: ts, n: (last ? last.n : 0) + 1 });
        b.set(db.collection('wishes').doc(id), Object.assign({ name: w.name, message: w.message, item: w.item, createdAt: ts }, w.images && w.images.length ? { images: w.images } : {}));
        b.set(db.collection('decorations').doc(id), Object.assign({ item: w.item, from, createdAt: ts }, w.pos ? { p: w.pos } : {}));
        return b.commit();
      }
      const id = String(Date.now()), now = Date.now();
      wr(LS, rd(LS).concat({ id, name: w.name, message: w.message, item: w.item, images: w.images || [], createdAt: now })); wr(LD, rd(LD).concat({ id, item: w.item, from, p: w.pos || undefined, createdAt: now }));
      subs.forEach(f => f(rd(LD).reverse()));
    },
    decos(cb) {
      if (fb) return db.collection('decorations').orderBy('createdAt', 'desc').limit(80).onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), () => { });
      subs.push(cb); cb(rd(LD).reverse());
    },
    async isOwner() { return fb ? !!auth.currentUser && auth.currentUser.email === C.ownerEmail : !!sessionStorage.getItem(SS); },
    async login(email, pw) {
      if (fb) { const r = await auth.signInWithEmailAndPassword(email, pw); if (r.user.email !== C.ownerEmail) { await auth.signOut(); throw new Error('Tài khoản này không phải chủ nhân'); } return; }
      if (pw !== C.demoPasscode) throw new Error('Sai mật mã'); sessionStorage.setItem(SS, '1');
    },
    async logout() { fb ? await auth.signOut() : sessionStorage.removeItem(SS); },
    async list() {
      if (!fb && !sessionStorage.getItem(SS)) throw new Error('Chưa đăng nhập');
      if (Season.sealed()) throw sealed();
      if (fb) {
        try { const s = await db.collection('wishes').orderBy('createdAt', 'desc').get(); return s.docs.map(d => { const x = d.data(); return { id: d.id, ...x, createdAt: x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : 0 }; }); }
        catch (e) { if (e.code === 'permission-denied' && Season.openAt) throw sealed(); throw e; }
      }
      return rd(LS).reverse();
    },
    async remove(id) {
      if (fb) { const b = db.batch(); b.delete(db.collection('wishes').doc(id)); b.delete(db.collection('decorations').doc(id)); return b.commit(); }
      wr(LS, rd(LS).filter(x => x.id !== id)); wr(LD, rd(LD).filter(x => x.id !== id)); subs.forEach(f => f(rd(LD).reverse()));
    }
  };
})();
