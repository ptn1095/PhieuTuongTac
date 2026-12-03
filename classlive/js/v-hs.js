// Màn hình học sinh: xem slide theo cô, trả lời câu hỏi, xem điểm cuối giờ
import { Store, KV } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $, $$, esc, h, toast, errMsg, LET } from './ui.js';
import { Stage } from './stage.js';

const PKEY = 'classlive:pending';
export async function studentView(app) {
  const me = JSON.parse(KV.getItem('classlive:me') || 'null');
  if (!me) { location.hash = '#/'; return; }
  let st = null, skew = 0, pick = null, result = null, net = true;
  const mine = {};                                   // qid -> lựa chọn đã được máy chủ ghi nhận
  const pending = () => JSON.parse(KV.getItem(PKEY) || '{}');
  const setPending = p => KV.setItem(PKEY, JSON.stringify(p));

  app.innerHTML = `<div class="hs" id="hs">
    <div class="ht">${glass('live', GR.sun, 32)}<div style="flex:1;min-width:0"><b id="tt" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">ClassLive</b>
      <span class="muted" style="font-size:12.5px">${esc(me.name)} • phòng ${esc(me.code)}</span></div>
      <span class="pill" id="net"><span class="dot"></span><span>Trực tuyến</span></span>
      <button class="btn sm icon ghost" id="out" title="Rời phòng">${ic('door', 18)}</button></div>
    <div class="stagebox" id="sb"></div>
    <div id="qp"></div>
  </div>`;
  const box = $('#sb'), stage = new Stage(box, 'student');
  const wait = h('<div class="lobby hide"></div>'), paused = h('<div class="pausedov hide">⏸ Cô đang tạm dừng</div>');
  box.append(wait, paused);
  $('#out').onclick = () => { if (confirm('Rời khỏi phòng học?')) { KV.removeItem('classlive:me'); location.hash = '#/'; } };

  function apply(s, fromServer) {
    if (!s || (st && s.rev < st.rev)) return;
    if (s.now && fromServer) skew = s.now - Date.now();
    if (s.me) Object.assign(mine, s.me.answers || {});
    const prevQ = st && st.qid, prevStatus = st && st.status;
    st = { ...st, ...s };
    if (st.qid !== prevQ) pick = null;
    if (st.status === 'ended' && prevStatus !== 'ended') loadResult();
    render();
  }
  async function refresh() {
    try { apply(await Store.state(me.token), true); setNet(true); }
    catch (e) {
      if (/chưa vào phòng/i.test(errMsg(e))) { KV.removeItem('classlive:me'); toast('Em đã bị mời ra hoặc phòng không còn. Vào lại nhé.', 5000); location.hash = '#/join/' + me.code; return; }
      setNet(false);
    }
  }
  function setNet(ok) { if (net === ok) return; net = ok; $('#net').innerHTML = ok ? '<span class="dot"></span><span>Trực tuyến</span>' : '<span class="dot warn"></span><span>Mất mạng…</span>'; }
  async function loadResult() { try { result = await Store.myResult(me.token); render(); } catch (e) { setTimeout(loadResult, 2000); } }

  // gửi câu trả lời – lưu trong máy trước, mạng chập chờn thì tự gửi lại
  let flushing = false;
  async function flush() {
    if (flushing) return; flushing = true;
    try {
      const p = pending();
      for (const qid of Object.keys(p)) {
        const x = p[qid];
        try {
          const r = await Store.answer(me.token, qid, x.choice, x.ms);
          const np = pending(); delete np[qid]; setPending(np);
          if (r.ok) mine[qid] = x.choice; else { toast('Câu trả lời không được ghi nhận: ' + r.reason, 4000); if (st && st.qid === qid) pick = null; }
          setNet(true);
        } catch (e) { setNet(false); break; }
      }
    } finally { flushing = false; render(); }
  }
  function submit() {
    if (pick == null || !st || st.qstatus !== 'open') return;
    const q = st.question, ms = q && q.opened_at ? Math.max(0, Date.now() + skew - q.opened_at) : null;
    const p = pending(); p[st.qid] = { choice: pick, ms, at: Date.now() }; setPending(p);
    render(); flush();
  }

  function render() {
    if (!st) return;
    $('#tt').textContent = st.title;
    document.title = 'ClassLive • ' + st.title;
    wait.classList.toggle('hide', st.status !== 'lobby');
    if (st.status === 'lobby') wait.innerHTML = `${glass('clock', GR.sky, 80, 'circle')}<h2 style="font-size:26px">Em đã vào lớp!</h2><div class="muted" style="font-size:18px">Chờ cô bắt đầu trình chiếu nhé…</div>`;
    paused.classList.toggle('hide', st.status !== 'paused');
    if (st.status === 'ended') return drawResult();
    if (st.status !== 'paused' || !stage.cur) stage.show(st.slide && st.slide.type === 'quiz' ? { ...st.slide } : st.slide, { empty: 'Đang chờ slide…' });
    // đáp án lộ ra khi cô cho phép trên bài zoom
    if (st.reveal && st.reveal.a != null && st.qid && st.qid.startsWith('z|') && stage.zoom) stage.zoom.showAnswer(st.qid.split('|')[2], st.reveal.a);
    if (st.slide && st.slide.type === 'quiz' && stage.cur && stage.cur.type === 'quiz') stage.updateQuiz(st.slide, st.reveal && st.reveal.qid === st.slide.qid ? st.reveal : {});
    drawQuestion();
  }
  function drawQuestion() {
    const qp = $('#qp'), q = st.question, show = q && st.qid && (st.qstatus === 'open' || st.qstatus === 'closed') && st.status !== 'lobby';
    $('#hs').classList.toggle('hasq', !!show);
    $('#hs').classList.toggle('qonly', !!show && st.slide && st.slide.type === 'quiz');
    if (!show) { qp.innerHTML = ''; return; }
    const sent = mine[st.qid], pend = pending()[st.qid], chosen = sent ?? (pend ? pend.choice : pick);
    const locked = sent != null || !!pend || st.qstatus !== 'open';
    const r = st.reveal && st.reveal.qid === st.qid ? st.reveal : null;
    let msg = '';
    if (r && r.a != null && (sent != null)) msg = sent === r.a ? `<div class="state ok">🎉 Chính xác! ${r.why ? esc(r.why) : ''}</div>` : `<div class="state bad">Chưa đúng – đáp án đúng là <b>${LET[r.a]}</b>. ${r.why ? esc(r.why) : ''}</div>`;
    else if (r && r.a != null) msg = `<div class="state">Đáp án đúng là <b>${LET[r.a]}</b>.</div>`;
    else if (sent != null) msg = `<div class="state ok">✓ Đã gửi đáp án ${LET[sent]} – chờ cô công bố kết quả</div>`;
    else if (pend) msg = `<div class="state">⏳ Đang gửi… (mạng yếu, máy sẽ tự gửi lại)</div>`;
    else if (st.qstatus === 'closed') msg = `<div class="state">Câu hỏi đã đóng</div>`;
    const tot = r && r.stats ? r.stats.reduce((a, b) => a + b, 0) : 0;
    qp.innerHTML = `<div class="glass qpanel">
      <div class="qbar"><span class="pill">❓ ${q.points ?? ''} điểm</span><span class="sp"></span><span class="timer ${q.closes_at && st.qstatus === 'open' ? '' : 'hide'}" id="tm"></span></div>
      <div class="qt">${esc(q.q)}</div>
      <div class="ansgrid">${q.o.map((t, i) => `<button class="ans L${LET[i]} ${chosen === i ? 'sel' : ''} ${locked ? 'lock' : ''} ${r && r.a != null ? (i === r.a ? 'okA' : 'badA') : ''}" data-i="${i}" ${locked ? 'disabled' : ''}>
        <b>${LET[i]}</b><span>${esc(t)}${r && r.stats ? ` <small style="opacity:.85">(${Math.round(100 * r.stats[i] / Math.max(1, tot))}%)</small>` : ''}</span></button>`).join('')}</div>
      ${!locked ? `<button class="btn pri lg" id="send" ${pick == null ? 'disabled' : ''}>${ic('check', 20)} Gửi đáp án</button>` : ''}
      ${msg}</div>`;
    $$('.ans', qp).forEach(b => b.onclick = () => { pick = +b.dataset.i; drawQuestion(); });
    const s = $('#send', qp); if (s) s.onclick = submit;
    tickTimer();
  }
  function tickTimer() {
    const el = document.getElementById('tm'); if (!el || !st || !st.question || !st.question.closes_at) return;
    const rem = Math.max(0, Math.ceil((st.question.closes_at - (Date.now() + skew)) / 1000));
    el.textContent = '⏱ ' + rem + 's'; el.classList.toggle('low', rem <= 5);
    if (rem <= 0 && st.qstatus === 'open' && mine[st.qid] == null && !pending()[st.qid]) { const b = document.getElementById('send'); if (b) b.disabled = true; }
  }
  function drawResult() {
    stage.clear(); $('#hs').classList.remove('hasq');
    const qp = $('#qp');
    if (!result) { qp.innerHTML = `<div class="glass res"><div class="muted">Đang tính điểm…</div></div>`; box.style.display = 'none'; return; }
    box.style.display = 'none';
    const R = result, ok = R.details.filter(d => d.correct).length, none = R.details.filter(d => d.choice == null).length, wrong = R.details.length - ok - none;
    qp.innerHTML = `<div class="glass res">
      ${glass('trophy', GR.gold, 90, 'circle')}
      <h2 style="font-size:24px;margin-top:6px">${esc(R.name)}</h2><div class="muted">${esc(R.title)}</div>
      <div class="sc grad">${R.total}</div><div class="muted" style="margin-top:-6px">điểm • hạng <b style="color:#fff">${R.rank}</b>/${R.of}</div>
      <div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div class="glass"><div><b class="c-ok">${ok}</b>đúng</div></div><div class="glass"><div><b class="c-bad">${wrong}</b>sai</div></div><div class="glass"><div><b class="c-none">${none}</b>chưa trả lời</div></div></div>
      <table class="tb">${R.details.map((d, i) => `<tr><td>${i + 1}</td><td>${esc(d.q)}</td><td class="${d.choice == null ? 'c-none' : d.correct ? 'c-ok' : 'c-bad'}" style="white-space:nowrap;font-weight:800">${d.choice == null ? '–' : LET[d.choice]} ${d.choice == null ? '' : d.correct ? '✓' : '✗ (' + LET[d.a] + ')'}</td><td style="text-align:right">${d.points}/${d.max}</td></tr>`).join('')}</table>
      <a class="btn" style="margin-top:16px" href="#/" id="bk">${ic('door', 18)} Về trang chủ</a></div>`;
    $('#bk').onclick = () => KV.removeItem('classlive:me');
  }

  const unlisten = Store.listen(me.sid, s => apply(s, Store.mode === 'cloud'));
  const t1 = setInterval(refresh, 4000), t2 = setInterval(() => { tickTimer(); if (Object.keys(pending()).length) flush(); }, 1000);
  const onl = () => { refresh(); flush(); };
  addEventListener('online', onl);
  document.addEventListener('visibilitychange', onl);
  await refresh(); flush();
  return { destroy() { stage.destroy(); unlisten(); clearInterval(t1); clearInterval(t2); removeEventListener('online', onl); document.removeEventListener('visibilitychange', onl); } };
}
