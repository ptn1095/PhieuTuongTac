// Ngân hàng câu hỏi – Cô Thùy Tin
// Kho sẵn: nganhang/kho/*.json (tự gom từ bài giảng zoom, phiếu, ClassLive + câu soạn sẵn; dựng bằng tools/build_nganhang.mjs).
// Câu cô thêm / sửa / ẩn / đánh dấu ⭐ lưu trên máy và lên Google Sheet nhận điểm (trang tính NoiDungTroChoi, mã "nganhang-cua-co").
import { $, $$, esc, hop, bao, the } from '../../trochoi/js/chung.js';
import { MUC, MUC_TH, LOAI, KHOI, LET, bo, sach, maCau, loiCau, docTep, tuChu } from './doc.js';
import { ANH, napAnhKho, taiAnhMay, themAnh, doiAnhCau, anhHTML, anhCuaCau, dayAnh, taiGoi } from './anh.js';
import { taoDe, xuatWord, xuatExcel, sangClassLive, sangTroChoi, sangPhieu } from './xuat.js';

const URL_MAC_DINH = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec';
const KEY_GV = 'coThuyTin_gv', KEY_CO = 'nh_cua_co', KEY_LOC = 'nh_loc', ID_SHEET = 'nganhang-cua-co';
const docLS = (k, md) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? md; } catch (e) { return md; } };
const ghiLS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const DMUC = window.DanhMuc; DMUC.ganCSS();   // môn, khối, bài cô tự thêm (dùng chung mọi trang)
// môn, khối để chọn: có sẵn + cô thêm + đang có câu hỏi
const cacMon = () => [...new Set(DMUC.dsMon().concat(CO.cau.map(c => c.mon)))];
const cacKhoi = () => DMUC.xepKhoi(KHOI.concat('cd', DMUC.khoiThem(), CO.cau.map(c => c.khoi)));
const khoiLoc = mon => DMUC.xepKhoi(DMUC.khoiThem(mon).concat(TAT.filter(c => !mon || c.mon === mon).map(c => c.khoi)));
export const tenMuc = (m, khoi) => (+khoi && +khoi <= 5 ? MUC_TH[m] + ' – ' : '') + MUC[m];

let GV = docLS(KEY_GV, null);
const URL_GS = () => (GV && GV.url) || URL_MAC_DINH;
const app = $('#app');

let KHO = [];                                   // câu có sẵn
let CO = { cau: [], sua: {}, an: [], sao: [], t: 0 };   // phần của cô
let TAT = [];                                   // tất cả câu đang dùng (sau khi áp sửa / ẩn)
let LOC = Object.assign({ mon: 'Tin học', khoi: '', bai: '', muc: [], loai: [], sao: false, nguon: '', tim: '', an: false }, docLS(KEY_LOC, {}));
const CHON = new Set(JSON.parse(sessionStorage.getItem('nh_chon') || '[]'));
let soHien = 50, trangThai = '';

/* ===================== Dữ liệu ===================== */
async function taiKho() {
  const ds = await fetch('kho/danhsach.json', { cache: 'no-cache' }).then(r => r.json());
  const phan = await Promise.all(ds.kho.map(k => fetch('kho/' + k.file, { cache: 'no-cache' }).then(r => r.json()).then(a => a.map(c => ({ ...c, mon: k.mon, khoi: k.khoi })))));
  KHO = phan.flat();
  napAnhKho(ds.anh);
}
async function taiCuaCo() {
  const may = docLS(KEY_CO, null);
  if (may) CO = { ...CO, ...may };
  try {
    const d = await fetch(URL_GS() + '?action=nddoc&id=' + ID_SHEET, { cache: 'no-store' }).then(r => r.json());
    const b = d.ok && d.bo && d.bo[0];
    if (b && b.nd && (b.nd.t || 0) > (CO.t || 0)) { CO = { ...CO, ...b.nd }; ghiLS(KEY_CO, CO); trangThai = 'ok'; }
    else if (b) trangThai = may && (may.t || 0) > (b.nd.t || 0) ? 'cho' : 'ok';
    else trangThai = may && may.cau && (may.cau.length || Object.keys(may.sua || {}).length) ? 'cho' : '';
  } catch (e) { trangThai = may ? 'cho' : ''; }
}
function gop() {
  const an = new Set(CO.an), sua = CO.sua || {};
  TAT = KHO.map(c => sua[c.id] ? { ...sua[c.id], id: c.id, ng: c.ng, daSua: true, an: an.has(c.id) } : (an.has(c.id) ? { ...c, an: true } : c))
    .concat(CO.cau.map(c => ({ ...c, cuaCo: true })));
}
const saoSet = () => new Set(CO.sao);

let henLuu = null;
function luu() {
  CO.t = Date.now(); ghiLS(KEY_CO, CO); gop();
  clearTimeout(henLuu);
  if (!GV || !GV.mk) { trangThai = 'cho'; veTrangThai(); return; }
  trangThai = 'dang'; veTrangThai();
  henLuu = setTimeout(async () => {
    try {
      // ảnh mới → gói ảnh riêng trên Sheet (dòng chính chỉ giữ mã ảnh)
      const daCo = new Set((CO.goi || []).flatMap(g => g.anh));
      const can = CO.cau.concat(Object.values(CO.sua || {})).flatMap(anhCuaCau);
      const moi = await dayAnh(can, daCo, async g => {
        const d = await fetch(URL_GS(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: GV.mk, id: 'nganhang-anh-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tro: 'nganhang-anh', ten: 'Ảnh câu hỏi (máy tự ghi)', nd: JSON.stringify(g) }) }).then(r => r.json());
        if (!d.ok) throw new Error(d.loi || 'Chưa lưu được ảnh');
        return d.id;
      });
      if (moi.length) { CO.goi = (CO.goi || []).concat(moi); ghiLS(KEY_CO, CO); }
      const d = await fetch(URL_GS(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: GV.mk, id: ID_SHEET, tro: 'nganhang', ten: 'Ngân hàng câu hỏi của cô', nd: JSON.stringify(CO) }) }).then(r => r.json());
      trangThai = d.ok ? 'ok' : 'cho';
      if (!d.ok) bao(d.loi || 'Chưa lưu được lên Google Sheet.', 'loi');
    } catch (e) { trangThai = 'cho'; }
    veTrangThai();
  }, 1200);
}
function veTrangThai() {
  const el = $('#trangThai'); if (!el) return;
  const T = { ok: ['ok', '☁️ Đã lưu lên Google Sheet'], dang: ['', '⏳ Đang lưu…'], cho: ['cho', GV ? '⚠️ Mới lưu trên máy này' : '💾 Lưu trên máy này – cô đăng nhập để lưu lên Google Sheet'], '': ['', ''] }[trangThai] || ['', ''];
  el.className = 'trang-thai ' + T[0]; el.textContent = T[1];
}

/* ===================== Lọc ===================== */
function locCau(boQuaBai) {
  const sao = saoSet(), tk = bo(LOC.tim);
  return TAT.filter(c => (!c.an || LOC.an) && (!LOC.mon || c.mon === LOC.mon) && (!LOC.khoi || c.khoi === LOC.khoi)
    && (boQuaBai || !LOC.bai || baiCua(c) === LOC.bai) && (!LOC.muc.length || LOC.muc.includes(c.muc)) && (!LOC.loai.length || LOC.loai.includes(c.loai))
    && (!LOC.sao || sao.has(c.id)) && (!LOC.nguon || (LOC.nguon === 'co' ? c.cuaCo || c.daSua : c.ng === LOC.nguon))
    && (!tk || bo([c.q, c.bai, ...(c.o || []), ...(c.y || []).map(x => x.t), ...(c.cap || []).flat(), ...(c.da || []).flat(), c.why].join(' ')).includes(tk)));
}
const cacBai = (mon, khoi, kemTrong = true) => {
  const m = new Map();
  TAT.forEach(c => { if ((!mon || c.mon === mon) && (!khoi || c.khoi === khoi) && !c.an) m.set(baiCua(c), (m.get(baiCua(c)) || 0) + 1); });
  if (kemTrong) DMUC.dsBai(mon, khoi).forEach(b => { if (![...m.keys()].some(x => bo(x) === bo(b))) m.set(b, 0); });   // bài cô thêm, chưa có câu
  return [...m.entries()];
};
const baiCua = c => c.bai || 'Chưa ghi bài';
const ghiLoc = () => ghiLS(KEY_LOC, { ...LOC, tim: '' });

