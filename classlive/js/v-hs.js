// Màn hình học sinh: xem slide theo cô, trả lời câu hỏi, xem điểm cuối giờ
import { anhCauHoi } from './phongto.js';
import { Store, KV, TRONGPHONG, HETPHIEN } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $, $$, esc, h, toast, errMsg, LET, fitPanel } from './ui.js';
import { Stage } from './stage.js';
import { makeCert } from './zoom.js';
import { Garden, pet, petImg, petTag } from './pets.js';
import { selfPlay } from './hs-self.js';
import { evoHTML, evoStage, evoNext, evoStars, celebrateEvo, EVO, MAXEVO } from './evo.js';
import { permFor } from './shuffle.js';
import { Scene } from './scene.js';
import { phanUng } from './phanung.js';
import { chuDe, anhChuDe } from './chude.js';
import { LEVELS, faceSVG } from './faces.js';
import { duY, BAT_KHAO_SAT } from './demks.js';
import { openGame, gameButtons } from './games.js';
export const PASS = 0.8;   // đúng từ 80% số câu trở lên thì nhận giấy chứng nhận

const PKEY = 'classlive:pending';
export async function studentView(app) {
  const me = JSON.parse(KV.getItem('classlive:me') || 'null');
  if (!me) { location.hash = '#/'; return; }
  let lastKey = '', lastQid = null;
  let st = null, skew = 0, pick = null, result = null, net = true, drawn = false, cert = null, sp = null, k0 = null, celeb = null, pu = null, puQid = null, choTienHoa = null;
  const mine = {};                                   // qid -> lựa chọn đã được máy chủ ghi nhận
  const pending = () => JSON.parse(KV.getItem(PKEY) || '{}');
  const setPending = p => KV.setItem(PKEY, JSON.stringify(p));

  app.innerHTML = `<div class="hs" id="hs">
    <div class="ht">${glass('live', GR.sun, 32)}<div style="flex:1;min-width:0"><b id="tt" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">ClassLive</b>
      <span class="muted" style="font-size:12.5px">${petTag(me.pet, 20)}${esc(me.name)}${me.lop ? ' – ' + esc(me.lop) : ''} • phòng ${esc(me.code)}</span></div>
      <span class="pill" id="net"><span class="dot"></span><span>Trực tuyến</span></span>
      <button class="btn sm icon ghost" id="out" title="Rời phòng">${ic('door', 18)}</button></div>
    <div class="stagebox" id="sb"></div>
    <div id="qp"></div>
  </div>`;
  const box = $('#sb'), stage = new Stage(box, 'student');
  const wait = h('<div class="lobby gl hide"><div class="glass lbov hsw"></div></div>'), paused = h('<div class="pausedov hide">⏸ Cô đang tạm dừng</div>');
  box.append(wait, paused);
  const garden = new Garden(wait);
  const scene = new Scene($('#hs'));   // phong cảnh + bạn đồng hành đi lại dưới câu hỏi
  garden.control(wait, m => Store.gardenSend(me.sid, { p: (st && st.me && st.me.id) || me.pid, ...m }));
  // trò chơi nhỏ: trong lúc chờ cô bắt đầu (cô bắt đầu thì tự đóng), và khi em làm xong sớm (khung nổi); cô kết thúc phiên thì mọi trò chơi tự đóng
  // chủ đề cô chọn (chế độ tự chơi): cảnh mờ phía sau câu hỏi, chân cảnh ở dải dưới
  let maCD = '';
  function datChuDe() {
    const id = st.mode === 'self' ? chuDe((st.slide || {}).chude).id : ''; if (id === maCD) return; maCD = id;
    const el = $('#hs'); el.classList.toggle('cochude', !!id);
    ['mo', 'day'].forEach(k => id ? el.style.setProperty('--cd-' + k, `url("${anhChuDe(id, k)}")`) : el.style.removeProperty('--cd-' + k));
  }
  let game = null, lbHtml = '';
  const myPet = () => (st && st.me && st.me.pet) || me.pet;
  const closeGame = () => { if (game) { game.destroy(); if (game.wrap) game.wrap.remove(); game = null; } };
  wait.addEventListener('click', e => {
    const b = e.target.closest('[data-game]'); if (!b) return;
    if (b.dataset.game === 'caro') { floatGame('caro'); game.lobby = true; return; }   // cờ ca-rô: bàn cờ phóng to cả màn hình
    closeGame();
    game = openGame(wait, myPet(), b.dataset.game, () => { game = null; });
    game.lobby = true;
  });
  function floatGame(kind) {
    closeGame();
    if (st && st.status === 'ended') return;
    const wrap = h(`<div class="mgfix${kind === 'caro' ? ' big' : ''}"></div>`); document.body.append(wrap);
    game = openGame(wrap, myPet(), kind, () => { wrap.remove(); game = null; });
    game.wrap = wrap;
  }
  $('#qp').addEventListener('click', e => {
    const b = e.target.closest('[data-game]'); if (b) { floatGame(b.dataset.game); return; }
    if (e.target.closest('[data-again]')) replay();
  });
  // Chơi lại từ đầu (chế độ tự chơi): kết quả lần trước vẫn giữ cho cô; em vào lại phòng với tên thêm số 2, 3…
  let replaying = false;
  async function replay() {
    if (replaying || !st || st.status === 'ended') return;
    const base = (me.base || me.name).slice(0, 56);
    let n = (me.lan || 1) + 1;
    if (!confirm(`Chơi lại từ đầu?\nKết quả lần này vẫn được lưu cho cô. Lần chơi mới mang tên “${base} ${n}”.`)) return;
    replaying = true;
    try {
      for (let tries = 0; tries < 15; tries++, n++) {
        let r;
        try { r = await Store.join(me.code, base + ' ' + n, me.lop, null, myPet()); }
        catch (e) { if (/đang có trong phòng/i.test(errMsg(e))) continue; throw e; }
        const s = await Store.selfState(r.token).catch(() => null);
        if (s && (s.na > 0 || s.idx > 0)) continue;   // tên này đã chơi rồi → thử số tiếp theo
        KV.removeItem('classlive:selfpend');
        KV.setItem('classlive:me', JSON.stringify({ ...me, token: r.token, sid: r.session_id, pid: r.participant_id, code: r.code, name: r.name, lop: r.lop || me.lop, pet: r.pet || myPet(), base, lan: n }));
        location.reload(); return;
      }
      toast('Chưa chơi lại được, em thử lại nhé', 4000);
    } catch (e) { toast(errMsg(e), 4000); }
    replaying = false;
  }
  $('#out').onclick = () => { if (confirm('Rời khỏi phòng học?')) { KV.removeItem('classlive:me'); location.hash = '#/'; } };

  let daRa = false;
  function apply(s, fromServer) {
    if (daRa || !s || (st && s.rev < st.rev)) return;
    if (!st) {   // lần đầu mở phòng: phiên đã kết thúc thì không cho vào nữa
      if (s.status === 'ended' && sessionStorage.getItem(TRONGPHONG) !== me.token) {
        daRa = true; KV.removeItem('classlive:me'); sessionStorage.setItem(HETPHIEN, '1'); location.hash = '#/'; return;
      }
      sessionStorage.setItem(TRONGPHONG, me.token);
    }
    if (s.now && fromServer) skew = s.now - Date.now();
    if (s.me) Object.assign(mine, s.me.answers || {});
    const prevQ = st && st.qid, prevStatus = st && st.status;
    if (!st && s.reveal) puQid = s.reveal.qid;   // vừa mở lại trang: đáp án đã công bố từ trước thì không diễn lại
    st = { ...st, ...s };
    if (st.slide && st.slide.type === 'zoom' && st.slide.url) KV.setItem('classlive:zurl', st.slide.url);   // khuôn giấy chứng nhận theo bài zoom vừa học
    if (st.qid !== prevQ) { pick = null; if (celeb && st.qstatus === 'open') celeb.close(); }   // câu mới mở: đóng màn chúc mừng
    dienDungSai();   // trước phần tiến hoá: nhảy mừng xong mới tới màn tiến hoá
    if (st.mode !== 'self' && st.nq && st.me && st.me.nc != null) {   // tiến hoá: mỗi chặng 20% số câu đúng
      const k = evoStage(st.me.nc, st.nq), pid = (st.me && st.me.pet) || me.pet;
      if (k0 == null) k0 = k;
      else if (k > k0 && st.status !== 'ended') {
        const from = k0; k0 = k; if (celeb) celeb.close();
        const dien = () => { celeb = celebrateEvo(pid, from, k, 3500, () => { celeb = null; dienDungSai(); }); };
        if (pu) choTienHoa = dien; else dien();
      }
    }
    if (st.status === 'ended' && prevStatus !== 'ended') loadResult();
    render();
  }
  // cô công bố đáp án: bạn đồng hành nhảy mừng (đúng) hoặc xìu xuống (sai), mỗi câu một lần
  function dienDungSai() {
    if (!st || st.mode === 'self') return;
    const r = st.reveal, lo = r && r.a != null && r.qid === st.qid && st.status !== 'ended';
    if (!lo) { puQid = null; scene.setMood(''); if (pu) pu.close(); return; }
    if (celeb || puQid === r.qid || mine[r.qid] == null) return;   // đang tiến hoá thì chờ; em chưa trả lời thì thôi
    puQid = r.qid;
    const dung = mine[r.qid] === r.a;   // k0: cấp trước khi tiến hoá
    scene.setMood(dung ? 'vui' : 'buon'); scene.hide(true);
    pu = phanUng(myPet(), k0 || 0, dung, () => {
      pu = null; scene.hide(false);
      const f = choTienHoa; choTienHoa = null; if (f && st.status !== 'ended') f();
    });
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
    datChuDe(); dienDungSai();
    $('#tt').textContent = st.title;
    document.title = 'ClassLive • ' + st.title;
    wait.classList.toggle('hide', st.status !== 'lobby');
    garden.active(st.status === 'lobby');
    if (game && (st.status === 'ended' || (game.lobby && st.status !== 'lobby'))) closeGame();   // kết thúc phiên: đóng trò chơi, sang khảo sát và kết quả
    if (st.status === 'lobby') {
      const mp = (st.me && st.me.pet) || me.pet, ppl = st.people || [{ n: me.name, p: mp, m: true }];
      const lh = `${pet(mp) ? `<img src="${petImg(mp)}" alt="" style="width:54px;height:54px;object-fit:contain">` : glass('clock', GR.sky, 54, 'circle')}
        <div style="text-align:left"><h2 style="font-size:21px">Em đã vào lớp!</h2><div class="muted" style="font-size:15px">Chờ cô bắt đầu trình chiếu nhé… • ${ppl.length} bạn trong vườn</div><div class="ghint">👆 Di chuột hoặc chạm để dắt bạn của em, bấm để nhảy!</div>
        <div class="gmrow">🎮 Chơi trong lúc chờ:${gameButtons()}</div></div>`;
      if (lh !== lbHtml) { lbHtml = lh; $('.lbov', wait).innerHTML = lh; }
      garden.update(ppl.map(x => ({ key: x.n, name: x.n, pet: x.p, me: x.m })));
    }
    if (st.mode === 'self' && st.status !== 'ended') {   // chế độ tự chơi
      paused.classList.add('hide');
      if (st.status === 'lobby') { $('#hs').classList.remove('hasq', 'qonly'); $('#qp').innerHTML = ''; scene.show(false); return; }
      if (stage.cur) stage.clear();
      if (!sp) sp = selfPlay($('#qp'), $('#hs'), { ...me, pet: (st.me && st.me.pet) || me.pet }, setNet, scene, gameButtons, { can: canKS, ve: drawSurvey });
      sp.update(st); return;
    }
    if (sp) { sp.destroy(); sp = null; }
    paused.classList.toggle('hide', st.status !== 'paused');
    if (st.status === 'ended') return drawResult();
    // màn chờ: chưa tải slide / bài zoom (điện thoại nhẹ hơn, không bị sập)
    if (st.status === 'lobby') { if (stage.cur) stage.clear(); }
    else if (st.status !== 'paused' || !stage.cur) stage.show(st.slide && st.slide.type === 'quiz' ? { ...st.slide } : st.slide, { empty: 'Đang chờ slide…' });
    // đáp án lộ ra khi cô cho phép trên bài zoom
    if (st.reveal && st.reveal.a != null && st.qid && st.qid.startsWith('z|') && stage.zoom) stage.zoom.showAnswer(st.qid.split('|')[2], st.reveal.a);
    if (st.slide && st.slide.type === 'quiz' && stage.cur && stage.cur.type === 'quiz') stage.updateQuiz(st.slide, st.reveal && st.reveal.qid === st.slide.qid ? st.reveal : {});
    drawQuestion();
  }
  const pidOf = () => (st && st.me && st.me.id) || me.pid;
  const perm = (qid, o) => st && st.shuffle ? permFor(pidOf() + '|' + qid, o) : (o || []).map((_, i) => i);
  function drawQuestion() {
    const qp = $('#qp'), q = st.question, show = q && st.qid && (st.qstatus === 'open' || st.qstatus === 'closed') && st.status !== 'lobby';
    $('#hs').classList.toggle('hasq', !!show);
    $('#hs').classList.toggle('qonly', !!show && st.slide && st.slide.type === 'quiz');
    { const pid = (st.me && st.me.pet) || me.pet, evo = st.nq && st.me && st.me.nc != null, n = evo ? evoNext(st.me.nc, st.nq) : { k: 0 };
      scene.setPet(sz => evoHTML(pid, n.k, sz), 'e' + n.k);
      scene.setCard(evo ? `<b>${esc(EVO[n.k].n)}</b>${evoStars(n.k)}<div class="eb"><i style="width:${Math.round(n.pct * 100)}%"></i></div><small>${n.k >= MAXEVO ? 'Đã tiến hoá cao nhất!' : `Còn ${n.left} câu đúng để tiến hoá`}</small>` : '');
      scene.show(!!show); }
    if (!show) { qp.innerHTML = ''; lastKey = ''; $('#hs').classList.toggle('tight', false); $('#hs').classList.toggle('tight2', false); return; }
    const sent = mine[st.qid], pend = pending()[st.qid], chosen = sent ?? (pend ? pend.choice : pick);
    const locked = sent != null || !!pend || st.qstatus !== 'open';
    const r = st.reveal && st.reveal.qid === st.qid ? st.reveal : null;
    const P = perm(st.qid, q.o), L = c => LET[P.indexOf(c)];   // ô thứ i trên màn hình em là lựa chọn gốc P[i]
    let msg = '';
    if (r && r.a != null && (sent != null)) msg = sent === r.a ? `<div class="state ok">🎉 Chính xác! ${r.why ? esc(r.why) : ''}</div>` : `<div class="state bad">Chưa đúng – đáp án đúng là <b>${L(r.a)}</b>. ${r.why ? esc(r.why) : ''}</div>`;
    else if (r && r.a != null) msg = `<div class="state">Đáp án đúng là <b>${L(r.a)}</b>.</div>`;
    else if (sent != null) msg = `<div class="state ok">✓ Đã gửi đáp án ${L(sent)} – chờ cô công bố kết quả</div>`;
    else if (pend) msg = `<div class="state">⏳ Đang gửi… (mạng yếu, máy sẽ tự gửi lại)</div>`;
    else if (st.qstatus === 'closed') msg = `<div class="state">Câu hỏi đã đóng</div>`;
    const tot = r && r.stats ? r.stats.reduce((a, b) => a + b, 0) : 0;
    // chỉ vẽ lại khi có gì thay đổi – tránh nháy màn hình mỗi lần máy hỏi lại máy chủ
    const qimg = q.img || (st.slide && st.slide.type === 'quiz' && st.slide.qid === st.qid ? st.slide.img : '');   // máy chủ cũ chưa gửi ảnh: lấy theo slide
    const key = JSON.stringify([qimg, st.shuffle, st.nq, st.me && st.me.nc, st.qid, st.qstatus, q.q, q.o, q.points, !!q.closes_at, chosen, locked, r && [r.a, r.why, r.stats], msg]);
    if (key === lastKey) return tickTimer();
    const fresh = st.qid !== lastQid; lastKey = key; lastQid = st.qid;
    qp.innerHTML = `<div class="glass qpanel${fresh ? ' pop' : ''}">
      <div class="qbar"><span class="pill">❓ ${q.points ?? ''} điểm</span><span class="sp"></span><span class="timer ${q.closes_at && st.qstatus === 'open' ? '' : 'hide'}" id="tm"></span></div>
      <div class="qt">${esc(q.q)}</div>${qimg ? anhCauHoi(esc(qimg)) : ''}
      <div class="ansgrid">${P.map((i, di) => `<button class="ans L${LET[di]} ${chosen === i ? 'sel' : ''} ${locked ? 'lock' : ''} ${r && r.a != null ? (i === r.a ? 'okA' : 'badA') : ''}" data-i="${i}" ${locked ? 'disabled' : ''}>
        <b>${LET[di]}</b><span>${esc(q.o[i])}${r && r.stats ? ` <small style="opacity:.85">(${Math.round(100 * r.stats[i] / Math.max(1, tot))}%)</small>` : ''}</span></button>`).join('')}</div>
      ${!locked ? `<div class="muted" style="text-align:center;font-weight:700">👆 Chạm vào đáp án em chọn – gửi ngay</div>` : ''}
      ${msg}</div>`;
    $$('.ans', qp).forEach(b => b.onclick = () => { if (b.disabled) return; pick = +b.dataset.i; submit(); });
    fitPanel(qp, $('#hs'));
    tickTimer();
  }
  function tickTimer() {
    const el = document.getElementById('tm'); if (!el || !st || !st.question || !st.question.closes_at) return;
    const rem = Math.max(0, Math.ceil((st.question.closes_at - (Date.now() + skew)) / 1000));
    el.textContent = '⏱ ' + rem + 's'; el.classList.toggle('low', rem <= 5);
    if (rem <= 0 && st.qstatus === 'open' && mine[st.qid] == null && !pending()[st.qid]) $$('.ans').forEach(b => b.disabled = true);
  }
  const SVK = 'classlive:sv:' + me.token, SVP = 'classlive:svpend';
  const SVB = `classlive:sv:${me.sid}:${me.base || me.name}`;   // em đã làm phiếu của phiên này: bấm Chơi lại thì không hỏi nữa
  const canKS = () => BAT_KHAO_SAT && !KV.getItem(SVK) && !(result && result.survey) && !(me.lan > 1 && KV.getItem(SVB));
  // phiếu khảo sát cuối giờ: làm xong mới hiện điểm và chứng nhận. Chọn Thất vọng thì phải nêu lý do và cách cải thiện mới nộp được
  function drawSurvey() {
    const qp = $('#qp'); if ($('.svy', qp)) return;   // đang làm dở: giữ nguyên chữ em đã viết
    const ans = { fun: null, smooth: null };
    const chuaVui = () => ['fun', 'smooth'].filter(k => ans[k] === 1);
    const row = (q, t) => `<div class="svq" data-q="${q}"><b>${t}</b><div class="svf">${LEVELS.map(l => `<button type="button" data-v="${l.k}" class="f${l.k}">${faceSVG(l.k, 66)}<span>${l.n}</span></button>`).join('')}</div></div>`;
    qp.innerHTML = `<div class="glass res svy">
      <div class="svhd">${pet(me.pet) ? `<img src="${petImg(me.pet)}" alt="">` : ''}<div><h2>${st.status === 'ended' ? 'Buổi học kết thúc rồi! 🎉' : 'Em làm xong hết câu hỏi rồi! 🎉'}</h2><div class="muted">Em làm khảo sát xong là xem được điểm nhé</div></div></div>
      ${row('fun', '1. Em có hứng thú với buổi học hôm nay không?')}
      ${row('smooth', '2. Chương trình phần mềm chạy có mượt không?')}
      <div class="svq svly" id="svly" hidden><b id="svlt"></b>
        <label>Lý do của em<textarea class="inp" id="svr" maxlength="300" rows="2" placeholder="Ví dụ: Máy em bị đứng ở câu 5"></textarea><small role="alert"></small></label>
        <label>Theo em nên cải thiện thế nào?<textarea class="inp" id="svi" maxlength="300" rows="2" placeholder="Ví dụ: Cho thêm thời gian ở câu khó"></textarea><small role="alert"></small></label></div>
      <div class="svq"><b>3. Em muốn góp ý gì cho cô và chương trình?</b><textarea class="inp" id="svn" maxlength="350" rows="3" placeholder="Em viết góp ý ở đây (không bắt buộc)"></textarea></div>
      <button class="btn pri lg" id="svgo">Gửi và xem điểm ▶</button></div>`;
    $$('.svq[data-q]', qp).forEach(r => $$('button', r).forEach(b => b.onclick = () => {
      ans[r.dataset.q] = +b.dataset.v; r.classList.remove('need');
      $$('button', r).forEach(x => x.classList.toggle('on', x === b));
      const thap = chuaVui(); $('#svly').hidden = !thap.length;
      $('#svlt').textContent = 'Em kể rõ hơn cho cô về câu ' + thap.map(k => `${k === 'fun' ? 1 : 2} (${LEVELS.find(l => l.k === ans[k]).n})`).join(' và câu ') + ' nhé';
    }));
    const loiO = (o, t) => { o.classList.toggle('sai', !!t); o.nextElementSibling.textContent = t; };
    ['#svr', '#svi'].forEach(i => { $(i).oninput = e => loiO(e.target, ''); });
    $('#svgo').onclick = async () => {
      const miss = ['fun', 'smooth'].filter(k => !ans[k]);
      if (miss.length) { miss.forEach(k => $(`.svq[data-q="${k}"]`).classList.add('need')); return toast('Em chọn một khuôn mặt cho câu ' + miss.map(k => k === 'fun' ? 1 : 2).join(' và ') + ' nhé'); }
      const them = $('#svn').value.trim(); let note = them;
      if (chuaVui().length) {
        const r = $('#svr'), i = $('#svi'), lyDo = r.value.trim(), cach = i.value.trim();
        loiO(r, duY(lyDo) ? '' : lyDo ? 'Em viết rõ hơn nhé, ít nhất 3 từ' : 'Em viết lý do nhé');
        loiO(i, !cach ? 'Em viết cách cải thiện nhé' : !duY(cach) ? 'Em viết rõ hơn nhé, ít nhất 3 từ' : cach.toLowerCase() === lyDo.toLowerCase() ? 'Em viết cách cải thiện, đừng chép lại lý do nhé' : '');
        const sai = [r, i].find(o => o.classList.contains('sai'));
        if (sai) { sai.focus(); return toast('Em nêu lý do và cách cải thiện rồi mới nộp được nhé'); }
        note = `Lý do: ${lyDo}\nCách cải thiện: ${cach}` + (them ? `\nGóp ý thêm: ${them}` : '');
      }
      const b = $('#svgo'); b.disabled = true; b.textContent = '⏳ Đang gửi…';
      const x = { token: me.token, fun: ans.fun, smooth: ans.smooth, note };
      try { await Store.survey(x.token, x.fun, x.smooth, x.note); } catch (e) { KV.setItem(SVP, JSON.stringify(x)); }   // mạng yếu: máy tự gửi lại sau
      KV.setItem(SVK, '1'); KV.setItem(SVB, '1'); toast('Cảm ơn em đã góp ý! 💜');
      if (sp) sp.draw(); else drawResult();
    };
  }
  async function flushSurvey() {
    const x = JSON.parse(KV.getItem(SVP) || 'null'); if (!x) return;
    try { await Store.survey(x.token, x.fun, x.smooth, x.note); KV.removeItem(SVP); } catch (e) {}
  }
  function drawResult() {
    stage.clear(); $('#hs').classList.remove('hasq'); box.style.display = 'none'; scene.show(false);
    const qp = $('#qp');
    if (!result && !(canKS() && $('.svy', qp))) { qp.innerHTML = `<div class="glass res"><div class="muted">Đang tính điểm…</div></div>`; return; }
    if (canKS()) return drawSurvey();
    if (drawn) return; drawn = true;
    const R = result, T = R.details.length, ok = R.details.filter(d => d.correct).length, none = R.details.filter(d => d.choice == null).length, wrong = T - ok - none;
    const dat = T > 0 && ok / T >= PASS - 1e-9, d10 = T ? Math.round(ok / T * 100) / 10 : 0, ek = evoStage(ok, T);
    qp.innerHTML = `<div class="glass res">
      <a class="btn pri lg resbk" href="#/" id="bk">🏠 Về trang chủ</a>
      ${st.mode === 'self' || st.nq ? `<div style="display:grid;place-items:center;padding:34px 0 26px">${evoHTML(me.pet, ek, 130)}</div><div class="muted" style="font-weight:700">Bạn đồng hành: ${esc(EVO[ek].n)}</div>` : glass('trophy', GR.gold, 90, 'circle')}
      <h2 style="font-size:24px;margin-top:6px">${petTag(me.pet, 40)}${esc(R.name)}${R.lop ? ` – lớp ${esc(R.lop)}` : ''}</h2><div class="muted">${esc(R.title)}</div>
      <div class="sc grad">${String(d10).replace('.', ',')}</div><div class="muted" style="margin-top:-6px">điểm (thang 10) • ${R.total} điểm Live • hạng <b style="color:var(--ink)">${R.rank}</b>/${R.of}</div>
      <div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div class="glass"><div><b class="c-ok">${ok}</b>đúng</div></div><div class="glass"><div><b class="c-bad">${wrong}</b>sai</div></div><div class="glass"><div><b class="c-none">${none}</b>chưa trả lời</div></div></div>
      <div id="cert">${dat ? `<div class="state ok">🎓 Em đúng ${ok}/${T} câu – đạt chứng nhận! Đang tạo giấy chứng nhận…</div>`
        : `<div class="state">💪 Em đúng ${ok}/${T} câu. Cần đúng từ ${Math.ceil(PASS * T)} câu (80%) để nhận giấy chứng nhận – cố lên lần sau nhé!</div>`}</div>
      <table class="tb" style="margin-top:14px">${R.details.map((d, i) => `<tr><td>${i + 1}</td><td>${esc(d.q)}</td><td class="${d.choice == null ? 'c-none' : d.correct ? 'c-ok' : 'c-bad'}" style="white-space:nowrap;font-weight:800">${d.choice == null ? '–' : LET[perm(d.qid, d.o).indexOf(d.choice)]} ${d.choice == null ? '' : d.correct ? '✓' : '✗ (' + LET[perm(d.qid, d.o).indexOf(d.a)] + ')'}</td><td style="text-align:right">${d.points}/${d.max}</td></tr>`).join('')}</table></div>`;
    $('#bk').onclick = () => { localStorage.setItem('classlive:back', JSON.stringify({ name: R.name, pet: me.pet, k: ek, at: Date.now() })); KV.removeItem('classlive:me'); };
    if (dat) showCert(R, ok, T);
  }
  async function showCert(R, ok, T) {
    const box2 = $('#cert');
    try {
      cert = cert || await makeCert(KV.getItem('classlive:zurl'), { name: R.name, lop: R.lop, sc: ok, tong: T, title: R.title });
      const fn = ('Chung nhan - ' + R.name + (R.lop ? ' - ' + R.lop : '')).replace(/[\\/:*?"<>|]+/g, ' ') + '.png';
      box2.innerHTML = `<div class="state ok">🎓 Chúc mừng! Em đạt giấy chứng nhận</div>
        <img src="${cert}" alt="Giấy chứng nhận" class="certimg">
        <div class="row" style="justify-content:center"><a class="btn pri" href="${cert}" download="${esc(fn)}">${ic('download', 18)} Tải ảnh</a><button class="btn sea" id="pr">🖨️ In</button></div>`;
      $('#pr').onclick = () => { const w = open(''); if (!w) return; w.document.write(`<title>${esc(fn)}</title><style>@page{size:A4 landscape;margin:0}body{margin:0}img{width:100%}</style><img src="${cert}" onload="print()">`); w.document.close(); };
    } catch (e) { box2.innerHTML = `<div class="state">🎓 Em đạt chứng nhận! (Chưa tạo được ảnh: ${esc(errMsg(e))})</div>`; }
  }

  const unlisten = Store.listen(me.sid, s => apply(s, Store.mode === 'cloud'));
  const t1 = setInterval(() => { refresh(); flushSurvey(); }, 4000), t2 = setInterval(() => { tickTimer(); if (Object.keys(pending()).length) flush(); }, 1000);
  const onRs = () => { if ($('#hs') && $('#hs').classList.contains('hasq')) fitPanel($('#qp'), $('#hs')); };
  addEventListener('resize', onRs);
  const onl = () => { refresh(); flush(); };
  addEventListener('online', onl);
  document.addEventListener('visibilitychange', onl);
  await refresh(); flush();
  return { destroy() { closeGame(); choTienHoa = null; if (pu) pu.close(); if (celeb) celeb.close(); if (sp) sp.destroy(); scene.destroy(); garden.destroy(); stage.destroy(); unlisten(); clearInterval(t1); clearInterval(t2); removeEventListener('online', onl); removeEventListener('resize', onRs); document.removeEventListener('visibilitychange', onl); } };
}
