// Bạn đồng hành tiến hoá trong chế độ học sinh tự chơi.
// Mỗi chặng = 20% số câu hỏi trả lời ĐÚNG → lên một cấp (0 … 5).
// Hình tiến hoá: ảnh bạn đồng hành + trang trí: c1 lấp lánh, c2 thêm cánh + nhiều lấp lánh + tấm khiên bay vòng quanh người, c3 thêm vòng nền xanh, c4 vòng cầu vồng, c5 thêm vương miện.
import { esc, h } from './ui.js';
import { pet, petImg } from './pets.js';

export const EVO = [
  { n: 'Sơ sinh', d: 'Bạn đồng hành vừa chào đời' },
  { n: 'Tiến hoá cấp 1', d: 'Những ngôi sao lấp lánh xuất hiện quanh bạn ấy' },
  { n: 'Tiến hoá cấp 2', d: 'Bạn ấy mọc đôi cánh lấp lánh và có tấm khiên thần bay quanh bảo vệ' },
  { n: 'Tiến hoá cấp 3', d: 'Một vòng nền xanh kì diệu toả sáng phía sau bạn ấy' },
  { n: 'Tiến hoá cấp 4', d: 'Vòng nền xanh biến thành vòng cầu vồng rực rỡ' },
  { n: 'Tiến hoá cấp 5', d: 'Bạn ấy được đội vương miện vàng – tiến hoá cao nhất!' }
];
export const MAXEVO = EVO.length - 1;
// số câu đúng cần để đạt cấp k (k = 1…5): làm tròn lên k×20% số câu
export const need = (k, total) => Math.ceil(k * total / 5 - 1e-9);
export const evoStage = (nc, total) => { if (!total) return 0; let k = 0; while (k < MAXEVO && nc >= need(k + 1, total)) k++; return k; };
// tiến độ tới cấp sau: { k, from, to, left, pct }
export function evoNext(nc, total) {
  const k = evoStage(nc, total);
  if (k >= MAXEVO || !total) return { k, left: 0, pct: 1 };
  const from = k ? need(k, total) : 0, to = need(k + 1, total);
  return { k, from, to, left: to - nc, pct: Math.max(0, Math.min(1, (nc - from) / Math.max(1, to - from))) };
}

const WING = `<svg viewBox="0 0 64 56" class="wg"><path d="M4 44C8 18 30 3 60 4c-7 6-6 10-12 14 9 1 8 7 0 10 7 3 3 8-5 9 4 3-1 7-8 6C26 48 14 49 4 44z"/>
  <path d="M10 41C22 30 36 20 54 9M14 43c12-6 24-12 36-19M20 45c9-3 17-7 25-11" class="wl"/></svg>`;
const CROWN = `<svg viewBox="0 0 64 44" class="cr"><path d="M5 38L8 10l13 13L32 3l11 20 13-13 3 28z"/><path d="M6 38h52v5H6z" class="cb"/>
  <circle cx="32" cy="27" r="4.2" class="j1"/><circle cx="18" cy="30" r="3" class="j2"/><circle cx="46" cy="30" r="3" class="j2"/>
  <circle cx="8" cy="9" r="2.6" class="j3"/><circle cx="32" cy="3" r="2.8" class="j3"/><circle cx="56" cy="9" r="2.6" class="j3"/></svg>`;
const SPK = '<i class="sp s1">✦</i><i class="sp s2">✦</i><i class="sp s3">✧</i><i class="sp s4">✦</i>';
const SPK2 = Array.from({ length: 7 }, (_, i) => `<i class="sp t${i + 1}">✦</i>`).join('');
// tấm khiên: quay quanh trục dọc của nhân vật (lúc ra trước, lúc vòng ra sau lưng), kèm vệt sáng quỹ đạo
const SHIELD = `<i class="orb bk"></i><i class="orb ft"></i><span class="khien"><svg viewBox="0 0 64 74"><path d="M32 3c8 6 17 8 27 8 1 28-6 48-27 60C11 59 4 39 5 11c10 0 19-2 27-8z" class="k1"/>
  <path d="M32 11c6 4 13 6 20 6 0 22-5 36-20 46z" class="k2"/><path d="M32 11c-6 4-13 6-20 6 0 22 5 36 20 46z" class="k3"/>
  <path d="M32 21l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3L32 44.6l-9.3 4.9 1.8-10.3-7.5-7.3 10.4-1.5z" class="k4"/><path d="M13 19c5 0 9-1 13-3-4 8-9 14-12 17-1-5-1-9-1-14z" class="k5"/></svg></span>`;

