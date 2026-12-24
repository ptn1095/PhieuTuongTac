// Màn hình giáo viên – chế độ học sinh tự chơi: khu vườn chờ, rồi đường đua thi đua tiến hoá cập nhật trực tiếp
import { Store } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $, esc, h, toast, confirmBox, errMsg, joinLink } from './ui.js';
import { Garden, shortName } from './pets.js';
import { chuDe, hopChuDe, moChuDe, tiengTram, tatTieng } from './chude.js';
import { EVO, MAXEVO, evoStage, evoHTML, need, evoSound } from './evo.js';

export async function selfLiveView(app, sid, D) {
  const S = D.session;
  let skew = 0, known = null;
  app.innerHTML = `<div class="live noside selfl" id="lv">
    <div class="glass lt">
      ${glass('trophy', GR.gold, 38)}<div style="min-width:0;flex:1"><b style="font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${esc(S.title)}</b>
      <span class="muted" style="font-size:13px" id="stt"></span></div>
      <div class="codebig" title="Mã phòng"><small>MÃ<br>PHÒNG</small>${esc(S.join_code.replace(/(\d{3})(\d{3})/, '$1 $2'))}</div>
      <span class="pill" id="ppl">${ic('users', 16)} 0</span>
      <button class="btn sm" id="dcd" title="Đổi chủ đề màn hình theo dõi">🎨<span>Đổi chủ đề</span></button>
      <button class="btn sm icon hide" id="tt"></button>
      <button class="btn sm icon" id="cp" title="Chép đường link vào lớp">${ic('copy', 18)}</button>
      <button class="btn sm icon" id="fs" title="Toàn màn hình">${ic('full', 18)}</button>
      <a class="btn sm icon" href="#/gv/phien" title="Về danh sách">${ic('x', 18)}</a>
    </div>
    <div class="stagebox" id="sb"><div class="race hide" id="rc">
      <div class="rhead"><b>🏁 Đường đua tiến hoá</b><span class="muted">mỗi chặng = 20% số câu trả lời đúng</span><span class="sp"></span><span id="rleg"></span></div>
      <div class="rbody" id="rb"></div><div class="rfeed" id="rf"></div></div></div>
    <div class="glass ctl">
      <span class="pill big" id="k1"></span><span class="pill big" id="k2"></span><span class="pill big" id="k3"></span>
      <span class="sp"></span>
      <button class="btn" id="ps">${ic('pause', 18)} Tạm dừng</button>
      <button class="btn danger" id="end">${ic('stop', 18)} Kết thúc phiên</button>
    </div>
  </div>`;
  const box = $('#sb');
  const lobby = h('<div class="lobby gl hide"><div class="glass lbov"></div><div class="lbbot"></div></div>');
  const pausedOv = h('<div class="pill hide" style="position:absolute;left:14px;bottom:14px;z-index:6;background:rgba(255,194,61,.35);border-color:rgba(255,194,61,.7);font-size:15px">⏸ Đang tạm dừng – học sinh chưa làm tiếp được</div>');
  box.append(lobby, pausedOv);
  const garden = new Garden(lobby);
  const ungw = Store.gardenWatch ? Store.gardenWatch(sid, m => { if (S.status === 'lobby' && m && m.p) garden.remote(m.p, m); }) : () => {};

  const push = async patch => { try { const st = await Store.update(sid, patch); Object.assign(S, { status: st.status }); if (st.now) skew = st.now - Date.now(); render(); } catch (e) { toast(errMsg(e)); } };
  const reload = async () => { try { const d = await Store.loadSession(sid); D.participants = d.participants; D.answers = d.answers; D.questions = d.questions; render(); } catch (e) {} };
  let rt = null;
  const unwatch = Store.watchSession(sid, () => { clearTimeout(rt); rt = setTimeout(reload, 300); });
  const poll = setInterval(reload, 5000);
  const online = p => p.last_seen && Date.now() + skew - p.last_seen < 20000;

  // ----- số liệu từng em -----
  function rows() {
    const total = D.questions.length, by = {};
    D.answers.forEach(a => { const b = by[a.participant_id] || (by[a.participant_id] = { nc: 0, na: 0 }); b.na++; if (a.correct) b.nc++; });
    return D.participants.map(p => {
      const b = by[p.id] || { nc: 0, na: 0 }, idx = Math.min(total, Math.max(p.self_idx ?? 0, b.na));
      return { p, nc: b.nc, na: b.na, idx, k: evoStage(b.nc, total), done: total > 0 && idx >= total };
    }).sort((a, b) => b.nc - a.nc || b.idx - a.idx || a.p.name.localeCompare(b.p.name, 'vi'));
  }

  // ----- đường đua -----
  const R = new Map();   // id → { el, k }
  // chủ đề đang dùng ('' = đường đua mặc định)
  let CD = null;
  // máy học sinh biết chủ đề qua phần "slide" của phiên (chế độ tự chơi không dùng slide), nên không cần đổi mã máy chủ
  const guiChuDe = () => { const chude = chuDe((S.settings || {}).theme).id; S.slide = { chude }; return { slide: S.slide }; };
  function datChuDe() {
    const id = chuDe((S.settings || {}).theme).id;
    if ((CD ? CD.T.id : '') !== id) {
      if (CD) CD.destroy();
      CD = id ? moChuDe($('#rc'), id) : null; mocCap.clear(); known = null;
      $('#rc').classList.toggle('cochude', !!CD);
    }
    const t = $('#tt'); t.classList.toggle('hide', !CD); t.textContent = tatTieng() ? '🔇' : '🔊'; t.title = tatTieng() ? 'Bật tiếng' : 'Tắt tiếng';
  }
  const mocCap = new Map();   // cấp lần vẽ trước của từng em, để báo khi qua trạm
  function drawTheme() {
    const total = D.questions.length, list = rows().map(r => ({ ...r, on: online(r.p) }));
    CD.draw(list, total);
    const ev = list.filter(r => mocCap.has(r.p.id) && r.k > mocCap.get(r.p.id));
    list.forEach(r => mocCap.set(r.p.id, r.k));
    if (ev.length) { tiengTram(CD.T.id); ev.slice(0, 4).forEach(r => feed(r)); }
    soLieu(list, total);
  }
  function drawRace() {
    if (CD) return drawTheme();
    const total = D.questions.length, list = rows(), rb = $('#rb');
    const H = rb.clientHeight || 400, rh = Math.max(40, Math.min(66, Math.floor(H / Math.max(1, list.length))));
    rb.style.setProperty('--rh', rh + 'px');
    $('#rleg').innerHTML = [1, 2, 3, 4, 5].map(k => `<span class="pill" title="${esc(EVO[k].d)}">${k * 20}% → cấp ${k}</span>`).join(' ');
    const seen = new Set(), ev = [];
    list.forEach((r, i) => {
      seen.add(r.p.id);
      let x = R.get(r.p.id);
      if (!x) {
        const el = h(`<div class="rrow"><span class="rk"></span><div class="rnm"><b></b><small></small></div>
          <div class="rtr"><i class="ra"></i><i class="rc"></i>${[1, 2, 3, 4].map(k => `<span class="tk" style="left:${k * 20}%"></span>`).join('')}<span class="fin">🏁</span><div class="rpet"></div></div>
          <div class="rsc"><b></b><small></small></div></div>`);
        rb.append(el); x = { el, k: -1 }; R.set(r.p.id, x);
      }
      const el = x.el, pc = v => total ? Math.min(100, 100 * v / total) : 0;
      el.style.transform = `translateY(${i * rh}px)`;
      el.classList.toggle('off', !online(r.p)); el.classList.toggle('done', r.done);
      const rk = el.querySelector('.rk'); rk.textContent = i + 1; rk.className = 'rk' + (i < 3 && r.nc > 0 ? ' r' + (i + 1) : '');
      el.querySelector('.rnm b').textContent = shortName(r.p.name);
      el.querySelector('.rnm b').title = r.p.name;
      el.querySelector('.rnm small').textContent = `${r.p.lop ? r.p.lop + ' • ' : ''}${EVO[r.k].n}`;
      el.querySelector('.ra').style.width = pc(r.idx) + '%';
      el.querySelector('.rc').style.width = pc(r.nc) + '%';
      const rp = el.querySelector('.rpet');
      rp.style.left = pc(r.nc) + '%';
      if (x.k !== r.k) {
        rp.innerHTML = evoHTML(r.p.pet, r.k, Math.round(rh * .86));
        if (known && x.k >= 0 && r.k > x.k) { ev.push(r); rp.classList.remove('flash'); void rp.offsetWidth; rp.classList.add('flash'); }
        x.k = r.k; x.rh = rh;
      } else if (x.rh !== rh) { rp.innerHTML = evoHTML(r.p.pet, r.k, Math.round(rh * .86)); x.rh = rh; }
      el.querySelector('.rsc b').textContent = r.nc;
      el.querySelector('.rsc small').textContent = r.done ? `đúng • xong ✓` : `đúng • câu ${r.idx}/${total}`;
    });
    for (const [id, x] of R) if (!seen.has(id)) { x.el.remove(); R.delete(id); }
    rb.style.height = '';
    rb.querySelector('.rempty')?.remove();
    if (!list.length) rb.append(h('<div class="rempty empty">Chưa có học sinh nào trong phòng</div>'));
    known = true;
    if (ev.length) { evoSound(); ev.slice(0, 4).forEach(r => feed(r)); }
    soLieu(list, total);
  }
  // số liệu chung
  function soLieu(list, total) {
    const done = list.filter(r => r.done).length, acc = list.length && total ? list.reduce((s, r) => s + r.nc, 0) / (list.length * total) : 0;
    $('#k1').innerHTML = `✅ Đã làm xong <b>${done}</b>/${list.length}`;
    $('#k2').innerHTML = `🎯 Tỉ lệ đúng <b>${Math.round(acc * 100)}%</b>`;
    $('#k3').innerHTML = `🎓 Đạt chứng nhận <b>${list.filter(r => r.nc >= need(4, total) && total).length}</b>`;
  }
  function feed(r) {
    const f = h(`<div class="glass rfi">${evoHTML(r.p.pet, r.k, 44)}<div><b>${esc(shortName(r.p.name))}</b> ${CD ? 'đã tới' : 'đã'}<br><b class="grad">${esc(CD ? CD.T.tram[r.k] : EVO[r.k].n.toLowerCase())}</b></div></div>`);
    const fl = $('#rf'); fl.prepend(f); while (fl.children.length > 4) fl.lastChild.remove();
    setTimeout(() => { f.classList.add('out'); setTimeout(() => f.remove(), 500); }, 6000);
  }

  function render() {
    const on = D.participants.filter(online).length;
    $('#ppl').innerHTML = `${ic('users', 16)} ${on}/${D.participants.length}`;
    $('#stt').textContent = { lobby: 'Học sinh tự chơi • đang chờ vào lớp', live: `Học sinh tự chơi • ${D.questions.length} câu hỏi`, paused: 'Tạm dừng' }[S.status] || '';
    $('#ps').innerHTML = S.status === 'paused' ? `${ic('play', 18)} Tiếp tục` : `${ic('pause', 18)} Tạm dừng`;
    $('#ps').disabled = S.status === 'lobby';
    pausedOv.classList.toggle('hide', S.status !== 'paused');
    lobby.classList.toggle('hide', S.status !== 'lobby');
    $('#rc').classList.toggle('hide', S.status === 'lobby');
    garden.active(S.status === 'lobby');
    if (S.status === 'lobby') {
      if (!lobby.dataset.on) {
        lobby.dataset.on = 1;
        let qr = '';
        if (window.qrcode) { const m = window.qrcode(0, 'M'); m.addData(joinLink(S.join_code)); m.make(); qr = m.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); }
        $('.lbov', lobby).innerHTML = `${qr ? `<div class="qrbox">${qr}<div>Quét để vào lớp</div></div>` : ''}
          <div><div class="muted" style="font-size:17px">Vào <b style="color:var(--ink)">${esc(joinLink(S.join_code).replace(/^https?:\/\//, '').split('#')[0])}</b> rồi nhập mã</div>
          <div class="big grad">${esc(S.join_code.replace(/(\d{3})(\d{3})/, '$1 $2'))}</div></div>
          <div class="lbcount">${ic('users', 26)} <b id="lbn">0</b> học sinh đã vào</div>
          <div class="cplink"><span>${esc(joinLink(S.join_code))}</span><button class="btn sm pri" id="cpl">${ic('copy', 16)} Chép link</button></div>`;
        $('#cpl', lobby).onclick = copyLink;
        $('.lbbot', lobby).innerHTML = `<button class="btn pri lg" id="bg">${ic('play', 22)} Bắt đầu – học sinh tự chơi</button>`;
        $('#bg', lobby).onclick = () => push({ status: 'live' });
      }
      $('#lbn', lobby).textContent = D.participants.length;
      garden.update(D.participants.map(p => ({ key: p.id, name: p.name, pet: p.pet })));
    } else { datChuDe(); drawRace(); }
  }

  $('#ps').onclick = () => push({ status: S.status === 'paused' ? 'live' : 'paused' });
  $('#end').onclick = async () => {
    const list = rows(), left = list.filter(r => !r.done).length;
    if (!(await confirmBox(`Kết thúc phiên?${left ? ` Còn ${left} em chưa làm xong – các câu chưa làm tính là chưa trả lời.` : ' Cả lớp đã làm xong.'} Học sinh sẽ thấy điểm và giấy chứng nhận (nếu đạt).`, 'Kết thúc', 'danger'))) return;
    try { await Store.endSession(sid); location.hash = '#/gv/baocao/' + sid; } catch (e) { toast(errMsg(e)); }
  };
  async function copyLink() {
    const t = joinLink(S.join_code);
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch (e2) {} a.remove(); }
    toast('Đã chép link vào lớp – dán cho học sinh là vào thẳng phòng');
  }
  $('#dcd').onclick = () => hopChuDe((S.settings || {}).theme, id => { S.settings = { ...S.settings, theme: id }; push({ settings: { theme: id }, ...guiChuDe() }); });
  $('#tt').onclick = () => { tatTieng(!tatTieng()); datChuDe(); };
  $('#cp').onclick = copyLink;
  $('#fs').onclick = () => { const d = document; if (!d.fullscreenElement) d.documentElement.requestFullscreen?.(); else d.exitFullscreen(); };
  const ro = new ResizeObserver(() => { if (S.status !== 'lobby') drawRace(); }); ro.observe($('#rb'));

  render();
  if (S.status !== 'ended' && ((S.slide || {}).chude || '') !== chuDe((S.settings || {}).theme).id) push(guiChuDe());
  return { destroy() { ro.disconnect(); if (CD) CD.destroy(); ungw(); garden.destroy(); unwatch(); clearInterval(poll); clearTimeout(rt); } };
}
