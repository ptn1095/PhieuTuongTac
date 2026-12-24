// Chủ đề cho màn hình theo dõi cả lớp (chế độ học sinh tự chơi).
// '' = Đường đua tiến hoá (mặc định, vẽ trong v-self.js); các chủ đề khác vẽ ở đây, dùng chung một bộ số liệu.
// Thêm chủ đề mới: viết một hàm trả về { draw(list, total), destroy() } rồi khai báo trong CHUDE, thêm ảnh nhỏ img/chude/<id>.webp.
import { esc, h, modal } from './ui.js';
import { shortName, petImg } from './pets.js';
import { evoHTML, evoSound } from './evo.js';

export const CHUDE = [
  { id: '', n: 'Đường đua tiến hoá', d: 'Mặc định: mỗi em một thanh chạy' },
  { id: 'leonui', n: 'Leo lên đỉnh núi', d: 'Cả lớp cùng leo một con đường lên đỉnh', icon: '⛰️',
    tram: ['Chân núi', 'Rừng thông', 'Suối đá', 'Vách đá', 'Trại tuyết', 'Đỉnh núi'], chung: 'Cả lớp cùng leo', nhat: 'Người leo núi xuất sắc', make: leoNui },
  { id: 'duaxe', n: 'Đua xe tốc độ', d: 'Mỗi em một chiếc xe, về đích có bục nhất nhì ba', icon: '🏎️',
    tram: ['Vạch xuất phát', 'Trạm 1', 'Trạm 2', 'Trạm 3', 'Trạm 4', 'Vạch đích'], chung: 'Cả lớp cùng đua', nhat: 'Tay đua xuất sắc', make: duaXe }
];
export const chuDe = id => CHUDE.find(c => c.id === (id || '')) || CHUDE[0];

/* ---------------- Ô chọn chủ đề ---------------- */
const BASE = new URL('../img/chude/', import.meta.url).href;
export const theChuDe = cur => `<div class="cdgrid">${CHUDE.map(c => `<button type="button" class="cd${c.id === (cur || '') ? ' on' : ''}" data-cd="${c.id}"><img src="${BASE}${c.id || 'macdinh'}.webp" alt=""><b>${esc(c.n)}</b><span>${esc(c.d)}</span></button>`).join('')}</div>`;
export function ganChuDe(root, onPick) {
  root.querySelectorAll('[data-cd]').forEach(b => b.onclick = () => { root.querySelectorAll('[data-cd]').forEach(x => x.classList.toggle('on', x === b)); onPick(b.dataset.cd); });
}
export function hopChuDe(cur, onPick) {
  const m = modal(`<h2 style="font-size:22px">Đổi chủ đề</h2><p class="muted" style="margin:6px 0 14px">Đổi lúc nào cũng được, điểm và tiến độ của các em giữ nguyên.</p>${theChuDe(cur)}
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn" data-close>Đóng</button></div>`);
  ganChuDe(m.el, id => { m.close(); onPick(id); });
}

