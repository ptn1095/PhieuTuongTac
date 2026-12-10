// Trò chơi nhỏ trong lúc chờ cô bắt đầu (bạn đồng hành của em là nhân vật chính)
//  - fly:    "Bay qua rừng" – chạm / bấm chuột / phím cách để bay lên, tránh các cột gỗ thuỷ tinh
//  - paddle: "Đỡ bạn"       – bạn ấy bay nảy trong khung, di chuột / ngón tay kéo thanh đỡ để bạn ấy không rơi
//  - caro:   "Cờ ca-rô"     – bạn đồng hành của em đấu cờ ca-rô với một bạn đồng hành khác (js/caro.js)
import { petImg, pet } from './pets.js';
import { esc } from './ui.js';
import { CaroGame } from './caro.js';

export const GAMES = [
  { id: 'fly', n: 'Bay qua rừng', i: '🌲', how: 'Chạm, bấm chuột hoặc phím cách để bay lên. Tránh các cột gỗ!' },
  { id: 'paddle', n: 'Đỡ bạn', i: '🏓', how: 'Di chuột hoặc kéo ngón tay để đẩy thanh đỡ, đừng để bạn ấy rơi!' },
  { id: 'caro', n: 'Cờ ca-rô', i: '⭕', how: 'Đặt quân xen kẽ, đủ hàng thẳng (ngang, dọc, chéo) trước là thắng!' }
];
export const openGame = (host, petId, kind, onClose) => kind === 'caro' ? new CaroGame(host, petId, onClose) : new MiniGame(host, petId, kind, onClose);
// nút chọn trò chơi (bấm → data-game)
export const gameButtons = () => GAMES.map(g => `<button class="btn sm" data-game="${g.id}">${g.i} ${g.n}</button>`).join('');
const BEST = 'classlive:game:';

