# Cô Thùy Tin – Kho phiếu bài tập tương tác

Trang web: **https://ptn1095.github.io/PhieuTuongTac/**

Học sinh chọn khối (Khối 3, Khối 5, Khối 9, Đội Tuyển), bấm **Làm bài**, làm xong bấm **Tính điểm** – điểm tự gửi về Google Sheet của cô.

## Cấu trúc
```
index.html            Trang chủ (kho phiếu)
phieu.json            Danh sách phiếu – tự sinh, không sửa tay
cauhinh.json          giaoCsv = link "Công bố lên web" (CSV) của trang tính GiaoPhieu – lịch giao do cô bấm
assets/js/giao.js     Đọc lịch giao từ Google Sheet và áp vào phiếu
assets/js/khopten.js  Khớp tên học sinh gõ với danh sách lớp (dùng chung với NhanDiem.gs)
lop.json              Tên các lớp theo khối (năm học 2026-2027) – dùng cho ô chọn lớp ở trang chủ
assets/               Ảnh khung viền dùng chung (top, mid, bot, bg)
assets/js/qrcode.js   Thư viện tạo mã QR (MIT, Kazuhiko Arase)
phieu/<tên>/          Mỗi phiếu một thư mục
  config.json         Nội dung + đáp án của phiếu (sửa ở đây)
  index.html          Trang phiếu – tự sinh từ config.json
tools/engine.html     Khuôn trang phiếu (giao diện, chấm điểm, gửi điểm)
tools/build_phieu.py  Dựng lại mọi phiếu, phieu.json và bảng dưới đây
tools/kiem_tra.js     Tự làm thử mọi phiếu trong trình duyệt ẩn
tools/NhanDiem.gs     Apps Script nhận điểm + số liệu cho trang tổng hợp (dán vào Google Sheet)
tools/kiem_tra_gs.js  Chạy thử NhanDiem.gs với Sheet giả lập
giaovien/             Trang tổng hợp điểm cho cô (cần mật khẩu)
thuvien/              Chứng nhận ClickLearn (trước gọi là Thư viện bài giảng; giá sách bài zoom có giấy chứng nhận) – tự đọc baigiang/ds.json
slidebox/             SlideBox: kho slide có sẵn mỗi bài Tin 3–9, Công nghệ 3–5, Scratch, Minecraft, chuyên đề (dùng chung bộ vẽ của taoslide)
  kho/                Tự sinh bởi tools/build_slidebox.mjs, không sửa tay
  noidung/soantay.mjs Nội dung các bài chưa có bài giảng ClickLearn / Công nghệ vui – sửa / thêm ở đây
taoslide/             Tạo slide từ giáo án Word/PDF/link web: 23 theme, tự vẽ biểu đồ/sơ đồ/hình minh hoạ, xuất PowerPoint (chạy trên trình duyệt, không gọi AI)
nganhang/             Ngân hàng câu hỏi: lọc theo môn, khối, bài, mức độ; nhập Excel/Word/PDF; tạo đề nhiều mã; đưa câu sang ClassLive, Góc trò chơi, phiếu
  kho/                Câu có sẵn – tự sinh bởi tools/build_nganhang.mjs, không sửa tay
  soansan/            Câu soạn sẵn theo SGK (cùng cách viết với mẫu Word) – sửa / thêm ở đây
  mau/                Tệp mẫu Excel, Word cho cô (tạo lại: python3 tools/tao_mau_nganhang.py nganhang/mau)
kehoach/              Kế hoạch dạy học: mỗi bài gắn sẵn trò chơi, slide, slide zoom, ClassLive, phiếu, link / tệp + ghi chú
trochoi/              Góc trò chơi: 11 trò khởi động / ôn bài (nghiêng đầu qua webcam, tìm từ khoá, ô chữ…), kho câu sẵn ở trochoi/js/kho.js
  kho/                Thư viện mẫu theo khối – tự sinh bởi tools/build_trochoi.mjs (từ ngân hàng câu hỏi + trochoi/js/thuvien-tay.js), không sửa tay
.claude/skills/       Skill hướng dẫn Claude tạo phiếu
nacthang/             Nấc thang Python: cất file .py (tải lên/về, thư mục kéo thả, xoá), viết & chạy Python trên web (Pyodide)
  claude/             File .py mẫu Claude làm (+ _ten.json: tên, mô tả, nấc) → node tools/build_nacthang.mjs
tailieu/              Tài liệu đọc tham khảo: cất PDF, Word, PowerPoint, Excel, ảnh… (tải lên/về, đọc trên web, thư mục kéo thả, đổi tên, xoá)
  claude/             Tài liệu mẫu Claude làm (+ _ten.json: tên, mô tả) → node tools/build_tailieu.mjs
sanpham/              Sản phẩm học sinh: học sinh nộp .sb3 không đăng nhập (nop.html), cô xem theo lớp, thư mục, tự sửa tên (cơ sở dữ liệu: sanpham/supabase.sql)
```

## Thêm hoặc sửa phiếu
1. Tạo/sửa `phieu/<tên>/config.json`.
2. Chạy `python3 tools/build_phieu.py` rồi `node tools/kiem_tra.js`.
3. Commit và push lên `main`. Khoảng 1–2 phút sau trang web cập nhật; link phiếu giữ nguyên.

