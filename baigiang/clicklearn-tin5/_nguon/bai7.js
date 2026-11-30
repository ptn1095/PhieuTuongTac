/* ===== BÀI 7: THỰC HÀNH SOẠN THẢO VĂN BẢN ===== */
const META = { key: 'bai7', num: 7, theme: 'chibi', ic: '📝', cd: 5, en: 'Thực hành soạn thảo văn bản',
  title: 'Bài 7. Thực hành soạn thảo văn bản', big: 'Thực hành<br>soạn thảo<br>văn bản',
  st2: 'Chủ đề 5 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Các bạn thú cưng muốn làm tấm thiệp thật xinh – em giúp nhé!',
  cert: 'Tin học 5 – Bài 7. Thực hành soạn thảo văn bản', file: 'Tin5_Bai7', pass: 8 };

const card = (x, y, w, h, inner = '') => `<rect x="${x + 6}" y="${y + 6}" width="${w}" height="${h}" rx="14" fill="#000" opacity=".12"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#FFF0F6" ${ST}/>${inner}`;
const COVER = () => svgC(`${card(80, 30, 300, 270, `${txt(230, 90, 'Thiệp chúc mừng', 26, '#FF006E')}${flower(160, 210, .9, '#FF006E')}${flower(300, 210, .9, '#8338EC')}`)}${pencil(470, 200, 1, -40)}${star(560, 40, 14, '#FFD60A')}${star(50, 300, 12, '#2DA44E')}`);
const ILL_T = {
  t1: () => svg(`${vflow([['#FF006E', 'Ý tưởng, nội dung'], ['#1982C4', 'Gõ văn bản'], ['#2DA44E', 'Định dạng, chèn hình']], 140, 30, 320, 100, 24)}
    ${pillS(60, 330, 480, 54, '#8338EC', 'Lên kế hoạch trước khi làm', 24)}`),
  t2: () => svg(`${winbox(40, 30, 520, 270, 'Word', `${txt(300, 110, 'Kính chúc thầy cô', 30, '#1982C4')}<path d="M180 140 q10 6 20 0 t20 0 t20 0" stroke="#E5383B" stroke-width="3" fill="none"/>${[0, 1, 2].map(i => `<rect x="90" y="${170 + i*30}" width="${420 - i*80}" height="12" rx="6" fill="#ADB5BD"/>`).join('')}`, '#1982C4')}
    ${pillS(40, 320, 520, 54, '#1982C4', 'Gõ đúng chính tả, có dấu', 26)}`),
  t3: () => svg(`${card(40, 40, 300, 260, `${txt(190, 100, 'Chúc mừng', 34, '#FF006E')}${flower(130, 220, .8)}${flower(250, 220, .8, '#FF7F11')}`)}${pillS(370, 70, 200, 46, '#FF006E', 'Chữ to, màu', 20)}${pillS(370, 140, 200, 46, '#2DA44E', 'Căn giữa', 20)}${pillS(370, 210, 200, 46, '#8338EC', 'Chèn hình', 20)}
    ${pillS(60, 330, 480, 50, '#FF7F11', 'Trình bày đẹp mắt', 26)}`),
  t4: () => svg(`${key3d(60, 80, 220, 110, '#1982C4', '#145A8C', 'Ctrl + S', 40)}${fileI(430, 140, 1.2, '#1982C4', 'docx')}
    ${pillS(40, 320, 520, 54, '#2DA44E', 'Kiểm tra lại rồi lưu bài', 26)}`),
  t5: () => svg(`${kid(120, 170, 1)}${card(220, 40, 260, 220, `${txt(350, 100, 'Thiệp của em', 26, '#FF006E')}${flower(350, 200, .8)}`)}${tick(530, 80, .9)}
    ${pillS(40, 330, 520, 50, '#8338EC', 'Giới thiệu sản phẩm, nhận góp ý', 22)}`),
};

