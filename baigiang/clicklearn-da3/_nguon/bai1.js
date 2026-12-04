/* ===== BÀI 1 (Tiết 1–2): KHÁM PHÁ CHU TRÌNH CỦA NƯỚC ===== */
const META = { key: 'bai1', num: 1, theme: 'daiduong', ic: '💧', cd: 1, en: 'Khám phá chu trình của nước',
  title: 'Bài 1. Khám phá chu trình của nước', big: 'Khám phá<br>chu trình của nước',
  st2: 'Tiết 1–2 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Chào các bạn! Cùng lặn vào hành trình của Giọt Nước nhé!',
  cert: 'Clicklearn – Dự án 3, Bài 1. Khám phá chu trình của nước', file: 'DA3_Bai1', pass: 8 };
const COVER = () => svgC(`${sun(90, 80, 40)}${cloud(330, 90, .9)}${rain(300, 150, 5)}${mountain(470, 300, 1.1)}<rect x="20" y="300" width="330" height="50" rx="20" fill="#3A8DFF" ${ST}/>${steam(120, 290, '#90CAF9')}${star(560, 40, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${sun(110, 110, 50)}<rect x="40" y="250" width="300" height="60" rx="24" fill="#3A8DFF" ${ST}/>${steam(140, 240, '#90CAF9')}${steam(230, 240, '#90CAF9')}${pillS(330, 120, 240, 54, '#FF7F11', 'BAY HƠI', 26)}${pillS(40, 340, 520, 54, '#1982C4', 'Lỏng → hơi nước (thể khí)', 24)}`),
  t2: () => svg(`${cloud(300, 120, 1.3)}${arr(300, 300, 300, 200, O, 7)}${steam(280, 330, '#90CAF9')}${pillS(40, 340, 520, 54, '#1982C4', 'Hơi nước gặp lạnh → giọt nước li ti', 22)}`),
  t3: () => svg(`${hflow([['#FF7F11', 'Bay hơi'], ['#1982C4', 'Ngưng tụ'], ['#1D3557', 'Mưa'], ['#2DA44E', 'Về biển']], 160, 20)}${pillS(40, 300, 520, 54, '#8338EC', 'Lặp lại mãi – chu trình!', 26)}`),
  t4: () => svg(`${stageB(40, 30, 340, 250, `${sun(320, 70, 24)}${cloud(140, 70, .5)}${mountain(270, 210, .6)}`)}${pillS(400, 90, 170, 50, '#FF7F11', 'Mô phỏng', 22)}${pillS(400, 160, 170, 50, '#2DA44E', 'Biến', 22)}${pillS(40, 330, 520, 54, '#1982C4', 'Bắt chước hiện tượng thật', 24)}`),
  t5: () => svg(`${grid(40, 30, [['1', '2'], ['3', '4']], 260, 130, 40)}${pillS(40, 320, 520, 54, '#FF7F11', 'Storyboard 4 khung', 26)}`),
};
const TOPICS = [
  { id: 't1', name: 'Bay hơi', tip: 'Quần áo phơi nắng khô nhanh vì nước bay hơi đấy!',
    html: S4Q(['Mẹ phơi quần áo ướt buổi sáng, chiều đã khô. <b>Nước đi đâu?</b>', 'Gợi ý: nhớ tới nắng và gió.'],
      ['Bay hơi là gì?', 'Nước ở thể <b>lỏng</b> chuyển thành <b>hơi nước</b> (thể khí), bay vào không khí.'],
      ['Khi nào nước bay hơi nhanh?', 'Khi <b>nhiệt độ cao</b> (nắng to), có gió, mặt nước rộng.'],
      ['Lỏng → <span class="k">hơi nước</span>.', 'Hơi nước <b>không nhìn thấy</b>.', 'Càng nóng, bay hơi <b>càng nhanh</b>.']),
    quiz: [
      { q: 'Nước chuyển từ thể lỏng sang hơi nước gọi là:', o: ['Ngưng tụ', 'Bay hơi', 'Đông đặc', 'Nóng chảy'], a: 1, why: 'Lỏng → khí là bay hơi.' },
      { q: 'Phơi quần áo ở đâu thì khô nhanh nhất?', o: ['Trong tủ', 'Trong bóng râm', 'Trong phòng kín', 'Ngoài nắng, có gió'], a: 3, why: 'Nắng và gió làm nước bay hơi nhanh.' } ] },
  { id: 't2', name: 'Ngưng tụ', tip: 'Cốc nước đá “đổ mồ hôi” chính là ngưng tụ!',
    html: S4Q(['Quan sát cốc nước đá: mặt ngoài cốc có <b>giọt nước</b> đọng lại.', ''],
      ['Giọt nước ngoài cốc từ đâu ra?', 'Hơi nước trong <b>không khí</b> gặp thành cốc lạnh thì <b>ngưng tụ</b> lại.'],
      ['Mây được tạo thành thế nào?', 'Hơi nước lên cao gặp lạnh, ngưng tụ thành vô số <b>giọt nước li ti</b>.'],
      ['Hơi nước + lạnh → <span class="k">giọt nước</span>.', 'Mây là <b>giọt nước li ti</b>.', 'Ngưng tụ ngược với <b>bay hơi</b>.']),
    quiz: [
      { q: 'Giọt nước đọng mặt ngoài cốc nước đá là do:', o: ['Nước thấm qua cốc', 'Hơi nước trong không khí ngưng tụ', 'Đá tan chảy ra ngoài', 'Mưa rơi vào'], a: 1, why: 'Hơi nước gặp cốc lạnh thì ngưng tụ.' },
      { q: 'Mây là:', o: ['Khói bụi', 'Bông gòn', 'Rất nhiều giọt nước li ti', 'Hơi nóng'], a: 2, why: 'Mây gồm vô số giọt nước nhỏ.' } ] },
  { id: 't3', name: 'Chu trình của nước', tip: 'Nước không mất đi, nó chỉ đi một vòng thật dài!',
    html: S4Q(['Sắp xếp hành trình của Giọt Nước từ biển lên trời rồi trở về.', ''],
      ['Thứ tự các giai đoạn?', '<b>Bay hơi</b> → <b>ngưng tụ</b> (mây) → <b>mưa</b> → nước chảy về sông, hồ, biển (thấm xuống đất).'],
      ['Ai cung cấp nhiệt để nước bay hơi?', '<b>Mặt Trời</b> làm nóng nước ở biển, sông, hồ.'],
      ['Bay hơi → ngưng tụ → <span class="k">mưa</span>.', 'Nước về <b>sông, hồ, biển</b>.', 'Chu trình <b>lặp lại</b> mãi.']),
    quiz: [
      { q: 'Thứ tự đúng của chu trình nước là:', o: ['Mưa → bay hơi → ngưng tụ', 'Ngưng tụ → mưa → bay hơi trước', 'Bay hơi → ngưng tụ → mưa → về sông, biển', 'Về biển → mưa → ngưng tụ'], a: 2, why: 'Bay hơi, ngưng tụ, mưa rồi nước chảy về.' },
      { q: 'Năng lượng làm nước bay hơi chủ yếu đến từ:', o: ['Mặt Trăng', 'Mặt Trời', 'Gió mùa', 'Núi lửa'], a: 1, why: 'Mặt Trời làm nóng nước.' } ] },
  { id: 't4', name: 'Mô phỏng trên Scratch', tip: 'Mô phỏng giúp xem cả chu trình chỉ trong 1 phút!',
    html: S4Q(['Chạy sản phẩm mẫu, kéo thanh <b>Nhiệt độ</b> lên cao và quan sát.', ''],
      ['Biến nào điều khiển mô phỏng?', '<b>Nhiệt độ, Hơi nước, Lượng mây, Lượng nước, Mưa</b>.'],
      ['Khi nào trời mưa?', 'Khi <b>Lượng mây > 70</b>; tạnh khi Lượng mây < 25.'],
      ['Mô phỏng = <span class="k">bắt chước</span> hiện tượng.', 'Biến là <b>con số</b> điều khiển.', 'Nóng → hơi nước → mây → <b>mưa</b>.']),
    quiz: [
      { q: 'Trong mô phỏng, biến nào do người dùng kéo thanh trượt?', o: ['Mưa', 'Lượng mây', 'Nhiệt độ', 'Hơi nước'], a: 2, why: 'Thanh trượt điều khiển Nhiệt độ.' },
      { q: 'Mô phỏng bắt đầu mưa khi:', o: ['Lượng mây > 70', 'Nhiệt độ = 0', 'Lượng nước = 100', 'Bấm phím cách'], a: 0, why: 'Mây quá nhiều (> 70) thì mưa.' } ] },
  { id: 't5', name: 'Storyboard', tip: 'Vẽ kịch bản trước, lập trình sau – không bị rối!',
    html: S4Q(['Vẽ storyboard <b>4 khung</b>: nắng → mây → mưa → nước về hồ.', ''],
      ['Mỗi khung cần ghi gì?', '<b>Nhân vật</b> nào, <b>làm gì</b>, <b>biến nào</b> tăng/giảm.'],
      ['Vì sao vẽ storyboard trước?', 'Để biết cần nhân vật, trang phục, lệnh nào – lập trình <b>mạch lạc</b>.'],
      ['Storyboard = <span class="k">bản thiết kế</span>.', 'Ghi <b>nhân vật – hành động – biến</b>.', 'Đúng <b>thứ tự khoa học</b>.']),
    quiz: [
      { q: 'Mỗi khung storyboard cần ghi:', o: ['Giá tiền máy tính', 'Nhân vật, hành động, biến thay đổi', 'Tên bài hát', 'Số trang sách'], a: 1, why: 'Đó là nội dung của kịch bản.' },
      { q: 'Khung đầu tiên của storyboard chu trình nước nên là:', o: ['Trời nắng, nước bay hơi', 'Trời mưa', 'Nước về hồ', 'Mây đen'], a: 0, why: 'Chu trình bắt đầu từ bay hơi.' } ] },
];
const KEY = ['Lỏng → <b>hơi nước</b>,<br>nóng thì nhanh.', 'Hơi nước gặp lạnh<br>→ <b>giọt nước, mây</b>.', 'Bay hơi → ngưng tụ<br>→ <b>mưa</b> → về biển.', 'Biến điều khiển<br><b>mô phỏng</b>.', 'Storyboard<br><b>4 khung</b>.'];