## Kế hoạch dạy học
Trang: **https://ptn1095.github.io/PhieuTuongTac/kehoach/** (có trong CoThuyTools, mục Dạy học trên lớp).
- Giao diện thần thoại Hy Lạp: nền trời và đỉnh Olympus (`kehoach/hinh/olympus.svg`), khối đá cẩm thạch viền vàng, mái đền, hoa văn chữ Hồi, ghi chú dạng cuộn giấy da (cuối `kehoach/kehoach.css`).
- Mỗi bài dạy một kế hoạch: chọn môn – khối, gõ tên bài (có gợi ý tên bài), ngày dạy, lớp. Máy **tự gắn** tài liệu có sẵn hợp với bài (theo số bài và tên bài): 1–2 trò chơi, slide zoom, phiếu tương tác; bài ClassLive và bài Tạo slide khi cô đã đăng nhập tài khoản ClassLive. Cái máy gắn có nhãn *✨ Máy tự gắn*, bấm ✕ để gỡ.
- Sáu mục: 🎮 Trò chơi • 🪄 Slide • 🔍 Slide zoom • 🎬 ClassLive (ghi *Chưa bắt đầu* hoặc số lần đã trình chiếu; nút ▶ mở thẳng hộp Bắt đầu Live) • 📝 Phiếu tương tác • 📎 Tài liệu khác. Mỗi mục có 💡 gợi ý, **🔎 Chọn từ kho**, **🔗 Dán link** (Drive, Canva, YouTube, Wordwall…), **📎 Tải tệp**.
- Tải tệp: tệp cất trong kho tệp ClassLive (Supabase, bucket `slides`, thư mục `<mã cô>/kehoach/`), ai có link đều mở được; cần đăng nhập tài khoản ClassLive. Tệp cần giữ kín hoặc rất lớn thì dùng Drive + Dán link.
- Ô **📝 Ghi chú** tự lưu. Nút Nhân bản, Sửa thông tin, ✨ Tìm tài liệu có sẵn (gắn thêm khi kho có bài mới).
- Kế hoạch lưu trên máy và lên Google Sheet nhận điểm (trang tính NoiDungTroChoi, dòng `kehoach-cua-co`) khi cô đăng nhập bằng mật khẩu trang Giáo viên; không cần cập nhật Apps Script. Dòng này ai có link nhận điểm cũng đọc được.
- **Tự thêm tài liệu mới**: mỗi lần mở trang, máy xét lại mọi kế hoạch; tài liệu mới hợp với bài (bộ SlideBox, phiếu, trò chơi, slide zoom, bài ClassLive / Tạo slide / bài cô lưu vào SlideBox) tự được gắn, có nhãn *🆕 Mới* (7 ngày). Máy nhớ những gì đã xét (`kh.daThay`), cái cô gỡ thì không gắn lại. Nút ✨ Tìm tài liệu có sẵn để cô bấm chủ động.
- Mục 🎭 Slide lấy cả bộ slide SlideBox của bài. Trong SlideBox, nút **🗓️ Kế hoạch dạy học** mở kế hoạch của bài (`kehoach/#/moi?nhom=…&ten=…`: có rồi thì mở, chưa có thì tạo mới điền sẵn).
- Link mở thẳng: trò chơi `trochoi/#/tro/<trò>/<bộ>` (chọn sẵn bộ), ClassLive `classlive/#/gv/batdau/<mã bài>`, Tạo slide `taoslide/?bai=<mã bài>`.

