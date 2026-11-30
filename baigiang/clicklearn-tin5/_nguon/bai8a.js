/* ===== BÀI 8A: LÀM QUEN VỚI PHẦN MỀM ĐỒ HOẠ ===== */
const META = { key: 'bai8a', num: '8A', theme: 'nghinle', ic: '🎨', cd: 5, en: 'Làm quen với phần mềm đồ hoạ',
  title: 'Bài 8A. Làm quen với phần mềm đồ hoạ', big: 'Làm quen<br>phần mềm<br>đồ hoạ',
  st2: 'Chủ đề 5 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Dưới ánh trăng cung điện, em sẽ trở thành hoạ sĩ máy tính!',
  cert: 'Tin học 5 – Bài 8A. Làm quen với phần mềm đồ hoạ', file: 'Tin5_Bai8A', pass: 8 };

const pal = (x, y) => ['#000', '#fff', '#E5383B', '#FF7F11', '#FFC300', '#2DA44E', '#1982C4', '#8338EC'].map((c, i) => `<rect x="${x + (i % 4)*40}" y="${y + Math.floor(i/4)*40}" width="32" height="32" rx="6" fill="${c}" stroke="${O}" stroke-width="3"/>`).join('');
const tool = (x, y, t, c = '#fff') => `<rect x="${x}" y="${y}" width="56" height="56" rx="12" fill="${c}" ${ST}/><text x="${x + 28}" y="${y + 38}" text-anchor="middle" font-size="26">${t}</text>`;
const COVER = () => svgC(`${winbox(40, 30, 520, 280, 'Paint', `${tool(60, 90, '✏️')}${tool(60, 156, '🪣')}${tool(60, 222, 'A')}<rect x="140" y="90" width="400" height="200" fill="#fff" stroke="#ADB5BD" stroke-width="3"/>${sun(240, 160, 30)}${house(400, 250, .5)}`, '#8338EC')}${star(570, 330, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${winbox(40, 30, 520, 270, 'Paint', `<rect x="60" y="80" width="480" height="50" fill="#F1F3F5" stroke="${O}" stroke-width="3"/>${txt(300, 113, 'Thanh công cụ', 22)}<rect x="60" y="140" width="480" height="140" fill="#fff" stroke="#ADB5BD" stroke-width="3"/>${txt(300, 220, 'Vùng vẽ', 28, '#ADB5BD')}`, '#8338EC')}
    ${pillS(60, 320, 480, 54, '#8338EC', 'Giao diện phần mềm đồ hoạ', 24)}`),
  t2: () => svg(`${tool(60, 60, '✏️')}${tool(140, 60, '🖌️')}${tool(220, 60, '🧽')}${tool(300, 60, '🪣')}${tool(380, 60, 'A')}${tool(460, 60, '⬚')}
    ${['Bút chì', 'Cọ', 'Tẩy', 'Tô màu', 'Chữ', 'Chọn'].map((t, i) => txt(88 + i*80, 150, t, 16)).join('')}${pillS(60, 320, 480, 54, '#FF7F11', 'Các công cụ vẽ', 26)}`),
  t3: () => svg(`${pal(60, 70)}${[0, 1, 2].map(i => `<rect x="${260 + i*100}" y="70" width="80" height="80" rx="${i === 1 ? 40 : 8}" fill="${['#FF006E', '#FFC300', '#2DA44E'][i]}" ${ST}/>`).join('')}<path d="M300 180 L340 250 L260 250Z" fill="#1982C4" ${ST}/>${star(450, 220, 36, '#8338EC')}
    ${pillS(40, 320, 520, 54, '#1982C4', 'Bảng màu, hình có sẵn (Shapes)', 22)}`),
  t4: () => svg(`<rect x="60" y="50" width="200" height="160" rx="6" fill="#fff" ${ST}/><circle cx="160" cy="130" r="50" fill="none" stroke="${O}" stroke-width="6"/>${tool(290, 100, '🪣')}${arr(360, 128, 400, 128, O, 6)}<rect x="410" y="50" width="160" height="160" rx="6" fill="#fff" ${ST}/><circle cx="490" cy="130" r="50" fill="#FFC300" stroke="${O}" stroke-width="6"/>
    ${pillS(40, 320, 520, 54, '#FFC300', 'Tô màu vùng kín bằng thùng sơn', 22, 0, O)}`),
  t5: () => svg(`${vflow([['#8338EC', 'Chọn công cụ'], ['#1982C4', 'Chọn màu'], ['#2DA44E', 'Vẽ, tô, lưu tranh']], 150, 40, 300, 110, 26)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Phần mềm đồ hoạ là gì?', tip: 'Phần mềm đồ hoạ là hộp bút màu trong máy tính!',
    html: S4Q(['Khởi động phần mềm <b>đồ hoạ</b> (ví dụ <b>Paint</b>), quan sát màn hình.', ''],
      ['Phần mềm đồ hoạ dùng để làm gì?', 'Để <b>vẽ tranh</b>, tô màu, chỉnh sửa hình ảnh, tạo sản phẩm số.'],
      ['Màn hình Paint gồm những vùng nào?', '<b>Thanh công cụ</b> (công cụ, màu) ở trên và <b>vùng vẽ</b> trắng.'],
      ['Phần mềm <span class="k">đồ hoạ</span>: vẽ, tô, sửa ảnh.', '<b>Thanh công cụ</b> ở trên.', '<b>Vùng vẽ</b> trắng ở giữa.']),
    quiz: [
      { q: 'Phần mềm đồ hoạ dùng để:', o: ['Soạn thảo văn bản', 'Vẽ tranh, chỉnh sửa hình ảnh', 'Tính toán', 'Lướt web'], a: 1, why: 'Phần mềm đồ hoạ dùng để vẽ và sửa ảnh.' },
      { q: 'Vùng trắng lớn giữa cửa sổ Paint là:', o: ['Vùng vẽ', 'Thanh công cụ', 'Bảng màu', 'Thanh tiêu đề'], a: 0, why: 'Vùng trắng là nơi em vẽ.' } ] },
  { id: 't2', name: 'Các công cụ vẽ', tip: 'Bút chì nét mảnh, cọ nét mềm, tẩy xoá chỗ sai!',
    html: S4Q(['Thử từng <b>công cụ</b>: bút chì, cọ vẽ, tẩy.', ''],
      ['Bút chì và cọ vẽ khác nhau thế nào?', 'Bút chì vẽ <b>nét mảnh</b>; cọ vẽ có <b>nhiều kiểu nét</b>, to, mềm.'],
      ['Vẽ sai thì làm sao?', 'Dùng <b>Tẩy</b> (Eraser) hoặc nhấn <b>Ctrl + Z</b>.'],
      ['<b>Bút chì</b>, <b>cọ</b>: vẽ nét.', '<span class="k">Tẩy</span> hoặc Ctrl + Z: xoá sai.', 'Chọn <b>độ dày</b> nét vẽ.']),
    quiz: [
      { q: 'Công cụ dùng để xoá phần vẽ sai là:', o: ['Bút chì', 'Thùng sơn', 'Tẩy', 'Chữ A'], a: 2, why: 'Tẩy (Eraser) xoá phần vẽ sai.' },
      { q: 'Phím tắt để huỷ thao tác vừa vẽ là:', o: ['Ctrl + S', 'Ctrl + C', 'Ctrl + V', 'Ctrl + Z'], a: 3, why: 'Ctrl + Z huỷ thao tác vừa làm.' } ] },
  { id: 't3', name: 'Màu sắc và hình có sẵn', tip: 'Hình tròn, vuông, sao có sẵn – kéo thả là xong!',
    html: S4Q(['Vẽ <b>mặt trời</b> và <b>ngôi nhà</b> bằng các hình có sẵn.', 'Gợi ý: nhóm Shapes.'],
      ['Chọn màu vẽ ở đâu?', 'Nháy vào ô màu trong <b>bảng màu</b> (Colors).'],
      ['Vẽ hình có sẵn thế nào?', 'Chọn hình trong <b>Shapes</b> → <b>kéo thả chuột</b> trên vùng vẽ.'],
      ['Chọn màu ở <b>bảng màu</b>.', 'Hình có sẵn: <span class="k">Shapes</span>.', '<b>Kéo thả</b> để vẽ hình.']),
    quiz: [
      { q: 'Nhóm công cụ chứa hình tròn, hình vuông, ngôi sao là:', o: ['Shapes', 'Colors', 'Text', 'Eraser'], a: 0, why: 'Shapes chứa các hình có sẵn.' },
      { q: 'Để vẽ hình có sẵn lên vùng vẽ, em:', o: ['Nháy đúp', 'Kéo thả chuột', 'Nhấn Enter', 'Gõ tên hình'], a: 1, why: 'Kéo thả chuột để vẽ hình.' } ] },
  { id: 't4', name: 'Tô màu', tip: 'Vùng phải kín thì màu mới không tràn ra ngoài!',
    html: S4Q(['Tô màu vàng cho <b>mặt trời</b>.', ''],
      ['Tô màu bằng công cụ nào?', '<b>Thùng sơn</b> (Fill with color): chọn màu → nháy vào vùng cần tô.'],
      ['Vì sao màu bị tràn ra ngoài?', 'Vì đường viền <b>chưa kín</b>; cần vẽ nối kín rồi tô lại.'],
      ['<span class="k">Thùng sơn</span>: tô vùng kín.', 'Chọn màu <b>trước</b> khi tô.', 'Viền hở → màu <b>tràn</b>.']),
    quiz: [
      { q: 'Công cụ thùng sơn dùng để:', o: ['Vẽ nét', 'Tẩy', 'Tô màu vùng kín', 'Viết chữ'], a: 2, why: 'Thùng sơn tô màu cho vùng kín.' },
      { q: 'Tô màu bị tràn ra ngoài là do:', o: ['Màu quá đẹp', 'Vùng vẽ quá to', 'Máy hỏng', 'Đường viền chưa kín'], a: 3, why: 'Viền hở làm màu tràn ra.' } ] },
  { id: 't5', name: 'Bức tranh đầu tiên', tip: 'Ôn lại: công cụ – màu – hình – tô – lưu!',
    html: S4Q(['Vẽ bức tranh <b>Ngôi nhà của em</b> và lưu lại.', ''],
      ['Các bước vẽ tranh là gì?', 'Vẽ hình (<b>Shapes</b>, bút) → <b>tô màu</b> → thêm chi tiết → lưu.'],
      ['Lưu tranh thế nào?', '<b>Ctrl + S</b>, đặt tên, chọn kiểu <b>PNG</b> hoặc <b>JPG</b> → Save.'],
      ['Vẽ hình, <b>tô màu</b>.', 'Thêm <b>chi tiết</b> sáng tạo.', '<span class="k">Ctrl + S</span> lưu tranh.']),
    quiz: [
      { q: 'Tranh vẽ trong Paint thường được lưu dưới dạng:', o: ['PNG hoặc JPG', 'DOCX', 'PPTX', 'MP3'], a: 0, why: 'Ảnh thường lưu dạng PNG hoặc JPG.' },
      { q: 'Phần mềm Paint là phần mềm:', o: ['Soạn thảo', 'Đồ hoạ', 'Trình chiếu', 'Lập trình'], a: 1, why: 'Paint là phần mềm đồ hoạ.' } ] },
];

const KEY = [
  'Đồ hoạ:<br><b>vẽ, sửa ảnh</b>.',
  'Bút, cọ,<br><b>tẩy</b>.',
  'Bảng màu,<br><b>Shapes</b>.',
  '<b>Thùng sơn</b>:<br>vùng kín.',
  'Vẽ, tô,<br><b>lưu PNG</b>.',
];
