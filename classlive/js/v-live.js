// Màn hình giáo viên khi dạy: trình chiếu + điều khiển + theo dõi học sinh trả lời
import { Store } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $, $$, esc, h, toast, confirmBox, errMsg, joinLink, LET } from './ui.js';
import { Stage } from './stage.js';
import { Garden, petTag } from './pets.js';
import { evoHTML, evoStage, EVO } from './evo.js';

export async function liveView(app, sid) {
  const D = await Store.loadSession(sid);
  const S = D.session, items = S.items || [], settings = S.settings || {};
  if (S.status === 'ended') { location.hash = '#/gv/baocao/' + sid; return; }
  document.title = 'ClassLive • ' + S.title;
  if (settings.mode === 'self') return (await import('./v-self.js')).selfLiveView(app, sid, D);   // học sinh tự chơi
  const Q = {}; D.questions.forEach(q => Q[q.qid] = q);
  let auto = null, idx = S.current_slide || 0, zstate = (S.slide && S.slide.z) || null, zquiz = null, skew = 0, side = 'q', peek = false, busy = false, closing = false;

  app.innerHTML = `<div class="live" id="lv">
    <div class="glass lt">
      ${glass('live', GR.sun, 38)}<div style="min-width:0;flex:1"><b style="font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${esc(S.title)}</b>
      <span class="muted" style="font-size:13px" id="stt"></span></div>
      <div class="codebig" title="Mã phòng"><small>MÃ<br>PHÒNG</small>${esc(S.join_code.replace(/(\d{3})(\d{3})/, '$1 $2'))}</div>
      <span class="pill" id="ppl">${ic('users', 16)} 0</span>
      <button class="btn sm icon" id="cp" title="Chép đường link vào lớp">${ic('copy', 18)}</button>
      <button class="btn sm icon" id="fs" title="Toàn màn hình">${ic('full', 18)}</button>
      <button class="btn sm icon" id="sd" title="Ẩn / hiện bảng bên">${ic('chart', 18)}</button>
      <a class="btn sm icon" href="#/gv/phien" title="Về danh sách">${ic('x', 18)}</a>
    </div>
    <div class="stagebox" id="sb"></div>
    <div class="glass ctl">
      <button class="btn icon" id="pv" title="Lùi (←)">${ic('left', 22)}</button>
      <span class="pill" id="pos" style="font-size:15px">1/1</span>
      <button class="btn icon pri" id="nx" title="Tiếp (→ hoặc Space)">${ic('right', 22)}</button>
      <span style="width:8px"></span>
      <button class="btn sea" id="oq">${ic('quiz', 18)} Mở câu hỏi</button>
      <button class="btn grape" id="cq">${ic('check', 18)} Đóng câu hỏi</button>
      <button class="btn" id="rv">${ic('eye', 18)} Hiện đáp án</button>
      <span class="timer hide" id="tm"></span>
      <span class="sp"></span>
      <button class="btn" id="ps">${ic('pause', 18)} Tạm dừng</button>
      <button class="btn danger" id="end">${ic('stop', 18)} Kết thúc phiên</button>
    </div>
    <button class="sopen" id="so" title="Mở bảng theo dõi">${ic('left', 18)}<span id="son"></span></button>
    <div class="glass side"><div class="hd" style="display:flex;gap:8px;align-items:center"><div class="tabs" style="flex:1"><button data-s="q" style="flex:1">Câu hỏi</button><button data-s="p" style="flex:1">Học sinh</button></div><button class="btn sm icon ghost" id="sx" title="Thu gọn sang bên">${ic('right', 18)}</button></div><div class="bd" id="sbd"></div></div>
  </div>`;
  const box = $('#sb');
  const stage = new Stage(box, 'teacher', { onZoom });
  const lobby = h('<div class="lobby gl hide"><div class="glass lbov"></div><div class="lbbot"></div></div>'), pausedOv = h('<div class="pill hide" style="position:absolute;left:14px;top:14px;z-index:6;background:rgba(255,194,61,.25);border-color:rgba(255,194,61,.6)">⏸ Đang tạm dừng – màn hình học sinh giữ nguyên</div>');
  const zq = h('<div class="glass zoomq hide"></div>');
  box.append(lobby, pausedOv, zq);
  const nxo = h('<div class="nextq hide"></div>');   // sau khi hiện đáp án: câu tiếp theo / dừng ở câu này (trên thanh điều khiển)
  $('#tm').after(nxo);
  const garden = new Garden(lobby);
  const ungw = Store.gardenWatch ? Store.gardenWatch(sid, m => { if (S.status === 'lobby' && m && m.p) garden.remote(m.p, m); }) : () => {};

  const pubSlide = (i, z) => {
    const it = items[i]; if (!it) return {};
    if (it.type === 'zoom') return { type: 'zoom', url: it.url, title: it.title, z: z || { s: 1, r: 0 } };
    if (it.type === 'quiz') return { type: 'quiz', qid: it.id, q: it.q, o: it.o, img: it.img || '', points: it.points, time: it.time };
    return it;
  };
  const apply = st => {
    if (!st) return;
    Object.assign(S, { status: st.status, question_status: st.qstatus, active_question_id: st.qid, question: st.question, reveal: st.reveal });
    if (st.now) skew = st.now - Date.now();
    render();
  };
  const push = async patch => {
    if (S.status === 'paused' && !patch.status) return;
    try { apply(await Store.update(sid, patch)); } catch (e) { toast(errMsg(e)); }
  };
  const nowS = () => Date.now() + skew;
  const isOpen = () => S.question_status === 'open';
  const curQ = () => S.active_question_id && Q[S.active_question_id];

  async function go(i, dir = 1) {
    if (i < 0 || i >= items.length || busy) return;
    busy = true; stopAuto(true);
    try {
      if (isOpen()) await closeQ(true);
      idx = i; const it = items[i];
      zstate = it.type === 'zoom' ? { s: dir < 0 ? -1 : 1, r: 0 } : null; zquiz = null;
      showStage();
      await push({ idx, slide: pubSlide(idx, zstate), clearQuestion: true });
      if (it.type === 'quiz' && settings.autoOpen && S.status !== 'lobby') await openQ(it.id);
    } finally { busy = false; render(); }
  }
  function showStage() {
    const it = items[idx];
    if (!it) return stage.show(null);
    if (it.type === 'zoom') return stage.show({ type: 'zoom', url: it.url, z: zstate || { s: 1, r: 0 } });
    if (it.type === 'quiz') return stage.show({ ...it, points: Q[it.id]?.points, time: Q[it.id]?.time_limit }, quizExtra());
    stage.show(it);
  }
  async function onZoom(st) {
    const prevFrame = zquiz ? zquiz.frame : null;
    zstate = { s: st.s, r: st.r }; zquiz = st.quiz;
    if (isOpen() && S.active_question_id.startsWith('z|') && S.active_question_id.split('|')[2] !== st.frame) await closeQ();
    await push({ slide: pubSlide(idx, zstate), clearQuestion: true });
    if (zquiz && zquiz.frame !== prevFrame && settings.autoOpen && S.status !== 'lobby') {
      const qid = zqid(zquiz); if (!Q[qid] || !Q[qid].opened_at) await openZoomQ();
    }
    render();
  }
  const zqid = z => `z|${items[idx].id}|${z.frame}`;
  async function openQ(qid) {
    stopAuto(true);
    try { apply(await Store.openQuestion(sid, qid)); Q[qid].opened_at = Q[qid].opened_at || Date.now(); side = 'q'; } catch (e) { toast(errMsg(e)); }
  }
  async function openZoomQ() {
    if (!zquiz) return;
    const z = zquiz, qid = zqid(z);
    if (!Q[qid]) {
      const q = { id: qid, q: z.q, o: z.o, a: z.a, why: z.why, points: 10, time: settings.zoomTime ?? 30 };
      try { await Store.addQuestion(sid, q); } catch (e) { return toast(errMsg(e)); }
      Q[qid] = { qid, body: { q: z.q, o: z.o, why: z.why }, answer: z.a, points: 10, time_limit: q.time };
    }
    await openQ(qid);
  }
  async function closeQ(leaving) {
    if (closing) return; closing = true;
    try {
      const st = await Store.closeQuestion(sid, settings.showAnswer !== false, settings.showStats !== false);
      apply(st); afterReveal();
      if (!leaving) startAuto();
    } catch (e) { toast(errMsg(e)); } finally { closing = false; }
  }
  // ----- sau khi hiện đáp án: tự chuyển câu tiếp theo sau 2 giây, trừ khi cô bấm Dừng ở câu này -----
  const AUTO_MS = 2000;
  const hasNext = () => idx < items.length - 1;
  function startAuto() {
    const it = items[idx];
    if (!it || it.type !== 'quiz' || !hasNext()) { drawNext(); return; }
    stopAuto(true);
    auto = settings.autoNext !== false && S.status === 'live' ? { end: Date.now() + AUTO_MS, t: setTimeout(() => { auto = null; go(idx + 1, 1); }, AUTO_MS) } : { held: true };
    drawNext();
  }
  function stopAuto(clear) { if (auto && auto.t) clearTimeout(auto.t); auto = clear ? null : { held: true }; drawNext(); }
  function drawNext() {
    const it = items[idx], show = it && it.type === 'quiz' && S.question_status === 'closed' && S.active_question_id === it.id && S.status !== 'lobby';
    nxo.classList.toggle('hide', !show);
    if (show && hasNext()) $('#oq').classList.add('hide');   // nhường chỗ cho nút Câu hỏi tiếp theo
    if (!show) return;
    const run = auto && auto.end;
    nxo.innerHTML = `${hasNext() ? `<button class="btn pri" id="nxg">Câu hỏi tiếp theo ▶</button>` : ''}${run ? `<button class="btn" id="nxp">⏸ Dừng ở câu này</button>` : ''}
      <div class="nxt">${run ? `Tự chuyển sau <b id="nxs">2</b> giây<div class="nxb"><i></i></div>` : hasNext() ? 'Đang dừng ở câu này' : '🏁 Câu cuối'}</div>`;
    if (run) { const b = nxo.querySelector('.nxb i'); b.style.animationDuration = Math.max(0, auto.end - Date.now()) + 'ms'; }
    const g = nxo.querySelector('#nxg'); if (g) g.onclick = () => { stopAuto(true); go(idx + 1, 1); };
    const pz = nxo.querySelector('#nxp'); if (pz) pz.onclick = () => stopAuto(false);
  }
  // cả lớp (các em đang trực tuyến) đã trả lời → tự đóng câu và hiện đáp án
  function checkAll() {
    if (settings.autoReveal === false || !isOpen() || closing || S.status !== 'live') return;
    const qid = S.active_question_id, n = D.answers.filter(a => a.qid === qid).length, need = D.participants.filter(online).length;
    if (n > 0 && need > 0 && n >= need && D.participants.filter(online).every(p => D.answers.some(a => a.qid === qid && a.participant_id === p.id))) closeQ();
  }
  function afterReveal() {
    const r = S.reveal, qid = S.active_question_id;
    if (r && r.a != null && qid && qid.startsWith('z|') && stage.zoom) {
      const an = D.answers.filter(x => x.qid === qid), ok = an.filter(x => x.correct).length;
      stage.zoom.showAnswer(qid.split('|')[2], r.a, `Đáp án đúng là ${LET[r.a]}! ${an.length ? `${ok}/${an.length} bạn trả lời đúng${ok ? ' – giỏi quá 🎉' : ''}` : 'Cả lớp cùng xem lời giải nhé 💡'}`);
    }
  }
  const next = () => { const it = items[idx]; if (it && it.type === 'zoom' && stage.zoom && stage.zoom.forward()) return; go(idx + 1, 1); };
  const prev = () => { const it = items[idx]; if (it && it.type === 'zoom' && stage.zoom && stage.zoom.back()) return; go(idx - 1, -1); };

  // ----- dữ liệu học sinh / câu trả lời -----
  let reloadT = null;
  const reload = async () => {
    try { const d = await Store.loadSession(sid); D.participants = d.participants; D.answers = d.answers; d.questions.forEach(q => Q[q.qid] = { ...Q[q.qid], ...q }); render(); } catch (e) {}
  };
  const unwatch = Store.watchSession(sid, () => { clearTimeout(reloadT); reloadT = setTimeout(reload, 250); });
  const poll = setInterval(reload, 5000);

  // ----- hẹn giờ -----
  const tick = setInterval(() => {
    const q = S.question, el = $('#tm'); if (!el) return;
    if (isOpen() && q && q.closes_at) {
      const rem = Math.max(0, Math.ceil((q.closes_at - nowS()) / 1000));
      el.classList.remove('hide'); el.classList.toggle('low', rem <= 5); el.textContent = '⏱ ' + rem + 's';
      if (rem <= 0) closeQ();
    } else if (isOpen()) { el.classList.remove('hide', 'low'); el.textContent = '⏱ ∞'; }
    else el.classList.add('hide');
    const ns = document.getElementById('nxs'); if (ns && auto && auto.end) ns.textContent = Math.max(0, Math.ceil((auto.end - Date.now()) / 1000));
  }, 250);

  // ----- vẽ -----
  const online = p => p.last_seen && nowS() - p.last_seen < 20000;
  function quizExtra() {
    const qid = S.active_question_id, it = items[idx];
    if (!it || it.type !== 'quiz' || qid !== it.id) return {};
    const ans = D.answers.filter(a => a.qid === qid), r = S.reveal || {};
    const stats = r.stats || (peek ? [0, 1, 2, 3].map(i => ans.filter(a => a.choice === i).length) : null);
    return { a: r.a, why: r.why, stats, right: `<span class="pill" style="font-size:24px;padding:8px 18px">👥 ${ans.length}/${D.participants.length} đã trả lời</span>` };
  }
  function render() {
    const it = items[idx], q = curQ(), open = isOpen();
    $('#pos').textContent = `${idx + 1}/${items.length}`;
    $('#pv').disabled = idx === 0 && !(it && it.type === 'zoom' && zstate && zstate.s > 0);
    const on = D.participants.filter(online).length;
    $('#ppl').innerHTML = `${ic('users', 16)} ${on}/${D.participants.length}`;
    { const aq = S.active_question_id ? D.answers.filter(a => a.qid === S.active_question_id).length : null; $('#son').textContent = aq != null && isOpen() ? `${aq}/${D.participants.length}` : `👥 ${on}`; }
    $('#stt').textContent = { lobby: 'Đang chờ học sinh vào lớp', live: 'Đang trình chiếu', paused: 'Tạm dừng' }[S.status] || '';
    $('#ps').innerHTML = S.status === 'paused' ? `${ic('play', 18)} Tiếp tục` : `${ic('pause', 18)} Tạm dừng`;
    $('#ps').disabled = S.status === 'lobby';
    pausedOv.classList.toggle('hide', S.status !== 'paused');
    const canOpen = (it && it.type === 'quiz') || (it && it.type === 'zoom' && zquiz);
    $('#oq').classList.toggle('hide', open || !canOpen);
    $('#oq').innerHTML = `${ic('quiz', 18)} ${S.question_status === 'closed' && q && ((it.type === 'quiz' && q.qid === it.id) || (zquiz && q.qid === zqid(zquiz))) ? 'Mở lại câu hỏi' : 'Mở câu hỏi'}`;
    $('#cq').classList.toggle('hide', !open);
    $('#rv').classList.toggle('hide', !(S.question_status === 'closed' && q && !(S.reveal && S.reveal.a != null)));
    // lobby
    lobby.classList.toggle('hide', S.status !== 'lobby');
    if (S.status === 'lobby') {
      let qr = '';
      if (window.qrcode) { const m = window.qrcode(0, 'M'); m.addData(joinLink(S.join_code)); m.make(); qr = m.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); }
      $('.lbov', lobby).innerHTML = `${qr ? `<div class="qrbox">${qr}<div>Quét để vào lớp</div></div>` : ''}
        <div><div class="muted" style="font-size:17px">Vào <b style="color:var(--ink)">${esc(joinLink(S.join_code).replace(/^https?:\/\//, '').split('#')[0])}</b> rồi nhập mã</div>
        <div class="big grad">${esc(S.join_code.replace(/(\d{3})(\d{3})/, '$1 $2'))}</div></div>
        <div class="lbcount">${ic('users', 26)} <b>${D.participants.length}</b> học sinh đã vào</div>
        <div class="cplink"><span title="Đường link vào thẳng phòng">${esc(joinLink(S.join_code))}</span><button class="btn sm pri" id="cpl">${ic('copy', 16)} Chép link</button></div>`;
      $('#cpl', lobby).onclick = copyLink;
      $('.lbbot', lobby).innerHTML = `<button class="btn pri lg" id="bg">${ic('play', 22)} Bắt đầu trình chiếu</button>`;
      $('#bg', lobby).onclick = async () => { await push({ status: 'live' }); go(idx, 1); };
    }
    garden.active(S.status === 'lobby');
    if (S.status === 'lobby') garden.update(D.participants.map(p => ({ key: p.id, name: p.name, pet: p.pet })));
    // khung câu đố bài zoom
    if (it && it.type === 'zoom' && zquiz && S.status !== 'lobby') {
      const qid = zqid(zquiz), active = S.active_question_id === qid, n = D.answers.filter(a => a.qid === qid).length;
      zq.classList.remove('hide');
      zq.innerHTML = `<div class="row" style="gap:10px">${glass('quiz', GR.grape, 40)}<div style="flex:1"><b>Câu đố trong bài zoom</b><div class="muted" style="font-size:13px">${active && open ? `Đang mở • ${n}/${D.participants.length} đã trả lời` : active ? `Đã đóng • ${n} câu trả lời` : 'Chưa mở cho lớp'}</div></div></div>
        <div class="row" style="margin-top:10px">${active && open ? `<button class="btn sm grape" data-z="close">Đóng câu hỏi</button>` : `<button class="btn sm sea" data-z="open">${active ? 'Mở lại' : 'Mở cho cả lớp trả lời'}</button>`}</div>`;
      $$('[data-z]', zq).forEach(b => b.onclick = () => b.dataset.z === 'open' ? openZoomQ() : closeQ());
    } else zq.classList.add('hide');
    if (it && it.type === 'quiz') stage.updateQuiz({ ...it, points: Q[it.id]?.points ?? it.points, time: Q[it.id]?.time_limit ?? it.time }, quizExtra());
    drawSide(); drawNext(); checkAll();
  }
  function drawSide() {
    $$('.side .tabs button').forEach(b => b.classList.toggle('on', b.dataset.s === side));
    const bd = $('#sbd'), q = curQ(), qid = S.active_question_id;
    const ansQ = qid ? D.answers.filter(a => a.qid === qid) : [];
    if (side === 'q') {
      if (!q) { bd.innerHTML = `<div class="empty" style="padding:30px 10px">${glass('quiz', GR.grape, 64)}<p>Chưa mở câu hỏi nào.</p><p class="dim" style="font-size:13.5px">Chuyển tới slide câu hỏi hoặc khung câu đố trong bài zoom, rồi bấm <b>Mở câu hỏi</b>.</p></div>`; return; }
      const st = [0, 1, 2, 3].map(i => ansQ.filter(a => a.choice === i).length), mx = Math.max(1, ...st);
      const showBars = peek || S.question_status === 'closed';
      const ok = ansQ.filter(a => a.correct).length, shown = !!(S.reveal && S.reveal.a != null && S.reveal.qid === qid);   // đáp án chỉ hiện sau khi công bố
      bd.innerHTML = `<div class="muted" style="font-size:13px;margin-bottom:6px">${isOpen() ? '🟢 Đang mở' : '⚪ Đã đóng'}</div>
        <div style="font-weight:700;line-height:1.4;margin-bottom:12px">${esc(q.body.q)}</div>
        <div class="stat"><div><b>${ansQ.length}</b><span class="muted">đã trả lời</span></div><div><b>${Math.max(0, D.participants.length - ansQ.length)}</b><span class="muted">chưa trả lời</span></div></div>
        <div class="row" style="margin-bottom:6px"><b>Tỉ lệ chọn</b><span class="sp"></span><button class="btn sm ghost" id="pk">${ic('eye', 16)} ${peek ? 'Ẩn' : 'Xem'}</button></div>
        <div class="bars">${st.map((n, i) => `<div class="b"><span class="let L${LET[i]}" style="width:28px;height:28px;border-radius:8px;display:grid;place-items:center">${LET[i]}</span>
          <div class="t"><i class="L${LET[i]}" style="width:${showBars ? 100 * n / mx : 0}%"></i></div><span style="width:74px;text-align:right">${showBars ? `${n} • ${Math.round(100 * n / Math.max(1, ansQ.length))}%` : '–'}</span>${shown && i === q.answer ? '<span title="Đáp án đúng">✅</span>' : '<span style="width:20px"></span>'}</div>`).join('')}</div>
        ${shown ? `<div class="muted" style="margin-top:10px;font-size:14px">Trả lời đúng: <b class="c-ok">${ok}</b> / ${ansQ.length}</div>` : ''}`;
      $('#pk', bd).onclick = () => { peek = !peek; render(); };
    } else if (side === 'p') {
      const ps = D.participants.slice().sort((a, b) => a.name.localeCompare(b.name, 'vi'));
      const nq = Math.max(Object.keys(Q).length, items.filter(x => x.type === 'quiz').length);
      const lv = p => evoStage(D.answers.filter(a => a.participant_id === p.id && a.correct && Q[a.qid] && (Q[a.qid].closed_at || (a.qid !== S.active_question_id || !isOpen()))).length, nq);
      const done = new Set(ansQ.map(a => a.participant_id));
      bd.innerHTML = ps.length ? `<div class="plist">${ps.map(p => `<div class="p"><span class="dot ${online(p) ? '' : 'off'}"></span><span title="${esc(EVO[lv(p)].n)}">${evoHTML(p.pet, lv(p), 34)}</span>${esc(p.name)}${p.lop ? ` <span class="dim" style="font-size:12.5px">${esc(p.lop)}</span>` : ''}
        ${qid ? `<span class="st ${done.has(p.id) ? 'done' : 'wait'}">${done.has(p.id) ? 'Đã trả lời' : 'Chưa'}</span>` : ''}
        <button class="x" data-rm="${p.id}" title="Mời ra khỏi phòng">${ic('x', 16)}</button></div>`).join('')}</div>`
        : `<div class="empty">Chưa có học sinh nào. Đưa mã <b>${esc(S.join_code)}</b> cho cả lớp nhé.</div>`;
      $$('[data-rm]', bd).forEach(b => b.onclick = async () => { const p = D.participants.find(x => x.id === b.dataset.rm); if (await confirmBox(`Mời ${p.name} ra khỏi phòng? Điểm của em sẽ bị xoá.`, 'Mời ra', 'danger')) { await Store.removeParticipant(sid, p.id); reload(); } });
    }
    // không xếp hạng trong giờ – bảng xếp hạng chỉ có ở Báo cáo khi kết thúc phiên
  }
  $$('.side .tabs button').forEach(b => b.onclick = () => { side = b.dataset.s; drawSide(); });

  // ----- nút -----
  $('#nx').onclick = next; $('#pv').onclick = prev;
  $('#oq').onclick = () => { const it = items[idx]; if (it.type === 'quiz') openQ(it.id); else openZoomQ(); };
  $('#cq').onclick = () => closeQ();
  $('#rv').onclick = async () => { apply(await Store.reveal(sid, true, true)); afterReveal(); };
  $('#ps').onclick = async () => {
    if (auto && auto.t) stopAuto(false);
    if (S.status === 'paused') await push({ status: 'live', idx, slide: pubSlide(idx, zstate) });
    else await push({ status: 'paused' });
  };
  $('#end').onclick = async () => {
    if (!(await confirmBox('Kết thúc phiên học? Học sinh sẽ không gửi được câu trả lời nữa và nhận được điểm của mình.', 'Kết thúc', 'danger'))) return;
    try { await Store.endSession(sid); location.hash = '#/gv/baocao/' + sid; } catch (e) { toast(errMsg(e)); }
  };
  async function copyLink() {
    const t = joinLink(S.join_code);
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (e2) {} a.remove(); }
    toast('Đã chép link vào lớp – dán cho học sinh là vào thẳng phòng');
  }
  $('#cp').onclick = copyLink;
  $('#fs').onclick = () => { const d = document; if (!d.fullscreenElement) d.documentElement.requestFullscreen?.(); else d.exitFullscreen(); };
  const setSide = on => { $('#lv').classList.toggle('noside', !on); localStorage.setItem('classlive:noside', on ? '' : '1'); };
  setSide(!localStorage.getItem('classlive:noside'));
  $('#sd').onclick = () => setSide($('#lv').classList.contains('noside'));
  $('#sx').onclick = () => setSide(false);
  $('#so').onclick = () => setSide(true);
  const key = e => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.querySelector('.modal')) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (S.status === 'lobby') return; next(); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
  };
  addEventListener('keydown', key);

  showStage();
  if (!S.slide || !S.slide.type) await push({ idx, slide: pubSlide(idx, zstate) });
  else render();
  return { destroy() { ungw(); garden.destroy(); stage.destroy(); unwatch(); clearInterval(poll); clearInterval(tick); removeEventListener('keydown', key); } };
}
