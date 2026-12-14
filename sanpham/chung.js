// Dùng chung cho trang cô (index.html) và trang học sinh nộp bài (nop.html).
(function () {
  'use strict';
  // Linh vật: chiếc hộp hồng đáng yêu, nắp hé mở, sao bay ra
  const HOP = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <linearGradient id="spThan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC2DA"/><stop offset="1" stop-color="#FF7EB6"/></linearGradient>
    <linearGradient id="spNap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A3"/><stop offset="1" stop-color="#F5BC3F"/></linearGradient>
  </defs>
  <path d="M60 30l3 7 7 1-5 5 1.5 7-6.5-3.5-6.5 3.5 1.5-7-5-5 7-1z" fill="#FFD166" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
  <path d="M86 16l2 4.5 4.5.6-3.3 3.2.9 4.5-4.1-2.2-4.1 2.2.9-4.5-3.3-3.2 4.5-.6z" fill="#8CE99A"/>
  <path d="M31 14c2.5-3 7-1 5.5 2.5L33 21l-4.5-3.5C26 15 28.5 11 31 14z" fill="#FF9E7D"/>
  <circle cx="98" cy="36" r="3" fill="#B388FF"/><circle cx="22" cy="36" r="2.5" fill="#5CE1E6"/>
  <rect x="22" y="56" width="76" height="52" rx="16" fill="url(#spThan)"/>
  <rect x="22" y="80" width="76" height="8" fill="#fff" opacity=".28"/>
  <rect x="55" y="56" width="10" height="52" fill="#FFF3B0" opacity=".9"/>
  <g transform="rotate(-12 22 52)"><rect x="16" y="42" width="88" height="17" rx="8" fill="url(#spNap)"/><rect x="55" y="42" width="10" height="17" fill="#FFF8DC"/><rect x="24" y="46" width="24" height="4" rx="2" fill="#fff" opacity=".7"/></g>
  <circle cx="44" cy="76" r="5" fill="#3D314A"/><circle cx="76" cy="76" r="5" fill="#3D314A"/>
  <circle cx="45.8" cy="74.2" r="1.8" fill="#fff"/><circle cx="77.8" cy="74.2" r="1.8" fill="#fff"/>
  <ellipse cx="36" cy="88" rx="6" ry="3.6" fill="#FF4F95" opacity=".45"/><ellipse cx="84" cy="88" rx="6" ry="3.6" fill="#FF4F95" opacity=".45"/>
  <path d="M53 86q7 7 14 0" stroke="#3D314A" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <rect x="30" y="62" width="20" height="4" rx="2" fill="#fff" opacity=".55"/>
</svg>`;
  // tên học sinh: bỏ khoảng trắng thừa, viết hoa chữ đầu mỗi tiếng
  const chuanTen = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi')
    .replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase('vi'));
  // chỉ chữ cái (có dấu tiếng Việt) và dấu cách
  const tenHopLe = s => /^[\p{L}\p{M} ]{2,50}$/u.test(String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim());
  const khongDau = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  const slug = s => khongDau(s).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'bai';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const urlFile = (cfg, path) => cfg.url + '/storage/v1/object/public/sanpham/' + String(path).split('/').map(encodeURIComponent).join('/');
  const gio = d => { const t = new Date(d); return t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' · ' + t.toLocaleDateString('vi-VN'); };
  function phao(x, y) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const m = ['#FF7EB6', '#5CE1E6', '#FFD166', '#B388FF', '#FF9E7D', '#8CE99A'];
    for (let i = 0; i < 28; i++) {
      const d = document.createElement('div'); d.className = 'phao'; d.style.background = m[i % 6]; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d);
      const g = Math.PI * 2 * i / 28, v = 70 + Math.random() * 90;
      d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(g) * v}px,${Math.sin(g) * v + 40}px) rotate(${360 * Math.random()}deg)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => d.remove();
    }
  }
  // 5 hộp sản phẩm. ma: dấu hiệu đầu file (PK = zip: sb3/docx/xlsx; D0CF = Word/Excel cũ; %PDF)
  const LOAI = {
    scratch: { ten: 'Scratch', hop: 'Hộp sản phẩm Scratch', icon: '🐱', mau: '#FF8FB8', duoi: { sb3: 'PK' }, mime: 'application/x.scratch.sb3', app: 'Scratch', luu: 'Trong Scratch em bấm Tệp → Lưu về máy tính.', mota: 'Học sinh tải file từ trang Scratch về, sau đó nộp file lập trình cho cô giáo' },
    word:    { ten: 'Word', hop: 'Hộp sản phẩm Word', icon: '📝', mau: '#4A8BF5', duoi: { docx: 'PK', doc: 'D0CF' }, app: 'Word', luu: 'Trong Word em bấm Tệp → Lưu thành, chọn kiểu Word (.docx).', mota: 'Học sinh làm bài trên Word, lưu file rồi nộp cho cô giáo' },
    excel:   { ten: 'Excel', hop: 'Hộp sản phẩm Excel', icon: '📊', mau: '#2FB37A', duoi: { xlsx: 'PK', xls: 'D0CF' }, app: 'Excel', luu: 'Trong Excel em bấm Tệp → Lưu thành, chọn kiểu Excel (.xlsx).', mota: 'Học sinh làm bài trên Excel, lưu file rồi nộp cho cô giáo' },
    canva:   { ten: 'Canva', hop: 'Hộp sản phẩm link Canva', icon: '🎨', mau: '#8B5CF6', link: true, app: 'Canva', mota: 'Học sinh làm bài trên Canva, chép đường link rồi nộp cho cô giáo' },
    pdf:     { ten: 'PDF', hop: 'Hộp sản phẩm PDF', icon: '📕', mau: '#E5484D', duoi: { pdf: '%PDF' }, mime: 'application/pdf', app: 'PDF', luu: 'Em mở bài rồi chọn Tệp → Lưu thành (hoặc In) → PDF.', mota: 'Học sinh lưu bài thành file PDF rồi nộp cho cô giáo' }
  };
  const MIME = { sb3: 'application/x.scratch.sb3', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', doc: 'application/msword',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xls: 'application/vnd.ms-excel', pdf: 'application/pdf' };
  const laLinkCanva = s => /^https:\/\/([A-Za-z0-9-]+\.)?canva\.(com|link)\/[^\s<>"']{3,}$/.test(String(s || '').trim()) && String(s).trim().length <= 500;
  // Đánh giá thường xuyên Tiểu học (TT 27/2020): 3 mức + nhận xét
  const MUC = {
    T: { ten: 'Hoàn thành tốt', ic: '🌟', mau: '#2FB37A' },
    H: { ten: 'Hoàn thành', ic: '👍', mau: '#3C8DF0' },
    C: { ten: 'Chưa hoàn thành', ic: '💪', mau: '#F7865F' }
  };
  // xem file ngay trên web (chỉ xem): Scratch → TurboWarp, Word/Excel → trình xem Microsoft, PDF → trình duyệt
  const urlXem = (cfg, loai, path, link, nhung) => {
    if (loai === 'canva') return link;
    const u = urlFile(cfg, path);
    if (loai === 'scratch') return (nhung ? 'https://turbowarp.org/embed?project_url=' : 'https://turbowarp.org/?project_url=') + encodeURIComponent(u);
    if (loai === 'pdf') return u;
    return 'https://view.officeapps.live.com/op/' + (nhung ? 'embed' : 'view') + '.aspx?src=' + encodeURIComponent(u);
  };
  window.SP = { MUC, urlXem, LOAI, MIME, laLinkCanva, HOP, chuanTen, tenHopLe, khongDau, slug, esc, urlFile, gio, phao };
  document.querySelectorAll('[data-hop]').forEach(e => { e.innerHTML = HOP; });
})();
