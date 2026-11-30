/* ===== BÀI 16: TỪ KỊCH BẢN ĐẾN CHƯƠNG TRÌNH ===== */
const META = { key: 'bai16', num: 16, theme: 'lauda', ic: '🎬', cd: 6, en: 'Từ kịch bản đến chương trình',
  title: 'Bài 16. Từ kịch bản đến chương trình', big: 'Từ kịch bản<br>đến chương trình',
  st2: 'Chủ đề 6 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Chào nhà biên kịch nhí! Hôm nay ta biến câu chuyện thành chương trình!',
  cert: 'Tin học 5 – Bài 16. Từ kịch bản đến chương trình', file: 'Tin5_Bai16', pass: 8 };

const script = (x, y, lines) => `<rect x="${x + 6}" y="${y + 6}" width="230" height="${lines.length*40 + 50}" fill="#000" opacity=".12"/><rect x="${x}" y="${y}" width="230" height="${lines.length*40 + 50}" fill="#FFF8E4" ${ST}/>${txt(x + 115, y + 32, 'KỊCH BẢN', 22, '#8338EC')}${lines.map((t, i) => `<text x="${x + 16}" y="${y + 68 + i*40}" font-size="18" fill="${O}" ${F}>${i + 1}. ${t}</text>`).join('')}`;
const COVER = () => svgC(`${script(40, 40, ['Mèo chào', 'Đi tới bạn', 'Cùng nhảy múa'])}${arr(285, 150, 335, 150, O, 7)}${sblock(345, 70, 220, '#FFBF00', 'khi bấm cờ xanh', 18)}${sblock(345, 124, 220, '#9966FF', 'nói Xin chào', 18)}${sblock(345, 178, 220, '#4C97FF', 'đi 100 bước', 18)}${star(560, 320, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${script(40, 30, ['Bối cảnh: công viên', 'Nhân vật: mèo, chó', 'Mèo chào chó', 'Hai bạn đi dạo'])}${sprite(390, 150, .7)}${sprite(510, 150, .6)}
    ${pillS(40, 320, 520, 54, '#8338EC', 'Kịch bản: ai, ở đâu, làm gì', 24)}`),
  t2: () => svg(`${stageB(40, 30, 320, 240, `${tree(110, 200, .45)}${sun(310, 70, 24)}${sprite(200, 220, .5)}${sprite(290, 220, .45)}`)}${pillS(380, 70, 200, 50, '#1982C4', 'Phông nền', 22)}${pillS(380, 140, 200, 50, '#2DA44E', 'Nhân vật', 22)}
    ${pillS(40, 320, 520, 54, '#2DA44E', 'Chuẩn bị sân khấu theo kịch bản', 22)}`),
  t3: () => svg(`${grid(40, 40, [['Kịch bản', 'Lệnh'], ['Mèo chào', 'nói Xin chào'], ['Đi tới bạn', 'đi 100 bước'], ['Nhảy 3 lần', 'lặp lại 3']], [230, 290], 54, 22)}
    ${pillS(40, 320, 520, 54, '#FFBF00', 'Mỗi ý kịch bản → khối lệnh', 24, 0, O)}`),
  t4: () => svg(`${bug(120, 150, 1.3)}${arr(200, 150, 280, 150, O, 7)}${flag(330, 150, 1.1)}${tick(500, 150, 1.4)}
    ${pillS(40, 320, 520, 54, '#E5383B', 'Chạy thử, tìm và sửa lỗi', 26)}`),
  t5: () => svg(`${vflow([['#8338EC', 'Viết kịch bản'], ['#FFBF00', 'Lập trình'], ['#2DA44E', 'Chạy thử, sửa, chia sẻ']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};
function flag(x, y, s = 1) { return G(x, y, s, `<line x1="0" y1="-30" x2="0" y2="34" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 -30 Q20 -40 40 -30 Q60 -20 76 -28 V10 Q60 18 40 8 Q20 -2 0 8Z" fill="#2DA44E" ${ST}/>`); }

const TOPICS = [
  { id: 't1', name: 'Viết kịch bản', tip: 'Kịch bản như tờ giấy kế hoạch của nhà làm phim!',
    html: S4Q(['Nghĩ một câu chuyện ngắn: <b>mèo gặp chó ở công viên</b>.', ''],
      ['Kịch bản cần nêu những gì?', '<b>Bối cảnh</b> (ở đâu), <b>nhân vật</b> (ai), <b>hành động</b> theo thứ tự (làm gì).'],
      ['Vì sao viết kịch bản trước?', 'Để biết rõ cần <b>phông nền, nhân vật, lệnh</b> nào, lập trình không bị rối.'],
      ['Kịch bản: <b>ở đâu, ai, làm gì</b>.', 'Hành động theo <span class="k">thứ tự</span>.', 'Viết <b>trước</b> khi lập trình.']),
    quiz: [
      { q: 'Kịch bản cho chương trình KHÔNG cần nêu:', o: ['Nhân vật', 'Bối cảnh', 'Hành động của nhân vật', 'Giá tiền máy tính'], a: 3, why: 'Kịch bản nêu bối cảnh, nhân vật, hành động.' },
      { q: 'Viết kịch bản trước khi lập trình giúp:', o: ['Lập trình rõ ràng, không rối', 'Chương trình chạy sai', 'Tốn thời gian vô ích', 'Không cần lệnh'], a: 0, why: 'Kịch bản giúp lập trình mạch lạc.' } ] },
  { id: 't2', name: 'Chuẩn bị sân khấu', tip: 'Chọn phông nền và nhân vật giống như kịch bản!',
    html: S4Q(['Chuẩn bị <b>phông nền công viên</b>, nhân vật <b>mèo</b> và <b>chó</b>.', ''],
      ['Thêm phông nền ở đâu?', 'Nút <b>Chọn phông nền</b> ở góc dưới bên phải.'],
      ['Thêm nhân vật ở đâu?', 'Nút <b>Chọn một nhân vật</b>; đặt <b>vị trí, kích thước</b> phù hợp.'],
      ['Chọn <span class="k">phông nền</span> theo bối cảnh.', 'Thêm <b>nhân vật</b> theo kịch bản.', 'Đặt <b>vị trí</b> ban đầu.']),
    quiz: [
      { q: 'Kịch bản diễn ra ở công viên, em cần chọn:', o: ['Nhân vật công viên', 'Phông nền công viên', 'Âm thanh công viên', 'Biến công viên'], a: 1, why: 'Bối cảnh được thể hiện bằng phông nền.' },
      { q: 'Nút thêm nhân vật mới nằm ở:', o: ['Nhóm Chuyển động', 'Thanh tiêu đề', 'Vùng nhân vật', 'Lá cờ xanh'], a: 2, why: 'Thêm nhân vật trong vùng nhân vật.' } ] },
  { id: 't3', name: 'Chuyển kịch bản thành lệnh', tip: 'Mỗi câu trong kịch bản tương ứng vài khối lệnh!',
    html: S4Q(['Chuyển từng ý trong kịch bản thành <b>khối lệnh</b> Scratch.', ''],
      ['“Mèo chào” dùng lệnh gì?', '“<b>nói Xin chào trong 2 giây</b>” (Hiển thị).'],
      ['“Hai bạn nhảy 3 lần” dùng gì?', 'Khối <b>lặp lại 3</b> chứa lệnh thay đổi y lên và xuống.'],
      ['Mỗi ý → <span class="k">khối lệnh</span> phù hợp.', 'Dùng <b>tuần tự, lặp, rẽ nhánh</b>.', 'Có thể dùng <b>biến</b>.']),
    quiz: [
      { q: 'Ý “Mèo đi tới chỗ bạn chó” chuyển thành lệnh nhóm:', o: ['Âm thanh', 'Các biến', 'Chuyển động', 'Bút vẽ'], a: 2, why: 'Di chuyển là nhóm Chuyển động.' },
      { q: 'Ý “Nhảy múa 5 lần” nên dùng:', o: ['Khối nếu … thì', 'Lệnh nói', 'Biến', 'Khối lặp lại 5'], a: 3, why: 'Làm nhiều lần thì dùng khối lặp.' } ] },
  { id: 't4', name: 'Chạy thử và sửa lỗi', tip: 'Lỗi là bạn – tìm ra lỗi là em giỏi hơn!',
    html: S4Q(['Chạy chương trình. Mèo nói <b>trước khi</b> đi tới bạn – sai kịch bản!', ''],
      ['Lỗi này do đâu?', 'Do <b>thứ tự lệnh</b> chưa đúng như kịch bản.'],
      ['Sửa lỗi thế nào?', 'So sánh với kịch bản, <b>đổi chỗ</b> lệnh, rồi <b>chạy thử lại</b>.'],
      ['<b>Chạy thử</b> nhiều lần.', 'So sánh với <span class="k">kịch bản</span>.', 'Sửa lỗi, <b>chạy lại</b>.']),
    quiz: [
      { q: 'Chương trình chạy không đúng kịch bản, em nên:', o: ['So sánh với kịch bản và sửa lệnh', 'Xoá hết làm lại', 'Bỏ cuộc', 'Đổi phông nền'], a: 0, why: 'So sánh để tìm và sửa lỗi.' },
      { q: 'Sửa lỗi xong, em cần:', o: ['Tắt máy ngay', 'Chạy thử lại để kiểm tra', 'Xoá nhân vật', 'Không làm gì'], a: 1, why: 'Chạy lại để chắc đã hết lỗi.' } ] },
  { id: 't5', name: 'Chương trình hoàn chỉnh', tip: 'Ôn lại: kịch bản – sân khấu – lệnh – sửa lỗi – lưu!',
    html: S4Q(['Hoàn thiện, <b>lưu</b> và giới thiệu chương trình của em.', ''],
      ['Các bước từ kịch bản đến chương trình?', 'Viết <b>kịch bản</b> → chuẩn bị sân khấu → <b>lập trình</b> → chạy thử, sửa lỗi → lưu.'],
      ['Lưu chương trình thế nào?', '<b>Tệp → Lưu về máy tính của bạn</b>, đặt tên rõ nghĩa (đuôi .sb3).'],
      ['<b>Kịch bản</b> → chương trình.', 'Chạy thử, <span class="k">sửa lỗi</span>.', '<b>Lưu</b> và chia sẻ.']),
    quiz: [
      { q: 'Bước đầu tiên khi làm một chương trình kể chuyện là:', o: ['Lưu tệp', 'Sửa lỗi', 'Viết kịch bản', 'Chọn màu bút'], a: 2, why: 'Viết kịch bản trước tiên.' },
      { q: 'Tệp chương trình Scratch được lưu với đuôi:', o: ['.docx', '.png', '.pptx', '.sb3'], a: 3, why: 'Tệp Scratch có đuôi .sb3.' } ] },
];

const KEY = [
  'Kịch bản:<br><b>ở đâu, ai, làm gì</b>.',
  '<b>Phông nền</b>,<br>nhân vật.',
  'Ý → <b>khối lệnh</b>.',
  'Chạy thử,<br><b>sửa lỗi</b>.',
  'Hoàn thiện,<br><b>lưu .sb3</b>.',
];
