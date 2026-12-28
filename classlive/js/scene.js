// Dải phong cảnh dưới màn hình trả lời của học sinh: bãi cỏ, cây thuỷ tinh; bạn đồng hành thỉnh thoảng đi qua đi lại
import { h } from './ui.js';

export class Scene {
  constructor(host) {
    this.el = h('<div class="scene hide"><div class="sbg"></div><div class="spet"><div class="sbody"></div></div><div class="scard hide"></div></div>');
    host.append(this.el);
    this.pe = this.el.querySelector('.spet'); this.body = this.el.querySelector('.sbody'); this.card = this.el.querySelector('.scard');
    this.x = null; this.to = null; this.wait = 800; this.dir = 1; this.ph = 0; this.on = false; this.key = ''; this.size = 0; this.jt = -1; this.mood = '';
    this.ro = new ResizeObserver(() => this.measure()); this.ro.observe(this.el);
    this.loop = this.loop.bind(this);
  }
  measure() {
    const W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return;
    this.W = W; const s = Math.round(Math.min(160, H * .86, W * .42));
    if (s !== this.size) { this.size = s; this.draw(); }
    if (this.x == null) this.x = (W - s) * (.15 + Math.random() * .7);
    this.x = Math.min(Math.max(0, this.x), W - s);
  }
  // fn(size) → HTML của bạn đồng hành; key đổi thì vẽ lại (VD khi tiến hoá)
  setPet(fn, key) { this.fn = fn; if (key !== this.key) { this.key = key; this.draw(); if (this.on) this.hop(); } }
  draw() { if (this.fn && this.size) { this.body.innerHTML = this.fn(this.size); this.pe.style.width = this.size + 'px'; this.pe.style.height = this.size + 'px'; } }
  setCard(html) { this.card.classList.toggle('hide', !html); if (html) this.card.innerHTML = html; }
  hop() { this.jt = 0; }
  // sau khi cô công bố đáp án: 'vui' nhảy liên tục, 'buon' đứng xìu một chỗ, '' trở lại đi dạo
  setMood(m) { if (m === this.mood) return; this.mood = m; this.to = null; this.wait = 800; }
  hide(on) { this.el.classList.toggle('an', on); }   // tạm giấu bạn ấy khi đang nhảy ra giữa màn hình
  show(on) {
    on = !!on; this.el.classList.toggle('hide', !on);
    if (on === this.on) return; this.on = on;
    if (on) { this.measure(); this.t = performance.now(); this.raf = requestAnimationFrame(this.loop); } else cancelAnimationFrame(this.raf);
  }
  loop(t) {
    if (!this.on) return;
    const dt = Math.min(.1, (t - this.t) / 1000); this.t = t;
    const s = this.size, W = this.W || 0;
    let moving = false;
    if (this.mood) { if (this.mood === 'vui' && this.jt < 0) this.hop(); }
    else if (this.to == null) {
      this.wait -= dt * 1000;
      if (this.wait <= 0) {   // chọn chỗ mới, có khi chỉ nhún nhảy tại chỗ
        if (Math.random() < .25) { this.hop(); this.wait = 1200 + Math.random() * 2000; }
        else { this.to = Math.max(0, Math.min(W - s, this.x + (Math.random() < .5 ? -1 : 1) * (W * (.15 + Math.random() * .45)))); }
      }
    } else {
      const d = this.to - this.x, st = (45 + s * .25) * dt;
      if (Math.abs(d) <= st) { this.x = this.to; this.to = null; this.wait = 1500 + Math.random() * 4500; }
      else { this.x += Math.sign(d) * st; this.dir = d > 0 ? -1 : 1; moving = true; }
    }
    this.ph += dt * (moving ? 10 : 2.4);
    let jump = 0;
    if (this.jt >= 0) { this.jt += dt; const k = this.jt / .55; if (k >= 1) this.jt = -1; else jump = Math.sin(Math.PI * k) * s * .35; }
    const bob = moving ? Math.abs(Math.sin(this.ph)) * s * .07 : Math.abs(Math.sin(this.ph)) * 2;
    this.pe.style.transform = `translate(${this.x}px, ${-bob - jump}px)`;
    this.body.style.transform = `scaleX(${this.dir}) rotate(${moving ? Math.sin(this.ph) * 5 : 0}deg)${this.mood === 'buon' ? ' scale(1.05, .86)' : ''}`;
    this.raf = requestAnimationFrame(this.loop);
  }
  destroy() { this.on = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.el.remove(); }
}
