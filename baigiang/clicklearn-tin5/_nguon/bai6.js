/* ===== BÀI 6: ĐỊNH DẠNG KÍ TỰ VÀ BỐ TRÍ HÌNH ẢNH TRONG VĂN BẢN ===== */
const META = { key: 'bai6', num: 6, theme: 'mausac', ic: '🖼️', cd: 5, en: 'Định dạng kí tự, bố trí hình ảnh',
  title: 'Bài 6. Định dạng kí tự và bố trí hình ảnh trong văn bản', big: 'Định dạng<br>kí tự và<br>hình ảnh',
  st2: 'Chủ đề 5 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Thế giới màu sắc đây rồi! Cùng làm văn bản thật đẹp với chữ và hình nhé!',
  cert: 'Tin học 5 – Bài 6. Định dạng kí tự, bố trí hình ảnh', file: 'Tin5_Bai6', pass: 8 };

const fmtB = (x, y, t, st = '') => `<rect x="${x}" y="${y}" width="56" height="56" rx="12" fill="#fff" ${ST}/><text x="${x + 28}" y="${y + 40}" text-anchor="middle" font-size="32" fill="${O}" font-family="Inter,sans-serif" font-weight="900" ${st}>${t}</text>`;
const page = (x, y, w, h, inner = '') => `<rect x="${x + 6}" y="${y + 6}" width="${w}" height="${h}" fill="#000" opacity=".12"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" ${ST}/>${inner}`;
const lines = (x, y, w, n, gap = 22) => [...Array(n)].map((_, i) => `<rect x="${x}" y="${y + i*gap}" width="${w*(i % 3 === 2 ? .7 : 1)}" height="10" rx="5" fill="#ADB5BD"/>`).join('');
const pic = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#8ECAE6" stroke="${O}" stroke-width="4"/><path d="M${x} ${y + h} L${x + w*.35} ${y + h*.45} L${x + w*.6} ${y + h*.75} L${x + w*.75} ${y + h*.55} L${x + w} ${y + h}Z" fill="#2DA44E"/><circle cx="${x + w*.75}" cy="${y + h*.28}" r="${h*.12}" fill="#FFD60A"/>`;
const COVER = () => svgC(`${page(60, 30, 300, 290, `${txt(210, 80, 'Mùa xuân', 36, '#FF006E')}${pic(90, 110, 120, 90)}${lines(225, 115, 115, 4)}${lines(90, 220, 250, 4)}`)}${fmtB(410, 60, 'B')}${fmtB(480, 60, 'I', 'font-style="italic"')}${fmtB(410, 130, 'U', 'text-decoration="underline"')}${star(560, 320, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${txt(150, 110, 'Aa', 40, '#1982C4')}${txt(300, 115, 'Aa', 60, '#FF006E')}${txt(460, 120, 'Aa', 80, '#2DA44E')}
    ${pillS(40, 170, 250, 48, '#FF7F11', 'Font: phông chữ', 22)}${pillS(310, 170, 250, 48, '#8338EC', 'Font Size: cỡ chữ', 22)}${pillS(40, 320, 520, 54, '#1982C4', 'Chọn chữ rồi định dạng', 26)}`),
  t2: () => svg(`${fmtB(70, 60, 'B')}${fmtB(150, 60, 'I', 'font-style="italic"')}${fmtB(230, 60, 'U', 'text-decoration="underline"')}
    ${['#E5383B', '#FF7F11', '#FFC300', '#2DA44E', '#1982C4', '#8338EC'].map((c, i) => `<rect x="${340 + (i % 3)*64}" y="${50 + Math.floor(i/3)*64}" width="52" height="52" rx="10" fill="${c}" ${ST}/>`).join('')}
    ${txt(300, 240, 'Đậm – Nghiêng – Gạch chân – Màu', 28)}${pillS(60, 320, 480, 54, '#FF006E', 'Kiểu chữ và màu chữ', 26)}`),
  t3: () => svg(`${winbox(40, 30, 520, 260, 'Insert', `${pillS(70, 100, 200, 54, '#1982C4', '🖼 Pictures', 24)}${cursor(240, 140, .8)}${arr(290, 127, 350, 127, O, 6)}${pic(370, 90, 150, 110)}`, '#8338EC')}
    ${pillS(60, 320, 480, 54, '#8338EC', 'Insert → Pictures: chèn hình', 24)}`),
  t4: () => svg(`${page(30, 40, 170, 200, `${pic(55, 60, 80, 60)}${lines(55, 135, 120, 4)}`)}${page(215, 40, 170, 200, `${pic(240, 70, 70, 56)}${lines(318, 72, 52, 3)}${lines(240, 140, 120, 4)}`)}${page(400, 40, 170, 200, `${lines(425, 62, 120, 7)}<g opacity=".85">${pic(450, 100, 80, 60)}</g>`)}
    ${pillS(30, 255, 170, 44, '#1982C4', 'Trên, dưới', 18)}${pillS(215, 255, 170, 44, '#2DA44E', 'Square', 20)}${pillS(400, 255, 170, 44, '#FF7F11', 'Trước chữ', 18)}${pillS(60, 330, 480, 50, '#8338EC', 'Wrap Text: bố trí hình', 24)}`),
  t5: () => svg(`${vflow([['#1982C4', 'Định dạng kí tự'], ['#8338EC', 'Chèn hình ảnh'], ['#2DA44E', 'Bố trí hình hợp lí']], 150, 40, 300, 110, 26)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Phông chữ và cỡ chữ', tip: 'Chọn chữ trước, định dạng sau – nhớ nhé!',
    html: S4Q(['Làm tiêu đề bài “<b>Mùa xuân</b>” to và đẹp hơn.', ''],
      ['Đổi phông chữ, cỡ chữ ở đâu?', 'Chọn chữ → dải <b>Home</b> → ô <b>Font</b> (phông), ô <b>Font Size</b> (cỡ).'],
      ['Tiêu đề và nội dung nên có cỡ chữ thế nào?', 'Tiêu đề <b>to hơn</b> nội dung để nổi bật.'],
      ['<b>Chọn chữ</b> trước khi định dạng.', '<span class="k">Font</span> và <b>Font Size</b>.', 'Tiêu đề <b>to, nổi bật</b>.']),
    quiz: [
      { q: 'Muốn chữ to hơn, em thay đổi:', o: ['Font Size', 'Màu nền', 'Lề trang', 'Tên tệp'], a: 0, why: 'Font Size là cỡ chữ.' },
      { q: 'Trước khi định dạng một đoạn chữ, em phải:', o: ['Lưu tệp', 'Chọn đoạn chữ đó', 'Chèn hình', 'Tắt máy'], a: 1, why: 'Phải chọn chữ rồi mới định dạng.' } ] },
  { id: 't2', name: 'Kiểu chữ và màu chữ', tip: 'B đậm, I nghiêng, U gạch chân, A màu sắc!',
    html: S4Q(['Làm nổi bật các <b>từ quan trọng</b> trong đoạn văn.', ''],
      ['Có những kiểu chữ nào?', '<b>B</b> đậm, <i>I</i> nghiêng, <u>U</u> gạch chân.'],
      ['Đổi màu chữ bằng nút nào?', 'Nút <b>Font Color</b> (chữ A có gạch màu) trên dải Home.'],
      ['<b>B, I, U</b>: đậm, nghiêng, gạch chân.', '<span class="k">Font Color</span>: màu chữ.', 'Nhấn mạnh <b>vừa phải</b>.']),
    quiz: [
      { q: 'Nút I dùng để làm chữ:', o: ['Đậm', 'Gạch chân', 'Nghiêng', 'Đổi màu'], a: 2, why: 'I (Italic) làm chữ nghiêng.' },
      { q: 'Nút Font Color dùng để:', o: ['Đổi cỡ chữ', 'Chèn hình', 'Căn lề', 'Đổi màu chữ'], a: 3, why: 'Font Color là màu chữ.' } ] },
  { id: 't3', name: 'Chèn hình ảnh', tip: 'Một bức tranh đẹp làm văn bản sinh động hẳn!',
    html: S4Q(['Chèn một bức <b>ảnh hoa đào</b> vào bài “Mùa xuân”.', 'Gợi ý: đặt con trỏ chỗ cần chèn.'],
      ['Các bước chèn hình là gì?', 'Đặt con trỏ → <b>Insert</b> → <b>Pictures</b> → chọn ảnh → <b>Insert</b>.'],
      ['Thay đổi kích thước hình thế nào?', 'Nháy chọn hình, <b>kéo các nút tròn ở góc</b> hình.'],
      ['<span class="k">Insert → Pictures</span>.', 'Chọn ảnh rồi nháy <b>Insert</b>.', 'Kéo <b>góc</b> để đổi kích thước.']),
    quiz: [
      { q: 'Để chèn hình ảnh vào văn bản, em chọn:', o: ['Insert → Pictures', 'Home → Font', 'File → Save', 'View → Zoom'], a: 0, why: 'Insert → Pictures dùng để chèn ảnh.' },
      { q: 'Muốn hình to ra mà không méo, em kéo:', o: ['Nút giữa cạnh', 'Nút tròn ở góc', 'Chữ trong hình', 'Thanh cuộn'], a: 1, why: 'Kéo nút ở góc giữ đúng tỉ lệ hình.' } ] },
  { id: 't4', name: 'Bố trí hình với chữ', tip: 'Wrap Text giúp hình và chữ “ở chung” thật gọn!',
    html: S4Q(['Đặt hình <b>bên cạnh</b> đoạn văn, chữ bao quanh hình.', ''],
      ['Dùng lệnh nào để bố trí hình?', 'Chọn hình → <b>Wrap Text</b> (Bố trí văn bản).'],
      ['Kể vài kiểu bố trí?', '<b>In Line with Text</b> (cùng dòng), <b>Square</b> (chữ bao quanh), <b>Behind / In Front of Text</b>.'],
      ['Chọn hình → <span class="k">Wrap Text</span>.', '<b>Square</b>: chữ bao quanh hình.', 'Bố trí <b>gọn, dễ đọc</b>.']),
    quiz: [
      { q: 'Muốn chữ bao quanh hình theo khung vuông, em chọn:', o: ['Behind Text', 'In Line with Text', 'Square', 'Delete'], a: 2, why: 'Square: chữ bao quanh hình theo khung vuông.' },
      { q: 'Lệnh bố trí hình ảnh với văn bản là:', o: ['Font Color', 'Bold', 'Save', 'Wrap Text'], a: 3, why: 'Wrap Text dùng để bố trí hình với chữ.' } ] },
  { id: 't5', name: 'Văn bản đẹp, dễ đọc', tip: 'Ôn lại: phông, cỡ, kiểu, màu – chèn và bố trí hình!',
    html: S4Q(['Trình bày bài văn “<b>Quê hương em</b>” có ảnh minh hoạ.', ''],
      ['Em định dạng tiêu đề thế nào?', 'Cỡ <b>to</b>, chữ <b>đậm</b>, màu nổi, căn giữa.'],
      ['Hình ảnh nên đặt thế nào?', 'Đúng chỗ, kích thước <b>vừa phải</b>, không che chữ.'],
      ['Định dạng <b>kí tự</b> hợp lí.', 'Chèn hình <span class="k">phù hợp nội dung</span>.', 'Bố trí <b>gọn, dễ đọc</b>.']),
    quiz: [
      { q: 'Văn bản đẹp, dễ đọc là văn bản:', o: ['Dùng thật nhiều màu', 'Màu hài hoà, hình phù hợp', 'Chữ thật nhỏ', 'Hình che mất chữ'], a: 1, why: 'Màu hài hoà, hình phù hợp giúp dễ đọc.' },
      { q: 'Nút B dùng để:', o: ['Làm chữ đậm', 'Chèn hình', 'Gạch chân', 'Đổi phông'], a: 0, why: 'B (Bold) làm chữ đậm.' } ] },
];

const KEY = [
  'Font,<br><b>Font Size</b>.',
  '<b>B I U</b>,<br>màu chữ.',
  'Insert →<br><b>Pictures</b>.',
  '<b>Wrap Text</b>:<br>bố trí hình.',
  'Văn bản<br><b>đẹp, dễ đọc</b>.',
];
