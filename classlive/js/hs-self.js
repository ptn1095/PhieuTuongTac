// Màn hình học sinh – chế độ tự chơi: câu hỏi tự hiện, máy chủ chấm ngay, tự chuyển câu tiếp theo.
// Bạn đồng hành tiến hoá sau mỗi chặng 20% số câu trả lời đúng (hiện ở góc màn hình, có màn chúc mừng).
import { anhCauHoi } from './phongto.js';
import { Store, KV } from './store.js';
import { $, $$, esc, h, toast, errMsg, LET, fitPanel } from './ui.js';
import { pet } from './pets.js';
import { EVO, MAXEVO, evoStage, evoNext, evoHTML, evoStars, celebrateEvo } from './evo.js';
import { permFor } from './shuffle.js';
import { chuDe, anhChuDe } from './chude.js';

const PK = 'classlive:selfpend';

export function selfPlay(qp, root, me, setNet, scene, gameButtons, khaoSat) {
  let shuf = false, cur = null, skew = 0, phase = '', fb = null, nc = 0, total = 0, idx = 0, k0 = null, loading = false, sending = false, celeb = null, nextT = null, dead = false, status = '', retryT = null, CD = null;   // CD: chủ đề cô chọn (null = mặc định)
  const petId = me.pet, petName = (pet(petId) || {}).name || 'Bạn đồng hành';
  // bạn đồng hành đi lại trên bãi cỏ phía dưới + thẻ cấp tiến hoá
  function drawCorner() {
    const n = evoNext(nc, total), k = n.k;
    scene.setPet(sz => evoHTML(petId, k, sz), 'e' + k);
    scene.setCard(`<b>${CD ? CD.icon + ' ' + esc(CD.tram[k]) : esc(EVO[k].n)}</b>${evoStars(k)}<div class="eb"><i style="width:${Math.round(n.pct * 100)}%"></i></div>
      <small>${k >= MAXEVO ? (CD ? 'Em đã tới đích!' : 'Đã tiến hoá cao nhất!') : CD ? `Còn ${n.left} câu đúng tới <strong>${esc(CD.tram[k + 1])}</strong>` : `Còn ${n.left} câu đúng để tiến hoá`}</small>`);
    scene.show(true);
  }

  async function load() {
    if (loading || dead) return; loading = true; clearTimeout(retryT);
    try {
      const r = await Store.selfState(me.token); setNet(true);
      if (dead) return;
      cur = r; skew = r.now - Date.now(); nc = r.nc; total = r.total; idx = r.idx; status = r.status;
      if (k0 == null) k0 = evoStage(nc, total);
      const pd = JSON.parse(KV.getItem(PK) || 'null');
      if (pd && r.question && pd.qid === r.question.id) { loading = false; phase = 'q'; draw(); return send(pd); }   // gửi lại câu trả lời còn dở
      if (pd) KV.removeItem(PK);
      fb = null;
      phase = r.status === 'paused' ? 'paused' : r.question ? 'q' : r.status === 'live' && idx >= total ? 'done' : 'wait';
      draw();
      if (phase === 'wait') retryT = setTimeout(load, 1500);   // phòng vừa bắt đầu: hỏi lại ngay
    } catch (e) {
      setNet(false);
      if (/chưa vào phòng/i.test(errMsg(e))) return;
      retryT = setTimeout(load, 2500);
    } finally { loading = false; }
  }

  async function send(pd) {
    if (sending || dead) return; sending = true;
    try {
      const r = await Store.selfAnswer(me.token, pd.qid, pd.choice, pd.ms); setNet(true);
      KV.removeItem(PK);
      if (!r.ok) {
        if (!r.stale) toast(r.reason || 'Câu trả lời chưa được ghi nhận', 3500);
        sending = false; return load();
      }
      fb = { ...r, mine: pd.choice };
      const add = r.correct && !r.already ? 1 : 0, nk = evoStage(nc + add, total);
      nc += add; idx++;
      phase = 'fb'; draw(); drawCorner();
      if (nk > k0) { const from = k0; k0 = nk; setTimeout(() => celebrate(from, nk), 700); }
      else nextT = setTimeout(next, r.correct ? 1400 : 2800);
    } catch (e) {
      setNet(false); sending = false;
      retryT = setTimeout(() => send(pd), 2000);   // mạng chập chờn: giữ trong máy, gửi lại
      return;
    }
    sending = false;
  }
  function next() { clearTimeout(nextT); nextT = null; if (celeb || dead) return; load(); }

  function answer(choice) {
    if (phase !== 'q' || !cur || !cur.question || sending) return;
    const q = cur.question, ms = q.started_at ? Math.max(0, Date.now() + skew - q.started_at) : null;
    const pd = { qid: q.id, choice, ms };
    KV.setItem(PK, JSON.stringify(pd));
    phase = 'sending'; fb = { mine: choice }; draw();
    send(pd);
  }

  function draw() {
    if (dead) return;
    if (phase === 'done' && khaoSat && khaoSat.can()) {   // làm khảo sát xong mới hiện kết quả
      root.classList.remove('hasq', 'qonly', 'selfm'); scene.setCard(''); scene.show(false); khaoSat.ve(); return;
    }
    root.classList.add('hasq', 'qonly', 'selfm'); root.classList.toggle('tight', false); root.classList.toggle('tight2', false);
    drawCorner();
    if (phase === 'paused') { qp.innerHTML = `<div class="glass qpanel selfwait"><div style="font-size:54px">⏸</div><h2>Cô đang tạm dừng</h2><div class="muted">Em chờ một chút nhé, câu hỏi sẽ tiếp tục ngay khi cô bấm Tiếp tục.</div></div>`; return; }
    if (phase === 'wait') { qp.innerHTML = `<div class="glass qpanel selfwait"><div class="muted">Đang tải câu hỏi…</div></div>`; return; }
    if (phase === 'done') {
      const k = evoStage(nc, total);
      const dich = CD && k >= MAXEVO;
      qp.innerHTML = `<div class="glass qpanel selfwait pop">${CD ? `<div class="hsdich" style="background-image:url('${anhChuDe(CD.id, 'dich')}')">${evoHTML(petId, k, 84)}</div>` : evoHTML(petId, k, 150)}
        <h2>🎉 ${dich ? `Em đã tới ${esc(CD.tram[k])}!` : `Em đã làm xong ${total} câu!`}</h2>
        ${CD && !dich ? `<div class="hstram">${CD.icon} Em đang ở <b>${esc(CD.tram[k])}</b>. Đúng hết các câu là tới <b>${esc(CD.tram[MAXEVO])}</b>!</div>` : ''}
        <div style="font-size:18px">Đúng <b class="c-ok">${nc}</b>/${total} câu • ${esc(petName)}: <b>${esc(EVO[k].n)}</b></div>
        <div class="muted">Chờ cô kết thúc phiên để xem điểm${nc / Math.max(1, total) >= .8 - 1e-9 ? ' và nhận giấy chứng nhận 🎓' : ''}.</div>
        ${gameButtons ? `<div class="gmrow" style="justify-content:center">🎮 Chơi trong lúc chờ:${gameButtons()}</div>` : ''}
        <button class="btn sea" data-again>↻ Chơi lại từ đầu</button>
        <small class="muted">Kết quả lần này vẫn được lưu; lần chơi mới mang tên “${esc((me.base || me.name) + ' ' + ((me.lan || 1) + 1))}”.</small></div>`;
      fitPanel(qp, root);
      return;
    }
    const q = cur && cur.question; if (!q) return;
    const done = phase === 'fb', a = fb && fb.a, mine = fb ? fb.mine : null;
    const P = shuf ? permFor(me.pid + '|' + q.id, q.o) : q.o.map((_, i) => i), L = c => LET[P.indexOf(c)];   // ô thứ i hiện lựa chọn gốc P[i]
    let msg = '';
    if (phase === 'sending') msg = `<div class="state">⏳ Đang chấm…</div>`;
    else if (done) {
      const why = fb.why ? ' ' + esc(fb.why) : '';
      if (fb.timeout) msg = `<div class="state bad">⏰ Hết giờ!${a != null ? ` Đáp án đúng là <b>${L(a)}</b>.` : ''}${why}</div>`;
      else if (fb.correct) msg = `<div class="state ok">🎉 Chính xác! +${fb.points} điểm${why}</div>`;
      else msg = `<div class="state bad">Chưa đúng${a != null ? ` – đáp án đúng là <b>${L(a)}</b>` : ''}.${why}</div>`;
      msg += `<button class="btn pri" id="nq" style="align-self:center">${idx >= total ? 'Xem kết quả' : 'Câu tiếp theo'} ▶</button>`;
    }
    qp.innerHTML = `<div class="glass qpanel pop">
      <div class="qbar"><span class="pill">Câu ${Math.min(total, done ? idx : idx + 1)}/${total}</span><span class="pill">❓ ${q.points ?? ''} điểm</span><span class="sp"></span><span class="timer ${q.closes_at && phase === 'q' ? '' : 'hide'}" id="tm"></span></div>
      <div class="qprog"><i style="width:${Math.round(100 * idx / Math.max(1, total))}%"></i></div>
      <div class="qt">${esc(q.q)}</div>${q.img ? anhCauHoi(esc(q.img)) : ''}
      <div class="ansgrid">${P.map((i, di) => `<button class="ans L${LET[di]} ${mine === i ? 'sel' : ''} ${phase !== 'q' ? 'lock' : ''} ${done && a != null ? (i === a ? 'okA' : 'badA') : ''} ${done && a == null && mine === i ? (fb.correct ? 'okA' : 'badA') : ''}" data-i="${i}" ${phase !== 'q' ? 'disabled' : ''}>
        <b>${LET[di]}</b><span>${esc(q.o[i])}</span></button>`).join('')}</div>
      ${phase === 'q' ? `<div class="muted" style="text-align:center;font-weight:700">👆 Chạm vào đáp án em chọn</div>` : ''}
      ${msg}</div>`;
    $$('.ans', qp).forEach(b => b.onclick = () => { if (!b.disabled) answer(+b.dataset.i); });
    const nq = $('#nq', qp); if (nq) nq.onclick = next;
    fitPanel(qp, root);
    tick();
  }

  function tick() {
    const el = document.getElementById('tm'), q = cur && cur.question;
    if (!el || phase !== 'q' || !q || !q.closes_at) return;
    const rem = Math.max(0, Math.ceil((q.closes_at - (Date.now() + skew)) / 1000));
    el.textContent = '⏱ ' + rem + 's'; el.classList.toggle('low', rem <= 5);
    if (rem <= 0) { const pd = { qid: q.id, choice: null, ms: null }; KV.setItem(PK, JSON.stringify(pd)); phase = 'sending'; fb = { mine: null }; draw(); send(pd); }
  }
  const tt = setInterval(tick, 250);

  // màn chúc mừng tiến hoá
  function celebrate(from, to) {
    if (dead) return;
    celeb = celebrateEvo(petId, from, to, 5200, () => { celeb = null; next(); }, CD && { icon: CD.icon, ten: CD.tram[to] });
  }

  return {
    draw,
    // trạng thái chung của phòng thay đổi (bắt đầu / tạm dừng / tiếp tục)
    update(st) {
      if (dead) return;
      const cd = chuDe((st.slide || {}).chude), moi = cd.id ? cd : null;
      if (moi !== CD) { CD = moi; if (cur) { drawCorner(); if (phase === 'done') draw(); } }   // cô chọn / đổi chủ đề
      if (!!st.shuffle !== shuf) { shuf = !!st.shuffle; if (phase === 'q') draw(); }
      if (st.status !== status) {
        status = st.status;
        if (phase === 'done' && $('.svy', qp)) return;   // đang làm khảo sát: tạm dừng không xoá phiếu đang viết
        if (status === 'paused') { clearTimeout(nextT); phase = 'paused'; draw(); }
        else if (status === 'live' && (phase === 'paused' || phase === 'wait' || phase === '')) load();
      } else if (!cur && !loading) load();
    },
    destroy() { dead = true; clearInterval(tt); clearTimeout(nextT); clearTimeout(retryT); scene.setCard(''); if (celeb) celeb.close(); root.classList.remove('selfm', 'qonly'); }
  };
}
