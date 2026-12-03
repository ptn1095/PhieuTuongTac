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
export const errMsg = e => (e && (e.message || e.error_description)) || 'Có lỗi, thử lại nhé';
