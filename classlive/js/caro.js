// Cờ ca-rô trong lúc chờ: bạn đồng hành của em đấu với một bạn đồng hành khác (máy chơi)
//  - Bàn 3×3: 3 quân thẳng hàng là thắng
//  - Bàn 15×15: 5 quân thẳng hàng (ngang, dọc, chéo) là thắng. Bàn cờ phóng to vừa cả màn hình, có nút toàn màn hình
import { PETS, pet, petImg } from './pets.js';
import { esc } from './ui.js';

const KEY = 'classlive:caro';
const MODES = { 3: { n: 3, k: 3, t: '3×3' }, 15: { n: 15, k: 5, t: '15×15 • 5 quân' } };
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

export class CaroGame {
  constructor(host, petId, onClose) {
    this.onClose = onClose;
    this.me = pet(petId) ? petId : 'tao';
    let sv = {}; try { sv = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    this.size = MODES[sv.size] ? +sv.size : +sv.size === 10 ? 15 : 3;
    this.tally = { w: sv.w || 0, l: sv.l || 0, d: sv.d || 0 };
    this.meFirst = true;
    this.pickFoe();
    this.el = document.createElement('div'); this.el.className = 'mg';
    this.el.innerHTML = `<div class="mgbox glass crbox">
      <div class="mghd"><b>⭕ Cờ ca-rô</b><span class="mgsc" id="crt"></span><button class="btn sm icon ghost" id="crfs" title="Toàn màn hình">⛶</button><button class="btn sm icon ghost" id="mgx" title="Đóng trò chơi">✕</button></div>
      <div class="crbar"><div class="crvs" id="crvs"></div>
        <div class="crmode">${Object.keys(MODES).map(k => `<button class="btn sm" data-size="${k}">${MODES[k].t}</button>`).join('')}<button class="btn sm" id="crfoe" title="Đấu với bạn khác">🔄 Đổi bạn</button></div></div>
      <div class="crmsg" id="crm"></div>
      <div class="crwrap"><div class="crb" id="crb"></div></div>
      <div class="crbot"><button class="btn pri" id="crn">↻ Ván mới</button></div></div>`;
    host.append(this.el);
    this.$ = s => this.el.querySelector(s);
    this.$('#mgx').onclick = () => this.close();
    this.$('#crfs').onclick = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else (document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen() : Promise.reject()).catch(() => {}); };
    this.$('#crn').onclick = () => this.newGame();
    this.$('#crfoe').onclick = () => { this.pickFoe(); this.newGame(); };
    this.el.querySelectorAll('[data-size]').forEach(b => b.onclick = () => { this.size = +b.dataset.size; this.save(); this.newGame(); });
    this.$('#crb').addEventListener('click', e => { const c = e.target.closest('[data-i]'); if (c) this.play(+c.dataset.i); });
    this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(this.$('.crwrap'));
    this.newGame();
  }
  pickFoe() {
    const list = PETS.filter(p => p.id !== this.me && p.id !== this.foe);
    this.foe = list[Math.floor(Math.random() * list.length)].id;
  }
  save() { localStorage.setItem(KEY, JSON.stringify({ size: this.size, ...this.tally })); }
  newGame() {
    const M = MODES[this.size];
    this.n = M.n; this.k = M.k;
    this.b = new Array(this.n * this.n).fill(0);   // 0 trống, 1 em, 2 bạn kia
    this.over = false; this.win = null; this.busy = false;
    this.el.querySelectorAll('[data-size]').forEach(b => b.classList.toggle('pri', +b.dataset.size === this.size));
    const P = pet(this.me), F = pet(this.foe);
    this.$('#crvs').innerHTML = `<span class="crme"><img src="${petImg(this.me)}" alt="">${esc(P.name)} <small>(em)</small></span><b>VS</b><span class="crfo"><img src="${petImg(this.foe)}" alt="">${esc(F.name)}</span>`;
    const b = this.$('#crb'); b.style.setProperty('--n', this.n); b.classList.toggle('big', this.n > 3);
    b.innerHTML = this.b.map((_, i) => `<button class="crc" data-i="${i}" aria-label="Ô ${Math.floor(i / this.n) + 1}-${i % this.n + 1}"></button>`).join('');
    this.drawTally(); this.fit();
    if (this.meFirst) this.say('Em đi trước! Chạm vào một ô để đặt quân.');
    else { this.say(`${esc(F.name)} đi trước…`); this.busy = true; this.later(() => this.ai(), 600); }
    this.meFirst = !this.meFirst;   // ván sau đổi lượt đi trước
  }
  fit() {
    const w = this.$('.crwrap'), b = this.$('#crb'); if (!w || !b) return;
    const s = Math.floor(Math.min(w.clientWidth, w.clientHeight)); if (s > 0) { b.style.width = s + 'px'; b.style.height = s + 'px'; }
  }
  say(t) { this.$('#crm').innerHTML = t; }
  drawTally() { this.$('#crt').innerHTML = `Thắng <b>${this.tally.w}</b> • Thua <b>${this.tally.l}</b> • Hoà <b>${this.tally.d}</b>`; }
  later(f, ms) { clearTimeout(this.tm); this.tm = setTimeout(() => { if (!this.dead) f(); }, ms); }
  put(i, who) {
    this.b[i] = who;
    const c = this.$(`[data-i="${i}"]`);
    c.innerHTML = `<img src="${petImg(who === 1 ? this.me : this.foe)}" alt="">`;
    c.classList.add(who === 1 ? 'p1' : 'p2', 'pop'); c.disabled = true;
    this.el.querySelectorAll('.crc.last').forEach(x => x.classList.remove('last')); c.classList.add('last');
    const line = this.line(i, who);
    if (line) return this.end(who, line);
    if (!this.b.includes(0)) return this.end(0);
    return false;
  }
  play(i) {
    if (this.over || this.busy || this.b[i]) return;
    if (this.put(i, 1)) return;
    this.busy = true; this.say(`${esc(pet(this.foe).name)} đang nghĩ…`);
    this.later(() => this.ai(), 450 + Math.random() * 350);
  }
  ai() {
    if (this.over) return;
    const i = this.n === 3 ? this.ai3() : this.aiBig();
    this.busy = false;
    if (!this.put(i, 2)) this.say('Đến lượt em!');
  }
  // 3×3: thắng được thì thắng, chặn khi cần; thỉnh thoảng đi "ngây thơ" cho em có cơ hội thắng
  ai3() {
    const empty = this.b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    const tryWin = who => empty.find(i => { this.b[i] = who; const w = this.line(i, who); this.b[i] = 0; return !!w; });
    let i = tryWin(2); if (i != null) return i;
    i = tryWin(1); if (i != null && Math.random() < .85) return i;
    if (Math.random() < .3) return empty[Math.floor(Math.random() * empty.length)];
    if (!this.b[4]) return 4;
    const corner = [0, 2, 6, 8].filter(x => !this.b[x]);
    if (corner.length) return corner[Math.floor(Math.random() * corner.length)];
    return empty[Math.floor(Math.random() * empty.length)];
  }
  // 10×10: chấm điểm từng ô trống theo thế công (của mình) và thế thủ (chặn em)
  aiBig() {
    const n = this.n, b = this.b;
    if (!b.some(v => v)) return Math.floor(n / 2) * n + Math.floor(n / 2) - (Math.random() < .5 ? 0 : 1);
    let best = -1, bi = -1;
    for (let i = 0; i < b.length; i++) {
      if (b[i] || !this.near(i)) continue;
      const s = this.score(i, 2) * 1.1 + this.score(i, 1) + Math.random() * 6;
      if (s > best) { best = s; bi = i; }
    }
    return bi >= 0 ? bi : b.indexOf(0);
  }
  near(i) {
    const n = this.n, r = Math.floor(i / n), c = i % n;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && cc >= 0 && rr < n && cc < n && this.b[rr * n + cc]) return true;
    }
    return false;
  }
  score(i, who) {
    const n = this.n, r = Math.floor(i / n), c = i % n, k = this.k;
    let s = 0;
    for (const [dr, dc] of DIRS) {
      let cnt = 1, open = 0;
      for (const sg of [1, -1]) {
        let rr = r + dr * sg, cc = c + dc * sg;
        while (rr >= 0 && cc >= 0 && rr < n && cc < n && this.b[rr * n + cc] === who) { cnt++; rr += dr * sg; cc += dc * sg; }
        if (rr >= 0 && cc >= 0 && rr < n && cc < n && !this.b[rr * n + cc]) open++;
      }
      if (cnt >= k) s += 1e6;
      else if (cnt === k - 1) s += open === 2 ? 5e4 : open ? 4000 : 0;
      else if (cnt === k - 2) s += open === 2 ? 3000 : open ? 200 : 0;
      else if (cnt === k - 3) s += open === 2 ? 120 : open ? 15 : 0;
      else s += open;
    }
    return s;
  }
  // kiểm tra quân vừa đặt có tạo thành hàng k quân không → trả về các ô của hàng
  line(i, who) {
    const n = this.n, r = Math.floor(i / n), c = i % n;
    for (const [dr, dc] of DIRS) {
      const cells = [i];
      for (const sg of [1, -1]) {
        let rr = r + dr * sg, cc = c + dc * sg;
        while (rr >= 0 && cc >= 0 && rr < n && cc < n && this.b[rr * n + cc] === who) { cells.push(rr * n + cc); rr += dr * sg; cc += dc * sg; }
      }
      if (cells.length >= this.k) return cells;
    }
    return null;
  }
  end(who, line) {
    this.over = true; this.busy = false;
    this.el.querySelectorAll('.crc').forEach(c => c.disabled = true);
    (line || []).forEach(i => this.$(`[data-i="${i}"]`).classList.add('win'));
    if (who === 1) { this.tally.w++; this.say('<span class="crwin">🏆 Em thắng rồi! Giỏi quá!</span>'); }
    else if (who === 2) { this.tally.l++; this.say(`<span class="crlose">${esc(pet(this.foe).name)} thắng ván này. Chơi ván mới nhé!</span>`); }
    else { this.tally.d++; this.say('<span>🤝 Hoà rồi! Hết ô để đi.</span>'); }
    this.save(); this.drawTally();
    return true;
  }
  close() { this.destroy(); this.onClose && this.onClose(); }
  destroy() {
    if (this.dead) return; this.dead = true; clearTimeout(this.tm); this.ro.disconnect(); this.el.remove();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
}
