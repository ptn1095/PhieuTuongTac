// Hàm giao diện dùng chung
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const LET = 'ABCD';
export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
let tt;
export function toast(msg, ms = 2800) {
  document.querySelectorAll('.toast').forEach(e => e.remove());
  const e = h(`<div class="toast">${esc(msg)}</div>`); document.body.appendChild(e);
  clearTimeout(tt); tt = setTimeout(() => e.remove(), ms);
}
export function modal(inner, { onClose } = {}) {
  const m = h(`<div class="modal"><div class="glass">${inner}</div></div>`);
  const close = () => { m.remove(); onClose && onClose(); };
  m.addEventListener('mousedown', e => { if (e.target === m) close(); });
  m.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
  document.body.appendChild(m);
  return { el: m, close, $: s => m.querySelector(s) };
}
export function confirmBox(text, yes = 'Đồng ý', cls = 'pri') {
  return new Promise(res => {
    const m = modal(`<h2 style="font-size:20px;margin-bottom:10px">${esc(text)}</h2><div class="row" style="justify-content:flex-end;margin-top:18px">
      <button class="btn" data-close>Huỷ</button><button class="btn ${cls}" id="yes">${esc(yes)}</button></div>`, { onClose: () => res(false) });
    m.$('#yes').onclick = () => { m.el.remove(); res(true); };
  });
}
export const fmtDate = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }); };
export const sec = ms => ms == null || isNaN(ms) ? '–' : (ms / 1000).toFixed(1) + ' giây';
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'i' + Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 12);
export const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
export const joinLink = code => location.href.split('#')[0] + '#/join/' + code;
const ERRS = [
  [/schema cache|does not exist|Could not find the (table|function)/i, 'Máy chủ Supabase chưa được cài đặt đầy đủ. Cô vào supabase.com → dự án → SQL Editor, dán toàn bộ tệp classlive/supabase.sql rồi bấm Run, sau đó tải lại trang này.'],
  [/Invalid login credentials/i, 'Sai email hoặc mật khẩu. Nếu chưa có tài khoản, bấm "Chưa có tài khoản? Đăng ký".'],
  [/Email not confirmed/i, 'Email chưa được xác nhận. Cô mở hộp thư, bấm đường link xác nhận rồi đăng nhập lại.'],
  [/already registered|already been registered/i, 'Email này đã có tài khoản. Cô bấm Đăng nhập bằng mật khẩu đã đặt.'],
  [/Password should be at least/i, 'Mật khẩu cần ít nhất 6 kí tự.'],
  [/Failed to fetch|NetworkError|Load failed/i, 'Không kết nối được máy chủ. Kiểm tra mạng; nếu mạng tốt thì có thể dự án Supabase đang tạm ngủ – vào supabase.com, mở dự án và bấm Restore.']];
export const errMsg = e => { const m = (e && (e.message || e.error_description)) || ''; const f = ERRS.find(([r]) => r.test(m)); return f ? f[1] : m || 'Có lỗi, thử lại nhé'; };

// Thu nhỏ chữ câu hỏi + đáp án (biến --k) cho vừa khung, không phải kéo xuống mới thấy đáp án
export function fitPanel(box, root) {
  const luc = performance.now();
  const run = () => {
    const pn = box && box.querySelector('.qpanel'); if (!pn || !box.clientHeight) return;
    if (performance.now() - luc > 350) pn.classList.remove('pop');   // khung đã hiện xong: đo lại thì không chạy lại hiệu ứng (kẻo nháy)
    if (root) root.classList.toggle('tight', false), root.classList.toggle('tight2', false);
    const cs = getComputedStyle(box), room = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(getComputedStyle(pn).marginBottom) - 4, fits = () => pn.offsetHeight <= room;
    pn.classList.add('fitting');   // tắt hiệu ứng chuyển động khi đo, kẻo đo nhầm lúc chữ đang to / nhỏ dần
    let k = 1; pn.style.setProperty('--k', k);
    while (!fits() && k > .5) { k = Math.round((k - .06) * 100) / 100; pn.style.setProperty('--k', k); }
    if (!fits() && root) { root.classList.add('tight'); if (!fits()) root.classList.add('tight2'); }
    pn.offsetHeight; pn.classList.remove('fitting');
  };
  run(); requestAnimationFrame(run); setTimeout(run, 400); setTimeout(run, 1500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(run, 30));   // đo lại khi khung đã ổn định (phong cảnh, phông chữ)
  if (box) box.querySelectorAll('.qpanel img').forEach(i => { if (!i.complete) i.addEventListener('load', run, { once: true }); });
  return run;
}
