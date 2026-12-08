// Đồ dùng chung cho Góc trò chơi
export const $ = (s, g = document) => g.querySelector(s);
export const $$ = (s, g = document) => [...g.querySelectorAll(s)];
export const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const boDau = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
export const chuHoa = s => boDau(s).toUpperCase().replace(/[^A-Z0-9]/g, '');   // "Bàn phím" → "BANPHIM"
export const tron = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const ngauNhien = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const chon = a => a[Math.floor(Math.random() * a.length)];
export const lamTron = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;
export const diem10 = (dung, tong) => tong ? lamTron(10 * dung / tong, 1) : 0;
export const soVN = x => String(x).replace('.', ',');
export function the(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
export const cho = ms => new Promise(r => setTimeout(r, ms));
/** Ảnh (dataURL) hoặc emoji / chữ ngắn → HTML */
export const laChu = h => /[\p{L}\d]/u.test(String(h).replace(/[\u{1F1E6}-\u{1F1FF}]/gu, ''));
export const hinhHTML = (h, cls = '') => /^(data:image|https?:)/.test(h) ? `<img class="${cls}" src="${esc(h)}" alt="">` : `<span class="${cls} ${laChu(h) ? 'chu' : 'emo'}">${esc(h)}</span>`;

/* ===== Âm thanh (tự tạo, không cần tệp) ===== */
let AC = null, TAT = false;
try { TAT = localStorage.getItem('gtc_tatam') === '1'; } catch (e) {}
export const amTat = () => TAT;
export const datAm = v => { TAT = v; try { localStorage.setItem('gtc_tatam', v ? '1' : '0'); } catch (e) {} };
function not(f, t0, dai, loai = 'sine', to = .18) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = loai; o.frequency.setValueAtTime(f, AC.currentTime + t0);
  g.gain.setValueAtTime(0, AC.currentTime + t0); g.gain.linearRampToValueAtTime(to, AC.currentTime + t0 + .01);
  g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + t0 + dai);
  o.connect(g).connect(AC.destination); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + dai + .02);
}
export function am(loai) {
  if (TAT) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
  const B = {
    bam: () => not(660, 0, .08, 'triangle', .12),
    dung: () => { not(784, 0, .12, 'triangle'); not(1047, .1, .22, 'triangle'); },
    sai: () => { not(220, 0, .18, 'sawtooth', .08); not(185, .14, .25, 'sawtooth', .08); },
    tic: () => not(1200, 0, .04, 'square', .05),
    het: () => { not(523, 0, .15); not(392, .15, .15); not(262, .3, .3); },
    thang: () => [523, 659, 784, 1047, 1319].forEach((f, i) => not(f, i * .09, .25, 'triangle', .15)),
    lat: () => not(520, 0, .06, 'triangle', .1)
  };
  (B[loai] || B.bam)();
}

/* ===== Pháo giấy ===== */
export function phaoGiay(n = 90) {
  const c = the('canvas', 'phao'); document.body.append(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d');
  const M = ['#FF7EB6', '#5CE1E6', '#FFD166', '#B388FF', '#8CE99A', '#FF9E7D'];
  const p = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * 200, y: H * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, m: chon(M), a: Math.random() * 6 }));
  let t = 0;
  (function ve() {
    x.clearRect(0, 0, W, H);
    p.forEach(o => { o.vy += .4; o.x += o.vx; o.y += o.vy; o.a += .2; x.save(); x.translate(o.x, o.y); x.rotate(o.a); x.fillStyle = o.m; x.fillRect(-o.r, -o.r / 2, o.r * 2, o.r); x.restore(); });
    if (++t < 140) requestAnimationFrame(ve); else c.remove();
  })();
}

/* ===== Đồng hồ đếm ngược ===== */
export class DongHo {
  constructor(el, giay, hetGio, moiGiay) { this.el = el; this.con = giay; this.tong = giay; this.het = hetGio; this.moi = moiGiay; this.chay(); }
  chay() {
    this.ve(); clearInterval(this.t);
    this.t = setInterval(() => { this.con--; this.ve(); this.moi && this.moi(this.con); if (this.con <= 3 && this.con > 0) am('tic'); if (this.con <= 0) { this.dung(); this.het && this.het(); } }, 1000);
  }
  ve() { if (this.el) { this.el.textContent = '⏱ ' + Math.max(0, this.con); this.el.classList.toggle('gap', this.con <= 5); } }
  them(s) { this.con += s; this.ve(); }
  dung() { clearInterval(this.t); }
}

/* ===== Hộp thoại ===== */
export function hop(html, { rong = 560, dong = true } = {}) {
  const n = the('div', 'man'), h = the('div', 'hop clay', html);
  h.style.maxWidth = rong + 'px';
  n.append(h); document.body.append(n);
  const tat = () => { n.remove(); document.removeEventListener('keydown', phim); };
  const phim = e => { if (e.key === 'Escape' && dong) tat(); };
  document.addEventListener('keydown', phim);
  if (dong) n.addEventListener('mousedown', e => { if (e.target === n) tat(); });
  return { el: h, tat };
}
export function bao(chu, loai = '') {
  const b = the('div', 'bao ' + loai, esc(chu));
  b.style.bottom = (24 + 56 * document.querySelectorAll('.bao').length) + 'px';   // nhiều thông báo thì xếp chồng lên nhau
  document.body.append(b);
  setTimeout(() => b.classList.add('hien'), 10); setTimeout(() => { b.classList.remove('hien'); setTimeout(() => b.remove(), 400); }, 2600);
}
/** Nén ảnh cô tải lên: cạnh dài tối đa `cd` px, JPEG */
export function nenAnh(file, cd = 360) {
  return new Promise((ok, loi) => {
    const r = new FileReader();
    r.onload = () => { const i = new Image(); i.onload = () => {
      const k = Math.min(1, cd / Math.max(i.width, i.height)), c = document.createElement('canvas');
      c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
      ok(c.toDataURL('image/jpeg', .78)); }; i.onerror = loi; i.src = r.result; };
    r.onerror = loi; r.readAsDataURL(file);
  });
}
/** Đọc dòng "a | b | c" (dán từ Excel thì là dấu Tab) */
export const tachDong = t => String(t || '').split(/\r?\n/).map(d => d.trim()).filter(Boolean).map(d => d.split(/\s*[|\t]\s*/).map(x => x.trim()));
