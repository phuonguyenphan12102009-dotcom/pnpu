(function () {
  const $ = s => document.querySelector(s), C = CONFIG, itemLabel = i => (Items.D[i.item] && Items.D[i.item].n) || ({ red: 'Quà đỏ', gold: 'Quà vàng', pine: 'Thiệp thông' })[i.card] || '';
  const open = id => $('#' + id).classList.add('on'), close = id => { $('#' + id).classList.remove('on'); if (id === 'wishModal') Scene3D.focus(false); };
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { const m = b.closest('.modal'); m.classList.remove('on'); if (m.id === 'wishModal') Scene3D.focus(false); });
  $('#mode').textContent = Store.mode === 'local' ? 'Chế độ thử: lời chúc lưu trong trình duyệt này' : '';

  // Form lời chúc + bộ đếm
  let card = 'red'; const msg = $('#msg'), cnt = $('#cnt'), warn = $('#warn'), send = $('#send'), anon = $('#anon');
  const words = t => t.trim() ? t.trim().split(/\s+/).length : 0;
  function count() {
    let v = msg.value, w = words(v), note = '';
    if (w > C.maxWords) { v = v.trim().split(/\s+/).slice(0, C.maxWords).join(' '); msg.value = v; w = C.maxWords; note = 'Đã đạt giới hạn ' + C.maxWords + ' từ.'; }
    else if (v.length >= C.maxChars) note = 'Đã đạt giới hạn ' + C.maxChars + ' ký tự.';
    warn.textContent = note; cnt.textContent = `${w}/${C.maxWords} từ · ${v.length}/${C.maxChars} ký tự`; cnt.classList.toggle('full', !!note);
    send.disabled = !v.trim() || (!anon.checked && !$('#name').value.trim());
  }
  msg.addEventListener('input', count); $('#name').addEventListener('input', count);
  let item = 'gift_red', built = false, spot = null;
  function pick(k) { const ch = k !== item; item = k; if (ch) spot = null; refreshSpot(); document.querySelectorAll('.tile').forEach(t => t.setAttribute('aria-checked', t.dataset.item === k)); }
  function build() {
    if (built) return; built = true;
    [['tree', '#gTree'], ['floor', '#gFloor']].forEach(([g, sel]) => Object.keys(Items.D).filter(k => Items.D[k].g === g).forEach(k => {
      const b = document.createElement('button'), im = new Image(), sp = document.createElement('span'); b.type = 'button'; b.className = 'tile'; b.dataset.item = k; b.setAttribute('role', 'radio');
      try { im.src = Items.thumb(k); } catch (e) { } im.alt = ''; sp.textContent = Items.D[k].n; b.append(im, sp); b.onclick = () => pick(k); $(sel).append(b);
    }));
    Items.thumbDone();
  }
  // Chống gửi rác phía trình duyệt: ô bẫy ẩn (bot hay điền), điền quá nhanh, tối đa 1 lần/45 giây và 10 lần/ngày trên mỗi thiết bị
  let openedAt = 0; const SENT = 'xmas_sent', recent = () => JSON.parse(localStorage.getItem(SENT) || '[]').filter(t => Date.now() - t < 864e5);
  function spamGuard() {
    if ($('#hp').value || Date.now() - openedAt < 4000) return 'bot';
    const L = recent(); if (L.length >= 10) return 'Hôm nay bạn đã gửi khá nhiều rồi, mai bạn quay lại gửi tiếp nhé.';
    const w = 45000 - (Date.now() - (L[L.length - 1] || 0)); return L.length && w > 0 ? 'Bạn vừa gửi xong, đợi khoảng ' + Math.ceil(w / 1000) + ' giây rồi gửi tiếp nhé.' : '';
  }
  function markSent() { localStorage.setItem(SENT, JSON.stringify(recent().concat(Date.now()))); }
  // Chọn chỗ đặt món đồ: ẩn form, vào chế độ chạm vào cây rồi quay lại form
  function refreshSpot() { $('#pickSpot').textContent = Items.D[item].g === 'tree' ? 'Chọn chỗ treo trên cây' : 'Chọn chỗ đặt dưới đất'; $('#spotNote').textContent = spot ? 'Đã chọn chỗ. Bạn có thể chọn lại.' : 'Không chọn thì mình tự tìm chỗ giúp bạn.'; }
  $('#pickSpot').onclick = () => { $('#wishModal').classList.remove('on'); Place.start(item, p => { if (p) spot = p; refreshSpot(); open('wishModal'); Scene3D.focus(true); }, spot); };
  // Gửi ẩn danh: bỏ qua ô tên, không hiện tên trên món đồ
  function syncAnon() { const a = anon.checked; $('#nameRow').hidden = a; $('#showRow').hidden = a; $('#name').required = !a; count(); }
  anon.onchange = syncAnon;
  // Đính kèm ảnh: nén thành JPEG nhỏ ngay trong trình duyệt (tối đa 3 ảnh), chỉ chủ nhân xem được
  const imgs = [];
  async function shrink(file) {
    let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { bmp = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); }); }
    let sc = Math.min(1, 900 / Math.max(bmp.width, bmp.height)), q = .78, out;
    for (let k = 0; k < 8; k++) {
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
      out = c.toDataURL('image/jpeg', q); if (out.length < 230000) break; q = Math.max(.5, q - .08); sc *= .85;
    }
    return out;
  }
  function renderThumbs() {
    const box = $('#thumbs'); box.innerHTML = '';
    imgs.forEach((u, i) => { const d = document.createElement('div'), im = new Image(), x = document.createElement('button'); d.className = 'thumb'; im.src = u; im.alt = 'Ảnh đính kèm ' + (i + 1); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Bỏ ảnh ' + (i + 1)); x.onclick = () => { imgs.splice(i, 1); renderThumbs(); }; d.append(im, x); box.append(d); });
    $('#pickImg').disabled = imgs.length >= 3; $('#imgNote').textContent = imgs.length + '/3 ảnh · chỉ chủ nhân xem được';
  }
  $('#pickImg').onclick = () => $('#file').click();
  $('#file').onchange = async e => {
    const fs = [...e.target.files].slice(0, 3 - imgs.length); e.target.value = ''; warn.textContent = '';
    for (const f of fs) { try { imgs.push(await shrink(f)); } catch (err) { warn.textContent = 'Không đọc được ảnh "' + f.name + '". Bạn thử ảnh JPG hoặc PNG nhé.'; } }
    renderThumbs();
  };
  Scene3D.onGift = c => { openedAt = Date.now(); build(); pick({ red: 'gift_red', gold: 'gift_gold', pine: 'gift_pine' }[c] || item); open('wishModal'); Scene3D.focus(true); $('#name').focus({ preventScroll: true }); };
  $('#wishForm').onsubmit = async e => {
    e.preventDefault(); send.disabled = true;
    try {
      const who = anon.checked ? '' : $('#name').value.trim().normalize('NFC').slice(0, 40);
      const g = spamGuard(); if (g && g !== 'bot') { warn.textContent = g; send.disabled = false; return; }
      if (g !== 'bot') { Decor.delay = 3.4; setTimeout(() => Decor.delay = 0, 6000);
      await Store.send({ name: who || 'Ẩn danh', message: msg.value.trim().normalize('NFC').slice(0, C.maxChars), item, showName: !anon.checked && $('#showName').checked, images: imgs.slice(), pos: spot }); markSent(); } // 'bot': giả vờ thành công, không lưu gì

      $('#thanks').textContent = Thanks.pick(who); e.target.reset(); imgs.length = 0; renderThumbs(); syncAnon(); spot = null; refreshSpot(); close('wishModal'); open('doneModal'); Scene3D.pulse(); setTimeout(() => close('doneModal'), 3200);
    } catch (err) { warn.textContent = 'Chưa gửi được: ' + err.message + '. Bạn thử lại nhé.'; send.disabled = false; }
  };

  // Luồng chủ nhân: bấm 5 lần vào ngôi sao (hoặc thêm #owner vào URL)
  // ===== Bàn thư: mỗi lời chúc là một phong bì, bóc dấu sáp và đọc từng bức một =====
  const READ_KEY = 'xmas_read', REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const readIds = () => { try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]')); } catch (e) { return new Set(); } };
  const markRead = id => { const s = readIds(); if (s.has(id)) return; s.add(id); try { localStorage.setItem(READ_KEY, JSON.stringify([...s])); } catch (e) { } };
  const fmtDay = t => t ? new Date(t).toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const fmtShort = t => t ? new Date(t).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }) : '';
  const envHTML = '<div class="envl"><div class="e-back"></div><div class="e-paper"></div><div class="e-front"><i></i></div><div class="e-flap"></div><span class="e-seal"></span></div>';
  const rd = $('#reader'), stage = $('#rdStage'), letter = $('#rdLetter'), mailBox = $('#mailBox');
  let mail = [], cur = -1, timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms)), stopTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const deskShell = () => { stopTimers(); mailBox.classList.remove('reading'); rd.hidden = true; $('#desk').hidden = false; };

  function renderDesk() {
    const box = $('#items'), seen = readIds(), fresh = mail.filter(i => !seen.has(i.id)).length; box.className = 'desk'; box.innerHTML = '';
    $('#deskInfo').textContent = !mail.length ? 'Chưa có lời chúc nào. Khi có người gửi, lời chúc sẽ hiện ở đây.' : fresh ? `${mail.length} lá thư, còn ${fresh} lá chưa mở. Chạm vào một phong bì để bóc dấu sáp.` : `${mail.length} lá thư, bạn đã mở hết rồi. Chạm vào phong bì để đọc lại.`;
    mail.forEach((i, n) => {
      const b = document.createElement('button'), w = document.createElement('div'), nm = document.createElement('span'), dt = document.createElement('span'), isNew = !seen.has(i.id);
      b.type = 'button'; b.className = 'mailbtn' + (isNew ? '' : ' opened'); b.setAttribute('aria-label', (isNew ? 'Mở thư của ' : 'Đọc lại thư của ') + i.name);
      w.className = 'envw'; w.innerHTML = envHTML; nm.className = 'mn'; nm.textContent = i.name; dt.className = 'md'; dt.textContent = [fmtShort(i.createdAt), isNew ? 'chưa mở' : ''].filter(Boolean).join(' · ');
      b.append(w, nm, dt); b.onclick = () => { mailBox.classList.add('reading'); $('#desk').hidden = true; rd.hidden = false; show(n); }; box.append(b);
    });
    $('#export').hidden = !mail.length;
  }
  function toDesk() { deskShell(); renderDesk(); }

  // Dựng trang thư: giấy kẻ dòng, chữ ký, tem ghi món đồ kèm, ảnh như ảnh lấy liền
  function fill(i) {
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const anon = i.name === 'Ẩn danh', it = itemLabel(i); letter.innerHTML = '';
    if (it) letter.append(mk('span', 'stamp', 'Kèm: ' + it));
    letter.append(mk('p', 'from', anon ? 'Một người bạn ẩn danh' : 'Từ ' + i.name), mk('time', '', fmtDay(i.createdAt) || '\u00a0'), mk('p', 'body', i.message), mk('p', 'sign', anon ? '— ẩn danh' : '— ' + i.name));
    if ((i.images || []).length) {
      const pics = mk('div', 'rd-pics');
      i.images.forEach(u => { const im = new Image(); im.src = u; im.alt = 'Ảnh đính kèm'; im.onclick = () => im.classList.toggle('big'); pics.append(im); }); letter.append(pics);
    }
  }
  function read() { stopTimers(); rd.className = ''; void rd.offsetWidth; rd.className = 'st-read'; stage.scrollTop = 0; letter.focus({ preventScroll: true }); }
  function show(idx) {
    stopTimers(); cur = idx; const i = mail[idx], isNew = !readIds().has(i.id);
    fill(i); markRead(i.id);
    $('#rdPos').textContent = `${idx + 1} / ${mail.length}`; $('#rdPrev').disabled = idx <= 0; $('#rdNext').disabled = idx >= mail.length - 1;
    const env = $('#rdEnv'); env.innerHTML = envHTML; stage.scrollTop = 0; rd.className = ''; void rd.offsetWidth;
    if (!isNew || REDUCE) return read();   // thư đã đọc: mở thẳng. Thư mới: có đủ nghi lễ bóc dấu, mở nắp, rút thư
    rd.className = 'st-env';
    later(() => rd.classList.add('st-seal'), 650); later(() => rd.classList.add('st-flap'), 1100);
    later(() => rd.classList.add('st-paper'), 1800); later(() => rd.classList.add('st-out'), 2800); later(read, 3150);
  }
  stage.onclick = () => { if (rd.classList.contains('st-env')) read(); };   // chạm để bỏ qua hiệu ứng
  $('#rdPrev').onclick = () => cur > 0 && show(cur - 1);
  $('#rdNext').onclick = () => cur < mail.length - 1 && show(cur + 1);
  $('#rdBack').onclick = toDesk;
  $('#rdDel').onclick = async () => {
    const i = mail[cur]; if (!i || !confirm('Xóa lá thư này?')) return;
    try { await Store.remove(i.id); } catch (e) { alert('Chưa xóa được: ' + e.message); return; }
    mail.splice(cur, 1); mail.length ? show(Math.min(cur, mail.length - 1)) : toDesk();
  };
  addEventListener('keydown', e => {
    if (!$('#listModal').classList.contains('on')) return;
    if (rd.hidden) { if (e.key === 'Escape') close('listModal'); return; }
    if (e.key === 'ArrowLeft' && cur > 0) show(cur - 1); else if (e.key === 'ArrowRight' && cur < mail.length - 1) show(cur + 1); else if (e.key === 'Escape') toDesk();
  });
  { let tx = 0, ty = 0;   // vuốt ngang trên điện thoại để sang thư khác
    stage.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (rd.classList.contains('st-read') && Math.abs(dx) > 70 && Math.abs(dy) < 50) { if (dx < 0 && cur < mail.length - 1) show(cur + 1); else if (dx > 0 && cur > 0) show(cur - 1); } }, { passive: true });
  }

  function showSealed() {
    const d = Season.openAt - Date.now(), box = $('#items'), w = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'); deskShell(); mail = [];
    box.className = 'sealed'; box.innerHTML = ''; w.className = 'envw'; w.innerHTML = envHTML; h.textContent = 'Hòm thư đang được niêm phong';
    p.textContent = `Hòm thư sẽ mở vào ${Season.openAt.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })} (còn ${Math.floor(d / 864e5)} ngày ${Math.floor(d % 864e5 / 36e5)} giờ). Hiện có ${Decor.count()} lời chúc đang chờ bạn.`;
    box.append(w, h, p); $('#deskInfo').textContent = ''; $('#export').hidden = true; close('loginModal'); open('listModal');
  }
  async function showList() {
    try { const items = await Store.list(); last = items; mail = items; toDesk(); close('loginModal'); open('listModal'); }
    catch (err) { if (err.sealed) return showSealed(); $('#lerr').textContent = err.message; open('loginModal'); }
  }
  Scene3D.onStar = async () => (await Store.isOwner()) ? showList() : open('loginModal');
  if (location.hash === '#owner') open('loginModal');
  $('#loginForm').onsubmit = async e => {
    e.preventDefault(); $('#lerr').textContent = '';
    try { await Store.login($('#em').value.trim(), $('#pw').value); $('#pw').value = ''; showList(); }
    catch (err) { $('#lerr').textContent = err.message; }
  };
  $('#logout').onclick = async () => { await Store.logout(); close('listModal'); mail = []; deskShell(); $('#items').innerHTML = ''; };

  // Nhạc không lời: "Đêm Thánh Vô Cùng" (Stille Nacht, F. X. Gruber, 1818, thuộc phạm vi công cộng), tự tổng hợp bằng Web Audio
  const btn = $('#music'), lab = btn.querySelector('span');
  let ac, out, wet, on = false, started = false, timer, audio, bar = 0, nextT = 0, last = [];
  const P = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71 }, hz = m => 440 * Math.pow(2, (m - 69) / 12), nt = s => P[s[0]] + (s[1] - 4) * 12, E8 = .46;
  const L = [['G4',3,'A4',1,'G4',2],['E4',6],['G4',3,'A4',1,'G4',2],['E4',6],['D5',4,'D5',2],['B4',6],['C5',4,'C5',2],['G4',6],['A4',4,'A4',2],['C5',3,'B4',1,'A4',2],['G4',3,'A4',1,'G4',2],['E4',6],['A4',4,'A4',2],['C5',3,'B4',1,'A4',2],['G4',3,'A4',1,'G4',2],['E4',6],['D5',4,'D5',2],['F5',3,'D5',1,'B4',2],['C5',6],['E5',6],['C5',3,'G4',1,'E4',2],['G4',3,'F4',1,'D4',2],['C4',6],['C4',6]];
  const CH = [48,48,48,48,43,43,48,48,41,41,48,48,41,41,48,48,43,43,48,48,48,43,48,48];
  function tone(m, t, d, v) {
    const f = hz(m), g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(f * 5, 4500);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    [[1, 1], [2, .28], [3, .1]].forEach(([k, a]) => { const o = ac.createOscillator(), pg = ac.createGain(); o.frequency.value = f * k; pg.gain.value = a; o.connect(pg); pg.connect(g); o.start(t); o.stop(t + d + .05); });
    g.connect(lp); lp.connect(out); lp.connect(wet);
  }
  function pad(root, t, d) {
    [0, 4, 7].forEach(k => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(root + k + 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.012, t + .9); g.gain.linearRampToValueAtTime(0, t + d + .9); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + d + 1); });
  }
  function schedule() {
    while (nextT < ac.currentTime + 4) {
      const b = L[bar], root = CH[bar]; let t = nextT;
      pad(root, t, 6 * E8); tone(root - 12, t, 5 * E8, .12);
      [0, 1, 2, 1, 2, 1].forEach((k, i) => tone(root + 12 + [0, 4, 7][k], t + i * E8, 2 * E8, .035));
      for (let i = 0; i < b.length; i += 2) { tone(nt(b[i]), t, b[i + 1] * E8 * 1.2, .17); t += b[i + 1] * E8; }
      nextT += 6 * E8; if (++bar >= L.length) { bar = 0; nextT += 3; }
    }
    timer = setTimeout(schedule, 1000);
  }
  function startSynth() {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    if (!out) {
      const master = ac.createGain(), comp = ac.createDynamicsCompressor(); master.gain.value = .9; master.connect(comp); comp.connect(ac.destination);
      out = ac.createGain(); out.gain.value = .75; out.connect(master);
      const cv = ac.createConvolver(), len = ac.sampleRate * 3, buf = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); }
      cv.buffer = buf; wet = ac.createGain(); wet.gain.value = .5; wet.connect(cv); cv.connect(master);
    }
    if (!started) { started = true; nextT = ac.currentTime + .3; }
    schedule();
  }
  function setMusic(v) {
    on = v; btn.setAttribute('aria-pressed', v); lab.textContent = v ? 'Đang phát nhạc' : 'Nhạc nền';
    if (C.musicFile) { audio = audio || Object.assign(new Audio(C.musicFile), { loop: true, volume: .5 }); if (v) audio.play().catch(() => { C.musicFile = ''; startSynth(); }); else audio.pause(); return; }
    if (v) startSynth(); else { clearTimeout(timer); ac && ac.suspend(); }
  }
  btn.onclick = () => setMusic(!on);

  // Màn vào, thẻ nhãn, đếm ngược, xuất dữ liệu
  $('#enter').onclick = () => { document.body.classList.add('ready'); Scene3D.intro && Scene3D.intro(); Decor.go(); if (!on) setMusic(true); };
  document.querySelectorAll('button.tag').forEach(b => b.onclick = () => Scene3D.onGift(b.dataset.card || 'red'));
  { const n = new Date(), x = new Date(n.getFullYear(), 11, 25); if (n > new Date(n.getFullYear(), 11, 26)) x.setFullYear(x.getFullYear() + 1);
    const dd = Math.ceil((x - n) / 864e5); $('#cd').textContent = (n.getMonth() === 11 && n.getDate() === 24) ? 'đêm Giáng sinh' : dd > 0 ? `còn ${dd} ngày` : 'Giáng sinh an lành'; }
  $('#export').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(last, null, 2)], { type: 'application/json' })); a.download = 'loi-chuc.json'; a.click(); };
  // Món đồ của bạn bè: tải, hiển thị và chú thích khi rê chuột / chạm
  const tip = $('#tip'); let tipT;
  const showTip = (o, e) => { tip.textContent = o.userData.label; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; tip.classList.add('on'); };
  Scene3D.onHover = (o, e) => (o && o.userData.type === 'deco') ? showTip(o, e) : tip.classList.remove('on');
  Scene3D.onDeco = (o, e) => { showTip(o, e); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), 2200); };
  Store.decos(Decor.sync);
  // Cài như ứng dụng (PWA) và chạy offline khi mở qua http(s)
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
})();
