// TÀI LIỆU ĐỌC THAM KHẢO: cất tài liệu (PDF, Word, PowerPoint, Excel, ảnh, văn bản…) trên mạng
// (kho tệp Supabase của tài khoản ClassLive, thư mục <uid>/tailieu/), thư mục, kéo thả, đổi tên, xoá, đọc ngay trên web.
// Danh sách thư mục + tài liệu nằm trong dòng cấu hình của cô (TS_KHO.luuCauHinh('tailieu', …)).
// Tài liệu Claude làm: nằm trong kho GitHub tailieu/claude/, danh sách claude.json (node tools/build_tailieu.mjs).
(function () {
  'use strict';
  const KHO = window.TS_KHO, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const anEmail = e => { const s = String(e || ''), i = s.indexOf('@'); if (i < 1) return s; const t = s.slice(0, i); return (t.length <= 3 ? t[0] + '*' : t.slice(0, 2) + '*' + t.slice(-1)) + s.slice(i); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const LK = 'tailieu_ch', MAX = 50 * 1024 * 1024;
  let CH = docLocal(), CLAUDE = [], USER = null, TMC = localStorage.getItem('tailieu_tm') || '', keo = null, luuT;

  // ---------- loại tài liệu ----------
  const LOAI = {
    pdf: { re: /^pdf$/, ic: '📕', ten: 'PDF', mime: 'application/pdf' },
    word: { re: /^(docx?|odt|rtf)$/, ic: '📘', ten: 'Word' },
    ppt: { re: /^(pptx?|odp)$/, ic: '📙', ten: 'PowerPoint' },
    excel: { re: /^(xlsx?|ods|csv)$/, ic: '📗', ten: 'Excel' },
    anh: { re: /^(jpe?g|png|gif|webp|svg)$/, ic: '🖼️', ten: 'Ảnh' },
    chu: { re: /^(txt|md)$/, ic: '📄', ten: 'Văn bản' },
  };
  const DUOI_OK = /\.(pdf|docx?|pptx?|xlsx?|odt|odp|ods|rtf|txt|md|csv|epub|jpe?g|png|gif|webp|svg)$/i;
  const duoi = ten => ((String(ten).match(/\.([a-z0-9]+)$/i) || [])[1] || '').toLowerCase();
  const loaiCua = d => Object.keys(LOAI).find(k => LOAI[k].re.test(d)) || 'khac';
  const MIME = { pdf: 'application/pdf', txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8', svg: 'image/svg+xml', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' };

  function docLocal() { try { return chuan(JSON.parse(localStorage.getItem(LK))); } catch (e) { return chuan(null); } }
  function chuan(c) { c = c && typeof c === 'object' ? c : {}; return { sua: c.sua || 0, thuMuc: c.thuMuc || [], tep: c.tep || [], claude: c.claude || {} }; }
  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 3500); }
  function dangLam(t) { $('dangLamChu').textContent = t || ''; $('dangLam').classList.toggle('hidden', !t); }

  // ---------- lưu ----------
  function luu(ngay) {
    CH.sua = Date.now(); localStorage.setItem(LK, JSON.stringify(CH));
    clearTimeout(luuT);
    const go = () => USER && KHO.luuCauHinh('tailieu', CH).catch(e => bao('Chưa lưu được lên mạng: ' + e.message, 6000));
    if (ngay) return go(); luuT = setTimeout(go, 400);
  }
  async function taiMang() {
    if (!USER) return;
    try {
      const m = await KHO.layCauHinh('tailieu');
      if (m && (m.sua || 0) >= (CH.sua || 0)) { CH = chuan(m); localStorage.setItem(LK, JSON.stringify(CH)); }
      else if (CH.sua) luu(true);   // máy này có thay đổi mới hơn
    } catch (e) { bao('Chưa đọc được tủ sách trên mạng: ' + e.message, 6000); }
  }

  // ---------- danh sách gộp (tài liệu cô + tài liệu Claude làm) ----------
  function tatCa() {
    const a = CH.tep.map(t => ({ ...t, cl: false }));
    CLAUDE.forEach(c => { const x = CH.claude[c.file] || {}; if (!x.an) a.push({ id: 'cl:' + c.file, file: c.file, ten: x.ten || c.ten, mota: c.mota || '', duoi: duoi(c.file), kb: c.kb, ngay: c.ngay, nhom: c.thumuc || '', tm: x.tm || '', url: new URL('claude/' + c.file, location.href).href, cl: true }); });
    a.forEach(x => { x.duoi = x.duoi || duoi(x.url); x.loai = loaiCua(x.duoi); });
    return a;
  }
  const tenTM = id => (CH.thuMuc.find(f => f.id === id) || {}).ten;
  const tenTai = x => x.ten + (x.duoi ? '.' + x.duoi : '');

  // thư mục con của 📚 Tham khảo (trường "thumuc" trong claude.json, vd "TL tham khảo scratch/Tin học trẻ")
  const laTK = v => typeof v === 'string' && v.startsWith('claude:');
  const trongNhom = (x, p) => x.nhom === p || (x.nhom || '').startsWith(p + '/');
  function veNhom(a) {
    const cl = a.filter(x => x.cl && x.nhom), ds = new Set();
    cl.forEach(x => { const p = x.nhom.split('/'); p.forEach((_, i) => ds.add(p.slice(0, i + 1).join('/'))); });
    if (!ds.size) return '';
    const chon = laTK(TMC) ? TMC.slice(7) : '', mo = p => { const cha = p.split('/').slice(0, -1).join('/'); return !cha || chon === cha || chon.startsWith(cha + '/'); };
    return '<div class="tm-con">' + [...ds].filter(mo).sort((u, v) => u.localeCompare(v, 'vi', { numeric: true })).map(p => {
      const sau = p.split('/').length - 1, id = 'claude:' + p;
      return `<button type="button" class="tm claude con${TMC === id ? ' chon' : ''}" style="margin-left:${sau * 18}px" data-xem="${esc(id)}">${sau ? '↳ ' : ''}${chon === p || chon.startsWith(p + '/') ? '📂' : '📁'} ${esc(p.split('/').pop())}<i>${cl.filter(x => trongNhom(x, p)).length}</i></button>`;
    }).join('') + '</div>';
  }

  function veThuMuc() {
    const a = tatCa(), dem = f => a.filter(f).length;
    if (TMC && !['chua', 'claude'].includes(TMC) && !laTK(TMC) && !tenTM(TMC)) TMC = '';
    const chip = (id, nhan, n, cls) => `<button type="button" class="tm ${cls || ''}${TMC === id ? ' chon' : ''}" data-tm="${id}">${nhan}<i>${n}</i></button>`;
    const f = tenTM(TMC);
    $('thuMuc').innerHTML = chip('', '📚 Tất cả', a.length) + chip('chua', '📄 Chưa xếp', dem(x => !x.cl && (!x.tm || !tenTM(x.tm))))
      + CH.thuMuc.map(t => chip(t.id, '📁 ' + esc(t.ten), dem(x => x.tm === t.id))).join('')
      + `<button type="button" class="tm moi" data-moi="1">＋ Thư mục mới</button>`
      + (CLAUDE.length ? `<button type="button" class="tm claude${TMC === 'claude' || laTK(TMC) ? ' chon' : ''}" data-xem="claude">📚 Tham khảo<i>${dem(x => x.cl)}</i></button>` : '')
      + (TMC === 'claude' || laTK(TMC) ? veNhom(a) : '')
      + (f ? `<span class="tm-sua"><button type="button" data-doiten="1">✏️ Đổi tên thư mục</button><button type="button" data-xoatm="1">✖ Xoá thư mục</button></span>` : '');
  }

  function ve() {
    veThuMuc();
    const q = $('tim').value.trim().toLowerCase(), lo = $('loai').value;
    let a = tatCa().filter(x => TMC === '' ? true : TMC === 'chua' ? !x.cl && (!x.tm || !tenTM(x.tm)) : TMC === 'claude' ? x.cl : laTK(TMC) ? x.cl && trongNhom(x, TMC.slice(7)) : x.tm === TMC);
    if (lo) a = a.filter(x => x.loai === lo);
    if (q) a = a.filter(x => (x.ten + ' ' + (x.mota || '')).toLowerCase().includes(q));
    a.sort($('sapXep').value === 'ten' ? (x, y) => x.ten.localeCompare(y.ten, 'vi') : (x, y) => String(y.ngay).localeCompare(String(x.ngay)));
    $('goiY').textContent = USER ? 'Kéo thẻ tài liệu thả vào tên thư mục để xếp (hoặc bấm 📁 trên thẻ). Kéo tài liệu từ máy thả vào trang để tải lên.' : '';
    if (!a.length) {
      $('ds').innerHTML = `<div class="trong-rong"><div class="to">📚</div><b>${q || lo ? 'Không thấy tài liệu nào khớp.' : TMC && TMC !== 'chua' ? 'Thư mục này chưa có tài liệu.' : 'Tủ sách còn trống.'}</b>
        <p class="nho">${USER ? 'Bấm ⬆ Tải tài liệu lên, hoặc kéo tài liệu từ máy thả vào đây' + (TMC && tenTM(TMC) ? ' (tài liệu sẽ vào thẳng thư mục này)' : '') + '.' : 'Cô đăng nhập để cất tài liệu của mình.'}</p></div>`;
      return;
    }
    $('ds').innerHTML = a.map(x => {
      const tm = tenTM(x.tm), ngay = x.ngay ? new Date(x.ngay).toLocaleDateString('vi-VN') : '', L = LOAI[x.loai];
      const tai = x.cl ? x.url : x.url + '?download=' + encodeURIComponent(tenTai(x));
      const ic = x.loai === 'anh' ? `<img src="${esc(x.url)}" alt="" loading="lazy">` : L ? L.ic : '📦';
      return `<div class="the ${x.loai}${x.cl ? ' cl' : ''}" draggable="${USER ? 'true' : 'false'}" data-id="${esc(x.id)}">
        <div class="dau-the"><div class="ic">${ic}</div><div><b>${esc(x.ten)}</b>${x.mota ? `<div class="nho">${esc(x.mota)}</div>` : ''}</div></div>
        <div class="huy"><span class="loai">${L ? L.ic + ' ' + L.ten : '📦 .' + esc(x.duoi || '?')}</span>${x.cl ? '<span class="cl">📚 Tham khảo</span>' : ''}${tm ? `<span>📁 ${esc(tm)}</span>` : ''}${x.kb ? `<span>${x.kb >= 1024 ? (x.kb / 1024).toFixed(1) + ' MB' : x.kb + ' KB'}</span>` : ''}${ngay ? `<span>${ngay}</span>` : ''}</div>
        <div class="tac">
          <button type="button" class="nut doc" data-doc="1" title="Đọc tài liệu ngay trên web">📖 Đọc</button>
          <a class="nut" href="${esc(tai)}" download="${esc(tenTai(x))}" title="Tải tài liệu về máy">⬇ Tải về</a>
          <button type="button" class="nut phu" data-tac="tm" title="Xếp vào thư mục">📁</button>
          <button type="button" class="nut phu" data-tac="ten" title="Đổi tên">✏️</button>
          <button type="button" class="nut phu" data-tac="xoa" title="Xoá tài liệu">🗑</button>
        </div></div>`;
    }).join('');
  }

  // ---------- đọc tài liệu ngay trên web ----------
  async function moDoc(x) {
    if (!x) return;
    const L = LOAI[x.loai], than = $('docThan');
    $('docTen').textContent = (L ? L.ic : '📦') + ' ' + x.ten;
    $('docTai').href = x.cl ? x.url : x.url + '?download=' + encodeURIComponent(tenTai(x)); $('docTai').download = tenTai(x);
    $('docMo').href = x.url; $('docChu').textContent = '';
    const laMang = !/^(localhost|127\.|\[::1\])/.test(location.hostname);
    if (x.loai === 'pdf') than.innerHTML = `<iframe src="${esc(x.url)}#view=FitH" title="${esc(x.ten)}"></iframe>`;
    else if (x.loai === 'anh') than.innerHTML = `<div class="anh-to"><img src="${esc(x.url)}" alt="${esc(x.ten)}"></div>`;
    else if (x.loai === 'chu' || x.duoi === 'csv') {
      than.innerHTML = '<pre>Đang mở…</pre>';
      try { const r = await fetch(x.url, { cache: 'no-cache' }); if (!r.ok) throw new Error('lỗi ' + r.status); than.firstChild.textContent = await r.text(); }
      catch (e) { than.firstChild.textContent = 'Chưa mở được tài liệu: ' + e.message; }
    } else if (['word', 'ppt', 'excel'].includes(x.loai) && laMang) {
      than.innerHTML = `<iframe src="https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(x.url)}" title="${esc(x.ten)}" allowfullscreen></iframe>`;
      $('docChu').textContent = 'Tài liệu ' + L.ten + ' được mở bằng trình xem của Microsoft, lần đầu cần vài giây. Nếu không hiện, cô bấm ⬇ Tải về để mở bằng máy.';
    } else {
      than.innerHTML = `<div class="khong"><div class="to">${L ? L.ic : '📦'}</div><b>Loại tài liệu này chưa đọc được ngay trên web.</b><p class="nho">Cô bấm ⬇ Tải về để mở bằng phần mềm trên máy nhé.</p></div>`;
    }
    $('doc').classList.remove('hidden');
  }
  function dongDoc() { $('doc').classList.add('hidden'); $('docThan').innerHTML = ''; }

  // ---------- thao tác ----------
  const can = () => { if (USER) return true; bao('Cô đăng nhập ở ô phía trên trước nhé.'); $('dnEmail').focus(); return false; };
  const timX = id => tatCa().find(x => x.id === id);
  function datTM(x, tm) {
    if (x.cl) CH.claude[x.file] = { ...(CH.claude[x.file] || {}), tm };
    else CH.tep.find(t => t.id === x.id).tm = tm;
  }
  function chuyen(id, tm) {
    const x = timX(id); if (!x || (x.tm || '') === tm) return;
    datTM(x, tm); luu(); ve();
    bao(tm ? 'Đã xếp “' + x.ten + '” vào 📁 ' + tenTM(tm) + '.' : 'Đã bỏ “' + x.ten + '” ra khỏi thư mục.');
  }
  function taoTM() {
    const ten = (prompt('Tên thư mục mới (ví dụ: Sách giáo khoa, Tài liệu tập huấn, Đọc thêm lớp 4…):') || '').trim().slice(0, 60); if (!ten) return null;
    const f = { id: uid(), ten }; CH.thuMuc.push(f); luu(); return f;
  }
  // xoá = chuyển vào Thùng rác chung (giữ 90 ngày); tệp vẫn nằm trên kho cho tới khi xoá hẳn
  async function xoaNhieu(ids) {
    const xs = ids.map(timX).filter(Boolean); if (!xs.length) return;
    await ThungRac.them(xs.map(x => ({ loai: 'tailieu', ten: x.ten, phu: x.cl ? 'Tham khảo' : '', du: x.cl ? { claude: [x.file] } : { tep: [CH.tep.find(t => t.id === x.id)] } })));
    xs.filter(x => x.cl).forEach(x => { CH.claude[x.file] = { ...(CH.claude[x.file] || {}), an: 1 }; });
    CH.tep = CH.tep.filter(t => !xs.some(x => x.id === t.id));
    await luu(true); ve(); bao('Đã chuyển ' + (xs.length > 1 ? xs.length + ' tài liệu' : '“' + xs[0].ten + '”') + ' vào 🗑 Thùng rác. ' + ThungRac.cau(), 5000);
  }
  async function xoa(id) {
    const x = timX(id); if (!x || !confirm('Chuyển “' + x.ten + '” vào Thùng rác?\n' + ThungRac.cau())) return;
    dangLam('Đang xoá…');
    try { await xoaNhieu([id]); } catch (e) { bao('Chưa xoá được: ' + e.message, 6000); }
    dangLam('');
  }
  function doiTen(id) {
    const x = timX(id); if (!x) return;
    let t = (prompt('Tên mới cho tài liệu:', x.ten) || '').trim();
    if (x.duoi) t = t.replace(new RegExp('\\.' + x.duoi + '$', 'i'), '');
    t = t.slice(0, 150); if (!t || t === x.ten) return;
    if (x.cl) CH.claude[x.file] = { ...(CH.claude[x.file] || {}), ten: t }; else CH.tep.find(f => f.id === id).ten = t;
    luu(); ve();
  }
  function xoaThuMuc() {
    const f = CH.thuMuc.find(t => t.id === TMC); if (!f) return;
    const trong = tatCa().filter(x => x.tm === f.id);
    $('hopTrong').innerHTML = `<h2>✖ Xoá thư mục “${esc(f.ten)}”</h2><p>Thư mục có <b>${trong.length}</b> tài liệu.</p>
      <div class="hang"><button class="nut" data-x="giu">Xoá thư mục, giữ tài liệu<br>(tài liệu về mục Chưa xếp)</button>${trong.length ? '<button class="nut do" data-x="het">Xoá cả thư mục và tài liệu</button>' : ''}<button class="nut phu" data-x="">Thôi</button></div>
      <p class="nho">${ThungRac.cau()}</p>`;
    $('hop').classList.remove('hidden');
    $('hopTrong').onclick = async e => {
      const b = e.target.closest('[data-x]'); if (!b) return; $('hop').classList.add('hidden');
      if (!b.dataset.x) return;
      const het = b.dataset.x === 'het', rieng = trong.filter(x => !x.cl), cl = trong.filter(x => x.cl);
      dangLam('Đang xoá…');
      try {
        await ThungRac.them({ loai: 'tailieu', ten: 'Thư mục “' + f.ten + '”', phu: het ? trong.length + ' tài liệu' : 'giữ lại tài liệu',
          du: het ? { tm: f, tep: CH.tep.filter(t => rieng.some(x => x.id === t.id)), claude: cl.map(x => x.file) } : { tm: f, xep: trong.map(x => x.id) } });
      } catch (er) { dangLam(''); return bao('Chưa xoá được: ' + er.message, 6000); }
      if (het) {
        CH.tep = CH.tep.filter(t => !rieng.some(x => x.id === t.id));
        cl.forEach(x => { CH.claude[x.file] = { ...(CH.claude[x.file] || {}), an: 1 }; });
      } else trong.forEach(x => datTM(x, ''));
      CH.thuMuc = CH.thuMuc.filter(t => t !== f); TMC = ''; await luu(true); dangLam(''); ve(); bao('Đã chuyển thư mục “' + f.ten + '” vào 🗑 Thùng rác.');
    };
  }
  async function taiLen(files) {
    if (!can()) return;
    files = [...files]; const sai = files.filter(f => !DUOI_OK.test(f.name)), lon = files.filter(f => f.size > MAX);
    files = files.filter(f => DUOI_OK.test(f.name) && f.size <= MAX);
    if (sai.length) bao('Bỏ qua ' + sai.length + ' tệp không phải tài liệu đọc: ' + sai.map(f => f.name).join(', '), 6000);
    if (lon.length) bao('Tài liệu quá lớn (trên 50 MB): ' + lon.map(f => f.name).join(', '), 7000);
    if (!files.length) return;
    const tm = tenTM(TMC) ? TMC : '';
    let xong = 0;
    for (const f of files) {
      dangLam(`Đang tải lên ${xong + 1}/${files.length}: ${f.name}`);
      try {
        const d = duoi(f.name), kieu = MIME[d] || f.type || 'application/octet-stream';
        const url = await KHO.taiTep(new File([f], f.name, { type: kieu }), 'tailieu');
        CH.tep.push({ id: uid(), ten: f.name.replace(/\.[a-z0-9]+$/i, ''), duoi: d, url, kb: Math.max(1, Math.round(f.size / 1024)), tm, ngay: new Date().toISOString() });
        xong++; await luu(true);
      } catch (e) { bao('Chưa tải lên được ' + f.name + ': ' + e.message, 7000); }
    }
    dangLam(''); if (TMC === 'claude' || laTK(TMC)) TMC = ''; ve();
    if (xong) bao('Đã cất ' + xong + ' tài liệu lên tủ sách' + (tm ? ' (📁 ' + tenTM(tm) + ')' : '') + '.');
  }
  function moMenu(id, nut) {
    const x = timX(id), m = $('menu'), r = nut.getBoundingClientRect();
    m.innerHTML = '<b>Xếp vào thư mục</b>' + CH.thuMuc.map(f => `<button type="button" data-v="${f.id}"${x.tm === f.id ? ' class="chon"' : ''}>📁 ${esc(f.ten)}</button>`).join('')
      + (x.tm ? '<button type="button" data-v="">↩ Bỏ khỏi thư mục</button>' : '') + '<button type="button" data-v="+">＋ Thư mục mới…</button>';
    m.style.left = Math.min(r.left + scrollX, scrollX + innerWidth - 240) + 'px'; m.style.top = (r.bottom + scrollY + 6) + 'px';
    m.classList.remove('hidden');
    m.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; m.classList.add('hidden'); let v = b.dataset.v; if (v === '+') { const f = taoTM(); if (!f) return; v = f.id; } chuyen(id, v); };
  }

  // ---------- sự kiện ----------
  $('thuMuc').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.moi) { if (can()) { const f = taoTM(); if (f) { TMC = f.id; localStorage.setItem('tailieu_tm', TMC); ve(); } } return; }
    if (b.dataset.doiten) { const f = CH.thuMuc.find(x => x.id === TMC); const t = f && (prompt('Tên mới cho thư mục:', f.ten) || '').trim(); if (t) { f.ten = t.slice(0, 60); luu(); ve(); } return; }
    if (b.dataset.xoatm) return xoaThuMuc();
    const v = b.dataset.tm != null ? b.dataset.tm : b.dataset.xem; if (v == null) return;
    TMC = v; localStorage.setItem('tailieu_tm', TMC); ve();
  });
  $('ds').addEventListener('click', e => {
    const d = e.target.closest('[data-doc]'); if (d) return moDoc(timX(d.closest('.the').dataset.id));
    const b = e.target.closest('[data-tac]'); if (!b) return; const id = b.closest('.the').dataset.id;
    if (!can()) return;
    ({ tm: () => moMenu(id, b), ten: () => doiTen(id), xoa: () => xoa(id) })[b.dataset.tac]();
  });
  $('ds').addEventListener('dblclick', e => { const t = e.target.closest('.the'); if (t && !e.target.closest('button,a')) moDoc(timX(t.dataset.id)); });
  document.addEventListener('click', e => { if (!e.target.closest('#menu') && !e.target.closest('[data-tac=tm]')) $('menu').classList.add('hidden'); });
  $('hop').addEventListener('click', e => { if (e.target === $('hop')) $('hop').classList.add('hidden'); });
  $('doc').addEventListener('click', e => { if (e.target === $('doc')) dongDoc(); });
  $('docDong').onclick = dongDoc;
  $('tim').oninput = ve; $('loai').onchange = ve;
  $('sapXep').onchange = () => { localStorage.setItem('tailieu_sx', $('sapXep').value); ve(); };
  $('sapXep').value = localStorage.getItem('tailieu_sx') || 'moi';
  $('nutTai').onclick = () => { if (can()) $('chonFile').click(); };
  $('chonFile').onchange = () => { const f = $('chonFile').files; if (f.length) taiLen(f); $('chonFile').value = ''; };
  addEventListener('keydown', e => { if (e.key === 'Escape') { dongDoc(); $('hop').classList.add('hidden'); } });

  // kéo thẻ tài liệu → tên thư mục
  $('ds').addEventListener('dragstart', e => { const t = e.target.closest('.the'); if (!t) return; keo = t.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', keo); t.classList.add('dang'); document.body.classList.add('dang-keo'); });
  $('ds').addEventListener('dragend', e => { const t = e.target.closest('.the'); if (t) t.classList.remove('dang'); document.body.classList.remove('dang-keo'); $('thuMuc').querySelectorAll('.tha').forEach(x => x.classList.remove('tha')); setTimeout(() => { keo = null; }, 50); });
  $('thuMuc').addEventListener('dragover', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); $('thuMuc').querySelectorAll('.tha').forEach(x => x !== b && x.classList.remove('tha')); b.classList.add('tha'); });
  $('thuMuc').addEventListener('dragleave', e => { const b = e.target.closest('[data-tm]'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('tha'); });
  $('thuMuc').addEventListener('drop', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); b.classList.remove('tha'); const v = b.dataset.tm; chuyen(keo, v === 'chua' ? '' : v); });
  // kéo tài liệu từ máy tính vào trang → tải lên
  let demVao = 0; const laFile = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  addEventListener('dragenter', e => { if (!laFile(e)) return; demVao++; $('thaVao').classList.remove('hidden'); });
  addEventListener('dragleave', e => { if (!laFile(e)) return; if (--demVao <= 0) { demVao = 0; $('thaVao').classList.add('hidden'); } });
  addEventListener('dragover', e => { if (laFile(e)) e.preventDefault(); });
  addEventListener('drop', e => { if (!laFile(e)) return; e.preventDefault(); demVao = 0; $('thaVao').classList.add('hidden'); taiLen(e.dataTransfer.files); });

  // chọn nhiều thẻ → xoá một lần (thanh ở góc màn hình)
  if (window.ThungRac) ThungRac.chon({ nut: document.querySelector('.loc'), hop: () => $('ds'), the: '.the', ma: t => t.dataset.id, nhan: 'tài liệu', mau: '#9A5B2C', nhom: 'tep', dieuKien: can, bao: t => bao(t, 6000), xoa: xoaNhieu });

  // ---------- đăng nhập ----------
  function veTK() {
    $('oDN').classList.toggle('hidden', !!USER);
    $('taiKhoan').innerHTML = USER ? `👩‍🏫 ${esc(anEmail(USER.email))} <button type="button" id="dangXuat">Đăng xuất</button>` : '';
    if (USER) $('dangXuat').onclick = async () => { await KHO.dangXuat(); USER = null; CH = chuan(null); localStorage.removeItem(LK); veTK(); ve(); };
  }
  $('fDN').onsubmit = async e => {
    e.preventDefault(); const b = $('fDN').querySelector('button'); b.disabled = true; $('dnKq').innerHTML = '';
    try { USER = await KHO.dangNhap($('dnEmail').value, $('dnMk').value); $('dnMk').value = ''; await taiMang(); veTK(); ve(); bao('Chào cô! Mời cô mở tủ sách.'); }
    catch (er) { $('dnKq').innerHTML = `<div class="loi">${esc(er.message)}</div>`; }
    b.disabled = false;
  };

  (async function batDau() {
    ve();
    const pCl = fetch('claude.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).then(d => { CLAUDE = Array.isArray(d) ? d : d.tep || []; }).catch(() => { });
    try { USER = KHO ? await Promise.race([KHO.user(), new Promise((_, no) => setTimeout(() => no(new Error('chậm')), 8000))]) : null; } catch (e) { USER = null; }
    if (!USER) CH = chuan(null);
    await Promise.all([pCl, taiMang()]);
    veTK(); ve();
  })();
})();
