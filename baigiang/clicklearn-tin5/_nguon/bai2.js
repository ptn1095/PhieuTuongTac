/* ===== BÀI 2: TÌM KIẾM THÔNG TIN TRÊN WEBSITE ===== */
const META = { key: 'bai2', num: 2, theme: 'daiduong', ic: '🌐', cd: 2, en: 'Tìm kiếm thông tin trên website',
  title: 'Bài 2. Tìm kiếm thông tin trên website', big: 'Tìm kiếm<br>thông tin<br>trên website',
  st2: 'Chủ đề 2 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Mỗi website như một rạn san hô có nhiều ngóc ngách – cùng lặn tìm nhé!',
  cert: 'Tin học 5 – Bài 2. Tìm kiếm thông tin trên website', file: 'Tin5_Bai2', pass: 8 };

const menu = (x, y, items) => items.map((t, i) => pillS(x + i*118, y, 110, 36, ['#FF006E', '#1982C4', '#2DA44E', '#FF7F11'][i % 4], t, 16)).join('');
const COVER = () => svgC(`${browser(40, 30, 520, 270, `${menu(60, 90, ['Trang chủ', 'Tin tức', 'Học tập', 'Liên hệ'])}${house(160, 220, .45)}${mag(440, 210, .6)}`, 'www.truongem.edu.vn')}${star(570, 330, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${slideT(40, 40, 160, 110, '#FF006E', 'Trang chủ', 18, 1)}${slideT(240, 40, 160, 110, '#1982C4', 'Tin tức', 18, 1)}${slideT(420, 40, 160, 110, '#2DA44E', 'Học tập', 18, 1)}${slideT(240, 180, 160, 110, '#FF7F11', 'Liên hệ', 18, 1)}
    ${dline(200, 95, 240, 95)}${dline(400, 95, 420, 95)}${dline(320, 150, 320, 180)}${pillS(60, 330, 480, 54, '#8338EC', 'Website: nhiều trang web', 26)}`),
  t2: () => svg(`${browser(40, 30, 520, 270, `${menu(60, 90, ['Trang chủ', 'Tin tức', 'Học tập', 'Liên hệ'])}<rect x="60" y="150" width="480" height="130" rx="8" fill="#F1F3F5"/>${house(150, 240, .4)}`, 'www.…')}
    ${pillS(60, 330, 480, 54, '#FF006E', 'Trang chủ và thanh điều hướng', 22)}`),
  t3: () => svg(`${browser(40, 30, 520, 270, `${menu(60, 90, ['Trang chủ', 'Tin tức', 'Học tập', 'Liên hệ'])}${cursor(320, 110, .8)}${pillS(300, 150, 200, 40, '#fff', 'Toán lớp 5', 18, 0, O)}${pillS(300, 196, 200, 40, '#fff', 'Tiếng Việt 5', 18, 0, O)}`, 'www.…')}
    ${pillS(60, 330, 480, 54, '#2DA44E', 'Nháy mục trên thanh điều hướng', 22)}`),
  t4: () => svg(`${browser(40, 30, 520, 270, `<rect x="330" y="85" width="210" height="40" rx="20" fill="#fff" stroke="${O}" stroke-width="3"/>${txt(400, 112, 'trại hè', 20)}${mag(515, 105, .25)}${[0, 1].map(i => `<text x="70" y="${175 + i*50}" font-size="22" fill="#1982C4" ${F} text-decoration="underline">${['Thông báo trại hè 2026', 'Ảnh trại hè năm trước'][i]}</text>`).join('')}`, 'www.…')}
    ${pillS(60, 330, 480, 54, '#1982C4', 'Ô tìm kiếm của website', 24)}`),
  t5: () => svg(`${vflow([['#FF006E', 'Mở trang chủ'], ['#2DA44E', 'Dùng thanh điều hướng'], ['#1982C4', 'Hoặc ô tìm kiếm']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Website là gì?', tip: 'Website như một cuốn sách, mỗi trang web là một trang sách!',
    html: S4Q(['Mở <b>website của trường em</b>. Có mấy trang web trong đó?', ''],
      ['Website là gì?', 'Là <b>nhiều trang web</b> liên quan, nối với nhau bằng <b>siêu liên kết</b>.'],
      ['Mỗi website có gì riêng?', 'Có <b>địa chỉ</b> riêng (ví dụ www.…edu.vn) và <b>trang chủ</b>.'],
      ['Website gồm <span class="k">nhiều trang web</span>.', 'Nối với nhau bằng <b>siêu liên kết</b>.', 'Có <b>địa chỉ</b> riêng.']),
    quiz: [
      { q: 'Website là:', o: ['Một bức ảnh', 'Nhiều trang web liên quan, có liên kết', 'Một phần mềm vẽ', 'Một tệp văn bản'], a: 1, why: 'Website gồm nhiều trang web liên kết với nhau.' },
      { q: 'Các trang web trong website được nối với nhau bằng:', o: ['Siêu liên kết', 'Dây điện', 'Bàn phím', 'Thư mục'], a: 0, why: 'Siêu liên kết nối các trang web.' } ] },
  { id: 't2', name: 'Trang chủ và điều hướng', tip: 'Trang chủ là cửa chính, thanh điều hướng là tấm bản đồ!',
    html: S4Q(['Quan sát <b>trang chủ</b> website trường. Em thấy những mục nào?', ''],
      ['Trang chủ là gì?', 'Là trang <b>đầu tiên</b> hiện ra khi mở website.'],
      ['Thanh điều hướng (menu) dùng để làm gì?', 'Chứa các <b>mục chính</b> giúp đi tới các trang khác: Tin tức, Học tập…'],
      ['<b>Trang chủ</b>: trang đầu tiên.', '<span class="k">Thanh điều hướng</span>: các mục chính.', 'Nháy mục để <b>sang trang</b>.']),
    quiz: [
      { q: 'Trang hiện ra đầu tiên khi mở một website là:', o: ['Trang cuối', 'Trang liên hệ', 'Trang chủ', 'Trang lỗi'], a: 2, why: 'Trang chủ là trang đầu tiên của website.' },
      { q: 'Thanh điều hướng của website giúp em:', o: ['Tắt máy', 'Gõ văn bản', 'Vẽ tranh', 'Đi tới các trang theo mục'], a: 3, why: 'Thanh điều hướng chứa các mục để chuyển trang.' } ] },
  { id: 't3', name: 'Tìm theo thanh điều hướng', tip: 'Đoán xem thông tin nằm trong mục nào rồi nháy vào!',
    html: S4Q(['Tìm <b>bài học Toán lớp 5</b> trên website trường.', 'Gợi ý: đoán mục chứa thông tin.'],
      ['Em nháy vào mục nào?', 'Mục <b>Học tập</b> trên thanh điều hướng, rồi chọn <b>Toán lớp 5</b>.'],
      ['Không thấy ngay thì làm thế nào?', 'Xem các <b>mục con</b>, nháy <b>← Back</b> để quay lại thử mục khác.'],
      ['Đoán <span class="k">mục chứa</span> thông tin.', 'Nháy mục, xem <b>mục con</b>.', 'Sai thì <b>quay lại</b>.']),
    quiz: [
      { q: 'Muốn xem thông báo của trường, em nháy vào mục:', o: ['Tin tức', 'Liên hệ', 'Giới thiệu', 'Thư viện ảnh'], a: 0, why: 'Thông báo thường nằm trong mục Tin tức.' },
      { q: 'Nháy nhầm mục, muốn quay lại trang trước, em nháy:', o: ['→', '←', '✕', '⟳'], a: 1, why: 'Nút ← (Back) quay lại trang trước.' } ] },
  { id: 't4', name: 'Ô tìm kiếm của website', tip: 'Website cũng có ô tìm kiếm riêng – gõ từ khoá vào!',
    html: S4Q(['Tìm thông tin <b>trại hè</b> bằng ô tìm kiếm của website.', ''],
      ['Ô tìm kiếm của website thường ở đâu?', 'Ở <b>góc trên</b> trang, có biểu tượng <b>kính lúp</b> 🔍.'],
      ['Các bước tìm bằng ô tìm kiếm?', 'Gõ <b>từ khoá</b> → nhấn <b>Enter</b> → nháy kết quả phù hợp.'],
      ['Ô tìm kiếm có <b>kính lúp</b>.', 'Gõ <span class="k">từ khoá</span> ngắn gọn.', 'Chỉ tìm <b>trong website</b> đó.']),
    quiz: [
      { q: 'Ô tìm kiếm của website thường có biểu tượng:', o: ['Ngôi nhà', 'Cái kéo', 'Kính lúp', 'Bông hoa'], a: 2, why: 'Kính lúp tượng trưng cho tìm kiếm.' },
      { q: 'Ô tìm kiếm của website giúp tìm thông tin:', o: ['Trong máy tính', 'Trên mọi website', 'Trong máy in', 'Trong chính website đó'], a: 3, why: 'Ô tìm kiếm riêng chỉ tìm trong website đó.' } ] },
  { id: 't5', name: 'Nhà thám hiểm website', tip: 'Ôn lại: trang chủ – điều hướng – ô tìm kiếm!',
    html: S4Q(['Tìm <b>lịch nghỉ Tết</b> trên website trường bằng 2 cách.', ''],
      ['Cách 1 là gì?', 'Dùng <b>thanh điều hướng</b>: nháy mục Tin tức / Thông báo.'],
      ['Cách 2 là gì?', 'Gõ từ khoá “<b>nghỉ Tết</b>” vào <b>ô tìm kiếm</b> của website.'],
      ['Bắt đầu từ <b>trang chủ</b>.', 'Dùng <span class="k">thanh điều hướng</span>.', 'Hoặc <b>ô tìm kiếm</b>.']),
    quiz: [
      { q: 'Có mấy cách tìm thông tin trên một website đã học?', o: ['Hai cách: điều hướng và ô tìm kiếm', 'Một cách', 'Không có cách nào', 'Chỉ hỏi bạn'], a: 0, why: 'Dùng thanh điều hướng hoặc ô tìm kiếm.' },
      { q: 'Địa chỉ website thường được gõ vào:', o: ['Ô tìm kiếm của trang', 'Thanh địa chỉ của trình duyệt', 'Phần mềm Word', 'Thanh điều hướng'], a: 1, why: 'Địa chỉ website gõ vào thanh địa chỉ.' } ] },
];

const KEY = [
  'Website: nhiều<br><b>trang web</b>.',
  '<b>Trang chủ</b>,<br>thanh điều hướng.',
  'Nháy <b>mục</b><br>phù hợp.',
  '<b>Ô tìm kiếm</b><br>🔍 của website.',
  'Điều hướng<br>+ <b>tìm kiếm</b>.',
];
