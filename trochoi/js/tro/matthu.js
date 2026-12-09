// Giải mật thư – đổi mã số / mã nhị phân thành chữ để tìm từ bí mật
import { $, $$, esc, tron, am, DongHo, cho, chuHoa, boDau, tachDong } from '../chung.js';
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const MA = {
  de: { ten: 'A = 1, B = 2, C = 3…', ma: c => String(ABC.indexOf(c) + 1) },
  vua: { ten: 'Đếm ngược: A = 26, B = 25… Z = 1', ma: c => String(26 - ABC.indexOf(c)) },
  kho: { ten: 'Mã nhị phân: A = 00001, B = 00010…', ma: c => (ABC.indexOf(c) + 1).toString(2).padStart(5, '0') }
};
export default {
  id: 'matthu', ten: 'Giải mật thư', icon: '🔐', mau: '#C9A0FF', mauNhat: '#F1E8FF', nhan: 'Mã hoá',
  mota: 'Từ bí mật bị đổi thành dãy số. Dùng bảng mã để giải ra chữ!',
  cach: 'Mỗi chữ cái của từ bí mật được đổi thành một <b>mã số</b>. Em tra <b>bảng mã</b> để đổi từng số ra chữ cái, rồi gõ từ tìm được (không cần dấu).<br>Dễ: A = 1, B = 2… • Vừa: đếm ngược A = 26… • Khó: <b>mã nhị phân</b> như máy tính!',
  coBo: true,
  tomTat: nd => (nd.tu || []).length + ' từ bí mật',
  soan: {
    huongDan: 'Mỗi dòng: <b>Từ bí mật | Gợi ý</b>. Từ nên ngắn (dưới 12 chữ cái). Máy tự bỏ dấu khi mã hoá.',
    mau: 'Chuột | Thiết bị điều khiển con trỏ\nMàn hình | Nơi hiện hình ảnh, chữ\nScratch | Phần mềm lập trình có chú mèo',
    doc(t) { const loi = [], tu = []; tachDong(t).forEach((d, i) => { const c = chuHoa(d[0]); if (!c) return loi.push('Dòng ' + (i + 1) + ': chưa có từ.'); if (c.length > 14) loi.push('Dòng ' + (i + 1) + ': từ hơi dài (' + c.length + ' chữ cái).'); tu.push({ tu: d[0], goiy: d[1] || '' }); });
      if (tu.length < 2) loi.push('Cần ít nhất 2 từ.'); return { nd: { tu }, loi }; },
    viet: nd => (nd.tu || []).map(x => x.tu + (x.goiy ? ' | ' + x.goiy : '')).join('\n')
  },
  choi(san, ctx) {
    const ds = tron(ctx.nd.tu).slice(0, { de: 4, vua: 5, kho: 6 }[ctx.md]), M = MA[ctx.md], giay = { de: 120, vua: 120, kho: 150 }[ctx.md];
    let luot = 0, diem = 0, dungN = 0, dh, xong_ = false; const sai = [];
    ctx.tt.innerHTML = '<span class="dem" id="dh"></span><span class="diem-tam" id="dt"></span>';
    const bang = `<div class="mt-bang">${ABC.map(c => `<div><b>${c}</b><span>${M.ma(c)}</span></div>`).join('')}</div>`;
    const tiep = () => {
      if (xong_) return;
      if (luot >= ds.length) { dh && dh.dung(); return ctx.xong({ diem: Math.round(10 * diem / ds.length * 10) / 10, chitiet: `Giải được ${dungN}/${ds.length} mật thư`, sai }); }
      const w = ds[luot++], tu = boDau(w.tu).toUpperCase().replace(/[^A-Z ]/g, '').trim().split(/\s+/);
      let goiY = false;
      $('#dt').textContent = `Mật thư ${luot}/${ds.length}`;
      san.innerHTML = `<div class="phu-de">🔐 Mật thư số ${luot} • Bảng mã: ${M.ten}</div>
        <div class="mt-thu">${tu.map(t => `<div class="mt-tu">${t.split('').map(c => `<span class="mt-o">${M.ma(c)}</span>`).join('')}</div>`).join('')}</div>
        <form class="o-tl" id="f"><input class="o-nhap" id="tl" autocomplete="off" placeholder="Từ bí mật là…"><button class="nut to chinh">Giải</button></form>
        <div class="hang" style="justify-content:center;margin-top:10px"><button class="nut" id="gy">💡 Gợi ý</button><button class="nut mo" id="bo">Bỏ qua</button></div>
        <div class="phu-de" id="kq" style="margin-top:8px;min-height:1.5em"></div>${bang}`;
      $('#tl', san).focus();
      dh && dh.dung(); dh = new DongHo($('#dh'), giay, () => ket(false));
      const ket = async ok => {
        dh.dung(); if (ok) { dungN++; diem += goiY ? .5 : 1; am('dung'); } else { am('sai'); sai.push(w.tu); }
        $('#f', san).remove(); $('#gy', san).parentElement.remove();
        $('#kq', san).innerHTML = (ok ? '✅ Giải đúng! ' : '🔓 Từ bí mật là: ') + `<b style="font-size:1.4em">${esc(w.tu)}</b> <button class="nut chinh" id="tiep">Tiếp ▶</button>`;
        $$('.mt-o', san).forEach((o, k) => { o.dataset.chu = tu.join('')[k]; o.classList.add('mo'); });
        $('#tiep', san).onclick = tiep; $('#tiep', san).focus();
      };
      $('#f', san).onsubmit = e => { e.preventDefault(); const v = chuHoa($('#tl', san).value); if (!v) return;
        if (v === chuHoa(w.tu)) ket(true); else { am('sai'); $('#kq', san).textContent = '❌ Chưa đúng, em tra lại bảng mã nhé!'; $('#tl', san).select(); } };
      $('#gy', san).onclick = () => { goiY = true; $('#kq', san).innerHTML = '💡 ' + esc(w.goiy || ('Chữ cái đầu là ' + tu[0][0])); };
      $('#bo', san).onclick = () => ket(false);
    };
    tiep();
    return () => { xong_ = true; dh && dh.dung(); };
  }
};
