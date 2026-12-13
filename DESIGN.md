# DESIGN.md — Hòm thư Giáng sinh
Hướng thiết kế: không khí đêm đông ấm, đồ thủ công (nỉ, giấy, gỗ). Không glow, không kính mờ, không emoji làm icon, không chữ gradient. Chưa dựa trên khảo sát website thật (không có UXKIN); chọn theo brief.

## Màu (vai trò)
- night #14231d nền cảnh/màn vào · pine #1f4a3a cây thông, nhấn phụ
- wine #7a1f2e nút chính (chữ kem, tương phản ~9:1) · wine-d #5e1623 hover
- brass #c4a05a viền, focus ring, ngôi sao · cream #f3e9d4 chữ trên nền tối
- paper #f8f0de nền modal/thẻ · ink #2b1d18 chữ chính · ink2 #5b4a40 chữ phụ · line #dccdaa viền · err #9e2230

## Chữ
- Be Vietnam Pro 400/600 (UI, thiết kế cho tiếng Việt) · Lora 600 (tiêu đề). Cả hai có đủ dấu tiếng Việt.
- Thang: 13 / 14 / 16 / 20 / 28 / 34. Thân bài 16px.

## Hình khối, độ sâu, chuyển động
- Bo góc 12px (nút/ô nhập), 999px (thẻ nhãn). Một bóng đổ duy nhất: 0 12px 40px rgba(0,0,0,.35).
- Chuyển động chỉ để phản hồi hành động (mở modal, camera lia vào, thư vào hòm). Tôn trọng prefers-reduced-motion.
- Nút: chính (nền wine), phụ (viền wine, nền trong), cao tối thiểu 44px, có focus-visible.

## 3D
- Đèn mềm (hemisphere + 1 đèn ấm có bóng đổ mềm), tone mapping ACES, vật liệu nhám, cạnh bo tròn, mặt đất gò tuyết, tuyết hạt tròn mờ. Không bloom (thêm ?glow vào URL nếu muốn thử).
