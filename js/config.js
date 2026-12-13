// Cấu hình. Để apiKey rỗng => chạy chế độ thử (localStorage), không cần Firebase.
window.CONFIG = {
  firebase: { apiKey: "AIzaSyAH-iD5iCAyg4KHX65vWZ2yORqai8XguuM", 
              authDomain: "xmas-1210.firebaseapp.com", 
              projectId: "xmas-1210", appId: "1:21077415844:web:0be6d63a6720da1dab1331" },
  ownerEmail: "puyen8698@gmail.com",   // phải trùng email trong firestore.rules
  demoPasscode: "Uyen1210",          // CHỈ dùng ở chế độ thử, hãy đổi
  maxWords: 120, maxChars: 600
};
// Tùy chọn: đặt file nhạc không lời của bạn vào assets/ rồi điền đường dẫn, ví dụ "assets/nhac.mp3".
// Để rỗng thì dùng bản "Đêm Thánh Vô Cùng" (Silent Night) không lời, tự tổng hợp.
window.CONFIG.musicFile = "assets/music.mp3"; // thay file này bằng nhạc của bạn; thiếu file thì dùng bản tự tổng hợp