## SlideBox – Kho slide bài giảng
Trang: **https://ptn1095.github.io/PhieuTuongTac/slidebox/** (có trong CoThuyTools).
- Chọn môn – lớp (Tin học 3–9, Công nghệ 3–5, **Chuyên đề**: Scratch, Minecraft, Chuyên đề khác – lấy từ `baigiang/clicklearning`, `clicklearn-da3`, `minecraft3d`, `bangtinh`) → chọn bài. Mỗi bài: **bìa** (dòng *Thứ … ngày … tháng … năm …* để cô điền, tên môn, tên bài chữ to), **Nội dung chính**, mỗi mục một slide (số thứ tự, tên mục, ghi nhớ chính), slide cuối: tiểu học *Tắt máy – Đẩy ghế – Xếp hàng – Chào cô*; THCS *Tắt máy – Cất máy đúng nơi quy định – Đọc lại bài cũ*.
- Nội dung lấy từ các bài giảng ClickLearn / Công nghệ vui của cô (tên hoạt động + phần ghi nhớ); bài chưa có bài giảng soạn tay trong `slidebox/noidung/soantay.mjs`.
- **Ghi chú** (Notes trong PowerPoint) ghi tài nguyên **có sẵn** (slide zoom, phiếu tương tác, bộ trò chơi, số câu ngân hàng, câu hỏi nhanh kèm đáp án) và **chưa có sẵn / cô tự chuẩn bị**. Tự cập nhật mỗi lần đăng web.
- Nút: ▶ Trình chiếu, 🪐 Prezi, ⬇ Tải PowerPoint, ✏️ Sửa thêm (mở bài trong Tạo slide). Đổi phong cách, bộ màu (nhớ theo từng lớp). Tab **🪄 Tạo slide từ giáo án** mở công cụ Tạo slide.
- **Mỗi bài một phong cách**: các bài lần lượt đi hết 23 phong cách, hết vòng thì đổi bộ màu, không bài nào trùng kiểu. Cô đổi kiểu bài nào thì máy nhớ riêng bài đó (nút ↺ Kiểu mặc định để trả lại).
- **Bài cô tự tạo**: ở Tạo slide từ giáo án, bấm **📦 Lưu vào SlideBox** → chọn môn – lớp. Bài hiện ở mục *Bài cô tự tạo* của lớp đó (đã đăng nhập ClassLive: lưu trên mạng, đánh dấu `deck.slidebox` trong bảng `ts_decks`; chưa đăng nhập: lưu trên máy). Có nút Gỡ khỏi SlideBox.
- **⬆ Tải bài có sẵn lên**: file PowerPoint (.pptx) trong máy hoặc link Google Slides → chọn môn, lớp / chủ đề → lưu lên mạng (cần đăng nhập ClassLive; bảng `ts_decks`, `deck.slidebox.loai` = `pptx` / `gs`). PowerPoint được đọc thành slide SlideBox (dùng `taoslide/js/docpptx.js`); ảnh trong bài cất ở kho tệp `slides/<uid>/slidebox/anh/` (kho dữ liệu chỉ giữ link, đỡ tốn chỗ); file gốc cất ở `slides/<uid>/slidebox/` (`deck.gocFile`, nút ⬇ File gốc). Google Slides (`deck.gslide.url`) hiện khung xem nhúng, ▶ Trình chiếu mở `/present`, ⬇ Tải PowerPoint dùng `/export/pptx`.
- **PowerPoint tải lên hiện đúng bản gốc**: bài có `deck.gocFile` mở bằng trình xem Microsoft (`view.officeapps.live.com/op/embed.aspx?src=<link file gốc>`), giữ nguyên thiết kế, hiệu ứng; ▶ Trình chiếu = toàn màn hình; ⬇ Tải PowerPoint = file gốc. Nút 🪄 Xem kiểu SlideBox chuyển sang bản máy đọc (`deck.slides`, đổi phong cách, Prezi) – file gốc không đổi. 🎬 Sang ClassLive chọn *Giữ nguyên hình từng slide*: cần PDF → trợ lý Google `tools/DoiPdf.gs` (cô cài 1 lần, link /exec lưu ở cấu hình SlideBox `troLyPdf`) đổi PowerPoint → Google Slides → PDF, cất PDF vào kho tệp bằng phiên đăng nhập của cô; nhớ ở `deck.pdfFile` để lần sau dùng lại. Hoặc cô tự chọn file PDF. ClassLive nhận mục `{type:'pdfAll', src, sau:{<trang>:[câu hỏi]}}`, tự tách thành từng trang PDF và chèn câu hỏi ngay sau trang tương ứng. Ô *✨ Tự thêm 1 câu trắc nghiệm sau mỗi trang*: slide đã có câu hỏi thì dùng câu đó; chưa có thì lấy câu hợp nhất trong ngân hàng câu hỏi của môn – lớp (`nganhang/kho`, phải trùng từ khoá với tên mục và nội dung); không có câu hợp thì máy tự soạn “Ý nào thuộc phần …?” (đáp án từ slide đó, phương án nhiễu từ slide khác, `from: 'tu-soan'`).
- **Video**: trong ⬆ Tải bài / video có sẵn lên, chọn 🎬 Video rồi dán link YouTube hoặc Google Drive (`deck.video.url`, `slidebox.loai = 'video'`). Chỉ lưu link (không tải file video lên kho, vì gói miễn phí chỉ có 1 GB kho tệp và khoảng 5 GB lượt tải mỗi tháng). Xem nhúng trong SlideBox, ▶ Trình chiếu là toàn màn hình.
- **Thư mục + Thùng rác**: cô tạo thư mục trong từng môn – lớp, kéo thẻ bài thả vào thư mục (hoặc nút 📁 trên thẻ). 🗑 Xoá (trên thẻ, trong trang xem, hoặc kéo thả vào Thùng rác) → nằm trong Thùng rác 90 ngày (hiện chung ở trang `thungrac/`), khôi phục được; quá 90 ngày tự xoá hẳn (bài có sẵn: ẩn hẳn, có nút hiện lại; bài làm ở Tạo slide: chỉ bỏ khỏi SlideBox; PowerPoint / Google Slides / video tải lên: xoá cả bài và tệp). Lưu ở `localStorage.slidebox_cauhinh` và lên mạng: một dòng `ts_decks` có `nguon = 'cauhinh-thumuc'` (khoá `slidebox`; ClassLive dùng khoá `classlive` cho thư mục bài giảng). Dòng này bị lọc khỏi Bài đang làm và Kế hoạch dạy học.
- **🎬 Sang ClassLive**: bìa, Nội dung chính, mỗi mục một trang chữ, ngay sau là câu hỏi trắc nghiệm của mục (`cau`; bài không có thì lấy `cauNH` từ ngân hàng câu hỏi), cuối là slide kết thúc. Gửi qua `localStorage.nganhang_classlive` (`nguon: 'SlideBox'`), ClassLive tự tạo bài giảng mới.
- Dựng lại: `node tools/build_slidebox.mjs`.

## Khảo sát học sinh

Trang: **https://ptn1095.github.io/PhieuTuongTac/khaosat/** (có trong CoThuyTools, mục Chấm điểm & nhận xét, biểu tượng bảng tích).

