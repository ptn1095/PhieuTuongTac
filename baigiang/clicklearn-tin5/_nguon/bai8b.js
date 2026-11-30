/* ===== BÀI 8B: LÀM SẢN PHẨM THỦ CÔNG THEO VIDEO HƯỚNG DẪN ===== */
const META = { key: 'bai8b', num: '8B', theme: 'tuyet', ic: '⛵', cd: 5, en: 'Thủ công theo video hướng dẫn',
  title: 'Bài 8B. Làm sản phẩm thủ công theo video hướng dẫn', big: 'Thủ công<br>theo video<br>hướng dẫn',
  st2: 'Chủ đề 5 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Ngày đông ở nhà, cùng xem video gấp thuyền giấy thật vui nhé!',
  cert: 'Tin học 5 – Bài 8B. Thủ công theo video hướng dẫn', file: 'Tin5_Bai8B', pass: 8 };

const boat = (x, y, s = 1, c = '#fff') => G(x, y, s, `<path d="M-90 0 H90 L60 40 H-60Z" fill="${c}" ${ST}/><path d="M-60 0 L0 -80 L60 0Z" fill="${c}" ${ST}/><path d="M0 -80 V0" stroke="${O}" stroke-width="4"/>`);
const player = (x, y, w, h, inner = '', pp = .4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#1B2A49" ${ST}/>${inner}<rect x="${x}" y="${y + h - 44}" width="${w}" height="44" fill="#3D405B" stroke="${O}" stroke-width="5"/>
  <path d="M${x + 22} ${y + h - 34} L${x + 44} ${y + h - 22} L${x + 22} ${y + h - 10}Z" fill="#fff"/><rect x="${x + 60}" y="${y + h - 25}" width="${w - 170}" height="8" rx="4" fill="#ADB5BD"/><rect x="${x + 60}" y="${y + h - 25}" width="${(w - 170)*pp}" height="8" rx="4" fill="#FF006E"/>
  <text x="${x + w - 80}" y="${y + h - 14}" font-size="18" fill="#fff" ${F}>⚙</text><rect x="${x + w - 46}" y="${y + h - 32}" width="26" height="20" fill="none" stroke="#fff" stroke-width="3"/>`;
const COVER = () => svgC(`${player(40, 30, 340, 240, `${boat(210, 150, .9, '#FFD60A')}`)}${boat(490, 200, .9, '#8ECAE6')}${star(560, 40, 14, '#FFD60A')}${star(450, 60, 10, '#FF006E')}`);
const ILL_T = {
  t1: () => svg(`${browser(40, 30, 520, 270, `<rect x="80" y="90" width="440" height="44" rx="22" fill="#fff" stroke="${O}" stroke-width="3"/>${txt(300, 120, 'Paper Boat Origami Tutorial', 22)}${[0, 1].map(i => `${player(80 + i*230, 150, 210, 130, `${boat(185 + i*230, 205, .45, '#FFD60A')}`)}`).join('')}`, 'YouTube')}
    ${pillS(60, 320, 480, 54, '#E5383B', 'Tìm video bằng từ khoá', 26)}`),
  t2: () => svg(`${player(60, 30, 480, 260, `${boat(300, 140, 1, '#FFD60A')}`)}
    ${pillS(20, 320, 180, 46, '#2DA44E', '▶ ⏸ Phát/dừng', 18)}${pillS(210, 320, 180, 46, '#1982C4', 'Tua, xem lại', 18)}${pillS(400, 320, 180, 46, '#8338EC', '⚙ Tốc độ', 18)}`),
  t3: () => svg(`${paper(60, 60, 160, 160)}${arr(240, 140, 290, 140, O, 6)}<path d="M330 200 L400 80 L470 200Z" fill="#fff" ${ST}/>${arr(480, 140, 520, 140, O, 6)}${boat(540, 170, .35, '#FFD60A')}
    ${pillS(40, 320, 520, 54, '#FF7F11', 'Dừng video, làm theo từng bước', 22)}`),
  t4: () => svg(`${boat(170, 160, 1.1, '#FFD60A')}${boat(420, 170, .9, '#FF8FAB')}${rain(330, 50, 3)}
    ${pillS(40, 320, 520, 54, '#2DA44E', 'Hoàn thiện và trang trí sản phẩm', 22)}`),
  t5: () => svg(`${vflow([['#E5383B', 'Tìm video phù hợp'], ['#1982C4', 'Điều khiển video'], ['#2DA44E', 'Làm theo từng bước']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Tìm video hướng dẫn', tip: 'Từ khoá đúng – video hay hiện ra ngay!',
    html: S4Q(['Tìm video hướng dẫn <b>gấp thuyền giấy</b>.', 'Gợi ý: “gấp thuyền giấy” hoặc “Paper Boat Origami Tutorial”.'],
      ['Tìm video ở đâu, bằng cách nào?', 'Trên <b>YouTube</b> hoặc máy tìm kiếm, gõ <b>từ khoá</b> rồi lọc <b>Video</b>.'],
      ['Chọn video thế nào cho phù hợp?', 'Video <b>rõ ràng</b>, dễ làm theo, thời lượng vừa phải, có <b>người lớn</b> cho phép.'],
      ['Gõ <span class="k">từ khoá</span> tìm video.', 'Chọn video <b>rõ, dễ làm theo</b>.', 'Có <b>người lớn</b> đồng ý.']),
    quiz: [
      { q: 'Muốn tìm video hướng dẫn gấp thuyền, em gõ từ khoá:', o: ['con mèo', 'gấp thuyền giấy', 'bài hát', 'trò chơi'], a: 1, why: 'Từ khoá đúng ý giúp tìm đúng video.' },
      { q: 'Video hướng dẫn phù hợp là video:', o: ['Rõ ràng, dễ làm theo', 'Rất dài, khó hiểu', 'Có nội dung đáng sợ', 'Không có hình'], a: 0, why: 'Video rõ ràng giúp làm theo dễ dàng.' } ] },
  { id: 't2', name: 'Điều khiển video', tip: 'Dừng, tua, chậm lại – video chiều theo em!',
    html: S4Q(['Quan sát <b>thanh điều khiển</b> phía dưới video.', ''],
      ['Các nút điều khiển chính là gì?', '<b>▶ Phát / ⏸ Tạm dừng</b>, thanh <b>tiến trình</b> để tua, âm lượng, toàn màn hình.'],
      ['Video nhanh quá thì làm sao?', 'Nháy <b>⚙ Cài đặt</b> → <b>Tốc độ phát</b> → chọn chậm hơn (0.75).'],
      ['<b>▶ / ⏸</b>: phát, tạm dừng.', '<span class="k">Thanh tiến trình</span>: tua lại.', '<b>⚙</b>: đổi tốc độ phát.']),
    quiz: [
      { q: 'Muốn xem lại một bước vừa làm, em:', o: ['Tắt video', 'Tăng âm lượng', 'Kéo thanh tiến trình lùi lại', 'Mở video khác'], a: 2, why: 'Thanh tiến trình giúp tua lại.' },
      { q: 'Video chạy nhanh quá, em có thể:', o: ['Bỏ qua', 'Tắt máy', 'Tăng âm lượng', 'Giảm tốc độ phát'], a: 3, why: 'Giảm tốc độ phát để theo kịp.' } ] },
  { id: 't3', name: 'Làm theo từng bước', tip: 'Xem một bước – dừng lại – làm theo – xem tiếp!',
    html: S4Q(['Chuẩn bị <b>giấy</b>, xem video và gấp thuyền.', ''],
      ['Làm sao để không bị theo không kịp?', 'Xem một bước → <b>tạm dừng</b> → làm theo → <b>phát tiếp</b>.'],
      ['Làm sai một bước thì sao?', 'Tua lại, <b>xem kĩ</b> bước đó và làm lại.'],
      ['Xem – <span class="k">tạm dừng</span> – làm theo.', 'Sai thì <b>tua lại</b> xem kĩ.', 'Kiên nhẫn, <b>cẩn thận</b>.']),
    quiz: [
      { q: 'Cách làm theo video hiệu quả là:', o: ['Xem một bước, tạm dừng, làm theo', 'Xem hết rồi đoán', 'Không cần xem', 'Xem thật nhanh'], a: 0, why: 'Tạm dừng từng bước giúp làm đúng.' },
      { q: 'Gấp sai một bước, em nên:', o: ['Bỏ cuộc', 'Tua lại xem kĩ bước đó', 'Vứt giấy', 'Xem video khác ngay'], a: 1, why: 'Xem lại giúp em sửa sai.' } ] },
  { id: 't4', name: 'Hoàn thiện sản phẩm', tip: 'Tô màu, vẽ trang trí – thuyền của em là độc nhất!',
    html: S4Q(['Trang trí thuyền giấy và <b>thả thử</b> vào chậu nước.', ''],
      ['Có thể trang trí thế nào?', 'Tô màu, vẽ hoạ tiết, dán <b>cờ nhỏ</b> lên cánh buồm.'],
      ['Khi làm thủ công cần chú ý gì?', 'Dùng kéo, keo <b>cẩn thận</b>; dọn dẹp <b>gọn gàng</b> sau khi làm.'],
      ['Trang trí <span class="k">sáng tạo</span>.', 'Dùng kéo, keo <b>an toàn</b>.', 'Dọn dẹp <b>gọn gàng</b>.']),
    quiz: [
      { q: 'Khi dùng kéo làm thủ công, em cần:', o: ['Chạy nhảy cầm kéo', 'Chĩa kéo vào bạn', 'Cẩn thận, cất đúng chỗ', 'Ném kéo'], a: 2, why: 'Dùng kéo cẩn thận để an toàn.' },
      { q: 'Làm thủ công xong, em nên:', o: ['Để bừa bộn', 'Bỏ giấy vụn dưới đất', 'Đi chơi ngay', 'Dọn dẹp gọn gàng'], a: 3, why: 'Dọn dẹp giữ nơi học tập sạch sẽ.' } ] },
  { id: 't5', name: 'Học từ video', tip: 'Ôn lại: tìm – điều khiển – làm theo – hoàn thiện!',
    html: S4Q(['Nêu các bước <b>làm sản phẩm theo video</b>.', ''],
      ['Các bước chính là gì?', '<b>Tìm video</b> → chuẩn bị vật liệu → xem, <b>dừng</b>, làm theo → hoàn thiện.'],
      ['Video hướng dẫn giúp gì cho em?', 'Học được <b>kĩ năng mới</b> một cách trực quan, dễ hiểu.'],
      ['Tìm video <b>phù hợp</b>.', '<span class="k">Điều khiển</span> video khéo léo.', 'Học được <b>kĩ năng mới</b>.']),
    quiz: [
      { q: 'Bước đầu tiên khi làm sản phẩm theo video là:', o: ['Tìm video phù hợp', 'Trang trí sản phẩm', 'Dọn dẹp', 'Tắt máy'], a: 0, why: 'Cần tìm video trước.' },
      { q: 'Video hướng dẫn giúp em:', o: ['Không phải làm gì', 'Học kĩ năng mới trực quan, dễ hiểu', 'Chỉ để giải trí', 'Quên bài học'], a: 1, why: 'Video giúp học kĩ năng trực quan.' } ] },
];

const KEY = [
  'Tìm video<br>bằng <b>từ khoá</b>.',
  '▶ ⏸, tua,<br><b>tốc độ</b>.',
  'Dừng,<br><b>làm theo</b>.',
  'Trang trí,<br><b>an toàn</b>.',
  'Học <b>kĩ năng</b><br>từ video.',
];
