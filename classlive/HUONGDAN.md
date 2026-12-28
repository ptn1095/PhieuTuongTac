# ClassLive – Hướng dẫn cho cô

Trang web: https://ptn1095.github.io/PhieuTuongTac/classlive/
Học sinh vào: quét mã QR trên màn chờ (mã phòng tự điền) rồi nhập **họ tên** và **lớp** (máy tự nhớ lớp cho lần sau). Quét lại mã QR là vào thẳng phòng.
Cô bấm **Kết thúc phiên** thì mã phòng, mã QR và link cũ hết hiệu lực: không em nào vào hoặc quay lại phòng được nữa. Em đang ngồi trong phòng lúc đó vẫn xem được điểm và giấy chứng nhận của mình cho tới khi bấm *Về trang chủ*. Lưu ý: chỉ đóng tab hoặc bấm ✕ thì phiên **chưa** kết thúc, học sinh vẫn vào được.

## 1. Dùng thử ngay (không cần cài gì)
Khi chưa kết nối Supabase, ClassLive chạy **chế độ thử trên một máy**: mở 1 tab làm giáo viên, mở thêm vài tab khác làm học sinh để xem toàn bộ luồng. Dữ liệu chỉ nằm trong trình duyệt đó.

## 2. Kết nối Supabase (làm một lần, miễn phí) – để học sinh vào bằng điện thoại thật
1. Vào https://supabase.com → **Start your project** → đăng nhập bằng Google/GitHub.
2. **New project**: đặt tên `classlive`, đặt mật khẩu cơ sở dữ liệu (ghi lại), vùng **Southeast Asia (Singapore)** → **Create**. Chờ khoảng 1–2 phút.
3. Bên trái chọn **SQL Editor** → **New query** → mở tệp `classlive/supabase.sql` trong kho, chép toàn bộ, dán vào → bấm **Run**. Thấy chữ *Success* là xong.
4. Bên trái chọn **Authentication → Sign In / Providers → Email**: tắt **Confirm email** (để đăng ký xong dùng ngay, không cần mở thư xác nhận) → **Save**.
5. Bên trái chọn **Project Settings → API** (hoặc **Data API / API Keys**). Chép hai giá trị:
   - **Project URL** (dạng `https://abcdxyz.supabase.co`)
   - khoá **anon public** (chuỗi dài bắt đầu bằng `eyJ…`, hoặc `sb_publishable_…`)
6. Gửi hai giá trị này cho Claude để điền vào `classlive/cauhinh.js` (hoặc cô tự điền vào `url` và `anonKey`).
   Khoá *anon public* được phép để công khai trên web; **không** gửi khoá *service_role / secret*.
7. Mở trang ClassLive → **Giáo viên** → **Chưa có tài khoản? Đăng ký** bằng email và mật khẩu của cô.

## 3. Soạn bài
- **Bài giảng mới** → **Thêm PDF**: tải tệp slide. Tệp PowerPoint thì mở bằng PowerPoint → *Tệp → Lưu thành → PDF* rồi tải PDF lên (giữ nguyên hình, chữ, màu).
- **Bài slide zoom**: chọn một bài giảng zoom có sẵn của cô (ClickLearn Tin 3–9, Công nghệ vui, Bảng tính, Minecraft, Scratch…). Nút **Nhập câu đố thành slide câu hỏi** chép các câu đố trong bài thành câu hỏi Live.
  Hoặc ở trang chính bấm **Từ bài slide zoom** để tạo nhanh một bài giảng gồm bài zoom + toàn bộ câu đố.
