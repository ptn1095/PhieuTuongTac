// ClassLive – điều hướng các màn hình
import { Store, MODE, KV, TRONGPHONG, HETPHIEN } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $, $$, esc, h, toast, modal, confirmBox, fmtDate, errMsg } from './ui.js';
import { zoomCatalog, readZoomQuizzes } from './zoom.js';
import { petPicker, petTag, pet, Garden, shortName } from './pets.js';
import { fixedOrder } from './shuffle.js';
import { pageCount } from './pdf.js';
import { pickSlideBox, pickNganHang } from './chonnguon.js';
import { anhTuNganHang } from './anh.js';
import { theChuDe, ganChuDe } from './chude.js';

const app = $('#app');
let view = null;
const LOGO = `<a class="logo" href="#/">${glass('live', GR.sun, 38)}<span>Class<b class="grad">Live</b></span></a>`;
const demoBanner = () => MODE === 'local' ? `<div class="banner">🧪 <b>Chế độ thử trên một máy</b>: dữ liệu lưu trong trình duyệt này. Mở thêm tab để đóng vai học sinh. Muốn học sinh vào bằng điện thoại thật, làm theo <a href="https://github.com/ptn1095/PhieuTuongTac/blob/main/classlive/HUONGDAN.md" target="_blank" rel="noopener">hướng dẫn kết nối Supabase</a> (một lần, miễn phí).</div>` : '';
// nền chìm: máy tính, trỏ chuột, sách, bút – trắng kính mờ, xếp hàng gần footer
const DECO = {
  pc: '<rect x="8" y="10" width="48" height="32" rx="4"/><path d="M26 42l-3 10h18l-3-10M18 52h28"/><path d="M14 16h36v20H14z" opacity=".5"/>',
  laptop: '<rect x="12" y="14" width="40" height="26" rx="3"/><path d="M4 46h56l-4 5H8z"/>',
  cursor: '<path d="M16 8l32 22-14 2 8 16-6 3-8-16-11 9z"/>',
  hand: '<path d="M26 34V12a4 4 0 0 1 8 0v16M34 26a4 4 0 0 1 8 0v4M42 30a4 4 0 0 1 8 0v8c0 10-6 16-15 16h-2c-6 0-10-3-13-8l-6-10a4 4 0 0 1 7-4l5 6"/>',
  mouse: '<rect x="18" y="10" width="28" height="44" rx="14"/><path d="M32 10v14M18 26h28"/>',
  book: '<path d="M32 16c-6-5-16-6-24-4v38c8-2 18-1 24 4 6-5 16-6 24-4V12c-8-2-18-1-24 4z"/><path d="M32 16v38"/>',
  books: '<rect x="8" y="14" width="12" height="40" rx="2"/><rect x="22" y="8" width="12" height="46" rx="2"/><path d="M38 18l10-3 10 37-10 3z"/><path d="M8 22h12M22 16h12M22 46h12"/>',
  pencil: '<path d="M12 52l3-12L44 11a5 5 0 0 1 7 0l2 2a5 5 0 0 1 0 7L24 49z"/><path d="M40 15l9 9M15 40l9 9"/>',
  pen: '<path d="M22 54l-4-4 26-30 8 8z"/><path d="M44 20l6-8 6 6-8 6"/><path d="M18 50l-6 8"/>',
  ruler: '<rect x="4" y="24" width="56" height="16" rx="3"/><path d="M12 24v7M20 24v5M28 24v7M36 24v5M44 24v7M52 24v5"/>'
};
const DECO_ROW = [['books', 74, 0, -6], ['cursor', 34, 1, 8], ['pc', 96, 2, 0], ['pencil', 44, 3, 16], ['book', 60, 4, 4], ['mouse', 38, 5, 12],
  ['laptop', 88, 6, -2], ['hand', 40, 7, 10], ['pen', 52, 8, 2], ['ruler', 70, 9, 18], ['cursor', 26, 10, 0], ['books', 56, 11, 6], ['pencil', 34, 12, 14]];
export const decoRow = () => `<div class="decorow" aria-hidden="true">${DECO_ROW.map(([n, sz, i, dy]) =>
  `<svg viewBox="0 0 64 64" style="width:${sz}px;height:${sz}px;margin-bottom:${dy}px;--r:${(i % 2 ? 1 : -1) * (4 + i % 3 * 3)}deg;--d:${-i * .7}s">${DECO[n]}</svg>`).join('')}</div>`;
export const footer = () => `${decoRow()}<footer class="foot">Học thật vui cùng cô Thuỳ Tin <span>💜</span></footer>`;
export const topbar = (right = '') => `<div class="top">${LOGO}<span class="sp"></span>${right}</div>`;

