// Chủ đề cho màn hình theo dõi cả lớp (chế độ học sinh tự chơi).
// '' = Đường đua tiến hoá (mặc định, vẽ trong v-self.js); các chủ đề khác vẽ ở đây, dùng chung một bộ số liệu.
// Thêm chủ đề mới: viết một hàm trả về { draw(list, total), destroy() } rồi khai báo trong CHUDE, thêm ảnh nhỏ img/chude/<id>.webp.
import { esc, h, modal } from './ui.js';
import { shortName, petImg } from './pets.js';
import { evoHTML, evoSound } from './evo.js';

export const CHUDE = [
  { id: '', n: 'Đường đua tiến hoá', d: 'Mặc định: mỗi em một thanh chạy' },
  { id: 'leonui', n: 'Leo lên đỉnh núi', d: 'Cả lớp cùng leo một con đường lên đỉnh', icon: '⛰️',
    tram: ['Chân núi', 'Đồi hoa', 'Rừng thông', 'Thác nước', 'Trại tuyết', 'Đỉnh núi'], chung: 'Cả lớp cùng leo', nhat: 'Người leo núi xuất sắc', make: banDo },
  { id: 'daokhobau', n: 'Đảo kho báu', d: 'Mỗi em một chiếc thuyền, chèo tới rương vàng', icon: '🏝️',
    tram: ['Bến cảng', 'Hải đăng', 'Rạn san hô', 'Đảo dừa', 'Vịnh cá heo', 'Đảo kho báu'], chung: 'Cả lớp cùng chèo', nhat: 'Thuyền trưởng xuất sắc', make: banDo },
  { id: 'bangrung', n: 'Băng qua rừng', d: 'Cả lớp theo lối mòn tới làng trên cây', icon: '🌳',
    tram: ['Bìa rừng', 'Cổng rừng', 'Cầu treo', 'Suối đá', 'Thác nước', 'Làng trên cây'], chung: 'Cả lớp cùng đi', nhat: 'Nhà thám hiểm xuất sắc', make: banDo },
  { id: 'vutru', n: 'Khám phá vũ trụ', d: 'Cả lớp bay qua các hành tinh tới trạm vũ trụ', icon: '🚀',
    tram: ['Bệ phóng', 'Mặt Trăng', 'Sao Hoả', 'Sao Mộc', 'Sao Thổ', 'Trạm vũ trụ'], chung: 'Cả lớp cùng bay', nhat: 'Phi hành gia xuất sắc', make: banDo },
  { id: 'duaxe', n: 'Đua xe tốc độ', d: 'Mỗi em một chiếc xe, về đích có bục nhất nhì ba', icon: '🏎️',
    tram: ['Vạch xuất phát', 'Trạm 1', 'Trạm 2', 'Trạm 3', 'Trạm 4', 'Vạch đích'], chung: 'Cả lớp cùng đua', nhat: 'Tay đua xuất sắc', make: duaXe },
  { id: 'lanbien', n: 'Lặn biển sâu', d: 'Cả lớp lặn qua rạn san hô tới cung điện biển', icon: '🐠',
    tram: ['Bờ đá', 'Vùng sứa', 'Tàu đắm', 'Cá hề', 'Rạn san hô', 'Cung điện biển'], chung: 'Cả lớp cùng lặn', nhat: 'Thợ lặn xuất sắc', make: banDo },
  { id: 'keongot', n: 'Xứ sở kẹo ngọt', d: 'Cả lớp theo con đường kẹo tới lâu đài bánh', icon: '🍭',
    tram: ['Cổng kẹo', 'Rừng kẹo mút', 'Cầu kẹo dẻo', 'Suối sô-cô-la', 'Đồi kem', 'Lâu đài bánh'], chung: 'Cả lớp cùng đi', nhat: 'Nhà vô địch xứ kẹo', make: banDo }
];
export const chuDe = id => CHUDE.find(c => c.id === (id || '')) || CHUDE[0];

