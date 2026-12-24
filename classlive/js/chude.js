// Chủ đề cho màn hình theo dõi cả lớp (chế độ học sinh tự chơi).
// '' = Đường đua tiến hoá (mặc định, vẽ trong v-self.js); các chủ đề khác vẽ ở đây, dùng chung một bộ số liệu.
// Thêm chủ đề mới: viết một hàm trả về { draw(list, total), destroy() } rồi khai báo trong CHUDE, thêm ảnh nhỏ img/chude/<id>.webp.
import { esc, h, modal } from './ui.js';
import { shortName, petImg } from './pets.js';
import { evoHTML, evoSound } from './evo.js';

export const CHUDE = [
  { id: '', n: 'Đường đua tiến hoá', d: 'Mặc định: mỗi em một thanh chạy' },
  { id: 'leonui', n: 'Leo lên đỉnh núi', d: 'Cả lớp cùng leo một con đường lên đỉnh', icon: '⛰️',
    tram: ['Chân núi', 'Đồi hoa', 'Rừng thông', 'Thác nước', 'Trại tuyết', 'Đỉnh núi'], chung: 'Cả lớp cùng leo', nhat: 'Người leo núi xuất sắc', make: leoNui },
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
   LEO LÊN ĐỈNH NÚI – cảnh nền là ảnh thuỷ tinh 3D của cô (img/chude/leonui-nen.webp, 1672 × 941);
   DUONG là tim đường trong ảnh, năm mảng = năm chặng 20% (mỗi chặng hết ở gần một biển gỗ, chặng cuối ở chân cột cờ)
   ===================================================================== */
const VW = 1672, VH = 941;
const DUONG = [
  [[715, 897], [850, 862], [980, 840], [1090, 820], [1165, 795], [1120, 772], [1000, 757], [870, 745], [740, 728], [685, 700]],
  [[685, 700], [740, 672], [880, 652], [1050, 640], [1200, 627], [1262, 604]],
  [[1262, 604], [1190, 580], [1040, 556], [880, 532], [700, 508], [560, 482]],
  [[560, 482], [640, 456], [800, 437], [960, 420], [1080, 398], [1092, 378], [1000, 355], [880, 338], [770, 322], [738, 298]],
  [[738, 298], [800, 272], [890, 258], [950, 240], [930, 221], [885, 196]]];
const BIEN = [[602, 657], [1278, 491], [262, 488], [433, 309]];   // tâm bốn biển gỗ
const DAI = DUONG.map(c => c.slice(1).map((b, i) => Math.hypot(b[0] - c[i][0], b[1] - c[i][1])));
function diem(p) {   // vị trí trên đường khi đã đúng p (0…1): trong mỗi chặng đi đều theo độ dài đường
  const t = Math.min(4.99999, Math.max(0, p * 5)), k = Math.floor(t), c = DUONG[k], l = DAI[k];
  let d = (t - k) * l.reduce((a, b) => a + b, 0), i = 0;
  while (i < l.length - 1 && d > l[i]) d -= l[i++];
  const f = Math.min(1, d / l[i]), a = c[i], b = c[i + 1];
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f + 6 };
}
const xaGan = y => .64 + .36 * Math.min(1, Math.max(0, (y - 200) / 640));   // càng lên cao càng nhỏ, giống con đường trong ảnh

