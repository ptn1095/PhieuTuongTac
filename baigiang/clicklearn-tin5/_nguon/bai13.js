/* ===== BÀI 13: CẤU TRÚC RẼ NHÁNH ===== */
const META = { key: 'bai13', num: 13, theme: 'samac', ic: '🔀', cd: 6, en: 'Cấu trúc rẽ nhánh',
  title: 'Bài 13. Cấu trúc rẽ nhánh', big: 'Cấu trúc<br>rẽ nhánh',
  st2: 'Chủ đề 6 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Giữa sa mạc có ngã ba đường – nếu thấy ốc đảo thì rẽ trái nhé!',
  cert: 'Tin học 5 – Bài 13. Cấu trúc rẽ nhánh', file: 'Tin5_Bai13', pass: 8 };

const ifelse = (x, y, w, cond, a, b, c1 = '#4C97FF', c2 = '#9966FF') => `<path d="M${x} ${y} h20 l8 8 h22 l8 -8 H${x + w} v50 H${x + 88} l-8 8 h-22 l-8 -8 H${x + 30} V${y + 104} H${x + w} v40 H${x + 30} V${y + 198} H${x + w} v40 H${x}Z" fill="#FFAB19" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
  <text x="${x + 14}" y="${y + 33}" font-size="18" fill="#fff" ${F}>nếu ${cond} thì</text><text x="${x + 14}" y="${y + 131}" font-size="18" fill="#fff" ${F}>nếu không thì</text>
  ${sblock(x + 30, y + 52, w - 40, c1, a, 16, 44)}${sblock(x + 30, y + 146, w - 40, c2, b, 16, 44)}`;
