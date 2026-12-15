// Hình học cây thông dùng chung cho cảnh 3D, chỗ treo và lớp trang trí. Không phụ thuộc DOM/WebGL.
// Cây gồm 5 tầng tán, mỗi tầng là [độ cao đáy, bán kính đáy, chiều cao]. Mép tầng có các "múi" cành rủ xuống.
window.TreeMath = (function () {
  const TIERS = [[.45, 1.8, 1.75], [1.35, 1.5, 1.5], [2.1, 1.2, 1.3], [2.75, .9, 1.1], [3.3, .6, .95]];
  // Phần tán nhìn thấy được của mỗi tầng (tầng trên che phần còn lại), tính theo tỉ lệ 0..1 từ đáy tầng
  const VIS = TIERS.map(([yb, , H], i) => i < TIERS.length - 1 ? Math.max(.2, (TIERS[i + 1][0] - yb) / H - .05) : .8);
  const NL = [13, 11, 9, 8, 6], PH = [0, 1.3, 2.1, .7, 1.9];
  const lobe = (i, a) => Math.pow(Math.max(0, .5 + .5 * Math.cos(a * NL[i] + PH[i])), 1.4); // kẹp >= 0: pow(số âm nhỏ do sai số làm tròn) sẽ ra NaN
  const kk = (i, a, f) => 1 + Math.pow(Math.max(0, 1 - f), 1.6) * .1 * lobe(i, a) + .015 * Math.sin(a * 23 + f * 9 + i * 2.1); // độ phình ra theo góc a, độ cao f
  const dr = (i, a, f) => Math.pow(Math.max(0, 1 - f), 2) * lobe(i, a) * .16; // đầu cành rủ xuống
  // Bán kính ngoài cùng của cây tại độ cao y, hướng a (gộp mọi tầng)
  function rAt(y, a) {
    let m = 0;
    for (let i = 0; i < TIERS.length; i++) {
      const t = TIERS[i], f = (y - t[0]) / t[2];
      if (f < -.15 || f > 1) continue;
      const ff = Math.max(f, 0); m = Math.max(m, t[1] * (1 - ff) * kk(i, a, ff));
    }
    return m;
  }
  // Điểm trên mặt tán của tầng i, góc a, độ cao f (0..1)
  function surf(i, a, f) { const t = TIERS[i]; return { r: t[1] * (1 - f) * kk(i, a, f), y: t[0] + f * t[2] - dr(i, a, f) }; }
  return { TIERS, VIS, lobe, kk, dr, rAt, surf, top: TIERS[TIERS.length - 1][0] + TIERS[TIERS.length - 1][2] };
})();