async function route() {
  if (view && view.destroy) try { view.destroy(); } catch (e) {}
  view = null; document.title = 'ClassLive – Trình chiếu bài giảng & trắc nghiệm Live';
  const p = (location.hash.replace(/^#\/?/, '') || '').split('/');
  try {
    if (p[0] === 'join' || p[0] === '') return home(p[1] || '');
    if (p[0] === 'hs') return view = await (await import('./v-hs.js')).studentView(app);
    if (p[0] === 'gv') {
      const user = await Store.getUser();
      if (!user) return login();
      if (p[1] === 'bai' && p[2]) return view = await (await import('./v-editor.js')).editorView(app, p[2]);
      if (p[1] === 'live' && p[2]) return view = await (await import('./v-live.js')).liveView(app, p[2]);
      if (p[1] === 'batdau' && p[2]) {   // link từ Kế hoạch dạy học: mở hộp Bắt đầu Live của bài
        history.replaceState(null, '', '#/gv/bai');
        await dashboard('bai');
        const l = await Store.getLecture(p[2]);
        if (l) startLive(l); else toast('Không thấy bài ClassLive này (có thể đã bị xoá).', 4500);
        return;
      }
      if (p[1] === 'baocao' && p[2]) return view = await (await import('./v-report.js')).reportView(app, p[2]);
      return await dashboard(p[1] || 'bai');
    }
    home('');
  } catch (e) { console.error(e); app.innerHTML = `${topbar()}<div class="wrap"><div class="glass empty">${esc(errMsg(e))}</div></div>`; }
}
addEventListener('hashchange', route);

/* ---------------- Trang chủ: học sinh nhập mã ---------------- */
/* Kiểm tra tên học sinh: chỉ chữ (có dấu / không dấu), dấu cách, gạch ngang, gạch dưới; không ghi lớp vào tên */
const boDau = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
export function nameProblem(name, lop) {
  const n = String(name || '').trim();
  if (!n) return '';
  const k = boDau(n), L = boDau(lop).replace(/\s+/g, '');
  const tu = k.split(/[\s_-]+/).filter(Boolean);
  if (tu.includes('lop') || (L && /\d/.test(L) && k.replace(/[\s_-]+/g, '').includes(L)) || tu.some(t => /^[a-z0-9]+$/.test(t) && /\d/.test(t) && /[a-z]/.test(t)))
    return 'Em đã chọn lớp ở ô Lớp rồi. Em xoá lớp ra khỏi tên, chỉ ghi họ và tên thôi nhé.';
  if (!/^[\p{L}\p{M}\s_-]+$/u.test(n)) {
    const bad = [...new Set(n.replace(/[\p{L}\p{M}\s_-]/gu, ''))].join(' ');
    return `Tên có kí tự không được dùng: ${bad}. Tên chỉ gồm chữ cái, dấu cách, gạch ngang (-), gạch dưới (_). Em đặt lại tên nhé.`;
  }
  return '';
}
export const nameCase = s => String(s || '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi').replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toLocaleUpperCase('vi'));
function home(code) {
  const me = JSON.parse(KV.getItem('classlive:me') || 'null');
  sessionStorage.removeItem(TRONGPHONG);   // đã ra ngoài: phiên kết thúc rồi thì không quay lại được
  if (code && me && me.code === code) { location.hash = '#/hs'; return; }   // quét lại mã QR: vào thẳng phòng
  // học sinh vừa học xong bấm "Về trang chủ": bạn đồng hành đi chơi trong vườn như phòng chờ
  let back = null; try { back = JSON.parse(localStorage.getItem('classlive:back') || 'null'); } catch (e) {}
  if (back && !pet(back.pet)) back = null;
  const deco = [['play', GR.sun, 'Trình chiếu'], ['users', GR.sea, 'Học sinh'], ['quiz', GR.grape, 'Câu hỏi'], ['chart', GR.lime, 'Thống kê'],
    ['clock', GR.sky, 'Hẹn giờ'], ['trophy', GR.gold, 'Xếp hạng'], ['zoom', GR.rose, 'Bài zoom'], ['folder', GR.fire, 'Bài giảng']];
  app.innerHTML = `${topbar(`<a class="btn sm" href="#/gv">${ic('book', 18)} Giáo viên</a>`)}
  <div class="wrap">
    <div class="hero">
      <div>
        <span class="pill"><span class="dot"></span> Lớp học trực tiếp</span>
        <h1 style="margin:16px 0 14px">Trình chiếu bài&nbsp;giảng<br><span class="grad">& trắc nghiệm Live</span></h1>
        <div class="icongrid">${deco.map(([n, c, t], i) => `<div class="gi">${glass(n, c, 62, ['blob', 'circle', 'tag'][i % 3])}<span>${t}</span></div>`).join('')}</div>
      </div>
      <form class="glass joinbox" id="jf" autocomplete="off">
        <div class="row" style="gap:14px;margin-bottom:8px">${glass('door', GR.sea, 54, 'circle')}<div><h2>Vào lớp học</h2><div class="muted">Nhập mã phòng cô giáo cho</div></div></div>
        <label class="lb" for="jc">Mã phòng</label>
        <input class="inp codeinp" id="jc" inputmode="numeric" maxlength="6" placeholder="••••••" value="${esc(code)}">
        <div class="row" style="gap:10px;align-items:flex-end">
          <div style="width:110px"><label class="lb" for="jl">Lớp</label><input class="inp" id="jl" maxlength="12" autocomplete="off" placeholder="5A1" value="${esc(localStorage.getItem('classlive:lop') || '')}" style="text-transform:uppercase"></div>
          <div style="flex:1;min-width:0"><label class="lb" for="jn">Họ và tên</label><input class="inp" id="jn" maxlength="60" autocomplete="off" placeholder="VD: Nguyễn Minh An"></div>
        </div>
        <div id="jerr" role="alert" style="display:none;margin-top:8px;padding:9px 12px;border-radius:12px;background:#FFE8EC;color:#C0264B;font-size:14px;font-weight:600;line-height:1.45"></div>
        <label class="lb">Chọn bạn đồng hành <span style="text-transform:none;letter-spacing:0;font-weight:600">(vào lớp rồi không đổi được)</span></label>
        <div class="pkbox" id="jp"></div>
        <button class="btn pri lg" style="width:100%;margin-top:18px" id="jb">${ic('play', 20)} Vào lớp</button>
        ${me ? `<div class="muted" style="margin-top:12px;font-size:14px;text-align:center">Đang ở phòng <b>${esc(me.code)}</b> với tên ${petTag(me.pet, 22)}<b>${esc(me.name)}</b> – <a href="#/hs">quay lại</a></div>` : ''}
      </form>
    </div>
    ${back ? `<div class="glass hgard" id="hg"><div class="hgt">🌿 <b>${esc(pet(back.pet).name)}</b> của ${esc(shortName(back.name))} đang đi chơi trong vườn<span class="muted"> • di chuột hoặc chạm để dắt bạn ấy, bấm để nhảy</span></div></div>` : ''}
  </div>${footer()}`;
  if (back) {
    const hg = $('#hg'), g = new Garden(hg);
    g.zoom = 1.7; g.measure();
    if (Date.now() - (back.at || 0) < 15000 && innerWidth < 900) setTimeout(() => hg.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);   // vừa bấm Về trang chủ: cuộn tới vườn
    g.update([{ key: 'me', name: back.name, pet: back.pet, me: true }]);
    g.control(hg, null);
    view = { destroy() { g.destroy(); } };
  }
  const jc = $('#jc'), jn = $('#jn'), jl = $('#jl'), jerr = $('#jerr');
  const pk = petPicker($('#jp'), localStorage.getItem('classlive:pet') || '');
  jc.oninput = () => { jc.value = jc.value.replace(/\D/g, '').slice(0, 6); };
  const showErr = m => { jerr.textContent = m; jerr.style.display = m ? '' : 'none'; jn.style.borderColor = m ? '#E5486B' : ''; };
  const baoPhong = m => { jerr.textContent = m; jerr.style.display = ''; jerr.scrollIntoView({ block: 'nearest' }); };
  if (sessionStorage.getItem(HETPHIEN)) { sessionStorage.removeItem(HETPHIEN); baoPhong('Phiên học này đã kết thúc nên em không vào lại được nữa. Khi học buổi mới, em nhập mã phòng mới của cô nhé.'); }
  const check = () => showErr(nameProblem(jn.value, jl.value));
  jn.oninput = check; jl.oninput = () => { jl.value = jl.value.replace(/[^0-9A-Za-z]/g, ''); if (jn.value) check(); };
  jn.onfocus = () => { if (!jl.value.trim()) { toast('Em chọn lớp trước rồi mới điền tên nhé'); jl.focus(); } };
  if (!code) jc.focus(); else if (!jl.value) jl.focus(); else jn.focus();
  $('#jf').onsubmit = async e => {
    e.preventDefault();
    const c = jc.value.trim(), n = nameCase(jn.value), l = jl.value.replace(/\s+/g, '').toUpperCase();
    if (c.length !== 6) { jc.focus(); return toast('Mã phòng gồm 6 chữ số'); }
    if (!l) { jl.focus(); return toast('Em nhập lớp trước nhé'); }
    const pb = nameProblem(jn.value, l);
    if (pb) { showErr(pb); jn.focus(); return toast(pb, 4500); }
    if (n.split(' ').length < 2) { jn.focus(); return toast('Em nhập đủ họ và tên nhé'); }
    if (!pk.value) { $('#jp').scrollIntoView({ block: 'center', behavior: 'smooth' }); return toast('Em chọn một bạn trái cây, con vật hoặc hoa nhé'); }
    localStorage.setItem('classlive:lop', l); localStorage.setItem('classlive:pet', pk.value);
    $('#jb').disabled = true;
    try {
      const old = me && me.code === c ? me.token : null;
      const r = await Store.join(c, n, l, old && me.name.toLowerCase() === n.toLowerCase() ? old : null, pk.value);
      KV.setItem('classlive:me', JSON.stringify({ token: r.token, sid: r.session_id, pid: r.participant_id, code: r.code, name: r.name, lop: r.lop || l, pet: r.pet || pk.value }));
      location.hash = '#/hs';
    } catch (er) {
      if (/không tìm thấy phòng/i.test(errMsg(er))) baoPhong('Không vào được phòng này: mã phòng chưa đúng hoặc phiên học đã kết thúc. Em xem lại mã hoặc hỏi cô mã phòng mới nhé.');
      else toast(errMsg(er), 4000);
      $('#jb').disabled = false; }
  };
}

/* ---------------- Đăng nhập giáo viên ---------------- */
function login() {
  app.innerHTML = `${topbar(`<a class="btn sm ghost" href="../cothuytools/">🧰 CoThuyTools</a><a class="btn sm ghost" href="#/">Trang học sinh</a>`)}
  <div class="wrap" style="max-width:480px;padding-top:8vh">
    ${demoBanner()}
    <form class="glass" style="padding:28px" id="lf">
      <div class="row" style="gap:14px;margin-bottom:6px">${glass('book', GR.grape, 56)}<div><h2 style="font-size:24px">Giáo viên</h2><div class="muted">Đăng nhập để quản lý bài giảng</div></div></div>
      ${MODE === 'local' ? `<p class="muted">Ở chế độ thử không cần tài khoản.</p><button class="btn pri lg" style="width:100%">Vào chế độ thử</button>` : `
      <label class="lb">Email</label><input class="inp" id="em" type="email" required autocomplete="email">
      <label class="lb">Mật khẩu</label><input class="inp" id="pw" type="password" required minlength="6" autocomplete="current-password">
      <button class="btn pri lg" style="width:100%;margin-top:18px" id="li">Đăng nhập</button>
      <button class="btn ghost" type="button" style="width:100%;margin-top:8px" id="su">Chưa có tài khoản? Đăng ký</button>`}
    </form>
  </div>`;
  const go = async signup => {
    try {
      if (MODE === 'local') await Store.signIn();
      else if (signup) await Store.signUp($('#em').value.trim(), $('#pw').value);
      else await Store.signIn($('#em').value.trim(), $('#pw').value);
      route();
    } catch (e) { toast(errMsg(e).replace('Invalid login credentials', 'Sai email hoặc mật khẩu'), 4500); }
  };
  $('#lf').onsubmit = e => { e.preventDefault(); go(false); };
  const su = $('#su'); if (su) su.onclick = () => { if ($('#lf').reportValidity()) go(true); };
}

// Thùng rác chung của CoThuyTools: nút Chọn để xoá + nút mở thùng rác (giữ 90 ngày)
const cauRac = () => MODE === 'cloud' && window.ThungRac ? ThungRac.cau() : '';
const nutChon = (nut, hop, the, ma, nhan, xoa) => window.ThungRac && ThungRac.chon({ nut, hop: () => $(hop), the, ma, nhan, xoa, mau: '#FF4D7E', nhom: 'classlive', lopNut: 'btn sm', lopPhu: 'btn sm', lopXoa: 'btn sm danger', lopThanh: 'glass', bao: t => toast(t, 4500), hoi: t => confirmBox(t, 'Xoá', 'danger') });

/* ---------------- Bảng điều khiển giáo viên ---------------- */
async function dashboard(tab) {
  app.innerHTML = `${topbar(`<a class="btn sm ghost" href="../cothuytools/">🧰 CoThuyTools</a><button class="btn sm ghost" id="out">${ic('door', 18)} Đăng xuất</button>`)}
  <div class="wrap">${demoBanner()}
    <div class="row" style="margin-bottom:18px">
      <div><h1 style="font-size:30px">Bài giảng của tôi</h1><div class="muted">Tải PDF, chọn bài slide zoom, chèn câu hỏi rồi bấm Bắt đầu Live</div></div>
      <span class="sp"></span>
      <div class="tabs"><button data-t="bai" class="${tab === 'bai' ? 'on' : ''}">Bài giảng</button><button data-t="phien" class="${tab === 'phien' ? 'on' : ''}">Lịch sử phiên</button></div>
    </div>
    <div id="body"><div class="empty">Đang tải…</div></div>
  </div>${footer()}`;
  $('#out').onclick = async () => { await Store.signOut(); location.hash = '#/'; };
  $$('.tabs button').forEach(b => b.onclick = () => location.hash = '#/gv/' + b.dataset.t);
  const body = $('#body');
  if (tab === 'phien') {
    const ss = await Store.listSessions();
    const lb = { lobby: ['Chờ vào lớp', 'warn'], live: ['Đang dạy', ''], paused: ['Tạm dừng', 'warn'], ended: ['Đã kết thúc', 'off'] };
    // lớp của phiên: theo lớp học sinh đã nhập (lớp đông nhất đứng trước)
    const lops = s => Object.entries(s.lops || {}).sort((a, b) => b[1] - a[1]);
    body.innerHTML = `<div class="row trbar" id="trbar"></div>` + (ss.length ? `<div class="list" id="slist">${ss.map(s => { const L = lops(s), n = L.reduce((a, x) => a + x[1], 0); return `<div class="glass it sit" data-s="${s.id}">${glass(s.status === 'ended' ? 'chart' : 'live', s.status === 'ended' ? GR.lime : GR.sun, 46)}
      <div style="flex:1;min-width:0"><b>${esc(s.title)}</b>
        <div class="muted" style="font-size:13.5px">${fmtDate(s.created_at)} • mã ${esc(s.join_code)}${n ? ` • ${n} học sinh` : ''}</div>
        <div class="sitl">${L.length ? L.map(([l, c]) => `<span class="lopchip">Lớp ${esc(l)}${L.length > 1 ? ` <small>${c}</small>` : ''}</span>`).join('') : '<span class="dim" style="font-size:13px">Chưa có học sinh</span>'}
          <div class="note${s.note ? '' : ' empty'}" data-note="${s.id}" title="Bấm để ghi chú">📝 <span>${s.note ? esc(s.note) : 'Thêm ghi chú'}</span></div></div></div>
      <span class="pill"><span class="dot ${lb[s.status][1]}"></span>${lb[s.status][0]}</span>
      ${s.status !== 'ended' ? `<a class="btn sm pri" href="#/gv/live/${s.id}">${ic('play', 16)} Điều khiển</a>` : ''}
      <a class="btn sm" href="#/gv/baocao/${s.id}">${ic('chart', 16)} Báo cáo</a><button class="btn sm icon sitdel" data-xp="${s.id}" title="Xoá phiên (vào Thùng rác)" aria-label="Xoá phiên">${window.ThungRac ? ThungRac.icon(26) : ic('trash', 18)}</button></div>`; }).join('')}</div>`
      : `<div class="glass empty">Chưa có phiên học nào. Mở một bài giảng và bấm <b>Bắt đầu Live</b>.</div>`);
    const xoaPhien = async ids => {
      await Store.trashSessions(ss.filter(s => ids.includes(s.id)).map(s => { const L = lops(s), n = L.reduce((a, x) => a + x[1], 0); return { ...s, phu: [fmtDate(s.created_at), ...L.map(x => 'Lớp ' + x[0]), n ? n + ' học sinh' : ''].filter(Boolean).join(' · ') }; }));
      toast('Đã chuyển vào Thùng rác. ' + cauRac(), 4500); dashboard('phien');
    };
    $$('[data-xp]').forEach(b => b.onclick = async () => {
      const s = ss.find(x => x.id === b.dataset.xp);
      if (!await confirmBox(`Chuyển phiên “${s.title}” (${fmtDate(s.created_at)}) vào Thùng rác?${s.status !== 'ended' ? ' Phiên đang mở sẽ kết thúc luôn.' : ''} ${cauRac()}`, 'Xoá phiên', 'danger')) return;
      b.disabled = true; try { await xoaPhien([s.id]); } catch (e) { b.disabled = false; toast('Chưa xoá được: ' + errMsg(e), 4500); }
    });
    nutChon($('#trbar'), '#slist', '.sit', t => t.dataset.s, 'phiên', xoaPhien);
    // ghi chú: thu nhỏ một dòng; bấm vào thì mở ô sửa, bấm ra ngoài là lưu
    $$('[data-note]').forEach(el => el.onclick = () => {
      if (el.classList.contains('open')) return;
      const s = ss.find(x => x.id === el.dataset.note);
      el.classList.add('open'); el.classList.remove('empty');
      el.innerHTML = `<textarea class="inp" rows="3" maxlength="500" placeholder="Ghi chú cho phiên này…">${esc(s.note || '')}</textarea>`;
      const ta = el.querySelector('textarea'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
      ta.onkeydown = e => { if (e.key === 'Escape') { ta.value = s.note || ''; ta.blur(); } };
      ta.onblur = async () => {
        const v = ta.value.trim();
        if (v !== (s.note || '')) {
          try { await Store.update(s.id, { settings: { note: v } }); s.note = v; toast('Đã lưu ghi chú'); } catch (e) { toast('Chưa lưu được ghi chú: ' + errMsg(e), 4000); }
        }
        el.classList.remove('open'); el.classList.toggle('empty', !s.note);
        el.innerHTML = `📝 <span>${s.note ? esc(s.note) : 'Thêm ghi chú'}</span>`;
      };
    });
    return;
  }
  const [ls, ss] = await Promise.all([Store.listLectures(), Store.listSessions().catch(() => [])]);
  const kinds = l => { const c = { pdf: 0, zoom: 0, quiz: 0, text: 0 }; (l.items || []).forEach(i => c[i.type]++); return c; };
  // bài mở nhiều lần (cùng tên, cùng bài zoom / tệp PDF) chỉ hiện một lần, kèm các lần đã trình chiếu
  const groups = [], gmap = {};
  for (const l of ls) {
    const src = (l.items || []).find(i => i.type === 'zoom' || i.type === 'pdf'), t = (l.title || '').trim().toLowerCase();
    const key = t === 'bài giảng mới' ? 'id:' + l.id : t + '|' + (src ? src.url || src.src || src.file || '' : '');
    if (!gmap[key]) groups.push(gmap[key] = { l, ids: [] });
    gmap[key].ids.push(l.id);   // danh sách đã xếp bài sửa gần nhất trước
  }
  groups.forEach(g => { g.times = ss.filter(s => g.ids.includes(s.lecture_id)).map(s => s.created_at).sort((a, b) => b - a); });
  const when = g => {
    if (!g.times.length) return `<div class="lectm dim">Chưa trình chiếu${g.ids.length > 1 ? ` • ${g.ids.length} bản giống nhau` : ''}</div>`;
    const sh = g.times.slice(0, 3).map(t => fmtDate(t)).join(' • ');
    return `<div class="lectm" title="${esc(g.times.map(t => fmtDate(t)).join('\n'))}">🕒 Đã trình chiếu <b>${g.times.length}</b> lần: ${esc(sh)}${g.times.length > 3 ? ` <span class="dim">+${g.times.length - 3}</span>` : ''}</div>`;
  };
  body.innerHTML = `<h2 class="sech">✨ Tạo mới</h2>
  <div class="grid newgrid">
    <div class="glass newcard" id="nw">${glass('plus', GR.sun, 64)}<div><h3>Bài giảng mới</h3><div class="muted" style="font-size:14px">Tải lên bài giảng PDF hoặc trang trống</div></div></div>
    <div class="glass newcard" id="nz">${glass('zoom', GR.grape, 64, 'circle')}<div><h3>Từ bài slide zoom</h3><div class="muted" style="font-size:14px">Chọn bài có sẵn – tự nhập câu đố thành câu hỏi Live</div></div></div>
    <div class="glass newcard" id="nb">${glass('quiz', GR.lime, 64)}<div><h3>Từ bộ câu hỏi soạn sẵn</h3><div class="muted" style="font-size:14px">Đề cương, ôn tập – đáp án đã đặt sẵn</div></div></div>
    <div class="glass newcard" id="nq">${glass('text', GR.rose, 64)}<div><h3>Tạo bộ câu hỏi</h3><div class="muted" style="font-size:14px">Tải lên tệp Excel / Word theo mẫu – thành câu hỏi trắc nghiệm</div></div></div>
    <div class="glass newcard" id="nsb">${glass('folder', GR.sea, 64)}<div><h3>Từ SlideBox</h3><div class="muted" style="font-size:14px">Chọn môn – lớp – bài: mỗi mục một trang, kèm câu hỏi của bài</div></div></div>
    <div class="glass newcard" id="nnh">${glass('quiz', GR.sun, 64)}<div><h3>Từ Ngân hàng câu hỏi</h3><div class="muted" style="font-size:14px">Chọn môn – lớp – bài rồi tích những câu muốn hỏi</div></div></div>
  </div>
  <h2 class="sech">📚 Bài giảng đã tạo & trình chiếu <span class="muted" style="font-size:15px;font-weight:600">${groups.length} bài</span></h2>
  <div class="row trbar" id="trbar"></div>
  <div class="glass tmbar" id="tmbar"></div>
  <div id="tmrong" class="glass empty hidden">Thư mục này chưa có bài nào. Cô kéo thẻ bài giảng thả vào tên thư mục (hoặc bấm 📁 trên thẻ) để xếp vào.</div>
  ${groups.length ? `<div class="grid" id="lecgrid">${groups.map((g, gi) => { const l = g.l, k = kinds(l); return `<div class="glass lec" draggable="true" data-g="${gi}">
      <div class="th">${glass(k.zoom ? 'zoom' : k.pdf ? 'folder' : 'text', k.zoom ? GR.grape : GR.sea, 80)}<span class="lectmten hidden" data-tmten="${gi}"></span><button class="btn sm ghost icon lecfold" data-tmnut="${gi}" title="Xếp vào thư mục">📁</button><button class="btn sm ghost icon lecdel" data-del="${g.ids.join(',')}" title="Xoá">${ic('trash', 18)}</button></div>
      <h3>${esc(l.title)}</h3>
      <div class="muted" style="font-size:13px">${(l.items || []).length} slide${k.quiz ? ` • ${k.quiz} câu hỏi` : ''}${k.zoom ? ` • ${k.zoom} bài zoom` : ''}</div>
      ${when(g)}
      <div class="row"><a class="btn sm" href="#/gv/bai/${l.id}">${ic('edit', 16)} Sửa</a><button class="btn sm pri" data-live="${l.id}">${ic('play', 16)} Bắt đầu Live</button></div></div>`; }).join('')}</div>`
    : '<div class="glass empty">Chưa có bài giảng nào – chọn một cách tạo mới ở trên nhé.</div>'}`;
  $('#nw').onclick = async () => { const l = await Store.saveLecture({ title: 'Bài giảng mới', items: [] }); location.hash = '#/gv/bai/' + l.id; };
  $('#nz').onclick = () => pickZoom(async z => {
    toast('Đang đọc câu đố trong bài…');
    const items = [{ id: rid(), type: 'zoom', url: z.url, title: z.title }];
    try { (await readZoomQuizzes(z.url)).forEach(q => items.push(zoomQuizItem(q))); } catch (e) {}
    const l = await Store.saveLecture({ title: z.title, items });
    location.hash = '#/gv/bai/' + l.id;
  });
  $('#nb').onclick = () => pickBo(async b => {
    try {
      const d = await (await fetch('bocauhoi/' + b.file, { cache: 'no-cache' })).json();
      const l = await Store.saveLecture({ title: d.title, items: d.items.map(i => ({ ...i, id: rid(), ...(i.img ? { img: new URL(i.img, location.href.split('#')[0]).href } : {}) })) });
      location.hash = '#/gv/bai/' + l.id;
    } catch (e) { toast('Không tải được bộ câu hỏi: ' + errMsg(e), 4500); }
  });
  $('#nsb').onclick = () => pickSlideBox(async (title, items) => {
    const l = await Store.saveLecture({ title, items }); toast(`Đã tạo bài từ SlideBox (${items.filter(i => i.type === 'quiz').length} câu hỏi)`); location.hash = '#/gv/bai/' + l.id;
  });
  $('#nnh').onclick = () => pickNganHang(async (items, goiY) => {
    const l = await Store.saveLecture({ title: goiY, items: [{ id: rid(), type: 'text', title: goiY, body: `${items.length} câu hỏi – từ Ngân hàng câu hỏi` }, ...items] });
    toast(`Đã tạo bài với ${items.length} câu hỏi`); location.hash = '#/gv/bai/' + l.id;
  });
  $('#nq').onclick = async () => (await import('./nhapcauhoi.js')).nhapCauHoi(async (title, items) => {
    const l = await Store.saveLecture({ title, items }); toast(`Đã tạo bài với ${items.length} câu hỏi`); location.hash = '#/gv/bai/' + l.id;
  });
  // câu cô chọn ở Ngân hàng câu hỏi (../nganhang/) gửi sang: tạo thành bài giảng mới
  try {
    const gui = JSON.parse(localStorage.getItem('nganhang_classlive') || 'null');
    if (gui && Array.isArray(gui.items) && gui.items.length) {
      localStorage.removeItem('nganhang_classlive');
      const its = [];
      for (const i of gui.items) {
        if (i.type === 'pdfAll') {
          // mỗi trang PDF một slide; câu hỏi của trang nào chèn ngay sau trang đó (thừa thì để cuối)
          const n = await pageCount(i.src), sau = i.sau || {};
          for (let p = 1; p <= n; p++) { its.push({ id: rid(), type: 'pdf', src: i.src, page: p, name: i.name || '' }); (sau[p] || []).forEach(q => its.push({ ...q, id: rid() })); }
          Object.keys(sau).filter(p => +p > n).sort((a, b) => a - b).forEach(p => sau[p].forEach(q => its.push({ ...q, id: rid() })));
        }
        else its.push({ ...i, id: rid() });
      }
      const loiAnh = its.some(i => typeof i.img === 'string' && i.img.startsWith('nganhang-anh:')) ? (toast('⏳ Đang cất ảnh câu hỏi…', 2500), await anhTuNganHang(its)) : 0;
      if (loiAnh) toast(`${loiAnh} câu chưa mang được ảnh sang`, 4000);
      if (gui.sb && its[0]) its[0].sb = gui.sb;   // nhớ bài SlideBox gốc (Kế hoạch dạy học dùng để tự gắn đúng bài)
      const l = await Store.saveLecture({ title: gui.title || 'Từ ngân hàng câu hỏi', items: its });
      toast(`Đã tạo bài từ ${gui.nguon || 'Ngân hàng câu hỏi'} (${gui.items.filter(i => i.type === 'quiz').length} câu)`);
      location.hash = '#/gv/bai/' + l.id; return;
    }
  } catch (e) { toast('Chưa tạo được bài gửi sang (Ngân hàng câu hỏi / SlideBox): ' + errMsg(e), 4500); }
  const xoaBai = async cs => {
    await Store.trashLectures(cs.map(c => { const ids = c.split(','), l = ls.find(x => x.id === ids[0]); return { ids, title: l.title, phu: (l.items || []).length + ' slide' }; }));
    toast('Đã chuyển vào Thùng rác. ' + cauRac(), 4500); dashboard('bai');
  };
  $$('[data-del]').forEach(b => b.onclick = async () => {
    const ids = b.dataset.del.split(',');
    if (await confirmBox(`Chuyển bài giảng này${ids.length > 1 ? ` (gồm ${ids.length} bản đã mở)` : ''} vào Thùng rác? ${cauRac()}`, 'Xoá', 'danger')) { try { await xoaBai([b.dataset.del]); } catch (e) { toast('Chưa xoá được: ' + errMsg(e), 4500); } }
  });
  nutChon($('#trbar'), '#lecgrid', '.lec', t => t.querySelector('[data-del]').dataset.del, 'bài giảng', xoaBai);
  $$('[data-live]').forEach(b => b.onclick = async () => startLive(await Store.getLecture(b.dataset.live)));
  thuMucBai(groups);
}

// THƯ MỤC cô tự tạo cho bài giảng: kéo thả thẻ bài vào thư mục (lưu cùng tài khoản, máy nào cũng thấy)
async function thuMucBai(groups) {
  const bar = $('#tmbar'); if (!bar) return;
  let CH = { thuMuc: [], sua: 0 };
  try { CH = Object.assign(CH, (await Store.getCauHinh('classlive')) || {}); } catch (e) { }
  let chon = localStorage.getItem('classlive:thumuc') || '';
  if (chon && !CH.thuMuc.some(f => f.id === chon)) chon = '';
  const luu = () => { CH.sua = Date.now(); localStorage.setItem('classlive:thumuc', chon); Store.setCauHinh('classlive', CH).catch(e => console.warn(e)); };
  const cua = g => CH.thuMuc.find(f => g.ids.some(i => f.bai.includes(i)));
  const tao = () => { const t = (prompt('Tên thư mục mới (ví dụ: Lớp 3 – Học kì 1, Ôn tập, Scratch…):') || '').trim(); if (!t) return null; const f = { id: 'tm' + Date.now().toString(36), ten: t.slice(0, 60), bai: [] }; CH.thuMuc.push(f); return f; };
  const xep = (g, fid) => { CH.thuMuc.forEach(f => { f.bai = f.bai.filter(i => !g.ids.includes(i)); }); const f = CH.thuMuc.find(x => x.id === fid); if (f) f.bai.push(...g.ids); luu(); ve(); toast(f ? `Đã xếp vào thư mục “${f.ten}”` : 'Đã bỏ ra khỏi thư mục'); };
  function ve() {
    const n = f => groups.filter(g => g.ids.some(i => f.bai.includes(i))).length, cur = CH.thuMuc.find(f => f.id === chon);
    bar.innerHTML = `<button class="tmc${chon ? '' : ' on'}" data-tm="">📚 Tất cả <i>${groups.length}</i></button>${CH.thuMuc.map(f => `<button class="tmc${chon === f.id ? ' on' : ''}" data-tm="${f.id}">📁 ${esc(f.ten)} <i>${n(f)}</i></button>`).join('')}<button class="tmc moi" data-moi="1">＋ Thư mục mới</button>${cur ? `<span class="tmsua"><button data-dt="1">✏️ Đổi tên</button><button data-xt="1">✖ Xoá thư mục</button></span>` : ''}<span class="muted tmgoi">Kéo thẻ bài giảng thả vào thư mục để xếp theo chủ đề.</span>`;
    let hien = 0;
    groups.forEach((g, gi) => {
      const el = document.querySelector(`.lec[data-g="${gi}"]`); if (!el) return;
      const f = cua(g), ok = !chon || (f && f.id === chon); el.classList.toggle('hidden', !ok); if (ok) hien++;
      const t = el.querySelector('[data-tmten]'); t.textContent = f ? '📁 ' + f.ten : ''; t.classList.toggle('hidden', !f);
    });
    $('#tmrong').classList.toggle('hidden', !(chon && !hien));
  }
  bar.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.moi) { const f = tao(); if (f) { chon = f.id; luu(); ve(); } return; }
    if (b.dataset.dt) { const f = CH.thuMuc.find(x => x.id === chon); const t = f && (prompt('Tên mới cho thư mục:', f.ten) || '').trim(); if (t) { f.ten = t.slice(0, 60); luu(); ve(); } return; }
    if (b.dataset.xt) { const f = CH.thuMuc.find(x => x.id === chon); if (f && confirm(`Xoá thư mục “${f.ten}”?\nBài giảng bên trong KHÔNG bị xoá, chỉ trở về mục Tất cả.`)) { Store.trashFolder({ ...f, bai: [...f.bai] }).catch(er => console.warn(er)); CH.thuMuc = CH.thuMuc.filter(x => x !== f); chon = ''; luu(); ve(); } return; }
    if (b.dataset.tm != null) { chon = b.dataset.tm; localStorage.setItem('classlive:thumuc', chon); ve(); }
  };
  let keo = null;
  $$('.lec[data-g]').forEach(el => {
    el.addEventListener('dragstart', e => { keo = groups[+el.dataset.g]; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', el.dataset.g); el.classList.add('keo'); document.body.classList.add('dangkeo'); });
    el.addEventListener('dragend', () => { el.classList.remove('keo'); document.body.classList.remove('dangkeo'); setTimeout(() => { keo = null; }, 50); });
  });
  bar.addEventListener('dragover', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); bar.querySelectorAll('.tha').forEach(x => x !== b && x.classList.remove('tha')); b.classList.add('tha'); });
  bar.addEventListener('dragleave', e => { const b = e.target.closest('[data-tm]'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('tha'); });
  bar.addEventListener('drop', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); b.classList.remove('tha'); const g = keo; keo = null; xep(g, b.dataset.tm); });
  // nút 📁 trên thẻ (dùng được cả trên máy tính bảng / điện thoại)
  const dongMenu = () => document.querySelectorAll('.tmmenu').forEach(x => x.parentNode.removeChild(x));
  $$('[data-tmnut]').forEach(b => b.onclick = e => {
    e.stopPropagation(); const g = groups[+b.dataset.tmnut], f = cua(g);
    dongMenu();
    const m = document.createElement('div'); m.className = 'tmmenu glass';
    m.innerHTML = `<b>Xếp vào thư mục</b>${CH.thuMuc.map(x => `<button data-v="${x.id}"${f === x ? ' class="on"' : ''}>📁 ${esc(x.ten)}</button>`).join('')}${f ? '<button data-v="">↩ Bỏ khỏi thư mục</button>' : ''}<button data-v="+">＋ Thư mục mới…</button>`;
    const r = b.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(innerWidth - 250, r.left + scrollX - 200)) + 'px'; m.style.top = (r.bottom + scrollY + 6) + 'px';
    document.body.appendChild(m);
    m.onclick = ev => { const x = ev.target.closest('button'); if (!x) return; dongMenu(); if (x.dataset.v === '+') { const nf = tao(); if (nf) xep(g, nf.id); } else xep(g, x.dataset.v); };
    setTimeout(() => document.addEventListener('click', function an(ev) { if (!m.contains(ev.target)) { dongMenu(); document.removeEventListener('click', an); } }), 0);
  });
  ve();
}