function leoNui(host, T) {
  const nen = `${BASE}leonui-nen.webp`;
  const svg = h(`<svg class="tsvg" viewBox="0 0 ${VW} ${VH}" aria-hidden="true"><defs><radialGradient id="nSang"><stop offset="0" stop-color="#FFF7C2"/><stop offset=".35" stop-color="#FFE98A" stop-opacity=".75"/><stop offset="1" stop-color="#FFE98A" stop-opacity="0"/></radialGradient></defs>
    <image href="${nen}" width="${VW}" height="${VH}"/><circle class="sang" cx="902" cy="150" r="190" fill="url(#nSang)"/>
    ${BIEN.map(([x, y], i) => `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#5A3312">${T.tram[i + 1]}</text>`).join('')}
    ${[[800, 58], [845, 80], [470, 470], [1100, 300], [385, 600], [330, 720], [1245, 690], [1000, 200]].map(([x, y], i) => `<path class="lap" style="animation-delay:-${i * .37}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 14}q2 12 14 14-12 2-14 14-2-12-14-14 12-2 14-14z" fill="#fff"/>`).join('')}</svg>`);
  host.style.backgroundImage = `url("${nen}")`; host.classList.add('nenanh');
  const lop = h('<div class="tlop"></div>'); host.append(svg, lop);
  const M = new Map(), C = new Map();   // bạn đồng hành, nhãn nhóm
  function draw(list, total) {
    const w = host.clientWidth, hh = host.clientHeight; if (!w || !hh) return;
    // phủ kín khung; khung quá dẹt / quá cao thì chỉ cắt bớt tới 22%, phần thừa là chính ảnh nền làm mờ
    const s = Math.min(Math.max(w / VW, hh / VH), Math.min(w / VW, hh / VH) * 1.22), ox = (w - VW * s) / 2, oy = (hh - VH * s) / 2;
    Object.assign(svg.style, { left: ox + 'px', top: oy + 'px', width: VW * s + 'px', height: VH * s + 'px' });
    const u = Math.max(list.length > 32 ? 70 : list.length > 18 ? 82 : 104, 34 / s);   // cỡ bạn đồng hành (đơn vị khung vẽ)
    svg.querySelector('.sang').classList.toggle('len', list.some(r => total && r.nc >= total));
    // gom các em đứng sát nhau thành nhóm; em chưa đúng câu nào đứng ở bãi cỏ xuất phát
    const fs = Math.max(w < 600 ? 11 : 13, Math.round(17 * s)); lop.style.setProperty('--fs', fs + 'px');
    const o = list.filter(r => r.nc <= 0), G = [];
    list.filter(r => r.nc > 0).forEach(r => {
      const d = diem(pc(r, total)), v = u * xaGan(d.y), g = G.find(g => Math.hypot(g.x - d.x, g.y - d.y) < v * .75);
      if (g) g.m.push(r); else G.push({ ...d, u: v, m: [r] });
    });
    const cho = new Map(), nhan = []; let vungCho = null;
    if (o.length) {
      // bãi cỏ bên phải chân đường (bên trái là thỏ và mèo trong ảnh), không đè lên đoạn đường đầu
      const v = u * .92, day = Math.min(VH - 12, (hh - oy) / s - 10), X0 = 1215, X1 = Math.min(VW, (w - ox) / s) - v * .6;
      const dong = o.length > 28 ? 4 : o.length > 12 ? 3 : o.length > 5 ? 2 : 1, cot = Math.ceil(o.length / dong), b = Math.min(v * .92, (X1 - X0) / cot);
      o.forEach((r, i) => { const c = i % cot, d = Math.floor(i / cot); cho.set(r.p.id, { x: X0 + (c + (d % 2) * .5) * b, y: day - (dong - 1 - d) * v * .5, z: 60 + d, u: v }); });
      vungCho = { x0: X0 - v * .5, x1: X0 + cot * b, y: day - v * (.9 + (dong - 1) * .5) };
      nhan.push({ k: 'o', x: X0 + (Math.min(cot, o.length) - 1) * b / 2, y: day - v * (1.12 + (dong - 1) * .5), t: o.length > 1 ? `${o.length} bạn chuẩn bị leo` : shortName(o[0].p.name) });
    }
    // nhãn tránh các nhãn đã đặt; ưu tiên chỗ không che bạn đồng hành của nhóm khác
    const cu = [...BIEN.map(([x, y]) => ({ x, y, r: 130 })), ...nhan.map(q => ({ x: q.x, y: q.y, r: 230 }))], deNhan = (g, x, y, rong, cao) => cu.some(q => Math.abs(q.x - x) < (q.r + rong) / 2 && Math.abs(q.y - y) < cao),
      deBan = (g, x, y, rong, cao) => (vungCho && x + rong / 2 > vungCho.x0 && x - rong / 2 < vungCho.x1 && y + cao / 2 > vungCho.y) || G.some(q => q !== g && Math.abs(q.x - x) < (rong + q.u * .7 * Math.min(4, q.m.length)) / 2 && y + cao / 2 > q.y - q.u * (q.m.length > 4 ? 1.3 : .85) && y - cao / 2 < q.y);
    G.forEach(g => {
      const u = g.u, m = g.m.slice(0, 7), n1 = m.length <= 4 ? m.length : 4, n2 = m.length - n1, b = u * .62;
      m.forEach((r, i) => { const tren = i >= n1, c = tren ? i - n1 - (n2 - 1) / 2 : i - (n1 - 1) / 2;
        cho.set(r.p.id, { x: Math.min(VW - u / 2, Math.max(u / 2, g.x + c * b)), y: g.y + (tren ? -u * .42 : 4), z: Math.round(20 + g.y / 20) * 2 - (tren ? 1 : 0), u }); });
      g.m.slice(7).forEach(r => cho.set(r.p.id, { x: g.x, y: g.y, z: 1, an: 1, u }));
      const ten = g.m.length > 3 ? `${shortName(g.m[0].p.name)}, ${shortName(g.m[1].p.name)} +${g.m.length - 2}` : g.m.map(r => shortName(r.p.name)).join(', ');
      const rong = (ten.length * fs * .585 + 22) / s, cao = (fs * 1.4 + 6) / s, dinh = g.y - u * (n2 ? 1.42 : 1.02);
      const kep = x => Math.min(VW + ox / s - rong / 2, Math.max(rong / 2 - ox / s, x)), ben = u * .34 * n1 + rong / 2;
      const thu = [[0, dinh - cao / 2], [0, g.y + 14 + cao / 2], [-ben, g.y - u * .5], [ben, g.y - u * .5], [-rong * .4, dinh - cao / 2], [rong * .4, dinh - cao / 2], [-rong * .4, g.y + 14 + cao / 2], [rong * .4, g.y + 14 + cao / 2]].map(([a, y]) => [kep(g.x + a), y]);
      const at = thu.find(([x, y]) => !deNhan(g, x, y, rong, cao) && !deBan(g, x, y, rong, cao)) || thu.find(([x, y]) => !deNhan(g, x, y, rong, cao));
      if (!at) return;   // chật quá thì bỏ nhãn, tên vẫn có ở bảng bên phải
      cu.push({ x: at[0], y: at[1], r: rong }); nhan.push({ k: g.m[0].p.id, x: at[0], y: at[1], t: ten });
    });
    const seen = new Set();
    list.forEach(r => {
      const q = cho.get(r.p.id), co = Math.round(q.u * s); seen.add(r.p.id);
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
  return `<svg viewBox="0 0 120 58"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}" stop-opacity=".92"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <ellipse cx="60" cy="54.500" rx="55" ry="3.500" fill="#3B3A8C" opacity=".35"/><path d="M3 11q0-2 2-2h18q2 0 2 2v4q0 2-2 2h-7l1 11h-7l-1-11H5q-2 0-2-2z" fill="url(#${g})" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
  <path d="M4 40Q3 26 18 25L34 24Q40 34 58 34 74 34 78 24 104 26 115 36 119 41 115 45H8Q4 45 4 40z" fill="url(#${g})" stroke="#fff" stroke-opacity=".85" stroke-width="1.600"/>
  <path d="M8 36Q8 28 19 27.500L32 27Q38 36 58 36.500 76 36 80 27 100 28 111 36 90 32 76 37 56 43 34 36 18 31 8 36z" fill="url(#${g}s)"/><ellipse cx="17" cy="30.500" rx="5" ry="1.800" fill="#fff" opacity=".9"/><ellipse cx="95" cy="30" rx="6" ry="1.600" fill="#fff" opacity=".9" transform="rotate(12 95 30)"/>
  <path d="M76 24 88 13" stroke="#E6F5FF" stroke-width="4.500" stroke-linecap="round"/><circle cx="113" cy="39.500" r="3" fill="#FFF3B0" stroke="#fff"/>
  ${[27, 93].map(x => `<g class="banh" style="transform-origin:${x}px 45px"><circle cx="${x}" cy="45" r="10.500" fill="#34315E"/><circle cx="${x}" cy="45" r="8.500" fill="none" stroke="#8C88C9" stroke-width="1"/><circle cx="${x}" cy="45" r="5.500" fill="#FFE58A" stroke="#F0B429"/><path d="M${x - 4} 45h8M${x} 41v8" stroke="#D9921A" stroke-width="1.500"/></g>`).join('')}</svg>`; };

// Cảnh nền là ảnh thuỷ tinh 3D của cô (1672 × 941) cắt ba phần: khán đài ở trên, thảm cỏ ở dưới giữ nguyên tỉ lệ;
// mặt đường (duaxe-duong.webp, đã bỏ các vạch) kéo cao ra cho đủ làn, các vạch vẽ lại lên trên.
const XW = 1672, XH = 941, XTREN = 520, XDUOI = 779;
const XBIEN = [247, 590, 793, 997, 1200], CONG = [1458, 334];   // tâm các biển gỗ (Xuất phát, Trạm 1–4) và chữ trên cổng vàng
const XDICH = [1443, 1480];   // vạch đích ở mép trên / mép dưới mặt đường (vạch nghiêng theo phối cảnh)

function duaXe(host, T) {
  const el = h(`<div class="dx"><div class="dxtren"></div><div class="dxduong"><svg class="dxvach" aria-hidden="true"></svg></div><div class="dxduoi"></div></div>`);
  host.append(el);
  const tren = el.querySelector('.dxtren'), duoi = el.querySelector('.dxduoi'), duong = el.querySelector('.dxduong'), vach = el.querySelector('.dxvach');
  [tren, duoi].forEach(e => e.style.backgroundImage = `url("${BASE}duaxe-nen.webp")`); duong.style.backgroundImage = `url("${BASE}duaxe-duong.webp")`;
  tren.innerHTML = XBIEN.map((x, i) => `<span class="dxb">${i ? T.tram[i] : 'Xuất phát'}</span>`).join('') + '<span class="dxcg">ĐÍCH</span>';
  const M = new Map(); let nl = '';
  function draw(list, total) {
    const W = el.clientWidth, HH = el.clientHeight; if (!W || !HH) return;
    const n = Math.max(1, list.length), dong = n > 14, z = W / XW;
    // chia chiều cao: lớp ít em thì hiện nhiều bầu trời, lớp đông thì dành chỗ cho mặt đường
    const ht = Math.round(dong ? Math.min(335 * z, HH * .4) : Math.min(XTREN * z, HH * .46)), hd = Math.round(75 * z), H = HH - ht - hd;
    tren.style.height = ht + 'px'; duoi.style.height = hd + 'px';
    [tren, duoi].forEach(e => e.style.backgroundSize = `${W}px ${XH * z}px`);
    tren.style.backgroundPosition = `0 ${ht - XTREN * z}px`; duoi.style.backgroundPosition = `0 ${-XDUOI * z}px`;
    tren.querySelectorAll('.dxb').forEach((e, i) => { e.style.left = XBIEN[i] * z + 'px'; e.style.top = ht - (XTREN - 427) * z + 'px'; e.style.fontSize = Math.max(9, 23 * z) + 'px'; });
    const cg = tren.querySelector('.dxcg'); cg.style.left = CONG[0] * z + 'px'; cg.style.top = ht - (XTREN - CONG[1]) * z + 'px'; cg.style.fontSize = Math.max(10, 34 * z) + 'px';
    const L = Math.max(4, Math.min(n, Math.floor(H / Math.max(n > 18 ? 40 : 48, H / 10)))), lh = H / L;
    const cw = Math.round(Math.min(lh * (lh < 48 ? 1.95 : 2.4), 170, W * .12)), cot = Math.ceil(n / L);
    // vạch xuất phát lùi vào cho lớp đông có chỗ xếp hàng; các vạch trạm thẳng với biển gỗ
    const xp0 = dong ? [430, 345] : [347, 258], moc = [xp0[0], ...XBIEN.slice(1), XDICH[0]];
    const nghieng = (x, f) => { const t = (x - xp0[0]) / (XDICH[0] - xp0[0]), d = xp0[1] + (XDICH[1] - xp0[1]) * t; return (x + (d - x) * f) * z; };
    const tai = (p, f) => { const t = Math.min(4.99999, Math.max(0, p * 5)), i = Math.floor(t); return nghieng(moc[i] + (moc[i + 1] - moc[i]) * (t - i), f); };
    const fl = k => (k + .82) / L;   // chiều sâu của bánh xe trong làn k
    const kv = [W, H, L, dong].join();
    if (nl !== kv) {
      nl = kv; vach.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const r = 42 * z, ro = Math.max(6, Math.round(H / (r * .8))), o = [];
      const xd = f => tai(1, f);
      for (let i = 0; i < ro; i++) for (let j = 0; j < 2; j++) { const a = i / ro, b = (i + 1) / ro, q = (j - 1) * r; o.push(`<path d="M${xd(a) + q} ${a * H}h${r}L${xd(b) + q + r} ${b * H}h${-r}z" fill="${(i + j) % 2 ? '#fff' : '#2E2C52'}"/>`); }
      vach.innerHTML = Array.from({ length: L - 1 }, (_, i) => `<path d="M0 ${(i + 1) * lh}H${W}" stroke="#fff" stroke-opacity=".6" stroke-width="${Math.max(2, 4 * z)}" stroke-dasharray="${34 * z} ${30 * z}" stroke-linecap="round"/>`).join('')
        + [1, 2, 3, 4].map(k => `<path d="M${tai(k / 5, 0)} 0L${tai(k / 5, 1)} ${H}" stroke="#FFE27A" stroke-width="${Math.max(3, 6 * z)}" stroke-dasharray="1 ${16 * z}" stroke-linecap="round"/>`).join('')
        + `<path d="M${tai(0, 0) - 16 * z} 0h${30 * z}L${tai(0, 1) + 17 * z} ${H}h${-34 * z}z" fill="#fff" opacity=".95"/>` + o.join('');
    }
    tren.classList.toggle('phat', list.some(r => total && r.nc >= total));
    // mỗi em cố giữ làn cũ; làn đã có xe ngay chỗ đó thì sang làn trống gần nhất, hết làn thì xếp nối đuôi
    const lanes = Array.from({ length: L }, () => []), seen = new Set(), kc = cw * 1.03;
    const dat = (r, x, k) => { lanes[k].push(x); return { x, k }; };
    let xp = 0;
    const dem = {}, mot = r => (/\S+( \d+)?$/.exec(r.p.name.trim()) || [r.p.name])[0].slice(0, 10); list.forEach(r => { dem[mot(r)] = (dem[mot(r)] || 0) + 1; });   // tên trên xe: một chữ (giữ số lần chơi lại, VD An 2), trùng tên thì ghi hai chữ
    list.forEach((r, i) => {
      seen.add(r.p.id);
      let m = M.get(r.p.id);
      if (!m) { m = { el: h(`<div class="xe"><div class="khoi"><i></i><i></i><i></i></div><div class="lai"></div>${xeSVG(M.size)}</div>`), ten: h('<div class="xt"><span class="xten"></span></div>'), lan: M.size % L }; el.append(m.el, m.ten); M.set(r.p.id, m); }
      const p = pc(r, total); let q;
      if (p <= 0) {   // lưới xuất phát sau vạch
        const c = Math.floor(xp / L), k = xp % L, x0 = tai(0, fl(k)) - 20 * z, b = cot > 1 ? Math.min(kc, (x0 - cw - 4) / (cot - 1)) : 0;
        q = { x: x0 - c * b, k }; xp++;
      } else {
        const vt = k => p >= 1 ? Math.min(W - 6, tai(1, fl(k)) + 46 * z + cw) : tai(p, fl(k)), uu = Array.from({ length: L }, (_, k) => k).sort((a, b) => Math.abs(a - m.lan % L) - Math.abs(b - m.lan % L) || a - b);
        let k = uu.find(k => lanes[k].every(v => Math.abs(v - vt(k)) >= kc));
        if (k != null) q = dat(r, vt(k), k);
        else {
          let best = null;
          for (const k of uu) { let y = vt(k); for (const v of lanes[k].slice().sort((a, b) => b - a)) if (Math.abs(v - y) < kc) y = v - (p >= 1 ? cw * .3 : kc); if (!best || y - vt(k) > best.l + 1) best = { x: y, l: y - vt(k), k }; }
          q = dat(r, Math.max(cw + 2, best.x), best.k);
        }
        m.lan = q.k;
      }
      const cl = Math.round(cw * .44);
      if (m.k !== r.k || m.cl !== cl || m.pet !== r.p.pet) { m.el.querySelector('.lai').innerHTML = evoHTML(r.p.pet, r.k, cl); m.k = r.k; m.cl = cl; m.pet = r.p.pet; }
      if (m.nc != null && r.nc > m.nc) nhay(m, 'phong', 1700);
      m.nc = r.nc;
      m.el.style.width = m.ten.style.width = cw + 'px'; m.ten.style.height = cw * .483 + 'px'; m.ten.style.fontSize = Math.max(12, Math.round(cw * .125)) + 'px'; m.el.style.zIndex = 10 + q.k * 2;
      m.el.style.transform = m.ten.style.transform = `translate(${q.x - cw}px, ${ht + (q.k + 1) * lh - cw * .483 - Math.max(2, lh * .06)}px)`;
      m.ten.firstChild.textContent = dem[mot(r)] > 1 ? shortName(r.p.name) : mot(r); m.el.title = r.p.name;
      m.el.classList.toggle('off', !r.on); m.ten.classList.toggle('nhat', i === 0 && r.nc > 0);
    });
    don(M, seen);
  }
  return { draw };
}
