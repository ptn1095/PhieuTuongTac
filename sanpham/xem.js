// TRANG XEM CHO PHỤ HUYNH: mở bằng xem.html?t=<mã bí mật> do cô tạo (nút 👪 ở trang Sản phẩm học sinh).
// Chỉ đọc sản phẩm của đúng một em qua hàm sp_xem_hs; không sửa, không xoá, không có nút tải về.
(function () {
  'use strict';
  const CFG = window.CLASSLIVE || {}, $ = id => document.getElementById(id), { esc } = SP;
  const T = (new URLSearchParams(location.search).get('t') || '').trim();
  const hien = (id, v) => $(id).classList.toggle('hidden', !v);

  function ve(d) {
    document.title = 'Sản phẩm của ' + d.ten + ' – Cô Thùy Tin';
    $('tieuDe').innerHTML = 'Sản phẩm của ' + esc(d.ten) + '<small>Lớp ' + esc(d.lop) + '</small>';
    // gộp các file của cùng một lần nộp
    const nhom = []; const theo = {};
    d.bai.forEach(b => { if (!theo[b.nhom]) { theo[b.nhom] = { bai: b.bai, luc: b.created_at, muc: null, nx: null, ds: [] }; nhom.push(theo[b.nhom]); } const g = theo[b.nhom]; g.ds.push(b); g.muc = g.muc || b.muc; g.nx = g.nx || b.nhan_xet; });
    const dem = k => nhom.filter(g => g.muc === k).length;
    $('tom').innerHTML = `<b style="font-size:17px">🎁 ${nhom.length} lượt nộp sản phẩm</b>`
      + (d.hien_cham && nhom.some(g => g.muc) ? '<div class="ph-tom">' + Object.entries(SP.MUC).filter(([k]) => dem(k)).map(([k, m]) => `<span style="color:${m.mau}">${m.ic} ${m.ten}: ${dem(k)}</span>`).join('') + '</div>' : '');
    if (!nhom.length) { $('ds').innerHTML = '<div class="o" style="text-align:center">Con chưa nộp sản phẩm nào.</div>'; return; }
    $('ds').innerHTML = nhom.map((g, i) => `<article class="ph-the">
      <h3>${esc(g.bai || 'Sản phẩm')}</h3><div class="nho">Nộp lúc ${SP.gio(g.luc)}</div>
      ${g.ds.map((b, j) => { const l = SP.LOAI[b.loai] || SP.LOAI.scratch; return `<div class="ph-phan"><span class="ic" style="background:${l.mau}22">${l.icon}</span><b>${esc(l.ten)}</b>
        ${b.loai === 'canva' ? `<a class="nut tim" href="${esc(b.link)}" target="_blank" rel="noopener noreferrer">🎨 Mở xem trên Canva</a>` : `<button type="button" class="nut tim" data-xem="${i}-${j}">👀 Xem</button>`}</div><div id="k${i}-${j}"></div>`; }).join('')}
      ${d.hien_cham && g.muc && SP.MUC[g.muc] ? `<span class="ph-muc" style="background:${SP.MUC[g.muc].mau}">${SP.MUC[g.muc].ic} ${SP.MUC[g.muc].ten}</span>` : ''}
      ${d.hien_cham && g.nx ? `<div class="nx-co" style="margin-top:8px">💬 Cô nhận xét: ${esc(g.nx)}</div>` : ''}
    </article>`).join('');
    $('ds').onclick = e => {
      const n = e.target.closest('[data-xem]'); if (!n) return;
      const [i, j] = n.dataset.xem.split('-').map(Number), b = nhom[i].ds[j], o = $('k' + n.dataset.xem);
      if (o.innerHTML) { o.innerHTML = ''; n.textContent = '👀 Xem'; return; }
      const loai = SP.LOAI[b.loai] ? b.loai : 'scratch';
      o.innerHTML = `<iframe class="ph-khung ${loai === 'scratch' ? 'scratch' : 'doc'}" src="${esc(SP.urlXem(CFG, loai, b.path, b.link, true))}" title="Sản phẩm" loading="lazy" allowfullscreen referrerpolicy="no-referrer"></iframe>`;
      n.textContent = '✖ Đóng';
    };
  }
  $('nutIn').onclick = () => print();

  // link chung cả lớp: phụ huynh chọn tên con
  let SB = null;
  const hoTen = t => t.split(' ').pop();
  function veChon(d) {
    document.title = 'Sản phẩm lớp ' + d.lop + ' – Cô Thùy Tin';
    $('tieuDe').innerHTML = 'Sản phẩm học sinh lớp ' + esc(d.lop);
    const ds = d.ds.slice().sort((a, b) => hoTen(a).localeCompare(hoTen(b), 'vi') || a.localeCompare(b, 'vi'));
    $('tom').innerHTML = '<b style="font-size:17px">👪 Phụ huynh chọn tên con để xem sản phẩm</b>';
    $('nutIn').parentNode.classList.add('hidden'); document.querySelectorAll('.quay').forEach(x => x.remove());
    $('ds').innerHTML = ds.length ? `<div class="o"><div class="chon-ten">${ds.map(t => `<button type="button" class="nut phu" data-ten="${esc(t)}">⭐ ${esc(t)}</button>`).join('')}</div></div>` : '<div class="o" style="text-align:center">Lớp chưa có bạn nào nộp sản phẩm.</div>';
    $('ds').onclick = e => { const b = e.target.closest('[data-ten]'); if (b) moTen(b.dataset.ten, d); };
  }
  async function moTen(ten, dLop) {
    $('ds').innerHTML = '<div class="o" style="text-align:center">⏳ Đang mở…</div>';
    const r = await SB.rpc('sp_xem_hs', { p_t: T, p_ten: ten });
    if (r.error || !r.data) { $('ds').innerHTML = '<div class="o">Chưa mở được, phụ huynh thử lại nhé.</div>'; return; }
    $('nutIn').parentNode.classList.remove('hidden'); ve(r.data);
    const v = document.createElement('div'); v.className = 'hang quay'; v.style.marginTop = '10px';
    v.innerHTML = '<button type="button" class="nut phu ph-in">← Chọn tên khác</button>'; v.firstChild.onclick = () => { veChon(dLop); scrollTo(0, 0); };
    $('tom').parentNode.appendChild(v); scrollTo(0, 0);
  }

  (async function batDau() {
    try {
      const C = new URLSearchParams(location.search).get('cham') || '';
      if (C.length >= 16) {
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
        const r = await createClient(CFG.url, CFG.anonKey, { auth: { persistSession: false, autoRefreshToken: false } }).rpc('sp_cham_ds', { p_t: C });
        if (r.error || !r.data) throw new Error('khong');
        const ds = r.data.bai || [], chua = new Set(ds.filter(b => !b.muc).map(b => b.nhom)).size;
        $('tieuDe').textContent = '🤖 Link cho Claude chấm bài';
        $('tom').innerHTML = `<b style="font-size:17px">${new Set(ds.map(b => b.nhom)).size} lượt nộp · ${chua} lượt chưa chấm</b>`;
        $('nutIn').parentNode.classList.add('hidden'); $('ds').innerHTML = '';
        hien('dangTai', false); hien('noiDung', true); return;
      }
      if (T.length < 16) throw new Error('khong');
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      const sb = createClient(CFG.url, CFG.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const r = await sb.rpc('sp_xem_hs', { p_t: T });
      if (r.error || !r.data) throw new Error('khong');
      SB = sb; hien('dangTai', false); hien('noiDung', true);
      if (r.data.ca_lop && r.data.ds) veChon(r.data); else ve(r.data);
    } catch (e) { hien('dangTai', false); hien('khong', true); }
  })();
})();
