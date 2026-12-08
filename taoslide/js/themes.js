// HỘP THEME – mỗi phong cách khác nhau về màu, phông chữ (đều có bộ dấu tiếng Việt), nét vẽ, khung, cách bố trí.
// Mỗi theme: màu (c), phông (f), khung thẻ (k), bố cục (b), trang trí nền decor(kind,w,h,seed) trả về SVG.
(function () {
  'use strict';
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
  ];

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
  window.TS_THEMES = { list: THEMES, byId: id => THEMES.find(t => t.id === id) || THEMES[0], cssVars, fontUrl, rng, star };
})();