export const rid = () => Math.random().toString(36).slice(2, 10);
export const zoomQuizItem = q => ({ id: rid(), type: 'quiz', q: q.q, o: q.o, a: q.a, why: q.why || '', points: 10, time: 30, from: 'zoom' });

// chọn bộ câu hỏi soạn sẵn (classlive/bocauhoi/danhsach.json)
async function pickBo(cb) {
  const m = modal(`<div class="row"><h2 style="font-size:21px">${glass('quiz', GR.lime, 40)} Bộ câu hỏi soạn sẵn</h2><span class="sp"></span><button class="btn sm icon ghost" data-close>${ic('x')}</button></div>
    <div class="zlist" id="bl" style="margin-top:12px"><div class="empty">Đang tải danh sách…</div></div>`);
  let ds;
  try { ds = await (await fetch('bocauhoi/danhsach.json', { cache: 'no-cache' })).json(); }
  catch (e) { m.$('#bl').innerHTML = `<div class="empty">Không tải được danh sách (${esc(e.message)})</div>`; return; }
  m.$('#bl').innerHTML = ds.map((b, i) => `<div class="zl" data-i="${i}"><span style="font-size:20px">📝</span><span><b>${esc(b.title)}</b><br><small class="muted">${esc(b.mota || '')}</small></span></div>`).join('') || '<div class="empty">Chưa có bộ câu hỏi nào</div>';
  $$('.zl', m.el).forEach(e => e.onclick = () => { m.close(); toast('Đang tạo bài giảng…'); cb(ds[+e.dataset.i]); });
}

