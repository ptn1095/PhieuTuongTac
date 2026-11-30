/* ===== BÀI 4: CÂY THƯ MỤC ===== */
const META = { key: 'bai4', num: 4, theme: 'go', path: 'zigzag', ic: '🌳', cd: 3, en: 'Cây thư mục',
  title: 'Bài 4. Cây thư mục', big: 'Cây<br>thư mục',
  st2: 'Chủ đề 3 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Giữa rừng tre, ta trồng một "cây thư mục" thật ngăn nắp nhé!',
  cert: 'Tin học 5 – Bài 4. Cây thư mục', file: 'Tin5_Bai4', pass: 8 };

const COVER = () => svgC(`${tree(100, 170, 1)}${treeD(380, 30, ['#FFC300', 'Lớp 5A'], [['#FF006E', 'Toán'], ['#1982C4', 'Tin học'], ['#2DA44E', 'Ảnh']], 170, 22, 130)}${star(560, 320, 14, '#FFD60A')}${star(40, 40, 12, '#FF006E')}`);
const ILL_T = {
  t1: () => svg(`${folder(120, 120, .9, '#FFC300', 'Ảnh')}${fileI(240, 120, .7, '#FF006E', 'bai1')}${fileI(330, 150, .7, '#1982C4', 've')}${fileI(430, 110, .7, '#2DA44E', 'ca')}${folder(520, 150, .8, '#FF7F11')}${cross(300, 240, 1)}
    ${pillS(40, 320, 520, 54, '#E5383B', 'Để lẫn lộn: khó tìm', 26)}`),
  t2: () => svg(`${treeD(300, 20, ['#FFC300', 'Học tập'], [['#FF006E', 'Toán'], ['#2DA44E', 'Tin học'], ['#1982C4', 'Tiếng Việt']], 200, 22, 120)}${treeD(300, 140, ['#2DA44E', 'Tin học'], [['#8338EC', 'HK1'], ['#FF7F11', 'HK2']], 176, 20, 120)}
    ${pillS(20, 330, 400, 50, '#8338EC', 'Thư mục mẹ – thư mục con', 22)}`),
  t3: () => svg(`${winbox(30, 30, 540, 280, 'File Explorer', `<rect x="45" y="80" width="190" height="215" fill="#F1F3F5" stroke="${O}" stroke-width="3"/>${['v Học tập', '  > Toán', '  v Tin học', '      HK1', '      HK2'].map((t, i) => `<text x="${58 + (t.search(/\S/))*8}" y="${110 + i*38}" font-size="20" fill="${O}" ${F}>📁 ${t.trim()}</text>`).join('')}${folder(330, 150, .8, '#8338EC', 'HK1')}${folder(470, 150, .8, '#FF7F11', 'HK2')}`, '#1982C4')}
    ${pillS(60, 330, 480, 50, '#1982C4', 'Ngăn trái: cây thư mục', 24)}`),
  t4: () => svg(`${winbox(40, 30, 300, 260, 'Học tập', `${pillS(70, 100, 240, 42, '#fff', 'New ▶ Folder', 20, 0, O)}${pillS(70, 150, 240, 42, '#fff', 'Rename', 20, 0, O)}${pillS(70, 200, 240, 42, '#fff', 'Delete', 20, 0, O)}${cursor(280, 175, .7)}`, '#2DA44E')}
    ${pillS(370, 70, 210, 46, '#2DA44E', 'Tạo mới', 22)}${pillS(370, 140, 210, 46, '#FF7F11', 'Đổi tên (F2)', 22)}${pillS(370, 210, 210, 46, '#E5383B', 'Xoá', 22)}${pillS(60, 330, 480, 50, '#8338EC', 'Nháy phải để chọn lệnh', 24)}`),
  t5: () => svg(`${folder(120, 120, 1, '#FFC300', 'Cũ')}${folder(480, 120, 1, '#FFC300', 'Mới')}${folder(120, 230, .6, '#8338EC', 'HK1')}${arr(190, 230, 410, 230, '#FF7F11', 7)}${folder(480, 230, .6, '#8338EC', 'HK1')}
    ${pillS(20, 320, 270, 50, '#2DA44E', 'Ctrl + C: sao chép', 22)}${pillS(310, 320, 270, 50, '#FF7F11', 'Ctrl + X: di chuyển', 22)}`),
};

