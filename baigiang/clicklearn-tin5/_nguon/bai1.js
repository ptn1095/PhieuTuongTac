/* ===== BÀI 1: EM CÓ THỂ LÀM GÌ VỚI MÁY TÍNH? ===== */
const META = { key: 'bai1', num: 1, theme: 'vutru', ic: '💻', cd: 1, en: 'Em có thể làm gì với máy tính?',
  title: 'Bài 1. Em có thể làm gì với máy tính?', big: 'Em có thể<br>làm gì với<br>máy tính?',
  st2: 'Chủ đề 1 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Phi hành gia nhí ơi, máy tính là con tàu đưa em khám phá bao điều!',
  cert: 'Tin học 5 – Bài 1. Em có thể làm gì với máy tính?', file: 'Tin5_Bai1', pass: 8 };

const COVER = () => svgC(`${laptop(60, 70, 1, `${globe(120, 75, 50)}`)}${[['#1982C4', 'Học tập'], ['#FF006E', 'Giải trí'], ['#2DA44E', 'Giao tiếp']].map(([c, t], i) => pillS(360, 50 + i*80, 200, 54, c, t, 24)).join('')}${star(560, 320, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${laptop(40, 60, .9, `${doc(120, 75, .8)}`)}${book(420, 110, .7)}${mag(470, 240, .6)}
    ${pillS(40, 330, 520, 54, '#1982C4', 'Học bài, tra cứu, học trực tuyến', 22)}`),
  t2: () => svg(`${monitor(60, 50, 260, 160, `${note(150, 140, '#FF006E', 1)}${pillS(200, 110, 100, 40, '#FF7F11', '▶', 22)}`)}${headset(470, 140, 1, '#8338EC')}
    ${pillS(40, 330, 520, 54, '#FF006E', 'Nghe nhạc, xem phim, chơi', 24)}`),
  t3: () => svg(`${laptop(40, 60, .8, `${person(80, 90, .5, '#2DA44E')}${person(160, 90, .5, '#FF7F11')}`)}${G(470, 140, 1, `<rect x="-70" y="-46" width="140" height="92" rx="10" fill="#fff" ${ST}/><path d="M-70 -46 L0 10 L70 -46" fill="none" ${ST}/>`)}
    ${pillS(40, 330, 520, 54, '#2DA44E', 'Gọi video, gửi thư điện tử', 24)}`),
  t4: () => svg(`${grid(50, 50, [['A', 'B'], ['5', '8'], ['=', '13']], 100, 50, 24)}${monitor(320, 50, 230, 150, `${flower(400, 170, .6)}${sun(500, 100, 22)}`)}
    ${pillS(40, 330, 520, 54, '#FF7F11', 'Soạn văn bản, tính toán, vẽ', 24)}`),
  t5: () => svg(`${vflow([['#1982C4', 'Máy tính giúp nhiều việc'], ['#8338EC', 'Dùng đúng mục đích'], ['#2DA44E', 'Hợp lí thời gian']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Máy tính giúp em học tập', tip: 'Máy tính là thư viện và lớp học thu nhỏ!',
    html: S4Q(['Kể những việc em đã làm với máy tính để <b>học tập</b>.', ''],
      ['Máy tính giúp em học tập thế nào?', 'Tra cứu thông tin, <b>học trực tuyến</b>, làm bài tập, luyện gõ phím.'],
      ['Ví dụ phần mềm học tập em biết?', 'Phần mềm luyện gõ, <b>từ điển</b>, phần mềm học toán, Scratch…'],
      ['Tra cứu, <span class="k">học trực tuyến</span>.', 'Làm bài, <b>luyện tập</b>.', 'Nhiều <b>phần mềm học tập</b>.']),
    quiz: [
      { q: 'Việc nào là dùng máy tính để học tập?', o: ['Xem phim hoạt hình', 'Học trực tuyến cùng thầy cô', 'Chơi điện tử', 'Nghe nhạc'], a: 1, why: 'Học trực tuyến là dùng máy tính để học.' },
      { q: 'Muốn tra nghĩa một từ tiếng Anh, em dùng:', o: ['Phần mềm từ điển', 'Phần mềm vẽ', 'Trò chơi', 'Phần mềm nghe nhạc'], a: 0, why: 'Từ điển giúp tra nghĩa từ.' } ] },
  { id: 't2', name: 'Giải trí lành mạnh', tip: 'Giải trí vừa đủ – học tốt, vui khoẻ!',
    html: S4Q(['Cuối tuần em dùng máy tính để <b>giải trí</b> thế nào?', ''],
      ['Máy tính giúp em giải trí ra sao?', '<b>Nghe nhạc</b>, <b>xem phim</b>, đọc truyện, chơi trò chơi.'],
      ['Giải trí thế nào là lành mạnh?', 'Nội dung <b>phù hợp</b> lứa tuổi, chơi <b>có giới hạn</b> thời gian.'],
      ['Nghe nhạc, <b>xem phim</b>, chơi.', 'Nội dung <span class="k">phù hợp</span> lứa tuổi.', 'Có <b>giới hạn</b> thời gian.']),
    quiz: [
      { q: 'Giải trí với máy tính lành mạnh là:', o: ['Chơi suốt đêm', 'Xem nội dung bạo lực', 'Chơi trò phù hợp, có giới hạn', 'Bỏ bữa để chơi'], a: 2, why: 'Nội dung phù hợp và có giới hạn là lành mạnh.' },
      { q: 'Dùng máy tính để giải trí quá lâu có thể:', o: ['Giúp mắt khoẻ', 'Không ảnh hưởng gì', 'Làm em học giỏi hơn', 'Hại mắt, ảnh hưởng học tập'], a: 3, why: 'Dùng quá lâu hại sức khoẻ và việc học.' } ] },
  { id: 't3', name: 'Giao tiếp, kết nối', tip: 'Ông bà ở xa? Gọi video là thấy nhau ngay!',
    html: S4Q(['Em muốn gửi lời chúc tới <b>ông bà ở xa</b>. Máy tính giúp gì?', ''],
      ['Máy tính giúp mọi người giao tiếp thế nào?', '<b>Gọi video</b>, nhắn tin, gửi <b>thư điện tử</b> (email).'],
      ['Khi giao tiếp trên mạng cần chú ý gì?', 'Lời nói <b>lịch sự</b>; không trò chuyện với <b>người lạ</b>.'],
      ['Gọi video, <span class="k">thư điện tử</span>.', 'Kết nối <b>người thân</b> ở xa.', 'Lịch sự, <b>an toàn</b>.']),
    quiz: [
      { q: 'Để vừa nói chuyện vừa nhìn thấy người thân ở xa, em dùng:', o: ['Gọi video', 'Phần mềm vẽ', 'Máy in', 'Bảng tính'], a: 0, why: 'Gọi video cho phép nghe và nhìn thấy nhau.' },
      { q: 'Khi nhắn tin trên mạng, em nên:', o: ['Nói lời xấu', 'Kết bạn với người lạ', 'Nói năng lịch sự', 'Gửi mật khẩu cho bạn'], a: 2, why: 'Giao tiếp trên mạng cần lịch sự, an toàn.' } ] },
  { id: 't4', name: 'Làm việc, sáng tạo', tip: 'Viết văn, vẽ tranh, tính toán – máy tính giúp hết!',
    html: S4Q(['Kể các <b>phần mềm</b> giúp em làm ra sản phẩm.', ''],
      ['Máy tính giúp em làm ra sản phẩm gì?', '<b>Văn bản</b>, <b>tranh vẽ</b>, bài trình chiếu, chương trình Scratch.'],
      ['Người lớn dùng máy tính làm việc gì?', 'Tính toán, quản lí, <b>thiết kế</b>, điều khiển máy móc…'],
      ['Soạn thảo, <b>vẽ</b>, trình chiếu.', 'Lập trình, <span class="k">sáng tạo</span>.', 'Hỗ trợ <b>mọi ngành nghề</b>.']),
    quiz: [
      { q: 'Phần mềm giúp em vẽ tranh là:', o: ['Word', 'Paint', 'PowerPoint', 'Trình duyệt'], a: 1, why: 'Paint là phần mềm vẽ (đồ hoạ).' },
      { q: 'Máy tính giúp người lớn làm việc trong:', o: ['Chỉ ngân hàng', 'Chỉ trường học', 'Không ngành nào', 'Hầu hết các ngành nghề'], a: 3, why: 'Máy tính có mặt trong hầu hết ngành nghề.' } ] },
  { id: 't5', name: 'Dùng máy tính hợp lí', tip: 'Ôn lại: học tập – giải trí – giao tiếp – sáng tạo!',
    html: S4Q(['Lập <b>thời gian biểu</b> dùng máy tính trong một ngày.', ''],
      ['Máy tính giúp em những việc gì?', '<b>Học tập</b>, giải trí, giao tiếp, làm việc, sáng tạo.'],
      ['Dùng máy tính hợp lí là thế nào?', 'Đúng <b>mục đích</b>, có <b>thời gian nghỉ</b>, ngồi đúng tư thế.'],
      ['Máy tính giúp <b>nhiều việc</b>.', 'Dùng <span class="k">đúng mục đích</span>.', 'Hợp lí <b>thời gian</b>.']),
    quiz: [
      { q: 'Câu nào ĐÚNG?', o: ['Máy tính chỉ để chơi', 'Máy tính giúp học tập, làm việc, giải trí', 'Máy tính thay em suy nghĩ mọi việc', 'Dùng càng lâu càng tốt'], a: 1, why: 'Máy tính hỗ trợ nhiều mặt cuộc sống.' },
      { q: 'Dùng máy tính khoảng 30–45 phút, em nên:', o: ['Nghỉ ngơi, cho mắt thư giãn', 'Dùng tiếp không nghỉ', 'Dụi mắt', 'Ngồi sát màn hình'], a: 0, why: 'Nghỉ giải lao giúp bảo vệ mắt.' } ] },
];

const KEY = [
  'Tra cứu,<br><b>học trực tuyến</b>.',
  'Giải trí<br><b>có giới hạn</b>.',
  'Gọi video,<br><b>email</b>.',
  'Văn bản, tranh,<br><b>lập trình</b>.',
  'Dùng <b>hợp lí</b>.',
];
