// NẤC THANG PYTHON: cất file .py trên mạng (kho tệp Supabase của tài khoản ClassLive), thư mục, kéo thả, xoá,
// chạy thử Python ngay trên trình duyệt (Pyodide).
// Danh sách thư mục + file nằm trong dòng cấu hình của cô (TS_KHO.luuCauHinh('nacthang', …)).
// File Claude làm: nằm trong kho GitHub nacthang/claude/, danh sách claude.json (node tools/build_nacthang.mjs).
(function () {
  'use strict';
  const KHO = window.TS_KHO, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const anEmail = e => { const s = String(e || ''), i = s.indexOf('@'); if (i < 1) return s; const t = s.slice(0, i); return (t.length <= 3 ? t[0] + '*' : t.slice(0, 2) + '*' + t.slice(-1)) + s.slice(i); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const LK = 'nacthang_ch', MAX = 5 * 1024 * 1024;
  let CH = docLocal(), CLAUDE = [], USER = null, TMC = localStorage.getItem('nacthang_tm') || '', keo = null, luuT;

  function docLocal() { try { return chuan(JSON.parse(localStorage.getItem(LK))); } catch (e) { return chuan(null); } }
  function chuan(c) { c = c && typeof c === 'object' ? c : {}; return { sua: c.sua || 0, thuMuc: c.thuMuc || [], tep: c.tep || [], claude: c.claude || {} }; }
  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 3500); }
  function dangLam(t) { $('dangLamChu').textContent = t || ''; $('dangLam').classList.toggle('hidden', !t); }

  // ---------- lưu ----------
  function luu(ngay) {
    CH.sua = Date.now(); localStorage.setItem(LK, JSON.stringify(CH));
    clearTimeout(luuT);
    const go = () => USER && KHO.luuCauHinh('nacthang', CH).catch(e => bao('Chưa lưu được lên mạng: ' + e.message, 6000));
    if (ngay) return go(); luuT = setTimeout(go, 400);
  }
  async function taiMang() {
    if (!USER) return;
    try {
      const m = await KHO.layCauHinh('nacthang');
      if (m && (m.sua || 0) >= (CH.sua || 0)) { CH = chuan(m); localStorage.setItem(LK, JSON.stringify(CH)); }
      else if (CH.sua) luu(true);   // máy này có thay đổi mới hơn
    } catch (e) { bao('Chưa đọc được nấc thang trên mạng: ' + e.message, 6000); }
  }

  // ---------- danh sách gộp (file cô + file Claude làm) ----------
  function tatCa() {
    const a = CH.tep.map(t => ({ ...t, cl: false }));
    CLAUDE.forEach(c => { const x = CH.claude[c.file] || {}; if (!x.an) a.push({ id: 'cl:' + c.file, file: c.file, ten: x.ten || c.ten, mota: c.mota || '', nac: c.nac || 0, kb: c.kb, ngay: c.ngay, tm: x.tm || '', url: new URL('claude/' + c.file, location.href).href, cl: true }); });
    return a;
  }
  const tenTM = id => (CH.thuMuc.find(f => f.id === id) || {}).ten;

  function veThuMuc() {
    const a = tatCa(), dem = f => a.filter(f).length;
    if (TMC && !['chua', 'claude'].includes(TMC) && !tenTM(TMC)) TMC = '';
    const chip = (id, nhan, n, cls) => `<button type="button" class="tm ${cls || ''}${TMC === id ? ' chon' : ''}" data-tm="${id}">${nhan}<i>${n}</i></button>`;
    const f = tenTM(TMC);
    $('thuMuc').innerHTML = chip('', '🪜 Tất cả', a.length) + chip('chua', '📄 Chưa xếp', dem(x => !x.tm || !tenTM(x.tm)))
      + CH.thuMuc.map(t => chip(t.id, '📁 ' + esc(t.ten), dem(x => x.tm === t.id))).join('')
      + `<button type="button" class="tm moi" data-moi="1">＋ Thư mục mới</button>`
      + (CLAUDE.length ? `<button type="button" class="tm claude${TMC === 'claude' ? ' chon' : ''}" data-xem="claude">📚 Tham khảo<i>${dem(x => x.cl)}</i></button>` : '')
      + (f ? `<span class="tm-sua"><button type="button" data-doiten="1">✏️ Đổi tên thư mục</button><button type="button" data-xoatm="1">✖ Xoá thư mục</button></span>` : '');
  }

  function ve() {
    veThuMuc();
    const q = $('tim').value.trim().toLowerCase();
    let a = tatCa().filter(x => TMC === '' ? true : TMC === 'chua' ? !x.tm || !tenTM(x.tm) : TMC === 'claude' ? x.cl : x.tm === TMC);
    if (q) a = a.filter(x => (x.ten + ' ' + (x.mota || '')).toLowerCase().includes(q));
    const sx = $('sapXep').value, ab = (x, y) => x.ten.localeCompare(y.ten, 'vi');
    a.sort(sx === 'ten' ? ab : sx === 'nac' ? (x, y) => (x.nac || 99) - (y.nac || 99) || ab(x, y) : (x, y) => String(y.ngay).localeCompare(String(x.ngay)));
    $('goiY').textContent = USER ? 'Kéo thẻ file thả vào tên thư mục để xếp (hoặc bấm 📁 trên thẻ). Kéo file .py từ máy thả vào trang để tải lên.' : '';
    if (!a.length) {
      $('ds').innerHTML = `<div class="trong-rong"><div class="to">🪜</div><b>${q ? 'Không thấy file nào khớp.' : TMC && TMC !== 'chua' ? 'Thư mục này chưa có file.' : 'Nấc thang còn trống.'}</b>
        <p class="nho">${USER ? 'Bấm ⬆ Tải file .py lên, hoặc kéo file từ máy thả vào đây' + (TMC && tenTM(TMC) ? ' (file sẽ vào thẳng thư mục này)' : '') + '.' : 'Cô đăng nhập để cất file của mình.'}</p></div>`;
      return;
    }
    $('ds').innerHTML = a.map(x => {
      const tm = tenTM(x.tm), ngay = x.ngay ? new Date(x.ngay).toLocaleDateString('vi-VN') : '';
      const tai = x.cl ? x.url : x.url + '?download=' + encodeURIComponent(x.ten + '.py');
      return `<div class="the${x.cl ? ' cl' : ''}" draggable="${USER ? 'true' : 'false'}" data-id="${esc(x.id)}">
        <div class="dau-the"><div class="ic">${x.cl ? "📚" : "🐍"}</div><div><b>${esc(x.ten)}</b>${x.mota ? `<div class="nho">${esc(x.mota)}</div>` : ''}</div></div>
        <div class="huy">${x.nac ? `<span class="nac">🪜 Nấc ${x.nac}</span>` : ''}${x.cl ? '<span class="cl">📚 Tham khảo</span>' : ''}${tm ? `<span>📁 ${esc(tm)}</span>` : ''}${x.kb ? `<span>${x.kb >= 1024 ? (x.kb / 1024).toFixed(1) + ' MB' : x.kb + ' KB'}</span>` : ''}${ngay ? `<span>${ngay}</span>` : ''}</div>
        <div class="tac">
          <a class="nut" href="${esc(tai)}" download="${esc(x.ten)}.py" title="Tải file .py về máy, mở bằng Python / Thonny / IDLE">⬇ Tải về</a>
          <button type="button" class="nut phu" data-chay="1" title="Xem code và chạy thử ngay trên web">▶ Chạy thử</button>
          <button type="button" class="nut phu" data-tac="tm" title="Xếp vào thư mục">📁</button>
          <button type="button" class="nut phu" data-tac="ten" title="Đổi tên">✏️</button>
          <button type="button" class="nut phu" data-tac="xoa" title="Xoá file">🗑</button>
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
    await ThungRac.them(xs.map(x => ({ loai: 'nacthang', ten: x.ten, phu: x.cl ? 'Tham khảo' : '', du: x.cl ? { claude: [x.file] } : { tep: [CH.tep.find(t => t.id === x.id)] } })));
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
    const t = (prompt('Tên mới cho file:', x.ten) || '').trim().replace(/\.py$/i, '').slice(0, 120); if (!t || t === x.ten) return;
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
        await ThungRac.them({ loai: 'nacthang', ten: 'Thư mục “' + f.ten + '”', phu: het ? trong.length + ' file' : 'giữ lại file',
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
    files = [...files]; const sai = files.filter(f => !/\.py$/i.test(f.name)), lon = files.filter(f => f.size > MAX);
    files = files.filter(f => /\.py$/i.test(f.name) && f.size <= MAX);
    if (sai.length) bao('Bỏ qua ' + sai.length + ' file không phải .py.', 5000);
    if (lon.length) bao('File quá lớn (trên 50 MB): ' + lon.map(f => f.name).join(', '), 6000);
    if (!files.length) return;
    const tm = tenTM(TMC) ? TMC : '';
    let xong = 0;
    for (const f of files) {
      dangLam(`Đang tải lên ${xong + 1}/${files.length}: ${f.name}`);
      try {
        const url = await KHO.taiTep(new File([f], f.name, { type: 'text/plain' }), 'python');
        CH.tep.push({ id: uid(), ten: f.name.replace(/\.py$/i, ''), url, kb: Math.max(1, Math.round(f.size / 1024)), tm, ngay: new Date().toISOString() });
        xong++; await luu(true);
      } catch (e) { bao('Chưa tải lên được ' + f.name + ': ' + e.message, 7000); }
    }
    dangLam(''); if (TMC === 'claude') TMC = ''; ve();
    if (xong) bao('Đã cất ' + xong + ' file lên nấc thang' + (tm ? ' (📁 ' + tenTM(tm) + ')' : '') + '.');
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
    if (b.dataset.moi) { if (can()) { const f = taoTM(); if (f) { TMC = f.id; localStorage.setItem('nacthang_tm', TMC); ve(); } } return; }
    if (b.dataset.doiten) { const f = CH.thuMuc.find(x => x.id === TMC); const t = f && (prompt('Tên mới cho thư mục:', f.ten) || '').trim(); if (t) { f.ten = t.slice(0, 60); luu(); ve(); } return; }
    if (b.dataset.xoatm) return xoaThuMuc();
    const v = b.dataset.tm != null ? b.dataset.tm : b.dataset.xem; if (v == null) return;
    TMC = v; localStorage.setItem('nacthang_tm', TMC); ve();
  });
  $('ds').addEventListener('click', e => {
    const c = e.target.closest('[data-chay]'); if (c) return moChay(timX(c.closest('.the').dataset.id));
    const b = e.target.closest('[data-tac]'); if (!b) return; const id = b.closest('.the').dataset.id;
    if (!can()) return;
    ({ tm: () => moMenu(id, b), ten: () => doiTen(id), xoa: () => xoa(id) })[b.dataset.tac]();
  });
  document.addEventListener('click', e => { if (!e.target.closest('#menu') && !e.target.closest('[data-tac=tm]')) $('menu').classList.add('hidden'); });
  $('hop').addEventListener('click', e => { if (e.target === $('hop')) $('hop').classList.add('hidden'); });
  $('tim').oninput = ve; $('sapXep').onchange = () => { localStorage.setItem('nacthang_sx', $('sapXep').value); ve(); };
  $('sapXep').value = localStorage.getItem('nacthang_sx') || 'nac';
  $('nutTai').onclick = () => { if (can()) $('chonFile').click(); };
  $('chonFile').onchange = () => { const f = $('chonFile').files; if (f.length) taiLen(f); $('chonFile').value = ''; };

  // kéo thẻ file → tên thư mục
  $('ds').addEventListener('dragstart', e => { const t = e.target.closest('.the'); if (!t) return; keo = t.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', keo); t.classList.add('dang'); document.body.classList.add('dang-keo'); });
  $('ds').addEventListener('dragend', e => { const t = e.target.closest('.the'); if (t) t.classList.remove('dang'); document.body.classList.remove('dang-keo'); $('thuMuc').querySelectorAll('.tha').forEach(x => x.classList.remove('tha')); setTimeout(() => { keo = null; }, 50); });
  $('thuMuc').addEventListener('dragover', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); $('thuMuc').querySelectorAll('.tha').forEach(x => x !== b && x.classList.remove('tha')); b.classList.add('tha'); });
  $('thuMuc').addEventListener('dragleave', e => { const b = e.target.closest('[data-tm]'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('tha'); });
  $('thuMuc').addEventListener('drop', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); b.classList.remove('tha'); const v = b.dataset.tm; chuyen(keo, v === 'chua' ? '' : v); });
  // kéo file từ máy tính vào trang → tải lên
  let demVao = 0; const laFile = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  addEventListener('dragenter', e => { if (!laFile(e)) return; demVao++; $('thaVao').classList.remove('hidden'); });
  addEventListener('dragleave', e => { if (!laFile(e)) return; if (--demVao <= 0) { demVao = 0; $('thaVao').classList.add('hidden'); } });
  addEventListener('dragover', e => { if (laFile(e)) e.preventDefault(); });
  addEventListener('drop', e => { if (!laFile(e)) return; e.preventDefault(); demVao = 0; $('thaVao').classList.add('hidden'); taiLen(e.dataTransfer.files); });

  // ---------- viết & chạy Python (Pyodide chạy ngay trên trình duyệt) ----------
  const PYO = 'https://cdn.jsdelivr.net/pyodide/v0.27.8/full/';
  let py = null, pyDang = null, dangChay = false, tenChay = '';
  const MAU = '# Viết code Python ở đây rồi bấm ▶ Chạy\nten = input("Em tên là gì? ")\nprint("Chào", ten, "! Cùng leo nấc thang Python nào 🪜")\n';
  function ra(t, cls) { const o = $('ra'); const s = document.createElement('span'); if (cls) s.className = cls; s.textContent = t; o.appendChild(s); o.scrollTop = o.scrollHeight; }
  function napPy() {
    if (py) return Promise.resolve(py);
    if (!pyDang) pyDang = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = PYO + 'pyodide.js';
      s.onload = () => window.loadPyodide({ indexURL: PYO }).then(p => { py = p; ok(p); }, no);
      s.onerror = () => no(new Error('Không tải được Python. Cô kiểm tra mạng rồi thử lại nhé.'));
      document.head.appendChild(s);
    }).catch(e => { pyDang = null; throw e; });
    return pyDang;
  }
  async function moChay(x) {
    tenChay = x ? x.ten : 'bai-moi';
    $('chayTen').textContent = '🐍 ' + (x ? x.ten : 'Bài Python mới');
    $('code').value = x ? '# Đang mở file…' : (localStorage.getItem('nacthang_nhap') || MAU);
    $('ra').textContent = ''; $('chay').classList.remove('hidden'); napPy().catch(() => { });
    if (x) {
      try { const r = await fetch(x.url, { cache: 'no-cache' }); if (!r.ok) throw new Error('lỗi ' + r.status); $('code').value = await r.text(); }
      catch (e) { $('code').value = '# Chưa mở được file: ' + e.message; }
    }
    $('code').focus(); $('code').setSelectionRange(0, 0); $('code').scrollTop = 0;
  }
  async function chay() {
    if (dangChay) return; dangChay = true; $('nutChay').disabled = true; $('ra').textContent = '';
    if (!py) ra('⏳ Đang tải Python (lần đầu mất vài giây)…\n', 'he');
    try {
      const p = await napPy(); $('ra').textContent = '';
      let dong = ''; const g1 = new TextDecoder(), g2 = new TextDecoder();
      const viet = t => { ra(t); const i = t.lastIndexOf('\n'); dong = i < 0 ? dong + t : t.slice(i + 1); };
      p.setStdout({ write: b => { viet(g1.decode(b, { stream: true })); return b.length; } });
      p.setStderr({ write: b => { ra(g2.decode(b, { stream: true }), 'loi-py'); return b.length; } });
      p.setStdin({ stdin: () => { const v = prompt(dong.trim() || 'Nhập giá trị:'); if (v === null) throw new Error('Đã dừng (cô bấm Huỷ ở ô nhập).'); ra(v + '\n', 'nhap'); dong = ''; return v + '\n'; } });
      await p.runPythonAsync('import sys, builtins\nif not hasattr(builtins, "_nt_inp"):\n    builtins._nt_inp = builtins.input\n    def _inp(prompt=""):\n        if prompt: print(prompt, end="", flush=True)\n        return builtins._nt_inp()\n    builtins.input = _inp\n');
      await p.runPythonAsync($('code').value, { globals: p.toPy({ __name__: '__main__' }) });
      ra('\n✔ Chạy xong.\n', 'he');
    } catch (e) {
      const m = String(e && e.message || e), i = m.indexOf('File "<exec>"');
      ra('\n' + (i >= 0 ? m.slice(i).replace(/File "<exec>", line/g, 'Dòng') : m) + '\n', 'loi-py');
    }
    dangChay = false; $('nutChay').disabled = false;
  }
  function tenFile() { return (tenChay || 'bai-python').replace(/\.py$/i, '') + '.py'; }
  $('nutViet').onclick = () => moChay(null);
  $('nutChay').onclick = chay;
  $('nutDung').onclick = () => { $('ra').textContent = ''; };
  $('nutDong').onclick = () => $('chay').classList.add('hidden');
  $('chay').addEventListener('click', e => { if (e.target === $('chay')) $('chay').classList.add('hidden'); });
  $('nutLuuMay').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([$('code').value], { type: 'text/x-python' })); a.download = tenFile(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $('nutCat').onclick = () => {
    if (!can()) return;
    const t = (prompt('Tên file để cất lên nấc thang:', tenChay === 'bai-moi' ? '' : tenChay) || '').trim().replace(/\.py$/i, ''); if (!t) return;
    taiLen([new File([$('code').value], t + '.py', { type: 'text/plain' })]).then(() => $('chay').classList.add('hidden'));
  };
  $('code').addEventListener('keydown', e => {
    const c = $('code');
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); return chay(); }
    if (e.key === 'Tab') { e.preventDefault(); const a = c.selectionStart; c.setRangeText('    ', a, c.selectionEnd, 'end'); }
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      const a = c.selectionStart, dau = c.value.lastIndexOf('\n', a - 1) + 1, dongTr = c.value.slice(dau, a);
      let thut = (dongTr.match(/^\s*/) || [''])[0]; if (/:\s*$/.test(dongTr)) thut += '    ';
      e.preventDefault(); c.setRangeText('\n' + thut, a, c.selectionEnd, 'end');
    }
  });
  $('code').addEventListener('input', () => { if (tenChay === 'bai-moi') localStorage.setItem('nacthang_nhap', $('code').value); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { $('chay').classList.add('hidden'); $('hop').classList.add('hidden'); } });

  // chọn nhiều thẻ → xoá một lần (thanh ở góc màn hình)
  if (window.ThungRac) ThungRac.chon({ nut: document.querySelector('.loc'), hop: () => $('ds'), the: '.the', ma: t => t.dataset.id, nhan: 'file', mau: '#2B6CB0', nhom: 'tep', dieuKien: can, bao: t => bao(t, 6000), xoa: xoaNhieu });

  // ---------- đăng nhập ----------
  function veTK() {
    $('oDN').classList.toggle('hidden', !!USER);
    $('taiKhoan').innerHTML = USER ? `👩‍🏫 ${esc(anEmail(USER.email))} <button type="button" id="dangXuat">Đăng xuất</button>` : '';
    if (USER) $('dangXuat').onclick = async () => { await KHO.dangXuat(); USER = null; CH = chuan(null); localStorage.removeItem(LK); veTK(); ve(); };
  }
  $('fDN').onsubmit = async e => {
    e.preventDefault(); const b = $('fDN').querySelector('button'); b.disabled = true; $('dnKq').innerHTML = '';
    try { USER = await KHO.dangNhap($('dnEmail').value, $('dnMk').value); $('dnMk').value = ''; await taiMang(); veTK(); ve(); bao('Chào cô! Mời cô leo nấc thang.'); }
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