- **Từ bộ câu hỏi soạn sẵn**: ở trang chính bấm thẻ này → chọn bộ (VD *Tin 9 – Ôn tập cuối HKI 2026-2027*, 60 câu, đáp án đặt sẵn) → tự tạo bài giảng gồm trang tiêu đề + câu hỏi. Bộ câu hỏi nằm trong `classlive/bocauhoi/` (thêm bộ mới: thêm tệp .json và một dòng vào `danhsach.json`).
- **Câu hỏi**: chèn sau slide đang chọn. Gõ câu hỏi, 4 lựa chọn, bấm chữ A/B/C/D để chọn đáp án đúng, đặt điểm và thời gian (30 giây, 60 giây, không giới hạn…).
- **Trang chữ**: thêm trang tiêu đề / ghi chú.
- **Ảnh trong câu hỏi và trang chữ**: chọn câu hỏi / trang chữ → ô **Ảnh** → **🖼️ Thêm ảnh** (chọn tệp), hoặc chụp màn hình rồi bấm **Ctrl+V** để dán. Ảnh tự thu nhỏ (cạnh dài tối đa 1280 điểm ảnh, nén WebP, thường 50–200 KB) rồi cất vào **kho tệp Supabase** (cùng chỗ với PDF, thư mục `anh/` của cô); trong bài chỉ giữ đường link nên bài vẫn nhẹ. Câu hỏi: ảnh hiện bên phải câu hỏi trên màn chiếu, dưới câu hỏi trên máy học sinh. Trang chữ: ảnh bên phải nội dung (không có nội dung thì ảnh ở giữa). Nút **Đổi ảnh / Bỏ ảnh**; bỏ ảnh, xoá slide hoặc xoá bài thì ảnh không còn bài nào dùng được xoá khỏi kho tệp.
  Câu hỏi có ảnh ở chế độ **học sinh tự chơi** cần chạy lại `supabase.sql` một lần (máy sẽ nhắc khi cô bấm Bắt đầu Live).
- Nút ↑ ↓ đổi thứ tự, nút nhân đôi, nút thùng rác xoá slide. Bài tự lưu.

### Tạo bộ câu hỏi từ Excel / Word
- Trang **Bài giảng** chia 2 phần: **✨ Tạo mới** (Bài giảng mới • Từ bài slide zoom • Từ bộ câu hỏi soạn sẵn • **Tạo bộ câu hỏi**) và **📚 Bài giảng đã tạo & trình chiếu**.
- **Tạo bộ câu hỏi**: bấm *Mẫu Excel* hoặc *Mẫu Word* để tải tệp mẫu, sửa câu hỏi rồi tải lên (hoặc dán chữ từ Word vào ô). Máy đọc và cho xem trước từng câu; câu thiếu lựa chọn / chưa có đáp án được tô đỏ để cô sửa. Bấm **Tạo bài** là thành bài giảng, sửa tiếp được như bài bình thường.
  - Excel: mỗi dòng một câu – Câu hỏi | A | B | C | D | Đáp án đúng (A/B/C/D) | Giải thích | Điểm | Thời gian.
  - Word: “Câu 1. …” rồi “A. … B. … C. … D. …”; đáp án đúng ghi dòng “Đáp án: B”, hoặc gõ dấu * trước chữ cái (*B.), hoặc in đậm / gạch chân cả lựa chọn đúng; “Giải thích: …” nếu muốn.
- Bài mở nhiều lần (cùng tên, cùng bài zoom / tệp PDF) chỉ hiện **một thẻ**, ghi số lần và ngày giờ đã trình chiếu. Nút thùng rác ở góc ảnh xoá cả các bản đó.

## 4. Dạy Live
1. **Bắt đầu Live** → chọn tuỳ chọn (tự mở câu hỏi, hiện đáp án, thống kê A/B/C/D, **đảo vị trí A/B/C/D**, điểm tốc độ) → **Tạo phòng**.
   **Đảo vị trí A/B/C/D**: mỗi lần tạo phòng, các lựa chọn của từng câu hỏi được xếp lại ngẫu nhiên, đáp án đúng tự đổi theo (chấm điểm, thống kê, báo cáo đều đúng). Bài soạn gốc giữ nguyên. Câu có lựa chọn kiểu *Cả A và B*, *Tất cả các ý trên* thì giữ nguyên thứ tự. Câu đố bên trong bài slide zoom không đảo. Máy nhớ lựa chọn bật / tắt cho lần sau (mặc định bật).
2. Màn chờ hiện **mã phòng**, **mã QR** và **đường link vào lớp** (nút **Chép link** để dán cho học sinh dùng máy tính). Các bạn đồng hành của học sinh đi lại trong khu vườn; học sinh di chuột / chạm để dắt bạn của mình, bấm để nhảy (bấm liên tục thì bạn ấy dỗi: *Không nhảy nữa đâu!*) – màn hình của cô thấy theo. Bấm **Bắt đầu trình chiếu**.
3. Chuyển slide: nút ◀ ▶, phím ← →, Space, hoặc bút trình chiếu. Màn hình học sinh đi theo ngay; học sinh không tự chuyển được.
   Với bài zoom, ▶ đi từng bước trong bài (kể cả hiện dần đáp án trong bảng 4 bước), hết bài mới sang slide tiếp theo.
