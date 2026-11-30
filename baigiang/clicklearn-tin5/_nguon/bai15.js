/* ===== BÀI 15: SỬ DỤNG BIỂU THỨC TRONG CHƯƠNG TRÌNH ===== */
const META = { key: 'bai15', num: 15, theme: 'tuyet', ic: '➗', cd: 6, en: 'Sử dụng biểu thức trong chương trình',
  title: 'Bài 15. Sử dụng biểu thức trong chương trình', big: 'Sử dụng<br>biểu thức',
  st2: 'Chủ đề 6 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Người tuyết đếm bông tuyết bằng phép tính – cùng học biểu thức nhé!',
  cert: 'Tin học 5 – Bài 15. Sử dụng biểu thức trong chương trình', file: 'Tin5_Bai15', pass: 8 };

const opB = (x, y, w, t, c = '#59C059') => `<rect x="${x}" y="${y}" width="${w}" height="54" rx="27" fill="${c}" stroke="${O}" stroke-width="4"/><text x="${x + w/2}" y="${y + 36}" text-anchor="middle" font-size="24" fill="#fff" ${F}>${t}</text>`;
const COVER = () => svgC(`${opB(60, 60, 220, '( 5 ) + ( 3 )')}${opB(60, 140, 220, '( 4 ) × ( 6 )')}${opB(60, 220, 220, '( Điểm ) > ( 10 )')}${calc(450, 160, 1)}${star(560, 330, 14, '#FFD60A')}`);
function calc(x, y, s = 1) { return G(x, y, s, `<rect x="-60" y="-90" width="120" height="180" rx="16" fill="#3D405B" ${ST}/><rect x="-44" y="-74" width="88" height="40" rx="6" fill="#B5E48C"/>${txt(0, -44, '24', 30)}${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${-44 + c*32}" y="${-20 + r*34}" width="24" height="26" rx="6" fill="#fff"/>`).join('')).join('')}`); }
const ILL_T = {
  t1: () => svg(`${opB(40, 50, 160, '5 + 3')}${opB(220, 50, 160, '7 − 2')}${opB(400, 50, 160, '4 × 6')}${opB(130, 130, 160, '8 : 2')}${opB(310, 130, 160, 'a × b')}
    ${pillS(40, 320, 520, 54, '#59C059', 'Biểu thức: số, biến và phép tính', 22)}`),
  t2: () => svg(`${opB(60, 60, 200, '( ) + ( )')}${opB(60, 130, 200, '( ) − ( )')}${opB(320, 60, 200, '( ) * ( )')}${opB(320, 130, 200, '( ) / ( )')}
    ${pillS(60, 230, 480, 50, '#2DA44E', 'Nhóm Các phép toán', 24)}${pillS(60, 320, 480, 50, '#8338EC', '* là nhân, / là chia', 24)}`),
  t3: () => svg(`${sblock(40, 50, 380, '#FF8C1A', 'đặt Chu vi thành ( ( a + b ) * 2 )', 18)}${sblock(40, 130, 380, '#9966FF', 'nói ( Chu vi )', 20)}${G(500, 120, 1, `<rect x="-60" y="-40" width="120" height="80" fill="#BDE0FE" ${ST}/>`)}${txt(500, 185, 'a', 22)}${txt(575, 125, 'b', 22)}
    ${pillS(40, 320, 520, 54, '#FF8C1A', 'Biểu thức tính toán với biến', 24)}`),
  t4: () => svg(`${opB(60, 50, 200, '( ) > ( )')}${opB(60, 120, 200, '( ) &lt; ( )')}${opB(60, 190, 200, '( ) = ( )')}${pillS(320, 80, 240, 54, '#2DA44E', 'Đúng', 26)}${pillS(320, 160, 240, 54, '#E5383B', 'Sai', 26)}
    ${pillS(40, 320, 520, 54, '#59C059', 'Biểu thức so sánh: đúng / sai', 24)}`),
  t5: () => svg(`${sblock(40, 40, 340, '#5CB1D6', 'hỏi Cạnh hình vuông? và đợi', 18)}${sblock(40, 110, 340, '#9966FF', 'nói ( ( trả lời ) * 4 )', 18)}${sprite(480, 120, .7)}${bubble(420, 200, 150, 50, '#fff', '20', 24)}
    ${pillS(40, 320, 520, 54, '#5CB1D6', 'Hỏi – trả lời – tính toán', 26)}`),
};

const TOPICS = [
  { id: 't1', name: 'Biểu thức là gì?', tip: 'Biểu thức là phép tính có số, biến và dấu + − × :',
    html: S4Q(['Kể vài <b>phép tính</b> em đã học ở môn Toán.', ''],
      ['Biểu thức gồm những gì?', 'Gồm <b>số</b>, <b>biến</b> và các <b>phép tính</b> (+, −, ×, :).'],
      ['Máy tính làm gì với biểu thức?', '<b>Tính ra giá trị</b> của biểu thức rất nhanh.'],
      ['<span class="k">Biểu thức</span>: số, biến, phép tính.', 'Máy tính <b>tính giá trị</b>.', 'Dùng trong <b>chương trình</b>.']),
    quiz: [
      { q: 'Đâu là một biểu thức?', o: ['đi 10 bước', '5 + 3', 'khi bấm cờ xanh', 'nói Xin chào'], a: 1, why: '5 + 3 là biểu thức có số và phép tính.' },
      { q: 'Giá trị của biểu thức (4 × 6) là:', o: ['10', '46', '24', '2'], a: 2, why: '4 × 6 = 24.' } ] },
  { id: 't2', name: 'Phép toán trong Scratch', tip: 'Khối tròn màu xanh lá – nhóm Các phép toán!',
    html: S4Q(['Tìm các khối <b>cộng, trừ, nhân, chia</b> trong Scratch.', ''],
      ['Các khối phép toán ở nhóm nào?', 'Nhóm <b>Các phép toán</b> (màu xanh lá), khối hình <b>bầu dục</b>.'],
      ['Dấu nhân và dấu chia viết thế nào?', 'Nhân là <b>*</b>, chia là <b>/</b>.'],
      ['Nhóm <span class="k">Các phép toán</span>.', '<b>*</b> nhân, <b>/</b> chia.', 'Khối hình <b>bầu dục</b> lồng vào lệnh.']),
    quiz: [
      { q: 'Trong Scratch, phép nhân được viết bằng dấu:', o: ['x', '*', ':', '/'], a: 1, why: 'Scratch dùng * cho phép nhân.' },
      { q: 'Khối phép toán cộng, trừ thuộc nhóm:', o: ['Các phép toán', 'Chuyển động', 'Hiển thị', 'Sự kiện'], a: 0, why: 'Các phép tính nằm ở nhóm Các phép toán.' } ] },
  { id: 't3', name: 'Biểu thức với biến', tip: 'Lồng biến vào biểu thức – tính chu vi trong nháy mắt!',
    html: S4Q(['Tính <b>chu vi hình chữ nhật</b> có chiều dài a, chiều rộng b.', ''],
      ['Biểu thức chu vi là gì?', '<b>(a + b) * 2</b>.'],
      ['Ghép trong Scratch thế nào?', 'Lồng khối <b>+</b> vào khối <b>*</b>, đặt kết quả vào biến <b>Chu vi</b>.'],
      ['Biểu thức có thể chứa <b>biến</b>.', 'Lồng khối <span class="k">phép toán</span> vào nhau.', 'Lưu kết quả vào <b>biến</b>.']),
    quiz: [
      { q: 'a = 5, b = 3. Giá trị của (a + b) * 2 là:', o: ['11', '13', '30', '16'], a: 3, why: '(5 + 3) × 2 = 16.' },
      { q: 'Để tính (a + b) * 2 trong Scratch, em:', o: ['Lồng khối + vào khối *', 'Dùng lệnh đi 10 bước', 'Dùng khối lặp', 'Đổi phông nền'], a: 0, why: 'Lồng khối cộng vào khối nhân.' } ] },
  { id: 't4', name: 'Biểu thức so sánh', tip: 'So sánh cho ra kết quả đúng hoặc sai!',
    html: S4Q(['Kiểm tra xem <b>Điểm &gt; 10</b> chưa để báo thắng.', ''],
      ['Có những phép so sánh nào?', '<b>&gt;</b> lớn hơn, <b>&lt;</b> nhỏ hơn, <b>=</b> bằng.'],
      ['Kết quả so sánh là gì?', 'Là <b>đúng</b> hoặc <b>sai</b>; dùng làm <b>điều kiện</b> trong khối nếu.'],
      ['So sánh: <b>&gt;  &lt;  =</b>.', 'Kết quả: <span class="k">đúng / sai</span>.', 'Dùng làm <b>điều kiện</b> rẽ nhánh.']),
    quiz: [
      { q: 'Điểm = 12. Biểu thức (Điểm > 10) cho kết quả:', o: ['Sai', '12', 'Đúng', '10'], a: 2, why: '12 lớn hơn 10 nên đúng.' },
      { q: 'Biểu thức so sánh thường dùng làm:', o: ['Phông nền', 'Âm thanh', 'Tên biến', 'Điều kiện trong khối nếu'], a: 3, why: 'Kết quả đúng/sai dùng làm điều kiện.' } ] },
  { id: 't5', name: 'Hỏi và tính toán', tip: 'Ôn lại: phép toán – biến – so sánh – hỏi đáp!',
    html: S4Q(['Mèo <b>hỏi cạnh hình vuông</b>, rồi nói ra <b>chu vi</b>.', ''],
      ['Dùng lệnh nào để hỏi?', '“<b>hỏi … và đợi</b>” (nhóm Cảm biến); câu trả lời lưu trong <b>trả lời</b>.'],
      ['Tính chu vi thế nào?', 'Biểu thức <b>(trả lời) * 4</b>, đặt vào lệnh <b>nói</b>.'],
      ['<span class="k">hỏi … và đợi</span>, dùng <b>trả lời</b>.', 'Tính bằng <b>biểu thức</b>.', 'Kết hợp <b>biến, so sánh</b>.']),
    quiz: [
      { q: 'Em nhập cạnh hình vuông là 5. Biểu thức (trả lời) * 4 cho kết quả:', o: ['20', '9', '54', '1'], a: 0, why: '5 × 4 = 20.' },
      { q: 'Câu trả lời em gõ vào được lưu trong khối:', o: ['Điểm', 'trả lời', 'đi 10 bước', 'liên tục'], a: 1, why: 'Khối “trả lời” lưu câu em vừa nhập.' } ] },
];

const KEY = [
  'Số, biến,<br><b>phép tính</b>.',
  '<b>*</b> nhân,<br><b>/</b> chia.',
  'Biểu thức<br><b>có biến</b>.',
  'So sánh:<br><b>đúng / sai</b>.',
  '<b>Hỏi</b>, trả lời,<br>tính toán.',
];
