// Ô chữ: trả lời các hàng ngang, các chữ ở cột tô màu ghép lại thành từ khoá hàng dọc
import { $, $$, esc, am, DongHo, chuHoa, tachDong, lamTron } from '../chung.js';
/** Xếp ô chữ: hàng i phải chứa chữ thứ i của từ khoá; căn để các chữ đó thẳng một cột */
export function xepOChu(nd) {
  const K = chuHoa(nd.khoa), loi = [];
  if (!K) return { loi: ['Chưa có từ khoá.'] };
  if (nd.hang.length !== K.length) loi.push(`Từ khoá ${K} có ${K.length} chữ cái nên cần đúng ${K.length} hàng ngang (đang có ${nd.hang.length}).`);
  const hang = nd.hang.slice(0, K.length).map((h, i) => {
    const d = chuHoa(h.dap), p = d.indexOf(K[i]);
    if (!d) loi.push(`Hàng ${i + 1}: chưa có đáp án.`);
    else if (p < 0) loi.push(`Hàng ${i + 1} “${h.dap}”: không có chữ ${K[i]} (chữ thứ ${i + 1} của từ khoá).`);
    return { ...h, chu: d, p: Math.max(0, p) };
  });
  const lech = Math.max(0, ...hang.map(h => h.p));
  const rong = Math.max(1, ...hang.map(h => lech - h.p + h.chu.length));
  return { K, hang, lech, rong, loi };
}
export default {
  id: 'ochu', ten: 'Ô chữ bí mật', icon: '🧩', mau: '#FFB86B', mauNhat: '#FFEBE4', nhan: 'Từ khoá',
  mota: 'Giải các hàng ngang, các chữ tô màu ghép lại thành từ khoá hàng dọc.',
  cach: 'Bấm vào số của một <b>hàng ngang</b> để xem câu hỏi rồi gõ đáp án (không cần dấu). Mỗi hàng được trả lời <b>2 lần</b>. Các chữ ở <b>cột tô màu</b> ghép lại thành <b>từ khoá</b>. Đoán được từ khoá sớm thì được thêm điểm!',
  coBo: true,
  tomTat: nd => 'Từ khoá ' + chuHoa(nd.khoa) + ' • ' + (nd.hang || []).length + ' hàng ngang',
  soan: {
    huongDan: 'Dòng đầu: <b>TỪ KHOÁ: …</b>. Các dòng sau, mỗi dòng một hàng ngang: <b>Câu hỏi | Đáp án</b>. Số hàng bằng số chữ cái của từ khoá; đáp án hàng thứ mấy phải chứa chữ cái thứ đó của từ khoá. Máy tự xếp ô và báo nếu chưa khớp.',
    mau: 'TỪ KHOÁ: WEB\nMạng không dây phổ biến ở nhà, ở trường | Wifi\nThư điện tử còn gọi là gì? | Email\nThiết bị dùng để gõ chữ vào máy tính | Bàn phím',
    doc(t) {
      const dong = tachDong(t); let khoa = '';
      const hang = [];
      dong.forEach(d => { const m = d[0].match(/^t[ừu]\s*kho[áa]\s*[:：]\s*(.+)$/i); if (m && !khoa) khoa = m[1]; else if (d.length >= 2) hang.push({ hoi: d[0], dap: d[1] }); else hang.push({ hoi: d[0], dap: '' }); });
      if (!khoa) return { nd: null, loi: ['Dòng đầu cần ghi: TỪ KHOÁ: …'] };
      const nd = { khoa, hang }, x = xepOChu(nd);
      hang.forEach((h, i) => { if (!h.dap) x.loi.push(`Hàng ${i + 1}: thiếu đáp án (dùng dấu |).`); });
      return { nd, loi: [...new Set(x.loi)] };
    },
    viet: nd => 'TỪ KHOÁ: ' + nd.khoa + '\n' + nd.hang.map(h => h.hoi + ' | ' + h.dap).join('\n')
  },
  choi(san, ctx) {
    const X = xepOChu(ctx.nd), giay = { de: 420, vua: 330, kho: 240 }[ctx.md], N = X.hang.length;
    const tt = X.hang.map(() => ({ xong: false, dung: false, lan: 0 }));
    let khoaXong = false, khoaDung = false, khoaLan = 0, dang = -1, dh, xong_ = false;
    san.innerHTML = `<div class="oc-khung"><div class="oc-luoi" id="luoi" style="--r:${X.rong}">${X.hang.map((h, i) => `<div class="oc-hang" data-i="${i}">
        <button class="oc-so" data-i="${i}">${i + 1}</button>${Array.from({ length: X.rong }, (_, c) => { const k = c - (X.lech - h.p); return k >= 0 && k < h.chu.length ? `<div class="oc-o${k === h.p ? ' khoa' : ''}" data-k="${k}"></div>` : '<div></div>'; }).join('')}</div>`).join('')}</div>
      <div class="oc-ben"><div class="oc-hoi clay" id="hoi"><div class="phu-de">👈 Bấm vào số của một hàng để xem câu hỏi</div></div>
        <div class="oc-khoa clay"><b>🔑 Từ khoá (${X.K.length} chữ cái)</b><div class="oc-ok" id="okhoa">${X.K.split('').map(() => '<span></span>').join('')}</div>
        <form class="hang" id="fk" style="flex-wrap:nowrap"><input class="o-nhap" id="tk" autocomplete="off" placeholder="Đoán từ khoá…"><button class="nut tim">Đoán</button></form><div class="ghi" id="kk"></div></div></div></div>`;
    ctx.tt.innerHTML = '<span class="dem" id="dh"></span><span class="diem-tam" id="dt">0/' + N + '</span>';
    const hangEl = i => $(`.oc-hang[data-i="${i}"]`, san);
    const moHang = (i, ok) => { const h = X.hang[i]; $$('.oc-o', hangEl(i)).forEach(o => { o.textContent = h.chu[o.dataset.k]; o.classList.add(ok ? 'dung' : 'sai'); });
      if (!khoaDung) $('#okhoa', san).children[i].textContent = h.chu[h.p]; };
    const soDung = () => tt.filter(x => x.dung).length;
    const ket = () => { if (xong_) return; xong_ = true; dh.dung();
      X.hang.forEach((h, i) => { if (!tt[i].xong) moHang(i, false); });
      let d = soDung(); if (khoaDung) d += tt.filter(x => !x.xong).length;   // đoán được từ khoá sớm: các hàng chưa mở vẫn được tính
      const diem = lamTron(10 * (d + (khoaDung ? 3 : 0)) / (N + 3));
      setTimeout(() => ctx.xong({ diem, chitiet: `Đúng ${soDung()}/${N} hàng ngang • Từ khoá: ${khoaDung ? 'đúng' : 'chưa đúng'} (${X.K})`, sai: X.hang.filter((h, i) => !tt[i].dung).map(h => h.dap || h.chu) }), 1800); };
    dh = new DongHo($('#dh'), giay, ket);
    const kiemHet = () => { if (khoaXong || tt.every(x => x.xong) && khoaLan >= 2) ket(); else if (tt.every(x => x.xong) && !khoaXong) $('#kk', san).textContent = 'Đã mở hết hàng ngang, đoán từ khoá thôi!'; };
    const chonHang = i => {
      if (xong_ || tt[i].xong) return; dang = i; am('bam');
      $$('.oc-hang', san).forEach(e => e.classList.toggle('dang', +e.dataset.i === i));
      const h = X.hang[i];
      $('#hoi', san).innerHTML = `<div class="phu-de">Hàng ${i + 1} • ${h.chu.length} chữ cái • còn ${2 - tt[i].lan} lần trả lời</div><div class="oc-cau">${esc(h.hoi)}</div>
        <form class="hang" id="fh" style="flex-wrap:nowrap"><input class="o-nhap" id="th" autocomplete="off" placeholder="Đáp án…"><button class="nut chinh">Trả lời</button></form><div class="ghi" id="kh"></div>`;
      $('#th', san).focus();
      $('#fh', san).onsubmit = e => { e.preventDefault(); const v = chuHoa($('#th', san).value); if (!v) return;
        tt[i].lan++;
        if (v === h.chu) { tt[i].xong = tt[i].dung = true; am('dung'); moHang(i, true); }
        else if (tt[i].lan >= 2) { tt[i].xong = true; am('sai'); moHang(i, false); }
        else { am('sai'); $('#kh', san).textContent = '❌ Chưa đúng, còn 1 lần nữa.'; $('#th', san).select(); return; }
        $('#dt').textContent = soDung() + '/' + N;
        hangEl(i).classList.remove('dang');
        $('#hoi', san).innerHTML = `<div class="phu-de">${tt[i].dung ? '✅ Chính xác!' : '❌ Đáp án là ' + esc(h.dap)} • Bấm số hàng khác để chơi tiếp</div>`;
        kiemHet(); };
    };
    $$('.oc-so', san).forEach(b => b.onclick = () => chonHang(+b.dataset.i));
    $('#fk', san).onsubmit = e => { e.preventDefault(); const v = chuHoa($('#tk', san).value); if (!v || khoaXong) return;
      khoaLan++;
      if (v === X.K) { khoaXong = khoaDung = true; am('dung'); [...$('#okhoa', san).children].forEach((s, k) => { s.textContent = X.K[k]; s.classList.add('dung'); }); $('#kk', san).textContent = '🎉 Đúng rồi!'; ket(); }
      else { am('sai'); if (khoaLan >= 2) { khoaXong = true; $('#kk', san).textContent = '❌ Hết lượt đoán từ khoá.'; $('#fk', san).remove(); kiemHet(); } else $('#kk', san).textContent = '❌ Chưa đúng, còn 1 lần đoán.'; } };
    return () => { xong_ = true; dh && dh.dung(); };
  }
};