/* ---------------- Ô chọn chủ đề ---------------- */
const BASE = new URL('../img/chude/', import.meta.url).href;
export const anhChuDe = (id, loai) => `${BASE}${id}-${loai}.webp`;   // ảnh cho máy học sinh (tools/tao_chude_hs.py): mo, day, dich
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
   CÁC CHỦ ĐỀ CẢ LỚP ĐI CHUNG MỘT CON ĐƯỜNG – cảnh nền là ảnh thuỷ tinh 3D của cô (img/chude/<id>-nen.webp, 1672 × 941)
   duong: tim đường trong ảnh, năm mảng = năm chặng 20% (hết chặng ở gần một biển gỗ, chặng cuối ở đích)
   bien: tâm bốn biển gỗ [x, y, cỡ chữ]; sang: chỗ toả sáng khi có em tới đích [x, y, bán kính]; lap: các đốm lấp lánh
   cho: chỗ đứng chờ xuất phát [x trái, x phải, y hàng dưới cùng (mặc định sát mép dưới), x giữa nhóm (mặc định xếp từ trái)]; chuanBi: chữ ở chỗ chờ; thuyen: mỗi em ngồi một chiếc thuyền; xu: đồng vàng bay lên ở đích
   ===================================================================== */
const VW = 1672, VH = 941;
const BANDO = {
  leonui: {
    duong: [
      [[715, 897], [850, 862], [980, 840], [1090, 820], [1165, 795], [1120, 772], [1000, 757], [870, 745], [740, 728], [685, 700]],
      [[685, 700], [740, 672], [880, 652], [1050, 640], [1200, 627], [1262, 604]],
      [[1262, 604], [1190, 580], [1040, 556], [880, 532], [700, 508], [560, 482]],
      [[560, 482], [640, 456], [800, 437], [960, 420], [1080, 398], [1092, 378], [1000, 355], [880, 338], [770, 322], [738, 298]],
      [[738, 298], [800, 272], [890, 258], [950, 240], [930, 221], [885, 196]]],
    bien: [[602, 657, 20], [1278, 491, 20], [262, 488, 20], [433, 309, 20]], sang: [902, 150, 190],
    lap: [[800, 58], [845, 80], [470, 470], [1100, 300], [385, 600], [330, 720], [1245, 690], [1000, 200]],
    cho: [1215, VW], chuanBi: 'bạn chuẩn bị leo'   // bãi cỏ bên phải chân đường (bên trái là thỏ và mèo trong ảnh)
  },
  daokhobau: {
    duong: [
      [[900, 915], [760, 885], [640, 850], [580, 805], [640, 760], [780, 722], [930, 700], [1050, 672], [1095, 638]],
      [[1095, 638], [1050, 600], [930, 580], [800, 568], [680, 548], [620, 518]],
      [[620, 518], [680, 488], [800, 468], [920, 455], [1010, 435], [1030, 412]],
      [[1030, 412], [980, 390], [860, 372], [740, 362], [650, 345], [625, 326]],
      [[625, 326], [680, 302], [780, 290], [890, 276], [960, 258], [965, 240], [900, 222], [840, 205]]],
    bien: [[1258, 735, 24], [457, 555, 21], [1142, 360, 21], [527, 277, 16]], sang: [848, 125, 200],
    lap: [[1020, 520], [300, 760], [880, 660], [1300, 560], [480, 420], [1480, 470], [800, 60], [930, 80], [700, 830]],
    cho: [870, 1190], chuanBi: 'bạn chuẩn bị chèo', thuyen: true, xu: [848, 120]
  },
  bangrung: {
    duong: [
      [[985, 925], [930, 880], [820, 842], [700, 805], [640, 755]],
      [[640, 755], [700, 708], [830, 672], [980, 652], [1090, 625], [1112, 600], [1040, 565], [920, 542], [800, 528], [775, 508]],
      [[775, 508], [840, 480], [930, 455], [1030, 432], [1055, 405]],
      [[1055, 405], [990, 372], [860, 358], [720, 348], [655, 322]],
      [[655, 322], [700, 295], [820, 282], [950, 268], [1032, 242], [990, 215], [910, 198]]],
    bien: [[605, 612, 22], [477, 508, 20], [1160, 383, 20], [547, 241, 19]], sang: [922, 125, 190],
    lap: [[1450, 290], [265, 512], [370, 330], [1340, 500], [700, 60], [1300, 770], [350, 700], [1130, 300], [560, 420]],
    cho: [30, 660, 925, 365], chuanBi: 'bạn chuẩn bị đi'   // bên trái, chỗ cái cổng
  },
  vutru: {
    duong: [
      [[965, 925], [880, 890], [780, 850], [705, 805], [705, 775], [780, 745]],
      [[780, 745], [900, 718], [1020, 690], [1120, 662], [1145, 635], [1100, 600], [960, 572], [820, 558], [700, 540], [630, 515]],
      [[630, 515], [680, 485], [800, 455], [930, 437], [1020, 418], [1045, 400]],
      [[1045, 400], [1000, 375], [880, 352], [760, 338], [655, 318]],
      [[655, 318], [710, 295], [830, 278], [940, 265], [978, 250], [930, 232], [870, 214], [885, 200]]],
    bien: [[547, 697, 24], [478, 460, 21], [1194, 370, 21], [606, 221, 18]], sang: [886, 150, 190],
    lap: [[644, 48], [1295, 90], [146, 415], [1550, 432], [1327, 682], [250, 720], [1040, 480], [320, 300], [1600, 690]],
    cho: [1260, VW, 925], chuanBi: 'bạn chuẩn bị bay'   // mặt trăng bên phải chân đường
  },
  lanbien: {
    duong: [
      [[880, 925], [1000, 895], [1070, 850], [1000, 805], [900, 782]],
      [[900, 782], [800, 768], [700, 756], [590, 735], [550, 705], [610, 675]],
      [[610, 675], [730, 650], [880, 632], [1040, 612], [1130, 590], [1150, 565], [1080, 535], [950, 515], [830, 498], [730, 480], [700, 460], [740, 435], [850, 410], [950, 390], [985, 362]],
      [[985, 362], [930, 338], [800, 322], [680, 308], [580, 285]],
      [[580, 285], [630, 262], [740, 245], [835, 230], [840, 212]]],
    bien: [[1172, 691, 24], [545, 492, 21], [1119, 327, 20], [501, 199, 18]], sang: [838, 165, 190],
    lap: [[1220, 140], [350, 172], [1460, 560], [1325, 680], [226, 730], [1510, 425], [580, 395], [1000, 60], [300, 560]],
    cho: [1260, VW, 925], chuanBi: 'bạn chuẩn bị lặn'   // bãi đá bên phải chân đường
  },
  keongot: {
    duong: [
      [[1010, 925], [930, 875], [830, 835], [740, 800], [695, 765], [770, 725]],
      [[770, 725], [890, 700], [1030, 675], [1115, 645], [1130, 618], [1080, 590], [950, 568], [820, 553], [725, 535]],
      [[725, 535], [740, 508], [840, 480], [950, 455], [1025, 432], [1032, 410]],
      [[1032, 410], [960, 382], [830, 362], [720, 350], [655, 330]],
      [[655, 330], [730, 308], [850, 293], [960, 278], [997, 258], [950, 240], [880, 225]]],
    bien: [[566, 641, 21], [288, 515, 18], [1170, 379, 17.5], [556, 236, 20]], sang: [888, 175, 190],
    lap: [[250, 45], [120, 640], [290, 690], [1380, 120], [1590, 250], [220, 350], [1500, 650], [890, 40], [1240, 240]],
    cho: [1215, VW], chuanBi: 'bạn chuẩn bị đi'   // bãi cỏ bên phải chân đường
  }
};
const xaGan = y => .64 + .36 * Math.min(1, Math.max(0, (y - 200) / 640));   // càng lên cao càng nhỏ, giống con đường trong ảnh
const thuyenSVG = i => { const [a, b] = MAU[i % MAU.length], g = 'th' + (i % MAU.length);
  return `<svg class="thuyen" viewBox="0 0 120 46"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}" stop-opacity=".95"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <ellipse cx="60" cy="40" rx="56" ry="5" fill="#fff" opacity=".6"/><path d="M4 9Q60 21 116 9 112 40 88 41H32Q8 40 4 9z" fill="url(#${g})" stroke="#fff" stroke-opacity=".9" stroke-width="2"/>
  <path d="M4 9Q60 21 116 9L114 16Q60 28 6 16z" fill="#FFE08A" stroke="#F0B429" stroke-width="1"/><path d="M17 25Q22 34 34 35" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"/><ellipse cx="80" cy="29" rx="14" ry="2.500" fill="#fff" opacity=".4"/></svg>`; };

