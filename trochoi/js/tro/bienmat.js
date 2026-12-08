// Hình nào biến mất? – nhớ các hình, một hình biến mất, đoán xem là hình nào
import { $, $$, esc, tron, am, diem10, DongHo, cho, hinhHTML, tachDong } from '../chung.js';
export default {
  id: 'bienmat', ten: 'Hình nào biến mất?', icon: '🫥', mau: '#B388FF', mauNhat: '#F1E8FF', nhan: 'Trí nhớ',
  mota: 'Nhìn thật kĩ các hình trong vài giây. Một hình sẽ biến mất, đó là hình nào?',
  cach: 'Màn hình hiện một nhóm hình trong vài giây, em cố nhớ thật kĩ. Sau đó các hình bị che lại, rồi hiện ra <b>thiếu một hình</b>. Em chọn hình đã biến mất. 6 lượt.<br>Mức <b>Khó</b>: các hình còn lại còn bị đổi chỗ!',
  coBo: true,
  tomTat: nd => (nd.hinh || []).length + ' hình',
  soan: {
    huongDan: 'Mỗi dòng một hình: biểu tượng (emoji) hoặc một từ ngắn. Cần ít nhất 10 dòng.',
    mau: '🖥️\n💻\n🖱️\n⌨️\n🖨️\n🎧\n📷\n🎤\n💾\n🔌\n📱\n🤖',
    doc(t) { const h = tachDong(t).map(d => d[0]); const loi = []; if (h.length < 10) loi.push('Cần ít nhất 10 hình (đang có ' + h.length + ').'); if (h.some(x => x.length > 14)) loi.push('Mỗi hình chỉ nên là emoji hoặc một từ ngắn.'); return { nd: { hinh: h }, loi }; },
    viet: nd => (nd.hinh || []).join('\n')
  },
  choi(san, ctx) {
    const N = 6, soHinh = { de: 5, vua: 7, kho: 9 }[ctx.md], giay = { de: 7, vua: 6, kho: 5 }[ctx.md];
    const kho = [...new Set(ctx.nd.hinh)];
    let luot = 0, dung = 0, dh = null, xong_ = false;
    ctx.tt.innerHTML = '<span class="dem" id="dh"></span><span class="diem-tam" id="dt">0/' + N + '</span>';
    const o = (h, an) => `<div class="bm-o${an ? ' che' : ''}">${an ? '❓' : hinhHTML(h, 'bm-h')}</div>`;
    const luoi = ds => `<div class="bm-luoi" style="grid-template-columns:repeat(${Math.min(ds.length, soHinh <= 5 ? 5 : soHinh <= 8 ? 4 : 5)},1fr)">${ds}</div>`;
    const tiep = async () => {
      if (xong_) return;
      if (luot >= N) return ctx.xong({ diem: diem10(dung, N), chitiet: `Đúng ${dung}/${N} lượt` });
      luot++;
      const ds = tron(kho).slice(0, Math.min(soHinh, kho.length));
      const mat = ds[Math.floor(Math.random() * ds.length)];
      san.innerHTML = `<div class="phu-de">Lượt ${luot}/${N} • Nhớ thật kĩ các hình!</div>${luoi(ds.map(h => o(h)).join(''))}`;
      await new Promise(r => { dh && dh.dung(); dh = new DongHo($('#dh'), giay, r); });
      if (xong_) return;
      san.innerHTML = `<div class="phu-de">Lượt ${luot}/${N} • Hình nào biến mất?</div>${luoi(ds.map(h => o(h, 1)).join(''))}`;
      am('lat'); await cho(1100); if (xong_) return;
      const con = ctx.md === 'kho' ? tron(ds.filter(h => h !== mat)) : ds.map(h => h === mat ? null : h);
      const chonLC = tron([mat, ...tron(ds.filter(h => h !== mat)).slice(0, 3)]);
      san.innerHTML = `<div class="phu-de">Lượt ${luot}/${N} • Hình nào đã biến mất?</div>${luoi(con.map(h => h ? o(h) : '<div class="bm-o trong"></div>').join(''))}
        <div class="lua-chon" style="grid-template-columns:repeat(4,1fr);max-width:760px">${chonLC.map((h, i) => `<button class="lc bm-lc" data-i="${i}">${hinhHTML(h, 'bm-h')}</button>`).join('')}</div>`;
      dh.dung(); dh = new DongHo($('#dh'), 15, () => tra(null));
      const tra = async b => {
        dh.dung(); $$('.bm-lc', san).forEach(x => x.disabled = true);
        const ok = b && chonLC[b.dataset.i] === mat;
        if (ok) { dung++; am('dung'); } else am('sai');
        $$('.bm-lc', san).forEach(x => { if (chonLC[x.dataset.i] === mat) x.classList.add('dung'); else if (x === b) x.classList.add('sai'); });
        const tr = $('.bm-o.trong', san); if (tr) { tr.innerHTML = hinhHTML(mat, 'bm-h'); tr.classList.add('hien-lai'); }
        $('#dt').textContent = dung + '/' + N;
        await cho(1500); tiep();
      };
      $$('.bm-lc', san).forEach(b => b.onclick = () => tra(b));
    };
    tiep();
    return () => { xong_ = true; dh && dh.dung(); };
  }
};
