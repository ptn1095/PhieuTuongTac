// Tính nhẩm tiếp sức – các phép tính chạy nối tiếp, nhớ và tính ra kết quả cuối
import { $, am, ngauNhien, chon, diem10, cho } from '../chung.js';
function taoChuoi(md) {
  const n = { de: 3, vua: 4, kho: 5 }[md], tran = { de: 20, vua: 50, kho: 100 }[md];
  let v = ngauNhien(2, md === 'de' ? 9 : 15);
  const bat = v, buoc = [];
  for (let i = 0; i < n; i++) {
    const ds = [];
    const lon = md === 'de' ? 9 : 15;
    if (v + 1 <= tran) ds.push(() => { const a = ngauNhien(1, Math.min(lon, tran - v)); v += a; return '+ ' + a; });
    if (v > 1) ds.push(() => { const a = ngauNhien(1, Math.min(lon, v - 1)); v -= a; return '− ' + a; });
    if (md !== 'de' && v * 2 <= tran) ds.push(() => { const a = md === 'kho' ? ngauNhien(2, Math.max(2, Math.min(5, Math.floor(tran / v)))) : 2; if (v * a > tran) { v *= 2; return '× 2'; } v *= a; return '× ' + a; });
    if (md === 'kho') { const uoc = [2, 3, 4, 5].filter(d => v % d === 0 && v / d >= 1); if (uoc.length) ds.push(() => { const a = chon(uoc); v /= a; return ': ' + a; }); }
    buoc.push(chon(ds)());
  }
  return { bat, buoc, kq: v };
}
export default {
  id: 'tinhnham', ten: 'Tính nhẩm tiếp sức', icon: '🧮', mau: '#8CE99A', mauNhat: '#E8FCEB', nhan: 'Tư duy',
  mota: 'Các phép tính chạy nối tiếp nhau. Nhớ và nhẩm ra kết quả cuối cùng!',
  cach: 'Màn hình hiện một số, sau đó lần lượt từng phép tính (+ 3, − 2, × 2…). Em nhẩm theo trong đầu, <b>không ghi ra giấy</b>. Hết chuỗi thì gõ kết quả cuối cùng. 5 lượt.',
  coBo: false,
  choi(san, ctx) {
    const N = 5, toc = { de: 2600, vua: 2000, kho: 1500 }[ctx.md];
    let luot = 0, dung = 0, dung_ = false;
    ctx.tt.innerHTML = '<span class="diem-tam" id="dt">0/' + N + '</span>';
    const tiep = async () => {
      if (dung_) return;
      if (luot >= N) return ctx.xong({ diem: diem10(dung, N), chitiet: `Đúng ${dung}/${N} lượt` });
      luot++;
      const c = taoChuoi(ctx.md);
      san.innerHTML = `<div class="phu-de">Lượt ${luot}/${N} • Chuẩn bị…</div><div class="de" id="so" style="font-size:clamp(70px,14vw,180px)">3</div>`;
      for (const t of ['3', '2', '1']) { if (dung_) return; $('#so', san).textContent = t; am('tic'); await cho(600); }
      const hien = async (t, m) => { if (dung_) return; const s = $('#so', san); s.textContent = t; s.style.color = m; s.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 250 }); am('bam'); await cho(toc); };
      $('.phu-de', san).textContent = `Lượt ${luot}/${N} • Nhẩm theo nhé!`;
      await hien(String(c.bat), '#3D314A');
      for (const b of c.buoc) await hien(b, '#8E5EE6');
      if (dung_) return;
      san.innerHTML = `<div class="phu-de">Lượt ${luot}/${N}</div><div class="de" style="font-size:clamp(50px,9vw,110px)">= ?</div>
        <form class="o-tl" id="f"><input class="o-nhap" id="tl" inputmode="numeric" autocomplete="off" placeholder="Kết quả"><button class="nut to chinh">Trả lời</button></form><div id="kq" class="de" style="margin-top:14px"></div>`;
      $('#tl', san).focus();
      $('#f', san).onsubmit = async e => {
        e.preventDefault(); const v = $('#tl', san).value.trim(); if (!v) return;
        const ok = Number(v) === c.kq; if (ok) dung++;
        $('#dt').textContent = dung + '/' + N;
        am(ok ? 'dung' : 'sai');
        $('#f', san).remove();
        $('#kq', san).innerHTML = (ok ? '✅ Chính xác! ' : '❌ Chưa đúng. ') + `<div class="phu-de" style="margin-top:8px">${c.bat} ${c.buoc.join(' ')} = <b>${c.kq}</b></div><button class="nut to chinh" id="tiep" style="margin-top:14px">Tiếp ▶</button>`;
        $('#tiep', san).onclick = tiep; $('#tiep', san).focus();
      };
    };
    tiep();
    return () => { dung_ = true; };
  }
};