/* ===================== Giao diện ===================== */
function dauTrang() {
  return `<header class="dau"><div class="thanh clay">
    <a class="logo" href="./"><div class="bieu emo">🏦</div><div><h1>Ngân hàng <span>câu hỏi</span></h1><p>Tin học • Công nghệ • Tiểu học & THCS</p></div></a>
    <div class="dk">
      <span id="trangThai" class="trang-thai"></span>
      <a class="nut nho" href="../cothuytools/">🧰 CoThuyTools</a>
      <button class="nut nho" id="nutCo">${GV ? '✅ Cô đã đăng nhập' : '🔑 Cô đăng nhập'}</button>
    </div></div></header>`;
}
function ve() {
  document.body.classList.toggle('co-chon', CHON.size > 0);
  app.innerHTML = dauTrang() + `<main>
    <div class="thanh-cong-cu">
      <div class="tim-o"><input class="o-nhap" id="tim" placeholder="Tìm câu hỏi theo từ khoá…" value="${esc(LOC.tim)}"></div>
      <button class="nut chinh" id="nhap">📥 Nhập câu hỏi (Excel, Word, PDF)</button>
      <button class="nut xanh" id="them">➕ Thêm câu</button>
      <button class="nut tim" id="taoDe">📋 Tạo đề kiểm tra</button>
      ${window.ThungRac ? `<a class="nut" href="${ThungRac.link('cauhoi')}" title="Xem, lấy lại câu đã xoá">${ThungRac.icon(24)} Thùng rác</a>` : ''}
    </div>
    <div class="bo-cuc">
      <aside class="loc clay" id="loc"></aside>
      <section><div class="dem" id="dem"></div><div class="ds-cau" id="ds"></div></section>
    </div></main><div id="chon"></div>`;
  $('#nutCo').onclick = () => GV ? dangXuat() : dangNhap();
  $('#nhap').onclick = hopNhap;
  $('#them').onclick = () => hopSua(null);
  $('#taoDe').onclick = hopTaoDe;
  let h; $('#tim').oninput = e => { clearTimeout(h); h = setTimeout(() => { LOC.tim = e.target.value; soHien = 50; veDS(); }, 200); };
  veLoc(); veDS(); veTrangThai();
}
function veLoc() {
  if (LOC.mon && !cacMon().includes(LOC.mon)) LOC.mon = 'Tin học';
  if (LOC.khoi && !khoiLoc(LOC.mon).includes(LOC.khoi)) LOC.khoi = '';
  const bai = cacBai(LOC.mon, LOC.khoi);
  if (LOC.bai && !bai.some(([b]) => b === LOC.bai)) LOC.bai = '';
  const chip = (nhom, k, ten, on, cls = '') => `<button class="chip ${cls}" data-${nhom}="${esc(k)}" aria-pressed="${on}">${ten}</button>`;
  $('#loc').innerHTML = `<h3>📚 Môn</h3><div class="nhom-chip">${cacMon().map(m => chip('mon', m, esc(m), LOC.mon === m)).join('')}<button class="chip dm-nut" data-them="mon">＋ Thêm môn</button></div>
    <h3>🏫 Khối</h3><div class="nhom-chip">${chip('khoi', '', 'Tất cả', !LOC.khoi)}${khoiLoc(LOC.mon).map(k => chip('khoi', k, k === 'cd' ? 'Chuyên đề' : esc(k), LOC.khoi === k)).join('')}<button class="chip dm-nut" data-them="khoi">＋ Thêm khối</button></div>
    <h3>📖 Bài</h3><select class="o-nhap" id="chonBai"><option value="">Tất cả các bài (${bai.length})</option>${bai.map(([b, n]) => `<option value="${esc(b)}" ${b === LOC.bai ? 'selected' : ''}>${esc(b)} (${n})</option>`).join('')}</select><div class="nhom-chip" style="margin-top:7px"><button class="chip dm-nut" data-them="bai">＋ Thêm bài</button></div>
    <h3>🎯 Mức độ</h3><div class="nhom-chip">${Object.keys(MUC).map(m => chip('muc', m, (+LOC.khoi && +LOC.khoi <= 5 ? MUC_TH[m] + ' ' : '') + MUC[m], LOC.muc.includes(m), m.toLowerCase())).join('')}</div>
    <h3>🧩 Dạng câu</h3><div class="nhom-chip">${Object.entries(LOAI).map(([k, t]) => chip('loai', k, t, LOC.loai.includes(k))).join('')}</div>
    <h3>⭐ Khác</h3><div class="nhom-chip">${chip('sao', '1', '⭐ Câu hay', LOC.sao)}${chip('an', '1', '🙈 Câu đã ẩn', LOC.an)}</div>
    <select class="o-nhap" id="chonNguon"><option value="">Mọi nguồn</option>${['co|Cô thêm / đã sửa', 'Soạn sẵn|Soạn sẵn theo SGK', 'Bài giảng zoom|Từ bài giảng zoom', 'Phiếu bài tập|Từ phiếu bài tập', 'ClassLive|Từ ClassLive'].map(x => { const [k, t] = x.split('|'); return `<option value="${k}" ${LOC.nguon === k ? 'selected' : ''}>${t}</option>`; }).join('')}</select>
    <button class="nut nho mo" id="boLoc">↺ Bỏ lọc</button>
    <div class="ghi">Tải mẫu: <a href="mau/mau-ngan-hang-cau-hoi.xlsx" download>Excel</a> • <a href="mau/mau-ngan-hang-cau-hoi.docx" download>Word</a> • <a href="#" id="xemHD">Cách soạn</a></div>`;
  const doi = () => { soHien = 50; ghiLoc(); veLoc(); veDS(); };
  $$('[data-mon]').forEach(b => b.onclick = () => { LOC.mon = b.dataset.mon; LOC.bai = ''; if (LOC.khoi && !khoiLoc(LOC.mon).includes(LOC.khoi)) LOC.khoi = ''; doi(); });
  $$('[data-them]', $('#loc')).forEach(b => b.onclick = () => DMUC.mo({ loai: b.dataset.them, mon: LOC.mon, khoi: LOC.khoi, xong: r => { LOC.mon = r.mon; LOC.khoi = r.khoi; LOC.bai = r.bai; doi(); bao('Đã thêm. Cô bấm ➕ Thêm câu hoặc 📥 Nhập câu hỏi để đưa câu vào.'); } }));
  $$('[data-khoi]').forEach(b => b.onclick = () => { LOC.khoi = b.dataset.khoi; LOC.bai = ''; doi(); });
  $$('[data-muc]').forEach(b => b.onclick = () => { const m = b.dataset.muc; LOC.muc = LOC.muc.includes(m) ? LOC.muc.filter(x => x !== m) : LOC.muc.concat(m); doi(); });
  $$('[data-loai]').forEach(b => b.onclick = () => { const m = b.dataset.loai; LOC.loai = LOC.loai.includes(m) ? LOC.loai.filter(x => x !== m) : LOC.loai.concat(m); doi(); });
  $$('[data-sao]').forEach(b => b.onclick = () => { LOC.sao = !LOC.sao; doi(); });
  $$('[data-an]').forEach(b => b.onclick = () => { LOC.an = !LOC.an; doi(); });
  $('#chonBai').onchange = e => { LOC.bai = e.target.value; doi(); };
  $('#chonNguon').onchange = e => { LOC.nguon = e.target.value; doi(); };
  $('#boLoc').onclick = () => { LOC = { ...LOC, khoi: '', bai: '', muc: [], loai: [], sao: false, nguon: '', an: false, tim: '' }; $('#tim').value = ''; doi(); };
  $('#xemHD').onclick = e => { e.preventDefault(); hopHuongDan(); };
}

