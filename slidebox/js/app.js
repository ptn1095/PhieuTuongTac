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
  // Môn – lớp cô tự thêm (assets/js/danhmuc.js): thành nhóm không có bài sẵn, chỉ chứa bài cô tự tạo / tải lên
  const DMUC = window.DanhMuc; DMUC.ganCSS();
  const cacMon = () => [...new Set(['Tin học', 'Công nghệ'].concat(DMUC.dsMon(), DS.nhom.filter(n => n.mon !== 'Chuyên đề').map(n => n.mon), 'Chuyên đề'))];
  const laSo = k => /^\d+$/.test(k);
  const tenChip = n => laSo(n.khoi) && +n.khoi ? 'Lớp ' + n.khoi : (n.tenCo || (n.them ? DMUC.tenKhoi(n.khoi) : n.ten));
  function ganNhom(...giu) {   // giu: mã nhóm phải có (bài đang mở, link)
    const can = new Set(giu.concat(nhom && nhom.id, CUACO.map(x => x.nhom)).filter(Boolean)), co = new Set(DMUC.nhom().map(g => g.id));
    DS.nhom = DS.nhom.filter(n => !n.them || co.has(n.id) || can.has(n.id));
    [...co, ...can].forEach(id => { const g = DMUC.docId(id); if (g && !DS.nhom.some(n => n.id === id)) DS.nhom.push({ id, ten: g.ten, tenCo: '', mon: g.mon, khoi: g.khoi, cap: +g.khoi > 5 ? 'thcs' : 'th', bai: [], them: true }); });
    const so = n => laSo(n.khoi) ? +n.khoi || 50 : 60;
    DS.nhom = DS.nhom.map((n, i) => [n, i]).sort((a, b) => a[0].mon === b[0].mon ? so(a[0]) - so(b[0]) || a[1] - b[1] : a[1] - b[1]).map(x => x[0]);
  }
  const themMuc = loai => DMUC.mo({ loai, nhom: loai !== 'mon' && nhom ? nhom.id : '', xong: r => { ganNhom(r.id); moCum = ''; TMC = ''; chonNhom(r.id); } });
  let moCum = '';   // môn đang xổ ra (bộ lọc thu gọn 1 dòng)
  function veNhom() {
    $('dsNhom').innerHTML = cacMon().map(m => [m, DS.nhom.filter(n => n.mon === m)]).filter(x => x[1].length).map(([t, ds]) => {
      const dang = nhom && ds.some(n => n.id === nhom.id);
      return `<div class="cum${dang ? ' dang' : ''}${moCum === t ? ' mo' : ''}"><button type="button" class="mo-cum" data-mon="${esc(t)}" aria-expanded="${moCum === t}">${esc(t)}${dang ? `<span class="dang-chon">${esc(tenChip(nhom))}</span>` : ''}<i>▾</i></button>`
        + `<div class="xo">${ds.map(n => `<button type="button" class="chip${nhom && nhom.id === n.id ? ' chon' : ''}" data-id="${n.id}">${esc(tenChip(n))}</button>`).join('')}<button type="button" class="chip dm-nut" data-themlop="${esc(t)}">＋ ${t === 'Chuyên đề' ? 'Thêm chuyên đề' : 'Thêm lớp'}</button></div></div>`;
    }).join('') + '<button type="button" class="mo-cum dm-nut" data-themmon="1">＋ Thêm môn</button>';
    { const x = $('dsNhom').querySelector('.cum.mo .xo'); if (x) { x.style.left = '0px'; const r = x.getBoundingClientRect(), du = r.right - (innerWidth - 12); if (du > 0) x.style.left = -Math.min(du, r.left - 12) + 'px'; } }
  }
  $('dsNhom').onclick = e => {
    if (e.target.closest('[data-themmon]')) return themMuc('mon');
    const tl = e.target.closest('[data-themlop]');
    if (tl) return DMUC.mo({ loai: 'khoi', mon: tl.dataset.themlop, xong: r => { ganNhom(r.id); moCum = ''; TMC = ''; chonNhom(r.id); } });
    const m = e.target.closest('.mo-cum');
    if (m) { moCum = moCum === m.dataset.mon ? '' : m.dataset.mon; veNhom(); return; }
    const b = e.target.closest('.chip'); if (!b) return; moCum = ''; chonNhom(b.dataset.id);
  };
  document.addEventListener('click', e => { if (moCum && !e.composedPath().includes($('dsNhom'))) { moCum = ''; veNhom(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && moCum) { moCum = ''; veNhom(); } });
  async function chonNhom(id) {
    nhom = DS.nhom.find(n => n.id === id) || DS.nhom[0];
    localStorage.setItem('slidebox_nhom', nhom.id);
    veNhom();
    const tg = nhom.bai.filter(b => b.co.zoom).length;
    if (TMC && TMC !== 'rac' && !CHD.thuMuc.some(f => f.id === TMC && f.nhom === nhom.id)) TMC = '';
    if (nhom.them) $('ghiNhom').innerHTML = `<b>${esc(nhom.ten)}</b> – mục cô tự thêm. Cô đưa bài vào bằng nút ⬆ Tải bài / video có sẵn lên, hoặc 🪄 Tạo slide từ giáo án rồi bấm 📦 Lưu vào SlideBox.`; else
    if (nhom.bai.length && nhom.bai.every(b => b.pp)) $('ghiNhom').innerHTML = `<b>${esc(nhom.ten)}</b> – ${nhom.bai.length} bài PowerPoint của cô. Bấm vào bài để xem đúng bản gốc, trình chiếu, tải về hoặc đưa sang ClassLive.`; else
    $('ghiNhom').innerHTML = `<b>${esc(nhom.ten)}</b> – ${nhom.bai.length} bài${nhom.khoi ? '' : ' (chuyên đề)'}, mỗi bài: bìa (dòng Thứ… ngày… để cô điền), Nội dung chính, các mục kèm ghi nhớ, slide ${nhom.cap === 'th' ? '“Trước khi ra về”' : '“Kết thúc giờ học”'}. ${tg} bài có sẵn slide zoom của cô.`;
    await veBai();
  }
  async function veBai() {
    const decks = nhom.them ? [] : await taiNhom(nhom.id), q = TH && $('tim').value.trim().toLowerCase();
    veThuMuc();
    const box = $('dsBai'), rac = TMC === 'rac';
    $('racBox').classList.toggle('hidden', !rac); $('cuaCo').classList.toggle('hidden', rac); box.classList.toggle('hidden', rac);
    if (rac) { veRac(); return; }
    veCuaCo(q);
    if (nhom.them) { box.innerHTML = ''; return; }
    const ds = decks.filter(d => trongLoc(d.id) && (!q || window.TS_ICONS.boDau(d.title).includes(window.TS_ICONS.boDau(q))));
    if (!ds.length) { box.innerHTML = `<p class="nho">${TMC ? 'Thư mục này chưa có bài có sẵn nào. Cô kéo thẻ bài thả vào tên thư mục (hoặc bấm 📁 trên thẻ bài) để xếp vào.' : 'Không thấy bài nào.'}</p>`; return; }
    box.innerHTML = '';
    ds.forEach(d => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bai';
      const c = d.co;
      b.innerHTML = `<div class="anh"></div><b>${esc(d.title)}</b><div class="huy"><span>${d.slides.length} slide</span>${d.gocFile ? '<span class="co">📊 PowerPoint của cô</span>' : c.zoom ? '<span class="co">🔍 Slide zoom</span>' : '<span class="chua">Chưa có slide zoom</span>'}${c.phieu ? `<span class="co">📝 ${c.phieu} phiếu</span>` : ''}${c.tro ? `<span class="co">🎮 ${c.tro} trò chơi</span>` : ''}${c.cau ? `<span>🏦 ${c.cau} câu hỏi</span>` : ''}</div>`;
      const ctx = { used: {}, docTitle: d.title, kicker: nhom.ten };
      const k = kieuBai(d.id);
      b.firstChild.appendChild(mkSlide(JSON.parse(JSON.stringify(d.slides[0])), 0, TH.doiMau(TH.byId(k.id), k.mau), ctx));
      trangTri(b, d.id, d.title, nhom.id);
      b.onclick = e => { if (!e.target.closest('[data-tac]')) moBai(d.id); };
      box.appendChild(b);
    });
    vua(box);
  }
  function veCuaCo(q) {
    const box = $('cuaCo');
    const ds = CUACO.filter(x => x.nhom === nhom.id && trongLoc('cuaco-' + x.k) && (!q || window.TS_ICONS.boDau(x.title).includes(window.TS_ICONS.boDau(q))));
    box.innerHTML = `<h2>📂 Bài cô tự tạo – ${esc(nhom.ten)} <a href="../taoslide/">＋ Tạo từ giáo án rồi bấm “📦 Lưu vào SlideBox”</a> <a href="#" data-tailen="1">⬆ Tải PowerPoint / Google Slides / video có sẵn</a></h2>` + (ds.length ? '<div class="ds-bai"></div>' : '<p class="nho" style="margin:0">Chưa có bài nào. Cô bấm <b>⬆ Tải bài có sẵn lên</b> để đưa file PowerPoint / link Google Slides vào, hoặc ở “Tạo slide từ giáo án” bấm <b>📦 Lưu vào SlideBox</b> và chọn mục này.</p>');
    // bài cô thêm tên trước, chưa có slide: bấm vào để tải slide lên cho bài đó
    const g0 = DMUC.docId(nhom.id), cho = g0 ? DMUC.dsBai(g0.mon, g0.khoi).filter(t => !CUACO.some(x => x.nhom === nhom.id && DMUC.bo(x.title) === DMUC.bo(t))) : [];
    box.insertAdjacentHTML('beforeend', `<div class="bai-cho">${cho.length ? '<span class="nho">Bài chưa có slide, bấm để tải lên:</span>' : ''}${cho.map(t => `<button type="button" data-cho="${esc(t)}">📖 ${esc(t)}</button>`).join('')}<button type="button" class="dm-nut" data-thembai="1">＋ Thêm bài</button></div>`);
    box.querySelectorAll('[data-cho]').forEach(b => b.onclick = () => { moTaiLen(); $('tlTen').value = b.dataset.cho; });
    box.querySelector('[data-thembai]').onclick = () => themMuc('bai');
    const tl = box.querySelector('[data-tailen]'); if (tl) tl.onclick = e => { e.preventDefault(); moTaiLen(); };
    box.classList.toggle('hidden', !!TMC && !ds.length);
    if (!ds.length) return;
    const g = box.querySelector('.ds-bai');
    ds.forEach(x => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bai';
      b.innerHTML = `<div class="anh" style="display:grid;place-items:center;font-size:54px;background:linear-gradient(135deg,#FFE9C7,#D9F2F3)">${x.loai === 'gs' ? '🟨' : x.loai === 'video' ? '🎬' : x.loai === 'pptx' ? '📊' : '🪄'}</div><b>${esc(x.title)}</b><div class="huy"><span>${x.loai === 'gs' ? 'Google Slides' : x.loai === 'video' ? 'Video' : x.so + ' slide'}</span>${x.loai === 'pptx' ? '<span class="co">PowerPoint tải lên</span>' : ''}<span class="cua">${x.may ? '💻 Lưu trên máy này' : '☁ Lưu trên mạng'}</span></div>`;
      trangTri(b, 'cuaco-' + x.k, x.title, x.nhom);
      b.onclick = e => { if (!e.target.closest('[data-tac]')) moBai('cuaco-' + x.k); };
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
    $('nutGo').classList.remove('hidden');
    const nh = nhung(deck);
    $('gsXem').classList.toggle('hidden', !nh); $('dsSlide').classList.toggle('hidden', !!nh);
    document.querySelector('.hang-theme').classList.toggle('hidden', !!nh);
    ['nutPrezi', 'nutSua'].forEach(x => $(x).classList.toggle('hidden', !!nh));
    $('nutCL').classList.toggle('hidden', !!(nh && !nh.office));
    $('nutKieu').classList.toggle('hidden', !deck.gocFile); $('nutKieu').textContent = nh && nh.office ? '🪄 Xem kiểu SlideBox' : '📊 Xem đúng bản gốc';
    $('nutPptx').classList.toggle('hidden', !!(nh && nh.video));
    $('gsKhung').src = nh ? nh.embed : 'about:blank';
    $('gsKhung').setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
    if (nh && nh.gs !== 0 && !nh.video && !nh.office) $('taiNguyen').innerHTML = `🟨 Bài Google Slides cô tải lên. Bấm ▶ Trình chiếu để chiếu toàn màn hình${nh.pptx ? ', ⬇ Tải PowerPoint để lấy file về máy' : ''}. Mở bản gốc: ${lk(nh.url)}`;
    if (nh && nh.video) $('taiNguyen').innerHTML = `🎬 Video ${nh.yt ? 'YouTube' : 'Google Drive'} cô gắn vào SlideBox (không tốn chỗ lưu, chỉ lưu đường link). Bấm ▶ Trình chiếu để xem toàn màn hình. Link gốc: ${lk(nh.url)}`;
    const goc = deck.gocFile; $('nutGoc').classList.toggle('hidden', !goc); if (goc) { $('nutGoc').href = goc.url; $('nutGoc').textContent = '⬇ File gốc (' + (goc.ten || 'PowerPoint') + ')'; }
    if (goc) $('taiNguyen').innerHTML = nh && nh.office ? `📊 Bài PowerPoint của cô (${esc(goc.ten || '')}) – hiện <b>đúng bản gốc</b>, giữ nguyên hình, chữ, hiệu ứng. ▶ Trình chiếu: toàn màn hình. 🎬 Sang ClassLive: mỗi slide thành một trang, giữ nguyên hình. Muốn đổi màu, Prezi: bấm 🪄 Xem kiểu SlideBox (bản gốc không bị sửa).` : `🪄 Đang xem bản <b>kiểu SlideBox</b> máy đọc từ file ${esc(goc.ten || '')} (đổi được phong cách, Prezi). File PowerPoint gốc vẫn giữ nguyên: bấm 📊 Xem đúng bản gốc.`;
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
    if (nh && (nh.video || nh.office)) { const k = $('gsKhung'); (k.requestFullscreen ? k.requestFullscreen() : Promise.reject()).catch(() => window.open(nh.present, '_blank', 'noopener')); return; }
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
    if (deck.gocFile && !deck.xemKieuSB) { location.href = deck.gocFile.url; return; }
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

  $('nutGo').onclick = () => {
    if (!deck) return;
    const id = deck.cuaco ? 'cuaco-' + deck.cuaco.k : deck.id;
    vaoRac(id, deck.title, deck.cuaco ? deck.cuaco.nhom : nhom.id); veKho();
  };

  // ---------- Thư mục (cô tự tạo, kéo thả bài vào) + Thùng rác (90 ngày, hiện chung ở trang thungrac/) ----------
  // lưu trên máy + lên mạng (cùng tài khoản ClassLive) để máy nào cũng thấy
  const CHK = 'slidebox_cauhinh', NGAY = 864e5, HAN = window.ThungRac ? ThungRac.HAN : 90;
  const CH0 = () => ({ thuMuc: [], rac: {}, daXoa: [], sua: 0 });
  const docCH = () => { try { return Object.assign(CH0(), JSON.parse(localStorage.getItem(CHK) || '{}')); } catch (e) { return CH0(); } };
  let CHD = docCH(), TMC = localStorage.getItem('slidebox_thumuc') || '', chT;
  function luuCH() {
    CHD.sua = Date.now(); localStorage.setItem(CHK, JSON.stringify(CHD)); localStorage.setItem('slidebox_thumuc', TMC);
    clearTimeout(chT); chT = setTimeout(() => KHO && KHO.luuCauHinh && KHO.luuCauHinh('slidebox', CHD).catch(e => console.warn('Chưa lưu thư mục lên mạng', e)), 500);
  }
  async function taiCH() {
    try {
      const m = KHO && KHO.layCauHinh && await Promise.race([KHO.layCauHinh('slidebox'), new Promise((_, no) => setTimeout(() => no(new Error('chậm')), 8000))]);
      if (m && (m.sua || 0) > (CHD.sua || 0)) { CHD = Object.assign(CH0(), m); localStorage.setItem(CHK, JSON.stringify(CHD)); return true; }
      if (CHD.sua && KHO && KHO.luuCauHinh && (!m || (m.sua || 0) < CHD.sua)) KHO.luuCauHinh('slidebox', CHD).catch(() => { });
    } catch (e) { console.warn('SlideBox: chưa đọc được thư mục trên mạng', e); }
    return false;
  }
  const anDi = id => !!CHD.rac[id] || CHD.daXoa.includes(id);
  const tmCua = id => CHD.thuMuc.find(f => f.bai.includes(id));
  function trongLoc(id) { if (anDi(id)) return false; if (!TMC) return true; const f = CHD.thuMuc.find(x => x.id === TMC); return !!f && f.bai.includes(id); }
  const idNhom = () => nhom.bai.map(b => b.id).concat(CUACO.filter(x => x.nhom === nhom.id).map(x => 'cuaco-' + x.k));
  function veThuMuc() {
    const ids = idNhom().filter(i => !anDi(i)), fs = CHD.thuMuc.filter(f => f.nhom === nhom.id), nr = Object.keys(CHD.rac).length;
    const chip = (tm, nd, so, cls) => `<button type="button" class="tm${TMC === tm ? ' chon' : ''}${cls ? ' ' + cls : ''}" data-tm="${tm}">${nd}${so != null ? ` <i>${so}</i>` : ''}</button>`;
    const f = fs.find(x => x.id === TMC);
    $('thuMuc').innerHTML = chip('', '📚 Tất cả', ids.length) + fs.map(x => chip(x.id, '📁 ' + esc(x.ten), x.bai.filter(i => ids.includes(i)).length)).join('')
      + '<button type="button" class="tm moi" data-moi="1">＋ Thư mục mới</button>' + chip('rac', '🗑 Thùng rác', nr, 'rac')
      + (f ? `<span class="tm-sua"><button type="button" data-doiten="1">✏️ Đổi tên</button><button type="button" data-xoatm="1">✖ Xoá thư mục</button></span>` : '')
      + `<span class="nho tm-goi">${TMC === 'rac' ? '' : 'Kéo thẻ bài thả vào thư mục để xếp, thả vào 🗑 để xoá.'}</span>`;
  }
  function taoThuMuc(nhomId) {
    const ten = (prompt('Tên thư mục mới (ví dụ: Ôn tập học kì 1, Chủ đề Internet…):') || '').trim(); if (!ten) return null;
    const f = { id: 'tm' + Date.now().toString(36), ten: ten.slice(0, 60), nhom: nhomId, bai: [] }; CHD.thuMuc.push(f); luuCH(); return f;
  }
  function vaoThuMuc(id, tmId) {
    CHD.thuMuc.forEach(f => { f.bai = f.bai.filter(i => i !== id); });
    const f = CHD.thuMuc.find(x => x.id === tmId); if (f) f.bai.push(id);
    luuCH(); veBai(); bao(f ? 'Đã xếp vào thư mục “' + f.ten + '”.' : 'Đã bỏ ra khỏi thư mục.');
  }
  function vaoRac(id, ten, nhomId) {
    const e = id.startsWith('cuaco-') && CUACO.find(x => 'cuaco-' + x.k === id);
    CHD.rac[id] = { luc: Date.now(), ten, nhom: nhomId, loai: e ? e.loai || 'tu' : '', may: e ? !!e.may : false };
    luuCH(); bao('Đã chuyển “' + ten + '” vào 🗑 Thùng rác. Cô lấy lại được trong ' + HAN + ' ngày.', 5000);
    if (!deck) veBai();
  }
  async function xoaNhieu(ids) {
    ids.forEach(id => {
      const e = id.startsWith('cuaco-') && CUACO.find(x => 'cuaco-' + x.k === id), d = !e && nhom.bai.find(b => b.id === id), t = document.querySelector('#trangKho .bai[data-id="' + CSS.escape(id) + '"] > b');
      CHD.rac[id] = { luc: Date.now(), ten: e ? e.title : t ? t.textContent : (d && d.ten) || id, nhom: e ? e.nhom : nhom.id, loai: e ? e.loai || 'tu' : '', may: e ? !!e.may : false };
    });
    luuCH(); veBai(); bao('Đã chuyển ' + ids.length + ' bài vào 🗑 Thùng rác. ' + ThungRac.cau(), 5000);
  }
  if (window.ThungRac) ThungRac.chon({ nut: document.querySelector('#trangKho .loc'), hop: () => $('trangKho'), the: '.bai', ma: t => t.dataset.id, nhan: 'bài', mau: '#0E7C86', nhom: 'slide', coRac: true, bao, xoa: xoaNhieu });
  $('thuMuc').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.moi) { const f = taoThuMuc(nhom.id); if (f) { TMC = f.id; luuCH(); veBai(); } return; }
    if (b.dataset.doiten) { const f = CHD.thuMuc.find(x => x.id === TMC); const t = f && (prompt('Tên mới cho thư mục:', f.ten) || '').trim(); if (t) { f.ten = t.slice(0, 60); luuCH(); veThuMuc(); } return; }
    if (b.dataset.xoatm) { const f = CHD.thuMuc.find(x => x.id === TMC); if (f && confirm('Xoá thư mục “' + f.ten + '”?\nCác bài bên trong KHÔNG bị xoá, chỉ trở về mục Tất cả.')) { ThungRac.them({ loai: 'thumuc', ten: f.ten, phu: 'SlideBox', du: { khoa: 'slidebox', tm: { ...f, bai: [...f.bai] } } }).catch(er => console.warn(er)); CHD.thuMuc = CHD.thuMuc.filter(x => x !== f); TMC = ''; luuCH(); veBai(); } return; }
    if (b.dataset.tm != null) { TMC = b.dataset.tm; localStorage.setItem('slidebox_thumuc', TMC); veBai(); }
  };
  // kéo thả: thẻ bài → tên thư mục / Tất cả / Thùng rác
  let keo = null;
  $('thuMuc').addEventListener('dragover', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); $('thuMuc').querySelectorAll('.tha').forEach(x => x !== b && x.classList.remove('tha')); b.classList.add('tha'); });
  $('thuMuc').addEventListener('dragleave', e => { const b = e.target.closest('[data-tm]'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('tha'); });
  $('thuMuc').addEventListener('drop', e => {
    const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); b.classList.remove('tha');
    const k = keo; keo = null;
    if (b.dataset.tm === 'rac') vaoRac(k.id, k.ten, k.nhom); else vaoThuMuc(k.id, b.dataset.tm);
  });
  function trangTri(b, id, ten, nhomId) {
    b.draggable = true; b.dataset.id = id;
    b.addEventListener('dragstart', e => { keo = { id, ten, nhom: nhomId }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); b.classList.add('dang-keo'); document.body.classList.add('dang-keo-bai'); });
    b.addEventListener('dragend', () => { b.classList.remove('dang-keo'); document.body.classList.remove('dang-keo-bai'); setTimeout(() => { keo = null; }, 50); });
    const f = tmCua(id);
    const t = document.createElement('div'); t.className = 'tac';
    t.innerHTML = `${f ? `<span class="o-tm">📁 ${esc(f.ten)}</span>` : ''}<span data-tac="tm" title="Xếp vào thư mục">📁</span><span data-tac="xoa" title="Xoá (vào thùng rác, lấy lại được trong ${HAN} ngày)">🗑</span>`;
    t.onclick = e => {
      const a = e.target.closest('[data-tac]'); if (!a) return; e.stopPropagation();
      if (a.dataset.tac === 'xoa') vaoRac(id, ten, nhomId); else menuTM(a, id, nhomId);
    };
    b.firstChild.appendChild(t);
  }
  function menuTM(nut, id, nhomId) {
    const m = $('menuTM'), fs = CHD.thuMuc.filter(f => f.nhom === nhomId), cu = tmCua(id);
    m.innerHTML = '<b>Xếp vào thư mục</b>' + fs.map(f => `<button type="button" data-v="${f.id}"${cu === f ? ' class="chon"' : ''}>📁 ${esc(f.ten)}</button>`).join('') + (cu ? '<button type="button" data-v="">↩ Bỏ khỏi thư mục</button>' : '') + '<button type="button" data-v="+">＋ Thư mục mới…</button>';
    const r = nut.getBoundingClientRect(); m.style.left = Math.min(innerWidth - 240, r.left + scrollX - 180) + 'px'; m.style.top = (r.bottom + scrollY + 4) + 'px'; m.classList.remove('hidden');
    m.onclick = e => { const b = e.target.closest('button'); if (!b) return; m.classList.add('hidden'); if (b.dataset.v === '+') { const f = taoThuMuc(nhomId); if (f) vaoThuMuc(id, f.id); } else vaoThuMuc(id, b.dataset.v); };
  }
  document.addEventListener('click', e => { if (!e.target.closest('#menuTM') && !e.target.closest('[data-tac=tm]')) $('menuTM').classList.add('hidden'); });

  const conNgay = r => Math.max(0, HAN - Math.floor((Date.now() - r.luc) / NGAY));
  function veRac() {
    const ds = Object.entries(CHD.rac).sort((a, b) => b[1].luc - a[1].luc), tenN = id => (DS.nhom.find(n => n.id === id) || {}).ten || '';
    $('racBox').innerHTML = `<div class="rac-dau"><h2>🗑 Thùng rác</h2><p class="nho">Bài xoá nằm ở đây ${HAN} ngày, cô bấm ↺ Khôi phục để lấy lại. Quá ${HAN} ngày máy tự xoá hẳn. Những thứ đã xoá ở các mục khác: <a href="${ThungRac.link()}">mở Thùng rác chung của CoThuyTools</a>.</p>
      <div class="hang">${ds.length ? '<button type="button" class="nut phu" data-don="1">🧹 Xoá hẳn tất cả</button>' : ''}${CHD.daXoa.length ? `<button type="button" class="nut phu" data-laicu="1">↺ Hiện lại ${CHD.daXoa.length} bài có sẵn đã xoá hẳn</button>` : ''}</div></div>`
      + (ds.length ? '<div class="rac-ds">' + ds.map(([id, r]) => `<div class="rac-dong"><span class="ic">${id.startsWith('cuaco-') ? ({ gs: '🟨', video: '🎬', pptx: '📊' }[r.loai] || '🪄') : '📦'}</span><div><b>${esc(r.ten)}</b><div class="nho">${esc(tenN(r.nhom))} · ${id.startsWith('cuaco-') ? 'Bài cô tự tạo' : 'Bài có sẵn'} · còn <b>${conNgay(r)}</b> ngày</div></div><button type="button" class="nut" data-kp="${id}">↺ Khôi phục</button><button type="button" class="nut phu" data-xh="${id}">Xoá hẳn</button></div>`).join('') + '</div>' : '<p class="nho">Thùng rác trống.</p>');
  }
  $('racBox').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.kp) { const r = CHD.rac[b.dataset.kp]; delete CHD.rac[b.dataset.kp]; luuCH(); bao('Đã khôi phục “' + r.ten + '”.'); veBai(); return; }
    if (b.dataset.xh) { const r = CHD.rac[b.dataset.xh]; if (!confirm('Xoá hẳn “' + r.ten + '”? Không lấy lại được nữa.' + (b.dataset.xh.startsWith('cuaco-') && r.loai === 'tu' ? '\n(Bài vẫn còn trong Bài đang làm của Tạo slide.)' : ''))) return; await xoaHan(b.dataset.xh); luuCH(); veBai(); return; }
    if (b.dataset.don) { if (!confirm('Xoá hẳn tất cả ' + Object.keys(CHD.rac).length + ' bài trong thùng rác? Không lấy lại được nữa.')) return; dangLam('Đang xoá…'); for (const id of Object.keys(CHD.rac)) await xoaHan(id); dangLam(''); luuCH(); veBai(); return; }
    if (b.dataset.laicu) { CHD.daXoa = []; luuCH(); bao('Đã hiện lại các bài có sẵn.'); veBai(); }
  };
  async function xoaHan(id) {
    const r = CHD.rac[id] || {};
    try { await ThungRac.sbXoaHan(CHD, id); if (id.startsWith('cuaco-')) CUACO = CUACO.filter(x => 'cuaco-' + x.k !== id); }
    catch (er) { console.warn('Chưa xoá hẳn được', id, er); bao('Chưa xoá hẳn được “' + (r.ten || '') + '”: ' + er.message); }
  }
  async function donRac() {   // quá 90 ngày → tự xoá hẳn
    const cu = Object.entries(CHD.rac).filter(([, r]) => Date.now() - r.luc > HAN * NGAY).map(([id]) => id);
    if (!cu.length) return;
    for (const id of cu) await xoaHan(id);
    luuCH(); if (!deck) veBai();
  }

  // ---------- Google Slides ----------
  // video: YouTube / Google Drive → khung xem nhúng
  function vidLink(url) {
    const u = String(url || ''), yt = u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    if (/youtu/.test(u) && yt) return { video: 1, yt: 1, url: u, embed: 'https://www.youtube.com/embed/' + yt[1] + '?rel=0', present: 'https://www.youtube.com/watch?v=' + yt[1] };
    const dr = /drive\.google\.com/.test(u) && (u.match(/\/file\/d\/([\w-]{10,})/) || u.match(/[?&]id=([\w-]{10,})/));
    if (dr) return { video: 1, url: u, embed: 'https://drive.google.com/file/d/' + dr[1] + '/preview', present: 'https://drive.google.com/file/d/' + dr[1] + '/view' };
    return null;
  }
  const officeLink = u => ({ office: 1, url: u, embed: 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(u), present: 'https://view.officeapps.live.com/op/view.aspx?src=' + encodeURIComponent(u) });
  const nhung = d => d.video ? vidLink(d.video.url) : d.gslide ? Object.assign({ url: d.gslide.url }, gsLink(d.gslide)) : d.gocFile && !d.xemKieuSB ? officeLink(d.gocFile.url) : null;
  function gsLink(g) {
    const pub = String(g.url).match(/presentation\/d\/e\/([\w-]+)/), m = String(g.url).match(/presentation\/d\/([\w-]{20,})/);
    if (pub) { const b = 'https://docs.google.com/presentation/d/e/' + pub[1]; return { embed: b + '/embed?start=false&loop=false', present: b + '/embed?start=true&loop=false', pptx: '' }; }
    const b = 'https://docs.google.com/presentation/d/' + (m ? m[1] : '');
    return { embed: b + '/embed?start=false&loop=false&delayms=3000', present: b + '/present', pptx: b + '/export/pptx' };
  }

  // ---------- Tải bài có sẵn lên (PowerPoint / Google Slides) → lưu lên mạng ----------
  const loaiTL = () => document.querySelector('input[name=tlLoai]:checked').value;
  function veNhomTL() { const m = $('tlMon').value; $('tlNhom').innerHTML = DS.nhom.filter(n => n.mon === m).map(n => `<option value="${esc(n.id)}">${esc(n.ten)}</option>`).join(''); veBaiTL(); }
  function veBaiTL() { const g = DMUC.docId($('tlNhom').value); $('tlDsBai').innerHTML = g ? DMUC.dsBai(g.mon, g.khoi).map(t => `<option value="${esc(t)}">`).join('') : ''; }
  function chonTL(id) { const n = DS.nhom.find(x => x.id === id); if (!n) return; $('tlMon').innerHTML = cacMon().map(m => `<option>${esc(m)}</option>`).join(''); $('tlMon').value = n.mon; veNhomTL(); $('tlNhom').value = id; veBaiTL(); }
  ['mon', 'khoi', 'bai'].forEach(loai => { $('tlThem-' + loai).onclick = e => { e.preventDefault(); DMUC.mo({ loai, ...(loai === 'mon' || !$('tlNhom').value ? { mon: $('tlMon').value } : { nhom: $('tlNhom').value }), xong: r => { ganNhom(r.id); veNhom(); chonTL(r.id); if (r.bai) $('tlTen').value = r.bai; } }); }; });
  $('tlNhom').onchange = veBaiTL;
  async function kiemDN() {
    let u = null; try { u = KHO && await KHO.user(); } catch (e) { }
    $('tlDN').classList.toggle('hidden', !!u); return u;
  }
  function moTaiLen() {
    chonTL(nhom ? nhom.id : 'tin3');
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
  // ----- câu hỏi cho từng slide: có sẵn trong bài → ngân hàng câu hỏi (khớp từ khoá) → máy tự soạn từ chữ trong slide -----
  const NH_TEP = id => /^tin\d$/.test(id) ? 'tin-' + id.slice(3) : /^cn\d$/.test(id) ? 'cn-' + id.slice(2) : (id === 'scratch' || id === 'minecraft') ? 'tin-cd' : '';
  const nhCache = {};
  function taiNH(id) {
    const f = NH_TEP(id); if (!f) return Promise.resolve([]);
    if (!nhCache[f]) nhCache[f] = fetch('../nganhang/kho/' + f + '.json').then(r => r.json()).then(ds => ds.filter(c => !c.hinh && !c.oh && c.loai === 'tn' && Array.isArray(c.o) && c.o.length > 1 && c.a >= 0 && c.a < Math.min(4, c.o.length))).catch(() => []);
    return nhCache[f];
  }
  const TU_BO = new Set('cac cua cho khi nao duoc mot nhung trong voi khong the bai nay thi tra hay hoac theo nhu sau truoc day cung rat nhieu dung sai dau dong thuc hien chon nhat ket qua lay hai mot moi lan nhan vao ten cach dung gom biet sau'.split(' '));
  const tuKhoa = t => new Set(window.TS_ICONS.boDau(String(t || '')).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !TU_BO.has(w)));
  const dongChu = s => dongSlide(s).split('\n').map(x => x.replace(/\b[a-z]+[A-Z][A-Za-z]*\b\s*/g, '').replace(/^\s*(?:[•–-]|\d+[.)])\s*/, '').replace(/:$/, '').trim()).filter(x => x.length >= 6 && x.length <= 140 && /\p{L}{2}/u.test(x));
  const tron = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  async function cauTheoSlide(d, tuThem) {
    const S = d.slides, nh = tuThem ? await taiNH(d.cuaco ? d.cuaco.nhom : nhom.id) : [], dong = S.map(dongChu), dung = new Set();
    const nhKw = nh.map(c => tuKhoa(c.q + ' ' + c.o.join(' '))), nhKwQ = nh.map(c => tuKhoa(c.q));
    const dem = { san: 0, nh: 0, tu: 0 };
    const laCuoi = i => S[i].type === 'end' || /^(Kết thúc giờ học|Trước khi ra về|Cảm ơn|Nội dung chính|Mục tiêu|Dặn dò)/i.test(chu(S[i].title));
    const ra = S.map((s, i) => {
      const q = [];
      if (s.type === 'quiz' && s.quiz) { const o = s.quiz.opts || s.quiz.o || []; if (o.length >= 2) q.push(cauQ({ q: s.quiz.q, o, a: s.quiz.ans != null ? s.quiz.ans : s.quiz.a })); }
      (s.cau || []).forEach(c => { if (c.o && c.o.length >= 2) q.push(cauQ(c)); });
      dem.san += q.length;
      if (q.length || !tuThem || i === 0 || s.type === 'cover' || s.type === 'agenda' || s.type === 'section' || laCuoi(i) || !dong[i].length) return q;
      const ten = chu(s.title).replace(/^\d+[.)]\s*/, '');
      // 1) ngân hàng câu hỏi: câu có nhiều từ khoá trùng với slide nhất
      const kw = tuKhoa(ten + ' ' + dong[i].join(' '));
      let tot = -1, diem = 0;
      const kwTen = tuKhoa(ten);   // câu hỏi phải nói về tên mục, trùng ≥ 3 từ khoá và ≥ 30% từ khoá của câu
      nh.forEach((c, k) => { if (dung.has(k)) return; let sc = 0, ct = 0; nhKw[k].forEach(w => { if (kw.has(w)) sc++; }); nhKwQ[k].forEach(w => { if (kwTen.has(w)) ct++; }); if (!ct || sc < 3 || sc / nhKw[k].size < .3) return; if (sc + ct > diem) { diem = sc + ct; tot = k; } });
      if (tot >= 0) { dung.add(tot); q.push(Object.assign(cauQ(nh[tot]), { from: 'nganhang' })); dem.nh++; return q; }
      // 2) máy tự soạn: ý nào thuộc phần này (đáp án lấy từ slide này, phương án nhiễu lấy từ slide khác)
      if (!ten) return q;
      const khac = tron(dong.flatMap((L, j) => j !== i && j > 0 && !laCuoi(j) ? L : []).filter(x => !dong[i].includes(x)));
      const nhieu = [...new Set(khac)].slice(0, 3);
      if (!nhieu.length) return q;
      const dap = dong[i][Math.floor(Math.random() * dong[i].length)], o = tron([dap, ...nhieu]);
      q.push({ type: 'quiz', q: `Ý nào thuộc phần “${ten}”?`, o, a: o.indexOf(dap), why: `Ý đúng: ${dap}`, points: 10, time: 30, from: 'tu-soan' }); dem.tu++;
      return q;
    });
    return { ra, dem };
  }
  function sangCL(d, cauSlide) {
    const items = []; let soCau = 0;
    const tenMon = d.cuaco ? (DS.nhom.find(n => n.id === d.cuaco.nhom) || {}).ten : nhom.ten;
    const cuoi = d.slides[d.slides.length - 1], coCuoi = cuoi && (cuoi.type === 'end' || /^(Kết thúc giờ học|Trước khi ra về)/i.test(cuoi.title || ''));
    d.slides.forEach((s, i) => {
      if (coCuoi && i === d.slides.length - 1) return;
      const cq = cauSlide ? cauSlide[i] || [] : null;
      if (s.type === 'quiz' && s.quiz) { const o = s.quiz.opts || s.quiz.o || []; if (cq) { items.push(...cq); soCau += cq.length; } else if (o.length >= 2) { items.push(cauQ({ q: s.quiz.q, o, a: s.quiz.ans != null ? s.quiz.ans : s.quiz.a })); soCau++; } return; }
      if (s.type === 'cover') { items.push({ type: 'text', title: s.title || d.title, body: [s.kicker || tenMon, s.sub].filter(Boolean).join('\n') }); return; }
      const body = dongSlide(s);
      if (s.title || body) items.push({ type: 'text', title: chu(s.title) || d.title, body });
      if (cq) { items.push(...cq); soCau += cq.length; }
      else (s.cau || []).forEach(c => { if (c.o && c.o.length >= 2) { items.push(cauQ(c)); soCau++; } });
    });
    if (!soCau && d.cauNH) d.cauNH.forEach(c => { if (c.o && c.o.length >= 2) { items.push(cauQ(c)); soCau++; } });
    if (coCuoi) items.push({ type: 'text', title: chu(cuoi.title) || 'Kết thúc', body: dongSlide(cuoi) });
    return { items, soCau };
  }
  // hộp "Sang ClassLive": bài PowerPoint tải lên → giữ nguyên hình (PDF, trợ lý Google tự đổi) hoặc trang chữ như cũ
  $('nutCL').onclick = () => {
    const goc = !!deck.gocFile, { items, soCau } = sangCL(deck);
    $('clTen').value = (deck.cuaco ? '' : nhom.ten + ' – ') + deck.title;
    $('clGoc').classList.toggle('hidden', !goc); $('clKq').innerHTML = '';
    document.querySelector('input[name=clKieu][value=' + (goc ? 'pdf' : 'chu') + ']').checked = true;
    $('clChuSo').textContent = `${items.length - soCau} trang chữ + ${soCau} câu hỏi trắc nghiệm`;
    $('clCauSo').textContent = soCau ? ` + ${soCau} câu hỏi trắc nghiệm` : '';
    $('clLink').value = CHD.troLyPdf || ''; $('clTao').classList.remove('hidden');
    veCLHop(); $('clHop').classList.remove('hidden');
  };
  function veCLHop() {
    const pdf = deck.gocFile && document.querySelector('input[name=clKieu]:checked').value === 'pdf';
    $('clCaiDat').classList.toggle('hidden', !pdf || !!(deck.pdfFile || CHD.troLyPdf));
    $('clDaCo').textContent = '';
  }
  document.querySelectorAll('input[name=clKieu]').forEach(r => r.onchange = veCLHop);
  $('clDong').onclick = () => $('clHop').classList.add('hidden');
  $('clLuuLink').onclick = () => {
    const v = $('clLink').value.trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(v)) return clKq('Link chưa đúng. Link trợ lý có dạng https://script.google.com/macros/s/…/exec', 1);
    CHD.troLyPdf = v; luuCH(); veCLHop(); clKq('Đã lưu link trợ lý. Cô bấm 🎬 Tạo bài ClassLive nhé.');
  };
  const clKq = (t, loi, html) => { $('clKq').innerHTML = `<div class="${loi ? 'loi' : 'ket'}">${html ? t : esc(t)}</div>`; };
  async function luuDeckMang(d) { const x = JSON.parse(JSON.stringify(d)); delete x.cuaco; delete x.xemKieuSB; const r = await KHO.luu(x, themeId); d.id = r.id; }
  async function layPdf() {
    if (deck.pdfFile) return deck.pdfFile.url;
    const f = $('clPdf').files[0];
    if (f) { dangLam('Đang tiến hành…'); const url = await KHO.taiTep(f, 'slidebox'); deck.pdfFile = { url, luc: Date.now(), tu: 'tay' }; await luuDeckMang(deck); return url; }
    if (!CHD.troLyPdf) throw new Error('Cô cài trợ lý đổi PDF (dán link ở trên) hoặc chọn file PDF tự xuất nhé.');
    const ph = KHO && await KHO.phien(); if (!ph) throw new Error('Cô đăng nhập ClassLive trước nhé (nút ⬆ Tải bài / video có sẵn lên có ô đăng nhập).');
    dangLam('Đang tiến hành…');
    const path = `${ph.uid}/slidebox/pdf-${Date.now().toString(36)}.pdf`;
    const r = await fetch(CHD.troLyPdf, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ pptx: deck.gocFile.url, token: ph.token, path }) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.loi || 'Trợ lý chưa đổi được.');
    let url = j.url;
    if (!url && j.b64) {   // trợ lý gửi PDF về → trang tự cất lên kho tệp
      dangLam('Đang tiến hành…');
      const bin = atob(j.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      url = await KHO.taiTep(new File([u8], (deck.gocFile.ten || 'bai').replace(/\.pptx?$/i, '') + '.pdf', { type: 'application/pdf' }), 'slidebox');
    }
    if (!url) throw new Error('Trợ lý chưa trả về PDF.');
    deck.pdfFile = { url, luc: Date.now(), tu: 'google' };
    try { await luuDeckMang(deck); } catch (e) { console.warn('Chưa ghi nhớ bản PDF', e); }
    return url;
  }
  $('clTao').onclick = async () => {
    const b = $('clTao'); b.disabled = true; dangLam('Đang tiến hành…');
    const title = $('clTen').value.trim() || deck.title, pdf = deck.gocFile && document.querySelector('input[name=clKieu]:checked').value === 'pdf';
    try {
      let items;
      const { ra, dem } = await cauTheoSlide(deck, $('clTuCau').checked);
      if (pdf) {
        const url = await layPdf(), sau = {};
        ra.forEach((q, i) => { if (q.length) sau[i + 1] = q; });   // trang PDF thứ i+1 = slide thứ i+1 của file gốc
        items = [{ type: 'pdfAll', src: url, name: deck.gocFile.ten || '', sau }];
      } else items = sangCL(deck, ra).items;
      if (!dem.san && !dem.nh && !dem.tu && deck.cauNH) items.push(...deck.cauNH.filter(c => c.o && c.o.length >= 2).map(cauQ));
      dangLam('');
      localStorage.setItem('nganhang_classlive', JSON.stringify({ title, items, luc: Date.now(), nguon: 'SlideBox',
        sb: { ref: deck.cuaco ? deck.cuaco.k : deck.id, nhom: deck.cuaco ? deck.cuaco.nhom : (nhom && nhom.id) || '', ten: deck.title } }));   // Kế hoạch dạy học nhận ra bài này thuộc bài SlideBox nào
      clKq('<a class="nut xanh" href="../classlive/#/gv" target="_blank" rel="noopener">🎬 Mở ClassLive</a>', 0, 1);
      b.classList.add('hidden');   // xong rồi thì ẩn nút tạo, tránh bấm lại
    } catch (e) { dangLam(''); console.error(e); clKq('Chưa tạo được: ' + (e.message || e), 1); }
    b.disabled = false;
  };
  $('nutKieu').onclick = () => { deck.xemKieuSB = !deck.xemKieuSB; const y = scrollY; const id = deck.cuaco ? 'cuaco-' + deck.cuaco.k : deck.id; moBaiHienTai(); scrollTo(0, y); };
  function moBaiHienTai() {
    const nh = nhung(deck);
    $('gsXem').classList.toggle('hidden', !nh); $('dsSlide').classList.toggle('hidden', !!nh);
    document.querySelector('.hang-theme').classList.toggle('hidden', !!nh);
    $('nutPrezi').classList.toggle('hidden', !!nh);
    $('nutKieu').textContent = nh ? '🪄 Xem kiểu SlideBox' : '📊 Xem đúng bản gốc';
    $('gsKhung').src = nh ? nh.embed : 'about:blank';
    const goc = deck.gocFile;
    $('taiNguyen').innerHTML = nh ? `📊 Bài PowerPoint của cô (${esc(goc.ten || '')}) – hiện <b>đúng bản gốc</b>, giữ nguyên hình, chữ, hiệu ứng. ▶ Trình chiếu: toàn màn hình. 🎬 Sang ClassLive: mỗi slide thành một trang, giữ nguyên hình. Muốn đổi màu, Prezi: bấm 🪄 Xem kiểu SlideBox (bản gốc không bị sửa).` : `🪄 Đang xem bản <b>kiểu SlideBox</b> máy đọc từ file ${esc(goc.ten || '')} (đổi được phong cách, Prezi). File PowerPoint gốc vẫn giữ nguyên: bấm 📊 Xem đúng bản gốc.`;
    if (!nh) { veTheme(); veDS(); }
  }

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
    taiCuaCo(); ganNhom(q.get('nhom'), localStorage.getItem('slidebox_nhom'));
    const n0 = (id && DS.nhom.find(n => id.startsWith(n.id + '-'))) || DS.nhom.find(n => n.id === q.get('nhom')) || DS.nhom.find(n => n.id === localStorage.getItem('slidebox_nhom')) || DS.nhom[0];
    const chXong = taiCH();
    await chonNhom(n0.id);
    DMUC.nghe(() => { ganNhom(); veNhom(); if (!deck) veBai(); }); DMUC.tai();
    Promise.all([cuaCoXong, chXong]).then(() => { ganNhom(); veNhom(); if (!deck) veBai(); if (id && id.startsWith('cuaco-')) moBai(id, true); donRac(); });
    if (id && !id.startsWith('cuaco-')) moBai(id, true);
  })().catch(e => { console.error(e); $('dsBai').innerHTML = '<p class="nho">Chưa tải được kho slide, cô tải lại trang nhé.</p>'; });
})();
