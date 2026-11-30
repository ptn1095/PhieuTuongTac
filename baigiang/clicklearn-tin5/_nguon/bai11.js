/* ===== BÀI 11: CẤU TRÚC LẶP ===== */
const META = { key: 'bai11', num: 11, theme: 'daiduong', ic: '🔁', cd: 6, en: 'Cấu trúc lặp',
  title: 'Bài 11. Cấu trúc lặp', big: 'Cấu trúc<br>lặp',
  st2: 'Chủ đề 6 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Sóng biển vỗ mãi không ngừng – đó là lặp lại! Lặn xuống tìm hiểu nhé!',
  cert: 'Tin học 5 – Bài 11. Cấu trúc lặp', file: 'Tin5_Bai11', pass: 8 };

const COVER = () => svgC(`${scwrap(60, 50, 280, 170, '#FFAB19', 'lặp lại 10 lần', 22)}${sblock(90, 102, 230, '#4C97FF', 'đi 10 bước', 20)}${arc(460, 150, 80, 200, 520, 1, '#FF006E')}${sprite(460, 160, .6)}${star(560, 320, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${clock(140, 140, 1.4)}${[0, 1, 2].map(i => ball(300 + i*90, 140, 36, ['#FF006E', '#FF7F11', '#2DA44E'][i], i + 1, 30)).join('')}${arc(390, 140, 110, 200, 340, 1, '#1982C4')}
    ${pillS(40, 320, 520, 54, '#1982C4', 'Việc lặp đi lặp lại hằng ngày', 24)}`),
  t2: () => svg(`${scwrap(60, 40, 300, 170, '#FFAB19', 'lặp lại 4 lần', 22)}${sblock(90, 92, 250, '#4C97FF', 'đi 10 bước', 20)}${pillS(390, 70, 190, 50, '#FFAB19', 'Số lần', 22, 0, O)}${arr(390, 95, 300, 62, O, 5)}
    ${pillS(40, 320, 520, 54, '#FFAB19', 'Lặp với số lần biết trước', 24, 0, O)}`),
  t3: () => svg(`${scwrap(60, 40, 300, 170, '#FFAB19', 'liên tục', 22)}${sblock(90, 92, 250, '#9966FF', 'trang phục kế tiếp', 18)}<text x="440" y="150" text-anchor="middle" font-size="110" fill="#FF006E" ${F}>∞</text>
    ${pillS(40, 320, 520, 54, '#FF006E', 'Lặp liên tục, đến khi dừng', 24)}`),
  t4: () => svg(`${[0, 1, 2, 3].map(i => sblock(30, 30 + i*50, 220, '#4C97FF', 'đi 10 bước', 18)).join('')}${arr(270, 130, 320, 130, O, 7)}${scwrap(330, 60, 250, 150, '#FFAB19', 'lặp lại 4', 20)}${sblock(360, 112, 200, '#4C97FF', 'đi 10 bước', 18)}
    ${pillS(40, 320, 520, 54, '#2DA44E', 'Chương trình ngắn gọn hơn', 26)}`),
  t5: () => svg(`${vflow([['#FFAB19', 'Lặp lại N lần'], ['#FF006E', 'Lặp liên tục'], ['#2DA44E', 'Ngắn gọn, dễ sửa']], 150, 40, 300, 110, 26)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Lặp lại trong cuộc sống', tip: 'Ngày nào cũng đánh răng – đó là lặp lại!',
    html: S4Q(['Tìm những việc em làm <b>lặp đi lặp lại</b>.', 'Gợi ý: nhảy dây, chép bài, tập thể dục.'],
      ['Ví dụ việc lặp lại?', 'Nhảy dây <b>20 lần</b>; mỗi ngày đánh răng, đi học.'],
      ['Các việc lặp có điểm gì chung?', 'Một việc được làm <b>nhiều lần</b> giống nhau.'],
      ['Một việc làm <span class="k">nhiều lần</span>.', 'Có thể biết trước <b>số lần</b>.', 'Có trong <b>cuộc sống</b> hằng ngày.']),
    quiz: [
      { q: 'Việc nào là lặp lại?', o: ['Sinh nhật lần đầu', 'Nhảy dây 20 lần', 'Đi học lớp 1', 'Ăn bánh một lần'], a: 1, why: 'Nhảy dây 20 lần là làm một việc nhiều lần.' },
      { q: 'Cấu trúc lặp là:', o: ['Thực hiện một việc nhiều lần', 'Làm mỗi việc một lần', 'Chọn một trong hai việc', 'Không làm gì'], a: 0, why: 'Lặp là thực hiện một việc nhiều lần.' } ] },
  { id: 't2', name: 'Lặp với số lần biết trước', tip: 'Muốn đi 4 lần? Gõ số 4 vào khối lặp!',
    html: S4Q(['Cho mèo <b>đi 10 bước, 4 lần</b> bằng một khối lệnh.', ''],
      ['Dùng khối lệnh nào?', 'Khối “<b>lặp lại 10</b>” nhóm <b>Điều khiển</b>, đổi số thành 4.'],
      ['Lệnh cần lặp đặt ở đâu?', 'Đặt <b>bên trong</b> khối lặp.'],
      ['Khối <span class="k">lặp lại N</span>.', 'Biết trước <b>số lần</b> lặp.', 'Lệnh lặp đặt <b>bên trong</b>.']),
    quiz: [
      { q: 'Khối “lặp lại 10” thuộc nhóm lệnh:', o: ['Chuyển động', 'Hiển thị', 'Điều khiển', 'Âm thanh'], a: 2, why: 'Khối lặp thuộc nhóm Điều khiển.' },
      { q: 'Muốn mèo kêu 3 lần, em đặt lệnh “phát âm thanh” ở:', o: ['Bên dưới khối lặp', 'Bên ngoài chương trình', 'Trên lá cờ xanh', 'Bên trong khối lặp lại 3'], a: 3, why: 'Lệnh cần lặp đặt bên trong khối lặp.' } ] },
  { id: 't3', name: 'Lặp liên tục', tip: 'Khối liên tục chạy mãi đến khi bấm nút đỏ!',
    html: S4Q(['Cho mèo <b>đổi trang phục mãi mãi</b> để trông như đang đi.', ''],
      ['Dùng khối lệnh nào?', 'Khối “<b>liên tục</b>” (forever) nhóm Điều khiển.'],
      ['Chương trình dừng khi nào?', 'Khi em bấm <b>nút đỏ</b> (dừng lại).'],
      ['Khối <span class="k">liên tục</span>: lặp mãi.', 'Dừng bằng <b>nút đỏ</b>.', 'Tạo <b>chuyển động</b> không ngừng.']),
    quiz: [
      { q: 'Khối “liên tục” lặp các lệnh bên trong:', o: ['Mãi mãi, đến khi dừng', 'Đúng 1 lần', 'Đúng 10 lần', 'Không lần nào'], a: 0, why: 'Khối liên tục lặp không ngừng.' },
      { q: 'Để dừng chương trình đang lặp liên tục, em bấm:', o: ['Lá cờ xanh', 'Nút đỏ', 'Phím cách', 'Quả địa cầu'], a: 1, why: 'Nút đỏ dừng chương trình.' } ] },
  { id: 't4', name: 'Lợi ích của cấu trúc lặp', tip: 'Bốn lệnh giống nhau gộp thành một khối lặp!',
    html: S4Q(['So sánh: 4 lệnh “đi 10 bước” và 1 khối “lặp lại 4”.', ''],
      ['Cách nào ngắn gọn hơn?', 'Dùng <b>khối lặp</b>: ít lệnh, chương trình <b>gọn</b>.'],
      ['Muốn đổi thành 10 lần thì sao?', 'Chỉ cần <b>sửa số</b> trong khối lặp, rất <b>dễ sửa</b>.'],
      ['Chương trình <span class="k">ngắn gọn</span>.', '<b>Dễ sửa</b> số lần lặp.', 'Tránh ghép lệnh <b>trùng lặp</b>.']),
    quiz: [
      { q: 'Dùng cấu trúc lặp giúp chương trình:', o: ['Dài hơn', 'Khó hiểu hơn', 'Ngắn gọn, dễ sửa', 'Chạy sai'], a: 2, why: 'Lặp giúp chương trình gọn, dễ sửa.' },
      { q: '“đi 10 bước” lặp lại 5 lần thì nhân vật đi tất cả:', o: ['10 bước', '15 bước', '5 bước', '50 bước'], a: 3, why: '10 × 5 = 50 bước.' } ] },
  { id: 't5', name: 'Em dùng lệnh lặp', tip: 'Ôn lại: lặp N lần – lặp liên tục – gọn gàng!',
    html: S4Q(['Tạo chương trình cá <b>bơi qua lại liên tục</b> trên sân khấu.', ''],
      ['Em dùng những lệnh nào?', '<b>liên tục</b> { đi 10 bước; <b>nếu chạm cạnh, bật lại</b> }.'],
      ['Khi nào dùng lặp N lần, khi nào lặp liên tục?', 'Biết <b>số lần</b> → lặp N lần; làm <b>mãi</b> → liên tục.'],
      ['<b>Lặp lại N</b>: biết số lần.', '<span class="k">Liên tục</span>: lặp mãi.', 'Lệnh lặp đặt <b>bên trong</b> khối.']),
    quiz: [
      { q: 'Muốn nhân vật nhảy đúng 3 lần, em dùng:', o: ['Khối lặp lại 3', 'Khối liên tục', 'Khối nếu… thì', 'Không cần lặp'], a: 0, why: 'Biết số lần thì dùng lặp lại N.' },
      { q: 'Muốn nhạc nền phát mãi khi chơi, em dùng:', o: ['Lặp lại 1', 'Khối liên tục', 'Nút đỏ', 'Lệnh nói'], a: 1, why: 'Phát mãi thì dùng khối liên tục.' } ] },
];

const KEY = [
  'Một việc<br><b>nhiều lần</b>.',
  '<b>Lặp lại N</b><br>lần.',
  '<b>Liên tục</b>:<br>lặp mãi.',
  'Ngắn gọn,<br><b>dễ sửa</b>.',
  'Chọn đúng<br><b>kiểu lặp</b>.',
];
