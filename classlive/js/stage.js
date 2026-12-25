// Khung trình chiếu: hiện một slide (PDF / bài zoom / trang chữ / câu hỏi), luôn giữ đúng tỉ lệ
import { renderInto } from './pdf.js';
import { mountZoom } from './zoom.js';
import { esc, LET, h } from './ui.js';
import { ganNutLup } from './phongto.js';

export function quizHtml(q, o = {}) {
  const tot = o.stats ? o.stats.reduce((a, b) => a + b, 0) : 0;
  // câu hỏi / phương án dài: thu nhỏ chữ để vừa khung 1600×900
  const lq = String(q.q || '').length, lo = Math.max(0, ...(q.o || []).map(t => String(t || '').length));
  const fq = lq > 200 ? 40 : lq > 140 ? 46 : lq > 90 ? 54 : 62;
  const fo = lo > 80 ? 27 : lo > 55 ? 30 : lo > 35 ? 35 : 40;
  const so = fo < 40 ? `font-size:${fo}px;padding:${fo < 31 ? 16 : 20}px 26px;min-height:${fo < 31 ? 90 : 104}px` : '';
  return `<div class="qh"><span class="pill" style="font-size:24px;padding:8px 18px">❓ Câu hỏi${q.points != null ? ` • ${q.points} điểm` : ''}</span>
      ${q.time ? `<span class="pill" style="font-size:24px;padding:8px 18px">⏱ ${q.time} giây</span>` : ''}
      <span class="sp"></span>${o.right || ''}</div>
    ${q.img ? `<div class="qtrow"><div class="qt" style="font-size:${Math.min(fq, 50)}px">${esc(q.q)}</div><img class="qim" src="${esc(q.img)}" alt=""></div>`
      : `<div class="qt"${fq < 62 ? ` style="font-size:${fq}px"` : ''}>${esc(q.q)}</div>`}
    <div class="qo">${(q.o || []).map((t, i) => {
      const pc = o.stats ? Math.round(100 * o.stats[i] / Math.max(1, tot)) : null;
      const cls = o.a != null ? (i === o.a ? 'okq' : 'dimq') : '';
      return `<div class="L${LET[i]} ${cls}"${so ? ` style="${so}"` : ''}>${pc != null ? `<i class="bar" style="width:${pc}%"></i>` : ''}<b>${LET[i]}</b><span>${esc(t)}</span>${pc != null ? `<span class="pc">${o.stats[i]} • ${pc}%</span>` : ''}</div>`;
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
      this.el = h(item.img ? `<div class="sl tslide timg${String(item.body || '').trim() ? '' : ' only'}"><h1>${esc(item.title || '')}</h1><div class="tbody"><div class="bd">${esc(item.body || '')}</div><img src="${esc(item.img)}" alt=""></div></div>`
        : `<div class="sl tslide"><h1>${esc(item.title || '')}</h1><div class="bd">${esc(item.body || '')}</div></div>`); this.box.appendChild(this.el);
    } else if (item.type === 'quiz') {
      this.el = h(`<div class="sl qslide">${quizHtml(item, extra)}</div>`); this.box.appendChild(this.el);
    }
    if (item.img) ganNutLup(this.el);
    this.fit();
  }
  updateQuiz(item, extra) { if (this.el && this.cur && this.cur.type === 'quiz') { this.el.innerHTML = quizHtml(item, extra); if (item.img) ganNutLup(this.el); } }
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