- **Đang tạm tắt phiếu của học sinh** (từ 25/12/2026, theo ý cô): học sinh không gặp phiếu nào, điểm và chứng nhận hiện ngay; trang tổng hợp và kết quả cũ giữ nguyên. Bật lại: đổi `BAT_KHAO_SAT` thành `true` ở `classlive/js/demks.js` (ClassLive) và `assets/js/khaosat-cn.js` (sau giấy chứng nhận). Hai bài thử `kiem_tra_phieukhaosat.js`, `kiem_tra_chungnhan.js` thêm `BAT=1` phía trước để thử lúc bật. Các mục dưới đây mô tả lúc bật.
- Hai nguồn, chọn ở đầu trang: **Buổi ClassLive** và **Bài tự học có chứng nhận**.
- **Bài tự học có chứng nhận** (mọi bài ClickLearn, slide zoom, bài cô tự tạo): học sinh bấm ⬇ Tải ảnh giấy chứng nhận thì phiếu Thất vọng – Vui – Tuyệt vời hiện ra; Thất vọng phải nêu lý do và cách cải thiện. Bộ dùng chung `assets/js/khaosat-cn.js` (`KhaoSatCN.mo`), lưu ở bảng `khaosat_cn`: **cần chạy `khaosat/supabase.sql` một lần**. Chưa chạy hoặc mất mạng thì phiếu giữ trên máy học sinh, lần mở bài sau tự gửi lại.
- **Mỗi lần làm bài chỉ cấp một giấy chứng nhận, đúng một tên**; muốn giấy tên khác phải làm lại từ đầu. Không thêm lại nút Sửa tên. Thử: `node tools/kiem_tra_chungnhan.js <thư-mục-ảnh>`.
- **Loại một buổi**: bảng Theo buổi có nút *Loại* (bỏ cả buổi, mọi mức, khỏi số liệu và Excel), mục *Buổi đã loại* ở cuối trang có nút *Lấy lại*. Lưu ở cấu hình `khaosat` của cô (`loai`), không đụng phiếu gốc. Buổi loại sẵn theo lời cô: `LOAI_SAN` trong `khaosat/khaosat.js`.
- ClassLive: chỉ đọc phiếu, không sửa, tổng hợp phiếu khảo sát cuối giờ của mọi phiên ClassLive (bảng `participants`, cột `sv_*`), không cần chạy thêm SQL. Bỏ qua phiên đang ở Thùng rác và phiên chưa có em nào trả lời.
- Lọc theo lớp, thời gian; xem theo tuần, theo lớp, theo buổi; góp ý của các em; ẩn tên học sinh; tải Excel.
- Thử: `node tools/kiem_tra_khaosat.js <thư-mục-ảnh>`.

## Thùng rác chung

- Trang `thungrac/`: mọi thứ cô xoá ở CoThuyTools nằm đây 90 ngày, lấy lại được; quá 90 ngày tự xoá hẳn (dọn khi cô mở một trang CoThuyTools, không chạy ngầm).
- Bộ dùng chung `assets/js/thungrac.js`: `ThungRac.them({ loai, ten, phu, ids, du })` cất vào thùng rác TRƯỚC rồi mới gỡ khỏi chỗ cũ; `ThungRac.chon({...})` thêm nút "☑ Chọn để xoá" và thanh xoá ở góc. Loại mới: khai trong `LOAI`, viết cách lấy lại trong `LAY` (và `HET` nếu xoá hẳn phải xoá thêm tệp).
- Nơi cất: mỗi mục một dòng `ts_decks` có `nguon = 'thungrac'`, không cần chạy thêm SQL. Chưa đăng nhập thì nằm ở `localStorage.ctt_thungrac`, đăng nhập xong tự đưa lên mạng. Mục `rieng: true` (lớp tự tạo, sơ đồ chỗ ngồi, việc cần làm, giấy nhớ) chỉ nằm trên máy. Phiên và bài giảng ClassLive vẫn ở bảng cũ, chỉ ẩn cho tới khi xoá hẳn.
- Thử: `node tools/kiem_tra_thungrac.js <thư-mục-ảnh> [tên chức năng]`.

## Môn – khối – bài cô tự thêm
- Bộ dùng chung `assets/js/danhmuc.js` (`window.DanhMuc`): nút ＋ Thêm môn / khối / bài ở Ngân hàng câu hỏi, Tạo phiếu, SlideBox, Tạo slide, Kế hoạch dạy học, Góc trò chơi. Thêm một chỗ, mọi chỗ khác đều thấy; Góc trò chơi và ClassLive lấy câu hỏi được từ cả câu cô tự thêm (`DanhMuc.gopKho`).
- Nơi lưu: `localStorage.ctt_danhmuc` và dòng `danhmuc-cua-co` ở trang tính NoiDungTroChoi (cần mật khẩu trang Giáo viên để ghi; ai có link nhận điểm cũng đọc được).
- Trang mới có ô chọn môn / khối / bài: gắn `danhmuc.js` sau `thungrac.js`, lấy danh sách bằng `DanhMuc.dsMon()`, `dsKhoi(mon)`, `dsBai(mon, khoi)`, `nhom()`; nút thêm gọi `DanhMuc.mo({ loai, mon, khoi, xong })`; gọi `DanhMuc.tai()` khi mở trang. Không viết cứng danh sách môn, khối.
- Trang học sinh tự có thêm ô khối mới khi khối đó có phiếu đã giao.
- Thử: `node tools/kiem_tra_thungrac.js <thư-mục-ảnh> Môn`.

