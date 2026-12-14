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
  function doanNhom(d) {
    if (d.slidebox && SB_TEN[d.slidebox.nhom]) return d.slidebox.nhom;
    const t = IC.boDau([d.nguon, d.title, d.md || '', ...(d.slides || []).slice(0, 3).map(s => [s.title, s.kicker, s.sub, s.lead].join(' '))].join(' ')).toLowerCase();
    if (/scratch/.test(t)) return 'scratch';
    if (/minecraft|makecode/.test(t)) return 'minecraft';
    let m = t.match(/cong nghe\s*(?:lop\s*)?([345])\b/); if (m) return 'cn' + m[1];
    m = t.match(/tin hoc\s*(?:lop\s*)?([3-9])\b/) || t.match(/\blop\s*([3-9])\b/); if (m) return (/cong nghe/.test(t) && +m[1] <= 5 ? 'cn' : 'tin') + m[1];
    return localStorage.getItem('slidebox_nhom') || 'tin3';
  }
  $('nutSlideBox').onclick = () => {
    $('sbNhom').value = doanNhom(deck); $('sbTen').value = (deck.slidebox && deck.slidebox.ten) || deck.title; $('sbKq').innerHTML = '';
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
    $('sbKq').innerHTML = `<div class="ket"><b>✅ Đã lưu vào SlideBox – ${RD.esc(SB_TEN[nhom])}, mục “Bài cô tự tạo”.</b><span class="nho">${len ? '☁ Đã cất lên mạng: mở SlideBox ở máy nào (đã đăng nhập) cũng thấy.' : '💻 Đang lưu trên máy này. Đăng nhập tài khoản ClassLive ở mục Bài đang làm rồi lưu lại để mở được ở máy khác.'}</span><a class="nut xanh-ngoc" href="${u}" target="_blank" rel="noopener" style="align-self:flex-start">📦 Mở trong SlideBox</a></div>`;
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
      if (a === 'xoa') { if (!confirm('Xoá bài "' + b.title + '"? Không lấy lại được.')) return; try { await KHO.xoa(id); if (deck && deck.id === id) delete deck.id; veKho(); } catch (er) { bao('Chưa xoá được: ' + er.message); } return; }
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
  $('khoXuat').onclick = async () => { await KHO.dangXuat(); nguoiDung = null; veKho(); };
  const moBaiQ = new URLSearchParams(location.search).get('bai');   // link từ Kế hoạch dạy học: ?bai=<id>
  veKho().then(() => { const b = moBaiQ && document.querySelector('#khoNoi .bai[data-id="' + CSS.escape(moBaiQ) + '"] [data-a="mo"]'); if (b) b.click(); else if (moBaiQ && !nguoiDung) bao('Cô đăng nhập (tài khoản ClassLive) ở mục Bài đang làm để mở bài này.'); });
  // mở thẳng bài làm dở nếu có ?moLai
  if (/[?&]molai/i.test(location.search)) $('moLai').click();
  window.TS_APP = { get deck() { return deck; }, set deck(d) { deck = d; }, batDau, setTheme(id) { themeId = id; veTheme(); veDS(); }, batChieu };
})();
