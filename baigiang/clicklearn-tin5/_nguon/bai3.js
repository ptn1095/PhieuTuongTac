/* ===== BÀI 3: TÌM KIẾM THÔNG TIN TRONG GIẢI QUYẾT VẤN ĐỀ ===== */
const META = { key: 'bai3', num: 3, theme: 'samac', ic: '🧭', cd: 3, en: 'Tìm kiếm thông tin giải quyết vấn đề',
  title: 'Bài 3. Tìm kiếm thông tin trong giải quyết vấn đề', big: 'Tìm thông tin<br>giải quyết<br>vấn đề',
  st2: 'Chủ đề 3 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Đoàn thám hiểm sa mạc cần thông tin để tìm đường – em giúp nhé!',
  cert: 'Tin học 5 – Bài 3. Tìm thông tin giải quyết vấn đề', file: 'Tin5_Bai3', pass: 8 };

const COVER = () => svgC(`${G(130, 170, 1, `<circle r="80" fill="#fff" ${ST}/><path d="M0 -60 L16 0 L0 60 L-16 0Z" fill="#E5383B" ${ST}/><circle r="10" fill="${O}"/>`)}${[['#FF7F11', '1. Vấn đề'], ['#1982C4', '2. Tìm thông tin'], ['#2DA44E', '3. Giải quyết']].map(([c, t], i) => pillS(270, 50 + i*90, 290, 56, c, t, 24)).join('')}${star(560, 320, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${kid(120, 160, 1)}${bubble(200, 40, 360, 80, '#FFD60A', 'Đi tham quan ở đâu?', 24)}${bus(400, 230, .9)}
    ${pillS(40, 330, 520, 54, '#FF7F11', 'Xác định vấn đề cần giải quyết', 22)}`),
  t2: () => svg(`${[['Đi đâu?', '#FF006E'], ['Đi bằng gì?', '#1982C4'], ['Mang theo gì?', '#2DA44E'], ['Hết bao nhiêu tiền?', '#8338EC']].map(([t, c], i) => pillS(60 + (i % 2)*260, 50 + Math.floor(i/2)*90, 240, 60, c, t, 22)).join('')}
    ${pillS(60, 330, 480, 54, '#FF7F11', 'Thông tin cần tìm', 26)}`),
  t3: () => svg(`${globe(110, 150, 60)}${book(300, 160, .8)}${person(480, 170, 1, '#2DA44E')}
    ${pillS(20, 250, 180, 46, '#1982C4', 'Internet', 22)}${pillS(210, 250, 180, 46, '#FF7F11', 'Sách báo', 22)}${pillS(400, 250, 180, 46, '#2DA44E', 'Hỏi người lớn', 20)}${pillS(60, 330, 480, 50, '#8338EC', 'Nhiều nguồn thông tin', 24)}`),
  t4: () => svg(`${tlist([[1, '#2DA44E', 'Đúng điều cần tìm'], [1, '#1982C4', 'Nguồn tin cậy, mới'], [0, '#E5383B', 'Tin đồn, không rõ nguồn'], [0, '#FF7F11', 'Thông tin quá cũ']], 60, 92, 24)}`),
  t5: () => svg(`${vflow([['#FF7F11', 'Xác định vấn đề'], ['#1982C4', 'Tìm, chọn thông tin'], ['#2DA44E', 'Giải quyết vấn đề']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};
function bus(x, y, s = 1) { return G(x, y, s, `<rect x="-110" y="-60" width="220" height="100" rx="20" fill="#FFC300" ${ST}/>${[-80, -30, 20].map(d => `<rect x="${d}" y="-44" width="40" height="34" rx="6" fill="#8ECAE6" stroke="${O}" stroke-width="4"/>`).join('')}<circle cx="-60" cy="44" r="20" fill="#3D405B" ${ST}/><circle cx="60" cy="44" r="20" fill="#3D405B" ${ST}/>`); }

const TOPICS = [
  { id: 't1', name: 'Vấn đề cần giải quyết', tip: 'Muốn giải quyết vấn đề, trước hết phải hiểu nó!',
    html: S4Q(['Lớp em dự định <b>đi tham quan</b>. Cần quyết định những gì?', ''],
      ['Vấn đề ở đây là gì?', 'Chọn <b>địa điểm</b> và <b>chuẩn bị</b> cho chuyến tham quan.'],
      ['Vì sao cần thông tin?', 'Có thông tin thì mới <b>quyết định đúng</b>, chuẩn bị đủ.'],
      ['Bước 1: <span class="k">xác định vấn đề</span>.', 'Hiểu rõ <b>cần quyết định gì</b>.', 'Thông tin giúp <b>quyết định đúng</b>.']),
    quiz: [
      { q: 'Bước đầu tiên khi giải quyết vấn đề là:', o: ['Tìm thông tin ngay', 'Xác định rõ vấn đề', 'Quyết định luôn', 'Bỏ qua'], a: 1, why: 'Phải hiểu vấn đề rồi mới biết cần thông tin gì.' },
      { q: 'Thông tin giúp ích gì khi giải quyết vấn đề?', o: ['Giúp quyết định đúng', 'Làm rối thêm', 'Không giúp gì', 'Làm mất thời gian'], a: 0, why: 'Thông tin đúng giúp ra quyết định đúng.' } ] },
  { id: 't2', name: 'Thông tin cần tìm', tip: 'Đặt câu hỏi: đi đâu, đi bằng gì, mang gì?',
    html: S4Q(['Liệt kê những <b>câu hỏi</b> cần trả lời cho chuyến tham quan.', 'Gợi ý: đi đâu, khi nào, mang gì…'],
      ['Cần tìm những thông tin nào?', '<b>Địa điểm</b>, đường đi, <b>thời tiết</b>, giá vé, đồ cần mang.'],
      ['Làm sao để không bỏ sót?', '<b>Đặt câu hỏi</b> và ghi thành <b>danh sách</b>.'],
      ['Đặt <span class="k">câu hỏi</span> cần trả lời.', 'Ghi thành <b>danh sách</b>.', 'Không <b>bỏ sót</b> thông tin.']),
    quiz: [
      { q: 'Thông tin nào cần cho chuyến tham quan?', o: ['Màu áo của bạn', 'Tên con mèo nhà em', 'Thời tiết ngày đi', 'Điểm thi môn Toán'], a: 2, why: 'Thời tiết giúp chuẩn bị trang phục, đồ dùng.' },
      { q: 'Để không bỏ sót thông tin cần tìm, em nên:', o: ['Tìm ngẫu nhiên', 'Không cần chuẩn bị', 'Nhờ bạn đoán', 'Đặt câu hỏi, ghi thành danh sách'], a: 3, why: 'Danh sách câu hỏi giúp tìm đủ thông tin.' } ] },
  { id: 't3', name: 'Tìm ở đâu?', tip: 'Internet, sách báo, người lớn – đều là nguồn thông tin!',
    html: S4Q(['Em tìm thông tin về <b>khu du lịch</b> ở những đâu?', ''],
      ['Có những nguồn thông tin nào?', '<b>Internet</b>, sách báo, ti vi, <b>hỏi người lớn</b>, thầy cô.'],
      ['Tìm trên Internet thế nào?', 'Dùng <b>máy tìm kiếm</b> hoặc vào <b>website</b> chính thức của nơi đó.'],
      ['Nhiều <span class="k">nguồn thông tin</span>.', 'Internet: <b>máy tìm kiếm</b>, website.', 'Hỏi <b>người lớn</b>, thầy cô.']),
    quiz: [
      { q: 'Nguồn nào cung cấp thông tin?', o: ['Chỉ có Internet', 'Chỉ có sách', 'Internet, sách báo, người lớn', 'Không nguồn nào'], a: 2, why: 'Thông tin có ở nhiều nguồn khác nhau.' },
      { q: 'Để tìm thông tin trên Internet, em dùng:', o: ['Máy tìm kiếm', 'Phần mềm vẽ', 'Máy in', 'Bàn phím số'], a: 0, why: 'Máy tìm kiếm giúp tìm thông tin.' } ] },
  { id: 't4', name: 'Chọn lọc thông tin', tip: 'Không phải thông tin nào cũng đúng – chọn khéo nhé!',
    html: S4Q(['Hai trang web nói <b>giá vé khác nhau</b>. Em tin trang nào?', ''],
      ['Thông tin như thế nào là đáng tin?', 'Từ nguồn <b>chính thức</b>, <b>mới</b>, đúng điều cần tìm.'],
      ['Thông tin trái ngược thì làm gì?', '<b>So sánh</b> nhiều nguồn, hỏi <b>người lớn</b>.'],
      ['Chọn nguồn <span class="k">tin cậy, mới</span>.', '<b>So sánh</b> nhiều nguồn.', 'Bỏ <b>tin đồn</b>, tin cũ.']),
    quiz: [
      { q: 'Giá vé chính xác nhất thường ở:', o: ['Một bình luận lạ', 'Tin đồn', 'Bài đăng năm xưa', 'Website chính thức của khu du lịch'], a: 3, why: 'Nguồn chính thức thường chính xác, cập nhật.' },
      { q: 'Hai nguồn cho thông tin trái ngược, em nên:', o: ['So sánh, hỏi người lớn', 'Tin nguồn đầu tiên', 'Bỏ cuộc', 'Đoán'], a: 0, why: 'So sánh và hỏi người lớn giúp chọn thông tin đúng.' } ] },
  { id: 't5', name: 'Giải quyết vấn đề', tip: 'Ôn lại: xác định – tìm – chọn lọc – quyết định!',
    html: S4Q(['Dùng thông tin đã tìm để <b>lập kế hoạch</b> tham quan.', ''],
      ['Các bước giải quyết vấn đề là gì?', 'Xác định vấn đề → <b>tìm thông tin</b> → <b>chọn lọc</b> → quyết định, thực hiện.'],
      ['Sau chuyến đi, em nên làm gì?', '<b>Nhìn lại</b>: điều gì tốt, điều gì cần rút kinh nghiệm.'],
      ['Xác định <b>vấn đề</b>.', 'Tìm và <span class="k">chọn lọc</span> thông tin.', 'Quyết định, <b>thực hiện</b>.']),
    quiz: [
      { q: 'Thứ tự đúng:', o: ['Quyết định – tìm thông tin', 'Xác định vấn đề – tìm thông tin – quyết định', 'Tìm – xác định – bỏ qua', 'Quyết định – xác định'], a: 1, why: 'Hiểu vấn đề, tìm thông tin rồi mới quyết định.' },
      { q: 'Tìm kiếm thông tin giúp em:', o: ['Giải quyết vấn đề tốt hơn', 'Mất phương hướng', 'Không cần suy nghĩ', 'Quên vấn đề'], a: 0, why: 'Thông tin đúng giúp giải quyết vấn đề hiệu quả.' } ] },
];

const KEY = [
  'Xác định<br><b>vấn đề</b>.',
  'Đặt câu hỏi,<br><b>danh sách</b>.',
  'Internet, sách,<br><b>người lớn</b>.',
  'Nguồn<br><b>tin cậy</b>.',
  'Tìm → chọn<br>→ <b>quyết định</b>.',
];