const TOPICS = [
  { id: 't1', name: 'Vì sao cần cây thư mục?', tip: 'Tệp để lẫn lộn như tủ quần áo bừa bộn – tìm mãi không thấy!',
    html: S4Q(['Máy tính có rất nhiều <b>ảnh, bài văn, bài vẽ</b> để chung một chỗ. Em tìm bài vẽ thế nào?', ''],
      ['Để lẫn lộn tất cả tệp thì có gì bất tiện?', 'Rất <b>khó tìm</b>, mất thời gian, dễ <b>xoá nhầm</b>.'],
      ['Em có thể chia tệp theo tiêu chí nào?', 'Theo <b>nội dung</b> (môn học, loại tệp) hoặc theo <b>thời gian</b> (học kì, năm).'],
      ['Tệp lẫn lộn → <b>khó tìm</b>.', 'Chia vào thư mục theo <span class="k">tiêu chí</span>.', 'Nội dung hoặc <b>thời gian</b>.']),
    quiz: [
      { q: 'Vì sao cần sắp xếp tệp vào các thư mục?', o: ['Để máy chạy chậm hơn', 'Để dễ tìm, dễ quản lí', 'Để tệp to hơn', 'Để xoá tệp nhanh'], a: 1, why: 'Sắp xếp vào thư mục giúp tìm và quản lí dễ dàng.' },
      { q: 'Tiêu chí nào hợp lí để chia tệp bài học vào thư mục?', o: ['Màu của tệp', 'Ngày sinh của em', 'Theo môn học', 'Ngẫu nhiên'], a: 2, why: 'Chia theo môn học (nội dung) giúp tìm nhanh.' } ] },
  { id: 't2', name: 'Thư mục mẹ, thư mục con', tip: 'Thư mục mẹ ôm các thư mục con – như cây có cành!',
    html: S4Q(['Thư mục <b>Học tập</b> chứa <b>Toán, Tiếng Việt, Tin học</b>. Gọi chúng là gì?', ''],
      ['“Toán” là gì của “Học tập”?', 'Là <b>thư mục con</b>; “Học tập” là <b>thư mục mẹ</b>.'],
      ['Cây thư mục là gì?', 'Là cách thư mục <b>lồng nhau</b> nhiều tầng, vẽ ra giống <b>sơ đồ hình cây</b>.'],
      ['Thư mục chứa thư mục khác: <b>thư mục mẹ</b>.', 'Thư mục nằm trong: <span class="k">thư mục con</span>.', 'Nhiều tầng tạo thành <b>cây thư mục</b>.']),
    quiz: [
      { q: 'Thư mục “HK1” nằm trong thư mục “Tin học”. “Tin học” là:', o: ['Thư mục mẹ của HK1', 'Thư mục con của HK1', 'Một tệp', 'Ổ đĩa'], a: 0, why: 'Thư mục chứa HK1 là thư mục mẹ của nó.' },
      { q: 'Các thư mục lồng nhau nhiều tầng tạo thành:', o: ['Bảng tính', 'Trang chiếu', 'Trang web', 'Cây thư mục'], a: 3, why: 'Thư mục lồng nhau tạo thành cây thư mục.' } ] },
  { id: 't3', name: 'Xem cây thư mục', tip: 'Nhìn sang ngăn bên trái của File Explorer nhé!',
    html: S4Q(['Mở <b>File Explorer</b>, tìm cây thư mục <b>Học tập</b>.', 'Gợi ý: nhìn ngăn bên trái cửa sổ.'],
      ['Cây thư mục hiện ở đâu?', 'Ở <b>ngăn bên trái</b> cửa sổ File Explorer.'],
      ['Dấu &gt; và dấu v cạnh thư mục để làm gì?', 'Nháy <b>&gt;</b> để <b>mở rộng</b> xem thư mục con; nháy <b>v</b> để <b>thu gọn</b>.'],
      ['Cây thư mục ở <span class="k">ngăn trái</span>.', 'Nháy <b>&gt;</b>: mở rộng.', 'Nháy <b>v</b>: thu gọn.']),
    quiz: [
      { q: 'Trong File Explorer, cây thư mục hiển thị ở:', o: ['Thanh tiêu đề', 'Ngăn bên trái', 'Góc dưới màn hình', 'Thùng rác'], a: 1, why: 'Ngăn trái hiển thị cây thư mục.' },
      { q: 'Nháy vào dấu > cạnh tên thư mục để:', o: ['Xoá thư mục', 'Đổi tên', 'Mở rộng, xem thư mục con', 'Sao chép'], a: 2, why: 'Dấu > mở rộng để thấy các thư mục con.' } ] },
  { id: 't4', name: 'Tạo, đổi tên, xoá thư mục', tip: 'Nháy phải chuột – mọi lệnh đều ở đó!',
    html: S4Q(['Tạo cây thư mục: <b>Lớp 5A</b> chứa <b>Toán</b>, <b>Tin học</b>, <b>Ảnh</b>.', ''],
      ['Tạo thư mục con thế nào?', 'Mở thư mục mẹ → nháy phải → <b>New</b> → <b>Folder</b> → gõ tên → Enter.'],
      ['Đổi tên và xoá thư mục thế nào?', 'Nháy phải → <b>Rename</b> (F2) để đổi tên; <b>Delete</b> để xoá.'],
      ['<b>New → Folder</b>: tạo thư mục.', '<span class="k">Rename / F2</span>: đổi tên.', '<b>Delete</b>: xoá vào Thùng rác.']),
    quiz: [
      { q: 'Muốn tạo thư mục con trong “Lớp 5A”, trước hết em:', o: ['Mở thư mục Lớp 5A', 'Xoá Lớp 5A', 'Tắt máy', 'Mở Thùng rác'], a: 0, why: 'Mở thư mục mẹ rồi mới tạo thư mục con bên trong.' },
      { q: 'Xoá một thư mục thì các tệp bên trong nó:', o: ['Vẫn ở chỗ cũ', 'Chuyển ra màn hình nền', 'Tự đổi tên', 'Bị xoá theo'], a: 3, why: 'Xoá thư mục là xoá cả nội dung bên trong.' } ] },
  { id: 't5', name: 'Sao chép, di chuyển thư mục', tip: 'Copy giữ bản cũ, Cut chuyển nhà luôn!',
    html: S4Q(['Chuyển thư mục <b>HK1</b> từ thư mục Cũ sang thư mục Mới.', ''],
      ['Di chuyển thư mục thế nào?', 'Chọn thư mục → <b>Ctrl + X</b> → mở thư mục đích → <b>Ctrl + V</b>.'],
      ['Sao chép khác di chuyển ở đâu?', 'Sao chép (<b>Ctrl + C</b>) thì thư mục gốc <b>vẫn còn</b>; di chuyển thì <b>không còn</b> ở chỗ cũ.'],
      ['<b>Ctrl + C, V</b>: sao chép.', '<span class="k">Ctrl + X, V</span>: di chuyển.', 'Sắp xếp cây thư mục <b>hợp lí</b>.']),
    quiz: [
      { q: 'Để di chuyển thư mục, em dùng:', o: ['Ctrl + C rồi Ctrl + V', 'Ctrl + Z', 'Ctrl + X rồi Ctrl + V', 'Phím F2'], a: 2, why: 'Cắt (Ctrl + X) rồi dán (Ctrl + V) để di chuyển.' },
      { q: 'Sao chép thư mục xong, thư mục gốc:', o: ['Vẫn còn ở chỗ cũ', 'Bị xoá', 'Bị đổi tên', 'Vào Thùng rác'], a: 0, why: 'Sao chép tạo bản mới, bản gốc vẫn còn.' } ] },
];

const KEY = [
  'Chia tệp theo<br><b>tiêu chí</b>.',
  'Thư mục mẹ,<br><b>thư mục con</b>.',
  'Cây thư mục<br>ở <b>ngăn trái</b>.',
  'New, <b>Rename</b>,<br>Delete.',
  'X → di chuyển,<br><b>C → sao chép</b>.',
];