// chọn bài slide zoom sẵn có
export async function pickZoom(cb) {
  const m = modal(`<div class="row"><h2 style="font-size:21px">${glass('zoom', GR.grape, 40)} Bài giảng slide zoom của cô</h2><span class="sp"></span><button class="btn sm icon ghost" data-close>${ic('x')}</button></div>
    <input class="inp" id="zs" placeholder="Tìm bài… (VD: Scratch, bảng tính, bài 5)" style="margin:12px 0">
    <div class="zlist" id="zl"><div class="empty">Đang tải danh sách…</div></div>`);
  let cat;
  try { cat = await zoomCatalog(); } catch (e) { m.$('#zl').innerHTML = `<div class="empty">Không tải được danh sách bài zoom (${esc(e.message)})</div>`; return; }
  const open = new Set();
  const draw = () => {
    const s = m.$('#zs').value.trim().toLowerCase(), norm = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
    const ns = norm(s);
    m.$('#zl').innerHTML = cat.map((g, gi) => {
      const ls = g.lessons.map((l, li) => ({ ...l, li })).filter(l => !ns || norm(l.title + ' ' + g.ten).includes(ns));
      if (!ls.length) return '';
      const on = ns || open.has(gi);
      return `<div class="zg${on ? ' on' : ''}" style="--c:${esc(g.mau)}"><button type="button" class="zh" data-gi="${gi}">
        <span class="zi">${esc(g.ic)}</span><span class="zt">${esc(g.ten)}<small>${ls.length} bài</small></span>${ic('down', 20)}</button>
        ${on ? `<div class="zs">${ls.map(l => `<div class="zl" data-g="${gi}" data-l="${l.li}"><span style="font-size:20px">${esc(l.ic)}</span><span>${esc(l.title)}</span></div>`).join('')}</div>` : ''}</div>`;
    }).join('') || '<div class="empty">Không thấy bài nào</div>';
    $$('.zh', m.el).forEach(e => e.onclick = () => { const i = +e.dataset.gi; open.has(i) ? open.delete(i) : open.add(i); if (!m.$('#zs').value.trim()) draw(); else { m.$('#zs').value = ''; open.clear(); open.add(i); draw(); } });
    $$('.zl', m.el).forEach(e => e.onclick = () => { const l = cat[+e.dataset.g].lessons[+e.dataset.l]; m.close(); cb(l); });
  };
  m.$('#zs').oninput = draw; draw(); m.$('#zs').focus();
}

