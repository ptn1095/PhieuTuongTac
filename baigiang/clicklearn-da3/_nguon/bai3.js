/* ===== BÀI 3 (Tiết 5–6): LẬP TRÌNH BAY HƠI – NGƯNG TỤ ===== */
const META = { key: 'bai3', num: 3, theme: 'samac', ic: '☀️', cd: 3, en: 'Lập trình bay hơi – ngưng tụ',
  title: 'Bài 3. Lập trình bay hơi – ngưng tụ', big: 'Lập trình<br>bay hơi – ngưng tụ',
  st2: 'Tiết 5–6 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Trời nóng quá! Cùng lập trình cho hơi nước bốc lên nào!',
  cert: 'Clicklearn – Dự án 3, Bài 3. Lập trình bay hơi – ngưng tụ', file: 'DA3_Bai3', pass: 8 };
const ILL_T = {
  t1: () => svg(`${vflow([['#FFBF00', 'chờ 1 giây'], ['#FF7F11', 'tính Hơi nước'], ['#1982C4', 'Mây +, Nước −']], 150, 30, 300, 90, 24)}${pillS(40, 320, 520, 54, '#E5383B', 'Lặp lại mãi mãi', 24)}`),
  t2: () => svg(`${thermo(150, 170, 1.6, '#E5383B')}${txt(380, 150, '(T − 25) × 0,2', 34)}${txt(380, 220, '35°C → 2', 34, '#E5383B')}${pillS(40, 320, 520, 54, '#FF7F11', 'Biểu thức tính Hơi nước', 24)}`),
  t3: () => svg(`${sun(150, 150, 60)}${arr(240, 150, 330, 150, O, 7)}<rect x="350" y="120" width="200" height="70" rx="30" fill="#3A8DFF" ${ST}/>${pillS(40, 320, 520, 54, '#2DA44E', 'Nhân vật theo biến', 24)}`),
  t4: () => svg(`${cloud(120, 120, .7)}${cloud(300, 90, .6)}${cloud(460, 140, .7)}${pillS(40, 320, 520, 54, '#8338EC', 'Bản sao (clone)', 26)}`),
  t5: () => svg(`<rect x="60" y="240" width="300" height="60" rx="24" fill="#3A8DFF" ${ST}/>${steam(140, 230, '#90CAF9')}${steam(240, 230, '#90CAF9')}${cloud(420, 110, .8)}${pillS(40, 330, 520, 54, '#1982C4', 'Hơi nước bay lên → mây', 24)}`),
};
const TOPICS = [
  { id: 't1', name: 'Vòng lặp chính', tip: 'Mỗi giây Sân khấu cập nhật mọi biến một lần!',
    html: S4Q(['Viết vòng lặp chính cho <b>Sân khấu</b>: mỗi giây cập nhật các biến.', ''],
      ['Mỗi giây chương trình làm gì?', 'Tính <b>Hơi nước</b>; Lượng mây <b>+</b> Hơi nước; Lượng nước <b>−</b> Hơi nước; Nhiệt độ +1.'],
      ['Vì sao mây tăng bằng nước giảm?', 'Nước <b>không mất đi</b>, chỉ chuyển từ hồ lên mây.'],
      ['Dùng khối <span class="k">forever</span>.', 'Chờ <b>1 giây</b> mỗi vòng.', 'Nước hồ → <b>mây</b>.']),
    quiz: [
      { q: 'Khối giúp mô phỏng cập nhật liên tục là:', o: ['repeat 1', 'forever', 'stop all', 'hide'], a: 1, why: 'forever lặp mãi mãi.' },
      { q: 'Khi có hơi nước, Lượng nước trong hồ:', o: ['Giảm', 'Tăng', 'Không đổi', 'Bằng 100'], a: 0, why: 'Nước bay hơi khỏi hồ.' } ] },
  { id: 't2', name: 'Biểu thức Hơi nước', tip: 'Trời càng nóng, hơi nước càng nhiều!',
    html: S4Q(['Tính Hơi nước = <b>(Nhiệt độ − 25) × 0,2</b> khi Nhiệt độ > 25.', ''],
      ['Nhiệt độ 35°C thì Hơi nước bằng?', '(35 − 25) × 0,2 = <b>2</b>.'],
      ['Nhiệt độ 20°C thì sao?', 'Không lớn hơn 25 nên Hơi nước = <b>0</b>.'],
      ['Dùng khối <span class="k">− và ×</span>.', 'Trong Scratch viết <b>0.2</b>.', 'Nóng hơn → <b>nhiều hơi nước</b>.']),
    quiz: [
      { q: 'Nhiệt độ 30°C, Hơi nước = (30 − 25) × 0,2 =', o: ['5', '0,5', '1', '10'], a: 2, why: '5 × 0,2 = 1.' },
      { q: 'Nhiệt độ 45°C thì Hơi nước bằng:', o: ['4', '2', '20', '0'], a: 0, why: '(45 − 25) × 0,2 = 4.' } ] },
  { id: 't3', name: 'Hồ, Mặt trời, Ánh nắng', tip: 'Nhân vật “nói” bằng hình: to, nhỏ, đổi trang phục!',
    html: S4Q(['Lập trình Nước hồ, Mặt trời, Ánh nắng thay đổi theo biến.', ''],
      ['Kích thước hồ tính thế nào?', 'set size to <b>Lượng nước + 30</b> %: nước ít thì hồ nhỏ.'],
      ['Mặt trời đeo kính khi nào?', 'Khi <b>Nhiệt độ > 32</b>; khi mưa thì buồn ngủ, mờ đi.'],
      ['Hồ to/nhỏ theo <span class="k">Lượng nước</span>.', 'Mặt trời <b>đổi trang phục</b>.', 'Ánh nắng <b>xoay, to</b> theo nhiệt.']),
    quiz: [
      { q: 'Lượng nước = 50 thì kích thước hồ là:', o: ['50%', '80%', '30%', '100%'], a: 1, why: '50 + 30 = 80%.' },
      { q: 'Mặt trời đổi sang trang phục đeo kính khi:', o: ['Đang mưa', 'Nhiệt độ > 32', 'Lượng mây > 70', 'Bấm phím cách'], a: 1, why: 'Trời rất nóng thì đeo kính.' } ] },
  { id: 't4', name: 'Bản sao (clone)', tip: 'Viết code một lần – có cả trăm làn hơi nước!',
    html: S4Q(['Dùng <b>bản sao</b> để tạo nhiều làn hơi nước, nhiều đám mây.', ''],
      ['Ba khối bản sao là gì?', '<b>create clone</b> (tạo), <b>when I start as a clone</b> (chạy), <b>delete this clone</b> (xoá).'],
      ['Vì sao nhân vật gốc phải ẩn?', 'Gốc chỉ là “<b>nhà máy</b>” tạo bản sao, không đứng yên trên sân khấu.'],
      ['Tạo – chạy – <span class="k">xoá</span> bản sao.', 'Nhân vật gốc <b>ẩn</b>.', 'Không xoá → <b>máy chậm</b>.']),
    quiz: [
      { q: 'Khối nào bắt đầu kịch bản của bản sao?', o: ['when flag clicked', 'when I start as a clone', 'when this sprite clicked', 'forever'], a: 1, why: 'Mỗi bản sao chạy từ khối này.' },
      { q: 'Quên “delete this clone” thì:', o: ['Máy chạy nhanh hơn', 'Không có gì', 'Bản sao tích tụ, máy chậm', 'Mất phông nền'], a: 2, why: 'Bản sao không bị xoá sẽ tích tụ.' } ] },
  { id: 't5', name: 'Hơi nước & Mây', tip: 'Hơi nước càng nhiều, bản sao sinh ra càng dày!',
    html: S4Q(['Lập trình Hơi nước bay lên và Mây trôi ngang trên trời.', ''],
      ['Hơi nước tạo bản sao nhanh hay chậm?', 'Chờ <b>1 ÷ Hơi nước</b> giây: hơi nước nhiều thì <b>dày</b> hơn.'],
      ['Mây đổi màu thế nào?', 'Trắng → <b>xám</b> khi Lượng mây > 40 → <b>đen</b> khi mưa.'],
      ['Hơi nước <span class="k">bay lên, mờ dần</span>.', 'Mây <b>trôi, bật mép</b>.', 'tốc độ là <b>biến riêng</b>.']),
    quiz: [
      { q: 'Bản sao hơi nước bị xoá khi:', o: ['Lên tới y > 100', 'Chạm Robot', 'Bấm cờ', 'Nhiệt độ = 0'], a: 0, why: 'Lên tới vùng mây thì xoá.' },
      { q: 'Lượng mây > 40 (chưa mưa), mây mặc:', o: ['Mây trắng', 'Mây đen', 'Mây xám', 'Mặt trời'], a: 2, why: 'Nhiều mây thì chuyển xám.' } ] },
];
const KEY = ['Vòng lặp<br><b>forever</b>.', 'Hơi nước =<br><b>(T − 25) × 0,2</b>.', 'Nhân vật<br><b>theo biến</b>.', 'Tạo – chạy –<br><b>xoá bản sao</b>.', 'Hơi nước bay lên,<br><b>mây trôi</b>.'];
