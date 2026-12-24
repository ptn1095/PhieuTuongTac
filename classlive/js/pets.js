// Bạn đồng hành của học sinh (trái cây / con vật / hoa thuỷ tinh) và khu vườn chờ vào lớp
import { esc } from './ui.js';
import { loiNoi, loiDoi, NHAY, pick } from './loithoai.js';

const BASE = new URL('../img/', import.meta.url).href;
// z: nơi đi lại – land (trên cạn), water (dưới nước), both (cả hai)
const FRUIT = 'tao Táo|chuoi Chuối|cam Cam|chanh Chanh vàng|dau Dâu tây|nho Nho|duahau Dưa hấu|dua Dứa|xoai Xoài|kiwi Kiwi|dao Đào|le Lê|anhdao Anh đào|bo Bơ|khe Khế|oi Ổi|mit Mít';
const ANIMAL = 'cao Cáo|gau Gấu nâu|sutu Sư tử|ho Hổ|huoucaoco Hươu cao cổ|khi Khỉ|soc Sóc|nhim Nhím|tho Thỏ|capybara:both Capybara|vet Vẹt|chimcanhcut:both Chim cánh cụt|ech:both Ếch|rua:both Rùa|caheo:water Cá heo|caivoi:water Cá voi|bachtuoc:water Bạch tuộc';
const FLOWER = 'huongduong Hoa hướng dương|hoahong Hoa hồng|hoasen Hoa sen|hoamai Hoa mai|hoadao Hoa đào|hoaphuong Hoa phượng|hoasu Hoa sứ|cuchoami Cúc họa mi|hoatulip Hoa tulip|camtucau Cẩm tú cầu|hoalan Lan hồ điệp|boconganh Bồ công anh|hoatuyet Hoa tuyết';
const parse = (s, g, z) => s.split('|').map(x => { const i = x.indexOf(' '), [id, zz] = x.slice(0, i).split(':'); return { id, name: x.slice(i + 1), g, z: zz || z }; });
export const PETS = [...parse(FRUIT, 'fruit', 'both'), ...parse(ANIMAL, 'animal', 'land'), ...parse(FLOWER, 'flower', 'both')];
const BY = Object.fromEntries(PETS.map(p => [p.id, p]));
export const pet = id => BY[id] || null;
export const petImg = id => BASE + 'pets/' + (BY[id] ? id : 'tao') + '.webp';
// biểu tượng nhỏ đứng cạnh tên học sinh
export const petTag = (id, size = 26) => BY[id] ? `<img class="ptag" src="${petImg(id)}" alt="${esc(BY[id].name)}" title="${esc(BY[id].name)}" style="width:${size}px;height:${size}px">` : '';

/* ---------------- Ô chọn bạn đồng hành (trang vào lớp) ---------------- */
export function petPicker(el, value, onPick) {
  let tab = (pet(value) || PETS[0]).g, cur = pet(value) ? value : '';
  const draw = () => {
    const p = pet(cur);
    el.innerHTML = `<div class="pkhead">
        <div class="pkprev">${p ? `<img src="${petImg(p.id)}" alt=""><b>${esc(p.name)}</b>` : '<span>?</span><b class="dim">Chưa chọn</b>'}</div>
        <div class="tabs pktabs"><button type="button" data-t="fruit" class="${tab === 'fruit' ? 'on' : ''}">🍓 Trái cây</button><button type="button" data-t="animal" class="${tab === 'animal' ? 'on' : ''}">🐼 Con vật</button><button type="button" data-t="flower" class="${tab === 'flower' ? 'on' : ''}">🌷 Hoa</button></div></div>
      <div class="pkgrid">${PETS.filter(x => x.g === tab).map(x => `<button type="button" data-p="${x.id}" class="${x.id === cur ? 'on' : ''}" title="${esc(x.name)}"><img src="${petImg(x.id)}" alt="${esc(x.name)}" loading="lazy"></button>`).join('')}</div>`;
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { cur = b.dataset.p; draw(); onPick && onPick(cur); });
  };
  draw();
  return { get value() { return cur; } };
}