4. Câu hỏi tự bật khi tới slide câu hỏi hoặc khung đố vui trong bài zoom (hoặc bấm **Mở câu hỏi**). Bảng bên phải cho biết bao nhiêu em đã / chưa trả lời; nút **Xem** để nhìn tỉ lệ A/B/C/D.
5. **Tự hiện đáp án & tự chuyển câu** (bật sẵn, tắt được trong hộp Bắt đầu Live): khi **tất cả học sinh đang trực tuyến đã trả lời**, câu hỏi tự đóng và hiện đáp án. Sau khi hiện đáp án, thanh dưới có nút **Câu hỏi tiếp theo ▶** và **⏸ Dừng ở câu này**; cô không bấm gì thì **2 giây** sau tự sang câu tiếp theo. Bấm *Dừng ở câu này* để giảng thêm, xong bấm *Câu hỏi tiếp theo*.
   **Đảo A/B/C/D cho từng em**: cả lớp cùng một câu nhưng mỗi em thấy thứ tự lựa chọn khác nhau (máy vẫn chấm đúng; màn hình cô giữ thứ tự gốc, thống kê theo thứ tự gốc). Câu có lựa chọn kiểu *Cả A và B* giữ nguyên thứ tự.
   **Tiến hoá**: bạn đồng hành của học sinh cũng tiến hoá như chế độ tự chơi (mỗi chặng 20% số câu trả lời đúng, tính khi câu hỏi đã đóng), có màn chúc mừng; tab **Học sinh** của cô hiện bạn đồng hành theo cấp của từng em.
   **Đúng / sai**: cô công bố đáp án thì trên máy từng em, bạn đồng hành **nhảy tưng tưng** có pháo giấy (*Chính xác!*) hoặc **xìu xuống dưới đám mây mưa** (*Rất tiếc!*) khoảng 2 giây; em chưa trả lời thì không có. Tới lúc tiến hoá thì nhảy mừng xong mới hiện màn tiến hoá. Thử: `node tools/kiem_tra_dungsai.js <thư-mục-ảnh>`.
6. **Đóng câu hỏi** (hoặc hết giờ tự đóng) → hiện đáp án đúng và thống kê cho cả lớp. Khi có câu hỏi, máy học sinh chỉ hiện câu hỏi (ẩn slide). Trong bài zoom, khung đố vui không tự báo đúng / sai mà chờ cô đóng câu hỏi mới hiện đáp án, pháo hoa và số bạn trả lời đúng (mở bài zoom riêng ngoài ClassLive thì vẫn báo ngay như cũ).
   Trong giờ không xếp hạng học sinh; bảng xếp hạng chỉ có khi kết thúc phiên.
7. **Tạm dừng**: màn hình học sinh giữ nguyên, cô có thể đi trước để chuẩn bị; **Tiếp tục** thì các em nhảy tới đúng slide của cô.
8. **Kết thúc phiên** → mở **Báo cáo**: xếp hạng, tổng điểm, số câu đúng / sai / chưa trả lời, tỉ lệ đúng, thời gian trả lời trung bình, chi tiết từng câu; **Tải Excel** hoặc **Tải CSV**. Học sinh thấy điểm và thứ hạng của mình. Em nào đang chơi trò chơi / cờ ca-rô thì trò chơi tự đóng, chuyển sang kết quả; sau khi kết thúc phiên không chơi trò chơi được nữa.

