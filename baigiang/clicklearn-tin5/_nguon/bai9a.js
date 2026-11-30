/* ===== BÀI 9A: SỬ DỤNG PHẦN MỀM ĐỒ HOẠ TẠO SẢN PHẨM SỐ ===== */
const META = { key: 'bai9a', num: '9A', theme: 'mausac', ic: '🖌️', cd: 5, en: 'Đồ hoạ tạo sản phẩm số',
  title: 'Bài 9A. Sử dụng phần mềm đồ hoạ tạo sản phẩm số', big: 'Đồ hoạ<br>tạo sản phẩm số',
  st2: 'Chủ đề 5 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Màu sắc rực rỡ đang chờ em – cùng làm tấm thiệp số thật đẹp!',
  cert: 'Tin học 5 – Bài 9A. Đồ hoạ tạo sản phẩm số', file: 'Tin5_Bai9A', pass: 8 };

const canvasP = (x, y, w, h, inner = '') => `<rect x="${x + 6}" y="${y + 6}" width="${w}" height="${h}" fill="#000" opacity=".12"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" ${ST}/>${inner}`;
const COVER = () => svgC(`${canvasP(60, 30, 340, 270, `${txt(230, 85, 'Chúc mừng sinh nhật', 24, '#FF006E')}${G(230, 200, 1, `<rect x="-70" y="-30" width="140" height="70" rx="10" fill="#FF8FAB" ${ST}/><rect x="-50" y="-60" width="100" height="34" rx="8" fill="#FFF3BF" ${ST}/><rect x="-4" y="-90" width="8" height="30" fill="#8338EC"/>`)}`)}${star(480, 120, 40, '#FFD60A')}${star(520, 260, 24, '#FF006E')}`);
const ILL_T = {
  t1: () => svg(`${canvasP(60, 40, 220, 160, `${txt(170, 90, 'Thiệp', 24, '#FF006E')}${flower(170, 170, .5)}`)}${canvasP(320, 40, 220, 160, `${txt(430, 90, 'Áp phích', 24, '#1982C4')}${tree(430, 160, .35)}`)}
    ${pillS(40, 240, 250, 46, '#FF006E', 'Thiệp chúc mừng', 20)}${pillS(310, 240, 250, 46, '#1982C4', 'Áp phích, tranh', 20)}${pillS(60, 330, 480, 50, '#8338EC', 'Sản phẩm số', 26)}`),
  t2: () => svg(`${canvasP(60, 40, 300, 240, `<rect x="90" y="70" width="240" height="180" fill="#FFF0F6"/>${[0, 1, 2].map(i => `<circle cx="${130 + i*70}" cy="210" r="${24 - i*4}" fill="${['#FF006E', '#FFC300', '#2DA44E'][i]}" ${ST}/>`).join('')}`)}${pillS(390, 80, 190, 46, '#FF7F11', 'Shapes', 22)}${pillS(390, 150, 190, 46, '#FFC300', 'Thùng sơn', 22, 0, O)}
    ${pillS(60, 320, 480, 54, '#FF7F11', 'Vẽ nền, hình, tô màu', 26)}`),
  t3: () => svg(`${canvasP(60, 40, 300, 240, `<rect x="90" y="80" width="240" height="60" fill="none" stroke="${O}" stroke-width="3" stroke-dasharray="8 6"/>${txt(210, 122, 'Chúc mừng!', 32, '#8338EC')}`)}<rect x="400" y="90" width="80" height="80" rx="12" fill="#fff" ${ST}/>${txt(440, 145, 'A', 44)}
    ${pillS(40, 320, 520, 54, '#8338EC', 'Công cụ Text: thêm chữ', 26)}`),
  t4: () => svg(`<rect x="60" y="60" width="160" height="140" fill="none" stroke="${O}" stroke-width="4" stroke-dasharray="10 8"/>${star(140, 130, 46, '#FFD60A')}${arr(240, 130, 320, 130, O, 7)}${star(380, 110, 36, '#FFD60A')}${star(480, 160, 36, '#FFD60A')}
    ${pillS(20, 250, 270, 46, '#1982C4', 'Select: chọn vùng', 20)}${pillS(310, 250, 270, 46, '#2DA44E', 'Ctrl + C, Ctrl + V', 20)}${pillS(60, 330, 480, 50, '#FF006E', 'Sao chép hình nhanh', 26)}`),
  t5: () => svg(`${vflow([['#FF7F11', 'Vẽ, tô màu'], ['#8338EC', 'Thêm chữ'], ['#2DA44E', 'Lưu, chia sẻ sản phẩm']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Sản phẩm số là gì?', tip: 'Thiệp, áp phích làm trên máy tính – đó là sản phẩm số!',
    html: S4Q(['Em muốn tặng bạn một <b>tấm thiệp sinh nhật</b> làm bằng máy tính.', ''],
      ['Sản phẩm số là gì?', 'Là sản phẩm tạo bằng <b>máy tính</b>, lưu thành <b>tệp</b>: thiệp, tranh, áp phích…'],
      ['Sản phẩm số có ưu điểm gì?', 'Dễ <b>sửa</b>, <b>sao chép</b>, in ra hoặc gửi qua mạng.'],
      ['<span class="k">Sản phẩm số</span>: làm bằng máy tính.', 'Lưu thành <b>tệp</b>.', 'Dễ sửa, in, <b>chia sẻ</b>.']),
    quiz: [
      { q: 'Đâu là sản phẩm số?', o: ['Thiệp vẽ bằng bút màu trên giấy', 'Thiệp làm bằng phần mềm đồ hoạ', 'Cái bánh sinh nhật', 'Con thuyền giấy'], a: 1, why: 'Sản phẩm tạo trên máy tính là sản phẩm số.' },
      { q: 'Ưu điểm của sản phẩm số là:', o: ['Dễ sửa, sao chép, chia sẻ', 'Không sửa được', 'Không in được', 'Dễ rách'], a: 0, why: 'Sản phẩm số dễ chỉnh sửa và chia sẻ.' } ] },
  { id: 't2', name: 'Vẽ nền và hình', tip: 'Vẽ nền trước, hình trang trí sau!',
    html: S4Q(['Vẽ <b>khung nền</b> và các <b>bóng bay</b> cho tấm thiệp.', ''],
      ['Em dùng công cụ nào để vẽ hình?', 'Nhóm <b>Shapes</b> (hình tròn, chữ nhật…), bút, cọ.'],
      ['Tô màu cho hình thế nào?', 'Chọn màu → <b>thùng sơn</b> → nháy vào vùng kín.'],
      ['Vẽ <b>nền</b> trước.', 'Hình trang trí bằng <span class="k">Shapes</span>.', 'Tô màu bằng <b>thùng sơn</b>.']),
    quiz: [
      { q: 'Để vẽ quả bóng bay hình tròn, em dùng:', o: ['Text', 'Tẩy', 'Shapes – hình tròn', 'Select'], a: 2, why: 'Shapes có hình tròn để vẽ bóng bay.' },
      { q: 'Muốn tô màu hồng cho quả bóng, em chọn màu hồng rồi dùng:', o: ['Bút chì', 'Text', 'Select', 'Thùng sơn'], a: 3, why: 'Thùng sơn tô màu vùng kín.' } ] },
  { id: 't3', name: 'Thêm chữ vào tranh', tip: 'Chữ A trên thanh công cụ là công cụ viết chữ!',
    html: S4Q(['Thêm dòng chữ “<b>Chúc mừng sinh nhật!</b>” lên thiệp.', ''],
      ['Thêm chữ bằng công cụ nào?', 'Công cụ <b>Text</b> (chữ A): kéo thả tạo <b>khung chữ</b> rồi gõ.'],
      ['Đổi phông, cỡ, màu chữ thế nào?', 'Chọn chữ trong khung, dùng <b>thanh định dạng</b> chữ hiện ra.'],
      ['<span class="k">Text (A)</span>: thêm chữ.', 'Kéo thả tạo <b>khung chữ</b>.', 'Đổi <b>phông, cỡ, màu</b>.']),
    quiz: [
      { q: 'Công cụ để viết chữ lên tranh là:', o: ['Text (A)', 'Thùng sơn', 'Tẩy', 'Shapes'], a: 0, why: 'Công cụ Text dùng để thêm chữ.' },
      { q: 'Muốn chữ trên thiệp to hơn, em:', o: ['Tẩy chữ', 'Chọn chữ rồi tăng cỡ chữ', 'Vẽ thêm hình', 'Lưu tệp'], a: 1, why: 'Tăng cỡ chữ trong thanh định dạng.' } ] },
  { id: 't4', name: 'Chọn và sao chép hình', tip: 'Vẽ một ngôi sao, nhân ra mười ngôi sao!',
    html: S4Q(['Vẽ một <b>ngôi sao</b>, rồi tạo thêm nhiều ngôi sao giống hệt.', ''],
      ['Chọn một phần tranh thế nào?', 'Dùng công cụ <b>Select</b>, kéo thả bao quanh phần cần chọn.'],
      ['Sao chép phần đã chọn thế nào?', '<b>Ctrl + C</b> rồi <b>Ctrl + V</b>, kéo bản sao tới chỗ mới.'],
      ['<span class="k">Select</span>: chọn vùng.', '<b>Ctrl + C, Ctrl + V</b>: sao chép.', 'Kéo bản sao tới <b>chỗ mới</b>.']),
    quiz: [
      { q: 'Công cụ để chọn một phần bức tranh là:', o: ['Thùng sơn', 'Text', 'Select', 'Bút chì'], a: 2, why: 'Select dùng để chọn vùng.' },
      { q: 'Sao chép phần tranh đã chọn bằng:', o: ['Ctrl + S', 'Ctrl + Z', 'Delete', 'Ctrl + C rồi Ctrl + V'], a: 3, why: 'Ctrl + C sao chép, Ctrl + V dán.' } ] },
  { id: 't5', name: 'Lưu và chia sẻ', tip: 'Ôn lại: vẽ – tô – chữ – sao chép – lưu!',
    html: S4Q(['Lưu tấm thiệp và <b>gửi tặng</b> bạn.', ''],
      ['Lưu sản phẩm thế nào?', '<b>Ctrl + S</b>, đặt tên, chọn dạng <b>PNG/JPG</b> → Save.'],
      ['Chia sẻ sản phẩm số bằng cách nào?', '<b>In ra</b> hoặc gửi qua email, tin nhắn (có người lớn giúp).'],
      ['Lưu dạng <span class="k">PNG / JPG</span>.', 'Đặt tên <b>rõ nghĩa</b>.', '<b>In</b> hoặc gửi tặng.']),
    quiz: [
      { q: 'Tấm thiệp vẽ bằng phần mềm đồ hoạ nên lưu dạng:', o: ['PNG hoặc JPG', 'MP3', 'DOCX', 'SB3'], a: 0, why: 'Ảnh lưu dạng PNG hoặc JPG.' },
      { q: 'Muốn tặng thiệp cho bạn ở xa, em có thể:', o: ['Xoá thiệp', 'Gửi qua email với người lớn giúp', 'Đổi tên thiệp', 'Tắt máy'], a: 1, why: 'Sản phẩm số gửi được qua mạng.' } ] },
];

const KEY = [
  'Sản phẩm số:<br><b>làm bằng máy</b>.',
  'Shapes,<br><b>thùng sơn</b>.',
  'Công cụ<br><b>Text (A)</b>.',
  '<b>Select</b>,<br>Ctrl + C, V.',
  'Lưu PNG,<br><b>chia sẻ</b>.',
];
