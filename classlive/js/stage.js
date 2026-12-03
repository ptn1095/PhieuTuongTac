// Khung trình chiếu: hiện một slide (PDF / bài zoom / trang chữ / câu hỏi), luôn giữ đúng tỉ lệ
import { renderInto } from './pdf.js';
import { mountZoom } from './zoom.js';
import { esc, LET, h } from './ui.js';

export function quizHtml(q, o = {}) {
  const tot = o.stats ? o.stats.reduce((a, b) => a + b, 0) : 0;
  return `<div class="qh"><span class="pill" style="font-size:24px;padding:8px 18px">❓ Câu hỏi${q.points != null ? ` • ${q.points} điểm` : ''}</span>
      ${q.time ? `<span class="pill" style="font-size:24px;padding:8px 18px">⏱ ${q.time} giây</span>` : ''}
      <span class="sp"></span>${o.right || ''}</div>
    <div class="qt">${esc(q.q)}</div>
    <div class="qo">${(q.o || []).map((t, i) => {
      const pc = o.stats ? Math.round(100 * o.stats[i] / Math.max(1, tot)) : null;
      const cls = o.a != null ? (i === o.a ? 'okq' : 'dimq') : '';
      return `<div class="L${LET[i]} ${cls}">${pc != null ? `<i class="bar" style="width:${pc}%"></i>` : ''}<b>${LET[i]}</b><span>${esc(t)}</span>${pc != null ? `<span class="pc">${o.stats[i]} • ${pc}%</span>` : ''}</div>`;
    }).join('')}</div>
    ${o.a != null && o.why ? `<div class="why">💡 ${esc(o.why)}</div>` : ''}`;
}

export class Stage {
  constructor(box, role, opts = {}) {
    this.box = box; this.role = role; this.opts = opts; this.cur = null; this.zoom = null; this.zoomUrl = null; this.el = null;
    this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(box);
  }
  clear() {
    if (this.zoom) { this.zoom.destroy(); this.zoom = null; this.zoomUrl = null; }
    this.box.querySelectorAll('.sl').forEach(e => e.remove());
    this.el = null; this.cur = null;
  }
  show(item, extra = {}) {
    if (!item || !item.type) { this.clear(); this.el = h(`<div class="sl empty">${esc(extra.empty || 'Chưa có slide')}</div>`); this.box.appendChild(this.el); return; }
    if (item.type === 'zoom') {
      if (!this.zoom || this.zoomUrl !== item.url) {
        this.clear();
        const w = h('<div class="sl zoomwrap"></div>'); this.box.appendChild(w);
        this.zoom = mountZoom(w, item.url, { role: this.role === 'student' ? 'student' : 'teacher', onState: this.opts.onZoom, initial: item.z });
        this.zoomUrl = item.url;
        this.zoom.ready.catch(e => { w.innerHTML = `<div class="empty">${esc(e.message)}</div>`; });
      } else if (item.z && this.role === 'student') this.zoom.set(item.z);
      this.cur = item; return;
    }
    const same = this.cur && this.cur.type === item.type && JSON.stringify(this.cur) === JSON.stringify(item) && !extra.force;
    if (same && item.type !== 'quiz') return;
    this.clear(); this.cur = item;
    if (item.type === 'pdf') {
      this.el = h('<canvas class="sl"></canvas>'); this.box.appendChild(this.el);
    } else if (item.type === 'text') {
      this.el = h(`<div class="sl tslide"><h1>${esc(item.title || '')}</h1><div class="bd">${esc(item.body || '')}</div></div>`); this.box.appendChild(this.el);
    } else if (item.type === 'quiz') {
      this.el = h(`<div class="sl qslide">${quizHtml(item, extra)}</div>`); this.box.appendChild(this.el);
    }
    this.fit();
  }
  updateQuiz(item, extra) { if (this.el && this.cur && this.cur.type === 'quiz') { this.el.innerHTML = quizHtml(item, extra); } }
  fit() {
    const r = this.box.getBoundingClientRect(), w = r.width - 16, hh = r.height - 16;
    if (!this.cur || w < 20 || hh < 20) return;
    if (this.cur.type === 'pdf' && this.el) {
      const it = this.cur, el = this.el;
      clearTimeout(this._t);
      this._t = setTimeout(() => renderInto(el, it.src, it.page, w, hh).catch(e => {
        if (this.el === el) { const m = h(`<div class="sl empty">Không mở được trang PDF: ${esc(e.message)}</div>`); el.replaceWith(m); this.el = m; }
      }), this._first ? 60 : 0);
      this._first = true;
    } else if (this.el && (this.cur.type === 'text' || this.cur.type === 'quiz')) {
      const k = Math.min(w / 1600, hh / 900);
      this.el.style.transform = `translate(-50%,-50%) scale(${k})`;
    }
  }
  destroy() { this.ro.disconnect(); this.clear(); }
}