// đảo vị trí các lựa chọn của một câu hỏi, đáp án đúng đổi theo.
// Câu có lựa chọn kiểu "Cả A và B", "Tất cả đều đúng" thì giữ nguyên thứ tự.
function daoDapAn(it) {
  if (it.type !== 'quiz' || fixedOrder(it.o)) return it;
  const ord = it.o.map((_, i) => i);
  for (let k = 0; k < 5; k++) {   // tránh trùng thứ tự cũ nếu được
    for (let i = ord.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    if (ord.some((v, i) => v !== i)) break;
  }
  return { ...it, o: ord.map(i => it.o[i]), a: ord.indexOf(it.a) };
}

// hộp thoại tuỳ chọn trước khi bắt đầu Live
export function startLive(lec) {
  if (!lec) return;
  const items = lec.items || [];
  if (!items.length) return toast('Bài giảng chưa có slide nào');
  // bài chỉ có câu hỏi (và trang chữ) → cho chọn chế độ học sinh tự chơi
  const nq = items.filter(i => i.type === 'quiz').length, onlyQ = nq > 0 && items.every(i => i.type === 'quiz' || i.type === 'text');
  let mode = onlyQ && localStorage.getItem('cl_mode') === 'self' ? 'self' : 'live';
  const m = modal(`<div class="row" style="gap:14px">${glass('live', GR.sun, 56)}<div><h2 style="font-size:22px">Bắt đầu Live</h2><div class="muted">${esc(lec.title)}</div></div></div>
    ${onlyQ ? `<div class="modes"><button type="button" class="mode" data-m="live"><b>🎤 Cô điều khiển</b><span>Cô chuyển từng câu, cả lớp trả lời cùng lúc</span></button>
      <button type="button" class="mode" data-m="self"><b>🏃 Học sinh tự chơi</b><span>Mỗi em tự làm lần lượt ${nq} câu, máy tự chấm, bạn đồng hành tiến hoá; màn hình cô hiện đường đua thi đua</span></button></div>` : ''}
    <div style="margin-top:14px">
      <label class="switch lv"><input type="checkbox" id="o1" checked> Tự mở câu hỏi khi chuyển tới slide câu hỏi / câu đố trong bài zoom</label>
      <label class="switch"><input type="checkbox" id="o2" checked> <span class="lv">Hiện đáp án đúng khi đóng câu hỏi</span><span class="sf">Cho học sinh xem đáp án đúng sau mỗi câu</span></label>
      <label class="switch lv"><input type="checkbox" id="o3" checked> Hiện thống kê tỉ lệ chọn A / B / C / D khi đóng câu hỏi</label>
      <label class="switch lv"><input type="checkbox" id="o8" ${localStorage.getItem('cl_autorv') === '0' ? '' : 'checked'}> Tự hiện đáp án khi cả lớp đã trả lời xong</label>
      <label class="switch lv"><input type="checkbox" id="o9" ${localStorage.getItem('cl_autonx') === '0' ? '' : 'checked'}> Tự chuyển câu tiếp theo 2 giây sau khi hiện đáp án (cô bấm Dừng ở câu này để giữ lại)</label>
      <label class="switch"><input type="checkbox" id="o6" ${localStorage.getItem('cl_dao') === '0' ? '' : 'checked'}> Đảo vị trí A / B / C / D – mỗi học sinh một thứ tự khác nhau (đáp án đúng tự đổi theo)</label>
      <label class="switch"><input type="checkbox" id="o4"> Cộng điểm tốc độ (trả lời càng nhanh càng nhiều điểm, tối thiểu 50%)</label>
      <div class="lv"><label class="lb">Thời gian cho câu đố lấy từ bài zoom</label>
      <select class="inp" id="o5"><option value="30">30 giây</option><option value="60">60 giây</option><option value="0">Không giới hạn</option></select></div>
      <div class="sf"><label class="lb">Thời gian mỗi câu</label>
      <select class="inp" id="o7"><option value="q">Theo thời gian đã đặt ở từng câu</option><option value="0">Không giới hạn</option><option value="20">20 giây</option><option value="30">30 giây</option><option value="45">45 giây</option><option value="60">60 giây</option></select></div>
      <div class="sf"><label class="lb">Chủ đề màn hình theo dõi cả lớp</label>${theChuDe('')}</div>
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:20px"><button class="btn" data-close>Huỷ</button><button class="btn pri lg" id="go">${ic('play', 20)} Tạo phòng</button></div>`);
  const setMode = v => { mode = v; m.el.querySelectorAll('.mode').forEach(b => b.classList.toggle('on', b.dataset.m === v)); m.el.querySelector('.modal > .glass').classList.toggle('selfmode', v === 'self'); };
  m.el.querySelectorAll('.mode').forEach(b => b.onclick = () => setMode(b.dataset.m));
  m.$('#o7').value = localStorage.getItem('cl_selftime') || 'q';
  setMode(mode);
  let theme = ''; ganChuDe(m.el, id => { theme = id; });
  m.$('#go').onclick = async () => {
    m.$('#go').disabled = true;
    const self = mode === 'self', st = m.$('#o7').value;
    if (onlyQ) localStorage.setItem('cl_mode', mode);
    if (self) localStorage.setItem('cl_selftime', st);
    {
      const ver = await Store.version();
      if (ver < 4 || (ver < 5 && self && items.some(i => i.type === 'quiz' && i.img))) {
        m.$('#go').disabled = false;
        return modal(`<h2 style="font-size:20px">${glass('folder', GR.fire, 44)} Cần cập nhật máy chủ một lần</h2><p class="muted" style="line-height:1.6">Các tính năng mới (khảo sát cuối giờ, học sinh tự chơi, tiến hoá, đảo đáp án cho từng em, ảnh trong câu hỏi khi học sinh tự chơi) cần mã máy chủ mới. Cô vào <b>supabase.com</b> → dự án <b>classlive</b> → <b>SQL Editor</b> → <b>New query</b>, dán toàn bộ tệp <b>classlive/supabase.sql</b> (bản mới trong kho) rồi bấm <b>Run</b>. Dữ liệu cũ giữ nguyên. Xong cô tải lại trang này và bấm Bắt đầu Live lần nữa.</p><div class="row" style="justify-content:flex-end"><a class="btn" target="_blank" rel="noopener" href="https://github.com/ptn1095/PhieuTuongTac/blob/main/classlive/supabase.sql">Mở tệp supabase.sql</a><button class="btn pri" data-close>Đã hiểu</button></div>`);
      }
    }
    const dao = m.$('#o6').checked; localStorage.setItem('cl_dao', dao ? '1' : '0');
    if (!self) { localStorage.setItem('cl_autorv', m.$('#o8').checked ? '1' : '0'); localStorage.setItem('cl_autonx', m.$('#o9').checked ? '1' : '0'); }
    const settings = { autoOpen: m.$('#o1').checked, showAnswer: m.$('#o2').checked, showStats: m.$('#o3').checked, speed: m.$('#o4').checked, zoomTime: +m.$('#o5').value,
      shuffle: dao, autoReveal: m.$('#o8').checked, autoNext: m.$('#o9').checked, ...(self ? { mode: 'self', theme } : {}) };
    let its = dao ? items.map(daoDapAn) : items;
    if (self) its = its.filter(i => i.type === 'quiz').map(i => st === 'q' ? i : { ...i, time: +st });
    const pubItems = its.map(({ a, why, ...r }) => r);
    const questions = its.filter(i => i.type === 'quiz').map(i => ({ id: i.id, q: i.q, o: i.o, a: i.a, why: i.why, img: i.img || '', points: i.points ?? 10, time: i.time ?? 30 }));
    try {
      const s = await Store.createSession({ lecture_id: lec.id, title: lec.title, items: pubItems, questions, settings });
      m.close(); location.hash = '#/gv/live/' + s.id;
    } catch (e) { toast(errMsg(e), 4500); m.$('#go').disabled = false; }
  };
}

route();
