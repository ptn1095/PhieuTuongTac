// Bốn mặt cảm xúc dễ thương cho phiếu khảo sát cuối giờ (1 thất vọng → 4 hứng thú)
const EYE = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5.2" ry="6.4" fill="#3B2A55"/><circle cx="${x + 1.8}" cy="${y - 2.4}" r="2" fill="#fff"/>`;
const STAR = (x, y) => `<path d="M${x} ${y - 10}l3 6.4 7 .9-5.1 4.8 1.3 6.9-6.2-3.4-6.2 3.4 1.3-6.9-5.1-4.8 7-.9z" fill="url(#fst)" stroke="#E08A00" stroke-width="1.4" stroke-linejoin="round"/><circle cx="${x - 2}" cy="${y - 3}" r="1.6" fill="#fff"/>`;
const BLUSH = '<ellipse cx="24" cy="62" rx="8" ry="4.6" fill="#FF8FB1" opacity=".55"/><ellipse cx="76" cy="62" rx="8" ry="4.6" fill="#FF8FB1" opacity=".55"/>';
const FACE = {
  1: `${EYE(35, 47)}${EYE(65, 47)}<path d="M25 39l12-5M75 39l-12-5" stroke="#3B2A55" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M37 72q13-11 26 0" fill="none" stroke="#3B2A55" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M71 55q4 7 0 11q-4-4 0-11z" fill="#7CC8FF"/>`,
  2: `${EYE(35, 46)}${EYE(65, 46)}<path d="M38 69h24" stroke="#3B2A55" stroke-width="3.6" stroke-linecap="round"/>`,
  3: `<path d="M28 47q7-9 14 0M58 47q7-9 14 0" fill="none" stroke="#3B2A55" stroke-width="3.6" stroke-linecap="round"/>${BLUSH}
      <path d="M34 63q16 16 32 0" fill="none" stroke="#3B2A55" stroke-width="3.6" stroke-linecap="round"/>`,
  4: `${STAR(35, 45)}${STAR(65, 45)}${BLUSH}<path d="M33 61q17 0 34 0q-2 17-17 17t-17-17z" fill="#7A2E4E"/><path d="M40 72q10-6 20 0q-4 6-10 6t-10-6z" fill="#FF7A9C"/>`
};
const BG = { 1: ['#D9E6FF', '#8FB2F2'], 2: ['#FFF6C9', '#F5D35A'], 3: ['#FFE9A8', '#FFB938'], 4: ['#FFE3F0', '#FF8FC6'] };
export const LEVELS = [
  { k: 1, n: 'Thất vọng' }, { k: 2, n: 'Bình thường' }, { k: 3, n: 'Vui vẻ' }, { k: 4, n: 'Hứng thú' }
];
export const faceSVG = (k, size = 64) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
  <defs><radialGradient id="fg${k}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="${BG[k][0]}"/><stop offset="1" stop-color="${BG[k][1]}"/></radialGradient>
  <linearGradient id="fst" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE45C"/><stop offset="1" stop-color="#FFA81F"/></linearGradient></defs>
  <circle cx="50" cy="52" r="44" fill="url(#fg${k})"/>
  <ellipse cx="36" cy="24" rx="16" ry="8" fill="#fff" opacity=".55" transform="rotate(-20 36 24)"/>
  ${FACE[k]}</svg>`;
