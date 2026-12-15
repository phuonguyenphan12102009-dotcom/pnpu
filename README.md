# Hòm thư Giáng sinh 3D

## Cấu trúc
```
xmas-site/
├─ index.html          giao diện, modal, loader
├─ css/style.css       tông đỏ rượu vang / xanh thông / vàng kim / kem
├─ js/config.js        cấu hình Firebase, email chủ nhân, giới hạn từ/ký tự
├─ js/store.js         lớp dữ liệu: Firebase hoặc localStorage (fallback)
├─ js/scene.js         cảnh Three.js (cây thông, quà, hòm thư, tuyết, hover/click)
├─ js/app.js           form, bộ đếm, đăng nhập chủ nhân, nhạc
├─ assets/*.svg        ảnh động (SMIL): fire / gift / mail
└─ firestore.rules     Security Rules
```

## Chạy thử ngay
Mở `index.html` bằng trình duyệt (cần Internet để tải Three.js từ CDN), hoặc `npx serve .`.
Khi `apiKey` còn rỗng, app chạy **chế độ thử**: lời chúc lưu trong localStorage; mở khóa bằng mật mã `demoPasscode` (mặc định `noel2026`).
Chế độ thử CHỈ để xem giao diện, không bảo mật thật (dữ liệu nằm ngay trong trình duyệt).

## Mở khóa chủ nhân
Bấm nhanh **5 lần vào ngôi sao** trên đỉnh cây thông, hoặc thêm `#owner` vào URL.

## Gắn Firebase
1. Tạo project Firebase → bật **Authentication → Email/Password** → tạo 1 user là email của bạn (và xác minh email).
2. Bật **Firestore Database**. Vào Project settings → Web app → copy config vào `js/config.js`, đặt `ownerEmail`.
3. Sửa email trong `firestore.rules`, rồi publish: `firebase deploy --only firestore:rules` (hoặc dán vào tab Rules trên console).
4. Trong Authentication → Settings → Authorized domains, thêm domain bạn host.
Lưu ý: Rules kiểm soát tối đa 600 ký tự; giới hạn 120 từ được chặn ở phía giao diện (Rules không đếm từ tiện lợi).
Nên bật **App Check** để hạn chế spam tạo lời chúc.

## Thay ảnh động
- Thay file trong `assets/` giữ nguyên tên, hoặc đổi `src` trong các thẻ `.tag` ở `index.html` (GIF / WebP động / SVG đều dùng được).
- Thêm nhãn mới: thêm `<div class="tag" data-pos="x,y,z">…</div>`; `data-pos` là tọa độ 3D nó bám theo.
- Lottie: nhúng `lottie-web` từ cdnjs rồi `lottie.loadAnimation({container: el, path: 'assets/x.json'})` vào `.tag`.

## Thiết kế (bản mới)
- Quy tắc thiết kế nằm trong `DESIGN.md` (màu theo vai trò, phông Be Vietnam Pro + Lora, bo góc, nút, 3D).
- Nhạc: mặc định là "Đêm Thánh Vô Cùng" không lời, tự tổng hợp. Muốn nhạc thu âm thật, đặt file vào `assets/` và điền `musicFile` trong `js/config.js`.
- Máy yếu bị giật: giảm độ phân giải bóng trong `js/extras.js`. Muốn thử hiệu ứng phát sáng: thêm `?glow` vào URL.

## Cập nhật: món đồ 3D, phông, nhạc
- Phông Afacad (nội dung), Playfair Display (tiêu đề chính), Great Vibes (dòng nhấn) nằm sẵn trong `assets/fonts/` (đủ dấu tiếng Việt, không cần Internet). Văn bản nhập vào được chuẩn hóa NFC để không lệch dấu.
- Mỗi lời chúc kèm một món đồ 3D: treo lên cây (quả châu, bánh gừng, tuần lộc, kẹo gậy, chuông, ngôi sao nhỏ) hoặc hộp quà đặt dưới gốc. Món đồ là công khai, lời nhắn vẫn riêng tư. Người gửi tự chọn có hiện tên khi rê chuột vào món đồ hay không.
- Cần **đăng lại `firestore.rules`** vì có thêm collection `decorations` (ai cũng đọc được, chỉ chứa loại món đồ và tên hiển thị tùy chọn, không có lời nhắn).
- Nhạc: đặt file của bạn là `assets/music.mp3` (hoặc đổi đường dẫn ở `musicFile` trong `js/config.js`). Thiếu file thì phát bản tự tổng hợp.
- Thêm món đồ mới: viết hàm dựng trong `js/items.js`, thêm vào bảng `D`, rồi thêm tên món vào hàm `validItem` trong `firestore.rules`.