### Chế độ học sinh tự chơi (bài chỉ có câu hỏi, VD bài ôn tập)
- **Bắt đầu Live** → chọn thẻ **🏃 Học sinh tự chơi** (chỉ hiện khi bài gồm câu hỏi và trang chữ, không có PDF / bài zoom). Máy nhớ lựa chọn cho lần sau.
- Tuỳ chọn: cho xem đáp án đúng sau mỗi câu, đảo A/B/C/D, điểm tốc độ, **thời gian mỗi câu** (theo từng câu đã soạn, không giới hạn, 20–60 giây).
- Học sinh vào khu vườn như thường; cô bấm **Bắt đầu – học sinh tự chơi**. Mỗi em tự làm lần lượt từng câu: chạm đáp án → máy chấm ngay (đúng / sai, đáp án đúng) → tự sang câu tiếp (hoặc bấm *Câu tiếp theo*). Hết giờ thì tự sang câu sau.
- **Bạn đồng hành tiến hoá**: mỗi chặng = **20% số câu trả lời đúng** thì lên một cấp: **Sơ sinh → Tiến hoá cấp 1** (tấm khiên 3D bay vòng quanh + lấp lánh) → **cấp 2** (thêm đôi cánh) → **cấp 3** (thêm vòng nền xanh) → **cấp 4** (cánh + vòng nền cầu vồng) → **cấp 5** (cánh + vòng cầu vồng + vương miện, đúng hết). Máy học sinh hiện màn **Chúc mừng** có pháo giấy, tiếng chuông và ghi rõ bạn ấy tiến hoá thế nào. Mỗi phiên mới các em bắt đầu lại từ Sơ sinh. Cấp 4 = đúng 80% = đủ điều kiện giấy chứng nhận.
- Dưới câu hỏi có **dải phong cảnh** (bãi cỏ, cây thuỷ tinh); bạn đồng hành (đã tiến hoá) thỉnh thoảng đi qua đi lại, nhún nhảy; góc phải có thẻ cấp tiến hoá, số sao và *còn mấy câu đúng nữa để tiến hoá*.
- Màn hình cô: **Đường đua tiến hoá** – mỗi em một làn, bạn đồng hành chạy theo số câu đúng, phần xanh nhạt là số câu đã làm; xếp hạng tự đổi chỗ; góc phải báo *“An tiến hoá lên Cấp 3”*. Dưới cùng: số em đã làm xong, tỉ lệ đúng, số em đạt chứng nhận. **Tạm dừng** thì các em chờ, bấm **Tiếp tục** câu đang làm được tính lại giờ.
- **Chủ đề màn hình theo dõi cả lớp**: chọn ở cuối hộp **Bắt đầu Live** (chế độ Học sinh tự chơi), hoặc bấm **🎨 Đổi chủ đề** trên thanh trên cùng bất cứ lúc nào (điểm, tiến độ giữ nguyên). Mặc định là *Đường đua tiến hoá*; có thêm *⛰️ Leo lên đỉnh núi*, *🏝️ Đảo kho báu*, *🌳 Băng qua rừng*, *🚀 Khám phá vũ trụ*, *🏎️ Đua xe tốc độ*, *🐠 Lặn biển sâu* và *🍭 Xứ sở kẹo ngọt*. Bảng bên phải ghi hạng, tên, số câu đúng từng em và phần trăm cả lớp cùng đạt; cả lớp làm xong thì hiện bục nhất nhì ba. Nút 🔊 để tắt / bật tiếng. Máy học sinh đổi theo chủ đề: cảnh nền, thẻ *đang ở trạm nào, còn mấy câu đúng tới trạm sau*, lời chúc khi qua trạm và cảnh đích khi làm xong (không hiện vị trí các bạn khác). Không cần cập nhật máy chủ.
- **Em làm xong sớm**: màn *Em đã làm xong* có nút trò chơi (Bay qua rừng, Đỡ bạn, Cờ ca-rô) để chơi trong lúc chờ, và nút **↻ Chơi lại từ đầu**: kết quả lần vừa làm vẫn được giữ cho cô; em vào lại phòng với tên thêm số (VD *Nguyễn Minh An 2*, lần sau *… 3*) và làm lại từ câu 1. Trên đường đua và trong báo cáo, mỗi lần chơi là một dòng riêng.
- **Kết thúc phiên** như thường: báo cáo, điểm gửi Google Sheet, giấy chứng nhận khi đúng từ 80% (câu chưa làm tính là chưa trả lời).
- Khi có bản mới cần cập nhật máy chủ, trang sẽ báo cô chạy lại tệp `supabase.sql` (xem mục 2, bước 3).

