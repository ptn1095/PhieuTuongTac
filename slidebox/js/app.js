// SLIDEBOX: kho slide bài giảng có sẵn theo môn – khối – bài. Dùng chung bộ vẽ slide, theme, PowerPoint, Prezi của Tạo slide.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const TH = window.TS_THEMES, RD = window.TS_RENDER;
  const esc = RD.esc;
  let DS = null, nhom = null, deck = null, themeId = '', mau = 0, showIdx = 0;
  const cache = {};
  const KHO = window.TS_KHO;
  let CUACO = [], cuaCoXong = null;   // bài cô tự lưu từ Tạo slide: trên máy (localStorage) + trên mạng (Supabase, khi đã đăng nhập)
  const docMay = () => { try { return JSON.parse(localStorage.getItem('slidebox_cuaco') || '[]'); } catch (e) { return []; } };
  function taiCuaCo() {
    CUACO = docMay().map(x => ({ k: x.k, nhom: x.nhom, title: x.title, so: x.deck.slides.length, may: true, at: x.at, loai: (x.deck.slidebox || {}).loai || '' }));
    cuaCoXong = (async () => {
      try {
        const r = KHO ? await Promise.race([KHO.dsSlideBox(), new Promise((_, no) => setTimeout(() => no(new Error('chậm')), 8000))]) : [];
        r.forEach(x => x.sb && !CUACO.some(c => c.k === x.id) && CUACO.push({ k: x.id, nhom: x.sb.nhom, title: x.sb.ten || x.title, so: x.so_slide, may: false, at: x.updated_at, loai: x.sb.loai || '' }));
      } catch (e) { console.warn('SlideBox: chưa đọc được bài trên mạng', e); }
    })();
    return cuaCoXong;
  }

  $('fontLink').href = TH.fontUrl(TH.list);
  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 3500); }
  function dangLam(t) { $('dangLamChu').textContent = t || ''; $('dangLam').classList.toggle('hidden', !t); }
  const lk = t => esc(t).replace(/https?:\/\/[^\s)]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https:\/\/ptn1095\.github\.io\/PhieuTuongTac\//, '…/')}</a>`);

  // theme mặc định: Tin tiểu học tươi sáng, Tin THCS neon, Công nghệ thiên nhiên; cô đổi thì nhớ theo từng môn – khối
  // Mỗi bài một phong cách: lần lượt đủ các phong cách, hết một vòng thì sang bộ màu khác → không bài nào trùng kiểu.
  // Cô đổi phong cách / màu của bài nào thì máy nhớ riêng bài đó.
  const VONG_MAU = [0, 40, 100, 160, 210, 290, 320, 70, 130, 250];
  const THU_TU = {};
  function danhSo() { let g = 0; DS.nhom.forEach(n => n.bai.forEach(b => { THU_TU[b.id] = g++; })); }
  function kieuGoc(id) { const g = THU_TU[id] || 0, n = TH.list.length; return { id: TH.list[g % n].id, mau: VONG_MAU[Math.floor(g / n) % VONG_MAU.length] }; }
  const nhoBai = () => { try { return JSON.parse(localStorage.getItem('slidebox_kieu_bai') || '{}'); } catch (e) { return {}; } };
  function kieuBai(id) { const t = nhoBai()[id]; return t && TH.list.some(x => x.id === t.id) ? t : kieuGoc(id); }
  function luuTheme() { const o = nhoBai(), g = kieuGoc(deck.id); if (g.id === themeId && g.mau === mau) delete o[deck.id]; else o[deck.id] = { id: themeId, mau }; localStorage.setItem('slidebox_kieu_bai', JSON.stringify(o)); }
  const theme = () => TH.doiMau(TH.byId(themeId), mau);
  const newCtx = () => ({ used: {}, docTitle: deck ? deck.title : '', kicker: deck && deck.cuaco ? (deck.ga ? 'Bài học hôm nay' : 'Bài giảng') : nhom ? nhom.ten : 'Bài giảng' });
  function mkSlide(s, i, th, ctx, scale) {
    const w = document.createElement('div'); w.innerHTML = RD.slideHTML(s, th, i, ctx);
    const el = w.firstChild; if (scale) el.style.transform = `scale(${scale})`; return el;
  }
  const vua = box => requestAnimationFrame(() => box.querySelectorAll('.anh,.xem').forEach(x => { const sl = x.firstChild; if (!sl) return; sl.style.transform = `scale(${x.clientWidth / RD.W})`; RD.fit(sl); }));

  async function taiNhom(id) {
    if (!cache[id]) cache[id] = fetch('kho/' + id + '.json?v=' + (DS._v || '')).then(r => r.json());
    return cache[id];
  }

  // ---------- Trang kho ----------
  const MON = ['Tin học', 'Công nghệ', 'Chuyên đề'];
  const tenChip = n => n.khoi ? 'Lớp ' + n.khoi : (n.tenCo || n.ten);
  function veNhom() {
    $('dsNhom').innerHTML = MON.map(m => [m, DS.nhom.filter(n => n.mon === m)]).filter(x => x[1].length).map(([t, ds]) => `<div class="cum"><b>${t}</b>${ds.map(n => `<button type="button" class="chip${nhom && nhom.id === n.id ? ' chon' : ''}" data-id="${n.id}">${esc(tenChip(n))}</button>`).join('')}</div>`).join('');
  }
  $('dsNhom').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; chonNhom(b.dataset.id); };
  async function chonNhom(id) {
    nhom = DS.nhom.find(n => n.id === id) || DS.nhom[0];
    localStorage.setItem('slidebox_nhom', nhom.id);
    veNhom();
    const tg = nhom.bai.filter(b => b.co.zoom).length;
    $('ghiNhom').innerHTML = `<b>${esc(nhom.ten)}</b> – ${nhom.bai.length} bài${nhom.khoi ? '' : ' (chuyên đề)'}, mỗi bài: bìa (dòng Thứ… ngày… để cô điền), Nội dung chính, các mục kèm ghi nhớ, slide ${nhom.cap === 'th' ? '“Trước khi ra về”' : '“Kết thúc giờ học”'}. ${tg} bài có sẵn slide zoom của cô.`;
    await veBai();
  }
  async function veBai() {
    const decks = await taiNhom(nhom.id), q = TH && $('tim').value.trim().toLowerCase();
    veCuaCo(q);
    const box = $('dsBai');
    const ds = decks.filter(d => !q || window.TS_ICONS.boDau(d.title).includes(window.TS_ICONS.boDau(q)));
    if (!ds.length) { box.innerHTML = '<p class="nho">Không thấy bài nào.</p>'; return; }
    box.innerHTML = '';
    ds.forEach(d => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bai';
      const c = d.co;
      b.innerHTML = `<div class="anh"></div><b>${esc(d.title)}</b><div class="huy"><span>${d.slides.length} slide</span>${c.zoom ? '<span class="co">🔍 Slide zoom</span>' : '<span class="chua">Chưa có slide zoom</span>'}${c.phieu ? `<span class="co">📝 ${c.phieu} phiếu</span>` : ''}${c.tro ? `<span class="co">🎮 ${c.tro} trò chơi</span>` : ''}${c.cau ? `<span>🏦 ${c.cau} câu hỏi</span>` : ''}</div>`;
      const ctx = { used: {}, docTitle: d.title, kicker: nhom.ten };
      const k = kieuBai(d.id);
      b.firstChild.appendChild(mkSlide(JSON.parse(JSON.stringify(d.slides[0])), 0, TH.doiMau(TH.byId(k.id), k.mau), ctx));
      b.onclick = () => moBai(d.id);
      box.appendChild(b);
    });
    vua(box);
  }
  function veCuaCo(q) {
    const box = $('cuaCo');
    const ds = CUACO.filter(x => x.nhom === nhom.id && (!q || window.TS_ICONS.boDau(x.title).includes(window.TS_ICONS.boDau(q))));
    box.innerHTML = `<h2>📂 Bài cô tự tạo – ${esc(nhom.ten)} <a href="../taoslide/">＋ Tạo từ giáo án rồi bấm “📦 Lưu vào SlideBox”</a> <a href="#" data-tailen="1">⬆ Tải PowerPoint / Google Slides / video có sẵn</a></h2>` + (ds.length ? '<div class="ds-bai"></div>' : '<p class="nho" style="margin:0">Chưa có bài nào. Cô bấm <b>⬆ Tải bài có sẵn lên</b> để đưa file PowerPoint / link Google Slides vào, hoặc ở “Tạo slide từ giáo án” bấm <b>📦 Lưu vào SlideBox</b> và chọn mục này.</p>');
    const tl = box.querySelector('[data-tailen]'); if (tl) tl.onclick = e => { e.preventDefault(); moTaiLen(); };
    if (!ds.length) return;
    const g = box.querySelector('.ds-bai');
    ds.forEach(x => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bai';
      b.innerHTML = `<div class="anh" style="display:grid;place-items:center;font-size:54px;background:linear-gradient(135deg,#FFE9C7,#D9F2F3)">${x.loai === 'gs' ? '🟨' : x.loai === 'video' ? '🎬' : x.loai === 'pptx' ? '📊' : '🪄'}</div><b>${esc(x.title)}</b><div class="huy"><span>${x.loai === 'gs' ? 'Google Slides' : x.loai === 'video' ? 'Video' : x.so + ' slide'}</span>${x.loai === 'pptx' ? '<span class="co">PowerPoint tải lên</span>' : ''}<span class="cua">${x.may ? '💻 Lưu trên máy này' : '☁ Lưu trên mạng'}</span></div>`;
      b.onclick = () => moBai('cuaco-' + x.k);
      g.appendChild(b);
    });
  }
  let timT; $('tim').oninput = () => { clearTimeout(timT); timT = setTimeout(veBai, 200); };

  // ---------- Xem một bài ----------
  async function moBai(id, khongDayLichSu) {
    let d = null;
    if (id.startsWith('cuaco-')) {
      const k = id.slice(6), e = CUACO.find(x => x.k === k); if (!e) return bao('Không thấy bài này trong SlideBox.');
      if (e.nhom !== nhom.id) await chonNhom(e.nhom);
      try {
        if (e.may) { const m = docMay().find(x => x.k === k); d = JSON.parse(JSON.stringify(m.deck)); themeId = m.themeId; mau = m.mau || 0; }
        else { dangLam('Đang mở bài…'); const r = await KHO.lay(k); dangLam(''); d = r.deck; d.id = r.id; themeId = r.theme; mau = +d.mau || 0; }
      } catch (er) { dangLam(''); return bao('Chưa mở được bài: ' + er.message); }
      if (!TH.list.some(t => t.id === themeId)) themeId = 'hocduong';
      d.cuaco = e;
    } else {
      const decks = await taiNhom(nhom.id);
      d = decks.find(x => x.id === id); if (!d) return;
      const t = kieuBai(d.id); themeId = t.id; mau = t.mau || 0;
    }
    deck = JSON.parse(JSON.stringify(d));
    if (!khongDayLichSu) history.pushState({ bai: id }, '', '#' + id);
    $('trangKho').classList.add('hidden'); $('trangXem').classList.remove('hidden');
    $('tenBai').textContent = nhom.ten + ' · ' + deck.title;
    $('taiNguyen').innerHTML = deck.cuaco ? `📂 Bài cô tự tạo ở “Tạo slide từ giáo án”, ${deck.cuaco.may ? 'đang lưu trên máy này' : 'đã lưu trên mạng'}. Muốn sửa: bấm ✏️ Sửa thêm, sửa xong bấm lại 📦 Lưu vào SlideBox.` : lk(deck.slides[0].note || '');
    $('nutGo').classList.toggle('hidden', !deck.cuaco);
    const nh = nhung(deck);
    $('gsXem').classList.toggle('hidden', !nh); $('dsSlide').classList.toggle('hidden', !!nh);
    document.querySelector('.hang-theme').classList.toggle('hidden', !!nh);
    ['nutPrezi', 'nutSua', 'nutCL'].forEach(x => $(x).classList.toggle('hidden', !!nh));
    $('nutPptx').classList.toggle('hidden', !!(nh && nh.video));
    $('gsKhung').src = nh ? nh.embed : 'about:blank';
    $('gsKhung').setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
    if (nh && !nh.video) $('taiNguyen').innerHTML = `🟨 Bài Google Slides cô tải lên. Bấm ▶ Trình chiếu để chiếu toàn màn hình${nh.pptx ? ', ⬇ Tải PowerPoint để lấy file về máy' : ''}. Mở bản gốc: ${lk(nh.url)}`;
    if (nh && nh.video) $('taiNguyen').innerHTML = `🎬 Video ${nh.yt ? 'YouTube' : 'Google Drive'} cô gắn vào SlideBox (không tốn chỗ lưu, chỉ lưu đường link). Bấm ▶ Trình chiếu để xem toàn màn hình. Link gốc: ${lk(nh.url)}`;
    const goc = deck.gocFile; $('nutGoc').classList.toggle('hidden', !goc); if (goc) { $('nutGoc').href = goc.url; $('nutGoc').textContent = '⬇ File gốc (' + (goc.ten || 'PowerPoint') + ')'; }
    if (goc) $('taiNguyen').innerHTML = `📊 Bài PowerPoint cô tải lên (${esc(goc.ten || '')}). Máy đã đọc thành slide SlideBox: trình chiếu, Prezi, đổi phong cách, sang ClassLive được. Bấm ⬇ File gốc để tải lại đúng file của cô.`;
    $('nutKH').href = '../kehoach/#/moi?' + new URLSearchParams({ nhom: deck.cuaco ? deck.cuaco.nhom : nhom.id, ten: deck.title }).toString(); $('kieuGoc').classList.toggle('hidden', !!deck.cuaco);
    veTheme(); veDS(); scrollTo(0, 0);
  }
  function veKho(khongDayLichSu) {
    deck = null;
    if (!khongDayLichSu) history.pushState({}, '', location.pathname + location.search);
    $('trangXem').classList.add('hidden'); $('trangKho').classList.remove('hidden');
    veBai();
  }
  $('quayLai').onclick = () => veKho();
  addEventListener('popstate', () => { const id = location.hash.slice(1); if (id && DS && id.startsWith('cuaco-')) { moBai(id, true); return; } if (id && DS) { const n = DS.nhom.find(n => id.startsWith(n.id + '-')); if (n) { if (!nhom || nhom.id !== n.id) chonNhom(n.id).then(() => moBai(id, true)); else moBai(id, true); return; } } veKho(true); });

  function veTheme() {
    $('chonTheme').innerHTML = TH.list.map(t => `<option value="${t.id}"${t.id === themeId ? ' selected' : ''}>${esc(t.ten)}</option>`).join('');
    const th = TH.byId(themeId);
    $('dsMau').innerHTML = TH.MAU.map(d => { const t = TH.doiMau(th, d); return `<button type="button" class="o-mau${mau === d ? ' chon' : ''}" data-d="${d}" title="${d ? 'Đổi màu' : 'Màu gốc'}" style="background:linear-gradient(135deg,${t.c.bg} 0 34%,${t.c.a[0]} 34% 56%,${t.c.a[1]} 56% 78%,${t.c.a[2]} 78%)"></button>`; }).join('');
  }
  $('kieuGoc').onclick = () => { const o = nhoBai(); delete o[deck.id]; localStorage.setItem('slidebox_kieu_bai', JSON.stringify(o)); const t = kieuGoc(deck.id); themeId = t.id; mau = t.mau; veTheme(); veDS(); };
  $('chonTheme').onchange = e => { themeId = e.target.value; mau = 0; if (!deck.cuaco) luuTheme(); veTheme(); veDS(); };
  $('dsMau').onclick = e => { const b = e.target.closest('.o-mau'); if (!b) return; mau = +b.dataset.d; if (!deck.cuaco) luuTheme(); veTheme(); veDS(); };
  $('hienGhi').onchange = () => $('dsSlide').classList.toggle('an-ghi', !$('hienGhi').checked);

  function veDS() {
    const box = $('dsSlide'); box.innerHTML = '';
    const th = theme(), ctx = newCtx();
    deck.slides.forEach((s, i) => {
      const k = document.createElement('div'); k.className = 'khung';
      k.innerHTML = `<div class="xem" title="Bấm để trình chiếu từ slide này"></div><div class="so">Slide ${i + 1}</div>${s.note ? `<div class="ghi">🗒 ${lk(s.note)}</div>` : ''}`;
      k.firstChild.appendChild(mkSlide(s, i, th, ctx));
      k.firstChild.onclick = () => batChieu(i);
      box.appendChild(k);
    });
    vua(box);
  }

  // ---------- Trình chiếu ----------
  function veChieu() {
    const v = $('chieuVung'), sc = Math.min(innerWidth / RD.W, innerHeight / RD.H);
    v.style.width = RD.W * sc + 'px'; v.style.height = RD.H * sc + 'px'; v.innerHTML = '';
    const el = mkSlide(deck.slides[showIdx], showIdx, theme(), newCtx(), sc);
    v.appendChild(el); RD.fit(el); el.classList.add('choi');
    $('tien').style.width = ((showIdx + 1) / deck.slides.length * 100) + '%';
  }
  function chieu(i) { showIdx = Math.max(0, Math.min(deck.slides.length - 1, i)); veChieu(); }
  function batChieu(i) { $('chieu').classList.remove('hidden'); const r = document.documentElement; if (r.requestFullscreen) r.requestFullscreen().catch(() => { }); chieu(i || 0); }
  function tatChieu() { $('chieu').classList.add('hidden'); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); }
  $('nutChieu').onclick = () => {
    const nh = nhung(deck);
    if (nh && nh.video) { const k = $('gsKhung'); (k.requestFullscreen ? k.requestFullscreen() : Promise.reject()).catch(() => window.open(nh.present, '_blank', 'noopener')); return; }
    if (nh) { window.open(nh.present, '_blank', 'noopener'); return; }
    batChieu(0);
  };
  $('cTruoc').onclick = e => { e.stopPropagation(); chieu(showIdx - 1); };
  $('cSau').onclick = e => { e.stopPropagation(); chieu(showIdx + 1); };
  $('cThoat').onclick = e => { e.stopPropagation(); tatChieu(); };
  $('chieu').addEventListener('click', e => { if (e.clientX < innerWidth * .25) chieu(showIdx - 1); else chieu(showIdx + 1); });
  let hideT; $('chieu').addEventListener('mousemove', () => { $('chieu').classList.add('chuot'); clearTimeout(hideT); hideT = setTimeout(() => $('chieu').classList.remove('chuot'), 1800); });
  document.addEventListener('keydown', e => {
    if ($('chieu').classList.contains('hidden')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); chieu(showIdx + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); chieu(showIdx - 1); }
    else if (e.key === 'Home') chieu(0); else if (e.key === 'End') chieu(deck.slides.length - 1);
    else if (e.key === 'Escape') tatChieu();
  });
  document.addEventListener('fullscreenchange', () => { if (!$('chieu').classList.contains('hidden')) veChieu(); });
  addEventListener('resize', () => { if (!$('chieu').classList.contains('hidden')) veChieu(); });

  // ---------- Prezi, PowerPoint, sửa thêm ----------
  $('nutPrezi').onclick = () => window.TS_PREZI.bat({ deck, theme: theme(), mkSlide, newCtx, RD, start: 0 });
  $('nutPptx').onclick = async () => {
    if (deck.gslide) { const l = nhung(deck); if (l.pptx) location.href = l.pptx; else bao('Link Google Slides dạng “Xuất bản lên web” không tải được PowerPoint. Cô mở bản gốc rồi chọn Tệp → Tải xuống nhé.', 7000); return; }
    const b = $('nutPptx'); b.disabled = true;
    try {
      await window.TS_PPTX.xuat(Object.assign({}, deck, { title: deck.cuaco ? deck.title : nhom.ten + ' - ' + deck.title }), theme(), (i, n) => dangLam(`Đang làm PowerPoint… ${i}/${n}`), newCtx, mkSlide);
      bao('Đã tải file PowerPoint. Ghi chú tài nguyên nằm trong phần Notes của từng slide.', 6000);
    } catch (e) { console.error(e); bao('Chưa tạo được file PowerPoint: ' + e.message, 8000); }
    dangLam(''); b.disabled = false;
  };
  $('nutSua').onclick = () => {
    if (deck.cuaco && !deck.cuaco.may) { location.href = '../taoslide/?bai=' + encodeURIComponent(deck.cuaco.k); return; }
    if (deck.cuaco) { const d = JSON.parse(JSON.stringify(deck)); delete d.cuaco; try { localStorage.setItem('taoslide_baidang', JSON.stringify({ deck: d, themeId })); } catch (e) { return bao('Máy chưa cho lưu tạm, cô thử lại nhé.'); } location.href = '../taoslide/?molai=1'; return; }
    const d = { title: deck.title, slides: JSON.parse(JSON.stringify(deck.slides)), nguon: 'SlideBox – ' + nhom.ten };
    d.goc = JSON.parse(JSON.stringify(d.slides));
    try { localStorage.setItem('taoslide_baidang', JSON.stringify({ deck: d, themeId })); } catch (e) { return bao('Máy chưa cho lưu tạm, cô thử lại nhé.'); }
    location.href = '../taoslide/?molai=1';
  };

  $('nutGo').onclick = async () => {
    const e = deck && deck.cuaco; if (!e) return;
    if (!confirm('Gỡ bài "' + deck.title + '" khỏi SlideBox?\n' + (e.may ? 'Bài trên máy này sẽ bị xoá khỏi SlideBox.' : 'Bài vẫn còn trong mục Bài đang làm của Tạo slide.'))) return;
    try {
      if (e.may) localStorage.setItem('slidebox_cuaco', JSON.stringify(docMay().filter(x => x.k !== e.k)));
      else await KHO.goSlideBox(e.k);
      CUACO = CUACO.filter(x => x !== e); bao('Đã gỡ khỏi SlideBox.'); veKho();
    } catch (er) { bao('Chưa gỡ được: ' + er.message); }
  };

  // ---------- Google Slides ----------
  // video: YouTube / Google Drive → khung xem nhúng
  function vidLink(url) {
    const u = String(url || ''), yt = u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    if (/youtu/.test(u) && yt) return { video: 1, yt: 1, url: u, embed: 'https://www.youtube.com/embed/' + yt[1] + '?rel=0', present: 'https://www.youtube.com/watch?v=' + yt[1] };
    const dr = /drive\.google\.com/.test(u) && (u.match(/\/file\/d\/([\w-]{10,})/) || u.match(/[?&]id=([\w-]{10,})/));
    if (dr) return { video: 1, url: u, embed: 'https://drive.google.com/file/d/' + dr[1] + '/preview', present: 'https://drive.google.com/file/d/' + dr[1] + '/view' };
    return null;
  }
  const nhung = d => d.video ? vidLink(d.video.url) : d.gslide ? Object.assign({ url: d.gslide.url }, gsLink(d.gslide)) : null;
  function gsLink(g) {
    const pub = String(g.url).match(/presentation\/d\/e\/([\w-]+)/), m = String(g.url).match(/presentation\/d\/([\w-]{20,})/);
    if (pub) { const b = 'https://docs.google.com/presentation/d/e/' + pub[1]; return { embed: b + '/embed?start=false&loop=false', present: b + '/embed?start=true&loop=false', pptx: '' }; }
    const b = 'https://docs.google.com/presentation/d/' + (m ? m[1] : '');
    return { embed: b + '/embed?start=false&loop=false&delayms=3000', present: b + '/present', pptx: b + '/export/pptx' };
  }

  // ---------- Tải bài có sẵn lên (PowerPoint / Google Slides) → lưu lên mạng ----------
  const loaiTL = () => document.querySelector('input[name=tlLoai]:checked').value;
  function veNhomTL() { const m = $('tlMon').value; $('tlNhom').innerHTML = DS.nhom.filter(n => n.mon === m).map(n => `<option value="${n.id}">${esc(n.ten)}</option>`).join(''); }
  async function kiemDN() {
    let u = null; try { u = KHO && await KHO.user(); } catch (e) { }
    $('tlDN').classList.toggle('hidden', !!u); return u;
  }
  function moTaiLen() {
    $('tlMon').innerHTML = MON.map(m => `<option>${m}</option>`).join('');
    $('tlMon').value = nhom ? nhom.mon : 'Tin học'; veNhomTL(); if (nhom) $('tlNhom').value = nhom.id;
    $('tlKq').innerHTML = ''; $('tlTen').value = ''; $('tlFile').value = ''; $('tlLink').value = ''; $('tlVid').value = '';
    $('tlHop').classList.remove('hidden'); kiemDN();
  }
  $('nutTaiLen').onclick = moTaiLen;
  $('tlDong').onclick = () => $('tlHop').classList.add('hidden');
  $('tlHop').addEventListener('click', e => { if (e.target === $('tlHop')) $('tlHop').classList.add('hidden'); });
  $('tlMon').onchange = veNhomTL;
  document.querySelectorAll('input[name=tlLoai]').forEach(r => r.onchange = () => { const l = loaiTL(); $('tlFileO').classList.toggle('hidden', l !== 'pptx'); $('tlGsO').classList.toggle('hidden', l !== 'gs'); $('tlVidO').classList.toggle('hidden', l !== 'video'); });
  $('tlFile').onchange = () => { const f = $('tlFile').files[0]; if (f && !$('tlTen').value.trim()) $('tlTen').value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim(); };
  $('tlDangNhap').onclick = async () => {
    const b = $('tlDangNhap'); b.disabled = true;
    try { await KHO.dangNhap($('tlEmail').value, $('tlMk').value); $('tlMk').value = ''; await kiemDN(); kq('Đã đăng nhập. Cô bấm ☁ Lưu lên SlideBox nhé.'); taiCuaCo().then(() => { if (!deck) veCuaCo(''); }); }
    catch (e) { kq(e.message, 1); }
    b.disabled = false;
  };
  const kq = (t, loi) => { $('tlKq').innerHTML = `<div class="${loi ? 'loi' : 'ket'}">${esc(t)}</div>`; };
  $('tlLuu').onclick = async () => {
    const nh = $('tlNhom').value, n = DS.nhom.find(x => x.id === nh), loai = loaiTL();
    if (!KHO) return kq('Chưa kết nối được chỗ lưu trên mạng.', 1);
    const f = $('tlFile').files[0], link = loai === 'video' ? $('tlVid').value.trim() : $('tlLink').value.trim();
    if (loai === 'pptx' && !f) return kq('Cô chọn file PowerPoint (.pptx) trước nhé.', 1);
    if (loai === 'pptx' && !/\.pptx$/i.test(f.name)) return kq(/\.ppt$/i.test(f.name) ? 'File .ppt (PowerPoint cũ): cô mở trong PowerPoint → Lưu thành → .pptx rồi chọn lại nhé.' : 'Cô chọn đúng file PowerPoint (.pptx) nhé.', 1);
    if (loai === 'gs' && !/docs\.google\.com\/presentation\/d\//.test(link)) return kq('Link chưa đúng. Link Google Slides có dạng docs.google.com/presentation/d/…', 1);
    if (loai === 'video' && !vidLink(link)) return kq('Link video chưa đúng. Cô dán link YouTube (youtube.com/watch?v=… hoặc youtu.be/…) hoặc link Google Drive (drive.google.com/file/d/…) nhé.', 1);
    const u = await kiemDN(); if (!u) return kq('Cô đăng nhập tài khoản ClassLive ở ô phía trên trước nhé.', 1);
    const b = $('tlLuu'); b.disabled = true;
    const ten = $('tlTen').value.trim(), at = new Date().toISOString();
    let d, ghi = '';
    try {
      if (loai === 'video') {
        const t = ten || 'Video bài học';
        d = { title: t, nguon: 'Video', video: { url: link }, slides: [{ type: 'cover', kicker: n.ten, title: t }] };
      } else if (loai === 'gs') {
        const t = ten || 'Bài Google Slides';
        d = { title: t, nguon: 'Google Slides', gslide: { url: link }, slides: [{ type: 'cover', ngay: 'Thứ ………… ngày ……… tháng ……… năm 20………', kicker: n.ten, title: t }] };
      } else {
        dangLam('Đang đọc ' + f.name + '…');
        d = await window.TS_DOCPPTX.fromPptx(await f.arrayBuffer(), { mode: '', fileName: f.name.replace(/\.[^.]+$/, '') }, (i, k) => dangLam(`Đang đọc PowerPoint… slide ${i}/${k}`));
        if (ten) { if (d.slides[0] && d.slides[0].type === 'cover' && d.slides[0].title === d.title) d.slides[0].title = ten; d.title = ten; }
        d.nguon = f.name;
        ghi += await catAnh(d);
        dangLam('Đang cất file gốc lên mạng…');
        try { d.gocFile = { url: await KHO.taiTep(f, 'slidebox'), ten: f.name }; } catch (e) { console.warn(e); ghi = ' (Chưa cất được file gốc: ' + e.message + ' – bài vẫn dùng được.)'; }
      }
      d.slidebox = { nhom: nh, ten: d.title, at, loai: loai };
      const k = kieuGoc('tl-' + Date.now());
      d.mau = k.mau;
      dangLam('Đang lưu lên SlideBox…');
      const r = await KHO.luu(d, TH.list[Math.floor(Math.random() * TH.list.length)].id);
      dangLam('');
      CUACO.unshift({ k: r.id, nhom: nh, title: d.title, so: d.slides.length, may: false, at, loai });
      kq('✅ Đã lưu vào SlideBox – ' + n.ten + ', mục “Bài cô tự tạo”.' + ghi);
      setTimeout(async () => { $('tlHop').classList.add('hidden'); await chonNhom(nh); moBai('cuaco-' + r.id); }, 900);
    } catch (e) { console.error(e); dangLam(''); kq('Chưa lưu được: ' + (e.message || e) + (/scan|chữ/.test(e.message || '') ? '' : ''), 1); }
    b.disabled = false;
  };

  // ảnh trong bài: cất từng ảnh vào kho tệp, trong kho dữ liệu chỉ giữ đường link (đỡ tốn chỗ)
  async function catAnh(d) {
    const gap = new Map(), viec = [];
    (function duyet(o) { if (!o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string' && /^data:image\/[\w+.-]+;base64,/.test(v) && v.length > 3000) { if (!gap.has(v)) gap.set(v, null); viec.push([o, k, v]); } else if (v && typeof v === 'object') duyet(v); } })(d.slides);
    let i = 0, loi = 0;
    for (const v of gap.keys()) {
      i++; dangLam(`Đang cất ảnh lên mạng… ${i}/${gap.size}`);
      try {
        const b = await (await fetch(v)).blob(), duoi = (b.type.split('/')[1] || 'png').replace('jpeg', 'jpg').replace('svg+xml', 'svg');
        gap.set(v, await KHO.taiTep(new File([b], `anh-${i}.${duoi}`, { type: b.type }), 'slidebox/anh'));
      } catch (e) { console.warn('Chưa cất được ảnh', e); loi++; }
    }
    viec.forEach(([o, k, v]) => { if (gap.get(v)) o[k] = gap.get(v); });
    return loi ? ` (${loi} ảnh chưa cất được lên kho tệp nên vẫn để trong bài.)` : '';
  }

  // ---------- Sang ClassLive: mỗi mục một trang chữ, câu hỏi của mục ngay sau ----------
  const chu = x => (x == null ? '' : typeof x === 'string' ? x : x.t || x.text || '').replace(/\*\*/g, '').trim();
  function dongSlide(s) {
    const L = [];
    if (s.lead) L.push(chu(s.lead));
    (s.items || []).forEach((x, i) => { const t = chu(x); if (!t) return; L.push(s.type === 'agenda' ? `${i + 1}. ${t}` : ((x && x.d ? '    – ' : '• ') + t)); });
    (s.cards || []).forEach(c => L.push(`${c.icon && !/^[a-z-]+$/.test(c.icon) ? c.icon + ' ' : '• '}${chu(c.t)}${c.s ? ': ' + chu(c.s) : ''}`));
    (s.steps || []).forEach((t, i) => L.push(`${i + 1}. ${chu(t)}`));
    (s.timeline || []).forEach(t => L.push(`• ${t.time}: ${t.text}`));
    (s.stats || []).forEach(t => L.push(`• ${t.num}${t.unit || ''} ${t.label || ''}`));
    if (s.left && s.right) [s.left, s.right].forEach(c => { L.push(chu(c.title) + ':'); (c.items || []).forEach(t => L.push('• ' + chu(t))); });
    if (s.def) L.push((s.term ? s.term + ': ' : '') + chu(s.def));
    if (s.rows) s.rows.slice(0, 8).forEach(r => L.push((Array.isArray(r) ? r : [r]).map(chu).join(' | ')));
    if (s.sub) L.push(chu(s.sub));
    if (s.text && typeof s.text === 'string') L.push(s.text);
    return L.filter(Boolean).join('\n');
  }
  const cauQ = c => ({ type: 'quiz', q: c.q, o: c.o.slice(0, 4), a: c.a != null && c.a < 4 ? c.a : 0, why: c.why || '', points: 10, time: 30 });
  function sangCL(d) {
    const items = []; let soCau = 0;
    const tenMon = d.cuaco ? (DS.nhom.find(n => n.id === d.cuaco.nhom) || {}).ten : nhom.ten;
    const cuoi = d.slides[d.slides.length - 1], coCuoi = cuoi && (cuoi.type === 'end' || /^(Kết thúc giờ học|Trước khi ra về)/i.test(cuoi.title || ''));
    d.slides.forEach((s, i) => {
      if (coCuoi && i === d.slides.length - 1) return;
      if (s.type === 'quiz' && s.quiz) { const o = s.quiz.opts || s.quiz.o || []; if (o.length >= 2) { items.push(cauQ({ q: s.quiz.q, o, a: s.quiz.ans != null ? s.quiz.ans : s.quiz.a })); soCau++; } return; }
      if (s.type === 'cover') { items.push({ type: 'text', title: s.title || d.title, body: [s.kicker || tenMon, s.sub].filter(Boolean).join('\n') }); return; }
      const body = dongSlide(s);
      if (s.title || body) items.push({ type: 'text', title: chu(s.title) || d.title, body });
      (s.cau || []).forEach(c => { if (c.o && c.o.length >= 2) { items.push(cauQ(c)); soCau++; } });
    });
    if (!soCau && d.cauNH) d.cauNH.forEach(c => { if (c.o && c.o.length >= 2) { items.push(cauQ(c)); soCau++; } });
    if (coCuoi) items.push({ type: 'text', title: chu(cuoi.title) || 'Kết thúc', body: dongSlide(cuoi) });
    return { items, soCau };
  }
  $('nutCL').onclick = () => {
    const { items, soCau } = sangCL(deck);
    const title = (deck.cuaco ? '' : nhom.ten + ' – ') + deck.title;
    if (!confirm(`Tạo bài giảng ClassLive “${title}”?\n${items.length - soCau} trang chữ + ${soCau} câu hỏi trắc nghiệm.\nCô sửa thêm được trong ClassLive.`)) return;
    try { localStorage.setItem('nganhang_classlive', JSON.stringify({ title, items, luc: Date.now(), nguon: 'SlideBox' })); } catch (e) { return bao('Máy chưa cho lưu tạm, cô thử lại nhé.'); }
    window.open('../classlive/#/gv', '_blank');
  };

  // ---------- Tab ----------
  document.querySelectorAll('.tab').forEach(t => t.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('chon', x === t));
    const ga = t.dataset.tab === 'giaoan';
    $('trangGiaoAn').classList.toggle('hidden', !ga);
    if (ga) { $('trangKho').classList.add('hidden'); $('trangXem').classList.add('hidden'); }
    else if (deck) $('trangXem').classList.remove('hidden'); else $('trangKho').classList.remove('hidden');
  });

  // ---------- Bắt đầu ----------
  (async () => {
    DS = await fetch('kho/ds.json?t=' + Date.now()).then(r => r.json());
    danhSo();
    DS._v = DS.nhom.reduce((t, n) => t + n.bai.length, 0) + '-' + (DS.phienBan || '');
    const q = new URLSearchParams(location.search), id = location.hash.slice(1);
    const n0 = (id && DS.nhom.find(n => id.startsWith(n.id + '-'))) || DS.nhom.find(n => n.id === q.get('nhom')) || DS.nhom.find(n => n.id === localStorage.getItem('slidebox_nhom')) || DS.nhom[0];
    taiCuaCo();
    await chonNhom(n0.id);
    cuaCoXong.then(() => { if (!deck) veCuaCo($('tim').value.trim().toLowerCase()); if (id && id.startsWith('cuaco-')) moBai(id, true); });
    if (id && !id.startsWith('cuaco-')) moBai(id, true);
  })().catch(e => { console.error(e); $('dsBai').innerHTML = '<p class="nho">Chưa tải được kho slide, cô tải lại trang nhé.</p>'; });
})();
