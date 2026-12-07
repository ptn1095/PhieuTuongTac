// Bạn đồng hành tiến hoá trong chế độ học sinh tự chơi.
// Mỗi chặng = 20% số câu hỏi trả lời ĐÚNG → lên một cấp (0 … 5).
// Hình tiến hoá: ảnh bạn đồng hành + lớp trang trí vẽ bằng SVG (lấp lánh, vầng sáng, đôi cánh, vương miện, hào quang cầu vồng).
import { esc } from './ui.js';
import { pet, petImg } from './pets.js';

export const EVO = [
  { n: 'Bé con', d: 'Bạn đồng hành vừa lên đường' },
  { n: 'Lấp lánh', d: 'Những ngôi sao nhỏ bao quanh' },
  { n: 'Toả sáng', d: 'Vầng sáng xanh kì diệu' },
  { n: 'Có cánh', d: 'Mọc đôi cánh pha lê' },
  { n: 'Hoàng gia', d: 'Đội vương miện vàng' },
  { n: 'Huyền thoại', d: 'Hào quang cầu vồng – đỉnh cao!' }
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

// hình bạn đồng hành ở cấp k; size = cạnh khung (px)
export function evoHTML(petId, k, size = 80, cls = '') {
  k = Math.max(0, Math.min(MAXEVO, k | 0));
  return `<div class="evo e${k} ${cls}" style="--sz:${size}px" title="${esc((pet(petId) || {}).name || '')} – cấp ${k}: ${esc(EVO[k].n)}">
    ${k >= 2 ? '<i class="au"></i>' : ''}${k >= 5 ? '<i class="rb"></i>' : ''}
    ${k >= 3 ? `<span class="wing l">${WING}</span><span class="wing r">${WING}</span>` : ''}
    <img src="${petImg(petId)}" alt="">
    ${k >= 4 ? `<span class="crown">${CROWN}</span>` : ''}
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