## Góc trò chơi
Trang: **https://ptn1095.github.io/PhieuTuongTac/trochoi/** (có trong CoThuyTools).
- Trang chủ có hai cách chọn: **🎮 Chọn theo trò chơi**, hoặc **📚 Chọn theo nội dung bài học** (Công nghệ 3–5, Tin học 3–9, chuyên đề Scratch, MakeCode Minecraft) → hiện các trò có sẵn bộ cho nội dung đó, kèm số bộ, và các trò dùng cho mọi khối.
- **Thư viện mẫu**: mỗi trò có sẵn bộ theo từng khối và Scratch (gắn nhãn *Thư viện*). Ở màn chọn bộ, cô lọc theo khối hoặc gõ tên bài để tìm; nút ⧉ chép bộ ra để sửa thành bộ của cô. Bộ Nghiêng đầu, Tìm từ, Ô chữ, Mật thư, Lật thẻ tự tạo lại từ ngân hàng câu hỏi mỗi lần đăng web; bộ Lật thẻ hình, Sắp xếp, Đuổi hình, Hình biến mất soạn tay trong `trochoi/js/thuvien-tay.js`.
- Danh sách bộ: lọc theo **khối** và **chủ đề** (máy tự đoán chủ đề theo tên, nội dung bộ), ô tìm theo tên bài; mỗi bộ hiện vài từ khoá / câu đầu, nút **👁 Xem** mở toàn bộ nội dung. Bấm **☆** để đánh dấu bộ hay dùng: bộ đó luôn lên đầu. Trên trang chủ cũng bấm ☆ ở góc thẻ để đánh dấu trò hay dùng. Sao lưu trên máy; cô đăng nhập thì lưu cả lên Google Sheet (dòng `trochoi-sao` ở trang tính NoiDungTroChoi) nên máy khác cũng thấy.
- Khi soạn / sửa bộ, cô có thể tích **📂 Xếp bộ này vào kho** rồi chọn khối lớp, chủ đề (lưu trong nội dung bộ: `_nhom`, `_cd`); không tích thì bộ chỉ nằm ở mục *Của cô*.
- **Một bộ dùng cho nhiều trò**: trong hộp 👁 Xem, mục **🔁 Dùng nội dung này cho trò khác** tạo bộ mới cho Nghiêng đầu, Tìm từ, Ô chữ, Mật thư, Lật thẻ hoặc Đuổi hình từ các câu hỏi – đáp án của bộ (`trochoi/js/doitro.js`).
- **📊 Kết quả** (ở Lượt chơi đang mở và Lịch sử chơi): bảng học sinh theo điểm cao nhất, câu / từ cả lớp hay sai, lọc theo lớp, **⬇ Xuất Excel** (.xlsx 3 trang tính). Câu sai được ghi cuối cột chi tiết dạng ` • Sai: …; …` (trò Nghiêng đầu, Tìm từ, Ô chữ, Mật thư, Đuổi hình).
- Chơi trên máy cô: chọn trò → chọn bộ câu, mức độ, lớp và tên học sinh (hoặc *Cả lớp*, không lưu điểm) → **Bắt đầu**.
- Giao cho cả lớp: chọn trò → **Giao link cho học sinh** (có mã QR). Học sinh nhập họ tên, chọn lớp rồi chơi.
- Mỗi lần giao link là một **lượt chơi**. Phần **📜 Lịch sử chơi** dưới mỗi trò liệt kê các lượt (thời gian mở / kết thúc, các lớp đã chơi, số em, điểm TB) và các buổi chơi trên máy cô; nút **⏹ Kết thúc lượt chơi** khoá link đó.
- Điểm (thang 10) ghi vào trang tính **TroChoi** của Google Sheet nhận điểm; cô xem ở trang Giáo viên → thẻ **🎮 Góc trò chơi**.
- Bộ câu cô tự soạn (nút **Soạn bộ mới**) lưu ở trang tính **NoiDungTroChoi**. Cần mã `tools/NhanDiem.gs` bản mới: dán lại vào Apps Script → Triển khai → Quản lý triển khai → Chỉnh sửa → Phiên bản mới → Triển khai (link nhận điểm giữ nguyên).
- Nút **📚 Lấy từ Ngân hàng câu hỏi** (trò Nghiêng đầu, Tìm từ khoá, Ô chữ, Giải mật thư, Lật thẻ): chọn môn, khối, bài (đề cương ôn tập học kì xếp đầu) → máy tự đổi câu thành bộ của trò.
- Học sinh mở link trên máy đã nhớ tên thấy lời chào và nút **🔄 Đổi tên – Lớp** (bạn khác dùng chung máy); tên nhớ chung cho mọi trò.
- Cô đăng nhập thì trang chủ hiện **📜 Lượt chơi đang mở** của mọi trò: xem lớp nào đang chơi, mở lại link, kết thúc từng lượt hoặc **⏹ Kết thúc tất cả**.
- *Lật thẻ*: cô chọn **số cặp thẻ** (4–12, hoặc theo mức độ); số cặp đi kèm link giao cho học sinh.
- Nền màn chơi: pastel loang màu, hình máy tính, chuột, bàn phím, bút, sách và chữ CoThuyTin trắng mờ (`trochoi/nen.svg`).
- Trò *Nghiêng đầu* dùng webcam, nhận diện ngay trên máy (MediaPipe), không gửi hình đi đâu. Không có webcam thì chơi bằng phím A/D, ←/→.

