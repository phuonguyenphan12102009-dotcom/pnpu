// ============================================================
//  LỜI CẢM ƠN NGẪU NHIÊN SAU KHI GỬI LỜI CHÚC
//  Bạn chỉ cần thêm dòng mới vào hai danh sách bên dưới.
//  - Mỗi lời nằm trong dấu nháy ' ', cách nhau bằng dấu phẩy.
//  - "named": người gửi CÓ để tên. Viết {name} ở đúng chỗ muốn chèn tên họ.
//  - "anon" : người gửi ẨN DANH, không có tên nên đừng dùng {name}.
//  - Trang tự chọn ngẫu nhiên và không lặp lại cho tới khi dùng hết danh sách.
// ============================================================
window.THANKS = {
  named: [
    'Cảm ơn {name} đã ghé hòm thư Giáng sinh. Chúc {name} một mùa lễ thật ấm!',
    '{name} ơi, lời chúc của bạn đã nằm gọn trong hòm thư rồi. Cảm ơn nhé!',
    'Nhận được rồi nha {name}. Cảm ơn bạn đã nhớ đến mình dịp Giáng sinh này.',
    'Cảm ơn {name}! Món quà của bạn đã được treo cạnh cây thông.',
    'Giáng sinh an lành nha {name}, cảm ơn bạn vì những lời tử tế.'
    // ← thêm lời cảm ơn có tên của bạn ở đây
  ],
  anon: [
    'Cảm ơn bạn, dù không biết bạn là ai, mình vẫn thấy ấm lòng.',
    'Lời chúc bí mật đã vào hòm thư. Cảm ơn người bạn ẩn danh!',
    'Cảm ơn bạn đã ghé qua. Chúc bạn một Giáng sinh thật bình yên.',
    'Một người bạn không để lại tên, một lời chúc ở lại. Cảm ơn bạn nhiều.',
    'Mình đã nhận được. Cảm ơn bạn, ai đó thật dễ thương.'
    // ← thêm lời cảm ơn ẩn danh của bạn ở đây
  ]
};
window.Thanks = (function () {
  const bag = { named: [], anon: [] }; let last = '';
  return {
    // name rỗng = ẩn danh. Trả về một lời cảm ơn (không lặp liên tiếp)
    pick(name) {
      const k = name ? 'named' : 'anon', src = (THANKS[k] || []).filter(Boolean);
      if (!src.length) return 'Cảm ơn bạn đã gửi lời chúc.';
      if (!bag[k].length) { bag[k] = src.map((_, i) => i).sort(() => Math.random() - .5); if (bag[k].length > 1 && src[bag[k][bag[k].length - 1]] === last) bag[k].reverse(); }
      const s = src[bag[k].pop()]; last = s; return name ? s.replace(/\{name\}/g, name) : s;
    }
  };
})();
