// Tìm từ khoá trong bảng chữ – kéo chuột / ngón tay để khoanh từ
import { $, $$, esc, tron, am, DongHo, chuHoa, tachDong, diem10, ngauNhien } from '../chung.js';
const HUONG = { de: [[0, 1], [1, 0]], vua: [[0, 1], [1, 0], [1, 1], [-1, 1]], kho: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]] };
export function taoBang(tuGoc, md) {
  const co = { de: 8, vua: 10, kho: 12 }[md], soTu = { de: 5, vua: 7, kho: 9 }[md];
  const ung = tron(tuGoc.map(t => ({ goc: t, chu: chuHoa(t) })).filter(x => x.chu.length >= 2 && x.chu.length <= co)).slice(0, soTu);
  ung.sort((a, b) => b.chu.length - a.chu.length);
  for (let thu = 0; thu < 40; thu++) {
    const g = Array.from({ length: co }, () => Array(co).fill('')), dat = [];
    let ok = true;
    for (const w of ung) {
      let xong = false;
      for (let k = 0; k < 200 && !xong; k++) {
        const [dr, dc] = HUONG[md][ngauNhien(0, HUONG[md].length - 1)], L = w.chu.length;
        const r0 = ngauNhien(0, co - 1), c0 = ngauNhien(0, co - 1), r1 = r0 + dr * (L - 1), c1 = c0 + dc * (L - 1);
        if (r1 < 0 || r1 >= co || c1 < 0 || c1 >= co) continue;
        let duoc = true;
        for (let i = 0; i < L; i++) { const v = g[r0 + dr * i][c0 + dc * i]; if (v && v !== w.chu[i]) { duoc = false; break; } }
        if (!duoc) continue;
        for (let i = 0; i < L; i++) g[r0 + dr * i][c0 + dc * i] = w.chu[i];
        dat.push({ ...w, o: Array.from({ length: L }, (_, i) => [r0 + dr * i, c0 + dc * i]) }); xong = true;
      }
      if (!xong) { ok = false; break; }
    }
    if (!ok) continue;
    const chuDem = 'AAABCDEGHIKLMNNOOPQRSTTUVXY';
    for (let r = 0; r < co; r++) for (let c = 0; c < co; c++) if (!g[r][c]) g[r][c] = chuDem[ngauNhien(0, chuDem.length - 1)];
    return { g, dat, co };
  }
  return null;
}
export default {
  id: 'timtu', ten: 'Tìm từ khoá', icon: '🔎', mau: '#FF7EB6', mauNhat: '#FFE4F0', nhan: 'Từ vựng',
  mota: 'Bảng ô vuông đầy chữ lộn xộn. Tìm và khoanh các từ khoá Tin học ẩn bên trong!',
  cach: 'Các từ khoá được giấu trong bảng chữ (viết <b>không dấu, liền nhau</b>, ví dụ “Bàn phím” là BANPHIM). Em <b>kéo chuột hoặc ngón tay</b> từ chữ đầu đến chữ cuối của từ để khoanh lại.<br>Dễ: từ nằm ngang, dọc • Vừa: thêm đường chéo • Khó: có cả từ viết ngược!',
  coBo: true,
  tomTat: nd => (nd.tu || []).length + ' từ khoá',
  soan: {
    huongDan: 'Mỗi dòng một từ khoá (gõ có dấu bình thường, máy tự bỏ dấu và dấu cách). Mỗi từ dài 2–12 chữ cái. Nên có 8–12 từ.',
    mau: 'Chuột\nBàn phím\nMàn hình\nMáy in\nLoa\nWebcam\nTai nghe\nMicro',
    doc(t) { const tu = tachDong(t).map(d => d[0]), loi = []; tu.forEach((w, i) => { const c = chuHoa(w); if (c.length < 2 || c.length > 12) loi.push('Dòng ' + (i + 1) + ' “' + w + '”: cần dài 2–12 chữ cái (đang có ' + c.length + ').'); });
      if (tu.length < 5) loi.push('Cần ít nhất 5 từ.'); return { nd: { tu }, loi }; },
    viet: nd => (nd.tu || []).join('\n')
  },
  choi(san, ctx) {
    let B = taoBang(ctx.nd.tu, ctx.md);
    if (!B) B = taoBang(ctx.nd.tu, 'de');
    if (!B) { san.innerHTML = '<div class="de">Bộ từ này chưa xếp được vào bảng 😢</div>'; return () => {}; }
    const giay = { de: 180, vua: 240, kho: 300 }[ctx.md], N = B.dat.length;
    let tim = new Set(), dh, xong_ = false, dau = null, cuoi = null;
    const MAU = ['#FFB3D1', '#A5F0B0', '#A3E4FF', '#FFE08F', '#D6BFFF', '#FFC7B0', '#B4F1F3', '#F7C6FF', '#C9F2A8'];
    san.innerHTML = `<div class="tt-khung"><div class="tt-bang" id="bang" style="grid-template-columns:repeat(${B.co},1fr)">${B.g.flatMap((h, r) => h.map((c, k) => `<div class="tt-o" data-r="${r}" data-c="${k}">${c}</div>`)).join('')}</div>
      <div class="tt-ds" id="ds">${B.dat.map((w, i) => `<div class="tt-tu" data-i="${i}">${esc(w.goc)}</div>`).join('')}</div></div>`;
    ctx.tt.innerHTML = '<span class="dem" id="dh"></span><span class="diem-tam" id="dt">0/' + N + '</span>';
    const ket = () => { if (xong_) return; xong_ = true; dh.dung(); B.dat.forEach((w, i) => { if (!tim.has(i)) w.o.forEach(([r, c]) => o(r, c).classList.add('lo')); });
      setTimeout(() => ctx.xong({ diem: diem10(tim.size, N), chitiet: `Tìm được ${tim.size}/${N} từ`, sai: B.dat.filter((w, i) => !tim.has(i)).map(w => w.goc) }), tim.size === N ? 600 : 2200); };
    dh = new DongHo($('#dh'), giay, ket);
    const bang = $('#bang', san), o = (r, c) => bang.children[r * B.co + c];
    const duong = () => { if (!dau || !cuoi) return [];
      const dr = cuoi[0] - dau[0], dc = cuoi[1] - dau[1];
      if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return [];
      const L = Math.max(Math.abs(dr), Math.abs(dc)) + 1, sr = Math.sign(dr), sc = Math.sign(dc);
      return Array.from({ length: L }, (_, i) => [dau[0] + sr * i, dau[1] + sc * i]); };
    const veChon = () => { $$('.tt-o.chon', bang).forEach(e => e.classList.remove('chon')); duong().forEach(([r, c]) => o(r, c).classList.add('chon')); };
    const oTai = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.classList.contains('tt-o') && bang.contains(el) ? [+el.dataset.r, +el.dataset.c] : null; };
    bang.addEventListener('pointerdown', e => { if (xong_) return; const p = oTai(e); if (!p) return; e.preventDefault(); dau = cuoi = p; veChon(); am('bam'); bang.setPointerCapture(e.pointerId); });
    bang.addEventListener('pointermove', e => { if (!dau) return; const p = oTai(e); if (p && (p[0] !== cuoi[0] || p[1] !== cuoi[1])) { cuoi = p; veChon(); } });
    const tha = () => {
      if (!dau) return;
      const d = duong(), khoa = d.map(x => x.join(',')).join(';');
      dau = cuoi = null; $$('.tt-o.chon', bang).forEach(e => e.classList.remove('chon'));
      if (d.length < 2) return;
      // Khoanh ở đâu cũng được: chỉ cần các chữ đọc (xuôi hoặc ngược) đúng một từ khoá chưa tìm
      const chu = d.map(([r, c]) => B.g[r][c]).join(''), nguoc = chu.split('').reverse().join('');
      let i = B.dat.findIndex((w, k) => !tim.has(k) && (w.o.map(x => x.join(',')).join(';') === khoa || w.o.slice().reverse().map(x => x.join(',')).join(';') === khoa));
      if (i < 0) i = B.dat.findIndex((w, k) => !tim.has(k) && (w.chu === chu || w.chu === nguoc));
      if (i < 0) { am('sai'); return; }
      tim.add(i); am('dung');
      d.forEach(([r, c]) => { const e = o(r, c); e.classList.add('tim'); e.style.background = MAU[i % MAU.length]; });
      $(`.tt-tu[data-i="${i}"]`, san).classList.add('xong');
      $('#dt').textContent = tim.size + '/' + N;
      if (tim.size === N) ket();
    };
    bang.addEventListener('pointerup', tha); bang.addEventListener('pointercancel', tha);
    return () => { xong_ = true; dh && dh.dung(); };
  }
};
