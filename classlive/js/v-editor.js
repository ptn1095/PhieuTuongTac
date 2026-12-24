// Soạn bài giảng: thêm PDF, bài zoom, câu hỏi, trang chữ; sắp xếp, sửa, xoá slide
import { Store } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $, $$, esc, h, toast, modal, confirmBox, debounce, errMsg, LET } from './ui.js';
import { pageCount, thumb } from './pdf.js';
import { readZoomQuizzes } from './zoom.js';
import { Stage } from './stage.js';
import { topbar, rid, pickZoom, zoomQuizItem, startLive } from './app.js';
import { pickNganHang, pickSlideBox } from './chonnguon.js';
import { uploadImage, pastedImage, imagesOf } from './anh.js';

const thumbs = new Map();
const TYPE = { pdf: ['PDF', 'b-pdf'], zoom: ['ZOOM', 'b-zoom'], quiz: ['CÂU HỎI', 'b-quiz'], text: ['CHỮ', 'b-text'] };

export async function editorView(app, id) {
  let lec = await Store.getLecture(id);
  if (!lec) { app.innerHTML = `${topbar()}<div class="wrap"><div class="glass empty">Không tìm thấy bài giảng</div></div>`; return; }
  lec.items = lec.items || [];
  let sel = lec.items.length ? 0 : -1, saved = true;
  app.innerHTML = `${topbar(`<span class="muted" id="sv" style="font-size:13px"></span><a class="btn sm" href="#/gv">${ic('left', 16)} Danh sách</a><button class="btn sm pri" id="live">${ic('play', 16)} Bắt đầu Live</button>`)}
  <div class="ed">
    <div class="glass col"><div class="row" style="margin-bottom:10px"><b>Slide</b><span class="sp"></span><span class="dim" id="cnt"></span></div><div class="slist" id="sl"></div></div>
    <div class="prev">
      <div class="glass" style="padding:10px 12px"><div class="addbar">
        <label class="btn sm sea">${ic('upload', 16)} Thêm PDF<input type="file" id="fp" accept=".pdf,.pptx,.ppt,application/pdf" hidden></label>
        <button class="btn sm grape" id="az">${ic('zoom', 16)} Bài slide zoom</button>
        <button class="btn sm pri" id="aq">${ic('quiz', 16)} Câu hỏi</button>
        <button class="btn sm lime" id="at">${ic('text', 16)} Trang chữ</button>
        <button class="btn sm" id="anh" title="Chèn câu hỏi có sẵn trong Ngân hàng câu hỏi">🏦 Từ ngân hàng</button>
        <button class="btn sm sea" id="asb" title="Chèn các trang và câu hỏi của một bài SlideBox">📦 Từ SlideBox</button>
        <span class="sp"></span>
        <button class="btn sm icon" id="mu" title="Lên">${ic('up', 18)}</button><button class="btn sm icon" id="md" title="Xuống">${ic('down', 18)}</button>
        <button class="btn sm icon" id="dp" title="Nhân đôi">${ic('copy', 18)}</button><button class="btn sm icon" id="rm" title="Xoá slide">${ic('trash', 18)}</button>
      </div></div>
      <div class="stagebox" id="pv"></div>
    </div>
    <div class="glass col" id="props"></div>
  </div>`;
  const stage = new Stage($('#pv'), 'preview');
  const save = debounce(async () => {
    try { const r = await Store.saveLecture({ id: lec.id, title: lec.title, items: lec.items }); saved = true; const sv = $('#sv'); if (sv) sv.textContent = '✓ Đã lưu'; }
    catch (e) { const sv = $('#sv'); if (sv) sv.textContent = '⚠ Chưa lưu được'; toast(errMsg(e)); }
  }, 700);
  const dirty = () => { saved = false; $('#sv').textContent = 'Đang lưu…'; save(); };

  function drawList() {
    $('#cnt').textContent = lec.items.length;
    $('#sl').innerHTML = lec.items.map((it, i) => `<div class="sitem ${i === sel ? 'on' : ''}" data-i="${i}" draggable="true" title="Bấm để xem · kéo thả để đổi chỗ"><span class="n">${i + 1}</span>
      <div class="tb">${it.type === 'pdf' ? `<img data-th="${esc(it.src)}#${it.page}" alt="">` : `<div class="tl">${it.type === 'zoom' ? glass('zoom', GR.grape, 34) + '<br>' : ''}${it.img ? '🖼️ ' : ''}${esc(it.type === 'quiz' ? '❓ ' + (it.q || '(chưa có câu hỏi)') : it.title || '')}</div>`}</div>
      <span class="badge ${TYPE[it.type][1]}">${TYPE[it.type][0]}</span></div>`).join('') || '<div class="dim" style="font-size:14px;padding:10px">Chưa có slide. Bấm các nút phía trên để thêm.</div>';
    $$('.sitem').forEach(e => e.onclick = () => { sel = +e.dataset.i; drawList(); show(); });
    $$('img[data-th]').forEach(async img => {
      const k = img.dataset.th, [src, pg] = [k.slice(0, k.lastIndexOf('#')), +k.slice(k.lastIndexOf('#') + 1)];
      if (!thumbs.has(k)) thumbs.set(k, thumb(src, pg, 300).catch(() => ''));
      img.src = await thumbs.get(k);
    });
    const on = $('.sitem.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function show() {
    const it = lec.items[sel];
    stage.show(it ? (it.type === 'quiz' ? { ...it } : it) : null, it && it.type === 'quiz' ? { a: it.a, why: it.why, force: true } : { empty: 'Thêm PDF, bài zoom hoặc câu hỏi để bắt đầu' });
    drawProps();
  }
  function drawProps() {
    const it = lec.items[sel], P = $('#props');
    let html = `<label class="lb" style="margin-top:0">Tên bài giảng</label><input class="inp" id="tt" value="${esc(lec.title)}">`;
    if (!it) html += `<div class="dim" style="margin-top:20px;font-size:14px">Chọn một slide để sửa.</div>`;
    else if (it.type === 'pdf') html += `<div style="margin-top:20px" class="row">${glass('folder', GR.sea, 46)}<div><b>Trang PDF số ${it.page}</b><div class="muted" style="font-size:13px">${esc(it.name || '')}</div></div></div>
      <p class="muted" style="font-size:14px;line-height:1.55">Đổi chỗ: <b>kéo thả slide nhỏ</b> bên trái (hoặc bấm nút mũi tên). Có thể nhân đôi hoặc xoá trang. Muốn hỏi sau trang này, chọn trang rồi bấm <b>Câu hỏi</b> – câu hỏi sẽ chèn ngay sau.</p>`;
    else if (it.type === 'zoom') html += `<div style="margin-top:20px" class="row">${glass('zoom', GR.grape, 46)}<div><b>${esc(it.title)}</b><div class="muted" style="font-size:13px">Bài slide zoom</div></div></div>
      <p class="muted" style="font-size:14px;line-height:1.55">Khi dạy, bấm ▶ để đi từng bước trong bài zoom – học sinh đi theo. Gặp khung câu đố, ClassLive mở câu hỏi cho cả lớp trả lời trên máy.</p>
      <button class="btn sm grape" id="iq">${ic('quiz', 16)} Nhập câu đố thành slide câu hỏi</button>
      <a class="btn sm" style="margin-top:8px" href="${esc(it.url)}" target="_blank">${ic('eye', 16)} Mở bài riêng</a>`;
    else if (it.type === 'text') html += `<label class="lb">Tiêu đề</label><input class="inp" id="xt" value="${esc(it.title)}">
      <label class="lb">Nội dung</label><textarea class="inp" id="xb" rows="8">${esc(it.body)}</textarea>${imgBox(it)}`;
    else if (it.type === 'quiz') html += `<label class="lb">Câu hỏi</label><textarea class="inp" id="qq" rows="3">${esc(it.q)}</textarea>${imgBox(it)}
      <label class="lb">Các lựa chọn – bấm chữ cái để chọn đáp án đúng</label>
      <div class="opts-ed">${[0, 1, 2, 3].map(i => `<div class="o"><span class="let L${LET[i]} ${it.a === i ? 'ok' : ''}" data-a="${i}">${LET[i]}</span><input class="inp" data-o="${i}" value="${esc(it.o[i] || '')}" placeholder="Lựa chọn ${LET[i]}"></div>`).join('')}</div>
      <label class="lb">Lời giải (hiện khi công bố đáp án)</label><input class="inp" id="qw" value="${esc(it.why || '')}">
      <div class="row" style="margin-top:4px"><div style="flex:1"><label class="lb">Điểm</label><input class="inp" id="qp" type="number" min="0" max="1000" value="${it.points ?? 10}"></div>
      <div style="flex:1"><label class="lb">Thời gian</label><select class="inp" id="qs">${[[30, '30 giây'], [60, '60 giây'], [0, 'Không giới hạn'], [20, '20 giây'], [45, '45 giây'], [90, '90 giây']].map(([v, t]) => `<option value="${v}" ${(it.time ?? 30) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>`;
    P.innerHTML = html;
    $('#tt').oninput = e => { lec.title = e.target.value; dirty(); };
    if (!it) return;
    const upd = () => { stage.show({ ...it }, it.type === 'quiz' ? { a: it.a, why: it.why, force: true } : { force: true }); const t = $(`.sitem[data-i="${sel}"] .tl`); if (t) t.textContent = (it.img ? '🖼️ ' : '') + (it.type === 'quiz' ? '❓ ' + it.q : it.title); dirty(); };
    if (it.type === 'text' || it.type === 'quiz') {
      const fi = $('#imf'); if (fi) fi.onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) addImg(it, f); };
      const ix = $('#imx'); if (ix) ix.onclick = () => { const old = it.img; delete it.img; drawProps(); upd(); setTimeout(() => saved && Store.cleanImages([old]).catch(() => {}), 2500); };
    }
    if (it.type === 'text') { $('#xt').oninput = e => { it.title = e.target.value; upd(); }; $('#xb').oninput = e => { it.body = e.target.value; upd(); }; }
    if (it.type === 'quiz') {
      $('#qq').oninput = e => { it.q = e.target.value; upd(); };
      $$('[data-o]').forEach(x => x.oninput = () => { it.o[+x.dataset.o] = x.value; upd(); });
      $$('[data-a]').forEach(x => x.onclick = () => { it.a = +x.dataset.a; $$('[data-a]').forEach(y => y.classList.toggle('ok', y === x)); upd(); });
      $('#qw').oninput = e => { it.why = e.target.value; upd(); };
      $('#qp').oninput = e => { it.points = Math.max(0, Math.min(1000, +e.target.value || 0)); upd(); };
      $('#qs').onchange = e => { it.time = +e.target.value; upd(); };
    }
    if (it.type === 'zoom') $('#iq').onclick = async () => {
      $('#iq').disabled = true; toast('Đang đọc câu đố trong bài…');
      try {
        const qs = await readZoomQuizzes(it.url);
        if (!qs.length) return toast('Bài này không có câu đố');
        lec.items.splice(sel + 1, 0, ...qs.map(zoomQuizItem)); drawList(); dirty(); toast(`Đã thêm ${qs.length} câu hỏi sau bài zoom`);
      } catch (e) { toast(errMsg(e)); } finally { const b = $('#iq'); if (b) b.disabled = false; }
    };
  }
  // ảnh của câu hỏi / trang chữ
  const imgBox = it => `<label class="lb">Ảnh <span style="text-transform:none;letter-spacing:0;font-weight:600">(không bắt buộc)</span></label><div class="imged">${it.img
    ? `<img src="${esc(it.img)}" alt=""><div class="row"><label class="btn sm">🖼️ Đổi ảnh<input type="file" id="imf" accept="image/*" hidden></label><button class="btn sm danger" id="imx">✕ Bỏ ảnh</button></div>`
    : `<label class="btn sm sea">🖼️ Thêm ảnh<input type="file" id="imf" accept="image/*" hidden></label><span class="dim" style="font-size:13px">hoặc chụp màn hình rồi bấm <b>Ctrl+V</b> để dán. Ảnh tự thu nhỏ cho nhẹ.</span>`}</div>`;
  let imgBusy = false;
  async function addImg(it, f) {
    if (imgBusy) return; imgBusy = true;
    const box = $('.imged'); if (box) box.innerHTML = '<span class="muted">⏳ Đang thu nhỏ và cất ảnh…</span>';
    try { const old = it.img; it.img = await uploadImage(f); if (old) setTimeout(() => saved && Store.cleanImages([old]).catch(() => {}), 2500); toast('Đã thêm ảnh'); }
    catch (e) { toast('Chưa thêm được ảnh: ' + errMsg(e), 5000); }
    imgBusy = false;
    if (lec.items[sel] === it) { drawProps(); stage.show({ ...it }, it.type === 'quiz' ? { a: it.a, why: it.why, force: true } : { force: true }); }
    drawList(); dirty();
  }
  const onPaste = e => {
    const it = lec.items[sel]; if (!it || (it.type !== 'quiz' && it.type !== 'text')) return;
    const f = pastedImage(e); if (!f) return;
    e.preventDefault(); addImg(it, f);
  };
  addEventListener('paste', onPaste);
  const insert = (...its) => { const at = sel < 0 ? lec.items.length : sel + 1; lec.items.splice(at, 0, ...its); sel = at + its.length - 1; drawList(); show(); dirty(); };

  $('#fp').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
      return modal(`<h2 style="font-size:20px">${glass('folder', GR.fire, 44)} Tệp PowerPoint</h2><p class="muted" style="line-height:1.6">Trình duyệt chưa đọc trực tiếp được tệp <b>${esc(f.name)}</b>. Cô mở tệp trong PowerPoint → <b>Tệp → Lưu thành (Save As) → chọn PDF</b>, rồi tải tệp PDF lên đây. Slide sẽ giữ nguyên hình, chữ, màu sắc.</p><div class="row" style="justify-content:flex-end"><button class="btn pri" data-close>Đã hiểu</button></div>`);
    }
    if (f.size > 60 * 1024 * 1024) return toast('Tệp lớn hơn 60 MB, cô nén PDF nhỏ lại nhé');
    toast('Đang tải PDF lên…', 10000);
    try {
      const src = await Store.uploadPdf(f), n = await pageCount(src);
      insert(...Array.from({ length: n }, (_, i) => ({ id: rid(), type: 'pdf', src, page: i + 1, name: f.name })));
      toast(`Đã thêm ${n} trang`);
    } catch (er) { toast('Không tải được PDF: ' + errMsg(er), 5000); }
  };
  $('#az').onclick = () => pickZoom(z => insert({ id: rid(), type: 'zoom', url: z.url, title: z.title }));
  $('#aq').onclick = () => insert({ id: rid(), type: 'quiz', q: '', o: ['', '', '', ''], a: 0, why: '', points: 10, time: 30 });
  $('#anh').onclick = () => pickNganHang(items => { insert(...items); toast(`Đã chèn ${items.length} câu hỏi`); }, { nut: 'Chèn vào bài' });
  $('#asb').onclick = () => pickSlideBox((t, items) => { insert(...items); toast(`Đã chèn ${items.length} trang từ SlideBox`); });
  $('#at').onclick = () => insert({ id: rid(), type: 'text', title: 'Tiêu đề', body: 'Nội dung…' });
  const mv = d => { const j = sel + d; if (sel < 0 || j < 0 || j >= lec.items.length) return; [lec.items[sel], lec.items[j]] = [lec.items[j], lec.items[sel]]; sel = j; drawList(); dirty(); };
  $('#mu').onclick = () => mv(-1); $('#md').onclick = () => mv(1);
  // kéo thả slide nhỏ bên trái để đổi chỗ
  const SL = $('#sl'); let keoI = -1;
  const dichDen = e => {
    const t = e.target.closest('.sitem'); if (!t) return null;
    const r = t.getBoundingClientRect(), ngang = getComputedStyle(SL).flexDirection === 'row';
    const sau = ngang ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
    return { t, sau, j: +t.dataset.i + (sau ? 1 : 0) };
  };
  const boVach = () => SL.querySelectorAll('.tha-tren,.tha-duoi').forEach(x => x.classList.remove('tha-tren', 'tha-duoi'));
  SL.addEventListener('dragstart', e => {
    const t = e.target.closest && e.target.closest('.sitem'); if (!t) return;
    keoI = +t.dataset.i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(keoI));
    requestAnimationFrame(() => t.classList.add('keo'));
  });
  SL.addEventListener('dragover', e => {
    if (keoI < 0) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    const C = SL.closest('.col'), rc = C.getBoundingClientRect(), r = SL.getBoundingClientRect(); // tự cuộn khi kéo gần mép danh sách
    if (e.clientY < rc.top + 60) C.scrollTop -= 16; else if (e.clientY > rc.bottom - 60) C.scrollTop += 16;
    if (e.clientX < r.left + 50) SL.scrollLeft -= 14; else if (e.clientX > r.right - 50) SL.scrollLeft += 14;
    const d = dichDen(e); if (!d) return;
    boVach(); d.t.classList.add(d.sau ? 'tha-duoi' : 'tha-tren');
  });
  SL.addEventListener('dragleave', e => { if (!SL.contains(e.relatedTarget)) boVach(); });
  SL.addEventListener('drop', e => {
    if (keoI < 0) return; e.preventDefault();
    const d = dichDen(e), i = keoI; keoI = -1; boVach(); if (!d) return;
    let j = d.j; if (j > i) j--;
    if (j === i) return drawList();
    const [it] = lec.items.splice(i, 1); lec.items.splice(j, 0, it);
    sel = j; // chọn luôn slide vừa kéo
    drawList(); show(); dirty();
  });
  SL.addEventListener('dragend', () => { keoI = -1; boVach(); SL.querySelectorAll('.keo').forEach(x => x.classList.remove('keo')); });
  $('#dp').onclick = () => { const it = lec.items[sel]; if (it) insert({ ...JSON.parse(JSON.stringify(it)), id: rid() }); };
  $('#rm').onclick = async () => { if (sel < 0) return; const it = lec.items[sel];
    // cất slide vào Thùng rác chung (ảnh giữ lại tới khi xoá hẳn)
    try { if (lec.id) await Store.trashSlide(lec, JSON.parse(JSON.stringify(it)), sel, String(it.q || it.title || it.name || 'Slide ' + (sel + 1)).slice(0, 150)); } catch (e) { return toast('Chưa xoá được: ' + errMsg(e), 4500); }
    const vt = lec.items.indexOf(it); if (vt < 0) return; lec.items.splice(vt, 1); toast('Đã chuyển slide vào Thùng rác'); sel = Math.min(sel, lec.items.length - 1); drawList(); show(); dirty(); };
  $('#live').onclick = async () => {
    const bad = lec.items.findIndex(i => i.type === 'quiz' && (!i.q.trim() || i.o.some(o => !String(o).trim())));
    if (bad >= 0) { sel = bad; drawList(); show(); return toast('Câu hỏi này còn thiếu nội dung hoặc lựa chọn'); }
    await Store.saveLecture({ id: lec.id, title: lec.title, items: lec.items });
    startLive(lec);
  };
  const key = e => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowDown' && sel < lec.items.length - 1) { sel++; drawList(); show(); e.preventDefault(); }
    if (e.key === 'ArrowUp' && sel > 0) { sel--; drawList(); show(); e.preventDefault(); }
  };
  addEventListener('keydown', key);
  drawList(); show();
  return { destroy() { stage.destroy(); removeEventListener('keydown', key); removeEventListener('paste', onPaste); } };
}
