// TRANG LÀM VIỆC: tải file, hộp theme, danh sách slide, sửa, trình chiếu, in, xuất PowerPoint.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const TH = window.TS_THEMES, RD = window.TS_RENDER, IC = window.TS_ICONS, PS = window.TS_PARSE;
  const anEmail = e => { const s = String(e || ''), i = s.indexOf('@'); if (i < 1) return s; const t = s.slice(0, i); return (t.length <= 3 ? t[0] + '*' : t.slice(0, 2) + '*' + t.slice(-1)) + s.slice(i); };
  const KEY = 'taoslide_baidang';
  let deck = null, themeId = 'hocduong', editIdx = -1, showIdx = 0, iconFor = -1;

  // phông chữ của mọi theme (đều có bộ dấu tiếng Việt)
  $('fontLink').href = TH.fontUrl(TH.list);

  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 3500); }
  function dangLam(t) { $('dangLamChu').textContent = t || ''; $('dangLam').classList.toggle('hidden', !t); }
  function luu() { try { localStorage.setItem(KEY, JSON.stringify({ deck, themeId })); } catch (e) { /* ảnh quá lớn thì thôi không lưu ở máy */ } henLuuMay(); }
  // ---------- Lưu lên "Bài đang làm" (Supabase) ----------
  const KHO = window.TS_KHO;
  let nguoiDung = null, henT = null, dangLuu = false, canLuuLai = false;
  const gio = t => { const d = new Date(t); return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); };
  const ngay = t => { const d = new Date(t), h = new Date(); return d.toDateString() === h.toDateString() ? 'hôm nay ' + gio(t) : d.toLocaleDateString('vi-VN') + ' ' + gio(t); };
  function ttLuu(t) { $('trangThaiLuu').textContent = t; }
  let chuaNhap = false; // có thay đổi chưa bấm Lưu nháp
  function henLuuMay() {
    if (!deck) return;
    chuaNhap = true;
    ttLuu(nguoiDung ? (deck.id ? '✎ Có thay đổi chưa lưu nháp' : '✎ Chưa lưu nháp') : '💾 Giữ tạm trên máy');
  }
  async function luuMay() {
    if (!deck || !nguoiDung) return;
    if (dangLuu) { canLuuLai = true; return; }
    dangLuu = true; ttLuu('☁ Đang lưu…');
    try { const r = await KHO.luu(deck, themeId); deck.id = r.id; try { localStorage.setItem(KEY, JSON.stringify({ deck, themeId })); } catch (e) { } chuaNhap = false; ttLuu('☁ Đã lưu nháp lúc ' + gio(r.updated_at || Date.now())); }
    catch (e) { console.error(e); ttLuu(e.code === 'chuaCaiDat' ? '⚠ Cần chạy lại đoạn lệnh Supabase (xem mục Bài đang làm)' : '⚠ Chưa lưu được, cô bấm Lưu nháp lại nhé'); }
    dangLuu = false;
    if (canLuuLai) { canLuuLai = false; luuMay(); }
  }
  addEventListener('beforeunload', e => { if (chuaNhap && nguoiDung && !$('buoc2').classList.contains('hidden')) { e.preventDefault(); e.returnValue = ''; } });
  $('nutLuuNhap').onclick = async () => {
    if (!nguoiDung) { try { nguoiDung = await KHO.user(); } catch (e) { } }
    if (!nguoiDung) return bao('Cô bấm "📂 Bài khác" rồi đăng nhập ở mục Bài đang làm (tài khoản ClassLive) để lưu nháp lên mạng. Bài vẫn đang được giữ tạm trên máy này.', 6000);
    await luuMay(); if (!chuaNhap) bao('Đã lưu nháp vào mục Bài đang làm.');
  };
  const theme = () => TH.doiMau(TH.byId(themeId), deck && deck.mau);

  // ---------- Bước 1: đọc file ----------
  async function docFile(f) {
    if (!f) return;
    if (/\.ppt$/i.test(f.name)) { bao('File .ppt (PowerPoint cũ) chưa đọc được. Cô mở file trong PowerPoint → Lưu thành → chọn .pptx rồi thử lại nhé.', 7000); return; }
    if (/\.doc$/i.test(f.name)) { bao('File .doc (Word cũ) chưa đọc được. Cô mở file trong Word → Lưu thành → chọn .docx rồi thử lại nhé.', 7000); return; }
    dangLam('Đang đọc ' + f.name + '…');
    try {
      const opt = { mode: $('cheDo').value, fileName: f.name.replace(/\.[^.]+$/, '') };
      nguonMoi = f.name;
      if (/\.docx$/i.test(f.name)) deck = await PS.fromDocx(await f.arrayBuffer(), opt);
      else if (/\.pptx$/i.test(f.name)) deck = await window.TS_DOCPPTX.fromPptx(await f.arrayBuffer(), opt, (i, n) => dangLam(`Đang đọc PowerPoint… slide ${i}/${n}`));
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
    nguonMoi = 'Nội dung dán';
    deck = danHtml && t === danText.trim() ? window.TS_NGUON.fromHtml(danHtml, opt) : PS.fromText(t, opt);
    batDau();
  };
  // link trang web
  async function layLink() {
    const u = $('link').value.trim(); if (!u) return bao('Cô dán link vào ô trước nhé.');
    dangLam('Đang đọc trang web…');
    try { nguonMoi = u; deck = await window.TS_NGUON.fromUrl(u, { mode: $('cheDo').value }); await batDau(); }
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
  $('moiFile').onclick = async () => { if (chuaNhap && nguoiDung && !confirm('Bài này có thay đổi chưa bấm "Lưu nháp". Vẫn sang bài khác?\n(Bài vẫn được giữ tạm trên máy này, mở lại bằng nút "Mở bài đang làm dở".)')) return; $('buoc2').classList.add('hidden'); $('buoc1').classList.remove('hidden'); $('khoBai').classList.remove('hidden'); $('file').value = ''; veKho(); };

  let nguonMoi = '';
  // ảnh lớn trong file → thu nhỏ cho nhẹ (lưu nhanh, tốn ít chỗ)
  async function nenAnh(d) {
    for (const s of d.slides) {
      if (!s.img || !/^data:image/.test(s.img) || s.img.length < 250000) continue;
      s.img = await new Promise(ok => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); if (!/png/.test(s.img.slice(0, 20))) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, 0, c.width, c.height); const png = c.toDataURL('image/png'); ok(png.length < s.img.length * .8 && /png/.test(s.img.slice(0, 20)) ? png : c.toDataURL('image/jpeg', .85)); }; im.onerror = () => ok(s.img); im.src = s.img; });
    }
  }
  async function batDau(giuTheme) {
    if (!deck || !deck.slides.length) return bao('Không tìm thấy nội dung trong file.');
    if (!giuTheme) { themeId = goiYTheme(deck); delete deck.id; deck.nguon = nguonMoi; await nenAnh(deck); deck.goc = JSON.parse(JSON.stringify(deck.slides)); }
    $('buoc1').classList.add('hidden'); $('khoBai').classList.add('hidden'); $('buoc2').classList.remove('hidden');
    $('tenBai').textContent = deck.title + ' · ' + deck.slides.length + ' slide';
    await document.fonts.ready;
    veTheme(); veMau(); veSo(); veDS(); luu();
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
      b.onclick = () => { themeId = th.id; deck.mau = 0; box.querySelectorAll('.th-the').forEach(x => x.classList.toggle('chon', x === b)); veMau(); veDS(); luu(); };
      box.appendChild(b);
    });
  }
  // bộ màu của theme đang chọn
  function veMau() {
    const box = $('dsMau'); if (!box) return;
    const th = TH.byId(themeId);
    box.innerHTML = TH.MAU.map(d => { const t = TH.doiMau(th, d); return `<button type="button" class="o-mau${(+deck.mau || 0) === d ? ' chon' : ''}" data-d="${d}" title="${d ? 'Đổi màu' : 'Màu gốc'}" style="background:linear-gradient(135deg,${t.c.bg} 0 34%,${t.c.a[0]} 34% 56%,${t.c.a[1]} 56% 78%,${t.c.a[2]} 78%)">${d ? '' : '<i>gốc</i>'}</button>`; }).join('');
    box.onclick = e => { const b = e.target.closest('.o-mau'); if (!b) return; deck.mau = +b.dataset.d; veMau(); veDS(); luu(); };
  }
  const KIEU = { bullets: 'Gạch đầu dòng', cards: 'Thẻ có hình', steps: 'Các bước (mũi tên)', cycle: 'Chu trình (vòng)', questions: 'Câu hỏi', agenda: 'Mục lục đánh số', definition: 'Khái niệm (khung)', compare: 'So sánh 2 cột', chart: 'Biểu đồ', stats: 'Số liệu lớn', timeline: 'Trục thời gian', table: 'Bảng', quiz: 'Trắc nghiệm', image: 'Ảnh lớn', section: 'Trang mục lớn', cover: 'Trang bìa', end: 'Trang kết' };
  const BD = [['column', 'Biểu đồ cột'], ['bar', 'Biểu đồ thanh ngang'], ['stacked', 'Cột chồng (cơ cấu)'], ['line', 'Biểu đồ đường'], ['area', 'Biểu đồ vùng'], ['donut', 'Biểu đồ vành khuyên'], ['pie', 'Biểu đồ tròn'], ['radar', 'Biểu đồ mạng nhện'], ['progress', 'Thanh tỉ lệ %']];
  const DOI_DUOC = ['bullets', 'cards', 'steps', 'cycle', 'questions', 'agenda'];
  function veDS() {
    const box = $('dsSlide'); box.innerHTML = '';
    const th = theme(), ctx = newCtx();
    deck.slides.forEach((s, i) => {
      const k = document.createElement('div'); k.className = 'khung';
      k.dataset.i = i;
      const xem = document.createElement('div'); xem.className = 'xem'; xem.title = 'Bấm để phóng to và sửa · kéo thả để đổi chỗ'; xem.draggable = true;
      k.appendChild(xem);
      const opts = s.type === 'chart' && s.chart ? BD.map(([k, t]) => `<option value="chart:${k}"${s.chart.kind === k ? ' selected' : ''}>${t}</option>`).join('') + (texts(s).length ? `<option value="bullets">${KIEU.bullets}</option>` : '')
        : (DOI_DUOC.includes(s.type) ? DOI_DUOC : [s.type, ...(texts(s).length ? ['bullets'] : [])]).map(t => `<option value="${t}"${t === s.type ? ' selected' : ''}>${KIEU[t] || t}</option>`).join('');
      const cc = document.createElement('div'); cc.className = 'cc';
      cc.innerHTML = `<span class="so">${i + 1}</span><select title="Kiểu trình bày">${opts}</select><button type="button" data-a="hinh" title="Đổi hình minh hoạ">🖼 Hình</button><button type="button" data-a="len" title="Lên">▲</button><button type="button" data-a="xuong" title="Xuống">▼</button><button type="button" data-a="nhan" title="Nhân đôi">⧉</button><button type="button" data-a="xoa" class="xoa" title="Xoá slide">✕</button>`;
      k.appendChild(cc); box.appendChild(k);
      const el = mkSlide(s, i, th, ctx);
      xem.appendChild(el);
      xem.onclick = () => moSua(i);
      cc.querySelector('select').onchange = e => { const v = e.target.value; if (v.startsWith('chart:')) s.chart.kind = v.slice(6); else deck.slides[i] = doiKieu(s, v); veDS(); luu(); };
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

  // kéo thả slide nhỏ để đổi chỗ
  (() => {
    const box = $('dsSlide'); let keoI = -1;
    const dich = e => { const t = e.target.closest('.khung'); if (!t) return null; const r = t.getBoundingClientRect(); const sau = e.clientX > r.left + r.width / 2; return { t, sau, j: +t.dataset.i + (sau ? 1 : 0) }; };
    const bo = () => box.querySelectorAll('.tha-trai,.tha-phai').forEach(x => x.classList.remove('tha-trai', 'tha-phai'));
    box.addEventListener('dragstart', e => { const t = e.target.closest && e.target.closest('.khung'); if (!t) return; keoI = +t.dataset.i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(keoI)); requestAnimationFrame(() => t.classList.add('keo')); });
    box.addEventListener('dragover', e => {
      if (keoI < 0) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move';
      if (e.clientY < 70) scrollBy(0, -18); else if (e.clientY > innerHeight - 70) scrollBy(0, 18);
      const d = dich(e); if (!d) return; bo(); d.t.classList.add(d.sau ? 'tha-phai' : 'tha-trai');
    });
    box.addEventListener('dragleave', e => { if (!box.contains(e.relatedTarget)) bo(); });
    box.addEventListener('drop', e => {
      if (keoI < 0) return; e.preventDefault();
      const d = dich(e), i = keoI; keoI = -1; bo(); if (!d) return veDS();
      let j = d.j; if (j > i) j--; if (j === i) return veDS();
      const [s] = deck.slides.splice(i, 1); deck.slides.splice(j, 0, s);
      veDS(); luu();
    });
    box.addEventListener('dragend', () => { keoI = -1; bo(); box.querySelectorAll('.keo').forEach(x => x.classList.remove('keo')); });
  })();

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


  // ---------- Rút gọn theo số slide mong muốn ----------
  const GOP = ['bullets', 'cards', 'steps', 'cycle', 'questions', 'definition'];
  const BO_TRUOC = ['section', 'agenda'];
  const HANG = ['image', 'questions', 'definition', 'stats', 'timeline', 'table', 'compare', 'cycle', 'steps', 'cards', 'bullets', 'chart', 'quiz'];
  function topItems(s) { return s.items && s.items[0] && s.items[0].t != null ? s.items.filter(x => !x.d).map(x => x.t) : texts(s); }
  function rutGon(goc, N) {
    let sl = JSON.parse(JSON.stringify(goc));
    const coDinh = (x, i) => i === 0 || x.type === 'end' || x.type === 'cover';
    N = Math.max(3, N);
    // 1. bỏ trang mục lớn, mục lục
    for (const t of BO_TRUOC) for (let i = sl.length - 1; i >= 0 && sl.length > N; i--) if (sl[i].type === t && !coDinh(sl[i], i)) {
      if (t === 'section' && sl[i + 1] && sl[i].note) sl[i + 1].note = [sl[i].note, sl[i + 1].note].filter(Boolean).join('\n');
      sl.splice(i, 1);
    }
    // 2. gộp hai slide chữ liền nhau (ưu tiên cặp ít chữ nhất)
    while (sl.length > N) {
      let best = -1, cost = Infinity;
      for (let i = 1; i < sl.length - 1; i++) {
        const a = sl[i], b = sl[i + 1];
        if (!GOP.includes(a.type) || !GOP.includes(b.type) || coDinh(b, i + 1) || a.img && b.img) continue;
        const n = topItems(a).length + topItems(b).length, c = n * 10 + (topItems(a).join(' ').length + topItems(b).join(' ').length) / 40 + (n > 6 ? 40 : 0);
        if (c < cost) { cost = c; best = i; }
      }
      if (best < 0) break;
      const a = sl[best], b = sl[best + 1], ia = topItems(a), ib = topItems(b);
      let items;
      if (ia.length + ib.length <= 6) items = [...ia, ...ib];
      else { const ka = Math.max(2, Math.min(ia.length, 6 - Math.min(ib.length, 3))); items = [...ia.slice(0, ka), ...ib.slice(0, 6 - ka)]; }
      const ten = b.title && b.title !== a.title && ib.length ? b.title : '';
      const m = { type: 'bullets', title: a.title, lead: a.lead || '', items: items.map(t => ({ t, d: 0 })), img: a.img || b.img, note: [a.note, ten ? '(' + ten + ')' : '', b.note].filter(Boolean).join('\n') };
      if (!m.img) delete m.img;
      sl.splice(best, 2, m);
    }
    // 3. còn nhiều thì bỏ slide ít quan trọng nhất
    while (sl.length > N) {
      let best = -1, r = Infinity;
      sl.forEach((x, i) => { if (coDinh(x, i)) return; const h = HANG.indexOf(x.type), v = (h < 0 ? 0 : h) * 1000 + texts(x).join(' ').length / 10; if (v < r) { r = v; best = i; } });
      if (best < 0) break;
      sl.splice(best, 1);
    }
    return sl;
  }
  function veSo() {
    if (!deck.goc) deck.goc = JSON.parse(JSON.stringify(deck.slides));
    const n = deck.goc.length, r = $('soSl');
    r.max = n; r.min = Math.min(3, n); r.value = Math.min(n, deck.slides.length);
    const so = $('soSlN'); so.max = n; so.min = r.min; so.value = r.value;
    $('soGoc').textContent = n;
  }
  $('soSl').oninput = () => { $('soSlN').value = $('soSl').value; };
  $('soSlN').oninput = () => { $('soSl').value = $('soSlN').value; };
  $('soSlN').onkeydown = e => { if (e.key === 'Enter') $('apSo').click(); };
  $('apSo').onclick = () => {
    const N = Math.max(3, Math.min(deck.goc.length, Math.round(+$('soSlN').value || deck.goc.length)));
    deck.slides = N >= deck.goc.length ? JSON.parse(JSON.stringify(deck.goc)) : rutGon(deck.goc, N);
    $('tenBai').textContent = deck.title + ' · ' + deck.slides.length + ' slide';
    veTheme(); veDS(); luu(); veSo();
    bao(deck.slides.length > N ? `Đã rút gọn còn ${deck.slides.length} slide (không gộp thêm được mà vẫn giữ biểu đồ, trắc nghiệm).` : `Bài còn ${deck.slides.length} slide.`);
  };

  // ---------- Sửa nội dung cả bài rồi tạo lại ----------
  function mdTuSlide(d) {
    const o = [];
    d.slides.forEach((s, i) => {
      if (i === 0 && s.type === 'cover') { o.push('# ' + s.title); if (s.sub) o.push(s.sub); return; }
      if (s.type === 'end') return;
      o.push('', (s.type === 'section' ? '## ' : '### ') + s.title);
      if (s.lead) o.push(s.lead);
      if (s.quiz) { o.push(s.quiz.q); s.quiz.opts.forEach((x, k) => o.push('ABCD'[k] + '. ' + x)); if (s.quiz.ans >= 0) o.push('Đáp án: ' + 'ABCD'[s.quiz.ans]); return; }
      if (s.chart) { o.push('| ' + (s.chart.labelHead || '') + ' | ' + s.chart.series.map(x => x.name).join(' | ') + ' |', '|' + '---|'.repeat(s.chart.series.length + 1)); s.chart.labels.forEach((l, k) => o.push('| ' + l + ' | ' + s.chart.series.map(x => x.values[k]).join(' | ') + ' |')); return; }
      if (s.table) { const rs = [s.table.head, ...s.table.rows].filter(Boolean); rs.forEach((r, k) => { o.push('| ' + r.join(' | ') + ' |'); if (!k) o.push('|' + r.map(() => '---').join('|') + '|'); }); return; }
      if (s.items && s.items[0] && s.items[0].t != null) s.items.forEach(x => o.push('  '.repeat(x.d || 0) + '- ' + x.t));
      else texts(s).forEach(x => o.push('- ' + x));
    });
    return o.join('\n').trim() + '\n';
  }
  $('nutSuaND').onclick = () => { $('ndText').value = deck.md || mdTuSlide(deck); $('suaND').classList.remove('hidden'); $('ndText').focus(); };
  $('ndHuy').onclick = () => $('suaND').classList.add('hidden');
  $('ndText').addEventListener('keydown', e => e.stopPropagation());
  $('ndTao').onclick = async () => {
    const t = $('ndText').value;
    if (!t.trim()) return bao('Ô nội dung đang trống.');
    const cu = deck;
    let moi;
    try { moi = PS.build(window.TS_NGUON.mdBlocks(t), { mode: cu.ga ? 'ga' : '' }); } catch (e) { console.error(e); return bao('Chưa tạo lại được: ' + e.message); }
    if (!moi.slides.length) return bao('Không thấy nội dung để tạo slide.');
    moi.md = t; moi.id = cu.id; moi.nguon = cu.nguon; moi.mau = cu.mau;
    moi.goc = JSON.parse(JSON.stringify(moi.slides));
    deck = moi;
    $('suaND').classList.add('hidden');
    await batDau(true);
    bao('Đã tạo lại ' + deck.slides.length + ' slide từ nội dung mới. Bấm 💾 Lưu nháp để lưu vào Bài đang làm.', 5000);
  };

  // ---------- Sửa (như PowerPoint: định dạng chữ, dời – phóng – xoá từng phần, thêm hộp chữ / hình / ảnh) ----------
  function setPath(o, path, v) {
    const ks = path.split('.'); let c = o;
    for (let i = 0; i < ks.length - 1; i++) c = c[ks[i]];
    c[ks[ks.length - 1]] = v;
  }
  const getPath = (o, path) => path.split('.').reduce((c, k) => c == null ? c : c[k], o);
  const MANG = /^(k:)?((?:left|right)\.items|quiz\.opts|items|cards|steps|timeline)\.(\d+)(.*)$/;
  let chon = null, lui = [], toi = [], daChup = false, sc = 1;
  const SL = () => deck.slides[editIdx];
  function chup() { lui.push(JSON.stringify(SL())); if (lui.length > 80) lui.shift(); toi = []; veNutLui(); }
  function veNutLui() { $('tbLui').disabled = !lui.length; $('tbToi').disabled = !toi.length; }
  function hoanTac(lai) {
    const tu = lai ? toi : lui, sang = lai ? lui : toi; if (!tu.length) return;
    if (document.activeElement && $('suaVung').contains(document.activeElement)) document.activeElement.blur();
    sang.push(JSON.stringify(SL())); deck.slides[editIdx] = JSON.parse(tu.pop());
    const k = chon && chon.key; veSua(k); veNutLui(); luu();
  }
  // đổi số thứ tự trong các khoá (định dạng, vị trí, ẩn) khi xoá / chèn một mục
  function doiKhoa(s, mang, idx, chen) {
    const doi = k => { const m = k.match(MANG); if (!m || m[2] !== mang) return k; const n = +m[3]; if (chen) return n > idx ? (m[1] || '') + mang + '.' + (n + 1) + m[4] : k; if (n === idx) return null; return n > idx ? (m[1] || '') + mang + '.' + (n - 1) + m[4] : k; };
    ['st', 'html', 'dx'].forEach(f => { if (!s[f]) return; const o = {}; Object.keys(s[f]).forEach(k => { const k2 = doi(k); if (k2) o[k2] = s[f][k]; }); if (chen) Object.keys(s[f]).forEach(k => { const m = k.match(MANG); if (m && m[2] === mang && +m[3] === idx) o[(m[1] || '') + mang + '.' + (idx + 1) + m[4]] = JSON.parse(JSON.stringify(s[f][k])); }); s[f] = o; });
    if (s.an) s.an = s.an.map(doi).filter(Boolean);
  }
  // xoá một mục (ý, thẻ, bước, đáp án…) – trả về true nếu đã xoá
  function xoaMuc(s, path) {
    const m = path.match(MANG); if (!m) return false;
    const mang = m[2], idx = +m[3], arr = getPath(s, mang); if (!Array.isArray(arr)) return false;
    if (arr.length <= (mang === 'quiz.opts' ? 2 : 1)) return false;
    arr.splice(idx, 1);
    if (mang === 'quiz.opts' && s.quiz.ans >= 0) s.quiz.ans = s.quiz.ans === idx ? -1 : s.quiz.ans > idx ? s.quiz.ans - 1 : s.quiz.ans;
    doiKhoa(s, mang, idx, false);
    return true;
  }
  function nhanMuc(s, path) {
    const m = path.match(MANG); if (!m) return false;
    const mang = m[2], idx = +m[3], arr = getPath(s, mang); if (!Array.isArray(arr)) return false;
    if (mang === 'quiz.opts' && arr.length >= 4) return false;
    arr.splice(idx + 1, 0, JSON.parse(JSON.stringify(arr[idx])));
    if (mang === 'quiz.opts' && s.quiz.ans > idx) s.quiz.ans++;
    doiKhoa(s, mang, idx, true);
    return true;
  }
  // chữ bị xoá hết → bỏ luôn mục đó (thẻ, ý, bước…)
  function boChuTrong(s, p) {
    const v = getPath(s, p); if (String(v == null ? '' : v).trim()) return false;
    const mc = p.match(/^cards\.(\d+)\.(t|s)$/);
    if (mc) { const c = s.cards[+mc[1]]; if (mc[2] === 's') { delete c.s; return true; } if (c.s) { c.t = c.s; delete c.s; return true; } }
    if (MANG.test(p)) return xoaMuc(s, p);
    if (['lead', 'sub', 'kicker', 'ngay'].includes(p)) { delete s[p]; if (s.html) delete s.html[p]; return true; }
    return false;
  }

  function coKhung(el, d) {
    if (d.w) Object.assign(el.style, { width: d.w + 'px', maxWidth: 'none', minWidth: '0', flex: 'none' });
    if (d.h) Object.assign(el.style, { height: d.h + 'px', maxHeight: 'none', minHeight: '0' });
    if (d.w || d.h) el.querySelectorAll('[data-fit]').forEach(f => { if (f !== el) f.style.maxHeight = 'none'; });
  }
  function moSua(i) {
    editIdx = i; lui = []; toi = []; chon = null; veNutLui();
    $('ghiChu').value = deck.slides[i].note || '';
    $('ghiChu').oninput = () => { deck.slides[editIdx].note = $('ghiChu').value; luu(); };
    $('sua').classList.remove('hidden');
    veSua();
  }
  function veSua(giuKey) {
    const s = SL(), v = $('suaVung');
    sc = Math.min((innerWidth - 40) / RD.W, (innerHeight - 250) / RD.H);
    v.style.width = RD.W * sc + 'px'; v.style.height = RD.H * sc + 'px';
    v.innerHTML = '';
    const el = mkSlide(s, editIdx, theme(), newCtx(), sc);
    v.appendChild(el); RD.fit(el);
    const khung = document.createElement('div'); khung.id = 'khungChon'; khung.className = 'hidden'; v.appendChild(khung);
    // các phần dời được
    v._phan = new Map(); RD.khoaPhan(el).forEach(([k, e]) => v._phan.set(e, k));
    el.querySelectorAll('.sl-in [data-ed], .ob-chu').forEach(x => {
      x.contentEditable = 'true'; x.spellcheck = false;
      x.addEventListener('focus', () => { daChup = false; });
      x.addEventListener('input', () => { if (!daChup) { daChup = true; const cu = JSON.parse(lui.length ? lui[lui.length - 1] : 'null'); chup(); if (cu) { /* giữ */ } } luuChu(x, false); veKhung(); });
      x.addEventListener('blur', () => luuChu(x, true));
      x.addEventListener('paste', e => { e.preventDefault(); const t = (e.clipboardData && e.clipboardData.getData('text/plain')) || ''; document.execCommand('insertText', false, x.dataset.ed ? t.replace(/\s+/g, ' ') : t); });
      x.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Escape') { e.preventDefault(); x.blur(); return; }
        if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); x.blur(); hoanTac(e.key.toLowerCase() === 'y' || e.shiftKey); return; }
        if (e.key === 'Enter') { e.preventDefault(); if (x.dataset.ed && !e.shiftKey) x.blur(); else document.execCommand('insertLineBreak'); }
      });
      x.addEventListener('keyup', veTrangThai); x.addEventListener('mouseup', veTrangThai);
    });
    // chọn lại phần đang chọn
    if (giuKey) { const e = timPhan(giuKey); if (e) datChon(e.k, giuKey, e.el); }
    veKhung(); veTrangThai();
  }
  function timPhan(key) {
    const v = $('suaVung');
    if (key.startsWith('ob:')) { const e = v.querySelector(`[data-ob="${CSS.escape(key.slice(3))}"]`); return e && { k: 'ob', el: e }; }
    for (const [e, k] of v._phan) if (k === key) return { k: 'phan', el: e };
    return null;
  }
  function datChon(k, key, el) { chon = k ? { k, key, el } : null; veKhung(); veTrangThai(); }
  // ô chữ thuộc phần đang chọn
  function chuCua(c) {
    if (!c) return null;
    if (c.k === 'ob') return c.el.querySelector('.ob-chu');
    if (c.el.matches('[data-ed]')) return c.el;
    const e = c.el.querySelectorAll('[data-ed]'); return e.length === 1 ? e[0] : (e[0] || null);
  }
  function obCua(c) { return c && c.k === 'ob' ? SL().obj.find(o => o.id === c.key.slice(3)) : null; }
  function luuChu(x, xong) {
    const s = SL();
    if (x.classList.contains('ob-chu')) { const id = x.closest('[data-ob]').dataset.ob, o = (s.obj || []).find(o => o.id === id); if (o) o.html = RD.sach(x.innerHTML); luu(); return; }
    const p = x.dataset.ed, val = x.innerText.replace(/\s+/g, ' ').trim(), h = RD.sach(x.innerHTML);
    setPath(s, p, val);
    s.html = s.html || {};
    if (/<(b|strong|i|em|u|span|sub|sup)\b/i.test(h) && val) s.html[p] = h; else delete s.html[p];
    if (!Object.keys(s.html).length) delete s.html;
    if (p === 'def') s.term = s.term && val.includes(s.term) ? s.term : '';
    if (editIdx === 0 && p === 'title') deck.title = val;
    if (xong && !val && boChuTrong(s, p)) { luu(); setTimeout(() => veSua(), 0); return; }
    luu();
  }
  // khung chọn + nút kéo + chấm co giãn
  function veKhung() {
    const k = $('khungChon'); if (!k) return;
    if (!chon || !chon.el.isConnected) { k.classList.add('hidden'); return; }
    const vr = $('suaVung').getBoundingClientRect(), r = chon.el.getBoundingClientRect();
    Object.assign(k.style, { left: r.left - vr.left - 3 + 'px', top: r.top - vr.top - 3 + 'px', width: r.width + 6 + 'px', height: r.height + 6 + 'px' });
    k.innerHTML = `<button type="button" class="kc-keo" data-keo="move" title="Giữ chuột và kéo để dời">✥</button>` + (true ? (!/^h:/.test(chon.key) ? ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] : ['nw', 'ne', 'se', 'sw']).map(d => `<i class="kc-cham kc-${d}" data-keo="${d}"></i>`).join('') : '');
    k.classList.remove('hidden');
  }
  // trạng thái nút (đậm/nghiêng/gạch, cỡ chữ, phông) theo chỗ đang gõ
  function veTrangThai() {
    const cmd = c => { try { return document.queryCommandState(c); } catch (e) { return false; } };
    const dangGo = document.activeElement && $('suaVung').contains(document.activeElement);
    ['bold', 'italic', 'underline'].forEach(c => $('tb_' + c).classList.toggle('bat', !!dangGo && cmd(c)));
    let e = null;
    if (dangGo) { const sel = getSelection(); e = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode); }
    else e = chuCua(chon);
    if (e && e.isConnected) {
      const cs = getComputedStyle(e);
      const co = String(Math.round(parseFloat(cs.fontSize) * .75)); if (![...$('tbCo').options].some(o => o.value === co)) { const op = document.createElement('option'); op.textContent = co; op.className = 'tam'; $('tbCo').querySelectorAll('.tam').forEach(x => x.remove()); $('tbCo').insertBefore(op, [...$('tbCo').options].find(o => +o.value > +co) || null); } $('tbCo').value = co;
      const f = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(); if ([...$('tbFont').options].some(o => o.value === f)) $('tbFont').value = f; else $('tbFont').value = '';
    }
    const o = obCua(chon);
    document.querySelectorAll('#suaThanh .chi-ob').forEach(b => b.disabled = !o);
    const coChon = !!chon; document.querySelectorAll('#suaThanh .can-chon').forEach(b => b.disabled = !coChon);
  }

  // áp định dạng: có bôi đen thì cho phần bôi đen, không thì cho cả ô đang chọn
  function lamChu(fn) {
    const v = $('suaVung'); let x = document.activeElement && v.contains(document.activeElement) ? document.activeElement : null;
    let caO = false;
    if (!x) { x = chuCua(chon); if (!x) return bao('Cô bấm chọn một ô chữ (hoặc bôi đen chữ) trên slide trước nhé.'); x.focus(); caO = true; }
    const sel = getSelection();
    if (caO || sel.isCollapsed || !x.contains(sel.anchorNode)) { const r = document.createRange(); r.selectNodeContents(x); sel.removeAllRanges(); sel.addRange(r); caO = true; }
    if (!daChup) { daChup = true; chup(); }
    fn(x);
    if (x.dataset.ed) { x.style.maxHeight = 'none'; x.style.overflow = 'visible'; }
    luuChu(x, false);
    if (caO) { x.blur(); } else veTrangThai();
    veKhung();
  }
  const lenh = (c, v, css) => { document.execCommand('styleWithCSS', false, !!css); document.execCommand(c, false, v); };
  function doiCo(x, px) {
    lenh('fontSize', '7');
    x.querySelectorAll('font[size="7"]').forEach(f => { const sp = document.createElement('span'); sp.style.fontSize = Math.round(px) + 'px'; while (f.firstChild) sp.appendChild(f.firstChild); sp.querySelectorAll('[style]').forEach(c => c.style.fontSize = ''); f.replaceWith(sp); });
    x.querySelectorAll('span[style*="xxx-large"],span[style*="-webkit-xxx-large"]').forEach(sp => sp.style.fontSize = Math.round(px) + 'px');
  }
  function coHienTai() { const sel = getSelection(); const e = sel.anchorNode ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode) : null; return e ? parseFloat(getComputedStyle(e).fontSize) : 30; }
  const TB = $('suaThanh');
  TB.addEventListener('mousedown', e => { if (e.target.closest('button') && !e.target.closest('label')) e.preventDefault(); });
  // phông chữ: phông của các theme (đều có dấu tiếng Việt)
  $('tbFont').innerHTML = '<option value="">Phông chữ</option>' + [...new Set(TH.list.flatMap(t => [t.f.t, t.f.b]).concat(['Arial', 'Times New Roman']))].sort().map(f => `<option value="${f}" style="font-family:'${f}'">${f}</option>`).join('');
  $('tbCo').innerHTML = [10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48, 54, 60, 66, 72, 80, 96].map(n => `<option>${n}</option>`).join('');
  // nhớ chỗ bôi đen trước khi bấm vào ô chọn (ô chọn lấy mất con trỏ)
  let chonCu = null;
  ['tbFont', 'tbCo', 'tbMau', 'tbTo', 'tbNen', 'tbVien'].forEach(id => $(id).addEventListener('pointerdown', () => {
    const a = document.activeElement, sel = getSelection();
    chonCu = a && $('suaVung').contains(a) && sel.rangeCount && !sel.isCollapsed ? { x: a, r: sel.getRangeAt(0).cloneRange() } : null;
  }));
  function lamChuCu(fn) {
    if (chonCu && chonCu.x.isConnected) { const { x, r } = chonCu; chonCu = null; x.focus(); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    lamChu(fn);
  }
  $('tbFont').onchange = e => { const f = e.target.value; if (!f) return; lamChuCu(() => lenh('fontName', f, 1)); };
  $('tbCo').onchange = e => { const pt = +e.target.value; lamChuCu(x => doiCo(x, pt / .75)); };
  $('tbMau').oninput = null; $('tbMau').onchange = e => { const c = e.target.value; $('tbMauV').style.background = c; lamChuCu(() => lenh('foreColor', c, 1)); };
  $('tbTo').onchange = e => { const c = e.target.value; $('tbToV').style.background = c; lamChuCu(() => lenh('hiliteColor', c, 1)); };
  TB.addEventListener('click', e => {
    const b = e.target.closest('button[data-l]'); if (!b || b.disabled) return;
    const l = b.dataset.l, s = SL();
    if (l === 'bold' || l === 'italic' || l === 'underline') return lamChu(() => lenh(l));
    if (l === 'to' || l === 'nho') return lamChu(x => doiCo(x, coHienTai() * (l === 'to' ? 1.12 : 1 / 1.12)));
    if (l === 'xoaDD') return lamChu(x => { lenh('removeFormat'); x.querySelectorAll('span,b,i,u,strong,em').forEach(n => n.replaceWith(...n.childNodes)); });
    if (l.startsWith('al-')) {
      const al = l.slice(3), x = (document.activeElement && $('suaVung').contains(document.activeElement)) ? document.activeElement : chuCua(chon);
      if (!x) return bao('Cô bấm chọn một ô chữ trên slide trước nhé.');
      chup();
      if (x.classList.contains('ob-chu')) { const o = s.obj.find(o => o.id === x.closest('[data-ob]').dataset.ob); o.al = al; }
      else { s.st = s.st || {}; s.st[x.dataset.ed] = Object.assign(s.st[x.dataset.ed] || {}, { al }); }
      x.style.textAlign = al; if (x.dataset.ed) { x.classList.remove('can-left', 'can-center', 'can-right', 'can-justify'); x.classList.add('can-' + al); } luu(); return;
    }
    if (l === 'lui') return hoanTac(false);
    if (l === 'toi') return hoanTac(true);
    if (l === 'hop') return themOb({ k: 'hop', hinh: 'none', x: 390, y: 290, w: 500, h: 110, html: 'Nhập chữ ở đây', co: 36 }, true);
    if (l === 'anh') return $('tbAnhF').click();
    if (l === 'xoa') return xoaChon();
    if (l === 'nhan') return nhanChon();
    if (l === 'tren' || l === 'duoi') { const o = obCua(chon); if (!o) return; chup(); s.obj.splice(s.obj.indexOf(o), 1); l === 'tren' ? s.obj.push(o) : s.obj.unshift(o); luu(); return veSua(chon.key); }
    if (l === 'boNen') { const o = obCua(chon); if (!o) return; chup(); delete o.nen; luu(); return veSua(chon.key); }
    if (l === 'goc') { if (!s.dx && !s.an) return bao('Slide này chưa dời hay ẩn phần nào.'); chup(); delete s.dx; delete s.an; luu(); bao('Đã đưa các phần về chỗ cũ và hiện lại phần đã ẩn.'); return veSua(); }
  });
  $('tbHinh').onchange = e => {
    const h = e.target.value; e.target.value = ''; if (!h) return;
    const a = theme().c.a;
    themOb({ k: 'hop', hinh: h, x: 490, y: 230, w: h === 'arrow' ? 320 : 300, h: h === 'arrow' ? 180 : h === 'ellipse' || h === 'star' || h === 'heart' ? 260 : 200, nen: a[(SL().obj || []).length % 5], mau: '#ffffff', html: '', co: 32 }, false);
  };
  $('tbNen').onchange = e => { const o = obCua(chon); $('tbNenV').style.background = e.target.value; if (!o) return; chup(); o.nen = e.target.value; luu(); veSua(chon.key); };
  $('tbVien').onchange = e => { const o = obCua(chon); $('tbVienV').style.borderColor = e.target.value; if (!o) return; chup(); o.vien = e.target.value; o.vienW = o.vienW || 4; luu(); veSua(chon.key); };
  $('tbVienW').onchange = e => { const o = obCua(chon); if (!o) return; chup(); o.vienW = +e.target.value; if (o.vienW && !o.vien) o.vien = theme().c.tx; luu(); veSua(chon.key); };
  $('tbAnhF').onchange = e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const r = new FileReader(); r.onload = () => {
      const im = new Image(); im.onload = () => {
        const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const src = /png|gif|webp/.test(f.type) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .88);
        const kk = Math.min(560 / im.width, 400 / im.height), w = Math.round(im.width * kk), h = Math.round(im.height * kk);
        themOb({ k: 'anh', src: src.length > 900000 ? c.toDataURL('image/jpeg', .8) : src, x: Math.round(640 - w / 2), y: Math.round(380 - h / 2), w, h }, false);
      }; im.src = r.result;
    }; r.readAsDataURL(f);
  };
  function themOb(o, goNgay) {
    const s = SL(); chup();
    o.id = 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    (s.obj = s.obj || []).push(o); luu();
    veSua('ob:' + o.id);
    if (goNgay) { const x = chon && chon.el.querySelector('.ob-chu'); if (x) { x.focus(); const r = document.createRange(); r.selectNodeContents(x); getSelection().removeAllRanges(); getSelection().addRange(r); } }
  }
  function xoaChon() {
    if (!chon) return bao('Cô bấm chọn phần cần xoá trên slide trước nhé.');
    const s = SL(); chup();
    if (chon.k === 'ob') { s.obj = s.obj.filter(o => o.id !== chon.key.slice(3)); if (!s.obj.length) delete s.obj; }
    else {
      const p = chon.key.replace(/^k:/, '');
      if (!(MANG.test(p) && xoaMuc(s, p))) {
        if (['lead', 'sub', 'kicker', 'ngay'].includes(p) && s[p] != null) { delete s[p]; if (s.html) delete s.html[p]; }
        else { s.an = s.an || []; if (!s.an.includes(chon.key)) s.an.push(chon.key); bao('Đã ẩn phần này. Muốn hiện lại, bấm "⟲ Bố cục gốc".', 4500); }
      }
    }
    chon = null; luu(); veSua();
  }
  function nhanChon() {
    if (!chon) return bao('Cô bấm chọn phần cần nhân đôi trước nhé.');
    const s = SL();
    if (chon.k === 'ob') { const o = JSON.parse(JSON.stringify(obCua(chon))); o.x += 24; o.y += 24; delete o.id; return themOb(o, false); }
    const p = chon.key.replace(/^k:/, '');
    chup(); if (!nhanMuc(s, p)) { lui.pop(); veNutLui(); return bao('Phần này không nhân đôi được. Cô dùng "＋ Hộp chữ" để thêm chữ nhé.'); }
    luu(); veSua(chon.key);
  }

  // chuột trên slide: bấm để chọn, giữ và kéo để dời, kéo chấm để phóng to / thu nhỏ
  (() => {
    const v = $('suaVung'); let keo = null;
    const phanCua = t => {
      const ob = t.closest('[data-ob]'); if (ob) return { k: 'ob', key: 'ob:' + ob.dataset.ob, el: ob };
      for (let e = t; e && e !== v; e = e.parentElement) if (v._phan && v._phan.has(e)) return { k: 'phan', key: v._phan.get(e), el: e };
      return null;
    };
    v.addEventListener('pointerdown', e => {
      if (e.button) return;
      const h = e.target.closest('[data-keo]');
      if (h && chon) { e.preventDefault(); batDauKeo(e, h.dataset.keo); return; }
      const p = phanCua(e.target);
      if (!p) { if (document.activeElement && v.contains(document.activeElement)) document.activeElement.blur(); datChon(null); return; }
      const chu = e.target.closest('[data-ed], .ob-chu');
      if (chu && document.activeElement === chu) { if (!chon || chon.el !== p.el) datChon(p.k, p.key, p.el); return; } // đang gõ: để bôi đen chữ bình thường
      e.preventDefault();
      if (document.activeElement && v.contains(document.activeElement)) document.activeElement.blur();
      datChon(p.k, p.key, p.el);
      batDauKeo(e, 'move', chu || (p.k === 'ob' && p.el.querySelector('.ob-chu')));
    });
    function batDauKeo(e, kieu, chuSauBam) {
      const s = SL(), o = obCua(chon), d0 = o ? null : JSON.parse(JSON.stringify((s.dx && s.dx[chon.key]) || {}));
      const r0 = chon.el.getBoundingClientRect();
      keo = { x: e.clientX, y: e.clientY, kieu, o0: o && { x: o.x, y: o.y, w: o.w, h: o.h }, d0, r0, w0: chon.el.offsetWidth, h0: chon.el.offsetHeight, da: false, chuSauBam, tl: o ? o.w / o.h : 1 };
      v.setPointerCapture(e.pointerId);
    }
    v.addEventListener('pointermove', e => {
      if (!keo) return;
      const dx = (e.clientX - keo.x) / sc, dy = (e.clientY - keo.y) / sc;
      if (!keo.da) { if (Math.hypot(dx * sc, dy * sc) < 4) return; keo.da = true; chup(); v.classList.add('dang-keo'); }
      const s = SL(), o = obCua(chon), K = keo.kieu;
      if (o) {
        const a = keo.o0;
        if (K === 'move') { o.x = Math.round(a.x + dx); o.y = Math.round(a.y + dy); }
        else {
          let { x, y, w, h } = a;
          if (K.includes('e')) w = a.w + dx; if (K.includes('w')) { w = a.w - dx; x = a.x + dx; }
          if (K.includes('s')) h = a.h + dy; if (K.includes('n')) { h = a.h - dy; y = a.y + dy; }
          if ((o.k === 'anh' || e.shiftKey) && K.length === 2) { const nh = w / keo.tl; if (K.includes('n')) y = a.y + a.h - nh; h = nh; }
          w = Math.max(24, w); h = Math.max(20, h);
          Object.assign(o, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
        }
        Object.assign(chon.el.style, { left: o.x + 'px', top: o.y + 'px', width: o.w + 'px', height: o.h + 'px' });
      } else {
        const d = Object.assign({ x: 0, y: 0, k: 1 }, keo.d0);
        if (K === 'move') { d.x = Math.round((keo.d0.x || 0) + dx); d.y = Math.round((keo.d0.y || 0) + dy); }
        else if (!/^h:/.test(chon.key)) {
          // khung chữ / khung thẻ: đổi rộng – cao của khung, chữ tự xuống dòng và co giãn theo
          let w = keo.w0, h = keo.h0;
          if (K.includes('e')) w = keo.w0 + dx; if (K.includes('w')) { w = keo.w0 - dx; d.x = Math.round((keo.d0.x || 0) + dx); }
          if (K.includes('s')) h = keo.h0 + dy; if (K.includes('n')) { h = keo.h0 - dy; d.y = Math.round((keo.d0.y || 0) + dy); }
          if (/[ew]/.test(K)) d.w = Math.round(Math.max(40, w)); if (/[ns]/.test(K)) d.h = Math.round(Math.max(24, h));
          coKhung(chon.el, d);
          RD.fit($('suaVung').querySelector('.sl'));
        }
        else { const sx = K.includes('e') ? 1 : -1, sy = K.includes('s') ? 1 : -1, them = (sx * dx + sy * dy) * sc; d.k = Math.max(.2, Math.min(4, (keo.d0.k || 1) * (keo.r0.width + them) / keo.r0.width)); d.k = Math.round(d.k * 100) / 100; }
        s.dx = s.dx || {}; s.dx[chon.key] = d;
        chon.el.style.translate = `${d.x}px ${d.y}px`; chon.el.style.scale = d.k;
      }
      veKhung();
    });
    const tha = e => {
      if (!keo) return;
      const k = keo; keo = null; v.classList.remove('dang-keo');
      if (k.da) { luu(); return; }
      // chỉ bấm (không kéo): đặt con trỏ vào chữ để gõ
      if (k.chuSauBam && k.kieu === 'move') {
        const x = k.chuSauBam; x.focus();
        let r = null; if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(e.clientX, e.clientY); else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(e.clientX, e.clientY); if (p) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); } }
        if (r && x.contains(r.startContainer)) { const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
        veTrangThai();
      }
    };
    v.addEventListener('pointerup', tha); v.addEventListener('pointercancel', tha);
    addEventListener('resize', () => { if (!$('sua').classList.contains('hidden') && editIdx >= 0) veSua(chon && chon.key); });
  })();
  // phím khi đang chọn một phần (không gõ chữ)
  function phimSua(e) {
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && /^z$/i.test(e.key)) { e.preventDefault(); return hoanTac(e.shiftKey); }
    if (ctrl && /^y$/i.test(e.key)) { e.preventDefault(); return hoanTac(true); }
    if (e.target.closest && e.target.closest('textarea,input,select')) return;
    if (ctrl && /^d$/i.test(e.key)) { e.preventDefault(); return nhanChon(); }
    if (e.key === 'Escape') { if (chon) datChon(null); else dongSua(); return; }
    if (!chon) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); return xoaChon(); }
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (mv) {
      e.preventDefault(); const n = e.shiftKey ? 10 : 2, s = SL(), o = obCua(chon);
      chup();
      if (o) { o.x += mv[0] * n; o.y += mv[1] * n; chon.el.style.left = o.x + 'px'; chon.el.style.top = o.y + 'px'; }
      else { s.dx = s.dx || {}; const d = s.dx[chon.key] = Object.assign({ x: 0, y: 0 }, s.dx[chon.key]); d.x += mv[0] * n; d.y += mv[1] * n; chon.el.style.translate = `${d.x}px ${d.y}px`; }
      luu(); veKhung();
    }
  }
  function dongSua() { if (document.activeElement) document.activeElement.blur(); $('sua').classList.add('hidden'); editIdx = -1; chon = null; veDS(); if (iconFor < 0) veTheme(); }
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
  $('luoiHinh').onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = deck.slides[iconFor]; s.icon = b.dataset.n; s.iconTay = 1; delete s.img; dongKho(); };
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
  // ---------- Prezi + slide zoom cho học sinh ----------
  const linkZoom = id => new URL('../baigiang/zoomslide/?id=' + id, location.href).href;
  function zCfg() { return { ten: $('zTen').value.trim() || deck.title, mon: $('zMon').value.trim(), cert: document.querySelector('[name=zCert]:checked').value === '1', pass: +$('zPass').value }; }
  function veZKq(id, cu) {
    const u = linkZoom(id);
    $('zKq').innerHTML = `<div class="ket"><b>${cu ? '🏅 Bài này đang có trong Chứng nhận ClickLearn.' : '✅ Đã đưa vào Chứng nhận ClickLearn!'}</b><a class="lk" href="${u}" target="_blank" rel="noopener">${u}</a><div class="nut-z"><a class="nut xanh" href="${u}" target="_blank" rel="noopener">▶ Mở</a><button class="nut phu" type="button" data-z="chep">🔗 Chép link</button><button class="nut phu" type="button" data-z="go">Gỡ khỏi Chứng nhận ClickLearn</button></div><span class="nho">Sửa slide xong muốn học sinh thấy bản mới thì bấm lại nút "Tạo slide zoom" (link giữ nguyên).</span></div>`;
    $('zKq').onclick = async e => {
      const a = e.target.dataset.z; if (!a) return;
      if (a === 'chep') { try { await navigator.clipboard.writeText(u); e.target.textContent = '✓ Đã chép'; } catch (er) { prompt('Chép link:', u); } }
      if (a === 'go') { if (!confirm('Gỡ bài này khỏi Chứng nhận ClickLearn? Học sinh sẽ không mở được link nữa.')) return; try { await KHO.goKhoi(id); $('zKq').innerHTML = '<div class="nho">Đã gỡ khỏi Chứng nhận ClickLearn.</div>'; } catch (er) { bao('Chưa gỡ được: ' + er.message); } }
    };
  }
  function boSqlZ() {
    $('zKq').innerHTML = `<div class="bao-sql"><b>Cần chạy thêm đoạn lệnh Supabase một lần</b> để học sinh mở được bài: bấm <b>Chép đoạn lệnh</b> → Supabase → SQL Editor → New query → dán → <b>Run</b>, rồi bấm lại nút Tạo slide zoom.<br><button class="nut" id="chepSqlZ" type="button" style="margin-top:8px">📋 Chép đoạn lệnh</button> <span class="nho" id="chepOkZ"></span></div>`;
    $('chepSqlZ').onclick = async () => { try { const t = await (await fetch('supabase.sql?v=' + Date.now())).text(); await navigator.clipboard.writeText(t); $('chepOkZ').textContent = '✓ Đã chép'; } catch (er) { window.open('supabase.sql', '_blank'); } };
  }
  $('nutPrezi').onclick = async () => {
    const qs = deck.slides.filter(s => s.type === 'quiz'), co = qs.filter(s => s.quiz && s.quiz.ans >= 0).length;
    $('zNhan').innerHTML = `Bài có <b>${deck.slides.length} slide</b>, nhận diện được <b>${qs.length} câu trắc nghiệm</b>${qs.length ? ` (${co} câu có đáp án để chấm sao)` : ''}.${qs.length ? '' : ' Muốn có câu hỏi tương tác, cô thêm vào nội dung dạng "Câu 1: … A. … B. … C. … D. … Đáp án: B".'}`;
    const c = deck.zoomCfg || {};
    $('zTen').value = c.ten || deck.title; $('zMon').value = c.mon || '';
    document.querySelector(`[name=zCert][value="${c.cert === false ? 0 : 1}"]`).checked = true; $('zPass').value = String(c.pass || 75);
    $('zPassO').style.display = c.cert === false ? 'none' : '';
    $('zKq').innerHTML = '';
    $('zoomHop').classList.remove('hidden');
    if (deck.id && nguoiDung) { try { const r = await KHO.trangThaiZoom(deck.id); if (r && r.cong_khai) veZKq(deck.id, true); } catch (e) { } }
  };
  document.querySelectorAll('[name=zCert]').forEach(r => r.onchange = () => { $('zPassO').style.display = document.querySelector('[name=zCert]:checked').value === '1' ? '' : 'none'; });
  $('zDong').onclick = () => $('zoomHop').classList.add('hidden');
  $('zChieu').onclick = () => { $('zoomHop').classList.add('hidden'); window.TS_PREZI.bat({ deck, theme: theme(), mkSlide, newCtx, RD, start: 0 }); };
  $('zThu').onclick = () => { const c = zCfg(); $('zoomHop').classList.add('hidden'); window.TS_PREZI.bat({ deck, theme: theme(), mkSlide, newCtx, RD, start: 0, tenBai: c.ten, hoc: { cert: c.cert, pass: c.pass } }); };
  $('zDang').onclick = async () => {
    if (!nguoiDung) { try { nguoiDung = await KHO.user(); } catch (e) { } }
    if (!nguoiDung) { $('zKq').innerHTML = '<div class="nho" style="color:#C0392B;font-weight:700">Cô cần đăng nhập (tài khoản ClassLive) ở mục Bài đang làm: bấm "📂 Bài khác" → đăng nhập → mở lại bài này.</div>'; return; }
    const c = zCfg(); deck.zoomCfg = c;
    const b = $('zDang'); b.disabled = true; b.textContent = '⏳ Đang đưa lên…';
    try {
      await luuMay(); if (!deck.id) throw Object.assign(new Error('Chưa lưu được bài'), { code: '' });
      const th = theme(), qs = deck.slides.filter(s => s.type === 'quiz');
      const ban = JSON.parse(JSON.stringify({ title: deck.title, ga: deck.ga, slides: deck.slides }));
      await KHO.congKhai(deck.id, { info: { ten: c.ten, mon: c.mon, cert: c.cert, pass: c.pass, mau: th.c.a[0], so: deck.slides.length, cau: qs.length, at: new Date().toISOString() }, deck: ban, theme: themeId, mau: deck.mau || 0 });
      veZKq(deck.id, false);
    } catch (e) { console.error(e); if (e.code === 'chuaCaiDat') boSqlZ(); else $('zKq').innerHTML = '<div class="nho" style="color:#C0392B">Chưa đưa lên được: ' + RD.esc(e.message) + '</div>'; }
    b.disabled = false; b.textContent = '📚 Tạo slide zoom & đưa vào Chứng nhận ClickLearn';
  };
  // ---------- Lưu vào SlideBox ----------
  const SB_TEN = { tin3: 'Tin học 3', tin4: 'Tin học 4', tin5: 'Tin học 5', tin6: 'Tin học 6', tin7: 'Tin học 7', tin8: 'Tin học 8', tin9: 'Tin học 9', cn3: 'Công nghệ 3', cn4: 'Công nghệ 4', cn5: 'Công nghệ 5', scratch: 'Lập trình Scratch', minecraft: 'MakeCode Minecraft', khac: 'Chuyên đề khác' };
  // + môn, lớp, bài cô tự thêm (assets/js/danhmuc.js)
  const DMUC = window.DanhMuc, sbTen = id => SB_TEN[id] || DMUC.tenId(id);
  function veSbNhom(chon) {
    const o = $('sbNhom'); o.querySelectorAll('[data-them]').forEach(x => x.remove());
    const g = DMUC.nhom(); if (chon && !SB_TEN[chon] && !g.some(x => x.id === chon) && DMUC.docId(chon)) g.push(DMUC.docId(chon));
    [...new Set(g.map(x => x.mon))].forEach(m => { const e = document.createElement('optgroup'); e.label = m === 'Tin học' || m === 'Công nghệ' || m === 'Chuyên đề' ? m + ' (cô thêm)' : m; e.dataset.them = 1; g.filter(x => x.mon === m).forEach(x => e.append(new Option(x.ten, x.id))); o.append(e); });
    if (chon) o.value = chon; veSbBai();
  }
  function veSbBai() { const g = DMUC.docId($('sbNhom').value); $('sbDsBai').replaceChildren(...(g ? DMUC.dsBai(g.mon, g.khoi) : []).map(t => new Option('', t))); }
  $('sbNhom').onchange = veSbBai;
  const sbThem = loai => e => { e.preventDefault(); DMUC.mo({ loai, nhom: $('sbNhom').value, xong: r => { veSbNhom(r.id); if (r.bai) $('sbTen').value = r.bai; } }); };
  $('sbThem').onclick = sbThem('mon'); $('sbThemBai').onclick = sbThem('bai'); DMUC.ganCSS();
  DMUC.nghe(() => veSbNhom($('sbNhom').value)); veSbNhom($('sbNhom').value); DMUC.tai();
  function doanNhom(d) {
    if (d.slidebox && sbTen(d.slidebox.nhom)) return d.slidebox.nhom;
    const t = IC.boDau([d.nguon, d.title, d.md || '', ...(d.slides || []).slice(0, 3).map(s => [s.title, s.kicker, s.sub, s.lead].join(' '))].join(' ')).toLowerCase();
    if (/scratch/.test(t)) return 'scratch';
    if (/minecraft|makecode/.test(t)) return 'minecraft';
    let m = t.match(/cong nghe\s*(?:lop\s*)?([345])\b/); if (m) return 'cn' + m[1];
    m = t.match(/tin hoc\s*(?:lop\s*)?([3-9])\b/) || t.match(/\blop\s*([3-9])\b/); if (m) return (/cong nghe/.test(t) && +m[1] <= 5 ? 'cn' : 'tin') + m[1];
    const moi = DMUC.nhom().find(g => t.includes(DMUC.bo(g.ten))); if (moi) return moi.id;
    return localStorage.getItem('slidebox_nhom') || 'tin3';
  }
  $('nutSlideBox').onclick = () => {
    veSbNhom(doanNhom(deck)); $('sbTen').value = (deck.slidebox && deck.slidebox.ten) || deck.title; $('sbKq').innerHTML = '';
    $('sbHop').classList.remove('hidden');
  };
  $('sbDong').onclick = () => $('sbHop').classList.add('hidden');
  $('sbTen').addEventListener('keydown', e => e.stopPropagation());
  $('sbLuu').onclick = async () => {
    const nhom = $('sbNhom').value, ten = $('sbTen').value.trim() || deck.title;
    deck.slidebox = { nhom, ten, at: new Date().toISOString() };
    if (deck.slides[0] && deck.slides[0].type === 'cover' && deck.title === deck.slides[0].title) deck.slides[0].title = ten;
    deck.title = ten;
    if (!deck.sbKhoa) deck.sbKhoa = 'may' + Date.now().toString(36);
    const b = $('sbLuu'); b.disabled = true;
    if (!nguoiDung) { try { nguoiDung = await KHO.user(); } catch (e) { } }
    let len = false;
    if (nguoiDung) { await luuMay(); len = !!deck.id && !chuaNhap; }
    // bản trên máy (dùng khi chưa đăng nhập, hoặc lưu lên mạng chưa được)
    let ds = []; try { ds = JSON.parse(localStorage.getItem('slidebox_cuaco') || '[]'); } catch (e) { }
    ds = ds.filter(x => x.k !== deck.sbKhoa);
    let mayOk = true;
    if (!len) { ds.unshift({ k: deck.sbKhoa, nhom, title: ten, themeId, mau: +deck.mau || 0, at: deck.slidebox.at, deck }); try { localStorage.setItem('slidebox_cuaco', JSON.stringify(ds)); } catch (e) { mayOk = false; } }
    else try { localStorage.setItem('slidebox_cuaco', JSON.stringify(ds)); } catch (e) { }
    try { localStorage.setItem(KEY, JSON.stringify({ deck, themeId })); } catch (e) { }
    if (!len) henLuuMay();
    b.disabled = false;
    $('tenBai').textContent = deck.title + ' · ' + deck.slides.length + ' slide';
    if (!len && !mayOk) { $('sbKq').innerHTML = '<div class="nho" style="color:#C0392B;font-weight:700">Bài có nhiều ảnh nên máy không giữ được. Cô đăng nhập (tài khoản ClassLive) ở mục Bài đang làm rồi lưu lại để cất lên mạng nhé.</div>'; return; }
    const u = '../slidebox/?nhom=' + nhom + '#cuaco-' + (len ? deck.id : deck.sbKhoa);
    $('sbKq').innerHTML = `<div class="ket"><b>✅ Đã lưu vào SlideBox – ${RD.esc(sbTen(nhom))}, mục “Bài cô tự tạo”.</b><span class="nho">${len ? '☁ Đã cất lên mạng: mở SlideBox ở máy nào (đã đăng nhập) cũng thấy.' : '💻 Đang lưu trên máy này. Đăng nhập tài khoản ClassLive ở mục Bài đang làm rồi lưu lại để mở được ở máy khác.'}</span><a class="nut xanh-ngoc" href="${u}" target="_blank" rel="noopener" style="align-self:flex-start">📦 Mở trong SlideBox</a></div>`;
  };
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
      phimSua(e);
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
      if (nguoiDung && deck.id) KHO.daTai(deck.id).catch(() => { });
    } catch (e) { console.error(e); bao('Chưa tạo được file PowerPoint: ' + e.message, 8000); }
    dangLam(''); b.disabled = false;
  };

  // phông chữ tải xong → co chữ lại cho đúng
  let refitT; document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { clearTimeout(refitT); refitT = setTimeout(() => document.querySelectorAll('#dsTheme .sl,#dsSlide .sl').forEach(RD.fit), 150); });
  // ---------- Mục "Bài đang làm" ----------
  async function veKho() {
    const box = $('khoNoi');
    try { nguoiDung = await KHO.user(); } catch (e) { box.innerHTML = '<div class="nho">Chưa kết nối được chỗ lưu bài. Bài vẫn được lưu trên máy này.</div>'; return; }
    $('khoXuat').classList.toggle('hidden', !nguoiDung);
    $('khoAi').textContent = nguoiDung ? '· ' + anEmail(nguoiDung.email) : '';
    if (!nguoiDung) {
      box.innerHTML = `<p class="nho" style="margin:0 0 10px">Đăng nhập (dùng chung tài khoản ClassLive) để lưu mọi bài lên mạng: mở lại, đổi tên, xoá, tải lại PowerPoint ở bất kì máy nào.</p>
        <form class="kho-dn" id="fKho"><input id="khoEmail" type="email" placeholder="Email" autocomplete="username" required><input id="khoMk" type="password" placeholder="Mật khẩu" autocomplete="current-password" required><button class="nut" type="submit">Đăng nhập</button><span class="nho" id="khoLoi" style="color:#C0392B;font-weight:700"></span></form>`;
      $('fKho').onsubmit = async e => {
        e.preventDefault(); $('khoLoi').textContent = '';
        try { await KHO.dangNhap($('khoEmail').value, $('khoMk').value); veKho(); } catch (er) { $('khoLoi').textContent = er.message; }
      };
      return;
    }
    let ds;
    try { ds = await KHO.ds(); }
    catch (e) {
      if (e.code === 'chuaCaiDat') {
        box.innerHTML = `<div class="bao-sql"><b>Cần cài (hoặc cài lại) chỗ lưu bài một lần (khoảng 1 phút):</b> <span class="nho">Đoạn lệnh đã được cập nhật, cô chép bản mới nhé.</span><ol><li>Bấm nút <b>Chép đoạn lệnh</b> bên dưới.</li><li>Mở <a href="https://supabase.com/dashboard" target="_blank" rel="noopener">Supabase</a> → dự án ClassLive → <b>SQL Editor</b> → <b>New query</b>.</li><li>Dán vào (Ctrl + V) → bấm <b>Run</b>. Thấy <i>Success</i> là xong, quay lại đây tải lại trang.</li></ol><button class="nut" id="chepSql" type="button">📋 Chép đoạn lệnh</button> <span class="nho" id="chepOk"></span></div>`;
        $('chepSql').onclick = async () => { try { const t = await (await fetch('supabase.sql?v=' + Date.now())).text(); await navigator.clipboard.writeText(t); $('chepOk').textContent = '✓ Đã chép, cô dán vào Supabase nhé.'; } catch (er) { window.open('supabase.sql', '_blank'); } };
      } else box.innerHTML = '<div class="nho">Chưa tải được danh sách bài (' + RD.esc(e.message) + '). Cô tải lại trang sau ít phút nhé.</div>';
      return;
    }
    if (!ds.length) { box.innerHTML = '<div class="nho">Chưa có bài nào. Cô đưa file lên ở trên, bài sẽ tự lưu vào đây.</div>'; return; }
    box.innerHTML = '<div class="ds-bai">' + ds.map(b => `<div class="bai" data-id="${b.id}"><b>${RD.esc(b.title)}</b><div class="tt"><span>🎨 ${RD.esc(TH.byId(b.theme).ten)}</span><span>${b.so_slide} slide</span><span>✏️ ${ngay(b.updated_at)}</span>${b.downloaded_at ? `<span class="tai">⬇ Đã tải ${ngay(b.downloaded_at)}</span>` : ''}</div>${b.nguon ? `<div class="tt">📄 ${RD.esc(b.nguon.length > 60 ? b.nguon.slice(0, 57) + '…' : b.nguon)}</div>` : ''}<div class="nut-hang"><button class="mo" data-a="mo" type="button">Mở</button><button data-a="tai" type="button">⬇ PowerPoint</button><button data-a="ten" type="button">Đổi tên</button><button data-a="xoa" class="xoa" type="button">Xoá</button></div></div>`).join('') + '</div>';
    box.querySelectorAll('.bai').forEach(el => el.onclick = async e => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      const id = el.dataset.id, b = ds.find(x => x.id === id);
      if (a === 'xoa') { if (!confirm('Chuyển bài "' + b.title + '" vào Thùng rác?\n' + ThungRac.cau())) return; try { await xoaNhieu([id]); } catch (er) { bao('Chưa xoá được: ' + er.message); } return; }
      if (a === 'ten') { const t = prompt('Tên mới cho bài:', b.title); if (!t || !t.trim()) return; try { await KHO.doiTen(id, t.trim()); veKho(); } catch (er) { bao('Chưa đổi được tên: ' + er.message); } return; }
      dangLam('Đang mở bài…');
      try {
        const r = await KHO.lay(id); if (!r) throw new Error('không thấy bài');
        deck = r.deck; deck.id = r.id; deck.title = r.title; if (deck.slides[0] && deck.slides[0].type === 'cover' && a === 'mo') { /* giữ tiêu đề bìa */ }
        themeId = r.theme; dangLam('');
        await batDau(true); chuaNhap = false; ttLuu('☁ Đã lưu nháp');
        if (a === 'tai') $('nutPptx').click();
      } catch (er) { dangLam(''); bao('Chưa mở được bài: ' + er.message); }
    });
  }
  // xoá = cất nguyên bài vào Thùng rác chung (giữ 90 ngày) rồi mới gỡ khỏi Bài đang làm
  async function xoaNhieu(ids) {
    for (const id of ids) {
      const r = await KHO.lay(id); if (!r) continue;
      await ThungRac.them({ loai: 'slide', ten: r.title, phu: r.so_slide + ' slide', du: { dong: r } });
      await KHO.xoa(id); if (deck && deck.id === id) delete deck.id;
    }
    veKho(); bao('Đã chuyển ' + (ids.length > 1 ? ids.length + ' bài' : 'bài') + ' vào 🗑 Thùng rác. ' + ThungRac.cau());
  }
  if (window.ThungRac) ThungRac.chon({ nut: document.querySelector('.kho-dau'), lopNut: 'nut phu nho-nut', hop: () => $('khoNoi'), the: '.bai', ma: t => t.dataset.id, nhan: 'bài', mau: '#7C3AED', nhom: 'slide', bao,
    dieuKien: () => { if (nguoiDung) return true; bao('Cô đăng nhập ở mục Bài đang làm trước nhé.'); return false; }, xoa: xoaNhieu });
  $('khoXuat').onclick = async () => { await KHO.dangXuat(); nguoiDung = null; veKho(); };
  const moBaiQ = new URLSearchParams(location.search).get('bai');   // link từ Kế hoạch dạy học: ?bai=<id>
  veKho().then(() => { const b = moBaiQ && document.querySelector('#khoNoi .bai[data-id="' + CSS.escape(moBaiQ) + '"] [data-a="mo"]'); if (b) b.click(); else if (moBaiQ && !nguoiDung) bao('Cô đăng nhập (tài khoản ClassLive) ở mục Bài đang làm để mở bài này.'); });
  // mở thẳng bài làm dở nếu có ?moLai
  if (/[?&]molai/i.test(location.search)) $('moLai').click();
  window.TS_APP = { get deck() { return deck; }, set deck(d) { deck = d; }, batDau, setTheme(id) { themeId = id; veTheme(); veDS(); }, batChieu };
})();