## Ngân hàng câu hỏi
Trang: **https://ptn1095.github.io/PhieuTuongTac/nganhang/** (có trong CoThuyTools).
- Kho sẵn hơn 2.300 câu Tin học, Công nghệ khối 3–9: gom từ các bài giảng zoom, phiếu, bộ câu ClassLive của cô, cộng câu soạn sẵn theo SGK Kết nối tri thức (Đúng/Sai 4 ý theo Công văn 7991, Điền từ, Ghép cặp). Mỗi lần đăng web, bộ tự động gom lại câu mới.
- Mức độ: Biết – Hiểu – Vận dụng (tiểu học hiện Mức 1 – 2 – 3). Câu gom từ bài giảng / phiếu do máy đoán mức, cô bấm ✏️ để sửa.
- **Nhập câu hỏi**: tải mẫu Excel hoặc Word, soạn theo mẫu rồi tải lên (Excel, Word, PDF có chữ, hoặc dán chữ). Máy đọc ngay trên trình duyệt, không gọi AI, không tốn token.
- Câu cô thêm / sửa / ẩn / ⭐ lưu ở máy và lên Google Sheet nhận điểm (trang tính NoiDungTroChoi, dòng `nganhang-cua-co`) khi cô đăng nhập bằng mật khẩu trang Giáo viên. Không cần cập nhật Apps Script. Lưu ý: dòng này ai có link nhận điểm cũng đọc được (giống bộ câu trò chơi).
- **Câu có ảnh**: trong hộp ✏️ / ➕ bấm "🖼️ Thêm ảnh" (hoặc dán Ctrl+V) cho câu hỏi và cho từng lựa chọn A–D; nhập Word có ảnh cũng được (mẫu Word có ví dụ câu 7–9). Ảnh tự thu nhỏ, giữ trong máy và gửi lên Sheet thành các dòng `nganhang-anh-…` riêng nên máy khác vẫn thấy. Excel / PDF không mang ảnh. Góc trò chơi và SlideBox bỏ qua câu có ảnh; câu Điền từ có ảnh sang được Đuổi hình bắt chữ. (Tuỳ chọn: dán lại `tools/NhanDiem.gs` mới để trang trò chơi không tải các dòng ngân hàng → mở nhanh hơn.)
- **Câu có sẵn kèm ảnh** (`nganhang/soansan/scratch-co-anh.txt`): ảnh PNG / JPG đặt trong `nganhang/anh/<bộ>/`, ghi `[ảnh: anh/…png]` ngay sau câu hỏi hoặc lựa chọn; câu có lựa chọn là ảnh thì thêm `[ảnh live: …]` (ảnh ghép Hình 1, 2… cho ClassLive). Bộ ClassLive có ảnh thì ghi `"anh": true` ở `classlive/bocauhoi/danhsach.json`.
- **Phóng to ảnh trong ClassLive** (`classlive/js/phongto.js`): bấm vào ảnh hoặc nút kính lúp ở góc ảnh; cô chuyển câu thì tự đóng. Thử: `node tools/kiem_tra_anhclasslive.js <thư-mục-ảnh>`.
- **Tạo đề kiểm tra**: chọn bài, số câu theo dạng × mức độ, điểm mỗi câu, số mã đề → bốc câu, đảo câu, đảo A/B/C/D → tải Word (.docx, có ảnh) các mã đề, Word đáp án (kèm bảng số câu theo mức độ), hoặc In / Lưu PDF.
- Chọn câu → **Sang ClassLive** (thành bài giảng mới, mang cả ảnh: lựa chọn là ảnh được ghép vào ảnh câu hỏi, ghi Hình 1, 2…; câu 5 lựa chọn bớt một lựa chọn sai vì ClassLive có A–D), **Sang Góc trò chơi** (Nghiêng đầu, Lật thẻ, Giải mật thư), **Thành phiếu bài tập** (mở GitHub đã điền sẵn `config.json`, cô bấm Commit), **Tải Word / Excel**, **🗑️ Xoá các câu đã chọn** (câu cô thêm bị xoá hẳn, câu có sẵn trong kho thì ẩn đi).
- Thử: `node tools/build_nganhang.mjs` rồi `node tools/kiem_tra_nganhang.js <thư-mục-ảnh>` (đặt `PDFJS_DIR` nếu máy không vào được mạng để thử đọc PDF).

## Tạo phiếu khi chỉ có chat Claude (gói Free)
1. Ở chat claude.ai (đã bật skill **phieu-tuong-tac** và *Code execution*), gửi file Word/PDF → Claude đưa file `config.json`.
2. Trên GitHub: **Add file → Create new file**, tên file `phieu/<tên-phiếu>/config.json`, dán nội dung → **Commit changes**.
3. Bộ tự động (thẻ **Actions**) tự dựng và đăng phiếu sau khoảng 2 phút. ✓ xanh là xong; ✗ đỏ thì bấm vào đọc dòng "LỖI…" và gửi cho Claude.

## Giữ kho Supabase không tạm dừng

`.github/workflows/giu-kho-supabase.yml` 4 tiếng một lần tự đọc nhẹ kho Supabase và ghi giờ vào bảng riêng `giu_kho` (luôn 1 dòng, tạo bằng `tools/supabase/giu-kho.sql`, không đụng dữ liệu khác) để gói miễn phí không bị tạm dừng khi nghỉ dài ngày. GitHub tự tắt lịch nếu kho này không có thay đổi nào trong 60 ngày; bật lại ở tab Actions.