const COVER = () => svgC(`${G(150, 170, 1, `<rect x="-8" y="-20" width="16" height="140" fill="#8D5524" ${ST}/><path d="M-10 -60 H90 L110 -40 L90 -20 H-10Z" fill="#2DA44E" ${ST}/><path d="M10 0 H-90 L-110 20 L-90 40 H10Z" fill="#FF7F11" ${ST}/>`)}${txt(190, 115, 'Đúng', 20, '#fff')}${txt(100, 195, 'Sai', 20, '#fff')}${ifelse(300, 40, 260, 'chạm?', 'nói Ôi!', 'đi 10 bước')}${star(560, 320, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${cloud(120, 110, .9, '#ADB5BD')}${rain(80, 160, 4)}${pillS(240, 50, 330, 56, '#8338EC', 'Nếu trời mưa', 24)}${pillS(240, 130, 330, 56, '#2DA44E', 'thì mang ô', 24)}${pillS(240, 210, 330, 56, '#FF7F11', 'nếu không thì đội mũ', 22)}
    ${pillS(40, 320, 520, 54, '#8338EC', 'Chọn việc theo điều kiện', 26)}`),
  t2: () => svg(`${pillS(200, 30, 200, 56, '#8338EC', 'Điều kiện?', 24)}<path d="M300 90 V110 M150 110 H450 M150 110 V140 M450 110 V140" fill="none" stroke="${O}" stroke-width="6"/>${txt(110, 132, 'Đúng', 22, '#2DA44E')}${txt(490, 132, 'Sai', 22, '#E5383B')}${pillS(40, 150, 220, 56, '#2DA44E', 'Việc A', 24)}${pillS(340, 150, 220, 56, '#E5383B', 'Việc B', 24)}
    ${pillS(40, 320, 520, 54, '#FFAB19', 'Rẽ nhánh: đúng → A, sai → B', 22, 0, O)}`),
  t3: () => svg(`<path d="M40 40 h20 l8 8 h22 l8 -8 H300 v50 H128 l-8 8 h-22 l-8 -8 H70 V160 H300 v40 H40Z" fill="#FFAB19" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>${txt(170, 73, 'nếu … thì', 20, '#fff')}${sblock(70, 98, 220, '#9966FF', 'nói Chạm rồi!', 16, 44)}${sprite(440, 150, .7)}
    ${pillS(40, 320, 520, 54, '#FFAB19', 'Khối “nếu … thì” (Điều khiển)', 22, 0, O)}`),
  t4: () => svg(`${ifelse(30, 30, 270, 'chạm Táo?', 'thêm điểm', 'đi 10 bước')}${apple(420, 120, 1.3)}${sprite(420, 230, .5)}
    ${pillS(40, 320, 520, 54, '#5CB1D6', 'Điều kiện từ nhóm Cảm biến', 24)}`),
  t5: () => svg(`${vflow([['#FFAB19', 'Kiểm tra điều kiện'], ['#2DA44E', 'Đúng → nhánh 1'], ['#E5383B', 'Sai → nhánh 2']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Rẽ nhánh trong cuộc sống', tip: 'Trời mưa thì mang ô, không mưa thì đội mũ!',
    html: S4Q(['Hoàn thành câu: “<b>Nếu</b> trời mưa <b>thì</b> … , <b>nếu không thì</b> …”', ''],
      ['Em làm gì trong mỗi trường hợp?', 'Mưa → <b>mang ô</b>; không mưa → <b>đội mũ</b>.'],
      ['Điều gì quyết định việc em làm?', '<b>Điều kiện</b> “trời mưa” đúng hay sai.'],
      ['Làm việc theo <span class="k">điều kiện</span>.', 'Điều kiện <b>đúng</b> → việc này.', 'Điều kiện <b>sai</b> → việc khác.']),
    quiz: [
      { q: '“Nếu đèn đỏ thì dừng lại, nếu không thì đi tiếp.” Điều kiện là:', o: ['dừng lại', 'đi tiếp', 'đèn đỏ', 'nếu không'], a: 2, why: 'Điều kiện là “đèn đỏ”.' },
      { q: 'Cấu trúc rẽ nhánh là:', o: ['Chọn việc làm dựa vào điều kiện', 'Làm lần lượt mọi việc', 'Lặp lại một việc', 'Không làm gì'], a: 0, why: 'Rẽ nhánh chọn việc theo điều kiện.' } ] },
  { id: 't2', name: 'Hai dạng rẽ nhánh', tip: 'Có dạng chỉ có “thì”, có dạng thêm “nếu không thì”!',
    html: S4Q(['So sánh hai câu: “<b>Nếu… thì…</b>” và “<b>Nếu… thì… nếu không thì…</b>”.', ''],
      ['Dạng “nếu … thì” chạy thế nào?', 'Điều kiện <b>đúng</b> mới làm; <b>sai</b> thì bỏ qua.'],
      ['Dạng “nếu … thì … nếu không thì” khác gì?', 'Đúng → làm <b>nhánh 1</b>; sai → làm <b>nhánh 2</b>.'],
      ['<b>Nếu… thì</b>: sai thì bỏ qua.', '<span class="k">Nếu không thì</span>: nhánh thứ hai.', 'Luôn <b>kiểm tra</b> điều kiện trước.']),
    quiz: [
      { q: 'Với “nếu … thì”, khi điều kiện sai thì:', o: ['Làm việc trong khối', 'Báo lỗi', 'Lặp lại mãi', 'Bỏ qua các lệnh trong khối'], a: 3, why: 'Điều kiện sai thì không làm lệnh bên trong.' },
      { q: 'Khối “nếu … thì … nếu không thì” có mấy nhánh?', o: ['1', '2', '3', '4'], a: 1, why: 'Có nhánh đúng và nhánh sai.' } ] },
  { id: 't3', name: 'Khối “nếu … thì” trong Scratch', tip: 'Khối hình chữ C màu cam trong nhóm Điều khiển!',
    html: S4Q(['Cho mèo nói “<b>Chạm rồi!</b>” khi chạm vào cạnh sân khấu.', ''],
      ['Khối “nếu … thì” ở nhóm nào?', 'Nhóm <b>Điều khiển</b> (màu cam).'],
      ['Điều kiện đặt ở đâu?', 'Đặt vào <b>ô lục giác</b> trên khối, ví dụ “<b>đang chạm cạnh?</b>”.'],
      ['Khối <span class="k">nếu … thì</span>: nhóm Điều khiển.', 'Điều kiện đặt vào <b>ô lục giác</b>.', 'Lệnh làm khi đúng đặt <b>bên trong</b>.']),
    quiz: [
      { q: 'Khối “nếu … thì” thuộc nhóm lệnh:', o: ['Chuyển động', 'Hiển thị', 'Điều khiển', 'Âm thanh'], a: 2, why: 'Khối rẽ nhánh thuộc nhóm Điều khiển.' },
      { q: 'Điều kiện được đặt vào ô có hình:', o: ['Lục giác', 'Tròn', 'Vuông', 'Ngôi sao'], a: 0, why: 'Ô điều kiện có hình lục giác.' } ] },
  { id: 't4', name: 'Điều kiện từ Cảm biến', tip: 'Đang chạm, phím được bấm – Cảm biến cho biết hết!',
    html: S4Q(['Trò chơi: mèo <b>chạm quả táo</b> thì được thêm điểm, không chạm thì đi tiếp.', ''],
      ['Điều kiện “đang chạm Táo?” ở nhóm nào?', 'Nhóm <b>Cảm biến</b> (màu xanh nhạt).'],
      ['Vì sao đặt khối rẽ nhánh trong khối liên tục?', 'Để chương trình <b>kiểm tra liên tục</b>, lúc nào chạm cũng biết.'],
      ['Điều kiện từ <span class="k">Cảm biến</span>.', 'Ví dụ: <b>đang chạm?</b>, phím được bấm?', 'Đặt trong <b>liên tục</b> để kiểm tra mãi.']),
    quiz: [
      { q: 'Điều kiện “đang chạm Táo?” thuộc nhóm lệnh:', o: ['Âm thanh', 'Sự kiện', 'Chuyển động', 'Cảm biến'], a: 3, why: 'Các câu hỏi “đang chạm” thuộc nhóm Cảm biến.' },
      { q: 'Để luôn kiểm tra mèo có chạm táo không, đặt khối “nếu” trong:', o: ['Khối liên tục', 'Khối lặp lại 1', 'Không cần khối nào', 'Lệnh nói'], a: 0, why: 'Khối liên tục giúp kiểm tra không ngừng.' } ] },
  { id: 't5', name: 'Em lập trình rẽ nhánh', tip: 'Ôn lại: điều kiện – đúng – sai – Cảm biến!',
    html: S4Q(['Viết chương trình: <b>nếu</b> bấm phím cách <b>thì</b> mèo nhảy, <b>nếu không thì</b> mèo đứng yên.', ''],
      ['Điều kiện là gì?', '“<b>phím khoảng trắng được bấm?</b>” (nhóm Cảm biến).'],
      ['Ba cấu trúc đã học là gì?', '<b>Tuần tự</b>, <b>lặp</b>, <b>rẽ nhánh</b>.'],
      ['Rẽ nhánh: chọn theo <b>điều kiện</b>.', '<span class="k">Nếu … thì … nếu không thì</span>.', 'Kết hợp với <b>tuần tự, lặp</b>.']),
    quiz: [
      { q: 'Ba cấu trúc điều khiển cơ bản là:', o: ['Tuần tự, lặp, rẽ nhánh', 'Vẽ, tô, xoá', 'Cờ xanh, nút đỏ, cờ vàng', 'Âm thanh, hình ảnh, chữ'], a: 0, why: 'Tuần tự, lặp và rẽ nhánh là ba cấu trúc cơ bản.' },
      { q: 'Điều kiện “phím khoảng trắng được bấm?” đúng khi:', o: ['Bấm cờ xanh', 'Em đang bấm phím cách', 'Mèo chạm cạnh', 'Hết giờ'], a: 1, why: 'Điều kiện đúng khi phím cách đang được bấm.' } ] },
];

const KEY = [
  'Chọn việc<br>theo <b>điều kiện</b>.',
  'Nếu… thì…<br><b>nếu không thì</b>.',
  'Khối <b>nếu</b><br>(Điều khiển).',
  'Điều kiện:<br><b>Cảm biến</b>.',
  'Tuần tự, lặp,<br><b>rẽ nhánh</b>.',
];
