// Lật thẻ tìm cặp – lật hai thẻ, ghép đúng cặp
import { $, $$, esc, tron, am, DongHo, cho, hinhHTML, tachDong, lamTron } from '../chung.js';
// Mỗi cặp ghép đúng một màu (hai thẻ cùng cặp cùng màu)
const MAU_CAP = [['#FFD1E3', '#F27BA8'], ['#C9F2D0', '#4FB860'], ['#CDEBFF', '#3FA6D6'], ['#FFF0B8', '#D9A12E'], ['#E3D4FF', '#8E5EE6'], ['#FFD9C7', '#E57A57'], ['#C8F4F5', '#2FAEB4'], ['#F6D0FF', '#B65BD0'], ['#E2F7B5', '#8BB82E'], ['#FFE1E1', '#E57373']];
export default {
  id: 'latthe', ten: 'Lật thẻ tìm cặp', icon: '🃏', mau: '#70D6FF', mauNhat: '#E3F6FF', nhan: 'Trí nhớ',
  mota: 'Lật hai thẻ một lần, tìm các cặp đi với nhau: thiết bị và tên gọi, phím tắt và công dụng…',
  cach: 'Các thẻ úp xuống. Mỗi lần em lật <b>2 thẻ</b>: nếu hai thẻ là một cặp (ví dụ 🖱️ và “Chuột”) thì thẻ được giữ lại, không thì úp xuống. Tìm hết các cặp với <b>ít lượt lật nhất</b>.',
  coBo: true,
  soCap: [4, 6, 8, 10, 12],   // cô chọn số cặp thẻ hiện ra (bỏ trống = theo mức độ)
  tomTat: nd => (nd.cap || []).length + ' cặp',
  soan: {
    huongDan: 'Mỗi dòng một cặp, hai vế cách nhau bằng dấu | (hoặc dán 2 cột từ Excel). Vế có thể là emoji hoặc chữ ngắn. Cần ít nhất 4 cặp.',
    mau: '🖱️ | Chuột\n⌨️ | Bàn phím\nCtrl + C | Sao chép\nCtrl + V | Dán\n1 Byte | 8 bit',
    doc(t) { const loi = [], cap = []; tachDong(t).forEach((d, i) => { if (d.length < 2 || !d[1]) loi.push('Dòng ' + (i + 1) + ': thiếu vế thứ hai (dùng dấu |).'); else cap.push({ a: d[0], b: d[1] }); });
      if (cap.length < 4) loi.push('Cần ít nhất 4 cặp.'); return { nd: { cap }, loi }; },
    viet: nd => (nd.cap || []).map(c => c.a + ' | ' + c.b).join('\n')
  },
  choi(san, ctx) {
    const mac = { de: 6, vua: 8, kho: 10 }[ctx.md], n = Math.min(ctx.nd.cap.length, +ctx.soCap || mac);
    const giay = Math.max(90, { de: 150, vua: 180, kho: 200 }[ctx.md] + 15 * (n - mac));   // nhiều cặp hơn thì thêm giờ
    const cap = tron(ctx.nd.cap).slice(0, n);
    const the = tron(cap.flatMap((c, i) => [{ i, t: c.a }, { i, t: c.b }]));
    let mo = [], tim = 0, luot = 0, khoa = false, xong_ = false, dh;
    const cot = the.length <= 16 ? 4 : the.length <= 20 ? 5 : 6;
    san.innerHTML = `<div class="lt-luoi" style="grid-template-columns:repeat(${cot},1fr)">${the.map((x, k) => `<button class="lt" data-k="${k}"><div class="lt-trong"><div class="lt-sau">?</div><div class="lt-truoc ${x.t.length > 10 ? 'dai' : ''}">${hinhHTML(x.t, 'lt-h')}</div></div></button>`).join('')}</div>`;
    ctx.tt.innerHTML = '<span class="dem" id="dh"></span><span class="diem-tam" id="dt">Lượt: 0</span>';
    const ket = () => { xong_ = true; dh.dung();
      const thua = luot - n, d = tim === n ? Math.max(4, lamTron(10 - Math.max(0, thua - Math.ceil(n / 2)) * .5)) : lamTron(8 * tim / n);
      ctx.xong({ diem: d, chitiet: `Tìm ${tim}/${n} cặp trong ${luot} lượt lật` }); };
    dh = new DongHo($('#dh'), giay, ket);
    $$('.lt', san).forEach(b => b.onclick = async () => {
      if (khoa || xong_ || b.classList.contains('mo')) return;
      b.classList.add('mo'); am('lat'); mo.push(b);
      if (mo.length < 2) return;
      luot++; $('#dt').textContent = 'Lượt: ' + luot;
      const [x, y] = mo.map(e => the[e.dataset.k]); mo = mo.slice();
      if (x.i === y.i) { const m = MAU_CAP[tim % MAU_CAP.length]; mo.forEach(e => { e.classList.add('xong'); e.style.setProperty('--mc', m[0]); e.style.setProperty('--md', m[1]); }); mo = []; tim++; am('dung'); if (tim === n) { await cho(500); ket(); } }
      else { khoa = true; await cho(950); mo.forEach(e => e.classList.remove('mo')); mo = []; khoa = false; }
    });
    return () => { xong_ = true; dh && dh.dung(); };
  }
};
