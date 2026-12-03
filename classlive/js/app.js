// ClassLive – điều hướng các màn hình
import { Store, MODE, KV } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $, $$, esc, h, toast, modal, confirmBox, fmtDate, errMsg } from './ui.js';
import { zoomCatalog, readZoomQuizzes } from './zoom.js';

const app = $('#app');
let view = null;
const LOGO = `<a class="logo" href="#/">${glass('live', GR.sun, 38)}<span>Class<b class="grad">Live</b></span></a>`;
const demoBanner = () => MODE === 'local' ? `<div class="banner">🧪 <b>Chế độ thử trên một máy</b>: dữ liệu lưu trong trình duyệt này. Mở thêm tab để đóng vai học sinh. Muốn học sinh vào bằng điện thoại thật, làm theo <a href="https://github.com/ptn1095/PhieuTuongTac/blob/main/classlive/HUONGDAN.md" target="_blank" rel="noopener">hướng dẫn kết nối Supabase</a> (một lần, miễn phí).</div>` : '';
export const topbar = (right = '') => `<div class="top">${LOGO}<span class="sp"></span>${right}</div>`;

async function route() {
  if (view && view.destroy) try { view.destroy(); } catch (e) {}
  view = null; document.title = 'ClassLive – Trình chiếu bài giảng & trắc nghiệm Live';
  const p = (location.hash.replace(/^#\/?/, '') || '').split('/');
  try {
    if (p[0] === 'join' || p[0] === '') return home(p[1] || '');
    if (p[0] === 'hs') return view = (await import('./v-hs.js')).studentView(app);
    if (p[0] === 'gv') {
      const user = await Store.getUser();
      if (!user) return login();
      if (p[1] === 'bai') return view = (await import('./v-editor.js')).editorView(app, p[2]);
      if (p[1] === 'live') return view = (await import('./v-live.js')).liveView(app, p[2]);
      if (p[1] === 'baocao') return view = (await import('./v-report.js')).reportView(app, p[2]);
      return dashboard(p[1] || 'bai');
    }
    home('');
  } catch (e) { console.error(e); app.innerHTML = `${topbar()}<div class="wrap"><div class="glass empty">${esc(errMsg(e))}</div></div>`; }
}
addEventListener('hashchange', route);

/* ---------------- Trang chủ: học sinh nhập mã ---------------- */
export const nameCase = s => String(s || '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('vi').replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toLocaleUpperCase('vi'));
function home(code) {
  const me = JSON.parse(KV.getItem('classlive:me') || 'null');
  if (code && me && me.code === code) { location.hash = '#/hs'; return; }   // quét lại mã QR: vào thẳng phòng
  const deco = [['play', GR.sun, 'Trình chiếu'], ['users', GR.sea, 'Học sinh'], ['quiz', GR.grape, 'Câu hỏi'], ['chart', GR.lime, 'Thống kê'],
    ['clock', GR.sky, 'Hẹn giờ'], ['trophy', GR.gold, 'Xếp hạng'], ['zoom', GR.rose, 'Bài zoom'], ['folder', GR.fire, 'Bài giảng']];
  app.innerHTML = `${topbar(`<a class="btn sm" href="#/gv">${ic('book', 18)} Giáo viên</a>`)}
  <div class="wrap">
    <div class="hero">
      <div>
        <span class="pill"><span class="dot"></span> Lớp học trực tiếp</span>
        <h1 style="margin:16px 0 14px">Trình chiếu bài&nbsp;giảng<br><span class="grad">& trắc nghiệm Live</span></h1>
        <p class="lead">Cô trình chiếu, cả lớp xem cùng một slide trên điện thoại. Câu hỏi bật lên, các em chọn A, B, C, D – điểm tự tính, cuối giờ có ngay bảng xếp hạng.</p>
        <div class="icongrid">${deco.map(([n, c, t], i) => `<div class="gi">${glass(n, c, 62, ['blob', 'circle', 'tag'][i % 3])}<span>${t}</span></div>`).join('')}</div>
      </div>
      <form class="glass joinbox" id="jf" autocomplete="off">
        <div class="row" style="gap:14px;margin-bottom:8px">${glass('door', GR.sea, 54, 'circle')}<div><h2>Vào lớp học</h2><div class="muted">Nhập mã phòng cô giáo cho</div></div></div>
        <label class="lb" for="jc">Mã phòng</label>
        <input class="inp codeinp" id="jc" inputmode="numeric" maxlength="6" placeholder="••••••" value="${esc(code)}">
        <div class="row" style="gap:10px;align-items:flex-end">
          <div style="flex:1;min-width:0"><label class="lb" for="jn">Họ và tên</label><input class="inp" id="jn" maxlength="60" autocomplete="off" placeholder="VD: Nguyễn Minh An"></div>
          <div style="width:110px"><label class="lb" for="jl">Lớp</label><input class="inp" id="jl" maxlength="12" autocomplete="off" placeholder="5A1" value="${esc(localStorage.getItem('classlive:lop') || '')}" style="text-transform:uppercase"></div>
        </div>
        <button class="btn pri lg" style="width:100%;margin-top:18px" id="jb">${ic('play', 20)} Vào lớp</button>
        ${me ? `<div class="muted" style="margin-top:12px;font-size:14px;text-align:center">Đang ở phòng <b>${esc(me.code)}</b> với tên <b>${esc(me.name)}</b> – <a href="#/hs">quay lại</a></div>` : ''}
      </form>
    </div>
    <div class="feat">
      ${[['live', GR.sun, 'Đồng bộ tức thì', 'Cô chuyển slide, mọi máy học sinh chuyển theo. Học sinh không tự đi trước được.'],
        ['zoom', GR.grape, 'Dùng bài zoom sẵn có', 'Trình chiếu thẳng các bài slide zoom của cô (ClickLearn, Công nghệ vui…), lấy luôn câu đố trong bài.'],
        ['quiz', GR.sea, 'Câu hỏi Live', 'A, B, C, D, hẹn giờ 30 / 60 giây, mỗi em trả lời một lần, có điểm tốc độ.'],
        ['chart', GR.lime, 'Báo cáo cuối giờ', 'Bảng xếp hạng, tỉ lệ đúng, thời gian trả lời; tải về Excel hoặc CSV.']]
        .map(([n, c, t, d]) => `<div class="glass">${glass(n, c, 52)}<div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}
    </div>
  </div>`;
  const jc = $('#jc'), jn = $('#jn'), jl = $('#jl');
  jc.oninput = () => { jc.value = jc.value.replace(/\D/g, '').slice(0, 6); };
  if (!code) jc.focus(); else jn.focus();
  $('#jf').onsubmit = async e => {
    e.preventDefault();
    const c = jc.value.trim(), n = nameCase(jn.value), l = jl.value.replace(/\s+/g, '').toUpperCase();
    if (c.length !== 6) { jc.focus(); return toast('Mã phòng gồm 6 chữ số'); }
    if (n.split(' ').length < 2) { jn.focus(); return toast('Em nhập đủ họ và tên nhé'); }
    if (!l) { jl.focus(); return toast('Em nhập lớp nhé'); }
    localStorage.setItem('classlive:lop', l);
    $('#jb').disabled = true;
    try {
      const old = me && me.code === c ? me.token : null;
      const r = await Store.join(c, n, l, old && me.name.toLowerCase() === n.toLowerCase() ? old : null);
      KV.setItem('classlive:me', JSON.stringify({ token: r.token, sid: r.session_id, code: r.code, name: r.name, lop: r.lop || l }));
      location.hash = '#/hs';
    } catch (er) { toast(errMsg(er), 4000); $('#jb').disabled = false; }
  };
}

/* ---------------- Đăng nhập giáo viên ---------------- */
function login() {
  app.innerHTML = `${topbar(`<a class="btn sm ghost" href="#/">Trang học sinh</a>`)}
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

/* ---------------- Bảng điều khiển giáo viên ---------------- */
async function dashboard(tab) {
  app.innerHTML = `${topbar(`<button class="btn sm ghost" id="out">${ic('door', 18)} Đăng xuất</button>`)}
  <div class="wrap">${demoBanner()}
    <div class="row" style="margin-bottom:18px">
      <div><h1 style="font-size:30px">Bài giảng của tôi</h1><div class="muted">Tải PDF, chọn bài slide zoom, chèn câu hỏi rồi bấm Bắt đầu Live</div></div>
      <span class="sp"></span>
      <div class="tabs"><button data-t="bai" class="${tab === 'bai' ? 'on' : ''}">Bài giảng</button><button data-t="phien" class="${tab === 'phien' ? 'on' : ''}">Lịch sử phiên</button></div>
    </div>
    <div id="body"><div class="empty">Đang tải…</div></div>
  </div>`;
  $('#out').onclick = async () => { await Store.signOut(); location.hash = '#/'; };
  $$('.tabs button').forEach(b => b.onclick = () => location.hash = '#/gv/' + b.dataset.t);
  const body = $('#body');
  if (tab === 'phien') {
    const ss = await Store.listSessions();
    const lb = { lobby: ['Chờ vào lớp', 'warn'], live: ['Đang dạy', ''], paused: ['Tạm dừng', 'warn'], ended: ['Đã kết thúc', 'off'] };
    body.innerHTML = ss.length ? `<div class="list">${ss.map(s => `<div class="glass it">${glass(s.status === 'ended' ? 'chart' : 'live', s.status === 'ended' ? GR.lime : GR.sun, 46)}
      <div style="flex:1;min-width:0"><b>${esc(s.title)}</b><div class="muted" style="font-size:13.5px">${fmtDate(s.created_at)} • mã ${esc(s.join_code)}</div></div>
      <span class="pill"><span class="dot ${lb[s.status][1]}"></span>${lb[s.status][0]}</span>
      ${s.status !== 'ended' ? `<a class="btn sm pri" href="#/gv/live/${s.id}">${ic('play', 16)} Điều khiển</a>` : ''}
      <a class="btn sm" href="#/gv/baocao/${s.id}">${ic('chart', 16)} Báo cáo</a></div>`).join('')}</div>`
      : `<div class="glass empty">Chưa có phiên học nào. Mở một bài giảng và bấm <b>Bắt đầu Live</b>.</div>`;
    return;
  }
  const ls = await Store.listLectures();
  const kinds = l => { const c = { pdf: 0, zoom: 0, quiz: 0, text: 0 }; (l.items || []).forEach(i => c[i.type]++); return c; };
  body.innerHTML = `<div class="grid">
    <div class="glass newcard" id="nw">${glass('plus', GR.sun, 70)}<div><h3>Bài giảng mới</h3><div class="muted" style="font-size:14px">Từ tệp PDF, bài zoom hoặc trang trống</div></div></div>
    <div class="glass newcard" id="nz">${glass('zoom', GR.grape, 70, 'circle')}<div><h3>Từ bài slide zoom</h3><div class="muted" style="font-size:14px">Chọn bài có sẵn – tự nhập câu đố thành câu hỏi Live</div></div></div>
    ${ls.map(l => { const k = kinds(l); return `<div class="glass lec">
      <div class="th">${glass(k.zoom ? 'zoom' : k.pdf ? 'folder' : 'text', k.zoom ? GR.grape : GR.sea, 80)}</div>
      <h3>${esc(l.title)}</h3>
      <div class="muted" style="font-size:13px">${(l.items || []).length} slide${k.quiz ? ` • ${k.quiz} câu hỏi` : ''}${k.zoom ? ` • ${k.zoom} bài zoom` : ''}</div>
      <div class="row"><a class="btn sm" href="#/gv/bai/${l.id}">${ic('edit', 16)} Sửa</a><button class="btn sm pri" data-live="${l.id}">${ic('play', 16)} Bắt đầu Live</button>
      <span class="sp"></span><button class="btn sm ghost icon" data-del="${l.id}" title="Xoá">${ic('trash', 18)}</button></div></div>`; }).join('')}
  </div>`;
  $('#nw').onclick = async () => { const l = await Store.saveLecture({ title: 'Bài giảng mới', items: [] }); location.hash = '#/gv/bai/' + l.id; };
  $('#nz').onclick = () => pickZoom(async z => {
    toast('Đang đọc câu đố trong bài…');
    const items = [{ id: rid(), type: 'zoom', url: z.url, title: z.title }];
    try { (await readZoomQuizzes(z.url)).forEach(q => items.push(zoomQuizItem(q))); } catch (e) {}
    const l = await Store.saveLecture({ title: z.title, items });
    location.hash = '#/gv/bai/' + l.id;
  });
  $$('[data-del]').forEach(b => b.onclick = async () => { if (await confirmBox('Xoá bài giảng này?', 'Xoá', 'danger')) { await Store.deleteLecture(b.dataset.del); dashboard('bai'); } });
  $$('[data-live]').forEach(b => b.onclick = async () => startLive(await Store.getLecture(b.dataset.live)));
}

export const rid = () => Math.random().toString(36).slice(2, 10);
export const zoomQuizItem = q => ({ id: rid(), type: 'quiz', q: q.q, o: q.o, a: q.a, why: q.why || '', points: 10, time: 30, from: 'zoom' });

// chọn bài slide zoom sẵn có
export async function pickZoom(cb) {
  const m = modal(`<div class="row"><h2 style="font-size:21px">${glass('zoom', GR.grape, 40)} Bài giảng slide zoom của cô</h2><span class="sp"></span><button class="btn sm icon ghost" data-close>${ic('x')}</button></div>
    <input class="inp" id="zs" placeholder="Tìm bài… (VD: Scratch, bảng tính, bài 5)" style="margin:12px 0">
    <div class="zlist" id="zl"><div class="empty">Đang tải danh sách…</div></div>`);
  let cat;
  try { cat = await zoomCatalog(); } catch (e) { m.$('#zl').innerHTML = `<div class="empty">Không tải được danh sách bài zoom (${esc(e.message)})</div>`; return; }
  const draw = () => {
    const s = m.$('#zs').value.trim().toLowerCase(), norm = x => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
    const ns = norm(s);
    m.$('#zl').innerHTML = cat.map((g, gi) => {
      const ls = g.lessons.map((l, li) => ({ ...l, li })).filter(l => !ns || norm(l.title + ' ' + g.ten).includes(ns));
      if (!ls.length) return '';
      return `<div class="grp"><span style="width:12px;height:12px;border-radius:4px;background:${esc(g.mau)}"></span>${esc(g.ic)} ${esc(g.ten)} <span class="dim" style="font-weight:600">(${ls.length})</span></div>` +
        ls.map(l => `<div class="zl" data-g="${gi}" data-l="${l.li}"><span style="font-size:20px">${esc(l.ic)}</span><span>${esc(l.title)}</span></div>`).join('');
    }).join('') || '<div class="empty">Không thấy bài nào</div>';
    $$('.zl', m.el).forEach(e => e.onclick = () => { const l = cat[+e.dataset.g].lessons[+e.dataset.l]; m.close(); cb(l); });
  };
  m.$('#zs').oninput = draw; draw(); m.$('#zs').focus();
}

// hộp thoại tuỳ chọn trước khi bắt đầu Live
export function startLive(lec) {
  if (!lec) return;
  const items = lec.items || [];
  if (!items.length) return toast('Bài giảng chưa có slide nào');
  const m = modal(`<div class="row" style="gap:14px">${glass('live', GR.sun, 56)}<div><h2 style="font-size:22px">Bắt đầu Live</h2><div class="muted">${esc(lec.title)}</div></div></div>
    <div style="margin-top:14px">
      <label class="switch"><input type="checkbox" id="o1" checked> Tự mở câu hỏi khi chuyển tới slide câu hỏi / câu đố trong bài zoom</label>
      <label class="switch"><input type="checkbox" id="o2" checked> Hiện đáp án đúng khi đóng câu hỏi</label>
      <label class="switch"><input type="checkbox" id="o3" checked> Hiện thống kê tỉ lệ chọn A / B / C / D khi đóng câu hỏi</label>
      <label class="switch"><input type="checkbox" id="o4"> Cộng điểm tốc độ (trả lời càng nhanh càng nhiều điểm, tối thiểu 50%)</label>
      <label class="lb">Thời gian cho câu đố lấy từ bài zoom</label>
      <select class="inp" id="o5"><option value="30">30 giây</option><option value="60">60 giây</option><option value="0">Không giới hạn</option></select>
    </div>
    <div class="row" style="justify-content:flex-end;margin-top:20px"><button class="btn" data-close>Huỷ</button><button class="btn pri lg" id="go">${ic('play', 20)} Tạo phòng</button></div>`);
  m.$('#go').onclick = async () => {
    m.$('#go').disabled = true;
    const settings = { autoOpen: m.$('#o1').checked, showAnswer: m.$('#o2').checked, showStats: m.$('#o3').checked, speed: m.$('#o4').checked, zoomTime: +m.$('#o5').value };
    const pubItems = items.map(({ a, why, ...r }) => r);
    const questions = items.filter(i => i.type === 'quiz').map(i => ({ id: i.id, q: i.q, o: i.o, a: i.a, why: i.why, points: i.points ?? 10, time: i.time ?? 30 }));
    try {
      const s = await Store.createSession({ lecture_id: lec.id, title: lec.title, items: pubItems, questions, settings });
      m.close(); location.hash = '#/gv/live/' + s.id;
    } catch (e) { toast(errMsg(e), 4500); m.$('#go').disabled = false; }
  };
}

route();
