// SLIDEBOX: kho slide bài giảng có sẵn theo môn – khối – bài. Dùng chung bộ vẽ slide, theme, PowerPoint, Prezi của Tạo slide.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const TH = window.TS_THEMES, RD = window.TS_RENDER;
  const esc = RD.esc;
  let DS = null, nhom = null, deck = null, themeId = '', mau = 0, showIdx = 0;
  const cache = {};

  $('fontLink').href = TH.fontUrl(TH.list);
  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 3500); }
  function dangLam(t) { $('dangLamChu').textContent = t || ''; $('dangLam').classList.toggle('hidden', !t); }
  const lk = t => esc(t).replace(/https?:\/\/[^\s)]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https:\/\/ptn1095\.github\.io\/PhieuTuongTac\//, '…/')}</a>`);

  // theme mặc định: Tin tiểu học tươi sáng, Tin THCS neon, Công nghệ thiên nhiên; cô đổi thì nhớ theo từng môn – khối
  const themeMacDinh = n => n.mon === 'Công nghệ' ? 'thiennhien' : n.cap === 'th' ? 'hocduong' : 'neon';
  const nhoTheme = () => { try { return JSON.parse(localStorage.getItem('slidebox_theme') || '{}'); } catch (e) { return {}; } };
  function layTheme(n) { const t = nhoTheme()[n.id]; return t && TH.list.some(x => x.id === t.id) ? t : { id: themeMacDinh(n), mau: 0 }; }
  function luuTheme() { const o = nhoTheme(); o[nhom.id] = { id: themeId, mau }; localStorage.setItem('slidebox_theme', JSON.stringify(o)); }
  const theme = () => TH.doiMau(TH.byId(themeId), mau);
  const newCtx = () => ({ used: {}, docTitle: deck ? deck.title : '', kicker: nhom ? nhom.ten : 'Bài giảng' });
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
  function veNhom() {
    const cum = [['Tin học', DS.nhom.filter(n => n.mon === 'Tin học')], ['Công nghệ', DS.nhom.filter(n => n.mon === 'Công nghệ')]];
    $('dsNhom').innerHTML = cum.map(([t, ds]) => `<div class="cum"><b>${t}</b>${ds.map(n => `<button type="button" class="chip${nhom && nhom.id === n.id ? ' chon' : ''}" data-id="${n.id}">Lớp ${n.khoi}</button>`).join('')}</div>`).join('');
  }
  $('dsNhom').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; chonNhom(b.dataset.id); };
  async function chonNhom(id) {
    nhom = DS.nhom.find(n => n.id === id) || DS.nhom[0];
    localStorage.setItem('slidebox_nhom', nhom.id);
    const t = layTheme(nhom); themeId = t.id; mau = t.mau || 0;
    veNhom();
    const tg = nhom.bai.filter(b => b.co.zoom).length;
    $('ghiNhom').innerHTML = `<b>${esc(nhom.ten)}</b> – ${nhom.bai.length} bài, mỗi bài: bìa (dòng Thứ… ngày… để cô điền), Nội dung chính, các mục kèm ghi nhớ, slide ${nhom.cap === 'th' ? '“Trước khi ra về”' : '“Kết thúc giờ học”'}. ${tg} bài có sẵn slide zoom của cô.`;
    await veBai();
  }
  async function veBai() {
    const decks = await taiNhom(nhom.id), q = TH && $('tim').value.trim().toLowerCase();
    const box = $('dsBai');
    const ds = decks.filter(d => !q || window.TS_ICONS.boDau(d.title).includes(window.TS_ICONS.boDau(q)));
    if (!ds.length) { box.innerHTML = '<p class="nho">Không thấy bài nào.</p>'; return; }
    box.innerHTML = '';
    const th = theme();
    ds.forEach(d => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bai';
      const c = d.co;
      b.innerHTML = `<div class="anh"></div><b>${esc(d.title)}</b><div class="huy"><span>${d.slides.length} slide</span>${c.zoom ? '<span class="co">🔍 Slide zoom</span>' : '<span class="chua">Chưa có slide zoom</span>'}${c.phieu ? `<span class="co">📝 ${c.phieu} phiếu</span>` : ''}${c.tro ? `<span class="co">🎮 ${c.tro} trò chơi</span>` : ''}${c.cau ? `<span>🏦 ${c.cau} câu hỏi</span>` : ''}</div>`;
      const ctx = { used: {}, docTitle: d.title, kicker: nhom.ten };
      b.firstChild.appendChild(mkSlide(JSON.parse(JSON.stringify(d.slides[0])), 0, th, ctx));
      b.onclick = () => moBai(d.id);
      box.appendChild(b);
    });
    vua(box);
  }
  let timT; $('tim').oninput = () => { clearTimeout(timT); timT = setTimeout(veBai, 200); };

  // ---------- Xem một bài ----------
  async function moBai(id, khongDayLichSu) {
    const decks = await taiNhom(nhom.id);
    const d = decks.find(x => x.id === id); if (!d) return;
    deck = JSON.parse(JSON.stringify(d));
    if (!khongDayLichSu) history.pushState({ bai: id }, '', '#' + id);
    $('trangKho').classList.add('hidden'); $('trangXem').classList.remove('hidden');
    $('tenBai').textContent = nhom.ten + ' · ' + deck.title;
    $('taiNguyen').innerHTML = lk(deck.slides[0].note || '');
    veTheme(); veDS(); scrollTo(0, 0);
  }
  function veKho(khongDayLichSu) {
    deck = null;
    if (!khongDayLichSu) history.pushState({}, '', location.pathname + location.search);
    $('trangXem').classList.add('hidden'); $('trangKho').classList.remove('hidden');
    veBai();
  }
  $('quayLai').onclick = () => veKho();
  addEventListener('popstate', () => { const id = location.hash.slice(1); if (id && DS) { const n = DS.nhom.find(n => id.startsWith(n.id + '-')); if (n) { if (!nhom || nhom.id !== n.id) chonNhom(n.id).then(() => moBai(id, true)); else moBai(id, true); return; } } veKho(true); });

  function veTheme() {
    $('chonTheme').innerHTML = TH.list.map(t => `<option value="${t.id}"${t.id === themeId ? ' selected' : ''}>${esc(t.ten)}</option>`).join('');
    const th = TH.byId(themeId);
    $('dsMau').innerHTML = TH.MAU.map(d => { const t = TH.doiMau(th, d); return `<button type="button" class="o-mau${mau === d ? ' chon' : ''}" data-d="${d}" title="${d ? 'Đổi màu' : 'Màu gốc'}" style="background:linear-gradient(135deg,${t.c.bg} 0 34%,${t.c.a[0]} 34% 56%,${t.c.a[1]} 56% 78%,${t.c.a[2]} 78%)"></button>`; }).join('');
  }
  $('chonTheme').onchange = e => { themeId = e.target.value; mau = 0; luuTheme(); veTheme(); veDS(); };
  $('dsMau').onclick = e => { const b = e.target.closest('.o-mau'); if (!b) return; mau = +b.dataset.d; luuTheme(); veTheme(); veDS(); };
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
  $('nutChieu').onclick = () => batChieu(0);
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
    const b = $('nutPptx'); b.disabled = true;
    try {
      await window.TS_PPTX.xuat(Object.assign({}, deck, { title: nhom.ten + ' - ' + deck.title }), theme(), (i, n) => dangLam(`Đang làm PowerPoint… ${i}/${n}`), newCtx, mkSlide);
      bao('Đã tải file PowerPoint. Ghi chú tài nguyên nằm trong phần Notes của từng slide.', 6000);
    } catch (e) { console.error(e); bao('Chưa tạo được file PowerPoint: ' + e.message, 8000); }
    dangLam(''); b.disabled = false;
  };
  $('nutSua').onclick = () => {
    const d = { title: deck.title, slides: JSON.parse(JSON.stringify(deck.slides)), nguon: 'SlideBox – ' + nhom.ten };
    d.goc = JSON.parse(JSON.stringify(d.slides));
    try { localStorage.setItem('taoslide_baidang', JSON.stringify({ deck: d, themeId })); } catch (e) { return bao('Máy chưa cho lưu tạm, cô thử lại nhé.'); }
    location.href = '../taoslide/?molai=1';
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
    DS._v = DS.nhom.reduce((t, n) => t + n.bai.length, 0) + '-' + (DS.phienBan || '');
    const q = new URLSearchParams(location.search), id = location.hash.slice(1);
    const n0 = (id && DS.nhom.find(n => id.startsWith(n.id + '-'))) || DS.nhom.find(n => n.id === q.get('nhom')) || DS.nhom.find(n => n.id === localStorage.getItem('slidebox_nhom')) || DS.nhom[0];
    await chonNhom(n0.id);
    if (id) moBai(id, true);
  })().catch(e => { console.error(e); $('dsBai').innerHTML = '<p class="nho">Chưa tải được kho slide, cô tải lại trang nhé.</p>'; });
})();
