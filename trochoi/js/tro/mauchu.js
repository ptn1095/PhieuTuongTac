// Màu hay chữ? – chữ "ĐỎ" tô màu xanh: bấm vào MÀU của chữ (luyện tập trung)
import { $, $$, esc, tron, chon, am, diem10, DongHo, cho } from '../chung.js';
const MAU = [['ĐỎ', '#E53935'], ['VÀNG', '#F2B705'], ['XANH', '#1E88E5'], ['TÍM', '#8E24AA'], ['CAM', '#FB8C00'], ['HỒNG', '#EC407A']];
export default {
  id: 'mauchu', ten: 'Màu hay chữ?', icon: '🎨', mau: '#FFD166', mauNhat: '#FFF6DC', nhan: 'Tập trung',
  mota: 'Chữ “ĐỎ” lại tô màu xanh. Bấm thật nhanh vào màu của chữ!',
  cach: 'Mỗi lượt hiện một chữ chỉ màu, nhưng chữ lại được <b>tô bằng màu khác</b>. Em bấm vào ô <b>màu của chữ</b> (không phải nghĩa của chữ).<br>Mức <b>Khó</b>: có lượt đổi luật, đề ghi “Chọn NGHĨA của chữ”. Đọc kĩ đề nhé! 20 lượt.',
  coBo: false,
  choi(san, ctx) {
    const so = { de: 4, vua: 5, kho: 6 }[ctx.md], giay = { de: 6, vua: 4, kho: 3 }[ctx.md], N = 20;
    const mau = MAU.slice(0, so);
    let luot = 0, dung = 0, dh = null, hetTro = false;
    san.innerHTML = `<div class="phu-de" id="luat"></div><div class="de" id="chu" style="font-size:clamp(60px,12vw,150px);letter-spacing:4px;margin:10px 0"></div>
      <div class="lua-chon" style="max-width:900px;grid-template-columns:repeat(${Math.min(so, 3)},1fr)">${mau.map(([t, m]) => `<button class="lc" data-t="${t}" style="display:flex;align-items:center;gap:12px;justify-content:center"><span style="width:42px;height:42px;border-radius:50%;background:${m};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.2)"></span>${t}</button>`).join('')}</div>`;
    ctx.tt.innerHTML = '<span class="dem" id="dh"></span><span class="diem-tam" id="dt">0/' + N + '</span>';
    let dap = '';
    const tiep = () => {
      if (hetTro) return;
      if (luot >= N) { hetTro = true; dh && dh.dung(); return ctx.xong({ diem: diem10(dung, N), chitiet: `Đúng ${dung}/${N} lượt` }); }
      luot++;
      const [nghia] = chon(mau), khac = mau.filter(m => m[0] !== nghia), [tenMau, ma] = chon(khac);
      const theoNghia = ctx.md === 'kho' && Math.random() < .3;
      dap = theoNghia ? nghia : tenMau;
      $('#luat', san).innerHTML = theoNghia ? '⚠️ Lượt này: chọn <b style="color:#C0392B">NGHĨA của chữ</b>' : `Lượt ${luot}/${N}: chọn <b>MÀU của chữ</b>`;
      const c = $('#chu', san); c.textContent = nghia; c.style.color = ma;
      $$('.lc', san).forEach(b => { b.disabled = false; b.className = 'lc'; });
      dh && dh.dung(); dh = new DongHo($('#dh'), giay, () => traLoi(null));
    };
    const traLoi = async b => {
      dh && dh.dung(); $$('.lc', san).forEach(x => x.disabled = true);
      const ok = b && b.dataset.t === dap;
      if (ok) { dung++; am('dung'); b.classList.add('dung'); } else { am('sai'); b && b.classList.add('sai'); $$('.lc', san).find(x => x.dataset.t === dap).classList.add('dung'); }
      $('#dt').textContent = dung + '/' + N;
      await cho(ok ? 450 : 900); tiep();
    };
    $$('.lc', san).forEach(b => b.onclick = () => traLoi(b));
    tiep();
    return () => { hetTro = true; dh && dh.dung(); };
  }
};
