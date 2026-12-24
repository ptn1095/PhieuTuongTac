// ĐẢO SCRATCH: cất file .sb3 trên mạng (kho tệp Supabase của tài khoản ClassLive), thư mục, kéo thả, xoá.
// Danh sách thư mục + file nằm trong dòng cấu hình của cô (TS_KHO.luuCauHinh('daoscratch', …)).
// File Claude làm: nằm trong kho GitHub daoscratch/claude/, danh sách claude.json (node tools/build_daoscratch.mjs).
(function () {
  'use strict';
  const KHO = window.TS_KHO, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const anEmail = e => { const s = String(e || ''), i = s.indexOf('@'); if (i < 1) return s; const t = s.slice(0, i); return (t.length <= 3 ? t[0] + '*' : t.slice(0, 2) + '*' + t.slice(-1)) + s.slice(i); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const LK = 'daoscratch_ch', MAX = 50 * 1024 * 1024;
  let CH = docLocal(), CLAUDE = [], USER = null, TMC = localStorage.getItem('daoscratch_tm') || '', keo = null, luuT;

  function docLocal() { try { return chuan(JSON.parse(localStorage.getItem(LK))); } catch (e) { return chuan(null); } }
  function chuan(c) { c = c && typeof c === 'object' ? c : {}; return { sua: c.sua || 0, thuMuc: c.thuMuc || [], tep: c.tep || [], claude: c.claude || {}, hsId: c.hsId || '' }; }
  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 3500); }
  function dangLam(t) { $('dangLamChu').textContent = t || ''; $('dangLam').classList.toggle('hidden', !t); }

  // ---------- lưu ----------
  function luu(ngay) {
    CH.sua = Date.now(); localStorage.setItem(LK, JSON.stringify(CH));
    clearTimeout(luuT);
    const go = () => USER && KHO.luuCauHinh('daoscratch', CH).catch(e => bao('Chưa lưu được lên mạng: ' + e.message, 6000));
    dongBoHS();
    if (ngay) return go(); luuT = setTimeout(go, 400);
  }
  // ---------- mục 👀 Cho học sinh xem: danh sách công khai (học sinh mở link không cần đăng nhập) ----------
  let hsDaGhi = null, hsT, hsLai = false;
  const dsHS = () => tatCa().filter(x => x.hs).map(x => ({ k: x.id, ten: x.ten, url: x.url, mota: x.mota || '' }));
  function dongBoHS() {
    clearTimeout(hsT);
    hsT = setTimeout(async () => {
      if (!USER) return;
      const ds = dsHS(), j = JSON.stringify(ds);
      if (j === hsDaGhi || (!CH.hsId && !ds.length)) return;
      try {
        const id = await KHO.ghiCongKhai('daoscratch-hs', '👀 Đảo Scratch – bài cho học sinh xem (máy tự dùng, cô đừng xoá)', { ds, sua: Date.now() });
        hsDaGhi = j; if (id && id !== CH.hsId) { CH.hsId = id; luu(); }
      } catch (e) { bao('Chưa cập nhật được mục Cho học sinh xem: ' + e.message, 6000); }
    }, 600);
  }
  async function idHS() {
    if (CH.hsId) return CH.hsId;
    dangLam('Đang tạo link…');
    try { CH.hsId = await KHO.ghiCongKhai('daoscratch-hs', '👀 Đảo Scratch – bài cho học sinh xem (máy tự dùng, cô đừng xoá)', { ds: dsHS(), sua: Date.now() }); hsDaGhi = JSON.stringify(dsHS()); luu(); }
    catch (e) { bao('Chưa tạo được link: ' + e.message, 6000); }
    dangLam(''); return CH.hsId;
  }
  const linkHS = (id, k) => new URL('hocsinh/', location.href).href + '?d=' + encodeURIComponent(id) + (k ? '&b=' + encodeURIComponent(k) : '');
  async function chepLinkHS(x) {
    if (!can()) return;
    const id = await idHS(); if (!id) return;
    const link = linkHS(id, x && x.id);
    try { await navigator.clipboard.writeText(link); bao(x ? 'Đã chép link “' + x.ten + '” cho học sinh. Học sinh mở ra là bài hiện to, chỉ chơi, không xem khối lệnh, không tải về.' : 'Đã chép link mục Cho học sinh xem. Học sinh mở ra thấy các bài cô đã tích, bấm bài nào là bài đó hiện to để chơi.', 7000); }
    catch (e) { prompt('Cô chép link này gửi học sinh:', link); }
  }
  function tichHS(id, bat) {
    const x = timX(id); if (!x || !can()) return;
    if (x.cl) CH.claude[x.file] = { ...(CH.claude[x.file] || {}), hs: bat ? 1 : 0 };
    else CH.tep.find(t => t.id === x.id).hs = bat ? 1 : 0;
    luu(); ve(); bao(bat ? '👀 Đã thêm “' + x.ten + '” vào mục Cho học sinh xem.' : 'Đã bỏ “' + x.ten + '” khỏi mục Cho học sinh xem.');
  }
  async function taiMang() {
    if (!USER) return;
    try {
      const m = await KHO.layCauHinh('daoscratch');
      if (m && m.hsLai) hsLai = true;   // vừa lấy lại file từ Thùng rác: ghi lại mục Cho học sinh xem
      if (m && (m.sua || 0) >= (CH.sua || 0)) { CH = chuan(m); localStorage.setItem(LK, JSON.stringify(CH)); }
      else if (CH.sua) luu(true);   // máy này có thay đổi mới hơn
    } catch (e) { bao('Chưa đọc được đảo trên mạng: ' + e.message, 6000); }
  }

  // ---------- danh sách gộp (file cô + file Claude làm) ----------
  function tatCa() {
    const a = CH.tep.map(t => ({ ...t, hs: !!t.hs, cl: false }));
    CLAUDE.forEach(c => { const x = CH.claude[c.file] || {}; if (!x.an) a.push({ id: 'cl:' + c.file, file: c.file, ten: x.ten || c.ten, mota: c.mota || '', kb: c.kb, ngay: c.ngay, nhom: c.thumuc || '', tm: x.tm || '', url: new URL('claude/' + c.file, location.href).href, hs: !!x.hs, cl: true }); });
    return a;
  }
  const tenTM = id => (CH.thuMuc.find(f => f.id === id) || {}).ten;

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
    if (TMC && !['chua', 'claude', 'hs'].includes(TMC) && !laTK(TMC) && !tenTM(TMC)) TMC = '';
    const chip = (id, nhan, n, cls) => `<button type="button" class="tm ${cls || ''}${TMC === id ? ' chon' : ''}" data-tm="${id}">${nhan}<i>${n}</i></button>`;
    const f = tenTM(TMC);
    $('thuMuc').innerHTML = chip('', '🏝️ Tất cả', a.length) + chip('chua', '📄 Chưa xếp', dem(x => !x.cl && (!x.tm || !tenTM(x.tm))))
      + CH.thuMuc.map(t => chip(t.id, '📁 ' + esc(t.ten), dem(x => x.tm === t.id))).join('')
      + `<button type="button" class="tm moi" data-moi="1">＋ Thư mục mới</button>`
      + (USER ? chip('hs', '👀 Cho học sinh xem', dem(x => x.hs), 'hs') : '')
      + (CLAUDE.length ? `<button type="button" class="tm claude${TMC === 'claude' || laTK(TMC) ? ' chon' : ''}" data-xem="claude">📚 Tham khảo<i>${dem(x => x.cl)}</i></button>` : '')
      + (TMC === 'claude' || laTK(TMC) ? veNhom(a) : '')
      + (f ? `<span class="tm-sua"><button type="button" data-doiten="1">✏️ Đổi tên thư mục</button><button type="button" data-xoatm="1">✖ Xoá thư mục</button></span>` : '');
  }

  function ve() {
    veThuMuc();
    const q = $('tim').value.trim().toLowerCase();
    let a = tatCa().filter(x => TMC === '' ? true : TMC === 'chua' ? !x.cl && (!x.tm || !tenTM(x.tm)) : TMC === 'hs' ? x.hs : TMC === 'claude' ? x.cl : laTK(TMC) ? x.cl && trongNhom(x, TMC.slice(7)) : x.tm === TMC);
    if (q) a = a.filter(x => (x.ten + ' ' + (x.mota || '')).toLowerCase().includes(q));
    a.sort($('sapXep').value === 'ten' ? (x, y) => x.ten.localeCompare(y.ten, 'vi') : (x, y) => String(y.ngay).localeCompare(String(x.ngay)));
    $('hsBang').classList.toggle('hidden', TMC !== 'hs' || !USER);
    $('goiY').textContent = TMC === 'hs' ? '' : USER ? 'Kéo thẻ file thả vào tên thư mục để xếp (hoặc bấm 📁 trên thẻ). Kéo file .sb3 từ máy thả vào trang để tải lên.' : '';
    if (!a.length) {
      $('ds').innerHTML = `<div class="trong-rong"><div class="to">🏝️</div><b>${q ? 'Không thấy file nào khớp.' : TMC === 'hs' ? 'Chưa có bài nào cho học sinh xem.' : TMC && TMC !== 'chua' ? 'Thư mục này chưa có file.' : 'Đảo còn trống.'}</b>
        <p class="nho">${TMC === 'hs' ? 'Cô bấm 🏝️ Tất cả (hoặc một thư mục), rồi tích ô 👀 Cho HS xem trên bài muốn cho học sinh chơi mẫu.' : USER ? 'Bấm ⬆ Tải file .sb3 lên, hoặc kéo file từ máy thả vào đây' + (TMC && tenTM(TMC) ? ' (file sẽ vào thẳng thư mục này)' : '') + '.' : 'Cô đăng nhập để cất file của mình.'}</p></div>`;
      return;
    }
    $('ds').innerHTML = a.map(x => {
      const tm = tenTM(x.tm), ngay = x.ngay ? new Date(x.ngay).toLocaleDateString('vi-VN') : '';
      const tai = x.cl ? x.url : x.url + '?download=' + encodeURIComponent(x.ten + '.sb3');
      return `<div class="the${x.cl ? ' cl' : ''}" draggable="${USER ? 'true' : 'false'}" data-id="${esc(x.id)}">
        <div class="dau-the"><div class="ic">${x.cl ? "📚" : "🐱"}</div><div><b>${esc(x.ten)}</b>${x.mota ? `<div class="nho">${esc(x.mota)}</div>` : ''}</div></div>
        ${USER ? `<label class="hs-tich${x.hs ? ' bat' : ''}" title="Tích để bài này hiện trong mục 👀 Cho học sinh xem (học sinh chỉ chơi, không xem khối lệnh, không tải về)"><input type="checkbox" data-hs="1"${x.hs ? ' checked' : ''}> 👀 Cho HS xem</label>` : ''}
        <div class="huy">${x.cl ? '<span class="cl">📚 Tham khảo</span>' : ''}${tm ? `<span>📁 ${esc(tm)}</span>` : ''}${x.kb ? `<span>${x.kb >= 1024 ? (x.kb / 1024).toFixed(1) + ' MB' : x.kb + ' KB'}</span>` : ''}${ngay ? `<span>${ngay}</span>` : ''}</div>
        <div class="tac">
          <a class="nut" href="${esc(tai)}" download="${esc(x.ten)}.${x.cl && /\.sb2$/i.test(x.file) ? 'sb2' : 'sb3'}" title="Tải file về máy, mở bằng Scratch">⬇ Tải về</a>
          <button type="button" class="nut xanh" data-tac="chay" title="Mở to ngay trên trang để chạy thử">▶ Mở</button>
          <button type="button" class="nut phu mui" data-tac="them" title="Thêm: xếp thư mục, đổi tên, chia sẻ, xoá" aria-label="Thêm">▾</button>
        </div></div>`;
    }).join('');
  }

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
    const ten = (prompt('Tên thư mục mới (ví dụ: Lớp 4 – Chủ đề 5, Trò chơi, Bài mẫu…):') || '').trim().slice(0, 60); if (!ten) return null;
    const f = { id: uid(), ten }; CH.thuMuc.push(f); luu(); return f;
  }
  // xoá = chuyển vào Thùng rác chung (giữ 90 ngày); tệp vẫn nằm trên kho cho tới khi xoá hẳn
  async function xoaNhieu(ids) {
    const xs = ids.map(timX).filter(Boolean); if (!xs.length) return;
    await ThungRac.them(xs.map(x => ({ loai: 'daoscratch', ten: x.ten, phu: x.cl ? 'Tham khảo' : '', du: x.cl ? { claude: [x.file] } : { tep: [CH.tep.find(t => t.id === x.id)] } })));
    xs.filter(x => x.cl).forEach(x => { CH.claude[x.file] = { ...(CH.claude[x.file] || {}), an: 1 }; });
    CH.tep = CH.tep.filter(t => !xs.some(x => x.id === t.id));
    await luu(true); ve(); bao('Đã chuyển ' + (xs.length > 1 ? xs.length + ' file' : '“' + xs[0].ten + '”') + ' vào 🗑 Thùng rác. ' + ThungRac.cau(), 5000);
  }
  async function xoa(id) {
    const x = timX(id); if (!x || !confirm('Chuyển “' + x.ten + '” vào Thùng rác?\n' + ThungRac.cau())) return;
    dangLam('Đang xoá…');
    try { await xoaNhieu([id]); } catch (e) { bao('Chưa xoá được: ' + e.message, 6000); }
    dangLam('');
  }
  function doiTen(id) {
    const x = timX(id); if (!x) return;
    const t = (prompt('Tên mới cho file:', x.ten) || '').trim().replace(/\.sb3$/i, '').slice(0, 120); if (!t || t === x.ten) return;
    if (x.cl) CH.claude[x.file] = { ...(CH.claude[x.file] || {}), ten: t }; else CH.tep.find(f => f.id === id).ten = t;
    luu(); ve();
  }
  function xoaThuMuc() {
    const f = CH.thuMuc.find(t => t.id === TMC); if (!f) return;
    const trong = tatCa().filter(x => x.tm === f.id);
    $('hopTrong').innerHTML = `<h2>✖ Xoá thư mục “${esc(f.ten)}”</h2><p>Thư mục có <b>${trong.length}</b> file.</p>
      <div class="hang"><button class="nut" data-x="giu">Xoá thư mục, giữ file<br>(file về mục Chưa xếp)</button>${trong.length ? '<button class="nut do" data-x="het">Xoá cả thư mục và file</button>' : ''}<button class="nut phu" data-x="">Thôi</button></div>
      <p class="nho">${ThungRac.cau()}</p>`;
    $('hop').classList.remove('hidden');
    $('hopTrong').onclick = async e => {
      const b = e.target.closest('[data-x]'); if (!b) return; $('hop').classList.add('hidden');
      if (!b.dataset.x) return;
      const het = b.dataset.x === 'het', rieng = trong.filter(x => !x.cl), cl = trong.filter(x => x.cl);
      dangLam('Đang xoá…');
      try {
        await ThungRac.them({ loai: 'daoscratch', ten: 'Thư mục “' + f.ten + '”', phu: het ? trong.length + ' file' : 'giữ lại file',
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
    files = [...files]; const sai = files.filter(f => !/\.sb3$/i.test(f.name)), lon = files.filter(f => f.size > MAX);
    files = files.filter(f => /\.sb3$/i.test(f.name) && f.size <= MAX);
    if (sai.length) bao('Bỏ qua ' + sai.length + ' file không phải .sb3.', 5000);
    if (lon.length) bao('File quá lớn (trên 50 MB): ' + lon.map(f => f.name).join(', '), 6000);
    if (!files.length) return;
    const tm = tenTM(TMC) ? TMC : '';
    let xong = 0;
    for (const f of files) {
      dangLam(`Đang tải lên ${xong + 1}/${files.length}: ${f.name}`);
      try {
        const url = await KHO.taiTep(new File([f], f.name, { type: 'application/x.scratch.sb3' }), 'scratch');
        CH.tep.push({ id: uid(), ten: f.name.replace(/\.sb3$/i, ''), url, kb: Math.max(1, Math.round(f.size / 1024)), tm, ngay: new Date().toISOString() });
        xong++; await luu(true);
      } catch (e) { bao('Chưa tải lên được ' + f.name + ': ' + e.message, 7000); }
    }
    dangLam(''); if (TMC === 'claude' || laTK(TMC)) TMC = ''; ve();
    if (xong) bao('Đã cất ' + xong + ' file lên đảo' + (tm ? ' (📁 ' + tenTM(tm) + ')' : '') + '.');
  }
  function datViTri(m, nut) {
    const r = nut.getBoundingClientRect();
    m.style.left = Math.max(scrollX + 8, Math.min(r.right + scrollX - 230, scrollX + innerWidth - 240)) + 'px'; m.style.top = (r.bottom + scrollY + 6) + 'px';
  }
  function moThem(id, nut) {
    const x = timX(id), m = $('menu');
    m.innerHTML = `<b>${esc(x.ten)}</b>`
      + (x.hs ? '<button type="button" data-v="hs">🎮 Link cho học sinh (chỉ chơi)</button>' : '')
      + '<button type="button" data-v="chiase">🔗 Chia sẻ</button>'
      + '<button type="button" data-v="tm">📁 Xếp vào thư mục…</button>'
      + '<button type="button" data-v="ten">✏️ Đổi tên</button>'
      + `<button type="button" data-v="xoa" class="do">🗑 ${x.cl ? 'Bỏ khỏi đảo' : 'Xoá'}</button>`;
    datViTri(m, nut); m.classList.remove('hidden');
    m.onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b) return; m.classList.add('hidden');
      const v = b.dataset.v;
      if (v === 'chiase') return chiaSe(x);
      if (v === 'hs') return chepLinkHS(x);
      if (!can()) return;
      if (v === 'tm') return moMenu(id, nut);
      if (v === 'ten') return doiTen(id);
      if (v === 'xoa') return xoa(id);
    };
  }
  function moMenu(id, nut) {
    const x = timX(id), m = $('menu');
    m.innerHTML = '<b>Xếp vào thư mục</b>' + CH.thuMuc.map(f => `<button type="button" data-v="${f.id}"${x.tm === f.id ? ' class="chon"' : ''}>📁 ${esc(f.ten)}</button>`).join('')
      + (x.tm ? '<button type="button" data-v="">↩ Bỏ khỏi thư mục</button>' : '') + '<button type="button" data-v="+">＋ Thư mục mới…</button>';
    datViTri(m, nut); m.classList.remove('hidden');
    m.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; m.classList.add('hidden'); let v = b.dataset.v; if (v === '+') { const f = taoTM(); if (!f) return; v = f.id; } chuyen(id, v); };
  }

  // ---------- khung xem: mở to file ngay trên trang; ✏️ Sửa mở thẳng phần lập trình ----------
  // TurboWarp không cho đặt phần lập trình (editor) bên trong trang khác, nên ✏️ Sửa mở một cửa sổ riêng,
  // gọn (không thanh địa chỉ, dấu trang), vào thẳng phần khối lệnh.
  let XEM = null;
  const TW = 'https://turbowarp.org/';
  const thamSo = x => 'project_url=' + encodeURIComponent(x.url) + '&project_title=' + encodeURIComponent(x.ten);
  function moXem(x) {
    if (!x) return;
    XEM = x;
    $('xemTen').textContent = x.ten;
    $('xemTai').href = x.cl ? x.url : x.url + '?download=' + encodeURIComponent(x.ten + '.sb3');
    $('xemTai').download = x.ten + '.' + (x.cl && /\.sb2$/i.test(x.file) ? 'sb2' : 'sb3');
    $('xemKhung').src = TW + 'embed?' + thamSo(x) + '&addons=pause,remove-curved-stage-border&fullscreen-background=%23101828';
    $('xem').classList.remove('hidden'); document.body.classList.add('dang-xem');
    $('xemDong').focus();
  }
  function dongXem() {
    if (!XEM) return;
    XEM = null; $('xemKhung').src = 'about:blank';
    if (location.search.includes('mo=')) history.replaceState(null, '', location.pathname);
    $('xem').classList.add('hidden'); document.body.classList.remove('dang-xem');
  }
  function moSua() {
    if (!XEM) return;
    const w = Math.min(screen.availWidth, 1600), h = screen.availHeight;
    const cs = window.open(TW + 'editor?' + thamSo(XEM), 'daoscratch_sua',
      `popup=yes,width=${w},height=${h},left=${Math.round((screen.availWidth - w) / 2)},top=0`);
    if (cs) { cs.focus(); dongXem(); }
    else bao('Trình duyệt đang chặn cửa sổ mới. Cô bấm cho phép cửa sổ bật lên (popup) rồi bấm ✏️ Sửa lại nhé.', 7000);
  }
  // ---------- chia sẻ: đường link mở thẳng khung xem của bài ----------
  const nguonHop = u => { try { const h = new URL(u, location.href); return (h.href.startsWith(new URL('claude/', location.href).href) || (h.protocol === 'https:' && /\.supabase\.co$/.test(h.hostname))); } catch (e) { return false; } };
  const linkChiaSe = x => location.origin + location.pathname + '?mo=' + encodeURIComponent(x.url) + '&ten=' + encodeURIComponent(x.ten);
  async function chiaSe(x) {
    if (!x) return;
    const link = linkChiaSe(x);
    try { await navigator.clipboard.writeText(link); bao('Đã chép link “' + x.ten + '”. Cô dán (Ctrl+V) gửi học sinh, mở ra là thấy bài hiện to luôn.', 6000); }
    catch (e) { prompt('Cô chép link này để gửi:', link); }
  }
  $('xemChiaSe').onclick = () => chiaSe(XEM);
  (function moTuLink() {
    const q = new URLSearchParams(location.search), u = q.get('mo');
    if (!u || !nguonHop(u)) return;
    const ten = (q.get('ten') || 'Bài Scratch').slice(0, 150);
    moXem({ id: 'link', url: u, ten, cl: !/\.supabase\.co/.test(u), file: u.split('/').pop() });
  })();
  $('xemDong').onclick = dongXem;
  $('xemSua').onclick = moSua;
  $('xem').addEventListener('click', e => { if (e.target === $('xem')) dongXem(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && XEM) dongXem(); });

  // ---------- sự kiện ----------
  $('thuMuc').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.moi) { if (can()) { const f = taoTM(); if (f) { TMC = f.id; localStorage.setItem('daoscratch_tm', TMC); ve(); } } return; }
    if (b.dataset.doiten) { const f = CH.thuMuc.find(x => x.id === TMC); const t = f && (prompt('Tên mới cho thư mục:', f.ten) || '').trim(); if (t) { f.ten = t.slice(0, 60); luu(); ve(); } return; }
    if (b.dataset.xoatm) return xoaThuMuc();
    const v = b.dataset.tm != null ? b.dataset.tm : b.dataset.xem; if (v == null) return;
    TMC = v; localStorage.setItem('daoscratch_tm', TMC); ve();
  });
  $('ds').addEventListener('click', e => {
    const b = e.target.closest('[data-tac]'); if (!b) return; const id = b.closest('.the').dataset.id;
    if (b.dataset.tac === 'chay') return moXem(timX(id));
    if (b.dataset.tac === 'them') return moThem(id, b);
  });
  $('ds').addEventListener('change', e => { const c = e.target.closest('[data-hs]'); if (c) tichHS(c.closest('.the').dataset.id, c.checked); });
  $('hsChep').onclick = () => chepLinkHS(null);
  $('hsMo').onclick = async () => { const id = await idHS(); if (id) open(linkHS(id), '_blank', 'noopener'); };
  document.addEventListener('click', e => { if (!e.target.closest('#menu') && !e.target.closest('[data-tac=them]')) $('menu').classList.add('hidden'); });
  $('hop').addEventListener('click', e => { if (e.target === $('hop')) $('hop').classList.add('hidden'); });
  $('tim').oninput = ve; $('sapXep').onchange = () => { localStorage.setItem('daoscratch_sx', $('sapXep').value); ve(); };
  $('sapXep').value = localStorage.getItem('daoscratch_sx') || 'moi';
  $('nutTai').onclick = () => { if (can()) $('chonFile').click(); };
  $('chonFile').onchange = () => { const f = $('chonFile').files; if (f.length) taiLen(f); $('chonFile').value = ''; };

  // kéo thẻ file → tên thư mục
  $('ds').addEventListener('dragstart', e => { const t = e.target.closest('.the'); if (!t) return; keo = t.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', keo); t.classList.add('dang'); document.body.classList.add('dang-keo'); });
  $('ds').addEventListener('dragend', e => { const t = e.target.closest('.the'); if (t) t.classList.remove('dang'); document.body.classList.remove('dang-keo'); $('thuMuc').querySelectorAll('.tha').forEach(x => x.classList.remove('tha')); setTimeout(() => { keo = null; }, 50); });
  $('thuMuc').addEventListener('dragover', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); $('thuMuc').querySelectorAll('.tha').forEach(x => x !== b && x.classList.remove('tha')); b.classList.add('tha'); });
  $('thuMuc').addEventListener('dragleave', e => { const b = e.target.closest('[data-tm]'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('tha'); });
  $('thuMuc').addEventListener('drop', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); b.classList.remove('tha'); const v = b.dataset.tm; if (v === 'hs') return tichHS(keo, true); chuyen(keo, v === 'chua' ? '' : v); });
  // kéo file từ máy tính vào trang → tải lên
  let demVao = 0; const laFile = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  addEventListener('dragenter', e => { if (!laFile(e)) return; demVao++; $('thaVao').classList.remove('hidden'); });
  addEventListener('dragleave', e => { if (!laFile(e)) return; if (--demVao <= 0) { demVao = 0; $('thaVao').classList.add('hidden'); } });
  addEventListener('dragover', e => { if (laFile(e)) e.preventDefault(); });
  addEventListener('drop', e => { if (!laFile(e)) return; e.preventDefault(); demVao = 0; $('thaVao').classList.add('hidden'); taiLen(e.dataTransfer.files); });

  // chọn nhiều thẻ → xoá một lần (thanh ở góc màn hình)
  if (window.ThungRac) ThungRac.chon({ nut: document.querySelector('.loc'), hop: () => $('ds'), the: '.the', ma: t => t.dataset.id, nhan: 'file', mau: '#1279B8', nhom: 'tep', dieuKien: can, bao: t => bao(t, 6000), xoa: xoaNhieu });

  // ---------- đăng nhập ----------
  function veTK() {
    $('oDN').classList.toggle('hidden', !!USER);
    $('taiKhoan').innerHTML = USER ? `👩‍🏫 ${esc(anEmail(USER.email))} <button type="button" id="dangXuat">Đăng xuất</button>` : '';
    if (USER) $('dangXuat').onclick = async () => { await KHO.dangXuat(); USER = null; CH = chuan(null); localStorage.removeItem(LK); veTK(); ve(); };
  }
  $('fDN').onsubmit = async e => {
    e.preventDefault(); const b = $('fDN').querySelector('button'); b.disabled = true; $('dnKq').innerHTML = '';
    try { USER = await KHO.dangNhap($('dnEmail').value, $('dnMk').value); $('dnMk').value = ''; await taiMang(); veTK(); ve(); bao('Chào cô! Đảo đã mở.'); }
    catch (er) { $('dnKq').innerHTML = `<div class="loi">${esc(er.message)}</div>`; }
    b.disabled = false;
  };

  (async function batDau() {
    ve();
    const pCl = fetch('claude.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).then(d => { CLAUDE = Array.isArray(d) ? d : d.tep || []; }).catch(() => { });
    try { USER = KHO ? await Promise.race([KHO.user(), new Promise((_, no) => setTimeout(() => no(new Error('chậm')), 8000))]) : null; } catch (e) { USER = null; }
    if (!USER) CH = chuan(null);
    await Promise.all([pCl, taiMang()]);
    if (USER && hsLai) luu(true);
    veTK(); ve();
  })();
})();
