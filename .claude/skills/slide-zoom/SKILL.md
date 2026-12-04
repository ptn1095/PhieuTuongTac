---
name: slide-zoom
description: Tạo bài giảng / bài ôn tập dạng slide zoom kiểu Prezi (bản đồ tổng quan, bay và phóng to vào từng chủ đề, câu đố trắc nghiệm lồng trong khung, robot Bít, âm thanh hiệu ứng, khung Tổng kết, giấy chứng nhận), đăng trên web Cô Thùy Tin. Dùng khi cô muốn làm slide zoom, bài kiểu Prezi, bài tổng kết / ôn tập tương tác có câu đố và chứng nhận.
---

# slide-zoom — Bài giảng zoom kiểu Prezi (Cô Thùy Tin)

Một trang web duy nhất: mở ra là **bản đồ toàn bài**, bấm ▶ thì màn hình **bay ra rồi phóng to** vào từng chủ đề; trong mỗi chủ đề có 1–2 **câu đố lồng sẵn**, bấm vào là zoom sâu hơn; cuối bài có **Tổng kết kiến thức**, trang **Về đích** và **giấy chứng nhận** cho học sinh đạt đủ sao.

Trao đổi với cô bằng tiếng Việt, ngắn gọn, không dùng thuật ngữ kỹ thuật.

## 0. Lấy kho và khuôn mẫu
- Bài nằm trong kho GitHub `ptn1095/PhieuTuongTac`, thư mục `baigiang/<tên-bài>/index.html`.
  Link: `https://ptn1095.github.io/PhieuTuongTac/baigiang/<tên-bài>/`
- Nếu chưa có kho: `add_repo` (owner `ptn1095`, repo `PhieuTuongTac`, access `push`) rồi `git clone --depth 1 https://github.com/ptn1095/PhieuTuongTac`.
- **Khuôn mẫu chuẩn**: `baigiang/bang-tinh-thcs/index.html` (bài "Tổng kết Bảng tính THCS"). Không viết lại từ đầu:
  `cp -r baigiang/bang-tinh-thcs baigiang/<tên-bài>` rồi chỉ thay phần NỘI DUNG (mục 2).
- Tên thư mục: chữ thường không dấu, nối bằng gạch ngang, ví dụ `tin8-lap-trinh-python`, `cn5-on-tap-hk1`.
- Thư mục `baigiang/` không đụng tới `phieu/`, `phieu.json`, README; không cần chạy `build_phieu.py`.

