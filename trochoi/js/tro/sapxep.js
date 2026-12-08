// Sắp xếp các bước – bấm lần lượt các bước theo đúng thứ tự
import { $, $$, esc, tron, am, cho, lamTron } from '../chung.js';
export default {
  id: 'sapxep', ten: 'Sắp xếp các bước', icon: '🪜', mau: '#5CE1E6', mauNhat: '#E0F9FA', nhan: 'Tư duy',
  mota: 'Các bước làm việc bị xáo trộn. Xếp lại cho đúng thứ tự: bật máy, gửi thư, tìm kiếm…',
  cach: 'Mỗi lượt là một công việc có các bước bị <b>xáo trộn</b>. Em bấm lần lượt vào từng bước theo <b>đúng thứ tự</b> để đưa xuống ô bên dưới (bấm nhầm thì bấm lại bước đó để bỏ ra). Xếp xong bấm <b>Kiểm tra</b>.',
  coBo: true,
  tomTat: nd => (nd.bai || []).length + ' công việc, ' + (nd.bai || []).reduce((s, b) => s + b.buoc.length, 0) + ' bước',
  soan: {
    huongDan: 'Mỗi công việc: dòng đầu là <b>tên công việc</b> bắt đầu bằng dấu #, các dòng sau là các bước <b>theo đúng thứ tự</b>. Các công việc cách nhau một dòng trống. Mỗi công việc 3–8 bước.',
    mau: '# Bật máy tính\nBật công tắc ổ cắm điện\nNhấn nút nguồn trên thân máy\nChờ máy khởi động xong\nĐăng nhập tài khoản\n\n# Gửi thư điện tử\nĐăng nhập hộp thư\nBấm Soạn thư\nNhập địa chỉ người nhận\nViết nội dung\nBấm Gửi',
    doc(t) {
      const bai = [], loi = []; let cur = null;
      String(t || '').split(/\r?\n/).forEach(d => { d = d.trim(); if (!d) { cur = null; return; }
        if (d.startsWith('#')) { cur = { ten: d.replace(/^#+\s*/, ''), buoc: [] }; bai.push(cur); }
        else { if (!cur) { cur = { ten: 'Công việc ' + (bai.length + 1), buoc: [] }; bai.push(cur); } cur.buoc.push(d.replace(/^\d+[.)]\s*/, '')); } });
      bai.forEach(b => { if (b.buoc.length < 3) loi.push('“' + b.ten + '”: cần ít nhất 3 bước.'); if (b.buoc.length > 8) loi.push('“' + b.ten + '”: nhiều nhất 8 bước.'); });
      if (!bai.length) loi.push('Chưa có công việc nào.');
      return { nd: { bai }, loi };
    },
    viet: nd => (nd.bai || []).map(b => '# ' + b.ten + '\n' + b.buoc.join('\n')).join('\n\n')
  },
  choi(san, ctx) {
    const ds = tron(ctx.nd.bai).slice(0, { de: 3, vua: 4, kho: 6 }[ctx.md]);
    let luot = 0, dung = 0, tong = 0, ct = [], xong_ = false;
    ctx.tt.innerHTML = '<span class="diem-tam" id="dt"></span>';
    const tiep = () => {
      if (xong_) return;
      if (luot >= ds.length) return ctx.xong({ diem: lamTron(10 * dung / tong), chitiet: `Đúng ${dung}/${tong} bước • ${ct.join(', ')}` });
      const b = ds[luot++];
      $('#dt').textContent = `Việc ${luot}/${ds.length}`;
      let tron_ = tron(b.buoc.map((t, i) => ({ t, i })));
      if (tron_.every((x, k) => x.i === k)) tron_ = tron_.slice(1).concat(tron_[0]);
      const da = [];
      san.innerHTML = `<div class="de">${esc(b.ten)}</div><div class="phu-de">Bấm các bước theo đúng thứ tự</div>
        <div class="sx-kho" id="kho"></div><div class="sx-dap" id="dap"></div>
        <div class="hang" style="justify-content:center;margin-top:12px"><button class="nut to chinh" id="kt" disabled>✔ Kiểm tra</button></div>`;
      const ve = () => {
        $('#kho', san).innerHTML = tron_.map(x => da.includes(x) ? `<div class="sx-the trong"></div>` : `<button class="sx-the" data-i="${x.i}">${esc(x.t)}</button>`).join('');
        $('#dap', san).innerHTML = b.buoc.map((_, k) => da[k] ? `<button class="sx-the dat" data-k="${k}"><span class="sx-so">${k + 1}</span>${esc(da[k].t)}</button>` : `<div class="sx-the cho"><span class="sx-so">${k + 1}</span></div>`).join('');
        $$('#kho [data-i]', san).forEach(e => e.onclick = () => { am('bam'); da.push(tron_.find(x => x.i === +e.dataset.i)); ve(); });
        $$('#dap [data-k]', san).forEach(e => e.onclick = () => { am('lat'); da.splice(+e.dataset.k, 1); ve(); });
        $('#kt', san).disabled = da.length < b.buoc.length;
      };
      ve();
      $('#kt', san).onclick = () => {
        const d = da.filter((x, k) => x.i === k).length; dung += d; tong += b.buoc.length; ct.push(b.ten + ' ' + d + '/' + b.buoc.length);
        am(d === b.buoc.length ? 'dung' : 'sai');
        $('#dap', san).innerHTML = da.map((x, k) => `<div class="sx-the ${x.i === k ? 'ok' : 'sai'}"><span class="sx-so">${k + 1}</span>${esc(x.t)}${x.i === k ? '' : `<small>→ đúng là bước ${x.i + 1}</small>`}</div>`).join('');
        $('#kho', san).innerHTML = d === b.buoc.length ? '<div class="de">🎉 Hoàn hảo!</div>' : `<div class="phu-de">Thứ tự đúng: ${b.buoc.map((t, k) => (k + 1) + '. ' + esc(t)).join(' → ')}</div>`;
        const n = $('#kt', san); n.textContent = 'Tiếp ▶'; n.onclick = tiep;
      };
    };
    tiep();
    return () => { xong_ = true; };
  }
};
