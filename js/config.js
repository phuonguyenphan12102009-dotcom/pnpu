// Cấu hình. Để apiKey rỗng => chạy chế độ thử (localStorage), không cần Firebase.
window.CONFIG = {
  firebase: { apiKey: "AIzaSyAH-iD5iCAyg4KHX65vWZ2yORqai8XguuM", 
    authDomain: "xmas-1210.firebaseapp.com", 
    projectId: "xmas-1210", 
    appId: "xmas-1210.firebasestorage.app" },
  ownerEmail: "puyen8698@gmail.com",   // phải trùng email trong firestore.rules
  demoPasscode: "Uyen1210",          // CHỈ dùng ở chế độ thử, hãy đổi
  maxWords: 120, maxChars: 600,
  // Hẹn ngày mở hòm thư: trước thời điểm này chủ nhân chỉ thấy hòm thư bị niêm phong. Để "" để mở luôn (dùng khi thử).
  // Khi dùng Firebase thật, firestore.rules cũng chặn đọc tới đúng giờ này (hàm opened()), hãy sửa cả hai nơi cho khớp.
  openDate: "2026-12-24T00:00:00+07:00",
  // Chống gửi rác: dán khóa reCAPTCHA v3 (App Check) vào đây sau khi đăng ký trên Firebase console. Để "" nếu chưa dùng.
  appCheckKey: ""
};
// Tùy chọn: đặt file nhạc không lời của bạn vào assets/ rồi điền đường dẫn; thiếu file thì dùng bản tự tổng hợp.
window.CONFIG.musicFile = "assets/music.mp3";
// Mùa lễ: eve = đêm 24-25/12 (tự bật hiệu ứng pháo hoa, đèn trời). Thêm ?eve vào URL để xem thử bất kỳ ngày nào.
window.Season = (function () {
  const at = CONFIG.openDate ? new Date(CONFIG.openDate) : null, d = new Date();
  return { openAt: at, sealed() { return !!this.openAt && Date.now() < this.openAt.getTime(); }, eve: /[?&]eve\b/.test(location.search) || (d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25)) };
})();
