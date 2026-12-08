// TRANG LÀM VIỆC: tải file, hộp theme, danh sách slide, sửa, trình chiếu, in, xuất PowerPoint.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const TH = window.TS_THEMES, RD = window.TS_RENDER, IC = window.TS_ICONS, PS = window.TS_PARSE;
  const KEY = 'taoslide_baidang';
  let deck = null, themeId = 'hocduong', editIdx = -1, showIdx = 0, iconFor = -1;

  // phông chữ của mọi theme (đều có bộ dấu tiếng Việt)
  $('fontLink').href = TH.fontUrl(TH.list);

  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 3500); }
  function dangLam(t) { $('dangLamChu').textContent = t || ''; $('dangLam').classList.toggle('hidden', !t); }
  function luu() { try { localStorage.setItem(KEY, JSON.stringify({ deck, themeId })); } catch (e) { /* ảnh quá lớn thì thôi không lưu */ } }
  const theme = () => TH.byId(themeId);

  // ---------- Bước 1: đọc file ----------
  async function docFile(f) {
    if (!f) return;
    if (/\.doc$/i.test(f.name)) { bao('File .doc (Word cũ) chưa đọc được. Cô mở file trong Word → Lưu thành → chọn .docx rồi thử lại nhé.', 7000); return; }
    dangLam('Đang đọc ' + f.name + '…');
    try {
      const opt = { mode: $('cheDo').value, fileName: f.name.replace(/\.[^.]+$/, '') };
      if (/\.docx$/i.test(f.name)) deck = await PS.fromDocx(await f.arrayBuffer(), opt);
      else if (/\.pdf$/i.test(f.name)) deck = await window.TS_NGUON.fromPdf(await f.arrayBuffer(), opt, (i, n) => dangLam(`Đang đọc PDF… trang ${i}/${n}`));
      else if (/\.html?$/i.test(f.name)) deck = window.TS_NGUON.fromHtml(await f.text(), Object.assign({ web: true }, opt));
      else deck = PS.fromText(await f.text(), opt);
      batDau();
    } catch (e) {
      console.error(e);
      if (e && e.message === 'scan') bao('File PDF này là ảnh chụp/scan nên chưa đọc được chữ. Cô dùng file Word hoặc PDF xuất từ Word nhé.', 9000);
      else if (e && e.name === 'PasswordException') bao('File PDF có mật khẩu, cô bỏ mật khẩu rồi thử lại nhé.', 7000);
      else bao('Chưa đọc được file này. Cô kiểm tra lại đúng file Word (.docx) hoặc PDF nhé.', 6000);
    }
    dangLam('');
  }
  $('file').onchange = e => docFile(e.target.files[0]);
  const tha = $('tha');
  ['dragenter', 'dragover'].forEach(ev => tha.addEventListener(ev, e => { e.preventDefault(); tha.classList.add('keo'); }));
  ['dragleave', 'drop'].forEach(ev => tha.addEventListener(ev, e => { e.preventDefault(); tha.classList.remove('keo'); }));
  tha.addEventListener('drop', e => docFile(e.dataTransfer.files[0]));
  tha.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } });
  // dán: giữ định dạng (đề mục, gạch đầu dòng, bảng) nếu có
  let danHtml = '', danText = '';
  $('dan').addEventListener('paste', e => {
    const h = e.clipboardData && e.clipboardData.getData('text/html');
    if (h && /<(h\d|li|table|p|div)\b/i.test(h)) {
      e.preventDefault();
      danHtml = h; danText = e.clipboardData.getData('text/plain') || new DOMParser().parseFromString(h, 'text/html').body.innerText;
      $('dan').value = danText;
      $('danGhi').textContent = '✓ Đã giữ định dạng của nội dung dán (đề mục, gạch đầu dòng, bảng).';
    } else { danHtml = ''; $('danGhi').textContent = ''; }
  });
  $('taoDan').onclick = () => {
    const t = $('dan').value.trim(); if (!t) return bao('Cô dán nội dung vào ô trước nhé.');
    const opt = { mode: $('cheDo').value };
    deck = danHtml && t === danText.trim() ? window.TS_NGUON.fromHtml(danHtml, opt) : PS.fromText(t, opt);
    batDau();
  };
  // link trang web
  async function layLink() {
    const u = $('link').value.trim(); if (!u) return bao('Cô dán link vào ô trước nhé.');
    dangLam('Đang đọc trang web…');
    try { deck = await window.TS_NGUON.fromUrl(u, { mode: $('cheDo').value }); await batDau(); }
    catch (e) {
      console.error(e);
      if (e && e.message === 'pdf-link') bao('Đây là link file PDF: cô tải file về máy rồi bấm chọn file nhé.', 8000);
      else { bao('Trang này không cho đọc tự động. Cô bôi đen nội dung trên trang → Copy → dán vào ô "dán nội dung" nhé.', 10000); $('hopDan').open = true; }
    }
    dangLam('');
  }
  $('layLink').onclick = layLink;
  $('link').addEventListener('keydown', e => { if (e.key === 'Enter') layLink(); });
  $('moLai').onclick = () => {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.deck) { deck = d.deck; themeId = d.themeId || themeId; batDau(true); return; } } catch (e) { }
    bao('Chưa có bài nào làm dở trên máy này.');
  };
  $('moiFile').onclick = () => { $('buoc2').classList.add('hidden'); $('buoc1').classList.remove('hidden'); $('file').value = ''; };

  async function batDau(giuTheme) {
    if (!deck || !deck.slides.length) return bao('Không tìm thấy nội dung trong file.');
    if (!giuTheme) themeId = goiYTheme(deck);
    $('buoc1').classList.add('hidden'); $('buoc2').classList.remove('hidden');
    $('tenBai').textContent = deck.title + ' · ' + deck.slides.length + ' slide';
    await document.fonts.ready;
    veTheme(); veDS(); luu();
    bao('Đã tạo ' + deck.slides.length + ' slide. Cô chọn phong cách trong Hộp theme nhé!');
  }
  // gợi ý theme theo môn học
  function goiYTheme(d) {
    const t = IC.boDau(d.title + ' ' + d.slides.slice(0, 6).map(s => s.title).join(' '));
    if (/tin hoc|may tinh|lap trinh|scratch|internet|cong nghe/.test(t)) return 'neon';
    if (/lich su|dia li|que huong|viet nam|dan toc/.test(t)) return 'honviet';
    if (/khoa hoc|tu nhien|thuc vat|cay|moi truong/.test(t)) return 'thiennhien';
    if (/van|tieng viet|tho|truyen/.test(t)) return 'voli';
    if (/toan/.test(t)) return 'bangphan';
    return 'hocduong';
  }

  // ---------- Vẽ ----------
  function newCtx() { return { used: {}, docTitle: deck.title, kicker: deck.ga ? 'Bài học hôm nay' : 'Bài giảng' }; }
  function mkSlide(s, i, th, ctx, scale) {
    const w = document.createElement('div');
    w.innerHTML = RD.slideHTML(s, th, i, ctx);
    const el = w.firstChild;
    if (scale) el.style.transform = `scale(${scale})`;
    return el;
  }
  function veTheme() {
    const box = $('dsTheme'); box.innerHTML = '';
    const cover = deck.slides[0];
    TH.list.forEach(th => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'th-the' + (th.id === themeId ? ' chon' : '');
      b.innerHTML = `<div class="nho-sl"></div><b>${RD.esc(th.ten)}</b><span>${RD.esc(th.mo)}</span>`;
      const c = JSON.parse(JSON.stringify(cover));
      b.firstChild.appendChild(mkSlide(c, 0, th, newCtx()));
      requestAnimationFrame(() => RD.fit(b.firstChild));
      b.onclick = () => { themeId = th.id; box.querySelectorAll('.th-the').forEach(x => x.classList.toggle('chon', x === b)); veDS(); luu(); };
      box.appendChild(b);
    });
  }
  const KIEU = { bullets: 'Gạch đầu dòng', cards: 'Thẻ có hình', steps: 'Các bước (mũi tên)', cycle: 'Chu trình (vòng)', questions: 'Câu hỏi', agenda: 'Mục lục đánh số', definition: 'Khái niệm (khung)', compare: 'So sánh 2 cột', chart: 'Biểu đồ', stats: 'Số liệu lớn', timeline: 'Trục thời gian', table: 'Bảng', quiz: 'Trắc nghiệm', image: 'Ảnh lớn', section: 'Trang mục lớn', cover: 'Trang bìa', end: 'Trang kết' };
  const DOI_DUOC = ['bullets', 'cards', 'steps', 'cycle', 'questions', 'agenda'];
  function veDS() {
    const box = $('dsSlide'); box.innerHTML = '';
    const th = theme(), ctx = newCtx();
    deck.slides.forEach((s, i) => {
      const k = document.createElement('div'); k.className = 'khung';
      const xem = document.createElement('div'); xem.className = 'xem'; xem.title = 'Bấm để phóng to và sửa';
      k.appendChild(xem);
      const opts = (DOI_DUOC.includes(s.type) ? DOI_DUOC : [s.type, ...(texts(s).length ? ['bullets'] : [])]).map(t => `<option value="${t}"${t === s.type ? ' selected' : ''}>${KIEU[t] || t}</option>`).join('');
      const cc = document.createElement('div'); cc.className = 'cc';
      cc.innerHTML = `<span class="so">${i + 1}</span><select title="Kiểu trình bày">${opts}</select><button type="button" data-a="hinh" title="Đổi hình minh hoạ">🖼 Hình</button><button type="button" data-a="len" title="Lên">▲</button><button type="button" data-a="xuong" title="Xuống">▼</button><button type="button" data-a="nhan" title="Nhân đôi">⧉</button><button type="button" data-a="xoa" class="xoa" title="Xoá slide">✕</button>`;
      k.appendChild(cc); box.appendChild(k);
      const el = mkSlide(s, i, th, ctx);
      xem.appendChild(el);
      xem.onclick = () => moSua(i);
      cc.querySelector('select').onchange = e => { deck.slides[i] = doiKieu(s, e.target.value); veDS(); luu(); };
      cc.onclick = e => {
        const a = e.target.dataset && e.target.dataset.a; if (!a) return;
        if (a === 'xoa') { if (deck.slides.length > 1) deck.slides.splice(i, 1); }
        else if (a === 'len' && i > 0) [deck.slides[i - 1], deck.slides[i]] = [deck.slides[i], deck.slides[i - 1]];
        else if (a === 'xuong' && i < deck.slides.length - 1) [deck.slides[i + 1], deck.slides[i]] = [deck.slides[i], deck.slides[i + 1]];
        else if (a === 'nhan') deck.slides.splice(i + 1, 0, JSON.parse(JSON.stringify(s)));
        else if (a === 'hinh') return moKho(i);
        else return;
        veDS(); luu();
      };
    });
    const them = document.createElement('button'); them.type = 'button'; them.className = 'them'; them.textContent = '＋ Thêm slide';
    them.onclick = () => { deck.slides.splice(deck.slides.length - 1, 0, { type: 'bullets', title: 'Tiêu đề mới', items: [{ t: 'Ý thứ nhất', d: 0 }, { t: 'Ý thứ hai', d: 0 }] }); veDS(); luu(); moSua(deck.slides.length - 2); };
    box.appendChild(them);
    $('tenBai').textContent = deck.title + ' · ' + deck.slides.length + ' slide';
    requestAnimationFrame(() => box.querySelectorAll('.xem').forEach(x => { const sc = x.clientWidth / RD.W; const sl = x.firstChild; sl.style.transform = `scale(${sc})`; RD.fit(sl); }));
  }

  // ---------- Đổi kiểu ----------
  function texts(s) {
    if (s.items) return s.items.map(x => typeof x === 'string' ? x : x.t);
    if (s.cards) return s.cards.map(c => c.s ? c.t + ': ' + c.s : c.t);
    if (s.steps) return s.steps.slice();
    if (s.def) return [s.def];
    if (s.timeline) return s.timeline.map(e => e.time + ': ' + e.text);
    if (s.stats) return s.stats.map(x => x.label + ': ' + x.num + x.unit);
    if (s.left) return [s.left.title + ':', ...s.left.items, s.right.title + ':', ...s.right.items];
    if (s.quiz) return [s.quiz.q, ...s.quiz.opts.map((o, i) => 'ABCD'[i] + '. ' + o)];
    if (s.chart) return s.chart.labels.map((l, i) => l + ': ' + s.chart.series[0].values[i] + (s.chart.unit || ''));
    if (s.table) return s.table.rows.map(r => r.join(' – '));
    return [];
  }
  function doiKieu(s, t) {
    const L = texts(s), base = { type: t, title: s.title, lead: s.lead || '', img: s.img, icon: s.icon };
    if (t === 'bullets') return Object.assign(base, { items: s.items && s.items[0] && s.items[0].t != null ? s.items : L.map(x => ({ t: x, d: 0 })) });
    if (t === 'cards') return Object.assign(base, { cards: L.slice(0, 6).map(x => { const m = x.match(/^([^:]{2,40}):\s*(.+)$/); return m ? { t: m[1], s: m[2] } : { t: x }; }) });
    if (t === 'steps' || t === 'cycle') return Object.assign(base, { steps: L.slice(0, 7) });
    if (t === 'questions' || t === 'agenda') return Object.assign(base, { items: L.slice(0, 8) });
    return s;
  }

  // ---------- Sửa ----------
  function setPath(o, path, v) {
    const ks = path.split('.'); let c = o;
    for (let i = 0; i < ks.length - 1; i++) c = c[ks[i]];
    c[ks[ks.length - 1]] = v;
  }
  function moSua(i) {
    editIdx = i;
    const s = deck.slides[i], v = $('suaVung');
    const sc = Math.min((innerWidth - 40) / RD.W, (innerHeight - 170) / RD.H);
    v.style.width = RD.W * sc + 'px'; v.style.height = RD.H * sc + 'px';
    v.innerHTML = '';
    const el = mkSlide(s, i, theme(), newCtx(), sc);
    v.appendChild(el); RD.fit(el);
    el.querySelectorAll('[data-ed]').forEach(x => {
      x.contentEditable = 'plaintext-only';
      if (x.contentEditable !== 'plaintext-only') x.contentEditable = 'true';
      x.spellcheck = false;
      x.addEventListener('blur', () => { const val = x.innerText.replace(/\s+/g, ' ').trim(); setPath(s, x.dataset.ed, val); if (x.dataset.ed === 'def') s.term = s.term && val.includes(s.term) ? s.term : ''; if (i === 0 && x.dataset.ed === 'title') deck.title = val; luu(); });
      x.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); x.blur(); } e.stopPropagation(); });
    });
    $('ghiChu').value = s.note || '';
    $('ghiChu').oninput = () => { s.note = $('ghiChu').value; luu(); };
    $('sua').classList.remove('hidden');
  }
  function dongSua() { if (document.activeElement) document.activeElement.blur(); $('sua').classList.add('hidden'); editIdx = -1; veDS(); if (iconFor < 0) veTheme(); }
  $('suaXong').onclick = dongSua;
  $('suaTruoc').onclick = () => { document.activeElement.blur(); if (editIdx > 0) moSua(editIdx - 1); };
  $('suaSau').onclick = () => { document.activeElement.blur(); if (editIdx < deck.slides.length - 1) moSua(editIdx + 1); };
  $('sua').addEventListener('click', e => { if (e.target.id === 'sua') dongSua(); });

  // ---------- Kho hình ----------
  function moKho(i) {
    iconFor = i;
    const th = theme(), box = $('luoiHinh');
    box.innerHTML = IC.list.map(n => `<button type="button" data-n="${n}">${RD.illus(n, th, 0)}${RD.esc(IC.TEN[n] || n)}</button>`).join('');
    $('khoHinh').classList.remove('hidden');
  }
  $('luoiHinh').onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = deck.slides[iconFor]; s.icon = b.dataset.n; delete s.img; dongKho(); };
  function dongKho() { $('khoHinh').classList.add('hidden'); iconFor = -1; veDS(); luu(); }
  $('dongKho').onclick = () => { $('khoHinh').classList.add('hidden'); iconFor = -1; };
  $('anhRieng').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => {
      // thu nhỏ ảnh cho nhẹ
      const im = new Image(); im.onload = () => {
        const k = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const s = deck.slides[iconFor]; s.img = c.toDataURL('image/jpeg', .88);
        if (!['bullets', 'definition', 'image'].includes(s.type)) Object.assign(s, doiKieu(s, 'bullets'));
        dongKho();
      }; im.src = r.result;
    }; r.readAsDataURL(f); e.target.value = '';
  };

  // ---------- Trình chiếu ----------
  function veChieu() {
    const v = $('chieuVung'), sc = Math.min(innerWidth / RD.W, innerHeight / RD.H);
    v.style.width = RD.W * sc + 'px'; v.style.height = RD.H * sc + 'px';
    v.innerHTML = '';
    const el = mkSlide(deck.slides[showIdx], showIdx, theme(), newCtx(), sc);
    v.appendChild(el); RD.fit(el);
    el.classList.add('choi');
    $('tien').style.width = ((showIdx + 1) / deck.slides.length * 100) + '%';
    el.querySelectorAll('.qz-o').forEach(o => o.onclick = ev => {
      ev.stopPropagation();
      const ans = +o.dataset.ans, k = +o.dataset.k;
      if (ans < 0) { o.classList.toggle('dung'); return; }
      el.querySelectorAll('.qz-o').forEach(x => { const kk = +x.dataset.k; x.classList.toggle('dung', kk === ans); x.classList.toggle('mo', kk !== ans && kk !== k); });
      if (k !== ans) o.classList.add('sai');
    });
  }
  function chieu(i) { showIdx = Math.max(0, Math.min(deck.slides.length - 1, i)); veChieu(); }
  function batChieu(i) {
    $('chieu').classList.remove('hidden');
    const r = document.documentElement; if (r.requestFullscreen) r.requestFullscreen().catch(() => { });
    chieu(i || 0);
  }
  function tatChieu() { $('chieu').classList.add('hidden'); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); }
  $('nutChieu').onclick = () => batChieu(0);
  $('cTruoc').onclick = e => { e.stopPropagation(); chieu(showIdx - 1); };
  $('cSau').onclick = e => { e.stopPropagation(); chieu(showIdx + 1); };
  $('cThoat').onclick = e => { e.stopPropagation(); tatChieu(); };
  $('chieu').addEventListener('click', e => { if (e.clientX < innerWidth * .25) chieu(showIdx - 1); else chieu(showIdx + 1); });
  let hideT; $('chieu').addEventListener('mousemove', () => { $('chieu').classList.add('chuot'); clearTimeout(hideT); hideT = setTimeout(() => $('chieu').classList.remove('chuot'), 1800); });
  document.addEventListener('keydown', e => {
    if (!$('chieu').classList.contains('hidden')) {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); chieu(showIdx + 1); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); chieu(showIdx - 1); }
      else if (e.key === 'Home') chieu(0); else if (e.key === 'End') chieu(deck.slides.length - 1);
      else if (e.key === 'Escape') tatChieu();
    } else if (!$('sua').classList.contains('hidden')) {
      if (e.key === 'Escape') dongSua();
    } else if (e.key === 'Escape') $('khoHinh').classList.add('hidden');
  });
  document.addEventListener('fullscreenchange', () => { if (!$('chieu').classList.contains('hidden')) veChieu(); });
  addEventListener('resize', () => { if (!$('chieu').classList.contains('hidden')) veChieu(); else if (editIdx >= 0) moSua(editIdx); });

  // ---------- In / PDF ----------
  $('nutIn').onclick = async () => {
    const v = $('vungIn'); v.innerHTML = '';
    const th = theme(), ctx = newCtx();
    deck.slides.forEach((s, i) => v.appendChild(mkSlide(s, i, th, ctx)));
    v.style.display = 'block'; v.style.position = 'absolute'; v.style.left = '-99999px';
    await document.fonts.ready;
    v.querySelectorAll('.sl').forEach(RD.fit);
    v.style.position = ''; v.style.left = ''; v.style.display = '';
    bao('Trong hộp In, cô chọn "Lưu dưới dạng PDF" (Save as PDF) để có file PDF.', 6000);
    setTimeout(() => window.print(), 300);
  };

  // ---------- PowerPoint ----------
  $('nutPptx').onclick = async () => {
    const b = $('nutPptx'); b.disabled = true;
    try {
      await window.TS_PPTX.xuat(deck, theme(), (i, n) => dangLam(`Đang làm PowerPoint… ${i}/${n}`), newCtx, mkSlide);
      bao('Đã tải file PowerPoint. Chữ, bảng, biểu đồ trong file đều sửa được.', 6000);
    } catch (e) { console.error(e); bao('Chưa tạo được file PowerPoint: ' + e.message, 8000); }
    dangLam(''); b.disabled = false;
  };

  // phông chữ tải xong → co chữ lại cho đúng
  let refitT; document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { clearTimeout(refitT); refitT = setTimeout(() => document.querySelectorAll('#dsTheme .sl,#dsSlide .sl').forEach(RD.fit), 150); });
  // mở thẳng bài làm dở nếu có ?moLai
  if (/[?&]molai/i.test(location.search)) $('moLai').click();
  window.TS_APP = { get deck() { return deck; }, set deck(d) { deck = d; }, batDau, setTheme(id) { themeId = id; veTheme(); veDS(); }, batChieu };
})();
