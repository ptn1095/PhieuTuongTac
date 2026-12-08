// Cô bảo – trò vận động cả lớp. Lệnh có "Cô bảo" thì làm theo, không có thì đứng yên.
import { $, esc, tron, am, cho, tachDong } from '../chung.js';
export default {
  id: 'cobao', ten: 'Cô bảo', icon: '🗣️', mau: '#FF9E7D', mauNhat: '#FFEBE4', nhan: 'Vận động',
  mota: 'Cả lớp đứng dậy vận động. Chỉ làm theo khi lệnh có chữ “Cô bảo”!',
  cach: 'Màn hình (và giọng đọc) đưa ra từng lệnh. Lệnh bắt đầu bằng <b>“Cô bảo…”</b> thì cả lớp làm theo. Lệnh <b>không có “Cô bảo”</b> mà bạn nào làm theo là bị loại!<br>Cô bấm <b>Lệnh tiếp</b>, hoặc bật <b>Tự chạy</b>. Mức độ càng khó, lệnh đổi càng nhanh.',
  coBo: true, caLop: true, chiMayCo: true,
  tomTat: nd => (nd.lenh || []).length + ' lệnh',
  soan: {
    huongDan: 'Mỗi dòng một lệnh vận động (không cần gõ chữ “Cô bảo”, máy tự thêm). Nên có ít nhất 8 lệnh.',
    mau: 'Giơ tay trái lên\nVỗ tay 3 cái\nChạm tay vào mũi\nĐứng lên\nNgồi xuống\nGật đầu\nLàm động tác gõ bàn phím\nGiơ ngón cái khen bạn bên cạnh',
    doc(t) { const l = tachDong(t).map(d => d[0].replace(/^cô bảo[:,]?\s*/i, '')); return { nd: { lenh: l }, loi: l.length < 5 ? ['Cần ít nhất 5 lệnh.'] : [] }; },
    viet: nd => (nd.lenh || []).join('\n')
  },
  choi(san, ctx) {
    const N = 15, nhip = { de: 6500, vua: 4500, kho: 3000 }[ctx.md];
    const ds = tron(ctx.nd.lenh);
    let i = 0, tuChay = false, hen = null, docTo = 'speechSynthesis' in window, dung_ = false;
    const giong = () => (speechSynthesis.getVoices() || []).find(v => /^vi/i.test(v.lang));
    san.innerHTML = `<div class="phu-de" id="dem"></div><div class="cb-the" id="the"><div class="cb-chu" id="chu">Sẵn sàng chưa nào? 💪</div></div>
      <div class="phu-de" id="nhac" style="min-height:1.5em"></div>
      <div class="hang" style="justify-content:center;margin-top:16px"><button class="nut to chinh" id="tiep">Lệnh tiếp ▶</button>
      <button class="nut to" id="tu">⏯ Tự chạy</button><button class="nut to" id="doc">${docTo ? '🔈 Đọc to: bật' : '🔇 Máy không đọc được'}</button></div>`;
    if (!giong()) { docTo = false; $('#doc', san).textContent = '🔈 Đọc to: tắt'; }
    const noi = t => { if (!docTo) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); const g = giong(); if (g) u.voice = g; u.lang = 'vi-VN'; u.rate = 1; speechSynthesis.speak(u); } catch (e) {} };
    const tiep = () => {
      if (dung_) return;
      clearTimeout(hen);
      if (i >= Math.min(N, ds.length * 2)) { try { speechSynthesis.cancel(); } catch (e) {} return ctx.xong({ chitiet: 'Cả lớp giỏi quá! Bạn nào còn trụ lại đến cuối? 🏆' }); }
      const lenh = ds[i % ds.length], coBao = Math.random() < .65;
      i++;
      $('#dem', san).textContent = `Lệnh ${i}/${Math.min(N, ds.length * 2)}`;
      const t = $('#the', san); t.className = 'cb-the ' + (coBao ? 'co' : 'bay');
      $('#chu', san).innerHTML = coBao ? `<span class="cb-nhan">Cô bảo:</span> ${esc(lenh)}!` : `${esc(lenh)}!`;
      $('#nhac', san).textContent = '';
      t.animate([{ transform: 'scale(.85) rotate(-2deg)', opacity: .3 }, { transform: 'scale(1)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      am(coBao ? 'bam' : 'lat'); noi((coBao ? 'Cô bảo: ' : '') + lenh);
      if (!coBao) setTimeout(() => { if (!dung_ && $('#nhac', san)) $('#nhac', san).innerHTML = '🙊 Lệnh này <b>không có “Cô bảo”</b>, bạn nào làm theo là thua nhé!'; }, nhip * .6);
      if (tuChay) hen = setTimeout(tiep, nhip);
    };
    $('#tiep', san).onclick = tiep;
    $('#tu', san).onclick = () => { tuChay = !tuChay; $('#tu', san).textContent = tuChay ? '⏸ Dừng tự chạy' : '⏯ Tự chạy'; if (tuChay) tiep(); else clearTimeout(hen); };
    $('#doc', san).onclick = () => { if (!('speechSynthesis' in window)) return; docTo = !docTo; $('#doc', san).textContent = docTo ? '🔈 Đọc to: bật' : '🔈 Đọc to: tắt'; };
    const phim = e => { if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); tiep(); } };
    document.addEventListener('keydown', phim);
    return () => { dung_ = true; clearTimeout(hen); document.removeEventListener('keydown', phim); try { speechSynthesis.cancel(); } catch (e) {} };
  }
};