const TOPICS = [
  { id: 't1', name: 'Lên kế hoạch sản phẩm', tip: 'Nghĩ trước làm sau – sản phẩm sẽ đẹp hơn!',
    html: S4Q(['Em sẽ làm <b>thiệp chúc mừng</b> ngày Nhà giáo Việt Nam.', ''],
      ['Cần chuẩn bị những gì?', '<b>Lời chúc</b>, tiêu đề, hình ảnh minh hoạ, cách trình bày.'],
      ['Các bước làm sản phẩm là gì?', 'Gõ nội dung → <b>sửa lỗi</b> → định dạng, chèn hình → <b>lưu</b>.'],
      ['Chuẩn bị <span class="k">nội dung</span> trước.', 'Làm <b>theo các bước</b>.', 'Kiểm tra rồi <b>lưu</b>.']),
    quiz: [
      { q: 'Trước khi soạn thiệp, em nên:', o: ['Lưu tệp trống', 'Chuẩn bị lời chúc, hình ảnh', 'In ngay', 'Tắt máy'], a: 1, why: 'Chuẩn bị nội dung giúp làm nhanh, đẹp.' },
      { q: 'Bước nào làm SAU khi gõ xong nội dung?', o: ['Nghĩ lời chúc', 'Mở máy tính', 'Sửa lỗi, định dạng', 'Chọn chủ đề'], a: 2, why: 'Gõ xong thì sửa lỗi và định dạng.' } ] },
  { id: 't2', name: 'Gõ và sửa văn bản', tip: 'Gõ Telex chuẩn – sửa lỗi nhanh bằng Backspace!',
    html: S4Q(['Gõ lời chúc: <b>Kính chúc thầy cô mạnh khoẻ, hạnh phúc!</b>', ''],
      ['Gõ chữ có dấu thế nào?', 'Dùng <b>Unikey</b>, kiểu <b>Telex</b>: aa=â, dd=đ, s sắc, f huyền…'],
      ['Gõ sai thì sửa thế nào?', '<b>Backspace</b> xoá bên trái, <b>Delete</b> xoá bên phải; <b>Ctrl + Z</b> lấy lại.'],
      ['Gõ <span class="k">Telex</span> có dấu.', '<b>Backspace / Delete</b> để sửa.', 'Đọc lại, sửa <b>chính tả</b>.']),
    quiz: [
      { q: 'Kiểu Telex, gõ “khoer” được chữ:', o: ['khóe', 'khoẻ', 'khoè', 'khoẽ'], a: 1, why: 'r là dấu hỏi: khoẻ.' },
      { q: 'Phím xoá kí tự bên trái con trỏ là:', o: ['Backspace', 'Delete', 'Enter', 'Shift'], a: 0, why: 'Backspace xoá bên trái con trỏ.' } ] },
  { id: 't3', name: 'Trình bày tấm thiệp', tip: 'Tiêu đề nổi bật, hình xinh xắn, căn giữa cân đối!',
    html: S4Q(['Trang trí thiệp: tiêu đề <b>nổi bật</b>, thêm <b>hình hoa</b>.', ''],
      ['Định dạng tiêu đề thế nào?', 'Phông đẹp, <b>cỡ to</b>, <b>đậm</b>, màu tươi, <b>căn giữa</b>.'],
      ['Chèn và bố trí hình thế nào?', '<b>Insert → Pictures</b>, chỉnh kích thước, dùng <b>Wrap Text</b>.'],
      ['Tiêu đề <b>to, đậm, căn giữa</b>.', 'Chèn hình, <span class="k">Wrap Text</span>.', 'Màu sắc <b>hài hoà</b>.']),
    quiz: [
      { q: 'Tiêu đề tấm thiệp nên:', o: ['Rất nhỏ, khó đọc', 'Căn lề phải sát mép', 'Cỡ to, căn giữa, màu nổi', 'Không có'], a: 2, why: 'Tiêu đề to, căn giữa giúp nổi bật.' },
      { q: 'Để chữ bao quanh hình hoa, em dùng:', o: ['Font Size', 'Ctrl + S', 'Backspace', 'Wrap Text → Square'], a: 3, why: 'Wrap Text Square cho chữ bao quanh hình.' } ] },
  { id: 't4', name: 'Kiểm tra và lưu', tip: 'Đọc lại một lượt trước khi lưu nhé!',
    html: S4Q(['Lưu tấm thiệp với tên <b>Thiep_20_11</b>.', ''],
      ['Trước khi lưu, em kiểm tra gì?', '<b>Chính tả</b>, dấu câu, hình ảnh, cách trình bày.'],
      ['Lưu văn bản thế nào?', 'Nhấn <b>Ctrl + S</b>, chọn thư mục, đặt tên rõ nghĩa → <b>Save</b>.'],
      ['Đọc lại, sửa <b>lỗi</b>.', '<span class="k">Ctrl + S</span> lưu bài.', 'Đặt tên <b>rõ nghĩa</b>.']),
    quiz: [
      { q: 'Phím tắt để lưu văn bản là:', o: ['Ctrl + S', 'Ctrl + C', 'Ctrl + Z', 'Ctrl + V'], a: 0, why: 'Ctrl + S để lưu.' },
      { q: 'Tên tệp nào rõ nghĩa nhất cho tấm thiệp?', o: ['abc', 'Thiep_20_11', 'New', '1111'], a: 1, why: 'Tên rõ nghĩa giúp dễ tìm lại.' } ] },
  { id: 't5', name: 'Giới thiệu sản phẩm', tip: 'Ôn lại: kế hoạch – gõ – trình bày – lưu – chia sẻ!',
    html: S4Q(['Giới thiệu tấm thiệp của em cho cả lớp.', ''],
      ['Em giới thiệu những gì?', 'Ý tưởng, lời chúc, cách em <b>trình bày</b>, điều em <b>thích nhất</b>.'],
      ['Nghe bạn góp ý, em làm gì?', '<b>Cảm ơn</b> và sửa cho sản phẩm <b>đẹp hơn</b>.'],
      ['Lên kế hoạch, <b>gõ, trình bày</b>.', 'Kiểm tra, <span class="k">lưu</span> bài.', 'Chia sẻ, <b>tiếp thu góp ý</b>.']),
    quiz: [
      { q: 'Khi bạn góp ý tấm thiệp, em nên:', o: ['Giận dỗi', 'Xoá thiệp', 'Cảm ơn và sửa cho đẹp hơn', 'Không nghe'], a: 2, why: 'Tiếp thu góp ý giúp sản phẩm tốt hơn.' },
      { q: 'Thứ tự hợp lí khi làm thiệp:', o: ['Lưu – gõ – nghĩ', 'Định dạng – nghĩ – gõ', 'Gõ – nghĩ – lưu', 'Nghĩ nội dung – gõ – trình bày – lưu'], a: 3, why: 'Lên ý tưởng, gõ, trình bày rồi lưu.' } ] },
];

const KEY = [
  'Chuẩn bị<br><b>nội dung</b>.',
  'Gõ Telex,<br><b>sửa lỗi</b>.',
  'Trình bày<br><b>đẹp mắt</b>.',
  'Kiểm tra,<br><b>Ctrl + S</b>.',
  'Chia sẻ,<br><b>góp ý</b>.',
];
