/* ===== BÀI 5: BẢN QUYỀN NỘI DUNG THÔNG TIN ===== */
const META = { key: 'bai5', num: 5, theme: 'lauda', path: 'xoanoc', ic: '©️', cd: 4, en: 'Bản quyền nội dung thông tin',
  title: 'Bài 5. Bản quyền nội dung thông tin', big: 'Bản quyền<br>nội dung<br>thông tin',
  st2: 'Chủ đề 4 • 5 hoạt động × 4 bước • 10 câu đố • giấy chứng nhận',
  hello: 'Trong lâu đài, mỗi bức tranh đều có chủ nhân – thông tin cũng có tác giả đấy!',
  cert: 'Tin học 5 – Bài 5. Bản quyền nội dung thông tin', file: 'Tin5_Bai5', pass: 8 };

const cr = (x, y, s = 1) => G(x, y, s, `<circle r="40" fill="#fff" ${ST}/><text x="0" y="17" text-anchor="middle" font-size="50" fill="${O}" ${F}>©</text>`);
const frameP = (x, y, w, h, inner = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#C68B59" ${ST}/><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" fill="#E7F5FF" stroke="${O}" stroke-width="4"/>${inner}`;
const COVER = () => svgC(`${frameP(60, 50, 220, 170, `${sun(170, 120, 30)}${flower(130, 180, .5, '#FF006E')}`)}${cr(360, 130, 1.4)}${person(490, 160, .9, '#8338EC')}${pillS(150, 280, 300, 50, '#8338EC', 'Tôn trọng tác giả', 24)}${star(560, 40, 14, '#FFD60A')}`);
const ILL_T = {
  t1: () => svg(`${frameP(40, 40, 200, 160, `${sun(140, 110, 28)}${tree(140, 160, .35)}`)}${book(400, 120, .8)}${note(500, 90, '#FF006E', 1)}${person(140, 280, .6, '#FF7F11')}
    ${pillS(240, 220, 330, 50, '#FF7F11', 'Tranh, truyện, bài hát…', 22)}${pillS(60, 330, 480, 50, '#1982C4', 'Ai làm ra? Đó là tác giả', 24)}`),
  t2: () => svg(`${cr(150, 150, 1.8)}${person(420, 170, 1.1, '#8338EC')}${tick(520, 80, .9)}${cross(520, 230, .9)}
    ${pillS(40, 320, 520, 54, '#8338EC', 'Tác giả cho phép hay không', 24)}`),
  t3: () => svg(`${doc(140, 150, 1.4)}${arr(220, 150, 300, 150, '#E5383B', 7)}${doc(380, 150, 1.4, '#FFE0E1')}${cross(480, 80, 1)}${txt(380, 290, 'Của mình?', 26, '#E5383B')}
    ${pillS(30, 320, 540, 54, '#E5383B', 'Chép mà không xin phép: vi phạm', 22)}`),
  t4: () => svg(`${slide(50, 40, 500, 250, '#fff', `${frameP(80, 70, 180, 140, `${flower(170, 160, .5)}`)}<rect x="290" y="80" width="230" height="14" rx="7" fill="#ADB5BD"/><rect x="290" y="110" width="190" height="14" rx="7" fill="#ADB5BD"/><rect x="80" y="230" width="440" height="44" rx="10" fill="#FFF3BF" stroke="${O}" stroke-width="3"/>${txt(300, 260, 'Nguồn: tác giả …, trang …', 22)}`)}
    ${pillS(60, 320, 480, 54, '#2DA44E', 'Xin phép và ghi nguồn', 26)}`),
  t5: () => svg(`${vflow([['#8338EC', 'Biết tác giả là ai'], ['#2DA44E', 'Xin phép, ghi nguồn'], ['#E5383B', 'Không nhận là của mình']], 140, 40, 320, 110, 24)}${star(60, 60, 14, '#FFD60A')}`),
};

const TOPICS = [
  { id: 't1', name: 'Tác giả là ai?', tip: 'Bức tranh em vẽ – em chính là tác giả!',
    html: S4Q(['Kể tên một <b>bài hát, câu chuyện, bức tranh</b> em thích. Ai làm ra chúng?', ''],
      ['Tác giả là ai?', 'Là người <b>sáng tạo ra</b> sản phẩm: bài văn, bài hát, tranh, ảnh, video…'],
      ['Em có thể là tác giả không?', '<b>Có</b>. Bài văn, bức tranh, bài trình chiếu em tự làm thì em là tác giả.'],
      ['Người sáng tạo là <span class="k">tác giả</span>.', 'Sản phẩm: văn, nhạc, <b>tranh, ảnh, video</b>.', 'Em cũng là <b>tác giả</b> sản phẩm của em.']),
    quiz: [
      { q: 'Tác giả của một bức tranh là:', o: ['Người mua tranh', 'Người vẽ ra bức tranh', 'Người treo tranh', 'Người xem tranh'], a: 1, why: 'Người sáng tạo ra tác phẩm là tác giả.' },
      { q: 'Em tự viết một bài văn. Tác giả bài văn đó là:', o: ['Em', 'Cô giáo', 'Bạn cùng bàn', 'Máy tính'], a: 0, why: 'Em sáng tạo ra bài văn nên em là tác giả.' } ] },
  { id: 't2', name: 'Bản quyền là gì?', tip: 'Bản quyền là quyền của tác giả với tác phẩm của mình!',
    html: S4Q(['Một bạn muốn dùng <b>bức tranh</b> của em để in lên thiệp. Bạn cần làm gì?', ''],
      ['Bản quyền nội dung thông tin là gì?', 'Là quyền của tác giả <b>cho phép hay không cho phép</b> người khác sử dụng sản phẩm của mình.'],
      ['Bạn muốn dùng tranh của em thì sao?', 'Bạn phải <b>xin phép</b> em, em đồng ý thì bạn mới được dùng.'],
      ['<span class="k">Bản quyền</span> thuộc về tác giả.', 'Tác giả <b>cho phép hoặc không</b>.', 'Dùng sản phẩm phải <b>xin phép</b>.']),
    quiz: [
      { q: 'Bản quyền nội dung thông tin là quyền của:', o: ['Người dùng', 'Người bán máy tính', 'Bất kì ai', 'Tác giả'], a: 3, why: 'Bản quyền là quyền của tác giả đối với sản phẩm.' },
      { q: 'Muốn dùng bài hát của người khác cho tiết mục, em cần:', o: ['Dùng luôn', 'Đổi tên bài hát', 'Xin phép tác giả hoặc dùng bài được phép', 'Nói là của em'], a: 2, why: 'Cần sự cho phép của tác giả.' } ] },
  { id: 't3', name: 'Vi phạm bản quyền', tip: 'Chép bài của bạn rồi nhận là của mình – không được nhé!',
    html: S4Q(['Bạn Nam <b>chép bài văn trên mạng</b> rồi nộp, ghi tên mình. Đúng hay sai?', ''],
      ['Việc làm của Nam sai ở đâu?', 'Dùng sản phẩm <b>không xin phép</b> và <b>nhận là của mình</b>.'],
      ['Kể thêm việc vi phạm bản quyền?', 'Sao chép phim, nhạc, ảnh để <b>chia sẻ, bán</b> khi không được phép; dùng phần mềm lậu.'],
      ['Không xin phép là <span class="k">vi phạm</span>.', 'Nhận sản phẩm người khác là <b>sai</b>.', 'Vi phạm có thể bị <b>xử phạt</b>.']),
    quiz: [
      { q: 'Việc làm nào vi phạm bản quyền?', o: ['Tự vẽ tranh', 'Ghi nguồn khi dùng ảnh', 'Chép bài trên mạng rồi ghi tên mình', 'Xin phép tác giả'], a: 2, why: 'Nhận sản phẩm của người khác là của mình là vi phạm.' },
      { q: 'Vi phạm bản quyền là việc:', o: ['Dùng sản phẩm của người khác khi chưa được phép', 'Tự sáng tác', 'Đọc sách thư viện', 'Học bài'], a: 0, why: 'Dùng khi chưa được phép là vi phạm bản quyền.' } ] },
  { id: 't4', name: 'Dùng thông tin đúng cách', tip: 'Lấy ảnh trên mạng làm bài? Nhớ ghi nguồn!',
    html: S4Q(['Em lấy một <b>bức ảnh trên mạng</b> cho bài trình chiếu. Em cần làm gì?', 'Gợi ý: tên tác giả, nơi lấy.'],
      ['Dùng thông tin của người khác cần làm gì?', '<b>Xin phép</b> (nếu cần) và <b>ghi rõ nguồn</b>: tên tác giả, trang web.'],
      ['Ghi nguồn ở đâu?', 'Ngay <b>dưới ảnh</b>, cuối trang chiếu hoặc trang <b>tài liệu tham khảo</b>.'],
      ['<b>Xin phép</b> khi cần.', 'Luôn <span class="k">ghi nguồn</span> thông tin.', 'Không <b>sửa, nhận</b> là của mình.']),
    quiz: [
      { q: 'Dùng ảnh của người khác trong bài trình chiếu, em nên:', o: ['Xoá tên tác giả', 'Ghi nguồn tác giả, trang web', 'Nói là ảnh của em', 'Không cần làm gì'], a: 1, why: 'Ghi nguồn là tôn trọng tác giả.' },
      { q: 'Thông tin ghi nguồn gồm:', o: ['Tên em', 'Ngày sinh của em', 'Màu bức ảnh', 'Tên tác giả, nơi lấy thông tin'], a: 3, why: 'Ghi tên tác giả và nơi lấy thông tin.' } ] },
  { id: 't5', name: 'Em tôn trọng bản quyền', tip: 'Ôn lại: tác giả – bản quyền – xin phép – ghi nguồn!',
    html: S4Q(['Nêu <b>3 việc</b> em làm để tôn trọng bản quyền.', ''],
      ['Khi dùng sản phẩm của bạn, em làm gì?', '<b>Xin phép</b> bạn và nói rõ đó là <b>của bạn</b>.'],
      ['Tôn trọng bản quyền có lợi gì?', 'Bảo vệ công sức tác giả, khuyến khích mọi người <b>sáng tạo</b>.'],
      ['Biết <b>tác giả</b> là ai.', '<span class="k">Xin phép, ghi nguồn</span>.', 'Tự hào sản phẩm <b>của em</b>.']),
    quiz: [
      { q: 'Tôn trọng bản quyền giúp:', o: ['Tác giả buồn', 'Không ai sáng tạo nữa', 'Khuyến khích sáng tạo', 'Dễ chép bài hơn'], a: 2, why: 'Bản quyền bảo vệ công sức, khuyến khích sáng tạo.' },
      { q: 'Câu nào ĐÚNG?', o: ['Thông tin trên mạng ai dùng cũng được, không cần ghi nguồn', 'Sản phẩm em tự làm thì em có bản quyền', 'Chép bài là sáng tạo', 'Phần mềm lậu là hợp pháp'], a: 1, why: 'Em là tác giả nên có bản quyền với sản phẩm của em.' } ] },
];

const KEY = [
  'Người sáng tạo<br>là <b>tác giả</b>.',
  'Tác giả có<br><b>bản quyền</b>.',
  'Không xin phép<br>là <b>vi phạm</b>.',
  'Xin phép,<br><b>ghi nguồn</b>.',
  'Tôn trọng<br><b>sáng tạo</b>.',
];