## 1. Tính năng phải giữ (đã có sẵn trong khuôn)
- **Màn bắt đầu**: tiêu đề + robot Bít + nút ▶ BẮT ĐẦU (bật âm thanh sau cú bấm đầu tiên).
- **Bản đồ tổng quan**: khung tiêu đề ở giữa, các chủ đề xếp vòng elip (tự giãn theo số chủ đề), nghiêng nhẹ xen kẽ, nối bằng con đường chấm có chấm vàng chạy dọc.
- **Bay zoom kiểu Prezi**: thu nhỏ ra giữa chừng rồi phóng vào khung đích, xoay thẳng khung nghiêng; nền đổi màu theo chủ đề.
- **Khung lồng nhau**: câu đố nằm trong khung chủ đề; khung Tổng kết và Về đích nằm trong khung tiêu đề.
- **Đường đi**: tổng quan → tiêu đề → chủ đề 1 → đố vui 1, 2 → chủ đề 2 … → Tổng kết → Về đích.
- **Điều khiển**: thanh dưới (🗺️ tổng quan, ◀, số bước, ▶, ⭐ điểm, 🔊 bật/tắt âm, ⛶ toàn màn hình); phím → ← Space Enter Esc, phím A–D / 1–4 để trả lời; bấm vào khung bất kỳ để bay tới; kéo chuột để di chuyển, lăn chuột để phóng to/thu nhỏ; vuốt trái/phải trên điện thoại.
- **Đố vui**: 4 lựa chọn A/B/C/D, trả lời một lần. Đúng: viền xanh, chuông + pháo giấy, Bít nhảy mừng. Sai: lắc đỏ, tiếng rè, hiện đáp án đúng + lời giải màu vàng, Bít lắc đầu.
- **Robot Bít**: góc trái dưới, nhún và chớp mắt, bong bóng lời nhắc (mẹo của từng chủ đề, tự ẩn sau vài giây).
- **Âm thanh**: CHỈ hiệu ứng, tự tạo bằng WebAudio, KHÔNG có nhạc nền: click (bấm), pop (nút), whoosh (bay/phóng to/thu nhỏ), correct (đúng), buzz (sai), tada (về đích, nhận chứng nhận).
- **Tổng kết kiến thức**: lưới thẻ màu, mỗi chủ đề 1 thẻ tóm tắt ý chính; bấm thẻ để bay lại chủ đề.
- **Về đích**: cúp, 0–3 sao, số ⭐ đạt được, lời nhắn; nút Nhận chứng nhận / Làm lại / Xem câu sai / Tổng quan.
- **Giấy chứng nhận**: chỉ mở khi đạt `PASS` sao trở lên (mặc định 15/20 = 75%). Học sinh điền Họ tên + Lớp (tên tự viết hoa chữ đầu, nhớ lại lần sau), tạo ảnh PNG khổ A4 ngang (Tải ảnh / In / Sửa tên). Xếp loại: đủ điểm tuyệt đối = Xuất sắc tuyệt đối, ≥ 90% = Xuất sắc, còn lại = Hoàn thành tốt. Có ngày và "Giáo viên – Cô Thùy Tin".

## 2. Những chỗ cần thay khi làm bài mới
Mở `baigiang/<tên-bài>/index.html`, sửa đúng các chỗ sau (tìm theo chữ):

| Chỗ | Sửa gì |
|---|---|
| `<title>` | Tên bài |
| `#start` (`st1`, `st2`) | Tiêu đề màn bắt đầu, dòng giới thiệu |
| `addFrame('title', …)` | Dòng nhãn hồng, `bigtitle` (2–3 dòng ngắn). Trang bìa CHỈ có tên bài: không thêm dòng chữ nhỏ giới thiệu (số nội dung, câu đố, cách bấm…) vì dễ chồng lên tên bài |
| `const ILL = { t1: …, t2: … }` | Hình minh hoạ 2D cho từng chủ đề (xem mục 3). Giữ `trophy` |
| `const TOPICS = [ … ]` | Nội dung chính (xem dưới) |
| `const KEY = [ … ]` | Mỗi chủ đề 1 dòng ý chính cho khung Tổng kết (≤ 3 dòng ngắn, dùng `<b>` và `<br>`) |
| `const PASS = 15;` | Số sao cần để nhận chứng nhận (≈ 75% tổng số câu, làm tròn lên) |
| `drawCert` | Dòng tên bài in đậm tím (`'PHẦN MỀM BẢNG TÍNH – TIN HỌC THCS'`) → tên bài mới, IN HOA, ≤ 36 ký tự |
| `sayFor` | Câu chào của Bít ở khung `title` |