## Danh sách phiếu
<!-- DS_PHIEU -->
| Khối | Môn | Tên phiếu | Lớp | Ngày mở | Hạn nộp | Link |
|---|---|---|---|---|---|---|
| Đội tuyển Tin học | Tin học – Scratch | Giao diện, khung vẽ, sự kiện và tin nhắn (có ảnh) | ĐT Tin - K2, ĐT Tin - K3 | 25/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-giao-dien-su-kien-co-anh/) |
| Đội tuyển Tin học | Tin học – Scratch | Tọa độ sân khấu và lệnh chuyển động | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-toa-do-san-khau-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Video Sensing (Cảm biến video) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-video-sensing-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Sound (Âm thanh) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-sound-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Sensing (Cảm biến) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-sensing-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Operators (Phép toán) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-operators-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh My Blocks (Khối tự tạo) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-my-blocks-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Music (Âm nhạc) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-music-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Motion (Chuyển động) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-motion-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Looks (Hiển thị) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-looks-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Events (Sự kiện) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-events-phieu/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Control (Điều khiển) | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-nhom-lenh-control-phieu/) |
| Đội tuyển Tin học | Scratch – Dự án môn học ĐT K23 | Dự án môn học ĐT K23 – Tiết 6: Hoàn thiện và trình bày | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-dt-k23-t6-hoan-thien/) |
| Đội tuyển Tin học | Scratch – Dự án môn học ĐT K23 | Dự án môn học ĐT K23 – Tiết 5: Trò chơi Tin học | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-dt-k23-t5-tro-choi-tin-hoc/) |
| Đội tuyển Tin học | Scratch – Dự án môn học ĐT K23 | Dự án môn học ĐT K23 – Tiết 4: Trò chơi Tiếng Anh | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-dt-k23-t4-tro-choi-tieng-anh/) |
| Đội tuyển Tin học | Scratch – Dự án môn học ĐT K23 | Dự án môn học ĐT K23 – Tiết 3: Trò chơi Tiếng Việt | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-dt-k23-t3-tro-choi-tieng-viet/) |
| Đội tuyển Tin học | Scratch – Dự án môn học ĐT K23 | Dự án môn học ĐT K23 – Tiết 2: Trò chơi Toán | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-dt-k23-t2-tro-choi-toan/) |
| Đội tuyển Tin học | Scratch – Dự án môn học ĐT K23 | Dự án môn học ĐT K23 – Tiết 1: Màn hình chờ và menu | ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-dt-k23-t1-man-hinh-cho/) |
| Khối 3 | Công nghệ 3 | Kiểm tra cuối học kì I | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | 10/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn3-kiem-tra-cuoi-hk1/) |
| Khối 4 | Công nghệ 4 | Kiểm tra cuối học kì I | 4A1, 4A2, 4A3, 4A4, 4A5, 4A6 | 10/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn4-kiem-tra-cuoi-hk1/) |
| Khối 5 | Công nghệ 5 | Kiểm tra cuối học kì I | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | 10/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn5-kiem-tra-cuoi-hk1/) |
| Khối 9 | Tin học 9 | Ôn tập cuối học kì I (Bài 5, 7, 9A, 10A) | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | 07/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-de-cuong-on-tap-hk1-2026-2027/) |
| Khối 3 | Tin học 3 | Phiếu đánh giá năng lực số (Miền 3) – Học kì 1 | 3A4, 3A5, 3A6 | 01/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/nls3-danh-gia-nang-luc-so-hk1/) |
| Khối 5 | Tin học 5 | Phiếu đánh giá năng lực số (Miền 3) – Học kì 1 | 5A1 | 01/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/nls5-danh-gia-nang-luc-so-hk1/) |
| Khối 3 | Tin học 3 | Phiếu đánh giá năng lực số (Miền 1, 2, 4, 5) – Học kì 1 | 3A4, 3A5, 3A6 | 01/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/nls3-mien-1-2-4-5-hk1/) |
| Khối 5 | Tin học 5 | Phiếu đánh giá năng lực số (Miền 1, 2, 4, 5) – Học kì 1 | 5A1 | 01/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/nls5-mien-1-2-4-5-hk1/) |
| Khối 9 | Tin học 9 | Bài 10a: Hàm COUNTIF – làm trên bảng tính | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | 01/12/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-bai10a-countif-bang-tinh/) |
| Khối 5 | Công nghệ 5 | Bài 6: Sử dụng tủ lạnh | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn5-bai6-su-dung-tu-lanh/) |
| Khối 5 | Công nghệ 5 | Bài 5: Sử dụng điện thoại | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn5-bai5-su-dung-dien-thoai/) |
| Khối 5 | Công nghệ 5 | Bài 4: Thiết kế sản phẩm | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn5-bai4-thiet-ke-san-pham/) |
| Khối 5 | Công nghệ 5 | Bài 3: Tìm hiểu thiết kế | 5A1 | 23/11/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn5-bai3-tim-hieu-thiet-ke/) |
| Khối 5 | Công nghệ 5 | Bài 2: Nhà sáng chế | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn5-bai2-nha-sang-che/) |
| Khối 5 | Công nghệ 5 | Bài 1: Vai trò của công nghệ | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn5-bai1-vai-tro-cua-cong-nghe/) |
| Khối 3 | Tin học 3 | Bài 6: Luyện tập – Khám phá thông tin trên Internet | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | 16/11/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin3-bai6-luyen-tap/) |
| Khối 3 | Công nghệ 3 | Bài 4: Sử dụng máy thu thanh | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/cn3-bai4-may-thu-thanh/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 9: Dự án 2 Hứng trái cây – Điều khiển nhân vật | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet09-hung-trai-cay-dieu-khien/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 8: Dự án 2 Hứng trái cây – Quan sát trò chơi | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet08-hung-trai-cay-quan-sat/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 7: Events & Sensing – Cảm biến và điều khiển bằng bàn phím | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet07-events-sensing/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 5: Dự án 1 Hello Friend – Vòng lặp và chờ đợi | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet05-hello-friend-lap/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 4: Ôn tập khối lệnh – Thay đổi trang phục và hình nền | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet04-on-tap-khoi-lenh/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 1: Ôn tập giao diện Scratch 3.0 | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet01-giao-dien/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 15: Dự án 3 Giải mã mê cung – Cảm biến chạm màu & If – Then – Else | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet15-me-cung-cham-mau/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 14: Dự án 3 Giải mã mê cung – Nhân vật di chuyển trong mê cung | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet14-me-cung-di-chuyen/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 13: Dự án 3 Giải mã mê cung – Giới thiệu dự án | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet13-me-cung-gioi-thieu/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 11: Dự án 2 Hứng trái cây – Phản hồi khi chạm trái cây | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet11-phan-hoi-khi-cham/) |
| Khối 3, Đội tuyển Tin học | Tin học – Scratch lớp 3 | Tiết 10: Dự án 2 Hứng trái cây – Tạo trái cây rơi ngẫu nhiên | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6, ĐT Tin - K2, ĐT Tin - K3 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch3-tiet10-trai-cay-roi-ngau-nhien/) |
| Khối 9 | Tin học 9 | Dự án Vibe Coding: Phiếu cá nhân | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-du-an-vibe-coding/) |
| Khối 9 | Tin học 9 | Bảng tính 6: Ôn tập tổng hợp | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-bang-tinh-6-on-tap/) |
| Khối 9 | Tin học 9 | Bảng tính 5: Hàm IF | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-bang-tinh-5-if/) |
| Khối 9 | Tin học 9 | Bảng tính 4: Hàm SUMIF | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-bang-tinh-4-sumif/) |
| Khối 9 | Tin học 9 | Bảng tính 3: Hàm COUNTIF | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-bang-tinh-3-countif/) |
| Khối 9 | Tin học 9 | Bảng tính 2: Xác thực dữ liệu (luyện thêm) | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-bang-tinh-2-xac-thuc-du-lieu/) |
| Khối 9 | Tin học 9 | Bảng tính 1: Làm quen với Excel | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-bang-tinh-1-lam-quen/) |
| Khối 3 | Tin học 3 | Bài 8: Sơ đồ hình cây. Tổ chức thông tin trong máy tính | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin3-bai8-so-do-hinh-cay/) |
| Khối 5 | Tin học 5 | Bài 7: Thực hành soạn thảo văn bản | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai7-thuc-hanh-soan-thao/) |
| Khối 3 | Tin học 3 | Bài 7: Sắp xếp để dễ tìm | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin3-bai7-sap-xep-de-tim/) |
| Khối 5 | Tin học 5 | Bài 6: Định dạng kí tự và bố trí hình ảnh trong văn bản | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai6-dinh-dang-ki-tu-hinh-anh/) |
| Khối 3 | Tin học 3 | Bài 6: Khám phá thông tin trên Internet | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin3-bai6-kham-pha-internet/) |
| Khối 5 | Tin học 5 | Bài 5: Bản quyền nội dung thông tin | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai5-ban-quyen-noi-dung/) |
| Khối 5 | Tin học 5 | Bài 4: Cây thư mục | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai4-cay-thu-muc/) |
| Khối 5 | Tin học 5 | Bài 16: Từ kịch bản đến chương trình | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai16-tu-kich-ban-den-chuong-trinh/) |
| Khối 3 | Tin học 3 | Bài 16: Công việc của em và sự trợ giúp của máy tính | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin3-bai16-may-tinh-tro-giup/) |
| Khối 5 | Tin học 5 | Bài 15: Sử dụng biểu thức trong chương trình | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai15-su-dung-bieu-thuc/) |
| Khối 3 | Tin học 3 | Bài 15: Công việc được thực hiện theo điều kiện | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin3-bai15-cong-viec-theo-dieu-kien/) |
| Khối 5 | Tin học 5 | Bài 14: Sử dụng biến trong chương trình | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai14-su-dung-bien/) |
| Khối 3 | Tin học 3 | Bài 14: Em thực hiện công việc như thế nào | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin3-bai14-thuc-hien-cong-viec/) |
| Khối 5 | Tin học 5 | Bài 13: Cấu trúc rẽ nhánh | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai13-cau-truc-re-nhanh/) |
| Khối 5 | Tin học 5 | Bài 12: Thực hành sử dụng lệnh lặp | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai12-thuc-hanh-lenh-lap/) |
| Khối 5 | Tin học 5 | Bài 11: Cấu trúc lặp | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai11-cau-truc-lap/) |
| Khối 5 | Tin học 5 | Bài 10: Cấu trúc tuần tự | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin5-bai10-cau-truc-tuan-tu/) |
| Khối 3 | Tin học 3 | Bài 10: Bảo vệ thông tin khi dùng máy tính | 3A1, 3A2, 3A3, 3A4, 3A5, 3A6 | Chưa giao | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin3-bai10-bao-ve-thong-tin/) |
| Khối 5, Đội tuyển Tin học | Tin học – Scratch | Variables – Phần 2: Danh sách (List) | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6, ĐT Tin - K2, ĐT Tin - K3 | 10/11/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-variables-2-danh-sach/) |
| Khối 5, Đội tuyển Tin học | Tin học – Scratch | Variables – Phần 1: Biến nhớ | 5A1, 5A2, 5A3, 5A4, 5A5, 5A6, ĐT Tin - K2, ĐT Tin - K3 | 10/11/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-variables-1-bien-nho/) |
| Đội tuyển Tin học | Tin học – Scratch | Nhóm lệnh Bút vẽ (Pen) | ĐT Tin - K2, ĐT Tin - K3 | 10/11/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/scratch-but-ve-pen/) |
| Khối 9 | Tin học 9 | Công cụ xác thực dữ liệu (Data Validation) | 9A1, 9A2, 9A3, 9A4, 9A5, 9A6, 9A7, 9A8, 9A9, 9A10 | 10/11/2026 | – | [Mở phiếu](https://ptn1095.github.io/PhieuTuongTac/phieu/tin9-xac-thuc-du-lieu/) |
<!-- /DS_PHIEU -->
