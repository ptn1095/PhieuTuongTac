// Màn hình học sinh – chế độ tự chơi: câu hỏi tự hiện, máy chủ chấm ngay, tự chuyển câu tiếp theo.
// Bạn đồng hành tiến hoá sau mỗi chặng 20% số câu trả lời đúng (hiện ở góc màn hình, có màn chúc mừng).
import { Store, KV } from './store.js';
import { $, $$, esc, h, toast, errMsg, LET } from './ui.js';
import { pet } from './pets.js';
import { EVO, MAXEVO, evoStage, evoNext, evoHTML, evoStars, evoSound } from './evo.js';

const PK = 'classlive:selfpend';

export function selfPlay(qp, root, me, setNet) {
  let cur = null, skew = 0, phase = '', fb = null, nc = 0, total = 0, idx = 0, k0 = null, loading = false, sending = false, celeb = null, nextT = null, dead = false, status = '', retryT = null;
  const petId = me.pet, petName = (pet(petId) || {}).name || 'Bạn đồng hành';
  const corner = h('<div class="evocorner hide"></div>'); root.append(corner);

  function drawCorner() {
    const n = evoNext(nc, total), k = n.k;
    corner.classList.remove('hide');
    corner.innerHTML = `${evoHTML(petId, k, 64)}<div class="ec"><b>Cấp ${k} • ${esc(EVO[k].n)}</b>${evoStars(k)}
      <div class="eb"><i style="width:${Math.round(n.pct * 100)}%"></i></div>
      <small>${k >= MAXEVO ? 'Đã tiến hoá tối đa!' : `Còn ${n.left} câu đúng để tiến hoá`}</small></div>`;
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
    root.classList.add('hasq', 'qonly', 'selfm');
    drawCorner();
    if (phase === 'paused') { qp.innerHTML = `<div class="glass qpanel selfwait"><div style="font-size:54px">⏸</div><h2>Cô đang tạm dừng</h2><div class="muted">Em chờ một chút nhé, câu hỏi sẽ tiếp tục ngay khi cô bấm Tiếp tục.</div></div>`; return; }
    if (phase === 'wait') { qp.innerHTML = `<div class="glass qpanel selfwait"><div class="muted">Đang tải câu hỏi…</div></div>`; return; }
    if (phase === 'done') {
      const k = evoStage(nc, total);
      qp.innerHTML = `<div class="glass qpanel selfwait pop">${evoHTML(petId, k, 150)}
        <h2>🎉 Em đã làm xong ${total} câu!</h2>
        <div style="font-size:18px">Đúng <b class="c-ok">${nc}</b>/${total} câu • ${esc(petName)} đạt <b>Cấp ${k} – ${esc(EVO[k].n)}</b></div>
        <div class="muted">Chờ cô kết thúc phiên để xem điểm${nc / Math.max(1, total) >= .8 - 1e-9 ? ' và nhận giấy chứng nhận 🎓' : ''}.</div></div>`;
      return;
    }
    const q = cur && cur.question; if (!q) return;
    const done = phase === 'fb', a = fb && fb.a, mine = fb ? fb.mine : null;
    let msg = '';
    if (phase === 'sending') msg = `<div class="state">⏳ Đang chấm…</div>`;
    else if (done) {
      const why = fb.why ? ' ' + esc(fb.why) : '';
      if (fb.timeout) msg = `<div class="state bad">⏰ Hết giờ!${a != null ? ` Đáp án đúng là <b>${LET[a]}</b>.` : ''}${why}</div>`;
      else if (fb.correct) msg = `<div class="state ok">🎉 Chính xác! +${fb.points} điểm${why}</div>`;
      else msg = `<div class="state bad">Chưa đúng${a != null ? ` – đáp án đúng là <b>${LET[a]}</b>` : ''}.${why}</div>`;
      msg += `<button class="btn pri" id="nq" style="align-self:center">${idx >= total ? 'Xem kết quả' : 'Câu tiếp theo'} ▶</button>`;
    }
    qp.innerHTML = `<div class="glass qpanel pop">
      <div class="qbar"><span class="pill">Câu ${Math.min(total, done ? idx : idx + 1)}/${total}</span><span class="pill">❓ ${q.points ?? ''} điểm</span><span class="sp"></span><span class="timer ${q.closes_at && phase === 'q' ? '' : 'hide'}" id="tm"></span></div>
      <div class="qprog"><i style="width:${Math.round(100 * idx / Math.max(1, total))}%"></i></div>
      <div class="qt">${esc(q.q)}</div>
      <div class="ansgrid">${q.o.map((t, i) => `<button class="ans L${LET[i]} ${mine === i ? 'sel' : ''} ${phase !== 'q' ? 'lock' : ''} ${done && a != null ? (i === a ? 'okA' : 'badA') : ''} ${done && a == null && mine === i ? (fb.correct ? 'okA' : 'badA') : ''}" data-i="${i}" ${phase !== 'q' ? 'disabled' : ''}>
        <b>${LET[i]}</b><span>${esc(t)}</span></button>`).join('')}</div>
      ${phase === 'q' ? `<div class="muted" style="text-align:center;font-weight:700">👆 Chạm vào đáp án em chọn</div>` : ''}
      ${msg}</div>`;
    $$('.ans', qp).forEach(b => b.onclick = () => { if (!b.disabled) answer(+b.dataset.i); });
    const nq = $('#nq', qp); if (nq) nq.onclick = next;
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
    evoSound();
    const conf = Array.from({ length: 36 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${(Math.random() * 1.2).toFixed(2)}s;--c:${['#FFD23F', '#FF7EB3', '#5CC8FF', '#45E0BC', '#B58BFF', '#FFA62B'][i % 6]};--r:${Math.round(Math.random() * 360)}deg"></i>`).join('');
    celeb = h(`<div class="evocel"><div class="rays"></div><div class="conf">${conf}</div>
      <div class="glass box">
        <div class="t grad">Chúc mừng em!</div>
        <div class="swap"><div class="old">${evoHTML(petId, from, 170)}</div><div class="new">${evoHTML(petId, to, 170)}</div></div>
        <div class="n"><b>${esc(petName)}</b> đã tiến hoá lên<br><b class="lv">Cấp ${to} – ${esc(EVO[to].n)}</b></div>
        ${evoStars(to)}
        <div class="muted">${esc(EVO[to].d)}</div>
        <button class="btn pri lg" id="cg">Tiếp tục ▶</button></div></div>`);
    document.body.append(celeb);
    const close = () => { if (!celeb) return; celeb.remove(); celeb = null; clearTimeout(ct); next(); };
    celeb.querySelector('#cg').onclick = close;
    const ct = setTimeout(close, 5200);
  }

  return {
    // trạng thái chung của phòng thay đổi (bắt đầu / tạm dừng / tiếp tục)
    update(st) {
      if (dead) return;
      if (st.status !== status) {
        status = st.status;
        if (status === 'paused') { clearTimeout(nextT); phase = 'paused'; draw(); }
        else if (status === 'live' && (phase === 'paused' || phase === 'wait' || phase === '')) load();
      } else if (!cur && !loading) load();
    },
    destroy() { dead = true; clearInterval(tt); clearTimeout(nextT); clearTimeout(retryT); corner.remove(); if (celeb) celeb.remove(); root.classList.remove('selfm', 'qonly'); }
  };
}
