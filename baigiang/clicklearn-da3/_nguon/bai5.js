/* ===== BÀI 5 (Tiết 9–10): HOÀN THIỆN & BÁO CÁO ===== */
const META = { key: 'bai5', num: 5, theme: 'mausac', ic: '🏆', cd: 5, en: 'Hoàn thiện & báo cáo',
  title: 'Bài 5. Hoàn thiện & báo cáo', big: 'Hoàn thiện<br>& báo cáo',
  st2: 'Tiết 9–10 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Sắp về đích rồi! Hoàn thiện sản phẩm và tự tin thuyết trình nhé!',
  cert: 'Clicklearn – Dự án 3, Bài 5. Hoàn thiện & báo cáo', file: 'DA3_Bai5', pass: 8 };
const ILL_T = {
  t1: () => svg(`${kbd(150, 110, 1)}${pillS(40, 320, 520, 54, '#FF7F11', 'Phím ↑ ↓ đổi nhiệt độ', 24)}`),
  t2: () => svg(`${pillS(120, 90, 360, 70, '#1982C4', 'HƯỚNG DẪN', 32)}${pillS(120, 190, 360, 70, '#FF7F11', 'LÀM LẠI', 32)}${pillS(40, 320, 520, 54, '#2DA44E', 'Nút bấm cho người dùng', 24)}`),
  t3: () => svg(`${bug(150, 160, 1.3)}${arr(230, 160, 320, 160, O, 7)}${tick(430, 160, 1.4)}${pillS(40, 320, 520, 54, '#E5383B', 'Kiểm thử – sửa lỗi', 26)}`),
  t4: () => svg(`${kid(200, 120, 1.1)}${bubble(290, 60, 260, 90, '#fff', 'Xin chào!', 26)}${pillS(40, 320, 520, 54, '#8338EC', 'Thuyết trình 3 phút', 26)}`),
  t5: () => svg(`${star(300, 150, 90, '#FFD60A')}${pillS(40, 320, 520, 54, '#2DA44E', 'Rubric 10 điểm', 26)}`),
};
const TOPICS = [
  { id: 't1', name: 'Phím & bấm Mặt trời', tip: 'Người dùng thích được điều khiển mô phỏng!',
    html: S4Q(['Thêm cách điều khiển Nhiệt độ bằng <b>bàn phím</b> và <b>chuột</b>.', ''],
      ['Phím mũi tên lên làm gì?', '<b>when up arrow key pressed</b> → change Nhiệt độ by <b>2</b>.'],
      ['Bấm vào Mặt trời thì sao?', '<b>when this sprite clicked</b> → Nhiệt độ <b>+5</b>, nói “Nắng to hơn!”.'],
      ['Phím <span class="k">↑ ↓</span> đổi nhiệt độ.', 'Bấm <b>Mặt trời</b> +5°C.', 'Thanh trượt <b>0–45</b>.']),
    quiz: [
      { q: 'Khối sự kiện khi bấm phím là:', o: ['when key pressed', 'when flag clicked', 'when I receive', 'wait until'], a: 0, why: 'when [phím] key pressed.' },
      { q: 'Bấm vào Mặt trời, Nhiệt độ thay đổi:', o: ['Giảm 5', 'Tăng 5', 'Về 0', 'Không đổi'], a: 1, why: 'change Nhiệt độ by 5.' } ] },
  { id: 't2', name: 'Nút Hướng dẫn & Làm lại', tip: 'Nút bấm + phát tin = tương tác gọn gàng!',
    html: S4Q(['Lập trình nút <b>Hướng dẫn</b> và nút <b>Làm lại</b>.', ''],
      ['Nút Hướng dẫn hoạt động thế nào?', 'Bấm → phát tin <b>Hướng dẫn</b> → Robot nói cách dùng.'],
      ['Nút Làm lại hoạt động thế nào?', 'Bấm → phát tin <b>Làm lại</b> → Sân khấu <b>khởi tạo lại</b> các biến.'],
      ['Nút dùng <span class="k">when this sprite clicked</span>.', 'Kết hợp <b>phát tin</b>.', 'Sản phẩm <b>dễ dùng</b> hơn.']),
    quiz: [
      { q: 'Bấm nút Làm lại, Sân khấu sẽ:', o: ['Đặt lại các biến ban đầu', 'Xoá hết nhân vật', 'Tắt máy', 'Đổi ngôn ngữ'], a: 0, why: 'Nhận tin Làm lại rồi khởi tạo.' },
      { q: 'Ai nói lời hướng dẫn khi bấm nút Hướng dẫn?', o: ['Mây', 'Tia sét', 'Robot', 'Cây'], a: 2, why: 'Robot nhận tin Hướng dẫn.' } ] },
  { id: 't3', name: 'Kiểm thử', tip: 'Tìm ra lỗi là bước tiến – không phải thất bại!',
    html: S4Q(['Kiểm thử theo danh sách trước khi nộp sản phẩm.', ''],
      ['Kiểm tra những gì?', 'Khởi tạo, bay hơi, mây, <b>mưa – tạnh</b>, Giọt Nước, các <b>nút</b>.'],
      ['Máy chạy chậm dần là lỗi gì?', 'Bản sao <b>không được xoá</b> (thiếu delete this clone).'],
      ['Kiểm thử theo <span class="k">checklist</span>.', 'Đổi máy, nhờ <b>bạn dùng thử</b>.', 'Sửa lỗi rồi <b>chạy lại</b>.']),
    quiz: [
      { q: 'Một đám mây đứng yên mãi trên sân khấu, lỗi có thể do:', o: ['Nhân vật gốc chưa ẩn', 'Quên lưu file', 'Thiếu phông nền', 'Âm lượng to'], a: 0, why: 'Mây gốc phải hide.' },
      { q: 'Sau khi sửa lỗi, em cần:', o: ['Tắt máy', 'Chạy thử lại', 'Xoá dự án', 'Đổi tên lớp'], a: 1, why: 'Chạy lại để chắc hết lỗi.' } ] },
  { id: 't4', name: 'Thuyết trình', tip: 'Nói rõ khoa học trước, rồi khoe code nhé!',
    html: S4Q(['Chuẩn bị bài thuyết trình <b>3 phút</b> cho nhóm.', ''],
      ['Bài thuyết trình gồm mấy phần?', 'Giới thiệu – <b>khoa học</b> – <b>lập trình</b> – trình diễn – điều học được.'],
      ['Phần lập trình nên nói gì?', 'Giới thiệu 1 kịch bản em <b>tâm đắc</b>: biến, bản sao hoặc phát tin.'],
      ['<span class="k">3 phút</span>, đủ các phần.', 'Chạy <b>trình diễn</b> sản phẩm.', 'Trả lời câu hỏi của bạn.']),
    quiz: [
      { q: 'Phần “khoa học” trong bài thuyết trình nói về:', o: ['Giá máy tính', 'Các giai đoạn chu trình nước', 'Màu áo nhóm', 'Tên phần mềm'], a: 1, why: 'Giải thích hiện tượng mô phỏng.' },
      { q: 'Thời gian thuyết trình mỗi nhóm khoảng:', o: ['30 giây', '3 phút', '20 phút', '1 tiết'], a: 1, why: 'Mỗi nhóm 3 phút.' } ] },
  { id: 't5', name: 'Đánh giá & tổng kết', tip: 'Góp ý cho bạn: 1 điều thích, 1 lỗi, 1 gợi ý!',
    html: S4Q(['Chơi thử sản phẩm của bạn và chấm theo <b>rubric</b>.', ''],
      ['Rubric có những tiêu chí nào?', 'Khoa học, nhân vật, <b>biến & logic</b>, tương tác, chạy ổn định, thuyết trình.'],
      ['Góp ý cho bạn thế nào?', '<b>1 điều thích</b> ⭐, <b>1 lỗi</b> 🐞, <b>1 gợi ý</b> 💡.'],
      ['Rubric <span class="k">10 điểm</span>.', 'Góp ý <b>tôn trọng</b>.', '<b>Tiết kiệm nước</b> mỗi ngày!']),
    quiz: [
      { q: 'Tiêu chí nhiều điểm nhất trong rubric là:', o: ['Thuyết trình', 'Biến & logic (2,5 điểm)', 'Chạy ổn định', 'Tương tác'], a: 1, why: 'Biến & logic chiếm 2,5 điểm.' },
      { q: 'Vì sao vẫn cần tiết kiệm nước dù nước tuần hoàn?', o: ['Nước sạch dùng được rất ít', 'Vì nước hết ngay', 'Vì nước đắt', 'Không cần tiết kiệm'], a: 0, why: 'Nước ngọt sạch rất hạn chế.' } ] },
];
const KEY = ['Phím <b>↑ ↓</b>,<br>bấm Mặt trời.', 'Nút <b>Hướng dẫn,<br>Làm lại</b>.', '<b>Kiểm thử</b><br>– sửa lỗi.', 'Thuyết trình<br><b>3 phút</b>.', 'Rubric,<br><b>tiết kiệm nước</b>.'];