Lịch sử các phiên nằm ở tab **Lịch sử phiên**, mở lại báo cáo bất cứ lúc nào. Mỗi phiên ghi rõ **lớp** (theo lớp học sinh nhập, kèm số em nếu có nhiều lớp) và có ô **📝 ghi chú** nhỏ: bấm vào để mở rộng và viết, bấm ra ngoài là tự lưu và thu gọn lại. Bấm hình **thùng rác** ở cuối dòng để xoá một phiên, hoặc **☑ Chọn để xoá** để xoá nhiều phiên; phiên nằm trong **Thùng rác** 90 ngày, lấy lại được.

## 5. Điểm, Google Sheet và giấy chứng nhận
- Học sinh **chạm vào đáp án là gửi luôn** (không cần bấm Gửi). Chữ câu hỏi và đáp án trên máy học sinh tự thu nhỏ cho vừa màn hình (câu dài vẫn thấy đủ 4 đáp án, không phải kéo xuống), điện thoại xếp đáp án thành một cột; dưới câu hỏi có phong cảnh, bạn đồng hành của em đi qua đi lại (chế độ cô điều khiển thì bạn ấy không tiến hoá).
- **Khảo sát cuối giờ đang tạm tắt**: học sinh thấy điểm và chứng nhận ngay. Kết quả cũ vẫn xem được. Khi bật lại (`BAT_KHAO_SAT` trong `js/demks.js`): làm khảo sát xong mới xem điểm. Phiếu khảo sát có 3 câu trên một màn hình: *Em có hứng thú với buổi học không?*, *Chương trình phần mềm chạy có mượt không?* (chạm 1 trong 3 mặt: 😞 Thất vọng • 😊 Vui • 🤩 Tuyệt vời) và ô *góp ý* (không bắt buộc). Em nào chọn 😞 Thất vọng thì phải viết **lý do** và **cách cải thiện** (mỗi ô ít nhất 3 từ) mới nộp được. Phiếu hiện khi cô kết thúc phiên; chế độ tự chơi thì hiện ngay khi em làm xong câu cuối. Em đã gửi phiếu rồi thì tải lại trang hoặc bấm Chơi lại không phải làm lại.
- Kết quả khảo sát xem ở trang **Báo cáo** → tab **😊 Khảo sát trải nghiệm** (số em đã trả lời, số em chọn từng mặt, tỉ lệ vui hoặc tuyệt vời, góp ý của từng em; em chưa làm ghi *Chưa trả lời*) và trang **Khảo sát** trong tệp Excel. Gom mọi buổi: trang `khaosat/`. Mức 2 (Bình thường) của phiếu trước đây khi xem được tính là Vui, dữ liệu gốc giữ nguyên (`js/demks.js`).
- Nút **🏠 Về trang chủ** nằm trên cùng trang kết quả. Em bấm về trang chủ thì bạn đồng hành của em đi chơi trong khu vườn ở trang chủ (dắt bằng chuột / chạm, bấm để nhảy) như lúc chờ vào lớp.
- Đúng **từ 80% số câu** trở lên: máy học sinh **tự tạo giấy chứng nhận** (cùng khuôn với bài slide zoom vừa học; không có bài zoom thì dùng khuôn ClickLearn Tin 9), có nút Tải ảnh / In. Xếp loại: đúng hết = Xuất sắc tuyệt đối, từ 90% = Xuất sắc, còn lại = Hoàn thành tốt.
- Trang **Báo cáo** của cô có cột Lớp, Điểm 10, Chứng nhận (nút 🎓 Tải giấy chứng nhận của từng em). Kết thúc phiên là **điểm tự gửi về Google Sheet** (chế độ thử thì không gửi):
  - **Bài có slide zoom** → bảng **Bài giảng zoom slide**: trang DuLieu (nguồn `ClassLive`), vào đúng cột của bài zoom đó ở các trang lớp (giữ lần tốt nhất).
  - **Bài khác** (PDF, câu hỏi tự soạn): **lớp 9** → bảng **Nộp bài tập thường xuyên**, trang chấm của lớp (9A1, 9A2…), thêm cột `CL - <tên bài>` ghi điểm thang 10;
    **lớp khác** → bảng **Kết quả Phiếu tương tác**, trang `CL - <tên bài>` (cùng dạng trang phiếu, trang tổng hợp điểm đọc được).
  - Mọi bài: thêm vào trang **ClassLive** của bảng Bài giảng zoom slide – mỗi em mỗi buổi một dòng, có cột **Tuần**, **Tháng**, đúng / sai / chưa trả lời, điểm, hạng, thời gian trả lời, nhận xét.
  - **Nhận xét tuần** (trang `NX tuần …`, tự tạo 6 giờ sáng thứ Hai) và **nhận xét tháng** (`NX tháng …`, ngày 1 hằng tháng) có thêm cột ClassLive: số buổi, điểm TB, tỉ lệ đúng, các bài.
  - Cần dán mã `tools/BaiGiang.gs` bản mới vào Apps Script của bảng Bài giảng zoom slide, chạy `caiDat` một lần, triển khai **Phiên bản mới**. Mã cũ thì trang báo cáo nhắc cô cập nhật.