function banDo(host, T) {
  const B = BANDO[T.id], BIEN = B.bien, dai = B.duong.map(c => c.slice(1).map((b, i) => Math.hypot(b[0] - c[i][0], b[1] - c[i][1])));
  const diem = p => {   // vị trí trên đường khi đã đúng p (0…1): trong mỗi chặng đi đều theo độ dài đường
    const t = Math.min(4.99999, Math.max(0, p * 5)), k = Math.floor(t), c = B.duong[k], l = dai[k];
    let d = (t - k) * l.reduce((a, b) => a + b, 0), i = 0;
    while (i < l.length - 1 && d > l[i]) d -= l[i++];
    const f = Math.min(1, d / l[i]), a = c[i], b = c[i + 1];
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f + 6 };
  };
  const nen = `${BASE}${T.id}-nen.webp`;
  const svg = h(`<svg class="tsvg" viewBox="0 0 ${VW} ${VH}" aria-hidden="true"><defs><radialGradient id="nSang"><stop offset="0" stop-color="#FFF7C2"/><stop offset=".35" stop-color="#FFE98A" stop-opacity=".75"/><stop offset="1" stop-color="#FFE98A" stop-opacity="0"/></radialGradient></defs>
    <image href="${nen}" width="${VW}" height="${VH}"/><g class="sang"><circle cx="${B.sang[0]}" cy="${B.sang[1]}" r="${B.sang[2]}" fill="url(#nSang)"/></g>
    ${B.xu ? `<g class="xu">${Array.from({ length: 12 }, (_, i) => `<g style="--x:${Math.round((i - 5.5) * 24)}px;--y:${-70 - (i * 37) % 60}px;animation-delay:-${(i * .53) % 2.4}s"><circle cx="${B.xu[0]}" cy="${B.xu[1]}" r="11" fill="#FFD23F" stroke="#E59A00" stroke-width="3"/><circle cx="${B.xu[0] - 3}" cy="${B.xu[1] - 3}" r="3.500" fill="#FFF7C2"/></g>`).join('')}</g>` : ''}
    ${BIEN.map(([x, y, c], i) => `<text x="${x}" y="${y + c * .36}" text-anchor="middle" font-size="${c}" font-weight="800" fill="#5A3312">${T.tram[i + 1]}</text>`).join('')}
    ${B.lap.map(([x, y], i) => `<path class="lap" style="animation-delay:-${i * .37}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 14}q2 12 14 14-12 2-14 14-2-12-14-14 12-2 14-14z" fill="#fff"/>`).join('')}</svg>`);
  host.style.backgroundImage = `url("${nen}")`; host.classList.add('nenanh');
  const lop = h('<div class="tlop"></div>'); host.append(svg, lop);
  const M = new Map(), C = new Map();   // bạn đồng hành, nhãn nhóm
  function draw(list, total) {
    const w = host.clientWidth, hh = host.clientHeight; if (!w || !hh) return;
    // phủ kín khung; khung quá dẹt / quá cao thì chỉ cắt bớt tới 22%, phần thừa là chính ảnh nền làm mờ
    const s = Math.min(Math.max(w / VW, hh / VH), Math.min(w / VW, hh / VH) * 1.22), ox = (w - VW * s) / 2, oy = (hh - VH * s) / 2;
    Object.assign(svg.style, { left: ox + 'px', top: oy + 'px', width: VW * s + 'px', height: VH * s + 'px' });
    const u = Math.max(list.length > 32 ? 70 : list.length > 18 ? 82 : 104, 34 / s);   // cỡ bạn đồng hành (đơn vị khung vẽ)
    const toi = list.some(r => total && r.nc >= total); svg.querySelectorAll('.sang, .xu').forEach(e => e.classList.toggle('len', toi));
    // gom các em đứng sát nhau thành nhóm; em chưa đúng câu nào đứng ở chỗ chờ xuất phát
    const fs = Math.max(w < 600 ? 11 : 13, Math.round(17 * s)); lop.style.setProperty('--fs', fs + 'px');
    const o = list.filter(r => r.nc <= 0), G = [];
    list.filter(r => r.nc > 0).forEach(r => {
      const d = diem(pc(r, total)), v = u * xaGan(d.y), g = G.find(g => Math.hypot(g.x - d.x, g.y - d.y) < v * .75);
      if (g) g.m.push(r); else G.push({ ...d, u: v, m: [r] });
    });
    const cho = new Map(), nhan = []; let vungCho = null;
    if (o.length) {
      const v = u * .92, day = Math.min(B.cho[2] || VH - 12, (hh - oy) / s - 10), trai = Math.max(B.cho[0], -ox / s) + (B.cho[3] ? v * .5 : 0), X1 = Math.min(B.cho[1], (w - ox) / s) - v * .6;
      const dong = o.length > 28 ? 4 : o.length > 12 ? 3 : o.length > 5 ? 2 : 1, cot = Math.ceil(o.length / dong), b = Math.min(v * .92, (X1 - trai) / cot),
        X0 = B.cho[3] ? Math.max(trai, B.cho[3] - (cot - (dong > 1 ? .5 : 1)) * b / 2) : trai;
      o.forEach((r, i) => { const c = i % cot, d = Math.floor(i / cot); cho.set(r.p.id, { x: X0 + (c + (d % 2) * .5) * b, y: day - (dong - 1 - d) * v * .5, z: 60 + d, u: v }); });
      vungCho = { x0: X0 - v * .5, x1: X0 + cot * b, y: day - v * (.9 + (dong - 1) * .5) };
      nhan.push({ k: 'o', x: X0 + (Math.min(cot, o.length) - 1) * b / 2, y: day - v * (1.12 + (dong - 1) * .5), t: o.length > 1 ? `${o.length} ${B.chuanBi}` : shortName(o[0].p.name) });
    }
    // nhãn tránh các nhãn đã đặt; ưu tiên chỗ không che bạn đồng hành của nhóm khác
    const cu = [...BIEN.map(([x, y]) => ({ x, y, r: 130 })), ...nhan.map(q => ({ x: q.x, y: q.y, r: 230 }))], deNhan = (g, x, y, rong, cao) => y + cao / 2 > (hh - oy) / s || cu.some(q => Math.abs(q.x - x) < (q.r + rong) / 2 && Math.abs(q.y - y) < cao),
      deBan = (g, x, y, rong, cao) => (vungCho && x + rong / 2 > vungCho.x0 && x - rong / 2 < vungCho.x1 && y + cao / 2 > vungCho.y) || G.some(q => q !== g && Math.abs(q.x - x) < (rong + q.u * .7 * Math.min(4, q.m.length)) / 2 && y + cao / 2 > q.y - q.u * (q.m.length > 4 ? 1.3 : .85) && y - cao / 2 < q.y);
    G.forEach(g => {
      const u = g.u, m = g.m.slice(0, 7), n1 = m.length <= 4 ? m.length : 4, n2 = m.length - n1, b = u * (B.thuyen ? .88 : .62);
      m.forEach((r, i) => { const tren = i >= n1, c = tren ? i - n1 - (n2 - 1) / 2 : i - (n1 - 1) / 2;
        cho.set(r.p.id, { x: Math.min(VW - u / 2, Math.max(u / 2, g.x + c * b)), y: g.y + (tren ? -u * (B.thuyen ? .5 : .42) : 4), z: Math.round(20 + g.y / 20) * 2 - (tren ? 1 : 0), u }); });
      g.m.slice(7).forEach(r => cho.set(r.p.id, { x: g.x, y: g.y, z: 1, an: 1, u }));
      if (B.thuyen && g.m.length <= 7) return;   // tên đã ghi trên thuyền
      const ten = B.thuyen ? `+${g.m.length - 7} bạn` : g.m.length > 3 ? `${shortName(g.m[0].p.name)}, ${shortName(g.m[1].p.name)} +${g.m.length - 2}` : g.m.map(r => shortName(r.p.name)).join(', ');
      const rong = (ten.length * fs * .585 + 22) / s, cao = (fs * 1.4 + 6) / s, dinh = g.y - u * (n2 ? 1.42 : 1.02);
      const kep = x => Math.min(VW + ox / s - rong / 2, Math.max(rong / 2 - ox / s, x)), ben = u * .34 * n1 + rong / 2;
      const thu = [[0, dinh - cao / 2], [0, g.y + 14 + cao / 2], [-ben, g.y - u * .5], [ben, g.y - u * .5], [-rong * .4, dinh - cao / 2], [rong * .4, dinh - cao / 2], [-rong * .4, g.y + 14 + cao / 2], [rong * .4, g.y + 14 + cao / 2]].map(([a, y]) => [kep(g.x + a), y]);
      const at = thu.find(([x, y]) => !deNhan(g, x, y, rong, cao) && !deBan(g, x, y, rong, cao)) || thu.find(([x, y]) => !deNhan(g, x, y, rong, cao));
      if (!at) return;   // chật quá thì bỏ nhãn, tên vẫn có ở bảng bên phải
      cu.push({ x: at[0], y: at[1], r: rong }); nhan.push({ k: g.m[0].p.id, x: at[0], y: at[1], t: ten });
    });
    const seen = new Set(), motTen = tenNgan(list);
    list.forEach(r => {
      const q = cho.get(r.p.id), co = Math.round(q.u * s); seen.add(r.p.id);
      let x = M.get(r.p.id);
      if (!x) { x = { el: h(`<div class="tpet${B.thuyen ? ' cothuyen' : ''}"><div></div>${B.thuyen ? thuyenSVG(M.size) + '<span class="xten"></span>' : ''}</div>`) }; lop.append(x.el); M.set(r.p.id, x); }
      if (x.k !== r.k || x.co !== co || x.pet !== r.p.pet) { x.el.firstChild.innerHTML = evoHTML(r.p.pet, r.k, co); x.k = r.k; x.co = co; x.pet = r.p.pet; }
      if (x.nc != null && r.nc > x.nc) nhay(x, 'nhay', 1300);
      x.nc = r.nc;
      x.el.style.transform = `translate(${ox + q.x * s - co / 2}px, ${oy + q.y * s - co}px)`;
      if (B.thuyen) { const e = x.el.lastChild; e.textContent = r.nc <= 0 && o.length > 5 ? '' : motTen(r); e.style.fontSize = Math.max(11, Math.round(co * .185)) + 'px'; x.el.style.width = x.el.style.height = co + 'px'; }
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
// tên ghi trên xe / thuyền: một chữ (giữ số lần chơi lại, VD An 2), trùng tên thì ghi hai chữ
function tenNgan(list) {
  const mot = r => (/\S+( \d+)?$/.exec(r.p.name.trim()) || [r.p.name])[0].slice(0, 10), dem = {};
  list.forEach(r => { dem[mot(r)] = (dem[mot(r)] || 0) + 1; });
  return r => dem[mot(r)] > 1 ? shortName(r.p.name) : mot(r);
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
    const mot = tenNgan(list);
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
      m.ten.firstChild.textContent = mot(r); m.el.title = r.p.name;
      m.el.classList.toggle('off', !r.on); m.ten.classList.toggle('nhat', i === 0 && r.nc > 0);
    });
    don(M, seen);
  }
  return { draw };
}