Mỗi phần tử `TOPICS`:
```js
{ id: 't1', c: ['#FFA62B', '#FF5DA2'], dk: '#D9480F', title: 'Tên chủ đề (≤ 30 ký tự)',
  tip: 'Câu mẹo của Bít, 1 câu vui',
  html: `<ul><li>…</li></ul>`,          // hoặc bảng <table class="tb">…</table>
  quiz: [ { q: 'Câu hỏi', o: ['A', 'B', 'C', 'D'], a: 1, why: 'Giải thích ngắn vì sao đúng' }, … ] }
```
- `id` phải là `t1, t2, …` liên tục, khớp với khoá trong `ILL`.
- Số chủ đề nên 6–12. Mỗi chủ đề 1–2 câu đố (mặc định 2). `a` là số thứ tự đáp án đúng, đếm từ 0. Rải đáp án đúng đều A/B/C/D.
- Bảng màu `c` (2 màu gradient) + `dk` (màu đậm cho viền): lấy lần lượt từ
  `#FFA62B→#FF5DA2 / #3A8DFF→#00C2D1 / #7AD86F→#14A0A0 / #FFB14E→#FF5E78 / #4F7CFF→#B06BFF / #22C493→#1E9BD7 / #FF7F11→#FF006E / #B65CFF→#5A189A / #2EC4B6→#1982C4 / #FF595E→#FFB14E`.
- Khung nội dung trái rộng 880×680, chữ 34px: tối đa ~6 gạch đầu dòng, mỗi dòng ≤ 2 hàng. Từ khoá: `<span class="k">…</span>` (nền vàng chữ đỏ); công thức/lệnh: `<code>…</code>`; nhãn màu: `<div class="chips"><span class="chip" style="background:#FF006E">…</span></div>`; bảng: `<table class="tb">` (chữ 31px, ≤ 6 hàng).
- Câu hỏi ≤ 2 dòng (~90 ký tự), mỗi lựa chọn ≤ 40 ký tự, `why` ≤ 1 câu. Có dấu `<` trong câu hỏi cứ gõ bình thường (khuôn tự xử lý); trong `html` thì viết `&lt;` `&gt;`.
- Nội dung bám sát SGK GDPT 2018 của bài cô nêu; không chia theo khối lớp trừ khi cô yêu cầu.

## 2b. Tranh bìa và kiểu "4 bước hiện dần"
**Tranh bìa** (có sẵn trong mọi khuôn): khoảng trống dưới tên bài ở trang bìa tự có một tấm tranh nghiêng như bưu thiếp, tự co lại theo số dòng của tên bài nên không che chữ.
- Mặc định lấy hình minh hoạ của chủ đề 1 (`ILL.t1`).
- Muốn tranh riêng: trong tệp bài khai báo `const COVER = () => svgC(\`…\`);` (khung vẽ 600×360): 1 hình đặc trưng + 1–2 viên chữ ngắn (`pillS`), vài ngôi sao. Không vẽ quá dày.

**Kiểu 4 bước hiện dần** (bắt buộc cho các app "5 hoạt động × 4 bước": ClickLearn Tin 6, 8, 9, Công nghệ vui…). Không dùng `S4(…)` hiện hết một lần nữa, mà dùng:
```js
html: S4Q(['Nhiệm vụ (câu hỏi/việc cần làm)', 'Gợi ý: … (có thể để \'\')'],
  ['Câu hỏi Tìm hiểu?', 'Đáp án'],
  ['Câu hỏi Trao đổi?', 'Đáp án'],
  ['Ý ghi nhớ 1', 'Ý ghi nhớ 2', 'Ý ghi nhớ 3']),
```
- Vào bảng chỉ thấy câu Nhiệm vụ; mỗi lần bấm ▶ (hoặc bấm vào bảng, phím →, vuốt) hiện thêm 1 phần: gợi ý → câu hỏi → đáp án … → khung **Ghi nhớ** xanh. Hết mới bay sang đố vui. Bít nhắc "Đọc câu hỏi, suy nghĩ rồi bấm ▶ để xem đáp án".
- Câu hỏi PHẢI là câu hỏi thật (có dấu ?), đáp án nằm riêng – không viết đáp án trong ngoặc ngay sau câu hỏi.
- **Ghi nhớ 3 ý**, mỗi ý ≤ 1 dòng (~50 kí tự), dùng `<b>` và 1 `<span class="k">` cho từ khoá chính.
- Độ dài (chữ 30px): câu Nhiệm vụ ≤ 2 dòng, gợi ý ≤ 1 dòng, mỗi câu hỏi 1 dòng (~45 kí tự), mỗi đáp án ≤ 2 dòng (~85 kí tự). Tổng ≤ 13 dòng, chạy mục 4 để chắc không tràn.

