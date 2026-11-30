/* ===== BÀI 12: THỰC HÀNH SỬ DỤNG LỆNH LẶP ===== */
const META = { key: 'bai12', num: 12, theme: 'chibi', ic: '🟥', cd: 6, en: 'Thực hành sử dụng lệnh lặp',
  title: 'Bài 12. Thực hành sử dụng lệnh lặp', big: 'Thực hành<br>lệnh lặp',
  st2: 'Chủ đề 6 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Mèo con cầm bút vẽ hình vuông, tam giác – em giúp mèo nhé!',
  cert: 'Tin học 5 – Bài 12. Thực hành sử dụng lệnh lặp', file: 'Tin5_Bai12', pass: 8 };

const poly = (cx, cy, r, n, c) => `<polygon points="${[...Array(n)].map((_, i) => { const a = -Math.PI/2 + i*2*Math.PI/n; return (cx + r*Math.cos(a)).toFixed(1) + ',' + (cy + r*Math.sin(a)).toFixed(1); }).join(' ')}" fill="none" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`;
const COVER = () => svgC(`${poly(130, 170, 90, 4, '#FF006E')}${poly(300, 170, 80, 3, '#1982C4')}${poly(470, 170, 80, 6, '#2DA44E')}${star(560, 330, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${sblock(40, 50, 240, '#0FBD8C', 'đặt bút', 22)}${sblock(40, 110, 240, '#0FBD8C', 'nhấc bút', 22)}${sblock(40, 170, 240, '#0FBD8C', 'xoá tất cả', 22)}${sprite(430, 120, .7)}<path d="M360 230 H520" stroke="#FF006E" stroke-width="8" stroke-linecap="round"/>
    ${pillS(40, 320, 520, 54, '#0FBD8C', 'Nhóm Bút: vẽ theo đường đi', 24)}`),
  t2: () => svg(`${scwrap(30, 40, 270, 220, '#FFAB19', 'lặp lại 4', 20)}${sblock(60, 92, 220, '#4C97FF', 'đi 100 bước', 18)}${sblock(60, 146, 220, '#4C97FF', 'xoay ↻ 90 độ', 18)}${poly(450, 150, 100, 4, '#FF006E')}
    ${pillS(40, 320, 520, 54, '#FF006E', 'Hình vuông: 4 lần, xoay 90°', 24)}`),
  t3: () => svg(`${scwrap(30, 40, 270, 220, '#FFAB19', 'lặp lại 3', 20)}${sblock(60, 92, 220, '#4C97FF', 'đi 100 bước', 18)}${sblock(60, 146, 220, '#4C97FF', 'xoay ↻ 120 độ', 18)}${poly(450, 170, 100, 3, '#1982C4')}
    ${pillS(40, 320, 520, 54, '#1982C4', 'Tam giác đều: 3 lần, xoay 120°', 22)}`),
  t4: () => svg(`${grid(60, 40, [['Hình', 'Lặp', 'Xoay'], ['Vuông', '4', '90°'], ['Tam giác', '3', '120°'], ['Lục giác', '6', '60°']], [180, 120, 140], 54, 24)}
    ${pillS(40, 320, 520, 54, '#2DA44E', 'Góc xoay = 360 : số cạnh', 26)}`),
  t5: () => svg(`${vflow([['#0FBD8C', 'Đặt bút'], ['#FFAB19', 'Lặp: đi rồi xoay'], ['#2DA44E', 'Chạy thử, sửa lỗi']], 150, 40, 300, 110, 26)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Nhóm lệnh Bút vẽ', tip: 'Đặt bút xuống – mèo đi tới đâu, nét vẽ theo tới đó!',
    html: S4Q(['Thêm <b>nhóm lệnh Bút</b> (Pen) vào Scratch và thử vẽ một đường thẳng.', 'Gợi ý: nút Tiện ích mở rộng ở góc dưới trái.'],
      ['Thêm nhóm Bút thế nào?', 'Nháy nút <b>Tiện ích mở rộng</b> → chọn <b>Bút vẽ</b> (Pen).'],
      ['Lệnh “đặt bút” và “nhấc bút” để làm gì?', '<b>Đặt bút</b>: nhân vật đi để lại nét vẽ; <b>nhấc bút</b>: đi không vẽ.'],
      ['Thêm nhóm <span class="k">Bút vẽ</span>.', '<b>Đặt bút</b>: bắt đầu vẽ.', '<b>Xoá tất cả</b>: xoá nét vẽ cũ.']),
    quiz: [
      { q: 'Để nhân vật để lại nét vẽ khi di chuyển, em dùng lệnh:', o: ['nhấc bút', 'đặt bút', 'xoá tất cả', 'nói Xin chào'], a: 1, why: 'Đặt bút thì nhân vật đi sẽ vẽ nét.' },
      { q: 'Nhóm lệnh Bút được thêm vào từ:', o: ['Tiện ích mở rộng', 'Nhóm Sự kiện', 'Thùng rác', 'Thẻ Âm thanh'], a: 0, why: 'Bút vẽ là tiện ích mở rộng.' } ] },
  { id: 't2', name: 'Vẽ hình vuông', tip: 'Đi – xoay – đi – xoay… 4 lần là thành hình vuông!',
    html: S4Q(['Vẽ <b>hình vuông</b> cạnh 100 bước bằng lệnh lặp.', ''],
      ['Vẽ một cạnh và góc thế nào?', '<b>đi 100 bước</b> rồi <b>xoay 90 độ</b>.'],
      ['Lặp lại mấy lần?', '<b>4 lần</b> vì hình vuông có 4 cạnh.'],
      ['<span class="k">lặp lại 4</span> { đi 100; xoay 90 }.', 'Hình vuông: <b>4 cạnh, góc 90°</b>.', 'Nhớ <b>đặt bút</b> trước.']),
    quiz: [
      { q: 'Để vẽ hình vuông, em lặp lại mấy lần?', o: ['3', '6', '4', '8'], a: 2, why: 'Hình vuông có 4 cạnh.' },
      { q: 'Sau mỗi cạnh hình vuông, nhân vật xoay:', o: ['45 độ', '60 độ', '120 độ', '90 độ'], a: 3, why: 'Góc hình vuông là 90 độ.' } ] },
  { id: 't3', name: 'Vẽ tam giác đều', tip: 'Tam giác đều: 3 lần, mỗi lần xoay 120 độ!',
    html: S4Q(['Sửa chương trình để vẽ <b>tam giác đều</b>.', ''],
      ['Cần sửa những gì?', 'Số lần lặp thành <b>3</b>, góc xoay thành <b>120 độ</b>.'],
      ['Vì sao xoay 120 độ?', 'Vì nhân vật quay đủ một vòng <b>360 độ</b> chia cho <b>3</b> cạnh.'],
      ['<span class="k">lặp lại 3</span> { đi; xoay 120 }.', 'Góc xoay = <b>360 : 3</b>.', 'Chỉ cần <b>sửa số</b>.']),
    quiz: [
      { q: 'Để vẽ tam giác đều, góc xoay sau mỗi cạnh là:', o: ['120 độ', '90 độ', '60 độ', '30 độ'], a: 0, why: '360 : 3 = 120 độ.' },
      { q: 'Vẽ tam giác đều cần lặp lại:', o: ['4 lần', '3 lần', '5 lần', '6 lần'], a: 1, why: 'Tam giác có 3 cạnh.' } ] },
  { id: 't4', name: 'Vẽ hình nhiều cạnh', tip: 'Bí quyết: góc xoay = 360 chia số cạnh!',
    html: S4Q(['Vẽ <b>lục giác đều</b> (6 cạnh) bằng lệnh lặp.', ''],
      ['Lặp lại mấy lần, xoay bao nhiêu độ?', 'Lặp <b>6 lần</b>, xoay <b>360 : 6 = 60 độ</b>.'],
      ['Quy tắc chung là gì?', 'Số lần lặp = <b>số cạnh</b>; góc xoay = <b>360 : số cạnh</b>.'],
      ['Số lần lặp = <b>số cạnh</b>.', 'Góc xoay = <span class="k">360 : số cạnh</span>.', 'Vẽ được <b>nhiều hình</b>.']),
    quiz: [
      { q: 'Vẽ lục giác đều (6 cạnh), góc xoay là:', o: ['90 độ', '120 độ', '45 độ', '60 độ'], a: 3, why: '360 : 6 = 60 độ.' },
      { q: 'Vẽ ngũ giác đều (5 cạnh), em lặp lại:', o: ['4 lần', '6 lần', '5 lần', '3 lần'], a: 2, why: 'Số lần lặp bằng số cạnh: 5.' } ] },
  { id: 't5', name: 'Hoạ sĩ lập trình', tip: 'Ôn lại: đặt bút – lặp đi và xoay – chạy thử!',
    html: S4Q(['Vẽ <b>bông hoa</b> bằng cách lặp lại hình vuông nhiều lần, mỗi lần xoay nhẹ.', ''],
      ['Em ghép lệnh thế nào?', '<b>lặp lại 12</b> { vẽ hình vuông; xoay 30 độ }.'],
      ['Hình vẽ sai thì làm gì?', '<b>Kiểm tra</b> số lần lặp, góc xoay; <b>xoá tất cả</b> rồi chạy lại.'],
      ['Lặp lồng nhau tạo <span class="k">hoa văn</span>.', 'Kiểm tra <b>số lần, góc xoay</b>.', '<b>Chạy thử</b>, sửa lỗi.']),
    quiz: [
      { q: 'Muốn xoá các nét vẽ cũ trước khi vẽ lại, em dùng lệnh:', o: ['xoá tất cả', 'đặt bút', 'đi 10 bước', 'liên tục'], a: 0, why: 'Xoá tất cả xoá mọi nét vẽ.' },
      { q: 'Vẽ hình vuông bị thiếu một cạnh, có thể do:', o: ['Bút quá đẹp', 'Số lần lặp ít hơn 4', 'Mèo quá nhỏ', 'Sân khấu quá to'], a: 1, why: 'Lặp ít hơn 4 lần sẽ thiếu cạnh.' } ] },
];

const KEY = [
  '<b>Đặt bút</b>,<br>nhấc bút.',
  'Vuông:<br><b>4 lần, 90°</b>.',
  'Tam giác:<br><b>3 lần, 120°</b>.',
  'Góc =<br><b>360 : số cạnh</b>.',
  'Lặp tạo<br><b>hoa văn</b>.',
];