/* ---------------- Khu vườn: các bạn đồng hành đi tung tăng ---------------- */
const IW = 1664, IH = 930;   // kích thước ảnh nền vuon.webp
// mép nước theo chiều ngang ảnh (tỉ lệ chiều cao), từ trái sang phải
const SHORE = [.532, .532, .521, .521, .543, .576, .608, .623, .635, .651, .665, .669, .671, .678, .697, .724, .745, .756, .768, .783, .804, .823, .844, .87, .875, .867, .843, .831];
const shore = u => { const x = Math.min(1, Math.max(0, u)) * (SHORE.length - 1), i = Math.floor(x), f = x - i; return SHORE[i] * (1 - f) + SHORE[Math.min(SHORE.length - 1, i + 1)] * f; };
export const shortName = n => {
  const w = String(n || '').trim().split(/\s+/);
  let s = w.length > 2 ? w.slice(-2).join(' ') : w.join(' ');
  if (s.length > 12) s = w[w.length - 1];
  return s.length > 12 ? s.slice(0, 11) + '…' : s;
};

export class Garden {
  constructor(host) {
    this.el = document.createElement('div'); this.el.className = 'garden';
    this.el.innerHTML = '<div class="gbg"></div><div class="gpl"></div>';
    this.el.querySelector('.gbg').style.backgroundImage = `url("${BASE}vuon.webp")`;
    this.pl = this.el.querySelector('.gpl');
    host.prepend(this.el);
    this.sp = new Map(); this.on = true; this.t = performance.now();
    this.ro = new ResizeObserver(() => this.measure()); this.ro.observe(this.el); this.measure();
    this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop);
    this.vis = () => { if (document.hidden) cancelAnimationFrame(this.raf); else if (this.on) { this.t = performance.now(); this.raf = requestAnimationFrame(this.loop); } };
    document.addEventListener('visibilitychange', this.vis);
  }
  measure() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1, s = Math.max(w / IW, h / IH);
    this.g = { w, h, s, ox: (w - IW * s) / 2, oy: (h - IH * s) / 2 };
    const g = this.g; this.u0 = Math.max(0, -g.ox / (IW * g.s)); this.u1 = Math.min(1, (w - g.ox) / (IW * g.s));
    this.v1 = Math.min(1, (h - g.oy) / (IH * g.s));
    this.size = Math.max(46, Math.min(110, Math.min(h * .13, w * .11))) * (this.zoom || 1);   // zoom: vườn nhỏ chỉ có một bạn (trang chủ) thì vẽ to hơn
  }
  // chọn một điểm trong vùng của bạn ấy
  spot(z) {
    const m = Math.min(.3 * (this.u1 - this.u0), this.size * .9 / (IW * this.g.s)), u = this.u0 + m + Math.random() * (this.u1 - this.u0 - 2 * m), sh = shore(u);
    if (z === 'both') z = Math.random() < .55 ? 'land' : 'water';
    if (z === 'water') { const a = Math.min(sh + .08, .9), b = Math.max(a + .02, this.v1 - .03); return { u, v: a + Math.random() * (b - a), w: 1 }; }
    const a = .3, b = sh - .03; return { u, v: a + Math.random() * (b - a), w: 0 };
  }
  // list: [{ key, name, pet, me }]
  update(list) {
    // điện thoại: hiện tối đa 16 bạn (luôn có mình) cho máy chạy nhẹ
    const cap = Math.min(innerWidth, innerHeight) < 600 ? 16 : 60;
    if (list.length > cap) { const me = list.filter(x => x.me); list = [...me, ...list.filter(x => !x.me).slice(0, cap - me.length)]; }
    const keep = new Set();
    for (const x of list) {
      keep.add(x.key);
      let s = this.sp.get(x.key);
      if (s && s.pet !== x.pet) { s.el.remove(); this.sp.delete(x.key); s = null; }
      if (!s) {
        const p = pet(x.pet) || PETS[0], at = this.spot(p.z);
        const el = document.createElement('div'); el.className = 'gpet' + (x.me ? ' me' : '');
        el.innerHTML = `<div class="gsay"></div><div class="gnm">${esc(shortName(x.name))}</div><img src="${petImg(p.id)}" alt="">`;
        this.pl.append(el);
        s = { el, img: el.querySelector('img'), pet: x.pet, z: p.z, ...at, to: null, wait: Math.random() * 1500, sp: .035 + Math.random() * .03, ph: Math.random() * 6, dir: 1, pid: p.id, fly: p.id === 'vet', jt: -1, ctl: 0, tgt: null, say: el.querySelector('.gsay') };
        this.sp.set(x.key, s);
      }
      s.el.classList.toggle('me', !!x.me); s.me = !!x.me;
    }
    for (const [k, s] of this.sp) if (!keep.has(k)) { s.el.remove(); this.sp.delete(k); }
  }
  active(on) { if (on === this.on) return; this.on = on; if (on) { this.t = performance.now(); this.measure(); this.raf = requestAnimationFrame(this.loop); } else cancelAnimationFrame(this.raf); }
  loop(t) {
    if (!this.on) return;
    const dt = Math.min(.1, (t - this.t) / 1000); this.t = t;
    const g = this.g;
    for (const s of this.sp.values()) {
      let moving = false;
      if (s.ctl && t - s.ctl < 9000 && s.tgt) {   // được học sinh dắt đi
        const du = (s.tgt.u - s.u) * IW / IH, dv = s.tgt.v - s.v, d = Math.hypot(du, dv), st = Math.max(.12, d * 3.2) * dt;
        if (d > .004) { const k = Math.min(1, st / d); s.u += (s.tgt.u - s.u) * k; s.v += dv * k; moving = true; if (Math.abs(du) > .002) s.dir = du > 0 ? -1 : 1; }
        s.to = null; s.wait = 1500;
      } else if (s.wait > 0) s.wait -= dt * 1000;
      else {
        if (!s.to) { const t2 = this.spot(s.z); if (s.z !== 'both') t2.w = s.w; s.to = t2; }
        // đổi giữa cạn và nước: đi qua mép nước
        const du = (s.to.u - s.u) * IW / IH, dv = s.to.v - s.v, d = Math.hypot(du, dv), st = s.sp * dt;
        if (d <= st) { s.u = s.to.u; s.v = s.to.v; s.to = null; s.wait = 600 + Math.random() * 2600; }
        else { s.u += (s.to.u - s.u) * st / d; s.v += dv * st / d; moving = true; if (Math.abs(du) > .002) s.dir = du > 0 ? -1 : 1; }
      }
      s.ph += dt * (moving ? 9 : 2.2);
      const water = s.v > shore(s.u) + .04;
      const depth = .78 + .32 * Math.min(1, Math.max(0, (s.v - .25) / .7));
      const sz = this.size * depth * (s.fly ? .95 : 1);
      const hop = s.fly ? 10 + Math.sin(s.ph * .6) * 8 : water ? Math.sin(s.ph) * 2.5 : moving ? Math.abs(Math.sin(s.ph)) * sz * .12 : Math.abs(Math.sin(s.ph)) * 2;
      let jump = 0, sq = 1;
      if (s.jt >= 0) { s.jt += dt; const k = s.jt / .6; if (k >= 1) s.jt = -1; else { jump = Math.sin(Math.PI * k) * sz * .8; sq = k < .12 ? 1 - k * 1.5 : 1 + Math.sin(Math.PI * k) * .08; } }
      const led = s.ctl && t - s.ctl < 9000, wob = led && moving ? Math.sin(s.ph * 1.6) * 12 : moving && !water ? Math.sin(s.ph) * 5 : 0;
      const x = g.ox + s.u * IW * g.s, y = g.oy + s.v * IH * g.s;
      s.el.style.transform = `translate(${x - sz / 2}px, ${y - sz - hop - jump}px)`;
      s.el.style.width = sz + 'px'; s.el.style.zIndex = Math.round(s.v * 1000) + (s.me ? 1000 : 0);
      s.img.style.transform = `scaleX(${s.dir}) rotate(${wob}deg) scale(${2 - sq}, ${sq})`;
      s.el.classList.toggle('swim', water && !s.fly);
    }
    this.chatter(t);
    this.raf = requestAnimationFrame(this.loop);
  }
  // giữ điểm (u, v) trong vùng đi lại của bạn ấy
  clampTo(z, u, v) {
    const m = Math.min(.3 * (this.u1 - this.u0), this.size * .5 / (IW * this.g.s));
    u = Math.min(this.u1 - m, Math.max(this.u0 + m, u));
    const sh = shore(u), lo = z === 'water' ? Math.min(sh + .08, .9) : .3, hi = z === 'land' ? sh - .03 : this.v1 - .03;
    return { u, v: Math.min(Math.max(lo, hi), Math.max(lo, v)) };
  }
  // bạn ở xa (học sinh khác dắt đi) – chỉ màn hình giáo viên dùng
  remote(key, m) {
    const s = this.sp.get(key); if (!s) return;
    if (m.u != null) { s.tgt = this.clampTo(s.z, m.u, m.v); s.ctl = performance.now(); }
    if (m.j === 1) { this.jump(s); if (m.t) this.speak(s, m.t, 1600); } else if (m.j === 2) this.speak(s, m.t || loiDoi(s.pid));
  }
  jump(s) { if (s.jt < 0) s.jt = 0; }
  speak(s, text, ms = 2800) { s.say.textContent = text; s.say.classList.add('on'); s.talk = performance.now() + ms; clearTimeout(s.sayT); s.sayT = setTimeout(() => s.say.classList.remove('on'), ms); }
  // thỉnh thoảng một bạn trong vườn nói một câu (không quá 2 bạn nói cùng lúc)
  chatter(t) {
    if (!this.nextTalk) this.nextTalk = t + 1500;
    if (t < this.nextTalk) return;
    const all = [...this.sp.values()], free = all.filter(s => !(s.talk > t));
    this.nextTalk = t + 2500 + Math.random() * 3000 + Math.max(0, 6 - all.length) * 600;
    if (!free.length || all.length - free.length >= 2) return;
    const s = free.find(x => x.me && Math.random() < .35) || pick(free);
    this.speak(s, loiNoi(s.pid), 3400);
  }
  // học sinh dắt bạn của mình: di chuột / chạm để đi theo, bấm để nhảy, bấm liên tục thì bạn ấy dỗi
  control(host, send) {
    const me = () => [...this.sp.values()].find(s => s.me);
    let clicks = [], sulk = 0, lastSent = 0, lastU = -1, lastV = -1, pend = null, pt = null;
    const toUV = e => { const r = this.el.getBoundingClientRect(), g = this.g; return { u: (e.clientX - r.left - g.ox) / (IW * g.s), v: (e.clientY - r.top - g.oy) / (IH * g.s) + this.size * .35 / (IH * g.s) }; };
    const push = (m, now) => {
      if (!send) return;
      const t = performance.now();
      if (m.j || now || t - lastSent > 900) { lastSent = t; clearTimeout(pt); pend = null; send(m); }
      else { pend = m; clearTimeout(pt); pt = setTimeout(() => { if (pend) { lastSent = performance.now(); send(pend); pend = null; } }, 900 - (t - lastSent)); }
    };
    const move = e => {
      const s = me(); if (!s || e.target.closest('.lbov,.mg,button,a,input')) return;
      const p = this.clampTo(s.z, ...Object.values(toUV(e))); s.tgt = p; s.ctl = performance.now();
      if (Math.abs(p.u - lastU) + Math.abs(p.v - lastV) > .01) { lastU = p.u; lastV = p.v; push({ u: +p.u.toFixed(3), v: +p.v.toFixed(3) }); }
    };
    const down = e => {
      const s = me(); if (!s || e.target.closest('.lbov,.mg,button,a,input')) return;
      move(e);
      const t = performance.now();
      if (t < sulk) return;
      clicks = clicks.filter(x => t - x < 2500); clicks.push(t);
      if (clicks.length > 4) { sulk = t + 3000; clicks = []; const d = loiDoi(s.pid); this.speak(s, d); push({ u: lastU, v: lastV, j: 2, t: d }, true); return; }
      this.jump(s);
      const n = !(s.talk > t) && Math.random() < .3 ? pick(NHAY) : '';
      if (n) this.speak(s, n, 1600);
      push({ u: lastU, v: lastV, j: 1, ...(n ? { t: n } : {}) }, true);
    };
    host.addEventListener('pointermove', move); host.addEventListener('pointerdown', down);
    host.classList.add('gctl');
    this.unctl = () => { host.removeEventListener('pointermove', move); host.removeEventListener('pointerdown', down); clearTimeout(pt); };
  }
  destroy() { this.on = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); document.removeEventListener('visibilitychange', this.vis); this.unctl && this.unctl(); this.el.remove(); }
}