/* ---------------- Khung chung: cảnh bên trái, bảng tên bên phải ---------------- */
const pc = (r, total) => total ? Math.min(1, r.nc / total) : 0;
export function moChuDe(host, id) {
  const T = chuDe(id);
  const el = h(`<div class="tdua td-${T.id}"><div class="tcanh"><div class="ttit"><span>${T.icon}</span><b>${esc(T.n)}</b></div></div>
    <div class="tbang"><div class="tchung"><div><span>${esc(T.chung)}</span><b></b></div><div class="tb"><i></i></div></div><div class="tds"></div></div></div>`);
  host.append(el);
  const canh = el.querySelector('.tcanh'), ds = el.querySelector('.tds'), S = T.make(canh, T);
  let last = null, fin = null, daMung = false;
  function bang(list, total) {
    const n = list.length, H = ds.clientHeight || 400, hep = el.classList.contains('hep');
    const hai = !hep && H / Math.max(1, n) < 24;   // lớp đông: bảng tên hai cột
    el.classList.toggle('hai', hai);
    ds.style.setProperty('--dh', Math.max(24, Math.min(40, Math.floor(H / Math.max(1, hai ? Math.ceil(n / 2) : n)))) + 'px');
    ds.style.setProperty('--dn', hai ? Math.ceil(n / 2) : n);
    ds.innerHTML = list.map((r, i) => `<div class="tr${r.on ? '' : ' off'}" title="${esc(r.p.name)}${r.p.lop ? ' • ' + esc(r.p.lop) : ''} – ${r.nc} câu đúng, ${r.done ? 'đã xong' : `đang ở câu ${Math.min(total, r.idx + 1)}/${total}`}">
      <span class="rk${i < 3 && r.nc > 0 ? ' r' + (i + 1) : ''}">${i + 1}</span><img src="${petImg(r.p.pet)}" alt=""><b>${esc(shortName(r.p.name))}</b><i>${r.done ? '✓' : ''}</i><em>${r.nc}</em></div>`).join('') || '<div class="empty" style="padding:20px">Chưa có học sinh nào</div>';
  }
  function draw(list, total) {
    last = [list, total];
    const w = el.clientWidth; el.classList.toggle('hep', w > 0 && w < 760);
    bang(list, total);
    const tl = list.length && total ? list.reduce((s, r) => s + r.nc, 0) / (list.length * total) : 0;
    el.querySelector('.tchung b').textContent = Math.round(tl * 100) + '%';
    el.querySelector('.tchung .tb i').style.width = tl * 100 + '%';
    S.draw(list, total);
    // cả lớp làm xong: bục nhất nhì ba (mỗi lượt chỉ hiện một lần)
    const het = list.length > 0 && total > 0 && list.every(r => r.done);
    if (het && !daMung) { daMung = true; mung(list, total); }
    if (!het && daMung) { daMung = false; if (fin) { fin.remove(); fin = null; } }
  }
  function mung(list, total) {
    const top = list.filter(r => r.nc > 0).slice(0, 3); if (!top.length) return;
    const thu = [1, 0, 2].filter(i => top[i]);
    fin = h(`<div class="tfin"><div class="conf">${Array.from({ length: 36 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${Math.random() * 1.6}s;--r:${Math.random() * 360}deg;--c:${['#FFC531', '#FF5C9A', '#3FB6FF', '#2BD9B0', '#A06BFF'][i % 5]}"></i>`).join('')}</div>
      <div class="tfb"><h2>${esc(T.nhat)}</h2><div class="buc">${thu.map(i => `<div class="b${i + 1}">${evoHTML(top[i].p.pet, top[i].k, i ? 84 : 108)}<b>${esc(shortName(top[i].p.name))}</b><small>${top[i].nc}/${total} câu đúng</small><div class="bk">${i + 1}</div></div>`).join('')}</div>
      <button type="button" class="btn">Đóng</button></div></div>`);
    fin.querySelector('.btn').onclick = () => { fin.remove(); fin = null; };
    canh.append(fin); if (!tatTieng()) evoSound();
  }
  const ro = new ResizeObserver(() => { if (last) { draw(...last); } }); ro.observe(el);
  return { T, draw, destroy() { ro.disconnect(); S.destroy && S.destroy(); el.remove(); } };
}

/* ---------------- Âm thanh ---------------- */
export const tatTieng = v => { if (v !== undefined) localStorage.setItem('cl_tattieng', v ? '1' : '0'); return localStorage.getItem('cl_tattieng') === '1'; };
export function tiengTram(id) {
  if (tatTieng()) return;
  if (id === 'duaxe') rumXe(); else evoSound();
}
function rumXe() {   // tiếng xe rú ga
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = rumXe.c || (rumXe.c = new A()), t = c.currentTime, g = c.createGain(), f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1500, t + .7);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09, t + .08); g.gain.setValueAtTime(.09, t + .6); g.gain.exponentialRampToValueAtTime(.001, t + 1.2);
    [1, 1.51].forEach(k => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70 * k, t); o.frequency.exponentialRampToValueAtTime(230 * k, t + .55); o.frequency.exponentialRampToValueAtTime(150 * k, t + 1.2); o.connect(f); o.start(t); o.stop(t + 1.25); });
    f.connect(g); g.connect(c.destination);
  } catch (e) {}
}

/* =====================================================================
   LEO LÊN ĐỈNH NÚI – khung vẽ 1600 × 900, năm đoạn đường zíc-zắc = năm chặng 20%
   ===================================================================== */
const VW = 1600, VH = 900;
const DUONG = [[110, 772], [1390, 700], [300, 560], [1180, 432], [540, 308], [820, 168]];   // chỗ đứng (chân) tại 0, 20, … 100%
function diem(p) {   // vị trí trên đường khi đã đúng p (0…1)
  const t = Math.min(4.99999, Math.max(0, p * 5)), i = Math.floor(t), f = t - i, a = DUONG[i], b = DUONG[i + 1];
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f + Math.sin(f * Math.PI) * 10 };
}
const thong = (x, y, s, tuyet) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="30" ry="7" fill="#1B4B3A" opacity=".25"/><rect x="-6" y="-18" width="12" height="22" rx="4" fill="url(#nThan)"/>
  <path d="M0-74 34-14Q0-4-34-14z" fill="url(#nLa1)"/><path d="M0-98 28-42Q0-32-28-42z" fill="url(#nLa2)"/><path d="M0-120 21-70Q0-61-21-70z" fill="url(#nLa3)"/>
  ${tuyet ? '<path d="M0-120 12-91Q4-84 0-90-5-83-12-91z" fill="#fff"/><path d="M-19-60Q-10-66-3-58 6-66 19-60L14-70H-14z" fill="#fff" opacity=".9"/>' : '<path d="M-8-84Q-3-104 0-110" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/><path d="M-18-28Q-10-50-5-58" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".28"/>'}</g>`;
const da = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0Q-40-24-14-34 10-44 30-22 42-6 32 0z" fill="url(#nDa)"/><path d="M-22-18Q-12-30 4-30" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/></g>`;
const leu = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="52" ry="8" fill="#51709E" opacity=".25"/><path d="M-48 0 0-58 48 0z" fill="${c1}"/><path d="M0-58 48 0H18z" fill="${c2}"/><path d="M0-40 15 0h-30z" fill="#3B3563"/><path d="M-36-8-6-44" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/></g>`;
const may = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 20a30 30 0 0 1 12-58 44 44 0 0 1 80-14 36 36 0 0 1 56 26 24 24 0 0 1 8 46z" fill="url(#nMay)"/></g>`;
const bien = (x, y, t, w) => `<g transform="translate(${x} ${y})"><rect x="-4" y="-46" width="8" height="48" rx="3" fill="#8A5A33"/><rect x="${-w / 2}" y="-78" width="${w}" height="38" rx="12" fill="#6B4222" opacity=".35"/><rect x="${-w / 2}" y="-82" width="${w}" height="38" rx="12" fill="url(#nBien)" stroke="#8A5A33" stroke-width="3"/><text x="0" y="-56" text-anchor="middle" font-size="21" font-weight="800" fill="#4C2C10">${t}</text></g>`;

function leoNui(host, T) {
  const D = DUONG, duong = `M-60 792L${D[0][0]} ${D[0][1] + 6}` + D.slice(1).map((b, i) => `Q${(D[i][0] + b[0]) / 2} ${(D[i][1] + b[1]) / 2 + 26} ${b[0]} ${b[1] + 6}`).join('');
  const svg = h(`<svg class="tsvg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>
    <linearGradient id="nTroi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FA8F5"/><stop offset=".45" stop-color="#A5DBFF"/><stop offset=".75" stop-color="#FFE9C9"/></linearGradient>
    <radialGradient id="nNang"><stop offset="0" stop-color="#FFFBE0"/><stop offset=".25" stop-color="#FFF0A8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF0A8" stop-opacity="0"/></radialGradient>
    <linearGradient id="nXa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FA9E8"/><stop offset="1" stop-color="#CFE3FB"/></linearGradient>
    <linearGradient id="nNui" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C9BD9"/><stop offset=".34" stop-color="#8E8FC4"/><stop offset=".56" stop-color="#8FA987"/><stop offset=".8" stop-color="#6CBF63"/><stop offset="1" stop-color="#54B24F"/></linearGradient>
    <linearGradient id="nToi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2F2E6E" stop-opacity="0"/><stop offset="1" stop-color="#2F2E6E" stop-opacity=".32"/></linearGradient>
    <linearGradient id="nTuyet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#C9DDFB"/></linearGradient>
    <linearGradient id="nCo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6E05C"/><stop offset="1" stop-color="#4FB548"/></linearGradient>
    <linearGradient id="nDuong" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF7E3"/><stop offset="1" stop-color="#F3CE8E"/></linearGradient>
    <linearGradient id="nThan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B9773F"/><stop offset="1" stop-color="#7A4722"/></linearGradient>
    ${[['nLa1', '#2FA36B', '#14694F'], ['nLa2', '#43BE79', '#1C7D5A'], ['nLa3', '#63D88D', '#2A966A']].map(([i, a, b]) => `<linearGradient id="${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
    <linearGradient id="nDa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9DDF2"/><stop offset="1" stop-color="#8086B0"/></linearGradient>
    <linearGradient id="nMay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#DCEBFF"/></linearGradient>
    <linearGradient id="nBien" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE5AE"/><stop offset="1" stop-color="#F2B765"/></linearGradient>
    <linearGradient id="nSuoi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8FBFF"/><stop offset="1" stop-color="#4FC3F2"/></linearGradient>
    <linearGradient id="nCoDo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF5C7A"/><stop offset="1" stop-color="#FF9A3F"/></linearGradient></defs>
    <rect x="-1600" y="-1200" width="4800" height="2200" fill="#4FA8F5"/><rect x="-1600" y="0" width="4800" height="900" fill="url(#nTroi)"/>
    <circle cx="1330" cy="140" r="230" fill="url(#nNang)"/><circle cx="1330" cy="140" r="52" fill="#FFF6C8"/>
    <g class="mtroi">${may(260, 130, 1.1)}${may(1180, 250, .7)}</g><g class="mtroi m2">${may(1500, 330, .9)}${may(60, 330, .8)}</g>
    <path d="M-1600 900V560L-900 420-500 560-200 380 60 520 300 360 560 540 1120 480 1360 340 1600 500 1900 390 2300 540 3200 420V900z" fill="url(#nXa)" opacity=".8"/>
    <path d="M-420 900C-180 760-60 700 60 640L170 520 300 470 400 350 480 300 590 190 690 150 780 62Q820 30 860 66L960 170 1050 230 1130 330 1270 400 1390 540 1520 610C1660 700 1800 760 2020 900z" fill="url(#nNui)"/>
    <path d="M820 44 860 66 960 170 1050 230 1130 330 1270 400 1390 540 1520 610C1660 700 1800 760 2020 900H1180L1090 700 1130 560 990 430 1010 300 880 190z" fill="url(#nToi)"/>
    <path d="M300 470 400 350 430 420 380 520zM560 520 660 400 700 480 640 600zM760 640 850 520 900 600 850 700z" fill="#fff" opacity=".1"/>
    <path d="M400 350 480 300 590 190 690 150 780 62Q820 30 860 66L960 170 1050 230 1130 330 1070 318 1020 372 950 318 890 384 820 330 750 396 690 336 620 392 560 340 490 384 460 338z" fill="url(#nTuyet)"/>
    <path d="M820 44 860 66 960 170 1050 230 1130 330 1070 318 1020 372 950 318 930 240z" fill="#8FB1EC" opacity=".35"/>
    <path d="M-1600 1200V800Q-900 700-300 760 100 700 420 760 900 830 1300 730 1600 680 2100 760 2700 700 3200 780V1200z" fill="url(#nCo)"/>
    <path d="M286 590Q240 640 300 690 350 740 240 800 150 850 210 930" fill="none" stroke="url(#nSuoi)" stroke-width="34" stroke-linecap="round"/><path class="chay" d="M286 590Q240 640 300 690 350 740 240 800 150 850 210 930" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="22 34" opacity=".8"/>
    <path d="${duong}" fill="none" stroke="#5B4B7A" stroke-opacity=".28" stroke-width="42" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 7)"/>
    <path d="${duong}" fill="none" stroke="#C98F4E" stroke-width="38" stroke-linejoin="round" stroke-linecap="round"/><path d="${duong}" fill="none" stroke="url(#nDuong)" stroke-width="29" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${duong}" fill="none" stroke="#D9A45F" stroke-width="3" stroke-dasharray="3 20" stroke-linecap="round"/>
    ${thong(1500, 690, 1)}${thong(1580, 735, 1.25)}${thong(1450, 655, .8)}${thong(1290, 640, .75)}${thong(1690, 700, 1.1)}${thong(1240, 610, .6)}${thong(-60, 720, 1.2)}${thong(30, 690, .9)}${thong(-170, 760, 1.4)}
    ${da(150, 560, 1)}${da(215, 585, .7)}${da(420, 640, .6)}${da(1300, 440, 1.1)}${da(1235, 400, .75)}${da(1080, 350, .5)}
    ${leu(420, 312, .85, '#FF9A3F', '#F0683C')}${leu(350, 372, .65, '#5CC8FF', '#3B8BFF')}${thong(650, 236, .42, 1)}${thong(1000, 268, .45, 1)}${thong(700, 275, .38, 1)}
    ${thong(1760, 850, 1.6)}${thong(-260, 870, 1.7)}
    ${bien(1470, 744, 'Rừng thông', 142)}${bien(190, 640, 'Suối đá', 106)}${bien(1310, 508, 'Vách đá', 106)}${bien(400, 256, 'Trại tuyết', 126)}
    <g class="co" transform="translate(884 168)"><rect x="-4" y="-104" width="8" height="106" rx="4" fill="#8A5A33"/><circle cx="0" cy="-106" r="7" fill="#FFD23F"/><path class="cobay" d="M4-98Q30-112 56-98T108-98V-54Q82-40 56-54T4-54z" fill="url(#nCoDo)"/><path d="M50-90l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#FFF3B0"/></g>
    <g fill="#FF8FC7">${[[620, 850], [980, 872], [1220, 812], [760, 818]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle cx="-6" r="6"/><circle cx="6" r="6"/><circle cy="-6" r="6"/><circle cy="6" r="6"/><circle r="4.5" fill="#FFE46B"/></g>`).join('')}</g></svg>`);
  const lop = h('<div class="tlop"></div>'); host.append(svg, lop);
  const M = new Map(), C = new Map();   // bạn đồng hành, nhãn nhóm
  function draw(list, total) {
    const w = host.clientWidth, hh = host.clientHeight; if (!w || !hh) return;
    const s = Math.min(w / VW, hh / VH), ox = (w - VW * s) / 2, oy = (hh - VH * s) / 2;
    const u = Math.max(list.length > 32 ? 58 : list.length > 18 ? 68 : 80, 30 / s);   // cỡ bạn đồng hành (đơn vị khung vẽ)
    svg.querySelector('.co').classList.toggle('len', list.some(r => total && r.nc >= total));
    // gom các em đứng sát nhau thành nhóm; em chưa đúng câu nào đứng ở bãi cỏ xuất phát
    const fs = Math.max(w < 600 ? 11 : 13, Math.round(17 * s)); lop.style.setProperty('--fs', fs + 'px');
    const o = list.filter(r => r.nc <= 0), G = [];
    list.filter(r => r.nc > 0).forEach(r => {
      const d = diem(pc(r, total)), g = G.find(g => Math.hypot(g.x - d.x, g.y - d.y) < u * .8);
      if (g) g.m.push(r); else G.push({ ...d, m: [r], dinh: r.nc >= total });
    });
    const cho = new Map(), nhan = [];
    if (o.length) {
      const dong = o.length > 30 ? 3 : o.length > 10 ? 2 : 1, cot = Math.ceil(o.length / dong), b = Math.min(u * .92, 1400 / cot);
      o.forEach((r, i) => { const c = i % cot, d = Math.floor(i / cot); cho.set(r.p.id, { x: 80 + (c + (d % 2) * .5) * b, y: VH - 14 - (dong - 1 - d) * u * .5, z: 60 + d }); });
      if (o.length > 1) nhan.push({ k: 'o', x: 80 + (cot + .8) * b + 50, y: VH - 36, t: `${o.length} bạn chuẩn bị leo` });
      else nhan.push({ k: 'o', x: 80, y: VH - 14 - u * 1.12, t: shortName(o[0].p.name) });
    }
    // nhãn tránh các nhãn đã đặt; ưu tiên chỗ không che bạn đồng hành của nhóm khác
    const cu = [], deNhan = (g, x, y, rong, cao) => cu.some(q => Math.abs(q.x - x) < (q.r + rong) / 2 && Math.abs(q.y - y) < cao),
      deBan = (g, x, y, rong, cao) => G.some(q => q !== g && Math.abs(q.x - x) < (rong + u * .7 * Math.min(4, q.m.length)) / 2 && y + cao / 2 > q.y - u * (q.m.length > 4 ? 1.3 : .85) && y - cao / 2 < q.y);
    G.forEach(g => {
      const m = g.m.slice(0, 7), n1 = m.length <= 4 ? m.length : 4, n2 = m.length - n1, b = u * .62;
      m.forEach((r, i) => { const tren = i >= n1, c = tren ? i - n1 - (n2 - 1) / 2 : i - (n1 - 1) / 2;
        cho.set(r.p.id, { x: Math.min(VW - u / 2, Math.max(u / 2, g.x + c * b)), y: g.y + (tren ? -u * .42 : 4), z: Math.round(20 + g.y / 20) * 2 - (tren ? 1 : 0) }); });
      g.m.slice(7).forEach(r => cho.set(r.p.id, { x: g.x, y: g.y, z: 1, an: 1 }));
      const ten = g.m.length > 3 ? `${shortName(g.m[0].p.name)}, ${shortName(g.m[1].p.name)} +${g.m.length - 2}` : g.m.map(r => shortName(r.p.name)).join(', ');
      const rong = (ten.length * fs * .585 + 22) / s, cao = (fs * 1.4 + 6) / s, dinh = g.y - u * (n2 ? 1.42 : 1.02);
      const kep = x => Math.min(VW + ox / s - rong / 2, Math.max(rong / 2 - ox / s, x)), ben = u * .34 * n1 + rong / 2;
      const thu = [[0, dinh - cao / 2], [0, g.y + 14 + cao / 2], [-ben, g.y - u * .5], [ben, g.y - u * .5], [-rong * .4, dinh - cao / 2], [rong * .4, dinh - cao / 2], [-rong * .4, g.y + 14 + cao / 2], [rong * .4, g.y + 14 + cao / 2]].map(([a, y]) => [kep(g.x + a), y]);
      const at = thu.find(([x, y]) => !deNhan(g, x, y, rong, cao) && !deBan(g, x, y, rong, cao)) || thu.find(([x, y]) => !deNhan(g, x, y, rong, cao));
      if (!at) return;   // chật quá thì bỏ nhãn, tên vẫn có ở bảng bên phải
      cu.push({ x: at[0], y: at[1], r: rong }); nhan.push({ k: g.m[0].p.id, x: at[0], y: at[1], t: ten });
    });
    const co = Math.round(u * s), seen = new Set();
    list.forEach(r => {
      const q = cho.get(r.p.id); seen.add(r.p.id);
      let x = M.get(r.p.id);
      if (!x) { x = { el: h('<div class="tpet"><div></div></div>') }; lop.append(x.el); M.set(r.p.id, x); }
      if (x.k !== r.k || x.co !== co || x.pet !== r.p.pet) { x.el.firstChild.innerHTML = evoHTML(r.p.pet, r.k, co); x.k = r.k; x.co = co; x.pet = r.p.pet; }
      if (x.nc != null && r.nc > x.nc) nhay(x, 'nhay', 1300);
      x.nc = r.nc;
      x.el.style.transform = `translate(${ox + q.x * s - co / 2}px, ${oy + q.y * s - co}px)`;
      x.el.style.zIndex = q.z; x.el.classList.toggle('off', !r.on); x.el.classList.toggle('an', !!q.an);
    });
    don(M, seen);
    const kn = new Set();
    nhan.forEach(q => { kn.add(q.k); let e = C.get(q.k); if (!e) { e = { el: h('<div class="tten"><span></span></div>') }; lop.append(e.el); C.set(q.k, e); }
      e.el.firstChild.textContent = q.t; e.el.style.transform = `translate(${ox + q.x * s}px, ${oy + q.y * s}px)`; });
    don(C, kn);
  }
  return { draw };
}
function nhay(x, c, ms) { x.el.classList.remove(c); void x.el.offsetWidth; x.el.classList.add(c); clearTimeout(x.t); x.t = setTimeout(() => x.el.classList.remove(c), ms); }
function don(M, seen) { for (const [id, x] of M) if (!seen.has(id)) { x.el.remove(); if (x.ten) x.ten.remove(); M.delete(id); } }

/* =====================================================================
   ĐUA XE TỐC ĐỘ – mỗi em một xe; lớp đông thì nhiều xe chung làn, cùng điểm xếp nối đuôi
   ===================================================================== */
const MAU = [['#FF6B8B', '#D92B5A'], ['#4FB4FF', '#1F6FE0'], ['#FFCB3D', '#F08A1C'], ['#4FDC9B', '#149B72'], ['#B98BFF', '#7643E0'], ['#FF9A5C', '#E0522A'], ['#5CE0E6', '#1793B8'], ['#FF8AD0', '#D43A9A']];
const xeSVG = i => { const [a, b] = MAU[i % MAU.length], g = 'xe' + (i % MAU.length);
  return `<svg viewBox="0 0 120 58"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <ellipse cx="60" cy="54" rx="54" ry="4" fill="#1B1838" opacity=".35"/><path d="M3 12h20v6H3zM10 18h6v10h-6z" fill="${b}"/>
  <path d="M4 40Q3 26 18 25L34 24Q40 34 58 34 74 34 78 24 104 26 115 36 119 41 115 45H8Q4 45 4 40z" fill="url(#${g})"/><path d="M12 30Q20 28 30 28.500M84 28.500Q98 30 107 36" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>
  <path d="M76 24 88 14" stroke="#CFE8FF" stroke-width="4" stroke-linecap="round"/><path d="M109 38h7v4h-8z" fill="#FFF3B0"/>
  ${[27, 93].map(x => `<g class="banh" style="transform-origin:${x}px 45px"><circle cx="${x}" cy="45" r="10.500" fill="#26233F"/><circle cx="${x}" cy="45" r="5.500" fill="#E9ECFA"/><path d="M${x - 5} 45h10M${x} 40v10" stroke="#8E94BD" stroke-width="2"/></g>`).join('')}</svg>`; };
function khanDai() {   // khán đài đầy khán giả
  const mau = ['#FF7EA5', '#FFD23F', '#5CC8FF', '#8CE99A', '#C79BFF', '#FF9A5C', '#fff'], n = [];
  for (let d = 0; d < 3; d++) for (let i = 0; i < 50; i++) { const x = i * 16 + (d % 2) * 8 + 8, y = 20 + d * 15; n.push(`<g class="kg" style="animation-delay:-${((i * 7 + d * 5) % 12) / 10}s"><path d="M${x - 6} ${y + 14}q0-9 6-9t6 9z" fill="${mau[(i * 5 + d * 3) % 7]}"/><circle cx="${x}" cy="${y}" r="4.600" fill="${['#FFD9B8', '#F2BE94', '#FFE3C9'][(i + d) % 3]}"/></g>`); }
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="80" viewBox="0 0 800 80"><rect width="800" height="80" fill="#8C95D6"/><path d="M0 34h800v15H0z" fill="#7D86CB"/><path d="M0 49h800v31H0z" fill="#6F78C0"/>${n.join('')}<rect y="66" width="800" height="14" fill="#fff"/>${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 40}" y="66" width="20" height="14" fill="#FF5C7A"/>`).join('')}</svg>`)}`;
}

function duaXe(host, T) {
  const el = h(`<div class="dx"><div class="dxtroi"></div><div class="dxkd" style="background-image:url('${khanDai()}')"></div>
    <div class="dxduong"><div class="dxlan"></div><div class="dxbd"></div>${[1, 2, 3, 4].map(k => `<div class="dxcong" data-k="${k}"><span>${T.tram[k]}</span></div>`).join('')}<div class="dxdich"><span>🏁 ĐÍCH</span></div></div><div class="dxco"></div></div>`);
  host.append(el);
  const duong = el.querySelector('.dxduong'), lan = el.querySelector('.dxlan'), bd = el.querySelector('.dxbd'), dich = el.querySelector('.dxdich');
  const M = new Map(); let nl = 0;
  function draw(list, total) {
    const W = duong.clientWidth, H = duong.clientHeight; if (!W || !H) return;
    const n = Math.max(1, list.length), L = Math.max(4, Math.min(n, Math.floor(H / 48))), lh = H / L;
    const cw = Math.round(Math.min(lh * 1.95, 150, W * .12)), cot = Math.ceil(n / L);
    if (nl !== L) { lan.innerHTML = Array.from({ length: L - 1 }, (_, i) => `<i style="top:${(i + 1) / L * 100}%"></i>`).join(''); nl = L; }
    const x0 = Math.round(Math.min(W * .26, cw * 1.08 * cot + 12)), x1 = W - Math.round(cw * 1.5) - 8, tai = p => x0 + (x1 - x0) * p;
    bd.style.left = x0 + 'px'; dich.style.left = x1 + 'px'; dich.classList.toggle('phat', list.some(r => total && r.nc >= total));
    el.querySelectorAll('.dxcong').forEach(c => c.style.left = tai(c.dataset.k / 5) + 'px');
    // mỗi em cố giữ làn cũ; làn đã có xe ngay chỗ đó thì sang làn trống gần nhất, hết làn thì xếp nối đuôi
    const lanes = Array.from({ length: L }, () => []), seen = new Set(), kc = cw * 1.03;
    const dat = (r, x, k) => { lanes[k].push(x); return { x, k }; };
    let xp = 0;
    const dem = {}, mot = r => (/\S+( \d+)?$/.exec(r.p.name.trim()) || [r.p.name])[0].slice(0, 10); list.forEach(r => { dem[mot(r)] = (dem[mot(r)] || 0) + 1; });   // tên trên xe: một chữ (giữ số lần chơi lại, VD An 2), trùng tên thì ghi hai chữ
    list.forEach((r, i) => {
      seen.add(r.p.id);
      let m = M.get(r.p.id);
      if (!m) { m = { el: h(`<div class="xe"><div class="khoi"><i></i><i></i><i></i></div><div class="lai"></div>${xeSVG(M.size)}</div>`), ten: h('<div class="xt"><span class="xten"></span></div>'), lan: M.size % L }; duong.append(m.el, m.ten); M.set(r.p.id, m); }
      const p = pc(r, total); let q;
      if (p <= 0) {   // lưới xuất phát sau vạch
        const c = Math.floor(xp / L), b = cot > 1 ? Math.min(kc, (x0 - cw - 6) / (cot - 1)) : 0;
        q = { x: x0 - 6 - c * b, k: xp % L }; xp++;
      } else {
        const x = p >= 1 ? x1 + cw + 8 : tai(p), uu = Array.from({ length: L }, (_, k) => k).sort((a, b) => Math.abs(a - m.lan % L) - Math.abs(b - m.lan % L) || a - b);
        let k = uu.find(k => lanes[k].every(v => Math.abs(v - x) >= kc));
        if (k != null) q = dat(r, x, k);
        else {
          let best = null;
          for (const k of uu) { let y = x; for (const v of lanes[k].slice().sort((a, b) => b - a)) if (Math.abs(v - y) < kc) y = v - (p >= 1 ? cw * .3 : kc); if (!best || y > best.x + 1) best = { x: y, k }; }
          q = dat(r, Math.max(cw + 2, best.x), best.k);
        }
        m.lan = q.k;
      }
      const cl = Math.round(cw * .44);
      if (m.k !== r.k || m.cl !== cl || m.pet !== r.p.pet) { m.el.querySelector('.lai').innerHTML = evoHTML(r.p.pet, r.k, cl); m.k = r.k; m.cl = cl; m.pet = r.p.pet; }
      if (m.nc != null && r.nc > m.nc) nhay(m, 'phong', 1700);
      m.nc = r.nc;
      m.el.style.width = m.ten.style.width = cw + 'px'; m.ten.style.height = cw * .483 + 'px'; m.ten.style.fontSize = Math.max(12, Math.round(cw * .125)) + 'px'; m.el.style.zIndex = 10 + q.k * 2;
      m.el.style.transform = m.ten.style.transform = `translate(${q.x - cw}px, ${(q.k + 1) * lh - cw * .483 - Math.max(2, lh * .06)}px)`;
      m.ten.firstChild.textContent = dem[mot(r)] > 1 ? shortName(r.p.name) : mot(r); m.el.title = r.p.name;
      m.el.classList.toggle('off', !r.on); m.ten.classList.toggle('nhat', i === 0 && r.nc > 0);
    });
    don(M, seen);
  }
  return { draw };
}