export function cauHTML(c, { sao = false, nut = true } = {}) {
  const k = c.khoi;
  const the = `<div class="the"><span class="nhan-nho">${esc(c.mon)} ${k === 'cd' ? '• Chuyên đề' : k}</span><span class="nhan-nho">${esc(c.bai || 'Chưa ghi bài')}</span>
    <span class="nhan-nho m${c.muc}">${esc(tenMuc(c.muc, k))}</span><span class="nhan-nho l">${LOAI[c.loai]}</span>
    ${c.cuaCo ? '<span class="nhan-nho co">Cô thêm</span>' : c.daSua ? '<span class="nhan-nho sua">Cô đã sửa</span>' : `<span class="nhan-nho">${esc(c.ng || '')}</span>`}${c.an ? '<span class="nhan-nho">🙈 Đã ẩn</span>' : ''}</div>`;
  let than = '';
  if (c.loai === 'tn') than = `<div class="lc">${c.o.map((o, i) => `<span class="${i === c.a ? 'dung' : ''}">${LET[i]}. ${esc(o)}${c.oh && c.oh[i] ? anhHTML(c.oh[i], 'lc') : ''}</span>`).join('')}</div>`;
  else if (c.loai === 'ds') than = c.y.length === 1 && !c.y[0].t ? `<div class="dap">→ ${c.y[0].d ? 'Đúng' : 'Sai'}</div>`
    : `<ul class="y">${c.y.map((x, i) => `<li><span class="dsn ${x.d ? 'd' : 's'}">${x.d ? 'Đ' : 'S'}</span>${'abcdefgh'[i]}) ${esc(x.t)}</li>`).join('')}</ul>`;
  else if (c.loai === 'dien') than = `<div class="dap">Đáp án: ${c.da.map((x, i) => (c.da.length > 1 ? `(${i + 1}) ` : '') + esc(x.join(' / '))).join('; ')}</div>`;
  else if (c.loai === 'ghep') than = `<table class="ghep">${c.cap.map(([a, b]) => `<tr><td>${esc(a)}</td><td>→ ${esc(b)}</td></tr>`).join('')}</table>`;
  return `${the}<div class="hoi">${esc(c.q)}</div>${c.hinh ? `<div>${anhHTML(c.hinh)}</div>` : ''}${than}${c.why ? `<div class="gt">💡 ${esc(c.why)}</div>` : ''}`;
}
function veDS() {
  const ds = locCau(), sao = saoSet();
  const daChonTrongLoc = ds.filter(c => CHON.has(c.id)).length;
  $('#dem').innerHTML = `<span>Có <b>${ds.length.toLocaleString('vi')}</b> câu${LOC.khoi || LOC.bai ? '' : ` trong ${esc(LOC.mon || 'tất cả các môn')}`}</span>
    ${ds.length ? `<a id="chonHet">${daChonTrongLoc === ds.length ? 'Bỏ chọn các câu này' : `Chọn cả ${ds.length} câu`}</a>` : ''}`;
  const el = $('#ds');
  if (!ds.length) { const rong = !TAT.some(c => (!LOC.mon || c.mon === LOC.mon) && (!LOC.khoi || c.khoi === LOC.khoi) && (!LOC.bai || baiCua(c) === LOC.bai));
    el.innerHTML = rong ? '<div class="trong clay">Mục này chưa có câu hỏi nào.<div class="hang" style="justify-content:center;margin-top:12px"><button class="nut xanh" id="rThem">➕ Thêm câu</button><button class="nut chinh" id="rNhap">📥 Nhập từ Excel, Word, PDF</button></div></div>'
      : '<div class="trong clay">Không có câu nào khớp. Cô thử bỏ bớt điều kiện lọc nhé.</div>';
    if (rong) { $('#rThem').onclick = () => hopSua(null); $('#rNhap').onclick = hopNhap; }
    veChon(); return; }
  el.innerHTML = ds.slice(0, soHien).map(c => `<div class="cau clay ${CHON.has(c.id) ? 'chon' : ''}" data-id="${c.id}">
      <input type="checkbox" class="o-chon" ${CHON.has(c.id) ? 'checked' : ''} aria-label="Chọn câu">
      <div class="nd">${cauHTML(c)}</div>
      <div class="nut-cau"><button data-sao title="Đánh dấu câu hay" class="${sao.has(c.id) ? 'sao-on' : ''}">${sao.has(c.id) ? '⭐' : '☆'}</button>
        <button data-sua title="Sửa câu">✏️</button><button data-xoa title="${c.cuaCo ? 'Xoá câu' : c.an ? 'Hiện lại' : 'Ẩn câu này'}">${c.cuaCo ? '🗑️' : c.an ? '👁️' : '🙈'}</button></div></div>`).join('')
    + (ds.length > soHien ? `<div class="xem-them"><button class="nut" id="xemThem">Xem thêm ${Math.min(50, ds.length - soHien)} câu (còn ${ds.length - soHien})</button></div>` : '');
  const xt = $('#xemThem'); if (xt) xt.onclick = () => { soHien += 50; veDS(); };
  const ch = $('#chonHet'); if (ch) ch.onclick = () => { if (daChonTrongLoc === ds.length) ds.forEach(c => CHON.delete(c.id)); else ds.forEach(c => CHON.add(c.id)); luuChon(); veDS(); };
  $$('.cau', el).forEach(d => {
    const id = d.dataset.id, c = TAT.find(x => x.id === id);
    $('.o-chon', d).onchange = e => { e.target.checked ? CHON.add(id) : CHON.delete(id); d.classList.toggle('chon', e.target.checked); luuChon(); veDem(); };
    $('[data-sao]', d).onclick = () => { CO.sao = CO.sao.includes(id) ? CO.sao.filter(x => x !== id) : CO.sao.concat(id); luu(); veDS(); };
    $('[data-sua]', d).onclick = () => hopSua(c);
    $('[data-xoa]', d).onclick = async () => {
      if (c.cuaCo) { if (!confirm('Chuyển câu này vào Thùng rác?\n' + ThungRac.cau()) || !await vaoRac([id])) return; CO.cau = CO.cau.filter(x => x.id !== id); CHON.delete(id); bao('Đã chuyển câu vào 🗑 Thùng rác.'); }
      else if (c.an) { CO.an = CO.an.filter(x => x !== id); bao('Đã hiện lại câu.'); }
      else { CO.an = CO.an.concat(id); CHON.delete(id); bao('Đã ẩn câu. Muốn xem lại: bấm “🙈 Câu đã ẩn”.'); }
      luu(); luuChon(); veLoc(); veDS();
    };
  });
  veChon();
  function veDem() { veChon(); const n = ds.filter(c => CHON.has(c.id)).length; if (ch) ch.textContent = n === ds.length ? 'Bỏ chọn các câu này' : `Chọn cả ${ds.length} câu`; }
}
function luuChon() { sessionStorage.setItem('nh_chon', JSON.stringify([...CHON])); }
const cauDaChon = () => TAT.filter(c => CHON.has(c.id));
// Xoá các câu đã tích: câu cô thêm thì vào Thùng rác chung; câu có sẵn trong kho thì ẩn đi (xem lại ở “🙈 Câu đã ẩn”)
async function vaoRac(ids) {   // cất câu cô thêm vào Thùng rác chung (giữ 90 ngày)
  try { await ThungRac.them(CO.cau.filter(c => ids.includes(c.id)).map(c => ({ loai: 'cauhoi', ten: c.q.slice(0, 150), phu: [c.mon, c.khoi === 'cd' ? 'Chuyên đề' : c.khoi, c.bai].filter(Boolean).join(' · '), du: { cau: [c], sao: (CO.sao || []).includes(c.id) ? [c.id] : [] } }))); return true; }
  catch (e) { bao('Chưa xoá được: ' + e.message, 'loi'); return false; }
}
async function xoaDaChon() {
  const ds = cauDaChon(), cua = ds.filter(c => c.cuaCo), kho = ds.filter(c => !c.cuaCo && !c.an);
  if (!cua.length && !kho.length) { CHON.clear(); luuChon(); veDS(); return; }
  const loi = [cua.length ? `chuyển ${cua.length} câu cô thêm vào 🗑 Thùng rác` : '', kho.length ? `ẩn ${kho.length} câu có sẵn trong kho (xem lại ở “🙈 Câu đã ẩn”)` : ''].filter(Boolean).join(' và ');
  if (!confirm(`Cô chắc chắn muốn ${loi}?`)) return;
  if (cua.length && !await vaoRac(cua.map(c => c.id))) return;
  const bo = new Set(cua.map(c => c.id));
  CO.cau = CO.cau.filter(x => !bo.has(x.id)); CO.sao = (CO.sao || []).filter(x => !bo.has(x));
  CO.an = [...new Set(CO.an.concat(kho.map(c => c.id)))];
  CHON.clear(); luuChon(); luu(); veLoc(); veDS();
  bao(`Đã ${loi.replace(' (xem lại ở “🙈 Câu đã ẩn”)', '')}.`);
}
function veChon() {
  document.body.classList.toggle('co-chon', CHON.size > 0);
  const el = $('#chon'); if (!el) return;
  if (!CHON.size) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="thanh-chon clay"><b>Đã chọn ${CHON.size} câu</b>
    <button class="nut nho chinh" id="cClassLive">🎬 Sang ClassLive</button>
    <button class="nut nho tim" id="cTroChoi">🎮 Sang Góc trò chơi</button>
    <button class="nut nho vang" id="cPhieu">📝 Thành phiếu bài tập</button>
    <button class="nut nho troi" id="cDe">📋 Tạo đề từ các câu này</button>
    <button class="nut nho" id="cWord">📄 Tải Word</button>
    <button class="nut nho" id="cExcel">📊 Tải Excel</button>
    <button class="nut nho xoa-chon" id="cXoa">🗑️ Xoá các câu đã chọn</button>
    <button class="nut nho mo" id="cBo">✖ Bỏ chọn</button></div>`;
  $('#cBo').onclick = () => { CHON.clear(); luuChon(); veDS(); };
  $('#cXoa').onclick = xoaDaChon;
  $('#cWord').onclick = () => xuatWord(cauDaChon(), { ten: 'Bộ câu hỏi', coDapAn: true });
  $('#cExcel').onclick = () => xuatExcel(cauDaChon()).catch(e => bao(e.message, 'loi'));
  $('#cClassLive').onclick = () => sangClassLive(cauDaChon());
  $('#cTroChoi').onclick = () => sangTroChoi(cauDaChon(), { GV, URL_GS: URL_GS() });
  $('#cPhieu').onclick = () => sangPhieu(cauDaChon());
  $('#cDe').onclick = () => hopTaoDe(cauDaChon());
}

/* ===================== Đăng nhập (dùng chung mật khẩu trang Giáo viên) ===================== */
function dangNhap() {
  const h = hop(`<h2>🔑 Cô đăng nhập</h2>
    <p class="ghi">Dùng mật khẩu của trang <b>Phiếu tương tác – Giáo viên</b>. Đăng nhập để câu cô thêm, sửa, đánh dấu được lưu lên Google Sheet và mở được ở máy khác.</p>
    <form id="fDN" class="cot"><label class="nhan">Mật khẩu<input class="o-nhap" type="password" id="mk" autocomplete="current-password" required></label>
    <div class="loi" id="dnLoi"></div><div class="hang"><button class="nut chinh" type="submit">Đăng nhập</button><button class="nut mo" type="button" id="huy">Để sau</button></div></form>`, { rong: 440 });
  $('#huy', h.el).onclick = h.tat; $('#mk', h.el).focus();
  $('#fDN', h.el).onsubmit = async e => {
    e.preventDefault();
    const mk = $('#mk', h.el).value, url = URL_MAC_DINH;
    $('#dnLoi', h.el).textContent = 'Đang kiểm tra…';
    try {
      const d = await fetch(url + '?action=kiemtra&mk=' + encodeURIComponent(mk), { cache: 'no-store' }).then(r => r.json());
      if (!d.ok) { $('#dnLoi', h.el).textContent = d.loi || 'Sai mật khẩu.'; return; }
      GV = { url, mk }; ghiLS(KEY_GV, GV); h.tat(); bao('Cô đã đăng nhập.');
      await taiCuaCo(); gop(); ve();
      if (trangThai === 'cho') luu();
    } catch (err) { $('#dnLoi', h.el).textContent = 'Không kết nối được. Cô kiểm tra mạng rồi thử lại.'; }
  };
}
function dangXuat() {
  const h = hop(`<h2>Cô đã đăng nhập</h2><p class="ghi">Máy này đang nhớ mật khẩu của cô. Nếu đây là máy chung, cô nên đăng xuất.</p>
    <div class="hang"><button class="nut" id="dx">Đăng xuất</button><button class="nut mo" id="dong">Đóng</button></div>`, { rong: 420 });
  $('#dong', h.el).onclick = h.tat;
  $('#dx', h.el).onclick = () => { GV = null; ghiLS(KEY_GV, null); h.tat(); ve(); };
}

/* ===================== Nhập từ tệp ===================== */
const opMon = v => cacMon().map(m => `<option ${m === v ? 'selected' : ''}>${esc(m)}</option>`).join('');
const opKhoi = v => cacKhoi().map(k => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(DMUC.tenKhoi(k))}</option>`).join('');
const kem = (loai, o) => `<span class="dm-kem">${o}${DMUC.nutCong(loai)}</span>`;   // ô chọn + nút ＋ thêm mới
const chonMon = (id, v) => kem('mon', `<select class="o-nhap" id="${id}">${opMon(v)}</select>`);
const chonKhoi = (id, v) => kem('khoi', `<select class="o-nhap" id="${id}">${opKhoi(v)}</select>`);
/** Nút ＋ cạnh ô Môn, Khối, Bài trong hộp thoại: thêm xong thì chọn luôn mục vừa thêm. xong() để hộp cập nhật phần còn lại */
function ganThem(el, sMon, sKhoi, sBai, xong) {
  $$('.dm-cong', el).forEach((b, i) => b.onclick = e => {
    e.preventDefault();
    DMUC.mo({ loai: ['mon', 'khoi', 'bai'][i], mon: $(sMon, el).value, khoi: $(sKhoi, el).value, xong: r => {
      $(sMon, el).innerHTML = opMon(r.mon); $(sKhoi, el).innerHTML = opKhoi(r.khoi);
      if (sBai && r.bai) $(sBai, el).value = r.bai;
      veLoc(); xong(r);
    } });
  });
}
const chonMuc = (id, v, coTrong) => `<select class="o-nhap" id="${id}">${coTrong ? '<option value="">Máy tự đoán</option>' : ''}${Object.entries(MUC).map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${MUC_TH[k]} – ${t}</option>`).join('')}</select>`;

function hopNhap() {
  const h = hop(`<h2>📥 Nhập câu hỏi vào ngân hàng</h2>
    <div class="cot">
      <div class="buoc"><b>① Tải tệp mẫu, soạn câu hỏi theo mẫu</b>
        <div class="hang"><a class="nut nho xanh" href="mau/mau-ngan-hang-cau-hoi.xlsx" download>📊 Mẫu Excel</a><a class="nut nho troi" href="mau/mau-ngan-hang-cau-hoi.docx" download>📄 Mẫu Word</a><a class="nut nho mo" href="#" id="hd">❓ Cách soạn 4 dạng câu</a></div>
        <div class="ghi">PDF: soạn bằng mẫu Word rồi Lưu thành PDF (PDF ảnh chụp, bản quét thì máy không đọc được chữ).</div></div>
      <div class="buoc"><b>② Câu nào trong tệp không ghi môn, khối, bài, mức độ thì lấy theo:</b>
        <div class="luoi2"><label class="nhan">Môn${chonMon('mMon', LOC.mon || 'Tin học')}</label><label class="nhan">Khối${chonKhoi('mKhoi', LOC.khoi || '3')}</label>
        <label class="nhan">Mức độ${chonMuc('mMuc', '', true)}</label></div>
        <label class="nhan">Bài${kem('bai', `<input class="o-nhap" id="mBai" list="dsBai" value="${esc(LOC.bai)}" placeholder="VD: Bài 3. Máy tính và em">`)}</label>
        <datalist id="dsBai"></datalist></div>
      <div class="buoc"><b>③ Chọn tệp hoặc dán chữ</b>
        <label class="tha" id="tha"><input type="file" id="tep" accept=".xlsx,.xls,.csv,.ods,.docx,.pdf,.txt" hidden>📂 Bấm chọn tệp Excel / Word / PDF, hoặc kéo thả tệp vào đây</label>
        <textarea class="o-nhap" id="dan" rows="4" style="min-height:110px" placeholder="Hoặc dán chữ từ Word vào đây:&#10;Câu 1. Bộ phận nào dùng để gõ chữ?&#10;A. Chuột&#10;*B. Bàn phím&#10;C. Loa&#10;D. Màn hình"></textarea></div>
      <div id="xt"></div>
    </div>`, { rong: 860 });
  h.el.classList.add('rong');
  const md = () => ({ mon: $('#mMon', h.el).value, khoi: $('#mKhoi', h.el).value, bai: $('#mBai', h.el).value.trim(), muc: $('#mMuc', h.el).value || null });
  const capBai = () => { $('#dsBai', h.el).innerHTML = cacBai($('#mMon', h.el).value, $('#mKhoi', h.el).value).map(([b]) => `<option value="${esc(b)}">`).join(''); };
  capBai(); $('#mMon', h.el).onchange = capBai; $('#mKhoi', h.el).onchange = capBai;
  $('#hd', h.el).onclick = e => { e.preventDefault(); hopHuongDan(); };
  let ds = [], nguon = null, anhHong = 0;
  const xem = () => {
    const ok = ds.filter(c => !loiCau(c).length), hong = ds.length - ok.length;
    $('#xt', h.el).innerHTML = !ds.length ? '' : `<div class="buoc"><b>④ Kiểm tra trước khi thêm</b>
      <div class="ghi">Đọc được <b>${ds.length}</b> câu${ds.some(c => anhCuaCau(c).length) ? `, <b>${ds.reduce((n, c) => n + anhCuaCau(c).length, 0)}</b> ảnh` : ''}${anhHong ? ` <b style="color:#B4492A">(${anhHong} ảnh không đọc được – cô chèn lại ảnh PNG/JPG)</b>` : ''}${hong ? ` – <b style="color:#B4492A">${hong} câu cần sửa</b> (bị bỏ qua nếu cô vẫn thêm)` : ' – tất cả đều ổn ✓'}</div>
      <div class="xt">${ds.map((c, i) => { const p = loiCau(c); return `<div class="mot ${p.length ? 'loi' : ''}"><div>${i + 1}. ${cauHTML(c)}</div>${p.length ? `<div class="c">⚠️ ${esc(c.dong || '')}: ${p.join(', ')}</div>` : ''}</div>`; }).join('')}</div>
      <button class="nut to chinh" id="themVao" ${ok.length ? '' : 'disabled'}>➕ Thêm ${ok.length} câu vào ngân hàng</button></div>`;
    const t = $('#themVao', h.el);
    if (t) t.onclick = () => {
      const khoa = c => bo(c.mon + c.khoi + (c.bai || "") + c.q) + anhCuaCau(c).join(), daCo = new Set(TAT.map(khoa));
      let them = 0, trung = 0;
      ok.forEach(c => {
        const { dong, ...x } = c, k = khoa(x);
        if (daCo.has(k)) { trung++; return; }
        daCo.add(k); x.id = 'co' + maCau(x.mon, x.khoi, x.q, Date.now(), Math.random()); x.ng = 'Cô thêm'; CO.cau.push(x); them++;
      });
      luu(); h.tat(); LOC.mon = ok[0].mon; LOC.khoi = ok[0].khoi; LOC.bai = ''; LOC.nguon = 'co'; ghiLoc(); ve();
      bao(`Đã thêm ${them} câu${trung ? `, bỏ ${trung} câu trùng` : ''}.`);
    };
  };
  const doc = async () => {
    if (!nguon) return;
    $('#xt', h.el).innerHTML = '<div class="buoc">⏳ Đang đọc…</div>';
    try { ds = nguon instanceof File ? await docTep(nguon, md()) : tuChu(nguon, md()); anhHong = await doiAnhCau(ds); if (!ds.length) throw new Error('Không thấy câu hỏi nào. Cô xem lại tệp có viết giống tệp mẫu không nhé (mỗi câu bắt đầu bằng “Câu 1.”).'); xem(); }
    catch (e) { ds = []; $('#xt', h.el).innerHTML = `<div class="buoc"><span class="loi">${esc(e.message)}</span></div>`; }
  };
  ganThem(h.el, '#mMon', '#mKhoi', '#mBai', () => { capBai(); doc(); });
  ['#mMon', '#mKhoi', '#mMuc', '#mBai'].forEach(s => $(s, h.el).addEventListener('change', doc));
  $('#tep', h.el).onchange = e => { nguon = e.target.files[0]; doc(); };
  const tha = $('#tha', h.el);
  tha.ondragover = e => { e.preventDefault(); tha.classList.add('on'); };
  tha.ondragleave = () => tha.classList.remove('on');
  tha.ondrop = e => { e.preventDefault(); tha.classList.remove('on'); nguon = e.dataTransfer.files[0]; doc(); };
  let tt; $('#dan', h.el).oninput = e => { clearTimeout(tt); tt = setTimeout(() => { nguon = e.target.value.trim() || null; if (nguon) doc(); else { ds = []; xem(); } }, 350); };
}

function hopHuongDan() {
  hop(`<h2>❓ Cách soạn câu hỏi (Word, PDF hoặc dán chữ)</h2>
    <div class="hd-ngan cot">
      <div><b>Ghi chung cho các câu bên dưới</b> (không bắt buộc): <code>Môn: Tin học | Khối: 3 | Bài: Bài 3. Máy tính và em</code>, dòng <code>Mức độ: Biết</code> (hoặc tiêu đề <code>I. NHẬN BIẾT</code>, <code>II. THÔNG HIỂU</code>, <code>III. VẬN DỤNG</code>).</div>
      <div><b>Trắc nghiệm</b>: <code>Câu 1. …</code> rồi <code>A. …</code> <code>B. …</code> <code>C. …</code> <code>D. …</code>. Đáp án đúng: gõ dấu <code>*</code> trước chữ cái (<code>*B.</code>), hoặc in đậm / gạch chân cả lựa chọn đúng, hoặc dòng <code>Đáp án: B</code>.</div>
      <div><b>Đúng / Sai</b>: <code>Câu 2 (Đúng/Sai). Chuột dùng để in.</code> + <code>Đáp án: Sai</code>. Nhiều ý: mỗi ý một dòng <code>a) … (Đ)</code>, <code>b) … (S)</code>, hoặc <code>Đáp án: a-Đ, b-S, c-Đ, d-S</code>.</div>
      <div><b>Điền từ / trả lời ngắn</b>: <code>Câu 3 (Điền từ). Thiết bị dùng để gõ chữ là ……</code> + <code>Đáp án: bàn phím</code>. Nhiều chỗ trống: <code>Đáp án: bàn phím; chuột</code>. Chấp nhận nhiều cách viết: <code>bàn phím | ban phim</code>.</div>
      <div><b>Ghép cặp</b>: <code>Câu 4 (Ghép cặp). Nối thiết bị với tác dụng</code> rồi mỗi cặp một dòng <code>Bàn phím = Gõ chữ</code> (hoặc bảng 2 cột trong Word).</div>
      <div><b>Mức độ từng câu</b>: thêm vào đầu câu <code>[Biết]</code>, <code>[Hiểu]</code>, <code>[Vận dụng]</code> (tiểu học: <code>[Mức 1]</code>, <code>[Mức 2]</code>, <code>[Mức 3]</code>), VD <code>Câu 5 [Hiểu]. …</code>. <b>Giải thích</b>: dòng <code>Giải thích: …</code>.</div>
      <div><b>Excel</b>: mỗi dòng một câu, các cột <code>Môn | Khối | Bài | Mức độ | Dạng | Câu hỏi | A | B | C | D | Đáp án | Giải thích</code>. Đúng/Sai nhiều ý: ghi các ý vào cột A–D, đáp án <code>Đ, S, Đ, S</code>. Ghép cặp: mỗi ô A–D ghi <code>vế trái = vế phải</code>.</div>
    </div><div class="hang" style="margin-top:12px"><button class="nut" onclick="this.closest('.man').remove()">Đã hiểu</button></div>`, { rong: 720 });
}

/* ===================== Thêm / sửa một câu ===================== */
function hopSua(c0) {
  const moi = !c0;
  const c = JSON.parse(JSON.stringify(c0 || { mon: LOC.mon || 'Tin học', khoi: LOC.khoi || '3', bai: LOC.bai || '', muc: 'B', loai: 'tn', q: '', o: ['', '', '', ''], a: null, why: '' }));
  const h = hop(`<h2>${moi ? '➕ Thêm câu hỏi' : '✏️ Sửa câu hỏi'}</h2>
    ${!moi && !c0.cuaCo ? '<div class="ghi" style="margin-bottom:8px">Câu này có sẵn trong ngân hàng. Bản cô sửa được lưu riêng, bài giảng / phiếu gốc không đổi.</div>' : ''}
    <div class="cot">
      <div class="luoi2"><label class="nhan">Môn${chonMon('sMon', c.mon)}</label><label class="nhan">Khối${chonKhoi('sKhoi', c.khoi)}</label>
        <label class="nhan">Mức độ${chonMuc('sMuc', c.muc)}</label>
        <label class="nhan">Dạng câu<select class="o-nhap" id="sLoai">${Object.entries(LOAI).map(([k, t]) => `<option value="${k}" ${k === c.loai ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <label class="nhan">Bài${kem('bai', `<input class="o-nhap" id="sBai" list="sdsBai" value="${esc(c.bai)}">`)}</label><datalist id="sdsBai"></datalist>
      <label class="nhan">Câu hỏi<textarea class="o-nhap" id="sQ" style="min-height:70px;font-family:inherit">${esc(c.q)}</textarea></label>
      <div class="hang" id="sAnh"></div>
      <input type="file" accept="image/*" id="sTep" hidden>
      <div id="sThan" class="cot"></div>
      <label class="nhan">Giải thích (không bắt buộc)<input class="o-nhap" id="sWhy" value="${esc(c.why || '')}"></label>
      <div class="loi" id="sLoi"></div>
      <div class="hang"><button class="nut chinh" id="sLuu">💾 Lưu</button>${!moi && c0.daSua ? '<button class="nut" id="sGoc">↺ Trả về bản gốc</button>' : ''}<button class="nut mo" id="sHuy">Huỷ</button></div>
    </div>`, { rong: 720 });
  const than = $('#sThan', h.el);
  const capBai = () => { $('#sdsBai', h.el).innerHTML = cacBai($('#sMon', h.el).value, $('#sKhoi', h.el).value).map(([b]) => `<option value="${esc(b)}">`).join(''); };
  capBai(); $('#sMon', h.el).onchange = capBai; $('#sKhoi', h.el).onchange = capBai; ganThem(h.el, '#sMon', '#sKhoi', '#sBai', capBai);
  // ảnh: nút chọn tệp, hoặc dán ảnh (Ctrl+V) – đang ở ô lựa chọn nào thì ảnh vào lựa chọn đó
  let choAnh = null;   // null = ảnh câu hỏi, số = ảnh lựa chọn
  const datAnh = async (f, vi) => {
    try { const id = await themAnh(f); if (vi == null) c.hinh = id; else { c.oh = c.oh || []; c.oh[vi] = id; } veAnh(); veThan(); }
    catch (e) { $('#sLoi', h.el).textContent = e.message; }
  };
  const veAnh = () => {
    $('#sAnh', h.el).innerHTML = c.hinh ? `${anhHTML(c.hinh)}<button class="nut nho mo" id="boAnh">✖ Bỏ ảnh</button>` : '<button class="nut nho" id="chonAnh">🖼️ Thêm ảnh cho câu hỏi</button><span class="ghi">hoặc chép ảnh rồi bấm Ctrl+V</span>';
    const b = $('#boAnh', h.el); if (b) b.onclick = () => { delete c.hinh; veAnh(); };
    const ch = $('#chonAnh', h.el); if (ch) ch.onclick = () => { choAnh = null; $('#sTep', h.el).click(); };
  };
  veAnh();
  $('#sTep', h.el).onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) datAnh(f, choAnh); };
  h.el.addEventListener('paste', e => {
    const f = [...(e.clipboardData || {}).items || []].find(i => i.type.startsWith('image/'));
    if (!f) return;
    e.preventDefault();
    const o = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.o : undefined;
    datAnh(f.getAsFile(), c.loai === 'tn' && o != null ? +o : null);
  });
  const veThan = () => {
    if (c.loai === 'tn') {
      c.o = c.o && c.o.length ? c.o : ['', '', '', ''];
      than.innerHTML = `<div class="ghi">Bấm chữ cái để chọn đáp án đúng.</div>${c.o.map((o, i) => `<div class="dong-sua"><span class="L ${c.a === i ? 'on' : ''}" data-a="${i}">${LET[i]}</span><div class="o-anh"><input class="o-nhap" data-o="${i}" value="${esc(o)}" placeholder="Chữ, hoặc dán ảnh vào đây">${c.oh && c.oh[i] ? anhHTML(c.oh[i], 'lc') + `<button class="xoa" data-bo="${i}" title="Bỏ ảnh">✖ ảnh</button>` : `<button class="xoa" data-anh="${i}" title="Thêm ảnh cho lựa chọn ${LET[i]}">🖼️</button>`}</div><button class="xoa" data-x="${i}" title="Bỏ lựa chọn">✖</button></div>`).join('')}
        ${c.o.length < 6 ? '<button class="nut nho mo" id="themDong">+ Thêm lựa chọn</button>' : ''}`;
      $$('[data-a]', than).forEach(b => b.onclick = () => { c.a = +b.dataset.a; veThan(); });
      $$('[data-o]', than).forEach(i => i.oninput = () => c.o[+i.dataset.o] = i.value);
      $$('[data-x]', than).forEach(b => b.onclick = () => { const i = +b.dataset.x; c.o.splice(i, 1); if (c.oh) c.oh.splice(i, 1); if (c.a === i) c.a = null; else if (c.a > i) c.a--; veThan(); });
      $$('[data-anh]', than).forEach(b => b.onclick = () => { choAnh = +b.dataset.anh; $('#sTep', h.el).click(); });
      $$('[data-bo]', than).forEach(b => b.onclick = () => { c.oh[+b.dataset.bo] = ''; veThan(); });
    } else if (c.loai === 'ds') {
      c.y = c.y && c.y.length ? c.y : [{ t: '', d: true }];
      than.innerHTML = `<div class="ghi">Chỉ một nhận định: để trống ô ý, câu hỏi chính là nhận định. Nhiều ý (a, b, c, d): điền từng ý.</div>${c.y.map((x, i) => `<div class="dong-sua"><span class="L">${'abcdefgh'[i]}</span><input class="o-nhap" data-t="${i}" value="${esc(x.t)}" placeholder="${c.y.length === 1 ? '(để trống nếu chỉ có 1 nhận định)' : 'Nội dung ý'}"><select class="o-nhap" data-d="${i}" style="width:auto"><option value="1" ${x.d ? 'selected' : ''}>Đúng</option><option value="0" ${x.d === false ? 'selected' : ''}>Sai</option></select></div>`).join('')}
        <div class="hang">${c.y.length < 6 ? '<button class="nut nho mo" id="themDong">+ Thêm ý</button>' : ''}${c.y.length > 1 ? '<button class="nut nho mo" id="botDong">– Bớt ý cuối</button>' : ''}</div>`;
      $$('[data-t]', than).forEach(i => i.oninput = () => c.y[+i.dataset.t].t = i.value);
      $$('[data-d]', than).forEach(i => i.onchange = () => c.y[+i.dataset.d].d = i.value === '1');
    } else if (c.loai === 'dien') {
      c.da = c.da && c.da.length ? c.da : [['']];
      than.innerHTML = `<div class="ghi">Trong câu hỏi, chỗ trống viết bằng <b>……</b> (hai dấu ba chấm) hoặc <b>___</b>. Mỗi chỗ trống một dòng đáp án; nhiều cách viết cách nhau bằng dấu <b>|</b>.</div>
        ${c.da.map((x, i) => `<div class="dong-sua"><span class="L">${i + 1}</span><input class="o-nhap" data-da="${i}" value="${esc(x.join(' | '))}" placeholder="VD: bàn phím | ban phim"><span></span></div>`).join('')}
        <div class="hang"><button class="nut nho mo" id="themDong">+ Thêm chỗ trống</button>${c.da.length > 1 ? '<button class="nut nho mo" id="botDong">– Bớt</button>' : ''}</div>`;
      $$('[data-da]', than).forEach(i => i.oninput = () => c.da[+i.dataset.da] = i.value.split('|').map(sach).filter(Boolean));
    } else {
      c.cap = c.cap && c.cap.length ? c.cap : [['', ''], ['', '']];
      than.innerHTML = `<div class="ghi">Mỗi dòng một cặp đúng. Khi làm bài, cột phải được xáo trộn.</div>${c.cap.map((x, i) => `<div class="dong-sua" style="grid-template-columns:1fr auto 1fr"><input class="o-nhap" data-cl="${i}" value="${esc(x[0])}" placeholder="Vế trái"><span>→</span><input class="o-nhap" data-cr="${i}" value="${esc(x[1])}" placeholder="Vế phải"></div>`).join('')}
        <div class="hang">${c.cap.length < 8 ? '<button class="nut nho mo" id="themDong">+ Thêm cặp</button>' : ''}${c.cap.length > 2 ? '<button class="nut nho mo" id="botDong">– Bớt cặp cuối</button>' : ''}</div>`;
      $$('[data-cl]', than).forEach(i => i.oninput = () => c.cap[+i.dataset.cl][0] = i.value);
      $$('[data-cr]', than).forEach(i => i.oninput = () => c.cap[+i.dataset.cr][1] = i.value);
    }
    const td = $('#themDong', than), bd = $('#botDong', than);
    if (td) td.onclick = () => { ({ tn: () => c.o.push(''), ds: () => c.y.push({ t: '', d: true }), dien: () => c.da.push(['']), ghep: () => c.cap.push(['', '']) })[c.loai](); veThan(); };
    if (bd) bd.onclick = () => { ({ ds: () => c.y.pop(), dien: () => c.da.pop(), ghep: () => c.cap.pop() })[c.loai](); veThan(); };
  };
  veThan();
  $('#sLoai', h.el).onchange = e => { c.loai = e.target.value; veThan(); };
  $('#sHuy', h.el).onclick = h.tat;
  const goc = $('#sGoc', h.el); if (goc) goc.onclick = () => { delete CO.sua[c0.id]; luu(); h.tat(); veLoc(); veDS(); bao('Đã trả về bản gốc.'); };
  $('#sLuu', h.el).onclick = () => {
    const x = { mon: $('#sMon', h.el).value, khoi: $('#sKhoi', h.el).value, bai: sach($('#sBai', h.el).value), muc: $('#sMuc', h.el).value, loai: c.loai, q: sach($('#sQ', h.el).value), why: sach($('#sWhy', h.el).value) };
    if (c.hinh) x.hinh = c.hinh;
    if (c.loai === 'tn') {
      const giu = c.o.map((o, i) => [sach(o), i, (c.oh || [])[i] || '']).filter(([o, , a]) => o || a);
      x.o = giu.map(([o]) => o); x.a = giu.findIndex(([, i]) => i === c.a); if (x.a < 0) x.a = null;
      if (giu.some(g => g[2])) x.oh = giu.map(g => g[2]);
    }
    if (c.loai === 'ds') x.y = c.y.map(y => ({ t: sach(y.t), d: y.d !== false })).filter((y, i, a) => y.t || a.length === 1);
    if (c.loai === 'dien') x.da = c.da.filter(d => d.length && d[0]);
    if (c.loai === 'ghep') x.cap = c.cap.map(([a, b]) => [sach(a), sach(b)]).filter(([a, b]) => a || b);
    const p = loiCau(x);
    if (p.length) { $('#sLoi', h.el).textContent = 'Cô xem lại: ' + p.join(', ') + '.'; return; }
    if (moi) { x.id = 'co' + maCau(x.mon, x.khoi, x.q, Date.now()); x.ng = 'Cô thêm'; CO.cau.push(x); }
    else if (c0.cuaCo) { x.id = c0.id; x.ng = c0.ng; CO.cau = CO.cau.map(y => y.id === c0.id ? x : y); }
    else CO.sua = { ...CO.sua, [c0.id]: x };
    luu(); h.tat(); veLoc(); veDS(); bao(moi ? 'Đã thêm câu.' : 'Đã lưu.');
  };
}

