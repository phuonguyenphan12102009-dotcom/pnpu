# DESIGN.md — Hòm thư Giáng sinh
Hướng thiết kế: tờ rơi thủ công kiểu "taplink" Giáng sinh: nền vải caro đỏ - kem thêu cây thông, thẻ kem bo nhẹ, thẻ quà giấy kraft, phong bì đỏ có giấy kẻ dòng, nút viên thuốc xanh lá đậm. Không glow, không kính mờ, không gradient chữ, không emoji làm icon.

## Màu (vai trò)
- red #a3141f nút phụ, tiêu đề, phong bì · red-d #7d0f17 hover, nắp phong bì
- green #1f4a2c nút chính, khối chọn món đồ · cream #fdf1dc thẻ · kraft #d4c0a0 thẻ quà, nhãn 3D
- ink #6e1119 chữ trên thẻ kem (tương phản cao) · plaid: caro đỏ 66% trên nền #dccaa8

## Chữ
- Cormorant 700 viết hoa (tiêu đề chính) · Great Vibes (dòng viết tay nhấn) · Afacad (mọi chỗ còn lại, 16-19px). Cả ba tự lưu trong assets/fonts, đủ dấu tiếng Việt.

## Thành phần
- Thẻ: bo 10px, bóng đổ một lớp, hoa tuyết hồng nhạt làm họa tiết. Thẻ quà kraft: cắt góc, lỗ xỏ dây, xoay lệch nhẹ; món chọn có viền đỏ.
- Phong bì: nắp đỏ sẫm, chữ "Lời chúc" viết tay, giấy kẻ dòng nghiêng nhẹ, kẹp giấy vàng.
- Ô chọn là hình bánh gừng (rỗng = chưa chọn, đặc = đã chọn). Ô nhập chỉ có đường kẻ dưới.
- Nút: cao tối thiểu 48px, chữ hoa nhỏ giãn chữ, focus-visible rõ.

## 3D
- Tán thông dày từ hàng nghìn cành kim, ánh sáng ấm có bóng đổ mềm, tone mapping ACES. Không bloom (thêm ?glow nếu muốn thử).
