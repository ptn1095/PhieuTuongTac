// HỘP THEME – mỗi phong cách khác nhau về màu, phông chữ (đều có bộ dấu tiếng Việt), nét vẽ, khung, cách bố trí.
// Mỗi theme: màu (c), phông (f), khung thẻ (k), bố cục (b), trang trí nền decor(kind,w,h,seed) trả về SVG.
(function () {
  'use strict';
  // thư mục gốc của công cụ (để trang khác như bài slide zoom dùng chung ảnh)
  const GOC_TS = (document.currentScript && document.currentScript.src) ? new URL('../', document.currentScript.src).href : '';
  // số ngẫu nhiên lặp lại được (cùng slide luôn ra cùng hình)
  function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
  const R = (n) => Math.round(n * 10) / 10;

  // ===== Các mẫu hoạ tiết dùng chung =====
  function confetti(w, h, cols, seed, n) {
    const r = rng(seed); let o = '';
    for (let i = 0; i < n; i++) {
      const x = R(r() * w), y = R(r() * h), c = cols[i % cols.length], k = r();
      if (x > 140 && x < w - 140 && y > 120 && y < h - 90) continue; // để trống giữa
      if (k < .35) o += `<circle cx="${x}" cy="${y}" r="${R(4 + r() * 7)}" fill="${c}" opacity=".85"/>`;
      else if (k < .65) o += `<rect x="${x}" y="${y}" width="${R(8 + r() * 10)}" height="${R(5 + r() * 5)}" rx="2" fill="${c}" opacity=".8" transform="rotate(${R(r() * 180)} ${x} ${y})"/>`;
      else o += `<path d="M${x} ${y}q8 -10 16 0t16 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    }
    return o;
  }
  function star(cx, cy, r, fill, extra) {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + R(cx + Math.cos(a) * rr) + ' ' + R(cy + Math.sin(a) * rr); }
    return `<path d="${d}Z" fill="${fill}" ${extra || ''}/>`;
  }
  function leaf(x, y, s, rot, c1, c2) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C30-40 90-40 120 0C90 40 30 40 0 0Z" fill="${c1}"/><path d="M4 0H112" stroke="${c2}" stroke-width="3" fill="none"/><path d="M40 0l18-14M70 0l16-12M40 0l18 14M70 0l16 12" stroke="${c2}" stroke-width="2" fill="none"/></g>`;
  }
  function cloud(x, y, s, fill, op) {
    return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op || 1}"><path d="M20 60a24 24 0 0 1 6-47a32 32 0 0 1 60-4a26 26 0 0 1 38 22a20 20 0 0 1-4 39H20a5 5 0 0 1 0-10Z" fill="${fill}"/></g>`;
  }
  function wave(w, h, y, amp, fill, ph) {
    let d = `M0 ${y}`;
    for (let x = 0; x <= w; x += 40) d += ` Q${x + 20} ${y + (((x / 40 + ph) % 2) ? -amp : amp)} ${x + 40} ${y}`;
    return `<path d="${d} V${h} H0Z" fill="${fill}"/>`;
  }
  function heart(x, y, s, fill) {
    return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6C0-2 10-6 15 2C20-6 30-2 30 6C30 16 15 24 15 24S0 16 0 6Z" fill="${fill}"/>`;
  }

  const THEMES = [
    {
      id: 'hocduong', ten: 'Học đường rực rỡ', mo: 'Tươi sáng, bo tròn, chấm bi vui mắt',
      f: { t: 'Baloo 2', b: 'Nunito', url: ['Baloo+2:wght@600;700;800', 'Nunito:wght@500;600;700;800'] },
      c: { bg: '#FFF8EE', tx: '#2A2420', mu: '#7A6A5C', ti: '#C9661A', a: ['#F28C28', '#168DCE', '#65B843', '#FF5D8F', '#8338EC'], card: '#FFFFFF', cardTx: '#2A2420', line: '#F3D9BC' },
      k: { rad: 22, bw: 3, bs: 'solid', sh: '0 6px 0 rgba(201,102,26,.18)', bc: 'var(--a1)' },
      b: { canh: 'left', tieuDe: 'pill', anh: 'right' }, ic: { s: '#7A3E0C', w: 0 },
      decor(kind, w, h, seed) {
        const c = this.c.a;
        let o = `<rect width="${w}" height="${h}" fill="${this.c.bg}"/>`;
        o += `<circle cx="${w + 30}" cy="-30" r="190" fill="${c[0]}" opacity=".16"/><circle cx="-60" cy="${h + 40}" r="200" fill="${c[1]}" opacity=".13"/>`;
        o += `<circle cx="${w - 70}" cy="${h - 60}" r="60" fill="${c[2]}" opacity=".14"/>`;
        o += confetti(w, h, c, seed, kind === 'content' ? 18 : 46);
        if (kind !== 'content') o += `<path d="M0 ${h - 18}h${w}" stroke="${c[0]}" stroke-width="10" stroke-dasharray="40 18"/>`;
        return o;
      },
    },
    {
      id: 'bangphan', ten: 'Bảng phấn lớp học', mo: 'Bảng xanh, chữ phấn, nét vẽ tay, khung gỗ', rough: 2.2,
      f: { t: 'Pangolin', b: 'Patrick Hand', url: ['Pangolin', 'Patrick+Hand'] },
      c: { bg: '#24453A', tx: '#F4F1E8', mu: '#C9D6CF', ti: '#FFE27A', a: ['#FFE27A', '#9AD9FF', '#FFB3C7', '#B8F2A0', '#FFC48A'], card: 'rgba(255,255,255,.06)', cardTx: '#F4F1E8', line: 'rgba(255,255,255,.35)' },
      k: { rad: 6, bw: 3, bs: 'dashed', sh: 'none', bc: 'rgba(244,241,232,.75)', tay: true },
      b: { canh: 'left', tieuDe: 'gach', anh: 'right' }, ic: { s: '#F4F1E8', w: 3 },
      decor(kind, w, h, seed) {
        const r = rng(seed);
        let o = `<rect width="${w}" height="${h}" fill="#7B4A26"/><rect x="18" y="18" width="${w - 36}" height="${h - 36}" rx="6" fill="${this.c.bg}"/>`;
        o += `<rect x="18" y="18" width="${w - 36}" height="${h - 36}" rx="6" fill="none" stroke="#5A3218" stroke-width="5"/>`;
        // vết phấn mờ
        for (let i = 0; i < 9; i++) o += `<path d="M${R(60 + r() * (w - 200))} ${R(60 + r() * (h - 160))}c40 -10 90 6 140 -4" stroke="#fff" stroke-width="${R(10 + r() * 16)}" opacity=".035" fill="none" stroke-linecap="round"/>`;
        // khay phấn
        o += `<rect x="${w / 2 - 260}" y="${h - 26}" width="520" height="14" rx="4" fill="#5A3218"/>`;
        o += `<rect x="${w / 2 - 200}" y="${h - 34}" width="46" height="9" rx="4" fill="#fff"/><rect x="${w / 2 - 140}" y="${h - 34}" width="38" height="9" rx="4" fill="#FFE27A"/><rect x="${w / 2 + 120}" y="${h - 36}" width="70" height="12" rx="4" fill="#C9C1B4"/>`;
        if (kind !== 'content') { o += star(w - 120, 90, 20, 'none', 'stroke="#FFE27A" stroke-width="3"') + star(110, h - 110, 14, 'none', 'stroke="#9AD9FF" stroke-width="3"'); }
        return o;
      },
    },
    {
      id: 'voli', ten: 'Vở ô li', mo: 'Giấy kẻ ô, lề đỏ, mực xanh, giấy note dán băng', rough: 1.2,
      f: { t: 'Itim', b: 'Mali', url: ['Itim', 'Mali:wght@400;500;600;700'] },
      c: { bg: '#FFFFFF', tx: '#1F3A93', mu: '#4A5C9C', ti: '#D7263D', a: ['#1F3A93', '#D7263D', '#2E8B57', '#F49D37', '#7B2CBF'], card: '#FFF9C4', cardTx: '#1F3A93', line: '#C7D3F0' },
      k: { rad: 3, bw: 0, bs: 'solid', sh: '2px 4px 10px rgba(0,0,0,.12)', bc: 'transparent', bang: true },
      b: { canh: 'left', tieuDe: 'daxanh', anh: 'right' }, ic: { s: '#1F3A93', w: 2.5 },
      decor(kind, w, h) {
        let o = `<rect width="${w}" height="${h}" fill="#FFFFFF"/>`;
        for (let y = 24; y < h; y += 24) o += `<path d="M0 ${y}H${w}" stroke="${y % 96 === 0 ? '#9DB1E6' : '#DCE4F7'}" stroke-width="${y % 96 === 0 ? 1.4 : 1}"/>`;
        for (let x = 24; x < w; x += 24) o += `<path d="M${x} 0V${h}" stroke="#E9EEFA" stroke-width="1"/>`;
        o += `<path d="M86 0V${h}M92 0V${h}" stroke="#F08A9A" stroke-width="2"/>`;
        for (let y = 80; y < h; y += 150) o += `<circle cx="38" cy="${y}" r="13" fill="#F1F1F1" stroke="#D9D9D9"/>`;
        return o;
      },
    },
    {
      id: 'toigian', ten: 'Tối giản hiện đại', mo: 'Trắng, một màu nhấn, nhiều khoảng thở',
      f: { t: 'Be Vietnam Pro', b: 'Be Vietnam Pro', url: ['Be+Vietnam+Pro:wght@400;500;600;700;800'] },
      c: { bg: '#FFFFFF', tx: '#1F2937', mu: '#6B7280', ti: '#111827', a: ['#2563EB', '#0EA5E9', '#14B8A6', '#F59E0B', '#94A3B8'], card: '#F8FAFC', cardTx: '#1F2937', line: '#E5E7EB' },
      k: { rad: 12, bw: 1, bs: 'solid', sh: 'none', bc: '#E5E7EB' },
      b: { canh: 'left', tieuDe: 'vach', anh: 'right' }, ic: { s: '#1F2937', w: 0 },
      decor(kind, w, h) {
        let o = `<rect width="${w}" height="${h}" fill="#FFFFFF"/>`;
        if (kind === 'content') o += `<path d="M60 ${h - 46}H${w - 60}" stroke="#E5E7EB" stroke-width="1.5"/>`;
        else o += `<rect x="${w * .62}" y="0" width="${w * .38}" height="${h}" fill="#EFF4FF"/><path d="M${w * .62} 0V${h}" stroke="#2563EB" stroke-width="6"/>`;
        return o;
      },
    },
    {
      id: 'neon', ten: 'Công nghệ neon', mo: 'Nền tối, lưới số, viền phát sáng',
      f: { t: 'Chakra Petch', b: 'Exo 2', url: ['Chakra+Petch:wght@500;600;700', 'Exo+2:wght@400;500;600;700'] },
      c: { bg: '#0B1020', tx: '#E6F1FF', mu: '#9FB3D1', ti: '#00E5FF', a: ['#00E5FF', '#FF3DCB', '#7CFF6B', '#FFD23F', '#9B7BFF'], card: 'rgba(0,229,255,.06)', cardTx: '#E6F1FF', line: 'rgba(0,229,255,.35)' },
      k: { rad: 4, bw: 1.5, bs: 'solid', sh: '0 0 18px rgba(0,229,255,.35)', bc: '#00E5FF', cat: true },
      b: { canh: 'left', tieuDe: 'phatsang', anh: 'right' }, ic: { s: '#00E5FF', w: 2 },
      decor(kind, w, h, seed) {
        const r = rng(seed);
        let o = `<defs><radialGradient id="ng" cx=".8" cy=".1" r=".9"><stop offset="0" stop-color="#1B2B5A"/><stop offset="1" stop-color="#0B1020"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#ng)"/>`;
        for (let x = 0; x < w; x += 40) o += `<path d="M${x} 0V${h}" stroke="#00E5FF" stroke-opacity=".06"/>`;
        for (let y = 0; y < h; y += 40) o += `<path d="M0 ${y}H${w}" stroke="#00E5FF" stroke-opacity=".06"/>`;
        // đường mạch điện
        for (let i = 0; i < 6; i++) {
          const y = R(40 + r() * (h - 80)), side = i % 2, x0 = side ? w : 0, dx = side ? -1 : 1, l = 60 + r() * 120;
          o += `<path d="M${x0} ${y}h${R(dx * l)}l${R(dx * 24)} ${R(-24)}h${R(dx * 50)}" fill="none" stroke="${this.c.a[i % 3]}" stroke-width="2" opacity=".55"/><circle cx="${R(x0 + dx * (l + 74))}" cy="${R(y - 24)}" r="4" fill="${this.c.a[i % 3]}" opacity=".8"/>`;
        }
        o += `<path d="M24 24h60M24 24v60M${w - 24} ${h - 24}h-60M${w - 24} ${h - 24}v-60" stroke="#00E5FF" stroke-width="3" fill="none"/>`;
        return o;
      },
    },
    {
      id: 'thiennhien', ten: 'Thiên nhiên lá xanh', mo: 'Lá cây, màu đất, bo mềm tự nhiên',
      f: { t: 'Lora', b: 'Nunito', url: ['Lora:wght@500;600;700', 'Nunito:wght@500;600;700;800'] },
      c: { bg: '#F3F8EE', tx: '#24361F', mu: '#5B6E52', ti: '#2F6B3A', a: ['#3A7D44', '#E9A23B', '#5DA9A6', '#C0603A', '#8BBF4D'], card: '#FFFFFF', cardTx: '#24361F', line: '#CFE3C2' },
      k: { rad: '28px 18px 32px 16px', bw: 2, bs: 'solid', sh: '0 8px 24px rgba(47,107,58,.12)', bc: '#CFE3C2' },
      b: { canh: 'left', tieuDe: 'la', anh: 'left' }, ic: { s: '#24361F', w: 0 },
      decor(kind, w, h, seed) {
        const r = rng(seed), a = this.c.a;
        let o = `<rect width="${w}" height="${h}" fill="${this.c.bg}"/>`;
        o += `<path d="M${w} 0V260C${w - 120} 230 ${w - 160} 120 ${w - 330} 0Z" fill="#DDEBD0"/><path d="M0 ${h}V${h - 200}C120 ${h - 190} 190 ${h - 90} 360 ${h}Z" fill="#E6EFD9"/>`;
        const n = kind === 'content' ? 3 : 6;
        for (let i = 0; i < n; i++) o += leaf(R(w - 60 - r() * 200), R(20 + r() * 90), R(.6 + r() * .5), R(100 + r() * 80), i % 2 ? a[0] : a[4], '#ffffff88');
        for (let i = 0; i < n - 1; i++) o += leaf(R(20 + r() * 180), R(h - 30 - r() * 80), R(.5 + r() * .5), R(-60 + r() * 50), i % 2 ? a[4] : a[0], '#ffffff88');
        if (kind !== 'content') o += `<circle cx="${w - 250}" cy="${h - 150}" r="9" fill="${a[1]}"/><circle cx="${w - 222}" cy="${h - 172}" r="6" fill="${a[3]}"/>`;
        return o;
      },
    },
    {
      id: 'codien', ten: 'Cổ điển sang trọng', mo: 'Kem, đỏ rượu, viền vàng đồng, chữ có chân',
      f: { t: 'Playfair Display', b: 'Lora', url: ['Playfair+Display:wght@600;700;800', 'Lora:wght@400;500;600;700'] },
      c: { bg: '#FBF7EF', tx: '#2B1E16', mu: '#6E5A4A', ti: '#7A1F2B', a: ['#7A1F2B', '#B8893B', '#2F4858', '#6B8F71', '#A0522D'], card: '#FFFDF8', cardTx: '#2B1E16', line: '#E4D3B4' },
      k: { rad: 2, bw: 1.5, bs: 'solid', sh: 'none', bc: '#B8893B', doi: true },
      b: { canh: 'center', tieuDe: 'hoavan', anh: 'right' }, ic: { s: '#2B1E16', w: 0 },
      decor(kind, w, h) {
        const g = '#B8893B';
        let o = `<rect width="${w}" height="${h}" fill="${this.c.bg}"/>`;
        o += `<rect x="22" y="22" width="${w - 44}" height="${h - 44}" fill="none" stroke="${g}" stroke-width="2"/><rect x="32" y="32" width="${w - 64}" height="${h - 64}" fill="none" stroke="${g}" stroke-width=".8"/>`;
        const goc = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M0 40C0 15 15 0 40 0M10 40C10 22 22 10 40 10" fill="none" stroke="${g}" stroke-width="2"/><circle cx="14" cy="14" r="4" fill="${g}"/></g>`;
        o += goc(32, 32, 1, 1) + goc(w - 32, 32, -1, 1) + goc(32, h - 32, 1, -1) + goc(w - 32, h - 32, -1, -1);
        if (kind !== 'content') o += `<path d="M${w / 2 - 180} ${h - 80}H${w / 2 - 20}M${w / 2 + 20} ${h - 80}H${w / 2 + 180}" stroke="${g}" stroke-width="1.5"/><path d="M${w / 2} ${h - 92}l12 12l-12 12l-12 -12Z" fill="${this.c.a[0]}"/>`;
        return o;
      },
    },
    {
      id: 'pastel', ten: 'Pastel dễ thương', mo: 'Hồng tím nhạt, mây, sao, tim, bo rất tròn',
      f: { t: 'Comfortaa', b: 'Quicksand', url: ['Comfortaa:wght@600;700', 'Quicksand:wght@500;600;700'] },
      c: { bg: '#FFF5FA', tx: '#4A3556', mu: '#7D6A88', ti: '#C2477A', a: ['#FF8FB1', '#A78BFA', '#7DD3FC', '#FBBF24', '#6EE7B7'], card: '#FFFFFF', cardTx: '#4A3556', line: '#F9D3E3' },
      k: { rad: 30, bw: 3, bs: 'solid', sh: '0 10px 0 rgba(255,143,177,.25)', bc: '#FFD1E1' },
      b: { canh: 'center', tieuDe: 'may', anh: 'right' }, ic: { s: '#4A3556', w: 0 },
      decor(kind, w, h, seed) {
        const r = rng(seed), a = this.c.a;
        let o = `<defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF5FA"/><stop offset="1" stop-color="#F3EEFF"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#pg)"/>`;
        o += cloud(-30, h - 120, 1.6, '#FFFFFF', .95) + cloud(w - 210, -30, 1.4, '#FFFFFF', .95);
        const n = kind === 'content' ? 7 : 16;
        for (let i = 0; i < n; i++) {
          const x = R(r() * w), y = R(r() * h);
          if (x > 160 && x < w - 160 && y > 130 && y < h - 100) continue;
          o += i % 3 === 0 ? heart(x, y, R(.6 + r() * .6), a[0]) : star(x, y, R(6 + r() * 9), a[(i % 4) + 1]);
        }
        return o;
      },
    },
    {
      id: 'hoathinh', ten: 'Hoạt hình nét đậm', mo: 'Màu tươi, viền đen dày, bóng đổ cứng', rough: .6,
      f: { t: 'Paytone One', b: 'Baloo 2', url: ['Paytone+One', 'Baloo+2:wght@500;600;700;800'] },
      c: { bg: '#FFF1BF', tx: '#141414', mu: '#3D3D3D', ti: '#141414', a: ['#FF5D5D', '#3DB2FF', '#2EC4B6', '#FF9F1C', '#9B5DE5'], card: '#FFFFFF', cardTx: '#141414', line: '#141414' },
      k: { rad: 16, bw: 3.5, bs: 'solid', sh: '7px 7px 0 #141414', bc: '#141414' },
      b: { canh: 'left', tieuDe: 'nhan', anh: 'right' }, ic: { s: '#141414', w: 4 },
      decor(kind, w, h, seed) {
        const r = rng(seed), a = this.c.a;
        let o = `<rect width="${w}" height="${h}" fill="${this.c.bg}"/>`;
        for (let x = 10; x < w; x += 30) for (let y = 10; y < h; y += 30) if ((x + y) % 60 === 20) o += `<circle cx="${x}" cy="${y}" r="2" fill="#141414" opacity=".08"/>`;
        o += `<circle cx="${w - 40}" cy="40" r="110" fill="${a[1]}" stroke="#141414" stroke-width="4"/><circle cx="40" cy="${h - 30}" r="90" fill="${a[0]}" stroke="#141414" stroke-width="4"/>`;
        if (kind !== 'content') { o += star(w - 210, h - 90, 34, a[3], 'stroke="#141414" stroke-width="4" stroke-linejoin="round"') + star(190, 70, 22, a[2], 'stroke="#141414" stroke-width="4" stroke-linejoin="round"'); }
        else o += star(w - 70, h - 60, 22, a[3], 'stroke="#141414" stroke-width="4" stroke-linejoin="round"');
        return o + (r() > 2 ? '' : '');
      },
    },
    {
      id: 'bienxanh', ten: 'Biển xanh mát', mo: 'Xanh biển, sóng lượn, cát vàng',
      f: { t: 'Montserrat', b: 'Nunito', url: ['Montserrat:wght@600;700;800', 'Nunito:wght@500;600;700;800'] },
      c: { bg: '#E9F8FF', tx: '#0B3954', mu: '#3E6A84', ti: '#0077B6', a: ['#0077B6', '#F4A261', '#2A9D8F', '#E76F51', '#00B4D8'], card: '#FFFFFF', cardTx: '#0B3954', line: '#BDE6F5' },
      k: { rad: 18, bw: 0, bs: 'solid', sh: '0 10px 26px rgba(0,119,182,.16)', bc: 'transparent' },
      b: { canh: 'left', tieuDe: 'bang', anh: 'right' }, ic: { s: '#0B3954', w: 0 },
      decor(kind, w, h) {
        let o = `<defs><linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D6F2FF"/><stop offset="1" stop-color="#F7FCFF"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#bg1)"/>`;
        o += `<circle cx="${w - 110}" cy="95" r="${kind === 'content' ? 38 : 58}" fill="#FFD166"/>`;
        o += wave(w, h, h - 58, 12, '#90E0EF', 0) + wave(w, h, h - 38, 10, '#00B4D8', 1) + wave(w, h, h - 18, 8, '#0077B6', 0);
        if (kind !== 'content') o += `<path d="M150 120l14 -8l14 8M190 96l10 -6l10 6" stroke="#0B3954" stroke-width="3" fill="none" stroke-linecap="round"/>`;
        return o;
      },
    },
    {
      id: 'honviet', ten: 'Hồn Việt', mo: 'Đỏ son, vàng kim, hoa văn trống đồng, mây cuộn',
      f: { t: 'Philosopher', b: 'Signika', url: ['Philosopher:wght@400;700', 'Signika:wght@400;500;600;700'] },
      c: { bg: '#FFF6E5', tx: '#3B1F12', mu: '#7A5040', ti: '#B71C1C', a: ['#B71C1C', '#E0A100', '#2E7D32', '#1565C0', '#8D4F2B'], card: '#FFFDF6', cardTx: '#3B1F12', line: '#F0D9A8' },
      k: { rad: 10, bw: 2, bs: 'solid', sh: '0 6px 0 rgba(183,28,28,.15)', bc: '#E0A100' },
      b: { canh: 'center', tieuDe: 'khung', anh: 'right' }, ic: { s: '#3B1F12', w: 0 },
      decor(kind, w, h) {
        const red = '#B71C1C', gold = '#E0A100';
        let o = `<rect width="${w}" height="${h}" fill="${this.c.bg}"/>`;
        // trống đồng góc phải trên
        const tr = (cx, cy, rr, op) => {
          let s = `<g opacity="${op}">`;
          for (let i = 0; i < 5; i++) s += `<circle cx="${cx}" cy="${cy}" r="${rr - i * rr / 5}" fill="none" stroke="${gold}" stroke-width="${i % 2 ? 2 : 4}"/>`;
          s += star(cx, cy, rr / 5, gold);
          for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8; s += `<path d="M${R(cx + Math.cos(an) * rr * .25)} ${R(cy + Math.sin(an) * rr * .25)}L${R(cx + Math.cos(an) * rr * .38)} ${R(cy + Math.sin(an) * rr * .38)}" stroke="${gold}" stroke-width="3"/>`; }
          return s + '</g>';
        };
        o += tr(w - 40, 40, 200, kind === 'content' ? .25 : .45) + tr(50, h - 30, 140, kind === 'content' ? .15 : .3);
        const may = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 20c0-12 14-16 20-8c2-12 22-12 22 0c8-6 18 0 14 8h-56Z M14 14c4 0 6 4 2 6M36 10c4 0 6 4 2 6" fill="none" stroke="${red}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
        o += may(80, 60, 1.4) + may(w - 300, h - 70, 1.2);
        o += `<rect x="0" y="0" width="${w}" height="10" fill="${red}"/><rect x="0" y="10" width="${w}" height="4" fill="${gold}"/><rect x="0" y="${h - 10}" width="${w}" height="10" fill="${red}"/><rect x="0" y="${h - 14}" width="${w}" height="4" fill="${gold}"/>`;
        return o;
      },
    },
    {
      id: 'tapchi', ten: 'Tạp chí', mo: 'Chữ lớn in hoa, đường kẻ đậm, bố cục lệch',
      f: { t: 'Oswald', b: 'Merriweather', url: ['Oswald:wght@500;600;700', 'Merriweather:wght@400;700'] },
      c: { bg: '#F5F1E8', tx: '#151515', mu: '#4B4B4B', ti: '#151515', a: ['#E63946', '#1D3557', '#F1B300', '#457B9D', '#2A9D8F'], card: '#FFFFFF', cardTx: '#151515', line: '#151515' },
      k: { rad: 0, bw: 2, bs: 'solid', sh: 'none', bc: '#151515' },
      b: { canh: 'left', tieuDe: 'inhoa', anh: 'left' }, ic: { s: '#151515', w: 0 }, hoa: true,
      decor(kind, w, h) {
        let o = `<rect width="${w}" height="${h}" fill="${this.c.bg}"/>`;
        o += `<rect x="0" y="0" width="${w}" height="14" fill="#151515"/><rect x="0" y="14" width="${w}" height="5" fill="${this.c.a[0]}"/>`;
        if (kind === 'content') o += `<path d="M50 ${h - 40}H${w - 50}" stroke="#151515" stroke-width="2"/>`;
        else o += `<rect x="${w - 360}" y="19" width="360" height="${h - 19}" fill="${this.c.a[2]}"/><path d="M${w - 360} 19V${h}" stroke="#151515" stroke-width="4"/>`;
        return o;
      },
    },
    {
      id: 'vutru', ten: 'Vũ trụ kì diệu', mo: 'Đêm tím, sao lấp lánh, hành tinh',
      f: { t: 'Exo 2', b: 'Lexend', url: ['Exo+2:wght@600;700;800', 'Lexend:wght@400;500;600'] },
      c: { bg: '#140C33', tx: '#F1EDFF', mu: '#B9AEE0', ti: '#FFB703', a: ['#FFB703', '#8ECAE6', '#FB8500', '#C77DFF', '#80ED99'], card: 'rgba(255,255,255,.07)', cardTx: '#F1EDFF', line: 'rgba(199,125,255,.45)' },
      k: { rad: 20, bw: 1.5, bs: 'solid', sh: '0 0 0 1px rgba(255,255,255,.05), 0 12px 30px rgba(0,0,0,.35)', bc: 'rgba(199,125,255,.55)' },
      b: { canh: 'left', tieuDe: 'phatsang', anh: 'right' }, ic: { s: '#F1EDFF', w: 0 },
      decor(kind, w, h, seed) {
        const r = rng(seed);
        let o = `<defs><radialGradient id="vg" cx=".2" cy=".2" r="1"><stop offset="0" stop-color="#2B1B66"/><stop offset=".6" stop-color="#140C33"/><stop offset="1" stop-color="#0A0620"/></radialGradient><radialGradient id="pl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFB86B"/><stop offset="1" stop-color="#C2410C"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#vg)"/>`;
        for (let i = 0; i < 120; i++) o += `<circle cx="${R(r() * w)}" cy="${R(r() * h)}" r="${R(.6 + r() * 1.8)}" fill="#fff" opacity="${R(.3 + r() * .7)}"/>`;
        for (let i = 0; i < 5; i++) o += star(R(r() * w), R(r() * h), R(4 + r() * 5), '#FFE8A3');
        const pr = kind === 'content' ? 60 : 110;
        o += `<circle cx="${w - 60}" cy="${h - 40}" r="${pr}" fill="url(#pl)"/><ellipse cx="${w - 60}" cy="${h - 40}" rx="${pr * 1.6}" ry="${pr * .32}" fill="none" stroke="#FFD9A8" stroke-width="5" opacity=".7" transform="rotate(-18 ${w - 60} ${h - 40})"/>`;
        o += `<circle cx="90" cy="80" r="${kind === 'content' ? 18 : 30}" fill="#8ECAE6"/><circle cx="82" cy="74" r="6" fill="#ffffff55"/>`;
        return o;
      },
    },
    {
      id: 'kraft', ten: 'Thủ công giấy kraft', mo: 'Giấy nâu, băng dính màu, đường khâu', rough: 1.4,
      f: { t: 'Grandstander', b: 'Signika', url: ['Grandstander:wght@600;700;800', 'Signika:wght@400;500;600;700'] },
      c: { bg: '#D8B98E', tx: '#3A2A1A', mu: '#5E4630', ti: '#3A2A1A', a: ['#E4572E', '#29335C', '#669BBC', '#F3A712', '#4E8D5B'], card: '#FFFDF7', cardTx: '#3A2A1A', line: '#8A6A45' },
      k: { rad: 6, bw: 2, bs: 'dashed', sh: '3px 5px 0 rgba(58,42,26,.25)', bc: '#8A6A45', bang: true },
      b: { canh: 'left', tieuDe: 'giay', anh: 'right' }, ic: { s: '#3A2A1A', w: 2.5 },
      decor(kind, w, h, seed) {
        const r = rng(seed);
        let o = `<defs><filter id="kn"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .15  0 0 0 .22 0"/></filter></defs>`;
        o += `<rect width="${w}" height="${h}" fill="${this.c.bg}"/><rect width="${w}" height="${h}" filter="url(#kn)"/>`;
        o += `<rect x="26" y="26" width="${w - 52}" height="${h - 52}" rx="10" fill="none" stroke="#8A6A45" stroke-width="2.5" stroke-dasharray="12 9"/>`;
        const bang = (x, y, rot, c) => `<rect x="${x}" y="${y}" width="120" height="30" fill="${c}" opacity=".85" transform="rotate(${rot} ${x + 60} ${y + 15})"/>`;
        o += bang(-20, 30, -35, this.c.a[3]) + bang(w - 100, h - 60, -35, this.c.a[2]);
        if (kind !== 'content') o += bang(w - 110, 24, 32, this.c.a[0]) + bang(-10, h - 70, 30, this.c.a[4]);
        return o + (r() > 2 ? '' : '');
      },
    },
    {
      id: 'noi3d', ten: '3D rực rỡ', mo: 'Khối cầu, khối hộp bóng bẩy, màu chói, chữ nổi',
      f: { t: 'Paytone One', b: 'Nunito', url: ['Paytone+One', 'Nunito:wght@500;600;700;800'] },
      c: { bg: '#FFF4E6', tx: '#22164A', mu: '#5B4E86', ti: '#5B2BD6', a: ['#FF4D6D', '#3A86FF', '#FFB703', '#06D6A0', '#8338EC'], card: '#FFFFFF', cardTx: '#22164A', line: '#D9C9FF' },
      k: { rad: 24, bw: 2, bs: 'solid', sh: '0 9px 0 #CDB8FF, 0 18px 26px rgba(58,30,140,.22)', bc: '#EDE4FF' },
      b: { canh: 'left', tieuDe: 'noi', anh: 'right' }, ic: { s: '#22164A', w: 0 },
      decor(kind, w, h, seed) {
        const r = rng(seed), A = this.c.a;
        const sh = (hex, f) => { const n = parseInt(hex.slice(1), 16); const ch = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))))); return '#' + ch.map(v => v.toString(16).padStart(2, '0')).join(''); };
        let o = '<defs><linearGradient id="b3bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1D6"/><stop offset=".5" stop-color="#FFE3F0"/><stop offset="1" stop-color="#DCEBFF"/></linearGradient>';
        A.forEach((c, k) => { o += `<radialGradient id="b3s${k}" cx=".34" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="${sh(c, .35)}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${sh(c, -.35)}"/></radialGradient>`; });
        o += `<radialGradient id="b3sd" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3A1E8C" stop-opacity=".28"/><stop offset="1" stop-color="#3A1E8C" stop-opacity="0"/></radialGradient></defs>`;
        o += `<rect width="${w}" height="${h}" fill="url(#b3bg)"/>`;
        const ball = (x, y, rr, k) => `<ellipse cx="${x}" cy="${y + rr * 1.08}" rx="${R(rr * .9)}" ry="${R(rr * .2)}" fill="url(#b3sd)"/><circle cx="${x}" cy="${y}" r="${rr}" fill="url(#b3s${k})"/><ellipse cx="${R(x - rr * .32)}" cy="${R(y - rr * .4)}" rx="${R(rr * .22)}" ry="${R(rr * .12)}" fill="#fff" opacity=".75" transform="rotate(-30 ${R(x - rr * .32)} ${R(y - rr * .4)})"/>`;
        const cube = (x, y, s, k, rot) => { const c = A[k], d = s * .5; return `<g transform="rotate(${rot || 0} ${x} ${y})"><path d="M${x} ${y}l${s} ${-d}l${s} ${d}l${-s} ${d}Z" fill="${sh(c, .35)}"/><path d="M${x} ${y}l${s} ${d}v${s * 1.1}l${-s} ${-d}Z" fill="${c}"/><path d="M${x + s} ${y + d}l${s} ${-d}v${s * 1.1}l${-s} ${d}Z" fill="${sh(c, -.3)}"/><path d="M${x + s * .3} ${y - d * .05}l${s * .45} ${-d * .22}" stroke="#fff" stroke-width="${R(s * .08)}" stroke-linecap="round" opacity=".7"/></g>`; };
        const ring = (x, y, rr, k, rot) => `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y + 6}" rx="${rr}" ry="${R(rr * .42)}" fill="none" stroke="${sh(A[k], -.35)}" stroke-width="${R(rr * .28)}"/><ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${R(rr * .42)}" fill="none" stroke="${A[k]}" stroke-width="${R(rr * .26)}"/><ellipse cx="${x}" cy="${y - rr * .1}" rx="${R(rr * .9)}" ry="${R(rr * .34)}" fill="none" stroke="#fff" stroke-width="${R(rr * .05)}" opacity=".55" stroke-dasharray="${R(rr * .9)} ${R(rr * 4)}"/></g>`;
        if (kind === 'content') {
          o += ball(w - 34, 40, 62, seed % 5) + ball(w - 120, 18, 22, (seed + 2) % 5);
          o += cube(-26, h - 70, 46, (seed + 1) % 5, 0) + ball(80, h - 26, 16, (seed + 3) % 5);
          o += ring(w - 34, h - 150, 30, (seed + 4) % 5, -60);
        } else {
          o += ball(w - 150, 140, 110, 0) + ball(w - 330, 70, 40, 2) + ball(130, h - 90, 70, 1) + ball(60, 70, 34, 3);
          o += cube(w - 300, h - 190, 78, 4, 0) + cube(250, h - 130, 44, 2, 0) + ring(w - 110, h - 110, 70, 3, -20) + ring(w * .46, h - 50, 40, 0, 12);
          for (let i = 0; i < 10; i++) { const x = R(r() * w), y = R(r() * h); if (x > 220 && x < w - 220 && y > 160 && y < h - 140) continue; o += ball(x, y, R(6 + r() * 10), i % 5); }
        }
        return o;
      },
    },
    {
      id: 'cotich', ten: 'Cổ tích', mo: 'Lâu đài, trăng sao lấp lánh, đồi tím hồng, chữ uốn lượn',
      f: { t: 'Lobster', b: 'Quicksand', url: ['Lobster', 'Quicksand:wght@500;600;700'] },
      c: { bg: '#F3E8FF', tx: '#3D2466', mu: '#6E5A92', ti: '#8E3FD0', a: ['#8E5BD8', '#FF7EB6', '#F5B700', '#4BB7E8', '#48C49A'], card: 'rgba(255,255,255,.86)', cardTx: '#3D2466', line: '#E2C8F5' },
      k: { rad: 26, bw: 2.5, bs: 'solid', sh: '0 8px 24px rgba(142,91,216,.22)', bc: '#E7C6F2' },
      b: { canh: 'left', tieuDe: 'cotich', anh: 'right' }, ic: { s: '#3D2466', w: 0 },
      decor(kind, w, h, seed) {
        const r = rng(seed);
        const spark = (x, y, s, c) => `<path d="M${x} ${R(y - s)}Q${x} ${y} ${R(x + s * .32)} ${y}Q${x} ${y} ${x} ${R(y + s)}Q${x} ${y} ${R(x - s * .32)} ${y}Q${x} ${y} ${x} ${R(y - s)}Z" fill="${c}"/>`;
        let o = `<defs><linearGradient id="ctbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6D6FF"/><stop offset=".55" stop-color="#F7E6FF"/><stop offset="1" stop-color="#FFE0EF"/></linearGradient><radialGradient id="ctmo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6C9" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6C9" stop-opacity="0"/></radialGradient></defs>`;
        o += `<rect width="${w}" height="${h}" fill="url(#ctbg)"/>`;
        const big = kind !== 'content';
        // trăng
        const mx = w - (big ? 150 : 70), my = big ? 120 : 64, mr = big ? 54 : 30;
        o += `<circle cx="${mx}" cy="${my}" r="${mr * 2.2}" fill="url(#ctmo)"/><circle cx="${mx}" cy="${my}" r="${mr}" fill="#FFE27A"/><circle cx="${R(mx + mr * .45)}" cy="${R(my - mr * .25)}" r="${R(mr * .86)}" fill="#E9D9FF"/>`;
        // sao lấp lánh
        for (let i = 0; i < (big ? 22 : 12); i++) { const x = R(r() * w), y = R(r() * h * .8); if (x > 160 && x < w - 160 && y > 110 && y < h - 120) continue; o += spark(x, y, R(6 + r() * (big ? 14 : 9)), ['#FFFFFF', '#F5B700', '#FF7EB6', '#B794F4'][i % 4]); }
        // đồi
        const hh = big ? 130 : 46;
        o += `<path d="M0 ${h - hh * .7}C${w * .2} ${h - hh * 1.3} ${w * .4} ${h - hh * .2} ${w * .62} ${h - hh * .8}S${w * .9} ${h - hh * 1.1} ${w} ${h - hh * .6}V${h}H0Z" fill="#D9C2FA"/>`;
        o += `<path d="M0 ${h - hh * .3}C${w * .25} ${h - hh * .8} ${w * .5} ${h} ${w * .75} ${h - hh * .45}S${w} ${h - hh * .25} ${w} ${h - hh * .25}V${h}H0Z" fill="#F7C6E0"/>`;
        // lâu đài
        if (big) {
          const cx = w - 150, base = h - 40, c1 = '#B48CF0', c2 = '#9A6BE0', roof = '#FF7EB6';
          const tower = (x, tw, th) => `<rect x="${x}" y="${base - th}" width="${tw}" height="${th}" fill="${c1}"/><path d="M${x - 8} ${base - th}L${x + tw / 2} ${base - th - tw * 1.3}L${x + tw + 8} ${base - th}Z" fill="${roof}"/><path d="M${x + tw / 2} ${base - th - tw * 1.3}v-26" stroke="#6E4AB0" stroke-width="3"/><path d="M${x + tw / 2} ${base - th - tw * 1.3 - 26}l20 7l-20 7Z" fill="#F5B700"/><rect x="${x + tw / 2 - 7}" y="${base - th + 26}" width="14" height="22" rx="7" fill="#FFF3B0"/>`;
          o += `<g transform="translate(${cx} ${base}) scale(.7) translate(${-cx} ${-base})">`;
          o += `<rect x="${cx - 110}" y="${base - 120}" width="220" height="120" fill="${c2}"/>`;
          for (let k = 0; k < 7; k++) o += `<rect x="${cx - 110 + k * 33}" y="${base - 136}" width="20" height="18" fill="${c2}"/>`;
          o += tower(cx - 160, 64, 190) + tower(cx + 96, 64, 190) + tower(cx - 36, 72, 250);
          o += `<path d="M${cx - 30} ${base}v-56a30 30 0 0 1 60 0v56Z" fill="#6E4AB0"/>`;
          o += spark(cx - 200, base - 260, 16, '#fff') + spark(cx + 190, base - 230, 12, '#F5B700') + '</g>';
        } else {
          // lâu đài nhỏ ở góc
          const x0 = w - 120, b0 = h - 22;
          o += `<g opacity=".55"><rect x="${x0}" y="${b0 - 46}" width="64" height="46" fill="#B48CF0"/><rect x="${x0 - 12}" y="${b0 - 70}" width="22" height="70" fill="#B48CF0"/><rect x="${x0 + 54}" y="${b0 - 70}" width="22" height="70" fill="#B48CF0"/><path d="M${x0 - 16} ${b0 - 70}l15 -28l15 28Z M${x0 + 50} ${b0 - 70}l15 -28l15 28Z" fill="#FF7EB6"/></g>`;
        }
        return o;
      },
    },
    {
      id: 'dl2627', ten: 'Deep Learning with Love', mo: 'Mẫu 2026–2027: xanh hoàng gia, linh vật, khối 3D',
      f: { t: 'Montserrat', b: 'Be Vietnam Pro', url: ['Montserrat:wght@700;800;900', 'Be+Vietnam+Pro:wght@400;500;600;700'] },
      c: { bg: '#1A4FE0', tx: '#FFFFFF', mu: '#CFE0FF', ti: '#FFFFFF', a: ['#FF7A1A', '#8BE03C', '#38C6FF', '#FFC83D', '#FF5FA2'], card: '#FFFFFF', cardTx: '#0B1E5B', line: 'rgba(255,255,255,.45)' },
      k: { rad: 18, bw: 2, bs: 'solid', sh: '0 10px 24px rgba(5,15,70,.35)', bc: '#FFFFFF' },
      b: { canh: 'left', tieuDe: 'dl', anh: 'right' }, ic: { s: '#0B1E5B', w: 0 },
      anhDir: GOC_TS + 'assets/dl2627/',
      mascot(kind, s, i) {
        if (s.type === 'cover') return '41';
        if (s.type === 'end') return '45';
        if (s.type === 'section') return ['43', '50', '42', '48', '51', '46', '49'][(i || 0) % 7];
        return null;
      },
      extra(kind, s, i) {
        const d = this.anhDir;
        let o = `<img class="dl-logo" data-x="img" src="${d}13.png" alt="">`;
        if (kind === 'content') o += `<img class="dl-kv" data-x="img" src="${d}${['35', '36', '37', '33', '34'][i % 5]}.png" alt="">`;
        return o;
      },
      decor(kind, w, h, seed) {
        const r = rng(seed);
        let o = `<defs><linearGradient id="dlbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2D6BFF"/><stop offset=".55" stop-color="#1A4FE0"/><stop offset="1" stop-color="#0E2FA8"/></linearGradient><radialGradient id="dlgl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7FD3FF" stop-opacity=".45"/><stop offset="1" stop-color="#7FD3FF" stop-opacity="0"/></radialGradient></defs>`;
        o += `<rect width="${w}" height="${h}" fill="url(#dlbg)"/>`;
        // lưới kĩ thuật số
        let g = '';
        for (let x = 40; x < w; x += 40) g += `M${x} 0V${h}`;
        for (let y = 40; y < h; y += 40) g += `M0 ${y}H${w}`;
        o += `<path d="${g}" stroke="#FFFFFF" stroke-width="1" opacity=".07"/>`;
        o += `<circle cx="${kind === 'content' ? 120 : 260}" cy="${kind === 'content' ? 60 : 180}" r="${kind === 'content' ? 260 : 420}" fill="url(#dlgl)"/>`;
        // chấm halftone
        const dots = (x0, y0, cols, rows, sz, dir) => { let s = ''; for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const k = 1 - (dir ? (a + b) / (cols + rows) : (cols - a + b) / (cols + rows)); const rr = R(sz * k); if (rr > .6) s += `<circle cx="${x0 + a * sz * 2.4}" cy="${y0 + b * sz * 2.4}" r="${rr}"/>`; } return `<g fill="#BFE3FF" opacity=".55">${s}</g>`; };
        // dải chân trang
        o += `<rect x="0" y="${h - 50}" width="${w}" height="50" fill="#0A1B57"/><rect x="0" y="${h - 54}" width="${w * .5}" height="4" fill="#FF7A1A"/><rect x="${w * .5}" y="${h - 54}" width="${w * .25}" height="4" fill="#8BE03C"/><rect x="${w * .75}" y="${h - 54}" width="${w * .25}" height="4" fill="#38C6FF"/>`;
        if (kind === 'content') {
          o += `<g opacity=".55">${dots(w - 260, h - 128, 10, 4, 5, 1)}</g>`;
        } else {
          o += dots(w - 470, 40, 16, 10, 7, 0) + dots(30, h - 150, 12, 5, 6, 1);
          // khối hình học kiểu KV
          const tile = (x, y, s, bg, f1, f2, k) => `<g transform="translate(${x} ${y})"><rect x="6" y="10" width="${s}" height="${s}" rx="${s * .18}" fill="#06133F" opacity=".35"/><rect width="${s}" height="${s}" rx="${s * .18}" fill="${bg}"/>${k === 0 ? `<path d="M${s * .12} ${s * .5}A${s * .38} ${s * .38} 0 0 1 ${s * .88} ${s * .5}Z" fill="${f1}"/><path d="M${s * .12} ${s * .5}H${s * .5}V${s * .88}A${s * .38} ${s * .38} 0 0 1 ${s * .12} ${s * .5}Z" fill="${f2}"/>` : `<path d="M${s * .12} ${s * .12}H${s * .5}V${s * .5}A${s * .38} ${s * .38} 0 0 1 ${s * .12} ${s * .12}Z" fill="${f1}"/><path d="M${s * .5} ${s * .5}H${s * .88}A${s * .38} ${s * .38} 0 0 1 ${s * .5} ${s * .88}Z" fill="${f2}"/>`}</g>`;
          if (kind === 'section') o += tile(w - 150, 40, 90, '#FFD27A', '#FFA200', '#FF7A1A', 0) + tile(60, h - 190, 76, '#C6EA8A', '#5FBF2A', '#2E9A1F', 0) + tile(w - 250, h - 170, 64, '#4FB6FF', '#1450E6', '#0B2FA0', 1);
          else o += tile(70, 60, 70, '#FFD27A', '#FFA200', '#FF7A1A', 0) + tile(w - 140, h - 200, 84, '#4FB6FF', '#1450E6', '#0B2FA0', 1);
        }
        return o + (r() > 2 ? '' : '');
      },
    },
    {
      id: 'cotien', ten: 'Cô tiên', mo: 'Cô tiên nhỏ nét mảnh, ánh sáng lấp lánh, lá và hoa bay',
      f: { t: 'Dancing Script', b: 'Quicksand', url: ['Dancing+Script:wght@600;700', 'Quicksand:wght@500;600;700'] },
      c: { bg: '#FBEFFF', tx: '#3B2A5C', mu: '#6D5A8E', ti: '#C2368C', a: ['#E25BB0', '#7B6CF6', '#2EC4B6', '#F7A928', '#FF7F6E'], card: 'rgba(255,255,255,.82)', cardTx: '#3B2A5C', line: '#F1C6E7' },
      k: { rad: 20, bw: 1.5, bs: 'solid', sh: '0 6px 22px rgba(194,54,140,.16)', bc: '#F1C6E7' },
      b: { canh: 'left', tieuDe: 'tien', anh: 'right' }, ic: { s: '#3B2A5C', w: 0 },
      decor(kind, w, h, seed) {
        const r = rng(seed), big = kind !== 'content';
        let o = `<defs><linearGradient id="tnbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE6F6"/><stop offset=".5" stop-color="#EDE9FF"/><stop offset="1" stop-color="#E2F7FF"/></linearGradient>`;
        o += ['#FF9ACB', '#9CF0E6', '#FFD86B', '#B9A8FF'].map((c, k) => `<radialGradient id="tng${k}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
        o += `<filter id="tnsa" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
        o += `<rect width="${w}" height="${h}" fill="url(#tnbg)"/>`;
        // quầng sáng mộng mơ
        o += `<circle cx="${w - 120}" cy="90" r="${big ? 300 : 200}" fill="url(#tng0)"/><circle cx="80" cy="${h - 60}" r="${big ? 280 : 180}" fill="url(#tng1)"/><circle cx="${w * .45}" cy="-40" r="220" fill="url(#tng2)"/>${big ? `<circle cx="${w * .3}" cy="${h + 40}" r="260" fill="url(#tng3)"/>` : ''}`;
        const spark = (x, y, s, c) => `<g filter="url(#tnsa)"><path d="M${x} ${R(y - s)}Q${x} ${y} ${R(x + s * .28)} ${y}Q${x} ${y} ${x} ${R(y + s)}Q${x} ${y} ${R(x - s * .28)} ${y}Q${x} ${y} ${x} ${R(y - s)}Z" fill="${c}"/><circle cx="${x}" cy="${y}" r="${R(s * .16)}" fill="#fff"/></g>`;
        const leaf = (x, y, s, rot, c) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" fill="none" stroke="${c}" stroke-width="${R(1.4 / s)}" stroke-linecap="round"><path d="M0 0C8-12 26-12 34 0C26 12 8 12 0 0Z" fill="${c}" fill-opacity=".18"/><path d="M-6 0H30M12 0l7-6M12 0l7 6M22 0l5-4M22 0l5 4"/></g>`;
        const flower = (x, y, s, c) => { let p = ''; for (let k = 0; k < 5; k++) p += `<ellipse cx="0" cy="-7" rx="4.2" ry="7" transform="rotate(${k * 72})" fill="${c}" fill-opacity=".55" stroke="${c}" stroke-width=".9"/>`; return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${R(r() * 70)})">${p}<circle r="3" fill="#FFD86B" stroke="#F7A928" stroke-width=".8"/></g>`; };
        // cô tiên nét mảnh
        const fairy = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" stroke="#6E4FA0" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-2-8C-30-46-58-30-46-8C-40 2-18-2-2-8Z" fill="#BDEBFF" fill-opacity=".55" stroke="#7CCBEB"/><path d="M-2-6C-26 0-40 22-26 28C-16 32-6 14-2-6Z" fill="#FFD1EC" fill-opacity=".55" stroke="#F49AC8"/>
          <path d="M-8-14C-22-30-36-30-40-20M-10-4C-20 8-26 16-24 22" fill="none" stroke="#9CC9E0" stroke-width=".8"/>
          <path d="M4-8C28-50 58-36 48-10C42 2 20-2 4-8Z" fill="#BDEBFF" fill-opacity=".45" stroke="#7CCBEB"/>
          <path d="M0 -6L-12 30Q4 36 18 30Z" fill="#FF9ACB" fill-opacity=".85"/><path d="M-6 14Q4 18 14 14M-9 22Q4 27 16 22" fill="none" stroke="#fff" stroke-width=".9"/>
          <path d="M-4 31L-8 46M10 31L14 44" fill="none"/>
          <circle cx="2" cy="-18" r="9" fill="#FFE6D8"/><path d="M-7-20C-8-32 10-34 11-20C8-26 0-27-7-20Z" fill="#F7A928" stroke="#D9861A"/><circle cx="-2" cy="-31" r="4" fill="#F7A928" stroke="#D9861A"/>
          <circle cx="-1" cy="-17" r=".9" fill="#3B2A5C" stroke="none"/><circle cx="6" cy="-17" r=".9" fill="#3B2A5C" stroke="none"/><path d="M0-13q2.5 2 5 0" fill="none" stroke-width="1"/>
          <path d="M6 2L22-10" fill="none"/><path d="M22-10L34-26" stroke="#D9A21A" stroke-width="1.6"/>
          ${star(34, -28, 6, '#FFD86B', 'stroke="#F7A928" stroke-width="1"')}
          <path d="M-4 2L-16 10" fill="none"/></g>`;
        const trail = (x1, y1, x2, y2, cy) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${cy} ${x2} ${y2}" fill="none" stroke="#F7C948" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round" opacity=".9" filter="url(#tnsa)"/>`;
        // lá và hoa bay quanh mép
        const n = big ? 40 : 22, cols = ['#2EC4B6', '#7B6CF6', '#E25BB0', '#F7A928'];
        for (let i = 0; i < n; i++) {
          const x = R(r() * w), y = R(r() * h);
          if (x > 150 && x < w - 150 && y > 110 && y < h - 90) continue;
          const t = r();
          if (t < .4) o += leaf(x, y, R(.7 + r() * .6), R(r() * 360), cols[i % 2 ? 0 : 1]);
          else if (t < .7) o += flower(x, y, R(.7 + r() * .6), ['#FF9ACB', '#B9A8FF', '#FFB38A', '#7FDCD0'][i % 4]);
          else o += spark(x, y, R(8 + r() * 12), ['#FFFFFF', '#FFD86B', '#FFB3DE'][i % 3]);
        }
        // bụi sáng lấp lánh
        for (let i = 0; i < (big ? 46 : 22); i++) { const x = R(r() * w), y = R(r() * h); if (x > 170 && x < w - 170 && y > 120 && y < h - 100) continue; o += `<circle cx="${x}" cy="${y}" r="${R(1 + r() * 2.2)}" fill="#fff" filter="url(#tnsa)" opacity="${R(.6 + r() * .4)}"/>`; }
        if (kind === 'cover') o += trail(w - 520, 70, 120, 120, -20) + fairy(w - 560, 120, 1.6, true) + spark(w - 640, 60, 14, '#FFD86B') + spark(170, 80, 11, '#fff');
        else if (kind === 'section') o += trail(80, h - 150, w * .45, h - 40, h + 20) + fairy(70, h - 130, 1.25, false);
        else o += trail(40, h - 24, 260, h - 18, h + 8) + fairy(38, h - 52, .55, false);
        return o;
      },
    },
    {
      id: 'congso', ten: 'Công sở xanh navy', mo: 'Chuyên nghiệp, gọn gàng, dải navy, nhấn xanh ngọc', pro: true, nhanXet: 'Nhận xét chính',
      f: { t: 'Montserrat', b: 'Open Sans', url: ['Montserrat:wght@600;700;800', 'Open+Sans:wght@400;600;700'] },
      c: { bg: '#FFFFFF', tx: '#1E2A3A', mu: '#5B6B7F', ti: '#14324F', a: ['#14508C', '#1FA2A6', '#F2A541', '#6C7A89', '#C8553D'], card: '#F5F7FA', cardTx: '#1E2A3A', line: '#D5DCE4' },
      icMau: ['#14508C', '#1FA2A6', '#8FB3D9', '#14508C', '#1FA2A6'],
      k: { rad: 6, bw: 1, bs: 'solid', sh: '0 2px 6px rgba(20,50,80,.08)', bc: '#D5DCE4' },
      b: { canh: 'left', tieuDe: 'pro', anh: 'right' }, ic: { s: '#14324F', w: 0 },
      decor(kind, w, h) {
        let o = `<rect width="${w}" height="${h}" fill="#FFFFFF"/><rect width="16" height="${h}" fill="#14324F"/><rect x="16" width="6" height="${h}" fill="#1FA2A6"/>`;
        if (kind === 'content') {
          o += `<path d="M78 ${h - 44}H${w - 78}" stroke="#D5DCE4" stroke-width="1.5"/>`;
          for (let i = 0; i < 4; i++) o += `<path d="M${w - 150 + i * 26} 0L${w - 60 + i * 26} 90" stroke="#E3E8EE" stroke-width="2"/>`;
        } else {
          o += `<path d="M${w * .64} 0H${w}V${h}H${w * .56}Z" fill="#14324F"/><path d="M${w * .62} 0L${w * .54} ${h}" stroke="#1FA2A6" stroke-width="8"/>`;
          for (let i = 0; i < 9; i++) o += `<path d="M${w * .7 + i * 50} 0L${w * .62 + i * 50} ${h}" stroke="#FFFFFF" stroke-opacity=".06" stroke-width="2"/>`;
          o += `<rect x="78" y="${h - 60}" width="120" height="6" fill="#F2A541"/>`;
        }
        return o;
      },
    },
    {
      id: 'baocao', ten: 'Báo cáo khoa học', mo: 'Kiểu bài báo khoa học: chữ có chân, đường kẻ mảnh, biểu đồ chuẩn', pro: true, nhanXet: 'Nhận xét',
      f: { t: 'Noto Serif', b: 'Source Sans 3', url: ['Noto+Serif:wght@600;700', 'Source+Sans+3:wght@400;600;700'] },
      c: { bg: '#FCFCFA', tx: '#222222', mu: '#555555', ti: '#7A1F1F', a: ['#4E79A7', '#F28E2B', '#E15759', '#76B7B2', '#59A14F'], card: '#FFFFFF', cardTx: '#222222', line: '#CFCFCF' },
      icMau: ['#4E79A7', '#76B7B2', '#A0CBE8', '#4E79A7', '#E15759'],
      k: { rad: 2, bw: 1, bs: 'solid', sh: 'none', bc: '#BFBFBF' },
      b: { canh: 'left', tieuDe: 'baocao', anh: 'right' }, ic: { s: '#222222', w: 0 },
      decor(kind, w, h) {
        let o = `<rect width="${w}" height="${h}" fill="#FCFCFA"/>`;
        o += `<path d="M60 30H${w - 60}" stroke="#222" stroke-width="2"/><path d="M60 36H${w - 60}" stroke="#222" stroke-width=".8"/><path d="M60 ${h - 36}H${w - 60}" stroke="#222" stroke-width=".8"/>`;
        if (kind !== 'content') {
          o += `<rect x="60" y="70" width="8" height="${h - 140}" fill="#7A1F1F"/>`;
          let d = ''; for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) d += `<circle cx="${w - 380 + i * 28}" cy="${80 + j * 28}" r="${(1 + (i + j) % 3 * .6).toFixed(1)}"/>`;
          o += `<g fill="#4E79A7" opacity=".35">${d}</g>`;
          o += `<path d="M${w - 400} ${h - 110}C${w - 320} ${h - 160} ${w - 260} ${h - 70} ${w - 180} ${h - 140}S${w - 90} ${h - 120} ${w - 60} ${h - 170}" fill="none" stroke="#E15759" stroke-width="2.5" opacity=".6"/>`;
        }
        return o;
      },
    },
    {
      id: 'dieuhanh', ten: 'Điều hành nền tối', mo: 'Nền than chì, nhấn xanh lơ, kiểu bảng điều khiển số liệu', pro: true, nhanXet: 'Nhận xét chính',
      f: { t: 'IBM Plex Sans', b: 'IBM Plex Sans', url: ['IBM+Plex+Sans:wght@400;500;600;700'] },
      c: { bg: '#141A22', tx: '#E8EDF2', mu: '#9AA7B4', ti: '#FFFFFF', a: ['#00B4D8', '#F4B942', '#7BD389', '#FF6B6B', '#A78BFA'], card: '#1E2630', cardTx: '#E8EDF2', line: '#2E3A47' },
      icMau: ['#00B4D8', '#F4B942', '#5FD3EC', '#00B4D8', '#F4B942'],
      k: { rad: 8, bw: 1, bs: 'solid', sh: '0 8px 20px rgba(0,0,0,.35)', bc: '#2E3A47' },
      b: { canh: 'left', tieuDe: 'pro', anh: 'right' }, ic: { s: '#E8EDF2', w: 0 },
      decor(kind, w, h) {
        let o = `<defs><linearGradient id="dhg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#18202A"/><stop offset="1" stop-color="#0F141B"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#dhg)"/>`;
        let g = ''; for (let x = 0; x < w; x += 64) g += `M${x} 0V${h}`; for (let y = 0; y < h; y += 64) g += `M0 ${y}H${w}`;
        o += `<path d="${g}" stroke="#FFFFFF" stroke-opacity=".035" stroke-width="1"/>`;
        o += `<rect x="0" y="0" width="${w}" height="4" fill="#00B4D8"/>`;
        if (kind === 'content') o += `<path d="M78 ${h - 44}H${w - 78}" stroke="#2E3A47" stroke-width="1.5"/>`;
        else {
          [260, 200, 140].forEach((r, i) => { o += `<circle cx="${w - 230}" cy="${h / 2}" r="${r}" fill="none" stroke="${['#00B4D8', '#F4B942', '#7BD389'][i]}" stroke-opacity="${.25 + i * .15}" stroke-width="${2 + i}" stroke-dasharray="${i === 1 ? '6 10' : 'none'}"/>`; });
          o += `<path d="M${w - 230 - 260} ${h / 2}A260 260 0 0 1 ${w - 230} ${h / 2 - 260}" fill="none" stroke="#00B4D8" stroke-width="8" stroke-linecap="round"/>`;
        }
        return o;
      },
    },
    {
      id: 'benvung', ten: 'Xanh bền vững', mo: 'Xanh lá đậm, đường cong mềm, kiểu báo cáo môi trường', pro: true, nhanXet: 'Nhận xét chính',
      f: { t: 'Barlow', b: 'Work Sans', url: ['Barlow:wght@600;700', 'Work+Sans:wght@400;500;600'] },
      c: { bg: '#F7F9F4', tx: '#1F2D24', mu: '#56665B', ti: '#0B6E4F', a: ['#0B6E4F', '#8DB600', '#E0A100', '#2C7DA0', '#B5651D'], card: '#FFFFFF', cardTx: '#1F2D24', line: '#D6E2D3' },
      icMau: ['#0B6E4F', '#8DB600', '#BFD99A', '#0B6E4F', '#2C7DA0'],
      k: { rad: 12, bw: 1, bs: 'solid', sh: '0 4px 12px rgba(11,110,79,.08)', bc: '#D6E2D3' },
      b: { canh: 'left', tieuDe: 'pro', anh: 'right' }, ic: { s: '#1F2D24', w: 0 },
      decor(kind, w, h) {
        let o = `<rect width="${w}" height="${h}" fill="#F7F9F4"/>`;
        if (kind === 'content') {
          o += `<path d="M${w - 150} ${h}C${w - 110} ${h - 60} ${w - 50} ${h - 80} ${w} ${h - 90}V${h}Z" fill="#0B6E4F"/><path d="M${w - 260} ${h}C${w - 200} ${h - 40} ${w - 120} ${h - 50} ${w - 60} ${h - 30}" fill="none" stroke="#8DB600" stroke-width="4"/>`;
          o += `<path d="M78 ${h - 44}H${w - 300}" stroke="#D6E2D3" stroke-width="1.5"/>`;
        } else {
          o += `<path d="M${w * .58} ${h}C${w * .62} ${h * .55} ${w * .78} ${h * .2} ${w} ${h * .12}V${h}Z" fill="#0B6E4F"/>`;
          o += `<path d="M${w * .5} ${h}C${w * .56} ${h * .6} ${w * .7} ${h * .3} ${w} ${h * .25}" fill="none" stroke="#8DB600" stroke-width="10"/>`;
          o += `<path d="M${w * .66} ${h}C${w * .72} ${h * .7} ${w * .85} ${h * .5} ${w} ${h * .48}V${h}Z" fill="#0A5C42"/>`;
        }
        return o;
      },
    },
    {
      id: 'tuvan', ten: 'Tư vấn chiến lược', mo: 'Tối giản kiểu công ty tư vấn: tiêu đề kết luận, nhiều khoảng trắng', pro: true, nhanXet: 'Điều rút ra',
      f: { t: 'Inter', b: 'Inter', url: ['Inter:wght@400;500;600;700;800'] },
      c: { bg: '#FFFFFF', tx: '#051C2C', mu: '#4A5A68', ti: '#051C2C', a: ['#2251FF', '#00A9F4', '#051C2C', '#8C9BA8', '#E5546C'], card: '#F2F5F8', cardTx: '#051C2C', line: '#DCE3EA' },
      icMau: ['#2251FF', '#051C2C', '#9DB4FF', '#2251FF', '#00A9F4'],
      k: { rad: 0, bw: 1, bs: 'solid', sh: 'none', bc: '#DCE3EA' },
      b: { canh: 'left', tieuDe: 'tuvan', anh: 'right' }, ic: { s: '#051C2C', w: 0 },
      decor(kind, w, h) {
        let o = `<rect width="${w}" height="${h}" fill="#FFFFFF"/>`;
        if (kind === 'content') o += `<path d="M78 ${h - 44}H${w - 78}" stroke="#051C2C" stroke-width="1"/>`;
        else {
          o += `<rect x="${w * .6}" y="0" width="${w * .4}" height="${h}" fill="#051C2C"/>`;
          for (let i = 0; i < 14; i++) o += `<path d="M${w * .6 + i * 40} ${h}L${w * .6 + i * 40 + 260} 0" stroke="#2251FF" stroke-opacity="${(.08 + (i % 4) * .05).toFixed(2)}" stroke-width="2"/>`;
          o += `<rect x="78" y="${h - 70}" width="64" height="4" fill="#2251FF"/>`;
        }
        return o;
      },
    },
  ];


  // ĐỔI MÀU CÙNG THEME: xoay sắc màu (giữ phông, nét vẽ, bố cục). Nền vẽ dùng bộ lọc cùng ma trận nên màu khớp nhau.
  function hueMat(deg) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928,
      .213 - c * .213 + s * .143, .715 + c * .285 + s * .140, .072 - c * .072 - s * .283,
      .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072];
  }
  function xoayMau(str, deg) {
    if (!deg || typeof str !== 'string') return str;
    const m = hueMat(deg), cl = v => Math.max(0, Math.min(255, Math.round(v)));
    const rot = (r, g, b) => [cl(m[0] * r + m[1] * g + m[2] * b), cl(m[3] * r + m[4] * g + m[5] * b), cl(m[6] * r + m[7] * g + m[8] * b)];
    return str.replace(/#([0-9a-f]{6})\b/gi, (_, h) => { const n = parseInt(h, 16); return '#' + rot(n >> 16, n >> 8 & 255, n & 255).map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(); })
      .replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g, (_, r, g, b) => (_.startsWith('rgba') ? 'rgba(' : 'rgb(') + rot(+r, +g, +b).join(','));
  }
  const MAU = [0, 40, 100, 160, 210, 290];
  const daDoi = {};
  function doiMau(t, deg) {
    deg = +deg || 0; if (!deg) return t;
    const key = t.id + '@' + deg; if (daDoi[key]) return daDoi[key];
    const n = Object.create(t);
    n.c = {}; Object.keys(t.c).forEach(k => n.c[k] = Array.isArray(t.c[k]) ? t.c[k].map(x => xoayMau(x, deg)) : xoayMau(t.c[k], deg));
    n.k = {}; Object.keys(t.k).forEach(k => n.k[k] = xoayMau(t.k[k], deg));
    n.ic = Object.assign({}, t.ic, { s: xoayMau(t.ic.s, deg) });
    n.decor = function (kind, w, h, seed) {
      const m = hueMat(deg).map(v => v.toFixed(4));
      const row = i => m.slice(i * 3, i * 3 + 3).join(' ') + ' 0 0';
      return `<defs><filter id="hr${deg}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${row(0)} ${row(1)} ${row(2)} 0 0 0 1 0"/></filter></defs><g filter="url(#hr${deg})">${t.decor(kind, w, h, seed)}</g>`;
    };
    return (daDoi[key] = n);
  }

  // CSS biến cho từng theme
  function cssVars(t) {
    const c = t.c, k = t.k;
    const v = {
      '--bg': c.bg, '--tx': c.tx, '--mu': c.mu, '--ti': c.ti, '--card': c.card, '--cardtx': c.cardTx, '--line': c.line,
      '--ft': `'${t.f.t}'`, '--fb': `'${t.f.b}'`,
      '--rad': typeof k.rad === 'number' ? k.rad + 'px' : k.rad, '--bw': k.bw + 'px', '--bs': k.bs, '--sh': k.sh, '--bc': k.bc,
    };
    c.a.forEach((x, i) => v['--a' + (i + 1)] = x);
    return Object.entries(v).map(([a, b]) => a + ':' + b).join(';');
  }
  function fontUrl(list) {
    const fam = new Set();
    list.forEach(t => t.f.url.forEach(u => fam.add(u)));
    return 'https://fonts.googleapis.com/css2?' + [...fam].map(x => 'family=' + x).join('&') + '&subset=vietnamese&display=swap';
  }
  window.TS_THEMES = { MAU, doiMau, xoayMau, list: THEMES, byId: id => THEMES.find(t => t.id === id) || THEMES[0], cssVars, fontUrl, rng, star };
})();
