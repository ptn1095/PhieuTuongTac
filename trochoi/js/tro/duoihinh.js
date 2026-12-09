// Đuổi hình bắt chữ – nhìn hình đoán từ
import { $, $$, esc, tron, am, DongHo, chuHoa, boDau, hinhHTML, nenAnh, lamTron, the } from '../chung.js';
function giaoDien(vung, nd) {
  let cau = nd && nd.cau ? JSON.parse(JSON.stringify(nd.cau)) : [{ hinh: [], dap: '', goiy: '' }];
  const ve = () => {
    vung.innerHTML = `<div class="dh-soan">${cau.map((c, i) => `<div class="dh-cau" data-i="${i}"><b class="sx-so">${i + 1}</b>
      <div class="dh-anh">${c.hinh.map((h, k) => `<div class="dh-1">${hinhHTML(h, 'dh-nho')}<button type="button" class="dh-x" data-k="${k}" title="Bỏ hình">✕</button></div>`).join('')}
        ${c.hinh.length < 3 ? `<label class="nut nho" title="Tải ảnh từ máy">🖼️ Ảnh<input type="file" accept="image/*" hidden data-file></label><button type="button" class="nut nho mo" data-emo>😀 Emoji</button>` : ''}</div>
      <input class="o-nhap" data-f="dap" placeholder="Đáp án (VD: Chuột máy tính)" value="${esc(c.dap)}">
      <input class="o-nhap" data-f="goiy" placeholder="Gợi ý (không bắt buộc)" value="${esc(c.goiy || '')}">
      <button type="button" class="nut nho mo" data-xoa title="Xoá câu">🗑️</button></div>`).join('')}</div>
      <button type="button" class="nut nho tim" id="them" style="margin-top:8px">➕ Thêm câu</button>`;
    $$('.dh-cau', vung).forEach(el => {
      const c = cau[el.dataset.i];
      $$('[data-f]', el).forEach(o => o.oninput = () => { c[o.dataset.f] = o.value; });
      $$('.dh-x', el).forEach(b => b.onclick = () => { c.hinh.splice(+b.dataset.k, 1); ve(); });
      const f = $('[data-file]', el); if (f) f.onchange = async () => { if (!f.files[0]) return; try { c.hinh.push(await nenAnh(f.files[0], 360)); } catch (e) { alert('Không đọc được ảnh này.'); } ve(); vung.dispatchEvent(new Event('input')); };
      const e = $('[data-emo]', el); if (e) e.onclick = () => { const t = prompt('Gõ hoặc dán 1 biểu tượng (emoji), VD: 🐭'); if (t && t.trim()) { c.hinh.push(t.trim().slice(0, 12)); ve(); vung.dispatchEvent(new Event('input')); } };
      $('[data-xoa]', el).onclick = () => { cau.splice(+el.dataset.i, 1); if (!cau.length) cau.push({ hinh: [], dap: '', goiy: '' }); ve(); vung.dispatchEvent(new Event('input')); };
    });
    $('#them', vung).onclick = () => { cau.push({ hinh: [], dap: '', goiy: '' }); ve(); };
  };
  ve();
  return () => {
    const loi = [], ds = cau.filter(c => c.hinh.length || c.dap.trim());
    ds.forEach((c, i) => { if (!c.hinh.length) loi.push('Câu ' + (i + 1) + ': chưa có hình.'); if (!chuHoa(c.dap)) loi.push('Câu ' + (i + 1) + ': chưa có đáp án.'); });
    if (ds.length < 2) loi.push('Cần ít nhất 2 câu.');
    const nang = JSON.stringify(ds).length; if (nang > 1500000) loi.push('Bộ hơi nặng, cô bớt ảnh đi nhé.');
    return { nd: { cau: ds.map(c => ({ hinh: c.hinh, dap: c.dap.trim(), goiy: (c.goiy || '').trim() })) }, loi };
  };
}
export default {
  id: 'duoihinh', ten: 'Đuổi hình bắt chữ', icon: '🖼️', mau: '#8CE99A', mauNhat: '#E8FCEB', nhan: 'Hình ảnh',
  mota: 'Nhìn các hình ghép lại, đoán ra từ Tin học được giấu bên trong!',
  cach: 'Mỗi câu có 1 đến 3 hình ghép lại thành một từ (ví dụ 🐭 + 💻 = <b>Chuột máy tính</b>). Các ô vuông cho biết từ có bao nhiêu chữ cái. Em gõ đáp án, <b>không cần dấu</b>.<br>Bấm <b>💡 Gợi ý</b> để xem lời gợi ý, bấm tiếp để mở từng chữ cái (mỗi lần mở bị bớt điểm câu đó).',
  coBo: true,
  tomTat: nd => (nd.cau || []).length + ' câu',
  soan: { huongDan: 'Mỗi câu: thêm 1–3 hình (tải ảnh từ máy hoặc dán emoji), gõ đáp án và gợi ý. Ảnh được thu nhỏ tự động.', giaoDien },
  choi(san, ctx) {
    const ds = tron(ctx.nd.cau).slice(0, { de: 6, vua: 8, kho: 10 }[ctx.md]), giay = { de: 60, vua: 45, kho: 30 }[ctx.md];
    let luot = 0, diem = 0, dungN = 0, dh, xong_ = false; const sai = [];
    ctx.tt.innerHTML = '<span class="dem" id="dh"></span><span class="diem-tam" id="dt"></span>';
    const tiep = () => {
      if (xong_) return;
      if (luot >= ds.length) { dh && dh.dung(); return ctx.xong({ diem: lamTron(10 * diem / ds.length), chitiet: `Đoán đúng ${dungN}/${ds.length} câu`, sai }); }
      const c = ds[luot++], tu = boDau(c.dap).toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().split(/\s+/);
      let mo = new Set(), goiY = 0;
      const tong = tu.join('').length;
      $('#dt').textContent = `Câu ${luot}/${ds.length}`;
      san.innerHTML = `<div class="dh-hinh">${c.hinh.map((h, k) => (k ? '<span class="dh-cong">+</span>' : '') + `<div class="dh-o">${hinhHTML(h, 'dh-to')}</div>`).join('')}</div>
        <div class="dh-chu" id="chu"></div><div class="phu-de" id="gy" style="min-height:1.4em"></div>
        <form class="o-tl" id="f"><input class="o-nhap" id="tl" autocomplete="off" placeholder="Đáp án là…"><button class="nut to chinh">Trả lời</button></form>
        <div class="hang" style="justify-content:center;margin-top:10px" id="nut"><button class="nut" id="goi">💡 Gợi ý</button><button class="nut mo" id="bo">Bỏ qua</button></div><div id="kq" class="phu-de"></div>`;
      const veChu = (hien) => { let k = 0; $('#chu', san).innerHTML = tu.map(t => `<div class="dh-tu">${t.split('').map(ch => { const i = k++; return `<span class="${hien || mo.has(i) ? 'mo' : ''}">${hien || mo.has(i) ? ch : ''}</span>`; }).join('')}</div>`).join(''); };
      veChu(false); $('#tl', san).focus();
      dh && dh.dung(); dh = new DongHo($('#dh'), giay, () => ket(false));
      const ket = ok => {
        dh.dung();
        if (ok) { dungN++; diem += Math.max(.25, 1 - mo.size * .25 - (goiY ? .1 : 0)); am('dung'); } else { am('sai'); sai.push(c.dap); }
        veChu(true); $('#f', san).remove(); $('#nut', san).remove();
        $('#kq', san).innerHTML = `${ok ? '✅ Chính xác!' : '😮 Đáp án là:'} <b style="font-size:1.3em">${esc(c.dap)}</b><br><button class="nut to chinh" id="tiep" style="margin-top:12px">Tiếp ▶</button>`;
        $('#tiep', san).onclick = tiep; $('#tiep', san).focus();
      };
      $('#f', san).onsubmit = e => { e.preventDefault(); const v = chuHoa($('#tl', san).value); if (!v) return; if (v === chuHoa(c.dap)) ket(true); else { am('sai'); $('#gy', san).textContent = '❌ Chưa đúng, thử lại nhé!'; $('#tl', san).select(); } };
      $('#goi', san).onclick = () => {
        if (!goiY && c.goiy) { goiY = 1; $('#gy', san).textContent = '💡 ' + c.goiy; return; }
        goiY = 1;
        const con = [...Array(tong).keys()].filter(i => !mo.has(i));
        if (con.length <= Math.ceil(tong / 2)) { $('#gy', san).textContent = 'Hết gợi ý rồi, em cố lên!'; return; }
        mo.add(con[Math.floor(Math.random() * con.length)]); veChu(false); am('lat');
      };
      $('#bo', san).onclick = () => ket(false);
    };
    tiep();
    return () => { xong_ = true; dh && dh.dung(); };
  }
};
