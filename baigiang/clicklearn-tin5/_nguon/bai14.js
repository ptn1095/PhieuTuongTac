/* ===== BÀI 14: SỬ DỤNG BIẾN TRONG CHƯƠNG TRÌNH ===== */
const META = { key: 'bai14', num: 14, theme: 'nghinle', ic: '📦', cd: 6, en: 'Sử dụng biến trong chương trình',
  title: 'Bài 14. Sử dụng biến trong chương trình', big: 'Sử dụng biến<br>trong chương trình',
  st2: 'Chủ đề 6 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Mỗi chiếc hộp kho báu trong cung điện đều có tên – biến cũng vậy đấy!',
  cert: 'Tin học 5 – Bài 14. Sử dụng biến trong chương trình', file: 'Tin5_Bai14', pass: 8 };

const vbox = (x, y, name, val, c = '#FF8C1A') => `<rect x="${x}" y="${y}" width="160" height="110" rx="14" fill="${c}" ${ST}/><rect x="${x + 20}" y="${y + 40}" width="120" height="54" rx="10" fill="#fff" stroke="${O}" stroke-width="4"/>${txt(x + 80, y + 30, name, 22, '#fff')}${txt(x + 80, y + 79, val, 30)}`;
const COVER = () => svgC(`${vbox(70, 80, 'Điểm', '10')}${vbox(270, 120, 'Mạng', '3', '#E5383B')}${star(480, 120, 40, '#FFD60A')}${star(530, 260, 22, '#FF006E')}`);
const ILL_T = {
  t1: () => svg(`${vbox(60, 60, 'Điểm', '0')}${arr(240, 115, 320, 115, O, 7)}${vbox(340, 60, 'Điểm', '5')}
    ${pillS(40, 250, 520, 50, '#FF8C1A', 'Biến: chiếc hộp có tên, giá trị đổi được', 20)}${pillS(110, 330, 380, 46, '#8338EC', 'Lưu thông tin', 24)}`),
  t2: () => svg(`${winbox(40, 30, 520, 260, 'Các biến', `${pillS(70, 100, 260, 50, '#fff', 'Tạo một biến', 22, 0, O)}${cursor(300, 135, .8)}${pillS(70, 170, 260, 50, '#FF8C1A', 'Tên biến: Điểm', 22)}${vbox(370, 100, 'Điểm', '0')}`, '#FF8C1A')}
    ${pillS(60, 320, 480, 54, '#FF8C1A', 'Nhóm Các biến → Tạo một biến', 22)}`),
  t3: () => svg(`${sblock(40, 50, 330, '#FF8C1A', 'đặt Điểm thành 0', 22)}${sblock(40, 120, 330, '#FF8C1A', 'thay đổi Điểm một lượng 1', 20)}${vbox(410, 60, 'Điểm', '1')}
    ${pillS(40, 230, 250, 46, '#1982C4', 'Đặt: gán giá trị', 20)}${pillS(310, 230, 250, 46, '#2DA44E', 'Thay đổi: cộng thêm', 20)}${pillS(60, 320, 480, 54, '#8338EC', 'Lệnh làm việc với biến', 26)}`),
  t4: () => svg(`${stageB(40, 30, 340, 250, `<rect x="54" y="44" width="120" height="36" rx="8" fill="#fff" stroke="${O}" stroke-width="3"/>${txt(90, 69, 'Điểm', 18)}<rect x="130" y="50" width="38" height="24" rx="6" fill="#FF8C1A"/>${txt(149, 68, '7', 18, '#fff')}${sprite(200, 220, .5)}${apple(300, 150, .8)}`)}
    ${pillS(400, 80, 180, 50, '#2DA44E', 'Hiện biến', 22)}${pillS(400, 150, 180, 50, '#E5383B', 'Ẩn biến', 22)}${pillS(40, 320, 520, 54, '#FF8C1A', 'Giá trị biến hiện trên sân khấu', 22)}`),
  t5: () => svg(`${vflow([['#FF8C1A', 'Tạo biến, đặt tên'], ['#1982C4', 'Đặt giá trị ban đầu'], ['#2DA44E', 'Thay đổi khi cần']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Biến là gì?', tip: 'Biến như chiếc hộp có dán tên, bên trong đựng một giá trị!',
    html: S4Q(['Trò chơi cần <b>ghi điểm</b> của người chơi. Lưu điểm ở đâu?', ''],
      ['Biến là gì?', 'Là <b>tên</b> dùng để <b>lưu một giá trị</b> (số, chữ) trong chương trình.'],
      ['Vì sao gọi là “biến”?', 'Vì giá trị của nó có thể <b>thay đổi</b> khi chương trình chạy.'],
      ['<span class="k">Biến</span> lưu một giá trị.', 'Mỗi biến có <b>tên</b> riêng.', 'Giá trị có thể <b>thay đổi</b>.']),
    quiz: [
      { q: 'Biến trong chương trình dùng để:', o: ['Vẽ hình', 'Lưu một giá trị có thể thay đổi', 'Phát âm thanh', 'Đổi phông nền'], a: 1, why: 'Biến lưu giá trị có thể thay đổi.' },
      { q: 'Trong trò chơi, biến “Điểm” dùng để:', o: ['Lưu số điểm người chơi', 'Vẽ nhân vật', 'Đổi màu sân khấu', 'Tắt nhạc'], a: 0, why: 'Biến Điểm lưu số điểm.' } ] },
  { id: 't2', name: 'Tạo biến', tip: 'Đặt tên biến rõ nghĩa: Điểm, Mạng, Thời gian…',
    html: S4Q(['Tạo biến tên <b>Điểm</b> trong Scratch.', ''],
      ['Tạo biến thế nào?', 'Nhóm <b>Các biến</b> → nháy <b>Tạo một biến</b> → gõ tên → <b>Đồng ý</b>.'],
      ['Nên đặt tên biến thế nào?', 'Tên <b>ngắn gọn, rõ nghĩa</b>, cho biết biến lưu gì.'],
      ['Nhóm <span class="k">Các biến</span> (màu cam).', 'Nháy <b>Tạo một biến</b>.', 'Đặt tên <b>rõ nghĩa</b>.']),
    quiz: [
      { q: 'Để tạo biến, em vào nhóm lệnh:', o: ['Chuyển động', 'Âm thanh', 'Các biến', 'Sự kiện'], a: 2, why: 'Tạo biến ở nhóm Các biến.' },
      { q: 'Tên biến nào rõ nghĩa nhất để lưu số mạng còn lại?', o: ['a', 'x1', 'abc', 'Mạng'], a: 3, why: 'Tên “Mạng” cho biết biến lưu gì.' } ] },
  { id: 't3', name: 'Đặt và thay đổi giá trị', tip: 'Đặt về 0 khi bắt đầu, cộng thêm khi ghi điểm!',
    html: S4Q(['Đầu trò chơi <b>Điểm = 0</b>; mỗi lần bắt được táo <b>Điểm tăng 1</b>.', ''],
      ['Lệnh nào đặt Điểm bằng 0?', '“<b>đặt Điểm thành 0</b>”, đặt ngay sau khi bấm cờ xanh.'],
      ['Lệnh nào cộng thêm 1 điểm?', '“<b>thay đổi Điểm một lượng 1</b>”.'],
      ['<span class="k">đặt … thành</span>: gán giá trị.', '<b>thay đổi … một lượng</b>: cộng thêm.', 'Đầu chương trình <b>đặt lại</b> giá trị.']),
    quiz: [
      { q: 'Điểm đang là 5, chạy lệnh “thay đổi Điểm một lượng 2”, Điểm thành:', o: ['2', '5', '3', '7'], a: 3, why: '5 + 2 = 7.' },
      { q: 'Điểm đang là 9, chạy lệnh “đặt Điểm thành 0”, Điểm thành:', o: ['0', '9', '10', '1'], a: 0, why: 'Lệnh đặt gán giá trị mới là 0.' } ] },
  { id: 't4', name: 'Hiện biến trên sân khấu', tip: 'Ô điểm số ở góc sân khấu giúp người chơi theo dõi!',
    html: S4Q(['Làm cho <b>điểm số</b> hiện ở góc sân khấu khi chơi.', ''],
      ['Hiện giá trị biến thế nào?', 'Đánh dấu ô <b>✔</b> cạnh tên biến, hoặc dùng lệnh “<b>hiện biến</b>”.'],
      ['Muốn ẩn đi thì sao?', 'Bỏ dấu ✔ hoặc dùng lệnh “<b>ẩn biến</b>”.'],
      ['Đánh dấu ✔ để <span class="k">hiện biến</span>.', '<b>ẩn biến</b> khi không cần.', 'Theo dõi giá trị <b>khi chạy</b>.']),
    quiz: [
      { q: 'Để giá trị biến hiện trên sân khấu, em:', o: ['Xoá biến', 'Đánh dấu ✔ cạnh tên biến', 'Đổi tên biến', 'Bấm nút đỏ'], a: 1, why: 'Dấu ✔ làm biến hiện trên sân khấu.' },
      { q: 'Lệnh “ẩn biến” dùng để:', o: ['Xoá biến', 'Đặt biến về 0', 'Không hiện biến trên sân khấu', 'Tạo biến mới'], a: 2, why: 'Ẩn biến chỉ không hiển thị, biến vẫn còn.' } ] },
  { id: 't5', name: 'Trò chơi tính điểm', tip: 'Ôn lại: tạo biến – đặt – thay đổi – hiện!',
    html: S4Q(['Làm trò chơi: mèo <b>chạm táo</b> thì được <b>+1 điểm</b>.', ''],
      ['Chương trình gồm những lệnh nào?', 'Cờ xanh → <b>đặt Điểm thành 0</b> → liên tục { nếu chạm Táo thì <b>thay đổi Điểm 1</b> }.'],
      ['Biến giúp gì cho trò chơi?', 'Ghi nhớ <b>điểm, số mạng, thời gian</b>… để trò chơi hấp dẫn.'],
      ['Tạo biến, <b>đặt giá trị đầu</b>.', '<span class="k">Thay đổi</span> khi có sự kiện.', 'Kết hợp <b>lặp, rẽ nhánh</b>.']),
    quiz: [
      { q: 'Lệnh “đặt Điểm thành 0” nên đặt ở:', o: ['Đầu chương trình, sau cờ xanh', 'Cuối chương trình', 'Trong khối lặp mãi', 'Không cần'], a: 0, why: 'Đặt lại điểm khi bắt đầu chơi.' },
      { q: 'Mỗi lần chạm táo được 1 điểm. Chạm 6 lần, bắt đầu từ 0, Điểm bằng:', o: ['1', '0', '12', '6'], a: 3, why: '0 + 6 lần × 1 = 6.' } ] },
];

const KEY = [
  'Biến <b>lưu</b><br>giá trị.',
  'Nhóm<br><b>Các biến</b>.',
  '<b>Đặt</b> và<br>thay đổi.',
  '<b>Hiện / ẩn</b><br>biến.',
  'Trò chơi<br><b>tính điểm</b>.',
];
