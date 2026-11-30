/* ===== BÀI 10: CẤU TRÚC TUẦN TỰ ===== */
const META = { key: 'bai10', num: 10, theme: 'vutru', ic: '⬇️', cd: 6, en: 'Cấu trúc tuần tự',
  title: 'Bài 10. Cấu trúc tuần tự', big: 'Cấu trúc<br>tuần tự',
  st2: 'Chủ đề 6 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Tàu vũ trụ cất cánh theo đúng thứ tự từng bước – cùng tìm hiểu nhé!',
  cert: 'Tin học 5 – Bài 10. Cấu trúc tuần tự', file: 'Tin5_Bai10', pass: 8 };

const COVER = () => svgC(`${sblock(60, 50, 260, '#FFBF00', 'khi bấm vào cờ xanh', 20)}${sblock(60, 106, 260, '#4C97FF', 'đi 50 bước', 20)}${sblock(60, 162, 260, '#9966FF', 'nói Xin chào!', 20)}${sblock(60, 218, 260, '#4C97FF', 'xoay 15 độ', 20)}${arr(350, 60, 350, 260, '#FF006E', 8)}${sprite(470, 180, .8)}${star(560, 40, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${vflow([['#FF006E', '1. Thức dậy'], ['#FF7F11', '2. Đánh răng'], ['#2DA44E', '3. Ăn sáng'], ['#1982C4', '4. Đi học']], 150, 15, 300, 76, 24)}
    ${pillS(60, 340, 480, 50, '#8338EC', 'Lần lượt từng việc', 26)}`),
  t2: () => svg(`${pillS(60, 60, 480, 70, '#FFBF00', 'Lệnh 1 → Lệnh 2 → Lệnh 3', 30, 0, O)}${arr(300, 150, 300, 200, O, 7)}${pillS(110, 210, 380, 60, '#2DA44E', 'Từ trên xuống dưới', 26)}
    ${pillS(60, 320, 480, 54, '#8338EC', 'Cấu trúc tuần tự', 28)}`),
  t3: () => svg(`${sblock(40, 40, 280, '#FFBF00', 'khi bấm vào cờ xanh', 20)}${sblock(40, 96, 280, '#4C97FF', 'đi 50 bước', 20)}${sblock(40, 152, 280, '#9966FF', 'nói Xin chào! 2 giây', 18)}${sblock(40, 208, 280, '#CF63CF', 'phát âm thanh Meo', 18)}
    ${sprite(460, 170, .8)}${pillS(40, 320, 520, 54, '#4C97FF', 'Chương trình tuần tự trong Scratch', 22)}`),
  t4: () => svg(`${sblock(30, 40, 240, '#9966FF', 'nói Tạm biệt', 20)}${sblock(30, 96, 240, '#4C97FF', 'đi 100 bước', 20)}${cross(150, 200, 1)}${sblock(320, 40, 240, '#4C97FF', 'đi 100 bước', 20)}${sblock(320, 96, 240, '#9966FF', 'nói Tạm biệt', 20)}${tick(440, 200, 1)}
    ${pillS(40, 320, 520, 54, '#E5383B', 'Đổi thứ tự → đổi kết quả', 26)}`),
  t5: () => svg(`${vflow([['#FFBF00', 'Bắt đầu bằng sự kiện'], ['#4C97FF', 'Lệnh lần lượt'], ['#2DA44E', 'Đúng thứ tự']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Tuần tự trong cuộc sống', tip: 'Thức dậy rồi mới đánh răng – không ai làm ngược!',
    html: S4Q(['Kể các việc em làm <b>mỗi buổi sáng</b> theo đúng thứ tự.', ''],
      ['Các việc ấy được làm thế nào?', '<b>Lần lượt</b> từng việc, việc này xong mới đến việc kia.'],
      ['Đổi thứ tự có được không?', 'Nhiều khi <b>không</b>: ví dụ phải mặc áo xong mới đi học.'],
      ['Làm <span class="k">lần lượt</span> từng việc.', 'Việc trước xong mới <b>đến việc sau</b>.', 'Thứ tự <b>quan trọng</b>.']),
    quiz: [
      { q: 'Thực hiện các việc lần lượt, việc này xong mới đến việc kia gọi là:', o: ['Lặp lại', 'Tuần tự', 'Rẽ nhánh', 'Ngẫu nhiên'], a: 1, why: 'Lần lượt từng việc là tuần tự.' },
      { q: 'Việc nào làm TRƯỚC khi đi học?', o: ['Ăn sáng', 'Học bài trên lớp', 'Tan học', 'Về nhà'], a: 0, why: 'Ăn sáng ở nhà trước khi đi học.' } ] },
  { id: 't2', name: 'Cấu trúc tuần tự là gì?', tip: 'Các lệnh xếp hàng – lệnh trên chạy trước!',
    html: S4Q(['Quan sát chương trình: các lệnh được <b>thực hiện</b> theo thứ tự nào?', ''],
      ['Cấu trúc tuần tự là gì?', 'Các lệnh được thực hiện <b>lần lượt từ trên xuống dưới</b>.'],
      ['Mỗi lệnh chạy mấy lần?', 'Mỗi lệnh thực hiện <b>một lần</b>, theo đúng thứ tự.'],
      ['Lệnh chạy <span class="k">từ trên xuống</span>.', 'Mỗi lệnh <b>một lần</b>.', 'Đúng <b>thứ tự</b> sắp xếp.']),
    quiz: [
      { q: 'Trong cấu trúc tuần tự, các lệnh được thực hiện:', o: ['Từ dưới lên trên', 'Cùng một lúc', 'Lần lượt từ trên xuống dưới', 'Ngẫu nhiên'], a: 2, why: 'Tuần tự: lần lượt từ trên xuống.' },
      { q: 'Lệnh thứ hai được thực hiện khi:', o: ['Trước lệnh thứ nhất', 'Bất cứ lúc nào', 'Không bao giờ', 'Lệnh thứ nhất làm xong'], a: 3, why: 'Lệnh sau chạy khi lệnh trước xong.' } ] },
  { id: 't3', name: 'Tuần tự trong Scratch', tip: 'Ghép khối lệnh nối tiếp nhau như đoàn tàu!',
    html: S4Q(['Tạo chương trình: mèo <b>đi 50 bước</b>, <b>nói Xin chào</b>, rồi <b>kêu Meo</b>.', ''],
      ['Khối lệnh đầu tiên là gì?', '“<b>khi bấm vào cờ xanh</b>” (nhóm Sự kiện).'],
      ['Các lệnh sau ghép thế nào?', 'Kéo thả, ghép <b>nối tiếp</b> bên dưới theo đúng thứ tự kịch bản.'],
      ['Bắt đầu: <span class="k">khi bấm cờ xanh</span>.', 'Ghép lệnh <b>nối tiếp</b> nhau.', 'Chạy <b>lần lượt</b> từ trên xuống.']),
    quiz: [
      { q: 'Lệnh “đi 50 bước” thuộc nhóm lệnh:', o: ['Chuyển động', 'Âm thanh', 'Hiển thị', 'Sự kiện'], a: 0, why: 'Đi 50 bước là lệnh Chuyển động.' },
      { q: 'Lệnh “nói Xin chào! trong 2 giây” thuộc nhóm:', o: ['Chuyển động', 'Hiển thị', 'Điều khiển', 'Cảm biến'], a: 1, why: 'Lệnh nói thuộc nhóm Hiển thị.' } ] },
  { id: 't4', name: 'Thứ tự lệnh quan trọng', tip: 'Đổi chỗ hai lệnh – kết quả có thể khác hẳn!',
    html: S4Q(['So sánh hai chương trình chỉ khác nhau <b>thứ tự</b> hai lệnh.', ''],
      ['Đổi thứ tự lệnh thì kết quả thế nào?', 'Kết quả có thể <b>khác</b>: nói trước rồi đi khác với đi trước rồi nói.'],
      ['Làm sao chương trình chạy đúng ý?', 'Sắp xếp lệnh <b>đúng thứ tự</b> như kịch bản, chạy thử để kiểm tra.'],
      ['Thứ tự khác → <span class="k">kết quả khác</span>.', 'Xếp lệnh <b>theo kịch bản</b>.', '<b>Chạy thử</b> để kiểm tra.']),
    quiz: [
      { q: 'Đổi thứ tự các lệnh trong chương trình tuần tự thì:', o: ['Luôn giống nhau', 'Máy hỏng', 'Kết quả có thể khác', 'Không chạy được nữa'], a: 2, why: 'Thứ tự lệnh ảnh hưởng đến kết quả.' },
      { q: 'Để chương trình chạy đúng ý, em cần:', o: ['Xếp lệnh ngẫu nhiên', 'Không chạy thử', 'Xoá lệnh đầu', 'Xếp lệnh đúng thứ tự kịch bản'], a: 3, why: 'Sắp xếp theo kịch bản và chạy thử.' } ] },
  { id: 't5', name: 'Em lập trình tuần tự', tip: 'Ôn lại: sự kiện – lệnh nối tiếp – đúng thứ tự!',
    html: S4Q(['Viết chương trình: mèo <b>chào</b>, <b>đi</b> tới bạn, rồi <b>nhảy</b> lên.', ''],
      ['Em sắp xếp lệnh thế nào?', 'Cờ xanh → <b>nói Xin chào</b> → <b>đi 100 bước</b> → thay đổi y lên rồi xuống.'],
      ['Cấu trúc tuần tự có ở đâu?', 'Ở <b>hầu hết</b> chương trình và cả trong <b>cuộc sống</b> hằng ngày.'],
      ['Tuần tự: <b>lần lượt</b> từng lệnh.', 'Bắt đầu bằng <span class="k">sự kiện</span>.', 'Đúng <b>thứ tự</b> kịch bản.']),
    quiz: [
      { q: 'Chương trình chỉ gồm các lệnh nối tiếp, chạy từ trên xuống là cấu trúc:', o: ['Tuần tự', 'Lặp', 'Rẽ nhánh', 'Biến'], a: 0, why: 'Đó là cấu trúc tuần tự.' },
      { q: 'Lá cờ xanh trong Scratch dùng để:', o: ['Dừng chương trình', 'Bắt đầu chạy chương trình', 'Xoá nhân vật', 'Lưu bài'], a: 1, why: 'Bấm cờ xanh để chạy chương trình.' } ] },
];

const KEY = [
  'Làm <b>lần lượt</b><br>từng việc.',
  'Lệnh chạy<br><b>từ trên xuống</b>.',
  'Ghép lệnh<br><b>nối tiếp</b>.',
  'Đổi thứ tự<br>→ <b>khác kết quả</b>.',
  'Tuần tự:<br><b>đúng thứ tự</b>.',
];
