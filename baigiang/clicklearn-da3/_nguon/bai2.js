/* ===== BÀI 2 (Tiết 3–4): DỰNG SÂN KHẤU & TẠO BIẾN ===== */
const META = { key: 'bai2', num: 2, theme: 'go', ic: '🎭', cd: 2, en: 'Dựng sân khấu & tạo biến',
  title: 'Bài 2. Dựng sân khấu & tạo biến', big: 'Dựng sân khấu<br>& tạo biến',
  st2: 'Tiết 3–4 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Chào nhà thiết kế nhí! Hôm nay mình dựng sân khấu cho Giọt Nước!',
  cert: 'Clicklearn – Dự án 3, Bài 2. Dựng sân khấu & tạo biến', file: 'DA3_Bai2', pass: 8 };
const ILL_T = {
  t1: () => svg(`${stageB(40, 30, 340, 250, `${sun(320, 70, 24)}${tree(90, 200, .45)}${mountain(260, 210, .6)}`)}${pillS(400, 90, 170, 50, '#2DA44E', 'Phông nền', 22)}${pillS(40, 330, 520, 54, '#1982C4', 'Tải phông nền lên', 24)}`),
  t2: () => svg(`${sprite(150, 170, .9)}${cloud(400, 140, .7)}${pillS(40, 330, 520, 54, '#FF7F11', 'Tải nhân vật .sprite3', 24)}`),
  t3: () => svg(`${grid(40, 30, [['Giọt vui', 'Giọt nóng'], ['Giọt lạnh', 'Giọt rơi']], 260, 110, 26)}${pillS(40, 300, 520, 54, '#8338EC', '1 nhân vật – nhiều trang phục', 22)}`),
  t4: () => svg(`<rect x="150" y="60" width="300" height="200" rx="20" fill="#FFD166" ${ST}/>${txt(300, 140, 'Nhiệt độ', 40)}${txt(300, 210, '20', 56, '#E5383B')}${pillS(40, 320, 520, 54, '#FF7F11', 'Biến = chiếc hộp có tên', 24)}`),
  t5: () => svg(`${sblock(120, 60, 360, '#FFBF00', 'khi bấm cờ xanh', 22)}${sblock(120, 116, 360, '#FF8C1A', 'đặt Nhiệt độ thành 20', 22)}${sblock(120, 172, 360, '#FF8C1A', 'đặt Lượng nước thành 80', 22)}${pillS(40, 300, 520, 54, '#2DA44E', 'Khởi tạo giá trị ban đầu', 24)}`),
};
const TOPICS = [
  { id: 't1', name: 'Phông nền', tip: 'Tên phông nền phải đúng y hệt, code mới tìm thấy!',
    html: S4Q(['Tải 2 phông nền <b>Trời nắng</b> và <b>Trời mưa</b> vào Scratch.', ''],
      ['Tải phông nền ở đâu?', 'Nút <b>Chọn một phông nền</b> → <b>Tải phông nền lên</b>.'],
      ['Vì sao phải đặt tên đúng?', 'Khối <b>switch backdrop to</b> tìm phông theo <b>tên</b>.'],
      ['Có 2 phông: <span class="k">Trời nắng, Trời mưa</span>.', 'Đặt tên <b>chính xác</b>.', 'Xoá phông trắng thừa.']),
    quiz: [
      { q: 'Dự án cần mấy phông nền?', o: ['1', '2: Trời nắng và Trời mưa', '5', 'Không cần'], a: 1, why: 'Đổi phông khi mưa và khi tạnh.' },
      { q: 'Tên phông nền sai chính tả sẽ:', o: ['Chạy đúng bình thường', 'Máy tự sửa', 'Code không đổi được phông', 'Phông tự đổi màu'], a: 2, why: 'Khối đổi phông tìm theo tên.' } ] },
  { id: 't2', name: 'Nhân vật .sprite3', tip: 'Giữ Ctrl để chọn nhiều nhân vật một lúc!',
    html: S4Q(['Tải bộ nhân vật 3D (.sprite3) và xếp theo storyboard.', ''],
      ['Tải nhiều nhân vật cùng lúc thế nào?', '<b>Tải nhân vật lên</b>, giữ <b>Ctrl</b> chọn nhiều file → Mở.'],
      ['Nhân vật nào ban đầu ẩn?', '<b>Mây, Hơi nước, Hạt mưa, Tia sét</b> – chỉ hiện bản sao / khi mưa.'],
      ['File <span class="k">.sprite3</span> giữ đủ trang phục.', 'Xếp vị trí theo <b>x, y</b>.', 'Đặt tên nhân vật <b>đúng</b>.']),
    quiz: [
      { q: 'Đuôi tệp của một nhân vật Scratch là:', o: ['.sprite3', '.docx', '.mp3', '.pptx'], a: 0, why: 'Nhân vật xuất ra có đuôi .sprite3.' },
      { q: 'Nhân vật nào ẩn lúc bắt đầu?', o: ['Robot', 'Ngọn núi', 'Mặt trời', 'Hạt mưa'], a: 3, why: 'Hạt mưa chỉ xuất hiện khi mưa.' } ] },
  { id: 't3', name: 'Trang phục', tip: 'Đổi trang phục giúp nhân vật “biểu cảm” theo thời tiết!',
    html: S4Q(['Mở thẻ <b>Trang phục</b> của Giọt Nước, Mặt trời, Mây, Robot.', ''],
      ['Giọt Nước có những trang phục nào?', '<b>Giọt vui, Giọt nóng, Giọt lạnh, Giọt rơi</b>.'],
      ['Khi mưa, Mây mặc trang phục nào?', '<b>Mây đen</b> (ít mây: trắng, nhiều mây: xám).'],
      ['1 nhân vật – <span class="k">nhiều trang phục</span>.', 'Trang phục theo <b>trạng thái</b>.', '<b>Không đổi tên</b> trang phục.']),
    quiz: [
      { q: 'Khi Giọt Nước bay hơi, nên dùng trang phục:', o: ['Giọt rơi', 'Giọt nóng', 'Giọt lạnh', 'Mây đen'], a: 1, why: 'Bay hơi do nóng.' },
      { q: 'Mây có mấy trang phục trong dự án?', o: ['1', '2', '3: trắng, xám, đen', '5'], a: 2, why: 'Trắng, xám, đen.' } ] },
  { id: 't4', name: 'Biến chung & biến riêng', tip: 'Biến chung như bảng lớp, biến riêng như vở của em!',
    html: S4Q(['Tạo các biến: Nhiệt độ, Hơi nước, Lượng mây, Lượng nước, Mưa…', ''],
      ['Biến chung khác biến riêng thế nào?', 'Chung: <b>mọi nhân vật</b> dùng. Riêng: <b>chỉ 1 nhân vật</b> dùng.'],
      ['Vì sao tốc độ của Mây là biến riêng?', 'Để <b>mỗi bản sao</b> mây có tốc độ <b>khác nhau</b>.'],
      ['Biến = <span class="k">hộp có tên</span>.', 'Nhiệt độ hiện <b>thanh trượt</b> 0–45.', 'tốc độ, Độ nóng là <b>biến riêng</b>.']),
    quiz: [
      { q: 'Biến dùng chung cho mọi nhân vật chọn:', o: ['Chỉ cho nhân vật này', 'Cho tất cả các nhân vật', 'Biến đám mây', 'Danh sách'], a: 1, why: '“Cho tất cả các nhân vật” là biến chung.' },
      { q: 'Phạm vi thanh trượt Nhiệt độ trong dự án:', o: ['0 – 45', '0 – 1', '100 – 200', '−50 – 0'], a: 0, why: 'Đặt nhỏ nhất 0, lớn nhất 45.' } ] },
  { id: 't5', name: 'Khởi tạo & giới hạn', tip: 'Mỗi lần bấm cờ xanh, mọi thứ bắt đầu lại như nhau!',
    html: S4Q(['Lập trình Sân khấu: <b>khởi tạo</b> giá trị và <b>giữ biến trong giới hạn</b>.', ''],
      ['Khởi tạo những giá trị nào?', 'Nhiệt độ <b>20</b>, Lượng nước <b>80</b>, Lượng mây <b>5</b>, Mưa <b>0</b>, Hơi nước <b>0</b>.'],
      ['Kịch bản giới hạn làm gì?', 'Nếu biến <b>&lt; 0</b> thì đặt 0; nếu <b>quá lớn</b> thì đặt bằng mức cao nhất.'],
      ['Bấm cờ → <span class="k">khởi tạo</span>.', 'Biến không <b>âm</b>, không vượt mức.', 'Robot nói <b>lời chào</b>.']),
    quiz: [
      { q: 'Khi bấm cờ xanh, Nhiệt độ được đặt bằng:', o: ['0', '45', '20', '100'], a: 2, why: 'Giá trị ban đầu là 20°C.' },
      { q: 'Lượng nước = −10, kịch bản giới hạn sẽ:', o: ['Đặt lại thành 0', 'Để nguyên −10', 'Đặt thành 100', 'Dừng chương trình'], a: 0, why: 'Nhỏ hơn 0 thì đặt về 0.' } ] },
];
const KEY = ['Phông <b>Trời nắng,<br>Trời mưa</b>.', 'Tải nhân vật<br><b>.sprite3</b>.', '1 nhân vật –<br><b>nhiều trang phục</b>.', 'Biến <b>chung</b><br>& biến <b>riêng</b>.', '<b>Khởi tạo</b><br>& giới hạn.'];
