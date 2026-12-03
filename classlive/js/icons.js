// Biểu tượng kiểu "kính mờ" (glassmorphism) theo ảnh mẫu: khối màu gradient phía sau + tấm kính mờ phía trước
export const GR = {
  sun: ['#FFC531', '#FF5C9A'], sea: ['#3FB6FF', '#2BD9B0'], grape: ['#A06BFF', '#FF6FC4'], lime: ['#6FDC85', '#1DB8CF'],
  fire: ['#FF9F3A', '#FF5C8A'], gold: ['#FFD93D', '#FF9A1F'], sky: ['#5CBDFF', '#7A6BFF'], rose: ['#FF85BF', '#FF4F8E']
};
const G = {
  play: '<path d="M9 6.5v11l9-5.5z" fill="#fff" stroke="none"/>',
  users: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 18.5c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><circle cx="16.5" cy="9" r="2.4"/><path d="M15.5 13.9c2.4-.2 4.3 1.2 5 3.9"/>',
  chart: '<path d="M5 19V12M10 19V7M15 19v-5M20 19V9"/>',
  folder: '<path d="M3.5 7.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M7 13h7"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3.2 2"/>',
  quiz: '<path d="M9.2 9.2a2.9 2.9 0 1 1 4.2 2.6c-.9.5-1.4 1.1-1.4 2.2"/><circle cx="12" cy="17.6" r=".6" fill="#fff"/>',
  trophy: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0z"/><path d="M8 6.5H5.2a3 3 0 0 0 3.1 3.6M16 6.5h2.8a3 3 0 0 1-3.1 3.6M12 13.5v3M8.5 19.5h7"/>',
  upload: '<path d="M12 15.5V5.5M8 9.2l4-4 4 4"/><path d="M5 15.5v2.5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-2.5"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.6 14.6 19.5 19.5M10.5 8v5M8 10.5h5"/>',
  text: '<path d="M5.5 6.5h13M12 6.5v12M9 18.5h6"/>',
  code: '<rect x="4" y="6" width="16" height="12" rx="2.5"/><path d="M8 10.5h2M12 10.5h4M8 14h8"/>',
  pause: '<path d="M9 6.5v11M15 6.5v11"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="#fff"/>',
  eye: '<path d="M2.8 12S6 6 12 6s9.2 6 9.2 6-3.2 6-9.2 6-9.2-6-9.2-6z"/><circle cx="12" cy="12" r="2.6"/>',
  download: '<path d="M12 4.5v10M8 10.8l4 4 4-4"/><path d="M5 16v2.2a1.3 1.3 0 0 0 1.3 1.3h11.4a1.3 1.3 0 0 0 1.3-1.3V16"/>',
  edit: '<path d="M5 19l.8-3.6L15.6 5.6a1.8 1.8 0 0 1 2.6 0l.2.2a1.8 1.8 0 0 1 0 2.6L8.6 18.2z"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  live: '<circle cx="12" cy="12" r="2.4" fill="#fff"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  pin: '<path d="M12 20s-6-5.6-6-10.2a6 6 0 0 1 12 0C18 14.4 12 20 12 20z"/><circle cx="12" cy="9.8" r="2.2"/>',
  chat: '<path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-8l-4 3v-3H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5z"/><circle cx="8.5" cy="11.5" r=".5" fill="#fff"/><circle cx="12" cy="11.5" r=".5" fill="#fff"/><circle cx="15.5" cy="11.5" r=".5" fill="#fff"/>',
  heart: '<path d="M12 19s-7-4.3-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 1.8C19 14.7 12 19 12 19z"/>',
  door: '<path d="M14 4.5H7a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 7 19.5h7"/><path d="M11 12h9.5M17.5 8.5 21 12l-3.5 3.5"/>',
  left: '<path d="M14.5 5.5 8 12l6.5 6.5"/>', right: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  up: '<path d="M6 14.5 12 8.5l6 6"/>', down: '<path d="M6 9.5l6 6 6-6"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l.8 11.2A1.5 1.5 0 0 0 9.3 19.6h5.4a1.5 1.5 0 0 0 1.5-1.4L17 7"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  full: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6"/>',
  book: '<path d="M4.5 5.5h5A2.5 2.5 0 0 1 12 8v11a2 2 0 0 0-2-2H4.5zM19.5 5.5h-5A2.5 2.5 0 0 0 12 8v11a2 2 0 0 1 2-2h5.5z"/>'
};
let n = 0;
// biểu tượng kính lớn (trang trí, thẻ chức năng)
export function glass(name, c = GR.sun, size = 64, shape = 'blob') {
  const id = 'gl' + (++n);
  const back = shape === 'circle' ? '<circle cx="40" cy="26" r="21"/>' : shape === 'tag' ? '<path d="M24 6h28a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8z" transform="rotate(14 40 28)"/>' : '<rect x="20" y="4" width="40" height="40" rx="13"/>';
  return `<svg class="gicon" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
  <defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>
  <filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>
  <clipPath id="${id}c"><rect x="6" y="16" width="42" height="42" rx="13"/></clipPath>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs>
  <g fill="url(#${id}g)">${back}</g>
  <g clip-path="url(#${id}c)"><g fill="url(#${id}g)" filter="url(#${id}b)" opacity=".9">${back}</g><rect x="6" y="16" width="42" height="42" fill="#fff" opacity=".16"/><ellipse cx="22" cy="21" rx="18" ry="6" fill="#fff" opacity=".4"/></g>
  <rect x="6.6" y="16.6" width="40.8" height="40.8" rx="12.5" fill="none" stroke="url(#${id}s)" stroke-width="1.6"/>
  <g transform="translate(9 19) scale(1.5)" fill="none" stroke="#fff" stroke-width="1.9" style="filter:drop-shadow(0 .6px .8px rgba(70,40,140,.55))" stroke-linecap="round" stroke-linejoin="round">${G[name] || G.plus}</g>
  <circle cx="44" cy="54" r="3.2" fill="${c[0]}" opacity=".95"/>
</svg>`;
}
// biểu tượng nét mảnh cho nút
export function ic(name, size = 20) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(G[name] || G.plus).replace(/#fff/g, 'currentColor')}</svg>`;
}
