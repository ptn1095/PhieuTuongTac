/* ===== BÀI 4 (Tiết 7–8): LẬP TRÌNH MƯA & PHÁT TIN ===== */
const META = { key: 'bai4', num: 4, theme: 'tuyet', ic: '🌧️', cd: 4, en: 'Lập trình mưa & phát tin',
  title: 'Bài 4. Lập trình mưa & phát tin', big: 'Lập trình mưa<br>& phát tin',
  st2: 'Tiết 7–8 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Mây nặng hạt rồi! Cùng lập trình cho trời đổ mưa nhé!',
  cert: 'Clicklearn – Dự án 3, Bài 4. Lập trình mưa & phát tin', file: 'DA3_Bai4', pass: 8 };
const ILL_T = {
  t1: () => svg(`${cloud(300, 110, 1.1, '#6C757D')}${rain(220, 200, 7)}${pillS(40, 320, 520, 54, '#1D3557', 'Mây > 70 → MƯA', 26)}`),
  t2: () => svg(`${pillS(60, 80, 220, 60, '#FFBF00', 'broadcast', 24, 0, O)}${arr(290, 110, 360, 110, O, 7)}${pillS(370, 80, 200, 60, '#FFBF00', 'when I receive', 20, 0, O)}${pillS(40, 320, 520, 54, '#FF7F11', 'Phát tin – nhận tin', 26)}`),
  t3: () => svg(`${cloud(300, 100, .9, '#6C757D')}${rain(150, 190, 4)}${rain(330, 200, 4)}<path d="M300 170 L270 240 L300 240 L280 300" fill="none" stroke="#FFD60A" stroke-width="12" stroke-linejoin="round"/>${pillS(40, 330, 520, 54, '#1982C4', 'Hạt mưa & tia sét', 24)}`),
  t4: () => svg(`${tree(150, 200, .8)}${pillS(330, 90, 230, 50, '#2DA44E', 'Nước ≥ 30: tươi', 20)}${pillS(330, 160, 230, 50, '#C77D2B', 'Nước < 30: héo', 20)}${pillS(40, 330, 520, 54, '#8338EC', 'Robot & Cây', 26)}`),
  t5: () => svg(`${hflow([['#FF7F11', 'Hồ'], ['#1982C4', 'Trời'], ['#1D3557', 'Mưa'], ['#2DA44E', 'Hồ']], 160, 22)}${pillS(40, 300, 520, 54, '#3A8DFF', 'Hành trình Giọt Nước', 24)}`),
};
const TOPICS = [
  { id: 't1', name: 'Điều kiện mưa – tạnh', tip: 'Thêm “và Mưa = 0” để chỉ báo mưa một lần thôi!',
    html: S4Q(['Nâng cấp vòng lặp chính: thêm trạng thái <b>mưa</b> và <b>tạnh</b>.', ''],
      ['Khi nào bắt đầu mưa?', 'Khi <b>Lượng mây > 70 và Mưa = 0</b>: đặt Mưa = 1, đổi phông Trời mưa.'],
      ['Khi đang mưa thì sao?', 'Mây <b>−3</b>, nước hồ <b>+3</b>, trời mát dần; mây < 25 thì <b>tạnh</b>.'],
      ['Mây > 70 → <span class="k">mưa</span>.', 'Mây < 25 → <b>tạnh</b>.', 'Dùng <b>và, hoặc</b>.']),
    quiz: [
      { q: 'Điều kiện bắt đầu mưa trong dự án là:', o: ['Lượng mây > 70 và Mưa = 0', 'Nhiệt độ = 20', 'Lượng nước > 70', 'Hơi nước = 0'], a: 0, why: 'Mây đủ nhiều và chưa mưa.' },
      { q: 'Khi đang mưa, Lượng nước trong hồ:', o: ['Giảm 3', 'Tăng 3', 'Không đổi', 'Về 0'], a: 1, why: 'Nước mưa chảy về hồ.' } ] },
  { id: 't2', name: 'Phát tin (broadcast)', tip: 'Như loa phát thanh: ai nghe đúng tên thì hành động!',
    html: S4Q(['Sân khấu phát tin <b>Bắt đầu mưa</b> và <b>Tạnh mưa</b>.', ''],
      ['Khối nào gửi, khối nào nhận?', 'Gửi: <b>broadcast</b>. Nhận: <b>when I receive</b>.'],
      ['Tin gửi cho ai?', 'Gửi cho <b>tất cả</b> nhân vật; ai có khối nhận đúng tên sẽ chạy.'],
      ['<span class="k">broadcast</span> = gửi tin.', '<b>when I receive</b> = nhận tin.', 'Tên tin phải <b>giống hệt</b>.']),
    quiz: [
      { q: 'Khối nhận một thông điệp là:', o: ['broadcast', 'when I receive', 'say', 'wait'], a: 1, why: 'when I receive chạy khi nhận tin.' },
      { q: 'Khi Sân khấu phát tin “Bắt đầu mưa”, Robot:', o: ['Ẩn đi', 'Mặc áo mưa và giải thích', 'Dừng chương trình', 'Đổi phông nền'], a: 1, why: 'Robot nhận tin và thuyết minh.' } ] },
  { id: 't3', name: 'Hạt mưa & Tia sét', tip: 'Hạt mưa chạm hồ thì biến mất – như nước về hồ!',
    html: S4Q(['Lập trình <b>Hạt mưa</b> rơi và <b>Tia sét</b> loé khi Mưa = 1.', ''],
      ['Bản sao hạt mưa xoá khi nào?', 'Khi chạm <b>Nước hồ</b>, <b>Ngọn núi</b> hoặc <b>y < −150</b>.'],
      ['Tia sét xuất hiện ở đâu?', 'Dưới đám mây, tại <b>x_set</b>, <b>y_set − 40</b>.'],
      ['Hạt mưa là <span class="k">bản sao</span>.', 'Dùng khối <b>touching</b>.', 'Sét loé <b>0,1 giây</b>.']),
    quiz: [
      { q: 'Hạt mưa rơi xuống bằng lệnh:', o: ['change y by −6', 'change x by 6', 'turn 15 degrees', 'say Mưa'], a: 0, why: 'y giảm thì đi xuống.' },
      { q: 'Tia sét lấy vị trí đám mây từ biến:', o: ['Nhiệt độ', 'x_set, y_set', 'Mưa', 'tốc độ'], a: 1, why: 'Mây ghi vị trí vào x_set, y_set.' } ] },
  { id: 't4', name: 'Robot & Cây', tip: 'Biến Độ nóng giúp Robot không nói lặp lại mãi!',
    html: S4Q(['Robot thuyết minh theo thời tiết; Cây tươi hay héo theo nước.', ''],
      ['Biến Độ nóng dùng để làm gì?', 'Nhớ Robot <b>đã báo nóng chưa</b> để chỉ nói <b>một lần</b>.'],
      ['Khi nào cây héo?', 'Khi <b>Lượng nước < 30</b> – thiếu nước.'],
      ['Robot <span class="k">nhận tin</span> để nói.', 'Cờ hiệu <b>Độ nóng</b>.', 'Cây cần <b>nước</b> để sống.']),
    quiz: [
      { q: 'Cây chuyển sang trang phục héo khi:', o: ['Lượng nước < 30', 'Đang mưa', 'Nhiệt độ < 10', 'Lượng mây > 70'], a: 0, why: 'Thiếu nước thì cây héo.' },
      { q: 'Biến Độ nóng là biến:', o: ['Chung', 'Riêng của Robot', 'Danh sách', 'Của Sân khấu'], a: 1, why: 'Chỉ Robot dùng.' } ] },
  { id: 't5', name: 'Hành trình Giọt Nước', tip: 'Đợi cho đến khi… giúp Giọt Nước đi đúng lúc!',
    html: S4Q(['Giọt Nước kể hành trình một vòng chu trình.', ''],
      ['Giọt Nước bay lên khi nào?', '<b>wait until Hơi nước > 0</b> → trang phục nóng, <b>glide</b> lên trời.'],
      ['Giọt Nước rơi xuống khi nào?', '<b>wait until Mưa = 1</b> → trang phục rơi, glide về hồ.'],
      ['Dùng <span class="k">wait until</span>.', 'Dùng <b>glide</b> để bay mượt.', 'Đủ 1 <b>vòng tuần hoàn</b>.']),
    quiz: [
      { q: 'Khối giúp Giọt Nước chờ đến lúc mưa là:', o: ['wait 1 seconds', 'wait until Mưa = 1', 'forever', 'hide'], a: 1, why: 'Chờ đúng điều kiện.' },
      { q: 'Trên cao, Giọt Nước mặc Giọt lạnh vì:', o: ['Bị ốm', 'Hơi nước gặp lạnh ngưng tụ', 'Trời mưa', 'Bấm nhầm'], a: 1, why: 'Đó là ngưng tụ.' } ] },
];
const KEY = ['Mây > 70 → <b>mưa</b>;<br>< 25 → tạnh.', '<b>broadcast</b> –<br>when I receive.', 'Hạt mưa, <b>sét</b>.', 'Robot nói 1 lần,<br><b>cây héo/tươi</b>.', '<b>wait until</b><br>+ glide.'];