- Nếu cô đã chạy `supabase.sql` từ bản trước: chạy lại toàn bộ tệp một lần nữa (tệp tự thêm cột Lớp, Bạn đồng hành, tiến độ tự chơi, khảo sát; dữ liệu cũ giữ nguyên). Máy chủ chưa cập nhật thì nút Bắt đầu Live sẽ nhắc cô..
- **Bạn đồng hành & khu vườn chờ**: khi vào lớp, mỗi em chọn lớp → ghi tên → chọn một trái cây, con vật hoặc bông hoa thuỷ tinh (vào rồi không đổi được). Trong lúc chờ cô bấm *Bắt đầu*, màn hình cô và màn hình các em hiện khu vườn: con vật trên cạn đi trên bờ, con vật dưới nước bơi dưới hồ, trái cây và hoa đi cả hai nơi; trên đầu mỗi bạn có tên em. Màn hình cô ghi số học sinh đã vào.
- **Trò chơi lúc chờ**: trong khu vườn chờ, học sinh bấm *🌲 Bay qua rừng* (chạm / bấm chuột / phím cách để bạn đồng hành bay lên, tránh các cột gỗ thuỷ tinh) hoặc *🏓 Đỡ bạn* (bạn đồng hành bay nảy trong khung, di chuột / kéo ngón tay đẩy thanh đỡ cho bạn ấy không rơi), hoặc *⭕ Cờ ca-rô* (bạn đồng hành của em đấu với một bạn đồng hành khác do máy chơi; bàn 3×3 – 3 quân thẳng hàng, hoặc bàn 15×15 – 5 quân thẳng hàng; bàn cờ mở to cả màn hình, có nút ⛶ toàn màn hình; nút *Đổi bạn* để đấu với bạn khác, máy đếm số ván thắng / thua / hoà). Máy nhớ kỉ lục của em. Bạn đồng hành vẫn đi dạo trong vườn phía sau. Cô bấm **Bắt đầu** (cô điều khiển hay học sinh tự chơi đều vậy) là trò chơi tự đóng để vào học.

## 6. Tính điểm
- Đúng: được điểm của câu; sai hoặc không trả lời: 0 điểm. Mỗi em chỉ gửi **một lần** cho mỗi câu.
- Bật **điểm tốc độ**: trả lời đúng ngay lập tức được đủ điểm, chậm dần còn tối thiểu một nửa.
- Mạng học sinh chập chờn: câu trả lời được giữ trong máy và tự gửi lại khi có mạng (nhận trong vòng 20 giây sau khi đóng câu, nếu em đã chọn trước lúc đóng). Tải lại trang không mất phòng.
- Điểm được máy chủ chấm; học sinh không xem được đáp án trước khi cô công bố và không điều khiển được slide.

## Ghi chú kỹ thuật
- Mã nguồn: `classlive/` (trang tĩnh, không cần biên dịch). `js/store.js` (dữ liệu: Supabase hoặc chế độ thử), `js/zoom.js` (nhúng bài zoom trong `baigiang/`), `js/v-*.js` (các màn hình), `supabase.sql` (bảng, quyền, hàm chấm điểm).
- Trạng thái phiên lưu trên máy chủ (bảng `sessions`: mã phòng, slide hiện tại, trạng thái, câu hỏi đang mở…; `participants`, `answers`, `session_questions`). Giáo viên phát thay đổi qua Supabase Realtime, học sinh nhận ngay và tự đối chiếu với máy chủ mỗi 4 giây.
- Gói miễn phí của Supabase đủ cho vài lớp học cùng lúc (khoảng 200 kết nối thời gian thực).
