// Bạn đồng hành của học sinh (trái cây / con vật thuỷ tinh) và khu vườn chờ vào lớp
import { esc } from './ui.js';

const BASE = new URL('../img/', import.meta.url).href;
// z: nơi đi lại – land (trên cạn), water (dưới nước), both (cả hai)
const FRUIT = 'tao Táo|chuoi Chuối|cam Cam|quyt Quýt|chanh Chanh vàng|dau Dâu tây|vietquat Việt quất|mamxoi Mâm xôi|nho Nho|duahau Dưa hấu|dua Dứa|xoai Xoài|dudu Đu đủ|kiwi Kiwi|dao Đào|le Lê|anhdao Anh đào|luu Lựu|thanhlong Thanh long|chanhleo Chanh leo|bo Bơ|duaxiem Dừa|sung Sung|mo Mơ|man Mận|dualuoi Dưa lưới|duachuot Dưa chuột|khe Khế|vai Vải|chomchom Chôm chôm';
const ANIMAL = 'cho Cún con|meo Mèo|tho Thỏ|gautruc Gấu trúc|gau Gấu nâu|cao Cáo|soi Sói|nai Nai|voi Voi|huoucaoco Hươu cao cổ|sutu Sư tử|ho Hổ|baogam Báo đốm|nguavan Ngựa vằn|khi Khỉ|kangaroo Chuột túi|koala Gấu túi|luoi Con lười|nhim Nhím|soc Sóc|chimcanhcut:both Chim cánh cụt|cu Cú mèo|dailang Đại bàng|vet Vẹt|thiennga:water Thiên nga|caheo:water Cá heo|caivoi:water Cá voi|cangua:water Cá ngựa|bachtuoc:water Bạch tuộc|rua:both Rùa|camap:water Cá mập|khunglong Khủng long|ech:both Ếch|kylan Kỳ lân|phuonghoang Phượng hoàng|rong Rồng';
const parse = (s, g, z) => s.split('|').map(x => { const i = x.indexOf(' '), [id, zz] = x.slice(0, i).split(':'); return { id, name: x.slice(i + 1), g, z: zz || z }; });
export const PETS = [...parse(FRUIT, 'fruit', 'both'), ...parse(ANIMAL, 'animal', 'land')];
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
        <div class="tabs pktabs"><button type="button" data-t="fruit" class="${tab === 'fruit' ? 'on' : ''}">🍓 Trái cây</button><button type="button" data-t="animal" class="${tab === 'animal' ? 'on' : ''}">🐼 Con vật</button></div></div>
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
  }
  measure() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1, s = Math.max(w / IW, h / IH);
    this.g = { w, h, s, ox: (w - IW * s) / 2, oy: (h - IH * s) / 2 };
    const g = this.g; this.u0 = Math.max(0, -g.ox / (IW * g.s)); this.u1 = Math.min(1, (w - g.ox) / (IW * g.s));
    this.v1 = Math.min(1, (h - g.oy) / (IH * g.s));
    this.size = Math.max(46, Math.min(110, Math.min(h * .13, w * .11)));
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
    const keep = new Set();
    for (const x of list) {
      keep.add(x.key);
      let s = this.sp.get(x.key);
      if (s && s.pet !== x.pet) { s.el.remove(); this.sp.delete(x.key); s = null; }
      if (!s) {
        const p = pet(x.pet) || PETS[0], at = this.spot(p.z);
        const el = document.createElement('div'); el.className = 'gpet' + (x.me ? ' me' : '');
        el.innerHTML = `<div class="gnm">${esc(shortName(x.name))}</div><img src="${petImg(p.id)}" alt="">`;
        this.pl.append(el);
        s = { el, img: el.querySelector('img'), pet: x.pet, z: p.z, ...at, to: null, wait: Math.random() * 1500, sp: .035 + Math.random() * .03, ph: Math.random() * 6, dir: 1, fly: /dailang|vet|cu|phuonghoang|rong/.test(p.id) };
        this.sp.set(x.key, s);
      }
      s.el.classList.toggle('me', !!x.me);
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
      if (s.wait > 0) s.wait -= dt * 1000;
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
      const x = g.ox + s.u * IW * g.s, y = g.oy + s.v * IH * g.s;
      s.el.style.transform = `translate(${x - sz / 2}px, ${y - sz - hop}px)`;
      s.el.style.width = sz + 'px'; s.el.style.zIndex = Math.round(s.v * 1000);
      s.img.style.transform = `scaleX(${s.dir}) rotate(${moving && !water ? Math.sin(s.ph) * 5 : 0}deg)`;
      s.el.classList.toggle('swim', water && !s.fly);
    }
    this.raf = requestAnimationFrame(this.loop);
  }
  destroy() { this.on = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.el.remove(); }
}