// hình bạn đồng hành ở cấp k; size = cạnh khung (px)
export function evoHTML(petId, k, size = 80, cls = '') {
  k = Math.max(0, Math.min(MAXEVO, k | 0));
  return `<div class="evo e${k} ${cls}" style="--sz:${size}px" title="${esc((pet(petId) || {}).name || '')} – ${esc(EVO[k].n)}">
    ${k === 3 ? '<i class="au"></i><i class="rp"></i><i class="rp r2"></i>' : ''}${k >= 4 ? '<i class="au"></i><i class="rb"></i>' : ''}
    ${k >= 2 ? `<span class="wing l">${WING}</span><span class="wing r">${WING}</span>${SHIELD}${SPK2}` : ''}
    <img src="${petImg(petId)}" alt="">
    ${k >= 5 ? `<span class="crown">${CROWN}</span>` : ''}
    ${k >= 1 ? SPK : ''}</div>`;
}

// sao nhỏ hiện cấp: ★★★☆☆
export const evoStars = k => '<span class="evst">' + Array.from({ length: MAXEVO }, (_, i) => `<i class="${i < k ? 'on' : ''}">★</i>`).join('') + '</span>';

// tiếng chuông vui khi tiến hoá
export function evoSound() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = evoSound.c || (evoSound.c = new A()), t = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(c.destination);
      g.gain.setValueAtTime(0, t + i * .09); g.gain.linearRampToValueAtTime(.16, t + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.001, t + i * .09 + .6);
      o.start(t + i * .09); o.stop(t + i * .09 + .65);
    });
  } catch (e) {}
}

// màn chúc mừng tiến hoá (pháo giấy, bạn đồng hành biến hình); tự đóng sau ms
// tram: { icon, ten } – tới trạm nào của chủ đề cô chọn (không có thì chỉ chúc mừng tiến hoá)
export function celebrateEvo(petId, from, to, ms, onClose, tram) {
  evoSound();
  const conf = Array.from({ length: 36 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${(Math.random() * 1.2).toFixed(2)}s;--c:${['#FFD23F', '#FF7EB3', '#5CC8FF', '#45E0BC', '#B58BFF', '#FFA62B'][i % 6]};--r:${Math.round(Math.random() * 360)}deg"></i>`).join('');
  const el = h(`<div class="evocel"><div class="rays"></div><div class="conf">${conf}</div>
    <div class="glass box">
      ${tram ? `<div class="t tram">${tram.icon} Em đã tới<br><span class="grad">${esc(tram.ten)}!</span></div>` : '<div class="t grad">Chúc mừng em!</div>'}
      <div class="swap"><div class="old">${evoHTML(petId, from, 170)}</div><div class="new">${evoHTML(petId, to, 170)}</div></div>
      <div class="n"><b>${esc((pet(petId) || {}).name || 'Bạn đồng hành')}</b> đã <b class="lv">${esc(EVO[to].n.toLowerCase())}</b></div>
      ${evoStars(to)}
      <div class="evd">✨ ${esc(EVO[to].d)}</div>
      <button class="btn pri lg" id="cg">Tiếp tục ▶</button></div></div>`);
  document.body.append(el);
  let done = false;
  const close = () => { if (done) return; done = true; clearTimeout(t); el.remove(); onClose && onClose(); };
  el.querySelector('#cg').onclick = close;
  const t = setTimeout(close, ms);
  return { close };
}