export class MiniGame {
  constructor(host, petId, kind, onClose) {
    this.kind = kind; this.onClose = onClose; this.pid = pet(petId) ? petId : 'tao';
    const g = GAMES.find(x => x.id === kind);
    this.best = +(localStorage.getItem(BEST + kind) || 0);
    this.el = document.createElement('div'); this.el.className = 'mg';
    this.el.innerHTML = `<div class="mgbox glass">
      <div class="mghd"><b>${g.i} ${esc(g.n)}</b><span class="mgsc">Điểm <b id="mgs">0</b> • Kỉ lục <b id="mgb">${this.best}</b></span><button class="btn sm icon ghost" id="mgx" title="Đóng trò chơi">✕</button></div>
      <div class="mgcv"><canvas></canvas><div class="mgov"><div class="mgmsg"></div><button class="btn pri lg" id="mgp">▶ Chơi</button><small>${esc(g.how)}</small></div></div></div>`;
    host.append(this.el);
    this.cv = this.el.querySelector('canvas'); this.ctx = this.cv.getContext('2d');
    this.ov = this.el.querySelector('.mgov'); this.msg = this.el.querySelector('.mgmsg');
    this.img = new Image(); this.img.src = petImg(this.pid); this.img.onload = () => this.draw();
    this.state = 'ready'; this.score = 0;
    this.el.querySelector('#mgx').onclick = () => this.close();
    this.el.querySelector('#mgp').onclick = e => { e.stopPropagation(); this.start(); };
    // điều khiển
    const cvw = this.el.querySelector('.mgcv');
    this.onDown = e => { if (e.target.closest('button')) return; e.preventDefault(); if (this.state === 'play') this.tap(e); else if (this.state === 'ready') this.start(); this.move(e); };
    this.onMove = e => this.move(e);
    this.onKey = e => {
      if (e.code !== 'Space' && e.code !== 'ArrowUp') return;
      if (/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
      e.preventDefault(); if (this.state === 'play') this.tap(); else if (!e.repeat) this.start();
    };
    cvw.addEventListener('pointerdown', this.onDown); cvw.addEventListener('pointermove', this.onMove);
    addEventListener('keydown', this.onKey);
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(cvw);
    this.loop = this.loop.bind(this);
    this.vis = () => { if (document.hidden && this.state === 'play') this.pauseT = true; };
    document.addEventListener('visibilitychange', this.vis);
    this.resize(); this.reset(); this.showOv('');
  }
  resize() {
    const box = this.el.querySelector('.mgcv'), W = box.clientWidth, H = box.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!W || !H) return;
    this.W = W; this.H = H; this.cv.width = W * d; this.cv.height = H * d; this.cv.style.width = W + 'px'; this.cv.style.height = H + 'px';
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
    this.S = Math.min(W, H);
    if (this.state !== 'play') this.reset();
    this.draw();
  }
  showOv(m) { this.msg.innerHTML = m; this.ov.classList.remove('hide'); this.el.querySelector('#mgp').textContent = this.state === 'over' ? '↻ Chơi lại' : '▶ Chơi'; }
  setScore(v) { this.score = v; this.el.querySelector('#mgs').textContent = v; }
  reset() {
    const S = this.S || 300, W = this.W || 300, H = this.H || 300;
    this.size = S * .13;
    this.t = 0;
    if (this.kind === 'fly') {
      this.p = { x: W * .28, y: H * .45, vy: 0, r: 0 };
      this.cols = []; this.next = 0; this.speed = W * .26;
    } else {
      const a = (-.5 + (Math.random() < .5 ? -1 : 1) * (.15 + Math.random() * .25)) * Math.PI;   // hướng ngẫu nhiên, đi lên
      this.p = { x: W / 2, y: H * .35, vx: Math.cos(a), vy: Math.sin(a), sp: S * .55, r: 0 };
      this.pad = { x: W / 2, w: W * .3 };
    }
  }
  start() {
    this.reset(); this.setScore(0); this.state = 'play'; this.ov.classList.add('hide');
    this.last = performance.now(); cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this.loop);
    if (this.kind === 'fly') this.tap();
  }
  tap() { if (this.kind === 'fly') this.p.vy = -this.H * 1.05; }
  move(e) {
    if (this.kind !== 'paddle' || !this.pad) return;
    const r = this.cv.getBoundingClientRect(); this.pad.tx = Math.max(this.pad.w / 2, Math.min(this.W - this.pad.w / 2, e.clientX - r.left));
  }
  over() {
    this.state = 'over'; cancelAnimationFrame(this.raf);
    const nb = this.score > this.best;
    if (nb) { this.best = this.score; localStorage.setItem(BEST + this.kind, this.best); this.el.querySelector('#mgb').textContent = this.best; }
    this.draw();
    this.showOv(`<div class="mgend">${nb && this.score > 0 ? '🏆 Kỉ lục mới!' : 'Ôi, tiếc quá!'}</div><div>Em được <b>${this.score}</b> điểm</div>`);
  }
  loop(now) {
    if (this.state !== 'play') return;
    let dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
    if (this.pauseT) { this.pauseT = false; dt = 0; }
    this.t += dt;
    if (this.kind === 'fly') this.stepFly(dt); else this.stepPad(dt);
    if (this.state === 'play') { this.draw(); this.raf = requestAnimationFrame(this.loop); }
  }
  stepFly(dt) {
    const p = this.p, W = this.W, H = this.H, s = this.size;
    p.vy += H * 2.9 * dt; p.y += p.vy * dt;
    p.r = Math.max(-.45, Math.min(1.1, p.vy / H * .9));
    const sp = this.speed * (1 + Math.min(.6, this.score * .025));
    this.next -= dt * sp;
    if (this.next <= 0) {
      const gap = H * Math.max(.3, .4 - this.score * .004), m = H * .1;
      this.cols.push({ x: W + 10, gy: m + Math.random() * (H - 2 * m - gap), gap, w: s * 1.05, done: false, wob: Math.random() * 6 });
      this.next = W * .52;
    }
    for (const c of this.cols) {
      c.x -= sp * dt;
      if (!c.done && c.x + c.w < p.x - s * .3) { c.done = true; this.setScore(this.score + 1); }
    }
    this.cols = this.cols.filter(c => c.x + c.w > -20);
    // va chạm (hộp nhỏ hơn hình một chút cho dễ chơi)
    const hr = s * .3;
    if (p.y + hr > H || p.y - hr < -s) return this.over();
    for (const c of this.cols) if (p.x + hr > c.x && p.x - hr < c.x + c.w && (p.y - hr < c.gy || p.y + hr > c.gy + c.gap)) return this.over();
  }
  stepPad(dt) {
    const p = this.p, W = this.W, H = this.H, s = this.size, pad = this.pad, hr = s * .42;
    if (pad.tx != null) pad.x += (pad.tx - pad.x) * Math.min(1, dt * 18);
    const sp = p.sp * (1 + Math.min(1, this.score * .04));
    p.x += p.vx * sp * dt; p.y += p.vy * sp * dt; p.r += dt * 3 * Math.sign(p.vx || 1);
    if (p.x - hr < 0) { p.x = hr; p.vx = Math.abs(p.vx); }
    if (p.x + hr > W) { p.x = W - hr; p.vx = -Math.abs(p.vx); }
    if (p.y - hr < 0) { p.y = hr; p.vy = Math.abs(p.vy); }
    const py = H - s * .45, ph = Math.max(14, s * .22);
    if (p.vy > 0 && p.y + hr >= py && p.y + hr <= py + ph + sp * dt + 4 && Math.abs(p.x - pad.x) <= pad.w / 2 + hr * .6) {
      const k = Math.max(-1, Math.min(1, (p.x - pad.x) / (pad.w / 2)));   // chạm mép thanh thì bật chéo hơn
      const a = -Math.PI / 2 + k * 1.05 + (Math.random() - .5) * .15;
      p.vx = Math.cos(a); p.vy = Math.sin(a); p.y = py - hr;
      this.setScore(this.score + 1); this.flash = .25;
      pad.w = Math.max(W * .17, pad.w * .985);
    }
    if (this.flash) this.flash = Math.max(0, this.flash - dt);
    if (p.y - hr > H) return this.over();
  }
  draw() {
    const c = this.ctx, W = this.W, H = this.H; if (!W) return;
    c.clearRect(0, 0, W, H);
    // nền trời thuỷ tinh
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, 'rgba(196,232,255,.93)'); bg.addColorStop(1, 'rgba(214,255,220,.92)');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 4; i++) { const x = ((i * (W + 120) / 4 + 37 - (this.t || 0) * 9 * (1 + i * .35)) % (W + 120) + W + 120) % (W + 120) - 60, y = H * (.12 + i * .09); this.cloud(x, y, this.S * (.07 + i * .01)); }
    if (this.kind === 'fly') { for (const col of this.cols || []) this.column(col); }
    else this.paddle();
    this.petDraw();
  }
  cloud(x, y, r) { const c = this.ctx; c.beginPath(); c.arc(x, y, r, 0, 7); c.arc(x + r, y - r * .4, r * 1.1, 0, 7); c.arc(x + r * 2, y, r * .9, 0, 7); c.fill(); }
  petDraw() {
    const c = this.ctx, p = this.p, s = this.size; if (!p || !this.img.complete || !this.img.naturalWidth) return;
    const iw = this.img.naturalWidth, ih = this.img.naturalHeight, k = s / Math.max(iw, ih);
    c.save(); c.translate(p.x, p.y); c.rotate(p.r || 0);
    if (this.flash) { c.shadowColor = 'rgba(255,220,80,.9)'; c.shadowBlur = 24; }
    c.drawImage(this.img, -iw * k / 2, -ih * k / 2, iw * k, ih * k); c.restore();
  }
  // cột gỗ thuỷ tinh: trên cắm xuống, dưới mọc lên
  column(col) {
    const c = this.ctx, H = this.H, { x, w, gy, gap } = col;
    const part = (y0, y1, capY) => {
      const g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, 'rgba(150,88,40,.78)'); g.addColorStop(.35, 'rgba(226,160,92,.66)'); g.addColorStop(.6, 'rgba(196,124,62,.7)'); g.addColorStop(1, 'rgba(120,68,30,.82)');
      c.fillStyle = g; this.rr(x, y0, w, y1 - y0, w * .18); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.stroke();
      // vân gỗ
      c.strokeStyle = 'rgba(110,60,25,.25)'; c.lineWidth = 1;
      for (let yy = y0 + 14; yy < y1 - 10; yy += 26) { c.beginPath(); c.moveTo(x + w * .2, yy); c.quadraticCurveTo(x + w * .5, yy + 6 + Math.sin(yy + col.wob) * 3, x + w * .8, yy); c.stroke(); }
      // vệt sáng thuỷ tinh
      c.fillStyle = 'rgba(255,255,255,.45)'; this.rr(x + w * .14, y0 + 6, w * .12, Math.max(0, y1 - y0 - 12), w * .06); c.fill();
      // mũ cột
      const cg = c.createLinearGradient(x, 0, x + w, 0);
      cg.addColorStop(0, 'rgba(120,170,70,.85)'); cg.addColorStop(.5, 'rgba(190,235,120,.8)'); cg.addColorStop(1, 'rgba(90,140,50,.88)');
      c.fillStyle = cg; this.rr(x - w * .12, capY - w * .16, w * 1.24, w * .32, w * .16); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.stroke();
    };
    part(-20, gy, gy - w * .1);
    part(gy + gap, H + 20, gy + gap + w * .1);
  }
  paddle() {
    const c = this.ctx, pad = this.pad, s = this.size, H = this.H; if (!pad) return;
    const y = H - s * .45, h = Math.max(14, s * .22), x = pad.x - pad.w / 2;
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(255,170,220,.9)'); g.addColorStop(1, 'rgba(150,110,255,.85)');
    c.fillStyle = g; this.rr(x, y, pad.w, h, h / 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; this.rr(x + h * .5, y + h * .18, pad.w - h, h * .25, h * .12); c.fill();
  }
  rr(x, y, w, h, r) { const c = this.ctx; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
  close() { this.destroy(); this.onClose && this.onClose(); }
  destroy() {
    if (this.dead) return; this.dead = true; this.state = 'over'; cancelAnimationFrame(this.raf);
    removeEventListener('keydown', this.onKey); document.removeEventListener('visibilitychange', this.vis); this.ro.disconnect(); this.el.remove();
  }
}