- Nếu thấy giao diện/cảnh 3D không đổi sau khi cập nhật: giải nén vào thư mục mới và nhấn Ctrl+F5 (hoặc Cmd+Shift+R). Số `?v=` ở cuối đường dẫn trong `index.html` là để ép tải lại file mới, tăng số này mỗi lần bạn sửa code.

## Gửi ẩn danh và ảnh đính kèm
- Tích "Gửi ẩn danh": không cần nhập tên, lời chúc lưu dưới tên "Ẩn danh" và món đồ trên cây không hiện tên.
- Đính kèm tối đa 3 ảnh: ảnh được nén thành JPEG nhỏ ngay trên máy người gửi, lưu cùng lời chúc và chỉ chủ nhân xem được (bấm vào ảnh trong hòm thư để phóng to). Ảnh không bao giờ hiện ra ngoài cảnh 3D.
- Cần **đăng lại `firestore.rules`** (đã thêm kiểm tra trường `images`). Nên bật App Check để hạn chế người lạ gửi rác có ảnh.
- Chế độ thử lưu bằng localStorage (khoảng 5 MB), gửi nhiều ảnh sẽ đầy nhanh.

## Cây trơn và chọn chỗ gắn
- Ban đầu cây chỉ có đèn và ngôi sao, dưới gốc có 2 hộp quà mẫu (bấm để gửi lời chúc). Mọi trang trí còn lại là do người gửi thêm.
- Trong form, bấm "Chọn chỗ treo trên cây" (hoặc "Chọn chỗ đặt dưới đất" với hộp quà), chạm vào cây rồi xác nhận. Không chọn thì tự động chọn chỗ giúp. Mỗi chỗ chỉ đặt được một món.
- Vị trí lưu trong trường `p` của collection `decorations`. Cần **đăng lại `firestore.rules`**.
- Chỉ còn ngôi sao trên đỉnh là bấm được cho lối vào chủ nhân (trước đây chạm bất kỳ chỗ nào trên cây cũng bị tính).

## Lời cảm ơn ngẫu nhiên và tối ưu
- Mở `js/thanks.js`, thêm lời của bạn vào hai danh sách: `named` (người gửi có tên, dùng `{name}` để chèn tên) và `anon` (ẩn danh). Trang chọn ngẫu nhiên, không lặp cho tới khi dùng hết danh sách.
- Món treo giờ móc ra ngoài đầu cành (có cành nhỏ nối) nên không bị tán cây che. Nếu không chọn chỗ, trang ưu tiên mặt cây hướng về camera.
- Tối ưu: tán cây và rừng nền dùng InstancedMesh (vài lần vẽ thay vì hàng nghìn), món đồ cùng loại dùng chung hình khối, tự giảm độ phân giải khi máy yếu (`?noadapt` để tắt), ít hạt tuyết và bóng nhỏ hơn trên điện thoại, trả lại WebGL context sau khi dựng ảnh xem trước.

## Bối cảnh làng tuyết (js/scenery.js)
- Cực quang, đồi xa, đống lửa trại có tia lửa, nhà gỗ sáng đèn có khói, thảm đỏ lót gốc cây, hai lớp tuyết rơi và lấp lánh trên mặt đất, viền tối nhẹ quanh màn hình.
- Khi bấm "Bước vào", máy quay bay từ xa vào cây, sau đó các món đồ có sẵn lần lượt rơi vào cây.
- Rừng và nhà gỗ nằm ngoài quỹ đạo máy quay (giới hạn zoom 15.5) nên xoay quanh không bị cây chắn trước ống kính.

## Hẹn ngày mở hòm thư
- `openDate` trong `js/config.js` (mặc định 00:00 ngày 24/12/2026 giờ Việt Nam). Trước giờ đó chủ nhân đăng nhập vẫn chỉ thấy hòm thư niêm phong kèm số lời chúc đang chờ.
- Với Firebase thật, `firestore.rules` cũng chặn đọc tới đúng giờ (hàm `opened()`), nên không ai, kể cả chủ nhân, đọc sớm được. Khi đổi ngày phải sửa cả `openDate` lẫn `opened()`.
- Muốn thử sớm: đặt `openDate: ""` (trong rules thì xóa điều kiện `&& opened()`). Chủ nhân vẫn xóa được lời chúc bất cứ lúc nào.