## 3. Hình minh hoạ 2D
- Mỗi hình là hàm trả về `svg(…)`, khung vẽ 600×420, vẽ bằng hình khối: nét viền `#1D3557` dày 5–7, bo tròn, màu tươi (hồng #FF006E, vàng #FFD60A/#FFC300, cam #FF7F11, xanh dương #1982C4, xanh lá #2DA44E/#8AC926, tím #8338EC, ngọc #2EC4B6).
- Dùng sẵn các hàm trợ giúp trong khuôn: `ball(x,y,r,màu,chữ)` bóng tròn có chữ, `pillS(x,y,w,h,màu,chữ,cỡ,góc)` viên thuốc có chữ, `key3d(…)` phím 3D, `arrowHead(x,y,góc,màu)`, `star(x,y,cỡ,màu)` ngôi sao lấp lánh, `robot()` robot Bít.
- Chữ trong SVG dùng `${F}` (Inter đậm). Mỗi hình 1 ý chính + 2–3 ngôi sao trang trí; không dùng ảnh ngoài, logo, nhân vật có bản quyền.

## 4. Kiểm tra
```bash
node tools/kiem_tra_zoom.js baigiang/<tên-bài> /tmp/zoom
```
(Nếu thiếu thư viện thì thêm `NODE_PATH=$(npm root -g)` phía trước.) Script chụp màn bắt đầu, tiêu đề, từng chủ đề, một câu đố trả lời sai, Tổng kết, Về đích, bản đồ tổng quan và một giấy chứng nhận mẫu; báo **chữ tràn khung** và **lỗi trang**.
Xem các ảnh: chữ không chồng lên nhau, không tràn khung, hình minh hoạ không đè chữ. Tràn thì rút gọn câu chữ (không thu nhỏ cỡ chữ dưới 28px).

## 5. Đăng lên web
Thêm bài vào **tab Bài giảng** của trang giáo viên: mở `baigiang/ds.json`, thêm một dòng (bài mới nhất để trên cùng):
```json
{ "link": "<tên-bài>/", "ten": "Tên bài", "ic": "📊", "mon": "Tin học 8", "mau": "#168DCE", "mota": "1–2 câu: nội dung, số câu đố, chứng nhận." }
```
Danh sách này cũng là nguồn của trang **Thư viện bài giảng** (`thuvien/`, giá sách kiểu Nghìn lẻ một đêm): bài mới tự hiện thành một cuốn sách, không cần sửa gì thêm.
(App nhiều bài có `ds.js` tự sinh như `clicklearning/`, `congnghevui/` thì thêm `"ds": "<app>/ds.js"` để tab tự liệt kê các bài con.)
```bash
git add baigiang/ds.json baigiang/<tên-bài> && git -c user.name=ptn1095 -c user.email=ptn1095@users.noreply.github.com commit -m "Thêm bài giảng zoom: <tên bài>" && git push origin main
```
Khoảng 1–2 phút sau trang tự cập nhật. Gửi cô link `https://ptn1095.github.io/PhieuTuongTac/baigiang/<tên-bài>/` kèm 2–3 ảnh chụp (tổng quan, một chủ đề, giấy chứng nhận mẫu) và tóm tắt ngắn: số chủ đề, số câu đố, số sao cần để nhận chứng nhận.

## 6. Sửa bài đã có
Sửa trực tiếp `baigiang/<tên-bài>/index.html` theo mục 2, chạy lại mục 4, rồi đăng (mục 5). Link giữ nguyên.
Nếu cô muốn đổi tính năng chung (âm thanh, chứng nhận, điều khiển…), sửa ở khuôn `baigiang/bang-tinh-thcs/index.html` và cập nhật skill này.

## 7. Phong cách giao diện (thư viện chung `baigiang/_phongcach/`)
Các app nhiều bài (ClickLearn Tin học 6, 7, 8 và app mới) dùng chung **9 phong cách**. Mỗi bài có **một phong cách cố định** do mình chọn sẵn (học sinh không chọn).

| Khoá | Phong cách | Phông chữ (đều có dấu tiếng Việt) | Bít đội | Giấy chứng nhận |
|---|---|---|---|---|
| `vutru` | 🚀 Vũ trụ | Chakra Petch + Exo 2, chữ phát sáng | mũ phi hành gia | nền sao, hành tinh, tên lửa |
| `daiduong` | 🐠 Đại dương | Paytone One + Nunito, chữ trắng viền xanh | kính lặn | bong bóng, cá, san hô, cát |
| `samac` | 🌵 Sa mạc | Rowdies + Baloo 2, chữ nổi khối | mũ thám hiểm | mặt trời, đồi cát, kim tự tháp, lạc đà |
| `chibi` | 🐱 Thú cưng chibi | Mali + Baloo 2, chữ hồng viền trắng | tai mèo | chấm bi, mèo, thỏ, gấu, gấu trúc |
| `lauda` | 🏰 Lâu đài châu Âu | Playfair Display, tiêu đề Grenze Gotisch | vương miện | băng rôn đỏ, viền vàng, tháp lâu đài |
| `tuyet` | ⛄ Tuyết mùa đông | Lobster + Nunito | mũ len, khăn | tuyết rơi, thông, người tuyết |
| `go` | 🌿 Gỗ tre | Baloo 2 | lá cây | bảng gỗ khung tre, lá xanh |
| `nghinle` | 🌙 Nghìn lẻ một đêm (giống Thư viện bài giảng) | Playfair Display + Lora, tên học sinh Dancing Script | khăn xếp | trời đêm, trăng khuyết, cung điện mái vòm, đèn lồng, thảm bay |
| `mausac` | 🎨 Màu sắc (giống ClickLearn Tin học 9) | Inter đậm, chữ trắng viền tím | mũ tiệc | nền xanh–tím–hồng chấm bi, thẻ kem viền vàng nét đứt, sao 4 góc |

Cách dùng:
- Khuôn app mới: chép `_nguon` của `clicklearn-tin8` (khuon.html, chung.css, cert.js, hinh.js, build.js), đổi chữ "Tin học 8" và khoá lưu `cl8:`. `build.js` đọc phong cách qua `require('../../_phongcach/phongcach.js')`.
- Mỗi bài ghi `theme: '<khoá>'` trong `META`. **So le**: hai bài liền nhau không được trùng phong cách (build tự báo lỗi nếu trùng); rải đều 8 phong cách, ưu tiên phong cách hợp nội dung (VD: lịch sử máy tính → gỗ tre/lâu đài, tìm kiếm thông tin → đại dương).
- Câu chào `hello` và mẹo `tip` có thể nói theo phong cách (VD "lặn xuống đại dương…"), nên khi đổi phong cách nhớ sửa lại cho khớp.
- Hình minh hoạ có dùng hình của phong cách (cá `fishS`, lạc đà `camel`, mèo `chibi`, thông `pine`…) chỉ chạy khi bài đúng phong cách đó; đổi phong cách thì thay hình.
- Phong cách `mausac` tô **mỗi bảng một màu gradient riêng** (màu của hoạt động; tiêu đề xanh–tím, Em ghi nhớ xanh ngọc, Về đích vàng cam) qua biến `--g0/--g1` mà khuôn gán cho từng khung (`GV(...)` trong `_khuonzoom/khuon.html`). Khuôn cũ của Tin 6, 7, 8 chưa gán biến này nên `mausac` ở đó chỉ ra một màu xanh–tím.
- Thêm phong cách mới: viết `theme_<khoá>.css` (biến `--fh --fb --ink --bink --board --panel --plq --title-fx…`) + `theme_<khoá>.js` (đối tượng `TH`: `bgs, crown, edge, deco(), acc, cert{…, bg(W,H)}`), khai báo trong `INFO` và `ORDER` của `phongcach.js`.
- Trang chủ app (`index.html`) có bảng `TL`/`THN` tên, biểu tượng, màu của từng phong cách; thêm phong cách thì thêm vào đó.

## 8. Khuôn chung tiểu học `_khuonzoom` (ClickLearn Tin học 3, 4, 5) và lối đi zoom
- Khuôn dùng chung: `baigiang/_khuonzoom/` (khuon.html, chung.css, cert.js, hinh.js, trangchu.html, taotrang.js). Mỗi app chỉ có `_nguon/build.js` gọi
  `require('../../_khuonzoom/taotrang.js')({ dir: __dirname, app: 'Tin học 3', skey: 'cl3', lop: '3A1', sub: '…', cds: [tên 6 chủ đề] })`
  và các tệp `baiN.js` (hoặc `bai12a.js`, `bai12b.js`). Build sinh luôn `ds.js` và **trang chủ app** (`index.html`) – không sửa tay.
- `META` mỗi bài: `key, num ('12A' được), theme, path?, ic (biểu tượng ở trang chủ), cd (số chủ đề), en (tên ngắn), title, big, st2, hello, cert, file, pass`.
- **Lối đi zoom** (`META.path`): `zigzag` (các bảng so le trên–dưới), `xoanoc` (xoắn ốc toả ra từ trang bìa), `cauvong` (vòng cung phía trên trang bìa), `elip` (vòng elip cũ). Bỏ trống thì build tự xoay vòng zigzag → xoắn ốc → cầu vồng → elip theo thứ tự bài, nên các bài liền nhau khác lối đi.
- Hình thêm cho tiểu học trong `hinh.js`: `monitor, casePC, desk` (máy tính để bàn), `mouseI` (chuột, tô nút trái/phải), `kbd` (bàn phím, tô phím), `finger`, `folder, fileI, treeD` (cây thư mục), `browser`, `traffic, umbrella, rain, speaker, printer, headset, slideT, cursor, sprite, stageB, pinI`.
- Không đặt tên hằng trùng tên có sẵn trong khuôn (`TOP`, `target`, `star`, `svg`, `go`…): trang sẽ báo lỗi. Chạy `HIENHET=1 node tools/kiem_tra_zoom.js baigiang/<app>/<bài> <thư-mục-ảnh>` để chụp bảng 4 bước đã hiện hết đáp án.


## 9. Nút "🧮 Tính điểm" và Google Sheet bài giảng
- Khuôn `_khuonzoom` (Tin học 3, 4, 5) có nút **🧮 Tính điểm** ở khung Về đích: học sinh làm hết câu → bấm Tính điểm → điền họ tên, lớp → điểm (thang 10), xếp loại, nhận xét hiện ra và được gửi về Google Sheet "Bài giảng zoom slide". Khung Về đích **chưa hiện điểm** cho tới khi bấm Tính điểm; nút 🎓 Nhận chứng nhận **chỉ xuất hiện sau khi Tính điểm và đạt**; giấy dùng đúng tên/lớp đã gửi. Bấm Tính điểm xong thì nút Tính điểm **ẩn đi** (không gửi trùng; muốn gửi lại phải Làm lại), giấy chứng nhận không có nút Sửa tên. Máy phòng máy dùng chung: **không nhớ tên/lớp giữa các lần mở** (chỉ nhớ trong phiên – sessionStorage), ô họ tên/lớp khi Tính điểm luôn để trống cho học sinh tự điền. Khung Về đích chỉ có các nút: Tính điểm, (Nhận chứng nhận), Làm lại, Xem câu sai – không có Tổng quan, Về App (thanh công cụ đã có).
- Địa chỉ nhận kết quả nằm ở `baigiang/nopbai.js` (`window.NOP_BAI_GIANG = '<địa chỉ /exec>'`). Để trống thì điểm chỉ lưu trên máy; mất mạng thì máy tự gửi lại lần sau.
- Mã bài gửi đi: `tin<số lớp>-<META.key>` (vd `tin5-bai4`), bộ bài = tên app (vd `Tin học 5`).
- Đã áp cho **mọi** bộ bài giảng zoom (Tin 3–9, Bảng tính THCS, ClickLearning, Công nghệ 3/4/5, Minecraft 3D, 2 bài lẻ). Ở các khuôn riêng (`<app>/_nguon/khuon.html`) mã bài tính từ tên thư mục bài (`THU_MUC`): Tin 6–9 `tin6-bai1`…, Bảng tính `tin9-bai10` / `b1`…, ClickLearning `cl-motion`…, Công nghệ `cn3-bai1`…, Minecraft `mc-agent`…; tên bài lấy từ tiêu đề trang. Làm bài/khuôn mới phải giữ nguyên các phần này.
- Mã Apps Script của Sheet: `tools/BaiGiang.gs` (trang DuLieu, các trang "Lớp …", TongHop, "NX tháng MM-YYYY" tự tạo ngày 1 hằng tháng gộp bài giảng + phiếu bài tập + bài tập thường xuyên khối 9). Cách cài ghi ở đầu tệp.
- Nhận xét trong khuôn (`nhanXet`) phải giống hệt `nhanXet_` trong BaiGiang.gs.

## 10. Dùng được trong ClassLive (dạy Live cả lớp)
ClassLive (`classlive/`) nhúng bài zoom vào trang trình chiếu: cô bấm ▶, máy học sinh đi theo từng bước, câu đố trong bài thành câu hỏi Live, giấy chứng nhận vẽ bằng khuôn của bài. Danh sách bài lấy từ `baigiang/ds.json` (+ `ds.js` của app). Mọi khuôn hiện có đều tương thích; khi làm bài / khuôn mới **giữ nguyên tên và cách hoạt động** của các phần sau (đổi tên là ClassLive không điều khiển được):
- Biến, hàm toàn trang (khai báo thường, không bọc trong hàm hay module): `go(i, instant)`, `step`, `curId`, `PATH`, `FR[id].el`, `QUIZ[id].q = {q, o, a, why}`, `ans`, `choose(id, n)`, `renderQuiz(id)`, `revealNext(id)`, `view()`, `camFor(id)`, `target(id)`, `apply()`, `cam`, `anim`, `HUD_H`, `sfx`, `sfxOn`, `say()`, `burst()`, `bitMood()`, `drawCert(ten, lop, sao)` (trả về ảnh PNG), `META.cert`.
- Phần tử: nút đáp án `.opt` (có `data-n`), bảng 4 bước `.s4q .rv` (thêm lớp `on` khi hiện), màn bắt đầu `#start`, thanh điều khiển `#hud`, Bít `#bit`, bong bóng `#say`, hộp chứng nhận `#certBox`, `#world`.
- Chỗ gửi điểm dạng `{ bai: …, tenbai: …, bo: …, … }` (ClassLive đọc để gửi điểm Live vào đúng cột bài đó trong Sheet).
- Khi chạy trong ClassLive, bài **không tự chấm** (ClassLive tắt `choose`), đáp án chỉ hiện khi cô đóng câu hỏi; mở bài riêng thì vẫn chấm ngay như thường. Không cần viết gì thêm cho việc này.
- Kiểm tra nhanh sau khi làm bài mới: mở `https://ptn1095.github.io/PhieuTuongTac/classlive/#/gv` → **Từ bài slide zoom** → chọn bài → thấy đủ câu đố được nhập và **Bắt đầu Live** chạy được.