/* ===================== Tạo đề kiểm tra ===================== */
function hopTaoDe(chiCacCau) {
  const coDinh = Array.isArray(chiCacCau) && chiCacCau.length ? chiCacCau : null;
  const st = docLS('nh_de', {});
  const D = Object.assign({ ten: 'ĐỀ KIỂM TRA CUỐI HỌC KÌ I', truong: 'TRƯỜNG ……………………', namHoc: 'Năm học 2026 – 2027', phut: 35, soMa: 4, maDau: 101, daoCau: true, daoLC: true, uuTienSao: true,
    sl: { tn: { B: 4, H: 2, V: 2 }, ds: { B: 1, H: 1, V: 0 }, dien: { B: 1, H: 0, V: 1 }, ghep: { B: 1, H: 1, V: 0 } }, diem: { tn: 0.5, ds: 1, dien: 1, ghep: 1 } }, st);
  let mon = LOC.mon || 'Tin học', khoi = LOC.khoi || (coDinh ? coDinh[0].khoi : '3');
  let baiChon = new Set(LOC.bai ? [LOC.bai] : []);
  const h = hop(`<h2>📋 Tạo đề kiểm tra</h2><div class="cot" id="deThan"></div>`, { rong: 980 });
  h.el.classList.add('rong');
  const kho = () => coDinh || TAT.filter(c => !c.an && c.mon === mon && c.khoi === khoi && (!baiChon.size || baiChon.has(baiCua(c))));
  const veHop = () => {
    const nguon = kho(), dem = (l, m) => nguon.filter(c => c.loai === l && c.muc === m).length;
    $('#deThan', h.el).innerHTML = `
      ${coDinh ? `<div class="buoc"><b>Dùng ${coDinh.length} câu cô đã chọn</b><div class="ghi">Máy bốc câu trong các câu này theo số câu cô đặt ở bảng dưới.</div></div>` : `
      <div class="buoc"><b>① Môn, khối và các bài</b>
        <div class="luoi2"><label class="nhan">Môn${chonMon('dMon', mon)}</label><label class="nhan">Khối${chonKhoi('dKhoi', khoi)}</label></div>
        <div class="ghi">Chọn các bài vào đề (không chọn bài nào = lấy cả khối):</div>
        <div class="ds-bai">${cacBai(mon, khoi, false).map(([b, n]) => `<label><input type="checkbox" data-bai="${esc(b)}" ${baiChon.has(b) ? 'checked' : ''}>${esc(b)} <span class="ghi">(${n})</span></label>`).join('') || '<span class="ghi">Chưa có câu nào cho khối này.</span>'}</div></div>`}
      <div class="buoc"><b>${coDinh ? '①' : '②'} Số câu theo dạng và mức độ</b> <span class="ghi">(số nhỏ bên dưới = số câu đang có trong ngân hàng)</span>
        <table class="ma-tran"><tr><th>Dạng câu</th>${Object.keys(MUC).map(m => `<th>${tenMuc(m, khoi)}</th>`).join('')}<th>Điểm mỗi câu</th></tr>
        ${Object.entries(LOAI).map(([l, t]) => `<tr><td>${t}</td>${Object.keys(MUC).map(m => `<td><input class="o-nhap" type="number" min="0" max="60" data-sl="${l}${m}" value="${D.sl[l][m]}"><small>có ${dem(l, m)}</small></td>`).join('')}
          <td><input class="o-nhap" type="number" min="0" step="0.25" data-diem="${l}" value="${D.diem[l]}"></td></tr>`).join('')}</table>
        <div class="ghi" id="tongDiem"></div></div>
      <div class="buoc"><b>${coDinh ? '②' : '③'} Thông tin đề</b>
        <div class="luoi2"><label class="nhan">Tên trường<input class="o-nhap" id="dTruong" value="${esc(D.truong)}"></label><label class="nhan">Tên bài kiểm tra<input class="o-nhap" id="dTen" value="${esc(D.ten)}"></label>
          <label class="nhan">Năm học<input class="o-nhap" id="dNam" value="${esc(D.namHoc)}"></label><label class="nhan">Thời gian (phút)<input class="o-nhap" type="number" id="dPhut" value="${D.phut}"></label>
          <label class="nhan">Số mã đề<input class="o-nhap" type="number" min="1" max="12" id="dSoMa" value="${D.soMa}"></label><label class="nhan">Mã đề đầu tiên<input class="o-nhap" type="number" id="dMaDau" value="${D.maDau}"></label></div>
        <div class="hang"><label class="hang ghi"><input type="checkbox" id="dDaoCau" ${D.daoCau ? 'checked' : ''}> Đảo thứ tự câu</label><label class="hang ghi"><input type="checkbox" id="dDaoLC" ${D.daoLC ? 'checked' : ''}> Đảo A, B, C, D</label><label class="hang ghi"><input type="checkbox" id="dSao" ${D.uuTienSao ? 'checked' : ''}> Ưu tiên câu ⭐</label></div></div>
      <div class="hang"><button class="nut to chinh" id="boc">🎲 Bốc câu và xem đề</button><span class="loi" id="dLoi"></span></div>
      <div id="ketQua"></div>`;
    const tinhDiem = () => {
      docForm();
      const so = Object.keys(LOAI).reduce((s, l) => s + Object.values(D.sl[l]).reduce((a, b) => a + b, 0), 0);
      const tong = Object.keys(LOAI).reduce((s, l) => s + Object.values(D.sl[l]).reduce((a, b) => a + b, 0) * D.diem[l], 0);
      $('#tongDiem', h.el).innerHTML = `Tổng: <b>${so}</b> câu, <b>${+tong.toFixed(2)}</b> điểm ${Math.abs(tong - 10) > 0.001 ? '<span style="color:#B4492A">(chưa đủ 10 điểm)</span>' : '✓'}`;
    };
    $$('[data-sl],[data-diem]', h.el).forEach(i => i.oninput = tinhDiem); tinhDiem();
    if (!coDinh) {
      ganThem(h.el, '#dMon', '#dKhoi', '', r => { docForm(); mon = r.mon; khoi = r.khoi; baiChon.clear(); veHop(); });
      $('#dMon', h.el).onchange = e => { docForm(); mon = e.target.value; baiChon.clear(); veHop(); };
      $('#dKhoi', h.el).onchange = e => { docForm(); khoi = e.target.value; baiChon.clear(); veHop(); };
      $$('[data-bai]', h.el).forEach(i => i.onchange = () => { docForm(); i.checked ? baiChon.add(i.dataset.bai) : baiChon.delete(i.dataset.bai); veHop(); });
    }
    $('#boc', h.el).onclick = () => {
      docForm(); ghiLS('nh_de', D);
      const r = taoDe(kho(), D, saoSet());
      if (r.loi) { $('#dLoi', h.el).textContent = r.loi; return; }
      $('#dLoi', h.el).textContent = '';
      const nhan = { mon, khoi: coDinh ? coDinh[0].khoi : khoi };
      $('#ketQua', h.el).innerHTML = `<div class="buoc"><b>✅ Đã bốc ${r.cau.length} câu, ${r.ma.length} mã đề</b>${r.thieu.length ? `<div class="ghi" style="color:#B4492A">⚠️ ${esc(r.thieu.join('; '))}</div>` : ''}
        <div class="hang"><button class="nut chinh" id="tWord">📄 Tải Word các mã đề</button><button class="nut xanh" id="tDA">🔑 Tải Word đáp án</button><button class="nut" id="tIn">🖨️ In / Lưu PDF</button><button class="nut mo" id="bocLai">🎲 Bốc lại</button></div>
        <div class="ghi">Xem trước mã ${r.ma[0].ma}:</div><div class="xem-de">${r.html(0)}</div></div>`;
      $('#tWord', h.el).onclick = () => r.taiWord(nhan);
      $('#tDA', h.el).onclick = () => r.taiDapAn(nhan);
      $('#tIn', h.el).onclick = () => r.inDe(nhan);
      $('#bocLai', h.el).onclick = () => $('#boc', h.el).click();
    };
  };
  const docForm = () => {
    const v = id => $(id, h.el);
    $$('[data-sl]', h.el).forEach(i => { const l = i.dataset.sl.slice(0, -1), m = i.dataset.sl.slice(-1); D.sl[l][m] = Math.max(0, parseInt(i.value) || 0); });
    $$('[data-diem]', h.el).forEach(i => D.diem[i.dataset.diem] = Math.max(0, parseFloat(String(i.value).replace(',', '.')) || 0));
    if (v('#dTen')) Object.assign(D, { ten: v('#dTen').value, truong: v('#dTruong').value, namHoc: v('#dNam').value, phut: +v('#dPhut').value || 0,
      soMa: Math.min(12, Math.max(1, +v('#dSoMa').value || 1)), maDau: +v('#dMaDau').value || 101, daoCau: v('#dDaoCau').checked, daoLC: v('#dDaoLC').checked, uuTienSao: v('#dSao').checked });
  };
  veHop();
}

/* ===================== Khởi động ===================== */
(async () => {
  try { await Promise.all([taiKho(), taiCuaCo(), taiAnhMay()]); }
  catch (e) { app.innerHTML = dauTrang() + '<main><div class="trong clay">Không tải được ngân hàng câu hỏi. Cô kiểm tra mạng rồi tải lại trang nhé.</div></main>'; return; }
  gop(); ve();
  DMUC.nghe(() => { if ($('#loc')) { veLoc(); veDS(); } }); DMUC.tai();
  // ảnh lưu trên Sheet mà máy này chưa có (cô mở ở máy khác)
  if ((CO.goi || []).length) taiGoi(CO.goi, async id => { const d = await fetch(URL_GS() + '?action=nddoc&id=' + encodeURIComponent(id), { cache: 'no-store' }).then(r => r.json()); return d.ok && d.bo && d.bo[0] && d.bo[0].nd; })
    .then(n => { if (n) veDS(); });
})();