## Chống gửi rác (nhiều lớp)
1. Trình duyệt: ô bẫy ẩn, điền quá nhanh bị coi là bot (giả vờ thành công, không lưu), mỗi thiết bị tối đa 1 lần/45 giây và 10 lần/ngày.
2. Firestore Rules (`limitOk`): mỗi thiết bị có tài khoản ẩn danh, cách lần trước tối thiểu 45 giây, tối đa 30 lần. Cần bật **Authentication > Sign-in method > Anonymous**.
3. App Check: đăng ký reCAPTCHA v3 ở Firebase console > App Check, dán khóa vào `appCheckKey` trong `js/config.js`, rồi bấm **Enforce** cho Firestore. Khi thử ở localhost, console sẽ in ra debug token để bạn đăng ký.
4. Đặt cảnh báo ngân sách (Budget alert) trong Google Cloud để biết sớm nếu bị gửi dồn dập.

## Đêm Giáng sinh
- Ngày 24 và 25/12 tự bật pháo hoa, đèn trời bay lên và ngôi sao rực hơn (`js/eve.js`). Thêm `?eve` vào URL để xem thử bất kỳ ngày nào. Ngày 24 nhãn đếm ngược đổi thành "đêm Giáng sinh".

## PWA và bản gom bằng Vite
- Bản gốc (mở thẳng `index.html`) đã có `manifest.webmanifest`, biểu tượng trong `icons/` và `sw.js`. Khi đưa lên https, trình duyệt cho cài như ứng dụng và mở lại nhanh. Sau mỗi lần sửa code, chạy `cd build && npm i && npm run sw:root` để đổi phiên bản `sw.js`.
- Thư mục `build/` là bản gom: `cd build && npm install && npm run build`, kết quả ở `build/dist/` (Three.js và Firebase nằm trong file, không phụ thuộc CDN, chạy offline được). Đưa cả thư mục `dist/` lên hosting. `npm run dev` để chạy thử khi đang sửa code.
- Không đưa thư mục `build/` lên hosting, chỉ đưa `dist/` (hoặc bản gốc).

## Giao diện mới theo phong cách taplink Giáng sinh
- Xem `DESIGN.md`. Tiêu đề dùng Cormorant (chữ hoa), thay cho Playfair; font nằm trong `assets/fonts/`.
- Cây thông chính dày hơn nhiều: 15 vòng cành mỗi tầng, kim thông dày, gốc cành tối đầu cành sáng. Muốn dày hơn nữa, tăng số `15` và `1.5` ở cuối dòng `Fir.make` trong `js/tree.js` (tốn GPU hơn).

## Rừng thông nền
- Cây ở xa là cây thông vẽ tay từng cành (cành cong rủ xuống phủ kim thông, tuyết đọng thành cục trên lưng cành có bóng xanh bên dưới; điện thoại tự vẽ ít cành hơn cho nhẹ) dựng bằng 3 mặt phẳng cắt nhau, có bóng mờ dưới gốc. Hàm vẽ nằm trong `js/tree.js` (`paint`); số lượng và vị trí ở `js/extras.js`.
- Vì cây phẳng nên rừng nằm ngoài quỹ đạo máy quay (zoom tối đa 15.5), đừng kéo cây vào gần hơn bán kính 17.

## Đọc thư từng bức (bàn thư)
- Khi chủ nhân mở hòm thư (bấm 5 lần vào ngôi sao), mỗi lời chúc là một phong bì có dấu sáp đỏ trên "bàn thư". Chạm vào phong bì: dấu sáp vỡ, nắp mở, thư được rút ra rồi trải ra trên giấy kẻ dòng, có chữ ký, tem ghi món đồ kèm và ảnh như ảnh lấy liền.
- Dưới thư có nút sang thư trước / thư sau (phím mũi tên, hoặc vuốt ngang trên điện thoại), "Về bàn thư" (hoặc Esc) và "Xóa thư". Chạm vào phong bì khi đang chạy hiệu ứng để bỏ qua.
- Thư đã mở được nhớ trong trình duyệt (khóa `xmas_read` trong localStorage): phong bì chuyển sang nắp mở, hết dấu sáp, và lần sau đọc lại sẽ không chạy lại hiệu ứng. Muốn bóc lại từ đầu: xóa khóa này trong DevTools.
- Máy bật chế độ giảm chuyển động sẽ bỏ qua hiệu ứng và mở thẳng thư. Chỉnh thời gian từng bước ở hàm `show()` trong `js/app.js` (các số 650, 1100, 1800, 2800, 3150 mili giây), màu phong bì ở các biến `--bk --sd --bt --fl --fi` trong `.envl` (`css/style.css`).
