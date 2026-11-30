/* ===== BÀI 9B: THỰC HÀNH TẠO ĐỒ DÙNG GIA ĐÌNH THEO VIDEO HƯỚNG DẪN ===== */
const META = { key: 'bai9b', num: '9B', theme: 'go', ic: '🧺', cd: 5, en: 'Đồ dùng gia đình theo video',
  title: 'Bài 9B. Thực hành tạo đồ dùng gia đình theo video hướng dẫn', big: 'Đồ dùng<br>gia đình<br>theo video',
  st2: 'Chủ đề 5 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Bên chiếc bàn gỗ, cùng làm hộp bút xinh từ vật liệu tái chế nhé!',
  cert: 'Tin học 5 – Bài 9B. Đồ dùng gia đình theo video', file: 'Tin5_Bai9B', pass: 8 };

const player = (x, y, w, h, inner = '', pp = .4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#1B2A49" ${ST}/>${inner}<rect x="${x}" y="${y + h - 44}" width="${w}" height="44" fill="#3D405B" stroke="${O}" stroke-width="5"/>
  <path d="M${x + 22} ${y + h - 34} L${x + 44} ${y + h - 22} L${x + 22} ${y + h - 10}Z" fill="#fff"/><rect x="${x + 60}" y="${y + h - 25}" width="${w - 120}" height="8" rx="4" fill="#ADB5BD"/><rect x="${x + 60}" y="${y + h - 25}" width="${(w - 120)*pp}" height="8" rx="4" fill="#FF006E"/>`;
const can = (x, y, s = 1, c = '#FF7F11') => G(x, y, s, `<rect x="-40" y="-60" width="80" height="120" rx="10" fill="${c}" ${ST}/><ellipse cx="0" cy="-60" rx="40" ry="12" fill="#ADB5BD" ${ST}/><rect x="-22" y="-96" width="12" height="40" rx="4" fill="#FFC300" stroke="${O}" stroke-width="3" transform="rotate(-10 -16 -60)"/><rect x="6" y="-100" width="12" height="44" rx="4" fill="#FF006E" stroke="${O}" stroke-width="3" transform="rotate(8 12 -60)"/>`);
const bottle = (x, y, s = 1) => G(x, y, s, `<rect x="-30" y="-50" width="60" height="110" rx="18" fill="#BDE0FE" ${ST}/><rect x="-14" y="-76" width="28" height="28" rx="6" fill="#1982C4" ${ST}/>`);
const COVER = () => svgC(`${player(40, 40, 320, 230, `${can(200, 150, .9)}`)}${can(470, 200, 1, '#2DA44E')}${star(560, 40, 14, '#FFD60A')}${star(420, 60, 10, '#FF006E')}`);
const ILL_T = {
  t1: () => svg(`${player(60, 30, 300, 200, `${can(210, 120, .7)}`)}${pillS(380, 60, 200, 46, '#2DA44E', 'Rõ ràng', 22)}${pillS(380, 120, 200, 46, '#1982C4', 'Vừa sức', 22)}${pillS(380, 180, 200, 46, '#FF7F11', 'An toàn', 22)}
    ${pillS(40, 320, 520, 54, '#8338EC', 'Chọn video phù hợp', 26)}`),
  t2: () => svg(`${bottle(110, 150, 1.1)}${scissors(260, 150, .9)}${glue(390, 150, 1)}${paper(450, 90, 110, 120)}
    ${pillS(40, 320, 520, 54, '#FF7F11', 'Chuẩn bị đủ vật liệu, dụng cụ', 24)}`),
  t3: () => svg(`${player(40, 30, 300, 200, `${scissors(190, 110, .6)}`, .3)}${arr(350, 130, 400, 130, O, 7)}${bottle(480, 140, 1)}
    ${pillS(40, 320, 520, 54, '#1982C4', 'Tạm dừng, làm từng bước', 26)}`),
  t4: () => svg(`${warn(130, 140, 1.6)}${scissors(330, 130, .8)}${person(480, 170, 1, '#2DA44E')}
    ${pillS(40, 320, 520, 54, '#E5383B', 'An toàn: hỏi người lớn khi cần', 24)}`),
  t5: () => svg(`${can(150, 170, 1.2)}${can(300, 170, 1.2, '#2DA44E')}${can(450, 170, 1.2, '#8338EC')}
    ${pillS(40, 320, 520, 54, '#2DA44E', 'Đồ dùng tái chế có ích', 26)}`),
};

const TOPICS = [
  { id: 't1', name: 'Chọn video hướng dẫn', tip: 'Video hay là video rõ ràng, vừa sức, an toàn!',
    html: S4Q(['Tìm video hướng dẫn làm <b>hộp đựng bút</b> từ vỏ chai, vỏ lon.', ''],
      ['Tìm video bằng từ khoá nào?', 'Ví dụ: “<b>làm hộp bút từ vỏ chai</b>”, “đồ dùng tái chế”.'],
      ['Video thế nào là phù hợp?', '<b>Rõ ràng</b>, vừa sức, vật liệu <b>dễ tìm</b>, <b>an toàn</b> khi làm.'],
      ['Gõ <span class="k">từ khoá</span> cụ thể.', 'Chọn video <b>vừa sức, an toàn</b>.', 'Có <b>người lớn</b> đồng ý.']),
    quiz: [
      { q: 'Từ khoá phù hợp để tìm video làm hộp bút từ vỏ chai là:', o: ['vỏ chai', 'làm hộp bút từ vỏ chai', 'hộp', 'bút'], a: 1, why: 'Từ khoá cụ thể giúp tìm đúng video.' },
      { q: 'Video KHÔNG phù hợp để làm theo là video:', o: ['Rõ ràng', 'Vật liệu dễ tìm', 'Hướng dẫn từng bước', 'Dùng dụng cụ nguy hiểm'], a: 3, why: 'Dụng cụ nguy hiểm không an toàn cho em.' } ] },
  { id: 't2', name: 'Chuẩn bị vật liệu', tip: 'Xem phần đầu video để biết cần chuẩn bị gì!',
    html: S4Q(['Xem phần đầu video, liệt kê <b>vật liệu, dụng cụ</b> cần có.', ''],
      ['Cần những vật liệu nào?', 'Vỏ chai/lon sạch, <b>giấy màu</b>, dây trang trí…'],
      ['Cần những dụng cụ nào?', '<b>Kéo</b>, keo dán, bút màu, thước.'],
      ['Xem video để <b>liệt kê</b> vật liệu.', 'Chuẩn bị <span class="k">đủ trước</span> khi làm.', 'Ưu tiên <b>vật liệu tái chế</b>.']),
    quiz: [
      { q: 'Trước khi làm theo video, em nên:', o: ['Chuẩn bị đủ vật liệu, dụng cụ', 'Làm ngay không cần chuẩn bị', 'Tắt video', 'Bỏ qua phần đầu'], a: 0, why: 'Chuẩn bị đủ giúp làm liền mạch.' },
      { q: 'Vật liệu nào là vật liệu tái chế?', o: ['Giấy mới mua', 'Kéo', 'Vỏ chai nhựa đã dùng', 'Keo dán'], a: 2, why: 'Vỏ chai đã dùng là vật liệu tái chế.' } ] },
  { id: 't3', name: 'Làm theo từng bước', tip: 'Xem – dừng – làm – xem tiếp. Cứ thế là xong!',
    html: S4Q(['Làm hộp bút theo video, <b>từng bước một</b>.', ''],
      ['Làm thế nào để theo kịp video?', '<b>Tạm dừng</b> sau mỗi bước, làm xong mới <b>phát tiếp</b>.'],
      ['Bước nào khó, chưa hiểu thì sao?', '<b>Tua lại</b>, giảm <b>tốc độ phát</b> để xem kĩ.'],
      ['<span class="k">Tạm dừng</span> sau mỗi bước.', 'Khó thì <b>tua lại</b>, xem chậm.', 'Làm <b>cẩn thận, kiên nhẫn</b>.']),
    quiz: [
      { q: 'Muốn xem kĩ một bước khó, em có thể:', o: ['Tăng âm lượng', 'Tắt video', 'Tua lại và giảm tốc độ phát', 'Xem video khác'], a: 2, why: 'Tua lại, xem chậm giúp hiểu rõ.' },
      { q: 'Sau mỗi bước trong video, em nên:', o: ['Xem tiếp thật nhanh', 'Tạm dừng và làm theo', 'Tắt máy', 'Đổi video'], a: 1, why: 'Tạm dừng để làm theo cho kịp.' } ] },
  { id: 't4', name: 'An toàn khi làm', tip: 'Kéo, keo, dao – luôn cẩn thận và hỏi người lớn!',
    html: S4Q(['Kể những điều cần chú ý để <b>an toàn</b> khi làm đồ dùng.', ''],
      ['Dùng dụng cụ sắc nhọn thế nào?', '<b>Cẩn thận</b>; việc cắt vỏ lon, vỏ chai nhờ <b>người lớn</b> giúp.'],
      ['Ngồi xem video lâu cần chú ý gì?', 'Ngồi <b>đúng tư thế</b>, cách màn hình phù hợp, nghỉ mắt.'],
      ['Dụng cụ sắc: <span class="k">cẩn thận</span>.', 'Việc khó: <b>nhờ người lớn</b>.', 'Giữ <b>gọn gàng, sạch sẽ</b>.']),
    quiz: [
      { q: 'Cần cắt vỏ lon kim loại, em nên:', o: ['Tự cắt thật nhanh', 'Dùng tay bẻ', 'Bỏ qua bước đó', 'Nhờ người lớn giúp'], a: 3, why: 'Vỏ lon sắc, cần người lớn hỗ trợ.' },
      { q: 'Việc làm nào AN TOÀN?', o: ['Dùng kéo cẩn thận', 'Cầm kéo chạy nhảy', 'Để keo gần mắt', 'Ném dụng cụ'], a: 0, why: 'Dùng kéo cẩn thận là an toàn.' } ] },
  { id: 't5', name: 'Đồ dùng có ích', tip: 'Ôn lại: chọn video – chuẩn bị – làm theo – an toàn!',
    html: S4Q(['Giới thiệu <b>hộp bút</b> em làm và công dụng của nó.', ''],
      ['Làm đồ dùng tái chế có lợi gì?', 'Tiết kiệm, <b>bảo vệ môi trường</b>, rèn đôi tay khéo léo.'],
      ['Video hướng dẫn giúp gì cho em?', 'Học cách làm <b>trực quan</b>, xem lại được nhiều lần.'],
      ['Chọn video, <b>chuẩn bị</b> đủ.', 'Làm theo <span class="k">từng bước</span>.', 'Tái chế, <b>bảo vệ môi trường</b>.']),
    quiz: [
      { q: 'Làm đồ dùng từ vật liệu tái chế giúp:', o: ['Bảo vệ môi trường', 'Tốn nhiều tiền', 'Gây ô nhiễm', 'Không có ích'], a: 0, why: 'Tái chế giảm rác thải, bảo vệ môi trường.' },
      { q: 'Ưu điểm của video hướng dẫn là:', o: ['Chỉ xem được một lần', 'Xem lại được nhiều lần, trực quan', 'Không có hình', 'Khó hiểu'], a: 1, why: 'Video trực quan, xem lại được nhiều lần.' } ] },
];

const KEY = [
  'Video <b>vừa sức,<br>an toàn</b>.',
  'Chuẩn bị<br><b>vật liệu</b>.',
  'Dừng,<br><b>làm theo</b>.',
  '<b>An toàn</b><br>khi làm.',
  'Tái chế<br><b>có ích</b>.',
];
