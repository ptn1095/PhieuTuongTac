// Kế hoạch dạy học – Cô Thùy Tin
// Mỗi kế hoạch = một bài dạy, gắn sẵn trò chơi, slide, slide zoom, ClassLive, phiếu tương tác, tài liệu khác + ghi chú.
// Lưu trên máy và lên Google Sheet nhận điểm (trang tính NoiDungTroChoi, mã "kehoach-cua-co") khi cô đăng nhập mật khẩu trang Giáo viên.
// Tệp cô tải lên nằm trong kho tệp ClassLive (Supabase, thư mục riêng của cô) – cần đăng nhập tài khoản ClassLive.
import { $, $$, esc, hop, bao, boDau } from '../../trochoi/js/chung.js';
import { quenCache, dsNhom, tenNhom, nhomCua, soBai, goiY, diemHop, taiZoom, taiPhieu, taiTroChoi, taiClassLive, taiSlide, taiSlideBox, taiTepLen, nguoiDungCL, dangNhapCL, dangXuatCL } from './nguon.js';
const anEmail = e => { const s = String(e || ''), i = s.indexOf('@'); if (i < 1) return s; const t = s.slice(0, i); return (t.length <= 3 ? t[0] + '*' : t.slice(0, 2) + '*' + t.slice(-1)) + s.slice(i); };

const URL_MAC_DINH = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec';
const KEY_GV = 'coThuyTin_gv', KEY_CO = 'kh_cua_co', KEY_LOC = 'kh_loc', ID_SHEET = 'kehoach-cua-co';
const docLS = (k, md) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? md; } catch (e) { return md; } };
const ghiLS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const maMoi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

let GV = docLS(KEY_GV, null);
const URL_GS = () => (GV && GV.url) || URL_MAC_DINH;
let CO = { kh: [], t: 0 };
let LOC = Object.assign({ nhom: '', tim: '' }, docLS(KEY_LOC, {}));
let trangThai = '', CL = null;   // CL: người dùng ClassLive
const app = $('#app'), DMUC = window.DanhMuc;   // môn, khối, bài cô tự thêm

export const MUC = [
  { id: 'tro', ten: 'Trò chơi', than: 'Đấu trường Olympia', icon: '🏆', mau: '#C99A3B', goi: 'Khởi động / củng cố, 1–2 trò', kho: true },
  { id: 'slide', ten: 'Slide', than: 'Điện thờ các nàng thơ Muse', icon: '🎭', mau: '#B5523B', goi: 'Bộ slide SlideBox, bài trong Tạo slide, PowerPoint, Canva, Google Trang trình bày', kho: true, canCL: true },
  { id: 'zoom', ten: 'Slide zoom', than: 'Đôi mắt cú của Athena', icon: '🦉', mau: '#24427A', goi: 'Bài giảng zoom trong Chứng nhận ClickLearn', kho: true },
  { id: 'classlive', ten: 'ClassLive', than: 'Cỗ xe mặt trời Apollo', icon: '☀️', mau: '#E39B1B', goi: 'Bài trình chiếu Live – bấm ▶ là mở phòng', kho: true, canCL: true },
  { id: 'phieu', ten: 'Phiếu tương tác', than: 'Cuộn thư của Hermes', icon: '📜', mau: '#2F7D6D', goi: 'Phiếu bài tập tự chấm điểm', kho: true },
  { id: 'khac', ten: 'Tài liệu khác', than: 'Kho báu Athens', icon: '🏺', mau: '#8A5A3C', goi: 'Giáo án, video, hình ảnh, trang web…' }];
const muc = id => MUC.find(m => m.id === id);
const TAI = { tro: () => taiTroChoi(URL_GS()), zoom: taiZoom, phieu: taiPhieu, classlive: taiClassLive, slide: async () => {
  const [a, b] = await Promise.all([taiSlideBox().catch(() => []), taiSlide().catch(() => null)]);
  const r = a.concat(b || []); if (b === null) r.canDN = true; return r;
}, khac: async () => [] };
const DU = {};   // dữ liệu nguồn đã tải: { tro: [...], ... } (null = cần đăng nhập ClassLive)
async function napNguon(id, moi) {
  if (moi) { delete DU[id]; quenCache(...({ classlive: ['cl'], slide: ['slide', 'slidebox'] }[id] || [])); }
  if (id in DU && DU[id] !== undefined) return DU[id];
  try { DU[id] = await TAI[id](); } catch (e) { DU[id] = []; }
  return DU[id];
}

/* ===================== Lưu ===================== */
async function taiCuaCo() {
  const may = docLS(KEY_CO, null);
  if (may) CO = { ...CO, ...may };
  try {
    const d = await fetch(URL_GS() + '?action=nddoc&id=' + ID_SHEET, { cache: 'no-store' }).then(r => r.json());
    const b = d.ok && d.bo && d.bo[0];
    if (b && b.nd && (b.nd.t || 0) > (CO.t || 0)) { CO = { ...CO, ...b.nd }; ghiLS(KEY_CO, CO); trangThai = 'ok'; }
    else if (b) trangThai = may && (may.t || 0) > (b.nd.t || 0) ? 'cho' : 'ok';
    else trangThai = may && may.kh && may.kh.length ? 'cho' : '';
  } catch (e) { trangThai = may ? 'cho' : ''; }
}
let henLuu = null;
function luu() {
  CO.t = Date.now(); ghiLS(KEY_CO, CO);
  clearTimeout(henLuu);
  if (!GV || !GV.mk) { trangThai = 'cho'; veTrangThai(); return; }
  trangThai = 'dang'; veTrangThai();
  henLuu = setTimeout(async () => {
    try {
      const d = await fetch(URL_GS(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: GV.mk, id: ID_SHEET, tro: 'kehoach', ten: 'Kế hoạch dạy học của cô', nd: JSON.stringify(CO) }) }).then(r => r.json());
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

/* ===================== Khung trang ===================== */
function dauTrang() {
  return `<header class="dau"><div class="thanh clay">
    <a class="logo" href="#/"><div class="bieu emo">🏛️</div><div><h1>Kế hoạch <span>dạy học</span></h1><p>Đền Olympus của cô – mỗi bài một ngôi đền, tài liệu sẵn sàng</p></div></a>
    <div class="dk">
      <span id="trangThai" class="trang-thai"></span>
      <a class="nut nho" href="../cothuytools/">🧰 CoThuyTools</a>
      <button class="nut nho" id="nutCo">${GV ? '✅' : '🔑'} ${CL ? '🎬 ' : ''}Cô đăng nhập</button>
    </div></div></header>`;
}
function ganDau() { $('#nutCo').onclick = hopDangNhap; veTrangThai(); }

const demMuc = kh => MUC.map(m => ({ m, n: (kh.tl[m.id] || []).length }));
const ngayVN = s => s ? s.split('-').reverse().join('/') : '';

/* ===================== Danh sách kế hoạch ===================== */
function trangChu() {
  document.title = 'Kế hoạch dạy học – Cô Thùy Tin';
  const tk = boDau(LOC.tim).toLowerCase();
  const coNhom = [...new Set(CO.kh.map(k => k.nhom))];
  const ds = CO.kh.filter(k => (!LOC.nhom || k.nhom === LOC.nhom) && (!tk || boDau(k.ten + ' ' + (k.lop || '') + ' ' + (k.ghichu || '')).toLowerCase().includes(tk)))
    .sort((a, b) => (b.ngay || '').localeCompare(a.ngay || '') || (b.sua || 0) - (a.sua || 0));
  app.innerHTML = dauTrang() + `<main>
    <div class="thanh-cong-cu">
      <button class="nut to chinh" id="moi">＋ Kế hoạch mới</button>
      <div class="tim-o"><input class="o-nhap" id="tim" placeholder="Tìm theo tên bài, lớp, ghi chú…" value="${esc(LOC.tim)}"></div>
    </div>
    ${coNhom.length > 1 ? `<div class="nhom-chip loc-nhom"><button class="chip" data-n="" aria-pressed="${!LOC.nhom}">Tất cả</button>${dsNhom(...coNhom).filter(n => coNhom.includes(n[0])).map(([id, t]) => `<button class="chip" data-n="${id}" aria-pressed="${LOC.nhom === id}">${esc(t)}</button>`).join('')}</div>` : ''}
    ${CO.kh.length ? (ds.length ? `<div class="luoi-kh">${ds.map(theKH).join('')}</div>` : '<div class="trong clay">Không có kế hoạch nào khớp.</div>')
      : `<div class="trong clay"><div class="emo" style="font-size:60px">🏛️</div><h2>Chưa có kế hoạch nào</h2>
        <p>Bấm <b>＋ Kế hoạch mới</b>, chọn môn – khối và gõ tên bài. Máy tự tìm và gắn sẵn trò chơi, slide zoom, phiếu tương tác, bài ClassLive, slide có sẵn cho bài đó.<br>
        Mục nào chưa có thì cô bấm <b>🔗 Dán link</b> hoặc <b>📎 Tải tệp</b> để gắn sau, và ghi chú cho tiết dạy.</p></div>`}
  </main>`;
  ganDau();
  $('#moi').onclick = () => hopKH();
  $('#tim').oninput = e => { LOC.tim = e.target.value; ghiLS(KEY_LOC, LOC); const p = e.target.selectionStart; trangChu(); const o = $('#tim'); o.focus(); o.setSelectionRange(p, p); };
  $$('.loc-nhom .chip').forEach(b => b.onclick = () => { LOC.nhom = b.dataset.n; ghiLS(KEY_LOC, LOC); trangChu(); });
  if (window.ThungRac) ThungRac.chon({ nut: $('.thanh-cong-cu'), lopNut: 'nut', lopPhu: 'nut nho mo', lopXoa: 'nut nho tr-xoa', hop: () => $('.luoi-kh'), the: '.the-kh', ma: t => t.dataset.id, nhan: 'kế hoạch', mau: '#C99A3B', nhom: 'khac', bao,
    dieuKien: () => !!$('.luoi-kh'), xoa: async ids => { await xoaKH(ids); trangChu(); } });
  $$('.the-kh').forEach(t => t.onclick = () => location.hash = '#/kh/' + t.dataset.id);
}
// xoá = cất vào Thùng rác chung (giữ 90 ngày) rồi mới gỡ
async function xoaKH(ids) {
  const ds = CO.kh.filter(k => ids.includes(k.id));
  await ThungRac.them(ds.map(k => ({ loai: 'kehoach', ten: k.ten, phu: [tenNhom(k.nhom), k.lop].filter(Boolean).join(' · '), du: { kh: k } })));
  CO.kh = CO.kh.filter(k => !ids.includes(k.id)); luu(); bao('Đã chuyển ' + (ds.length > 1 ? ds.length + ' kế hoạch' : 'kế hoạch') + ' vào 🗑 Thùng rác. ' + ThungRac.cau());
}
function theKH(k) {
  const dem = demMuc(k), tong = dem.reduce((s, x) => s + x.n, 0);
  return `<button class="the-kh clay" data-id="${k.id}">
    <div class="the"><span class="nhan-nho l">${esc(tenNhom(k.nhom))}</span>${k.ngay ? `<span class="nhan-nho">📅 ${ngayVN(k.ngay)}</span>` : ''}${k.lop ? `<span class="nhan-nho">👥 ${esc(k.lop)}</span>` : ''}</div>
    <h3>${esc(k.ten)}</h3>
    <div class="dem-muc">${dem.map(({ m, n }) => `<span class="${n ? 'co' : ''}" title="${esc(m.ten)}"><i class="emo">${m.icon}</i>${n || '–'}</span>`).join('')}</div>
    ${k.ghichu ? `<p class="ghi-tat">📝 ${esc(k.ghichu.slice(0, 140))}${k.ghichu.length > 140 ? '…' : ''}</p>` : `<p class="ghi-tat mo">${tong ? tong + ' tài liệu' : 'Chưa gắn tài liệu'}</p>`}
  </button>`;
}

/* ===================== Tạo / sửa thông tin kế hoạch ===================== */
const opNhom = v => dsNhom(v).map(([id, t]) => `<option value="${esc(id)}" ${id === v ? 'selected' : ''}>${esc(t)}</option>`).join('');
async function hopKH(kh, san) {
  const sua = !!kh, k = kh || Object.assign({ nhom: LOC.nhom || (CO.kh[0] && CO.kh[0].nhom) || 'tin3', ten: '', ngay: '', lop: '' }, san || {});
  const h = hop(`<h2>${sua ? '✏️ Sửa thông tin bài' : '🗓️ Kế hoạch mới'}</h2>
    <form id="fKH" class="cot">
      <label class="nhan">Môn – khối<span class="dm-kem"><select class="o-nhap" id="kNhom">${opNhom(k.nhom)}</select>${DMUC.nutCong('mon', 'kThemMon')}</span></label>
      <label class="nhan">Tên bài<span class="dm-kem"><input class="o-nhap" id="kTen" list="dsBai" required value="${esc(k.ten)}" placeholder="VD: Bài 6. Sử dụng tủ lạnh" autocomplete="off">${DMUC.nutCong('bai', 'kThemBai')}</span></label>
      <datalist id="dsBai"></datalist>
      <div class="luoi2"><label class="nhan">Ngày dạy (nếu có)<input class="o-nhap" type="date" id="kNgay" value="${esc(k.ngay || '')}"></label>
        <label class="nhan">Lớp (nếu có)<input class="o-nhap" id="kLop" value="${esc(k.lop || '')}" placeholder="VD: 5A1, 5A2"></label></div>
      ${sua ? '' : '<label class="hang ghi" style="cursor:pointer"><input type="checkbox" id="kTu" checked> Tự gắn tài liệu có sẵn hợp với bài này (gỡ ra được)</label>'}
      <div class="hang"><button class="nut chinh" type="submit">${sua ? 'Lưu' : 'Tạo kế hoạch'}</button><button class="nut mo" type="button" id="huy">Huỷ</button></div>
    </form>`, { rong: 560 });
  $('#huy', h.el).onclick = h.tat;
  const capBai = async () => {
    const n = $('#kNhom', h.el).value, g = DMUC.docId(n);
    const [z, p] = await Promise.all([napNguon('zoom'), napNguon('phieu')]);
    const ten = [...new Set((g ? DMUC.dsBai(g.mon, g.khoi) : []).concat(z.concat(p).filter(x => x.nhom.includes(n)).map(x => x.ten)))].sort((a, b) => (soBai(a)[0] || 99) - (soBai(b)[0] || 99) || a.localeCompare(b, 'vi'));
    const dl = $('#dsBai', h.el); if (dl) dl.innerHTML = ten.map(t => `<option value="${esc(t)}">`).join('');
  };
  capBai(); $('#kNhom', h.el).onchange = capBai;
  [['#kThemMon', 'mon'], ['#kThemBai', 'bai']].forEach(([s, loai]) => $(s, h.el).onclick = e => { e.preventDefault();
    DMUC.mo({ loai, nhom: $('#kNhom', h.el).value, xong: r => { $('#kNhom', h.el).innerHTML = opNhom(r.id); if (r.bai) $('#kTen', h.el).value = r.bai; capBai(); } }); });
  setTimeout(() => $('#kTen', h.el).focus(), 30);
  $('#fKH', h.el).onsubmit = async e => {
    e.preventDefault();
    const v = { nhom: $('#kNhom', h.el).value, ten: $('#kTen', h.el).value.trim(), ngay: $('#kNgay', h.el).value, lop: $('#kLop', h.el).value.trim() };
    if (!v.ten) return;
    if (sua) { Object.assign(kh, v, { sua: Date.now() }); luu(); h.tat(); veKH(kh); return; }
    const moi = { id: maMoi(), ...v, ghichu: '', tl: {}, tao: Date.now(), sua: Date.now() };
    const tu = $('#kTu', h.el).checked;
    h.tat();
    CO.kh.unshift(moi); luu();
    location.hash = '#/kh/' + moi.id;
    if (tu) { await tuGan(moi); }
  };
}
/** Gắn sẵn tài liệu hợp nhất cho từng mục (trò chơi tối đa 2) */
async function tuGan(kh) {
  let n = 0;
  for (const m of MUC.filter(m => m.kho)) {
    const ds = await napNguon(m.id); if (!ds || !ds.length) continue;
    const chon = goiY(kh, ds, m.id === 'tro' ? 2 : 1, m.id === 'classlive' || m.id === 'slide' ? 8 : 6);
    chon.forEach(x => { (kh.tl[m.id] = kh.tl[m.id] || []).push(tuNguon(x, true)); n++; });
  }
  await danhDauDaThay(kh);
  if (n) { luu(); bao('Đã tự gắn ' + n + ' tài liệu có sẵn. Cô xem lại, gỡ cái không hợp nhé.'); }
  if (location.hash === '#/kh/' + kh.id) veKH(kh);
}
/* ===== Tự thêm tài liệu MỚI: mỗi kế hoạch nhớ các tài liệu máy đã xét (kh.daThay).
   Tài liệu hợp với bài mà xuất hiện sau lần xét trước → tự gắn (nhãn 🆕 Mới). Cái cô đã gỡ thì không gắn lại. ===== */
const NGUONG = id => id === 'classlive' || id === 'slide' ? 8 : 6;
async function danhDauDaThay(kh) {
  const s = new Set(kh.daThay || []);
  for (const m of MUC.filter(m => m.kho)) { const ds = await napNguon(m.id); (ds || []).forEach(x => { if (diemHop(kh, x) >= NGUONG(m.id)) s.add(m.id + '|' + x.ref); }); }
  kh.daThay = [...s];
}
/** Gắn các tài liệu mới hợp với bài, trả về số đã gắn. Lần đầu (kế hoạch cũ chưa có daThay): chỉ gắn bộ SlideBox, còn lại coi như đã xét. */
async function themMoi(kh) {
  const lanDau = !kh.daThay, da = new Set(kh.daThay || []);
  let n = 0;
  for (const m of MUC.filter(m => m.kho)) {
    const ds = await napNguon(m.id); if (!ds || !ds.length) continue;
    const co = kh.tl[m.id] = kh.tl[m.id] || [];
    const moi = goiY(kh, ds.filter(x => !da.has(m.id + '|' + x.ref) && !co.some(i => i.ref === x.ref) && (!lanDau || x.loai === 'slidebox')), 3, NGUONG(m.id));
    moi.forEach(x => { co.push(Object.assign(tuNguon(x, true), { moi: Date.now() })); n++; });
  }
  return n;
}
/** Chạy cho mọi kế hoạch khi mở trang: tài liệu mới (bộ SlideBox, phiếu, trò chơi, slide zoom, bài ClassLive / Tạo slide…) tự vào đúng kế hoạch */
async function tuDongCapNhat() {
  let n = 0, doi = false;
  for (const kh of CO.kh) {
    const truoc = JSON.stringify([kh.daThay, kh.tl]);
    const k = await themMoi(kh); await danhDauDaThay(kh);
    if (k) { n += k; kh.sua = Date.now(); }
    if (JSON.stringify([kh.daThay, kh.tl]) !== truoc) doi = true;
  }
  if (doi) { luu(); veLai(); }
  if (n) bao('🆕 Đã tự thêm ' + n + ' tài liệu mới vào các kế hoạch (nhãn “Mới”).');
}
const tuNguon = (x, tu) => ({ id: maMoi(), nguon: 'kho', loai: x.loai, ref: x.ref, ten: x.tenHien || x.ten, nhan: x.nhan || '', url: x.url, url2: x.url2 || '', ic: x.ic || '', tu: !!tu });

/* ===================== Trang một kế hoạch ===================== */
function veKH(kh) {
  document.title = kh.ten + ' – Kế hoạch dạy học';
  app.innerHTML = dauTrang() + `<main>
    <div class="hang" style="margin:4px 4px 12px"><a class="nut nho mo" href="#/">← Tất cả kế hoạch</a></div>
    <section class="dau-kh clay">
      <div class="nd">
        <div class="the"><span class="nhan-nho l">${esc(tenNhom(kh.nhom))}</span>${kh.ngay ? `<span class="nhan-nho">📅 ${ngayVN(kh.ngay)}</span>` : ''}${kh.lop ? `<span class="nhan-nho">👥 ${esc(kh.lop)}</span>` : ''}</div>
        <h2>${esc(kh.ten)}</h2>
      </div>
      <div class="hang"><button class="nut nho" id="suaTT">✏️ Sửa thông tin</button><button class="nut nho" id="timLai">✨ Tìm tài liệu có sẵn</button><button class="nut nho" id="nhan">⧉ Nhân bản</button><button class="nut nho mo" id="xoa">🗑 Xoá</button></div>
    </section>
    <div class="bo-cuc-kh">
      <div class="luoi-muc">${MUC.map(m => `<section class="muc clay" data-m="${m.id}" style="--c:${m.mau}"></section>`).join('')}</div>
      <aside class="ghi-chu clay">
        <h3>📜 Ghi chú</h3>
        <textarea class="o-nhap" id="ghichu" placeholder="Mục tiêu, các bước lên lớp, điều cần nhớ, việc cần chuẩn bị, rút kinh nghiệm sau tiết dạy…">${esc(kh.ghichu || '')}</textarea>
        <div class="ghi" id="ghiLuu">Tự lưu khi cô gõ.</div>
      </aside>
    </div>
  </main>`;
  ganDau();
  $('#suaTT').onclick = () => hopKH(kh);
  $('#timLai').onclick = () => { bao('Đang tìm…'); tuGanThem(kh); };
  $('#nhan').onclick = () => {
    const b = JSON.parse(JSON.stringify(kh)); Object.assign(b, { id: maMoi(), ten: kh.ten + ' (bản sao)', tao: Date.now(), sua: Date.now() });
    CO.kh.unshift(b); luu(); location.hash = '#/kh/' + b.id; bao('Đã nhân bản kế hoạch.');
  };
  $('#xoa').onclick = () => {
    const h = hop(`<h2>Xoá kế hoạch?</h2><p>Xoá kế hoạch <b>${esc(kh.ten)}</b>. Các trò chơi, slide, phiếu… vẫn còn nguyên ở chỗ của chúng; kế hoạch nằm trong 🗑 Thùng rác 90 ngày, cô lấy lại được.</p>
      <div class="hang"><button class="nut chinh" id="ok">Xoá</button><button class="nut mo" id="huy">Không xoá</button></div>`, { rong: 460 });
    $('#huy', h.el).onclick = h.tat;
    $('#ok', h.el).onclick = async () => { try { await xoaKH([kh.id]); h.tat(); location.hash = '#/'; } catch (e) { bao('Chưa xoá được: ' + e.message, 'loi'); } };
  };
  let hen;
  $('#ghichu').oninput = e => { kh.ghichu = e.target.value; kh.sua = Date.now(); clearTimeout(hen); $('#ghiLuu').textContent = 'Đang gõ…'; hen = setTimeout(() => { luu(); $('#ghiLuu').textContent = '✓ Đã lưu ghi chú.'; }, 700); };
  MUC.forEach(m => veMuc(kh, m));
}
async function tuGanThem(kh) {
  let n = 0;
  for (const m of MUC.filter(m => m.kho)) {
    const ds = await napNguon(m.id); if (!ds || !ds.length) continue;
    const co = kh.tl[m.id] || [], toiDa = m.id === 'tro' ? 2 : 1;
    if (co.length >= toiDa) continue;
    goiY(kh, ds.filter(x => !co.some(i => i.ref === x.ref)), toiDa - co.length, m.id === 'classlive' || m.id === 'slide' ? 8 : 6)
      .forEach(x => { (kh.tl[m.id] = kh.tl[m.id] || []).push(tuNguon(x, true)); n++; });
  }
  const moi = await themMoi(kh);
  n += moi; await danhDauDaThay(kh);
  kh.sua = Date.now(); luu();
  bao(n ? 'Đã gắn thêm ' + n + ' tài liệu có sẵn.' : 'Không tìm thêm được tài liệu có sẵn nào hợp với bài này.');
  veKH(kh);
}

const NHAN_NGUON = { kho: ['co-san', 'Có sẵn'], link: ['link', 'Link'], tep: ['tep', 'Tệp'] };
function trangThaiCL(i) {
  const d = DU.classlive && DU.classlive.find(x => x.ref === i.ref);
  if (!d) return '';
  return d.lan ? `<span class="nhan-nho">🕒 Đã trình chiếu ${d.lan} lần</span>` : '<span class="nhan-nho cho-day">⏳ Chưa bắt đầu</span>';
}
async function veMuc(kh, m) {
  const el = $(`.muc[data-m="${m.id}"]`); if (!el) return;
  const co = kh.tl[m.id] || [];
  const ve = (goiHTML = '') => {
    el.innerHTML = `<div class="dau-muc"><span class="ic emo">${m.icon}</span><div><span class="than">${m.than}</span><h3>${m.ten}</h3><div class="ghi">${m.goi}</div></div></div>
      <div class="ds-tl">${co.length ? co.map(i => {
        const [lc, lt] = NHAN_NGUON[i.nguon] || ['', ''];
        const moChinh = m.id === 'classlive' && i.nguon === 'kho' ? '▶ Bắt đầu Live' : '▶ Mở';
        return `<div class="tl" data-i="${i.id}">
          <span class="ic emo">${esc(i.ic || m.icon)}</span>
          <div class="nd"><a href="${esc(i.url)}" target="_blank" rel="noopener" class="ten">${esc(i.ten)}</a>
            <div class="the"><span class="nhan-nho ${lc}">${lt}</span>${i.moi && Date.now() - i.moi < 7 * 864e5 ? '<span class="nhan-nho tu">🆕 Mới</span>' : ''}${i.tu ? '<span class="nhan-nho tu">✨ Máy tự gắn</span>' : ''}${i.nhan ? `<span class="nhan-nho">${esc(i.nhan)}</span>` : ''}${m.id === 'classlive' ? trangThaiCL(i) : ''}</div></div>
          <div class="nut-tl"><a class="nut nho xanh" href="${esc(i.url)}" target="_blank" rel="noopener">${moChinh}</a>${i.url2 ? `<a class="nut nho" href="${esc(i.url2)}" target="_blank" rel="noopener">✏️ Sửa</a>` : ''}
            <button class="nut nho mo" data-go="${i.id}" title="Gỡ khỏi kế hoạch">✕</button></div></div>`;
      }).join('') : '<div class="trong-muc">Chưa gắn.</div>'}</div>
      ${goiHTML}
      <div class="hang nut-muc">${m.kho ? '<button class="nut nho tim" data-a="kho">🔎 Chọn từ kho</button>' : ''}<button class="nut nho troi" data-a="link">🔗 Dán link</button><button class="nut nho vang" data-a="tep">📎 Tải tệp</button>
        ${m.id === 'classlive' ? '<a class="nut nho mo" href="../classlive/#/gv" target="_blank" rel="noopener">＋ Soạn bài ClassLive</a>' : ''}${m.id === 'slide' ? '<a class="nut nho mo" href="../taoslide/" target="_blank" rel="noopener">＋ Tạo slide từ giáo án</a>' : ''}</div>`;
    $$('[data-go]', el).forEach(b => b.onclick = () => { const g = co.find(i => i.id === b.dataset.go); if (g && g.ref) kh.daThay = [...new Set([...(kh.daThay || []), m.id + '|' + g.ref])]; kh.tl[m.id] = co.filter(i => i.id !== b.dataset.go); kh.sua = Date.now(); luu(); veMuc(kh, m); });
    $$('[data-gy]', el).forEach(b => b.onclick = () => { const x = (DU[m.id] || []).find(x => x.ref === b.dataset.gy); if (!x) return; (kh.tl[m.id] = kh.tl[m.id] || []).push(tuNguon(x)); kh.sua = Date.now(); luu(); veMuc(kh, m); });
    $$('[data-dn]', el).forEach(b => b.onclick = hopDangNhap);
    $('[data-a="link"]', el).onclick = () => hopLink(kh, m);
    $('[data-a="tep"]', el).onclick = () => hopTep(kh, m);
    if ($('[data-a="kho"]', el)) $('[data-a="kho"]', el).onclick = () => hopKho(kh, m);
  };
  ve();
  if (!m.kho) return;
  const ds = await napNguon(m.id);
  if (ds === null) { ve('<div class="goi-y ghi">🎬 <a href="#" data-dn>Đăng nhập tài khoản ClassLive</a> để thấy các bài ' + (m.id === 'slide' ? 'trong Tạo slide' : 'ClassLive') + ' của cô.</div>'); return; }
  const gy = goiY(kh, ds.filter(x => !co.some(i => i.ref === x.ref)), m.id === 'tro' ? 4 : 3, 5);
  if (ds.canDN && !gy.length) { ve('<div class="goi-y ghi">🎬 <a href="#" data-dn>Đăng nhập tài khoản ClassLive</a> để thấy cả các bài trong Tạo slide của cô.</div>'); return; }
  ve(gy.length ? `<div class="goi-y"><span class="ghi">💡 Gợi ý:</span>${gy.map(x => `<button class="chip-gy" data-gy="${esc(x.ref)}" title="${esc(x.nhan || '')}">＋ <span class="emo">${esc(x.ic || m.icon)}</span> ${esc(x.tenHien || x.ten)}${x.loai === 'tro' ? ` <small>${esc(x.nhan.split(' • ')[0])}</small>` : ''}</button>`).join('')}</div>` : '');
}

/* ===================== Chọn từ kho ===================== */
async function hopKho(kh, m) {
  const h = hop(`<h2>${m.icon} Chọn ${m.ten.toLowerCase()} có sẵn</h2>
    <div class="hang"><input class="o-nhap" id="tk" placeholder="🔎 Gõ tên bài, tên trò…" style="flex:1 1 260px"><label class="ghi hang" style="gap:6px;cursor:pointer"><input type="checkbox" id="moiNhom"> Mọi môn – khối</label></div>
    <div class="ds-kho" id="dsKho"><div class="ghi">Đang tải…</div></div>
    <div class="hang" style="margin-top:12px"><button class="nut mo" id="dong">Xong</button></div>`, { rong: 760 });
  $('#dong', h.el).onclick = () => { h.tat(); veMuc(kh, m); };
  const ds = await napNguon(m.id, m.id === 'classlive' || m.id === 'slide');   // luôn đọc lại: bài cô vừa làm ở ClassLive / SlideBox cũng có
  const veDS = () => {
    const box = $('#dsKho', h.el);
    if (ds === null) { box.innerHTML = '<div class="ghi">Cô <a href="#" id="dnKho">đăng nhập tài khoản ClassLive</a> để thấy bài của cô.</div>'; $('#dnKho', h.el).onclick = e => { e.preventDefault(); h.tat(); hopDangNhap(); }; return; }
    const tk = boDau($('#tk', h.el).value).toLowerCase(), moi = $('#moiNhom', h.el).checked, co = kh.tl[m.id] || [];
    let r = ds.filter(x => (moi || !x.nhom.length || x.nhom.includes(kh.nhom)) && (!tk || boDau(x.ten + ' ' + (x.nhan || '')).toLowerCase().includes(tk)));
    const diem = new Map(goiY(kh, r, 999, 0.5).map((x, i) => [x, i]));
    r = r.sort((a, b) => (diem.has(a) ? diem.get(a) : 1e4) - (diem.has(b) ? diem.get(b) : 1e4));
    box.innerHTML = r.length ? r.slice(0, 150).map(x => {
      const da = co.some(i => i.ref === x.ref);
      return `<div class="kho-dong${da ? ' da' : ''}"><span class="ic emo">${esc(x.ic || m.icon)}</span><div class="nd"><b>${esc(x.tenHien || x.ten)}</b><div class="ghi">${esc(x.nhan || '')}${x.loai === 'classlive' ? (x.lan ? ' • Đã trình chiếu ' + x.lan + ' lần' : ' • Chưa bắt đầu') : ''}</div></div>
        <a class="nut nho mo" href="${esc(x.url)}" target="_blank" rel="noopener">Xem</a><button class="nut nho ${da ? '' : 'xanh'}" data-r="${esc(x.ref)}">${da ? '✓ Đã gắn' : '＋ Gắn'}</button></div>`;
    }).join('') + (r.length > 150 ? `<div class="ghi">…còn ${r.length - 150} mục, cô gõ thêm để lọc.</div>` : '') : '<div class="ghi">Không thấy mục nào. Cô thử tích “Mọi môn – khối” hoặc gõ từ khác.</div>';
    $$('[data-r]', box).forEach(b => b.onclick = () => {
      const x = ds.find(x => x.ref === b.dataset.r), l = kh.tl[m.id] = kh.tl[m.id] || [];
      const i = l.findIndex(i => i.ref === x.ref);
      if (i >= 0) l.splice(i, 1); else l.push(tuNguon(x));
      kh.sua = Date.now(); luu(); veDS();
    });
  };
  veDS();
  $('#tk', h.el).oninput = veDS; $('#moiNhom', h.el).onchange = veDS; $('#tk', h.el).focus();
}

/* ===================== Dán link ===================== */
function doanTen(url) {
  try {
    const u = new URL(url), d = u.hostname.replace(/^www\./, '');
    if (/docs\.google\.com/.test(d)) return /presentation/.test(u.pathname) ? 'Google Trang trình bày' : /spreadsheets/.test(u.pathname) ? 'Google Trang tính' : /forms/.test(u.pathname) ? 'Google Biểu mẫu' : 'Google Tài liệu';
    if (/drive\.google\.com/.test(d)) return 'Tệp trên Google Drive';
    if (/canva\./.test(d)) return 'Thiết kế Canva';
    if (/youtube\.com|youtu\.be/.test(d)) return 'Video YouTube';
    if (/wordwall\.net/.test(d)) return 'Trò chơi Wordwall';
    if (/quizizz\.com|wayground\.com/.test(d)) return 'Quizizz';
    if (/kahoot\./.test(d)) return 'Kahoot';
    if (/blooket\.com/.test(d)) return 'Blooket';
    if (/scratch\.mit\.edu/.test(d)) return 'Dự án Scratch';
    if (/ptn1095\.github\.io/.test(d)) return 'Trang Cô Thùy Tin';
    return d;
  } catch (e) { return ''; }
}
const icLink = url => /youtube|youtu\.be/.test(url) ? '▶️' : /canva/.test(url) ? '🎨' : /docs\.google|drive\.google/.test(url) ? '📄' : /scratch\.mit/.test(url) ? '🐱' : '🔗';
function hopLink(kh, m) {
  const h = hop(`<h2>🔗 Dán link – ${m.ten}</h2>
    <form id="fL" class="cot">
      <label class="nhan">Link<input class="o-nhap" id="lUrl" required placeholder="https://…" autocomplete="off"></label>
      <label class="nhan">Tên hiện trong kế hoạch<input class="o-nhap" id="lTen" placeholder="VD: Video giới thiệu tủ lạnh"></label>
      <div class="ghi">Link Google Drive, Canva, YouTube, Wordwall… Tệp trên Drive nhớ chia sẻ “Bất kỳ ai có đường liên kết” nếu muốn học sinh mở được.</div>
      <div class="loi" id="lLoi"></div>
      <div class="hang"><button class="nut chinh" type="submit">Gắn</button><button class="nut mo" type="button" id="huy">Huỷ</button></div>
    </form>`, { rong: 520 });
  $('#huy', h.el).onclick = h.tat;
  let tenTu = true;
  $('#lTen', h.el).oninput = () => { tenTu = false; };
  $('#lUrl', h.el).oninput = e => { if (tenTu) $('#lTen', h.el).value = doanTen(chuanLink(e.target.value)); };
  $('#lUrl', h.el).focus();
  $('#fL', h.el).onsubmit = e => {
    e.preventDefault();
    const url = chuanLink($('#lUrl', h.el).value);
    if (!/^https?:\/\/[^\s.]+\.[^\s]+$/.test(url)) { $('#lLoi', h.el).textContent = 'Link chưa đúng. Cô chép cả link bắt đầu bằng https:// nhé.'; return; }
    (kh.tl[m.id] = kh.tl[m.id] || []).push({ id: maMoi(), nguon: 'link', loai: m.id, ten: $('#lTen', h.el).value.trim() || doanTen(url) || url, url, ic: icLink(url) });
    kh.sua = Date.now(); luu(); h.tat(); veMuc(kh, m);
  };
}
const chuanLink = s => { s = String(s || '').trim(); return s && !/^https?:\/\//i.test(s) && /^[\w-]+(\.[\w-]+)+/.test(s) ? 'https://' + s : s; };

/* ===================== Tải tệp ===================== */
const icTep = n => /\.pptx?$/i.test(n) ? '📊' : /\.docx?$/i.test(n) ? '📄' : /\.pdf$/i.test(n) ? '📕' : /\.xlsx?$/i.test(n) ? '📗' : /\.(png|jpe?g|gif|webp)$/i.test(n) ? '🖼️' : /\.(mp4|mov|webm)$/i.test(n) ? '🎞️' : /\.sb3$/i.test(n) ? '🐱' : '📎';
async function hopTep(kh, m) {
  CL = await nguoiDungCL();
  if (!CL) {
    const h = hop(`<h2>📎 Tải tệp lên</h2><p>Tệp được cất trong kho tệp ClassLive của cô, nên cô cần <b>đăng nhập tài khoản ClassLive</b> (email + mật khẩu ClassLive) trước.</p>
      <p class="ghi">Không muốn đăng nhập? Cô đưa tệp lên Google Drive rồi bấm <b>🔗 Dán link</b> cũng được.</p>
      <div class="hang"><button class="nut chinh" id="dn">Đăng nhập ClassLive</button><button class="nut mo" id="huy">Để sau</button></div>`, { rong: 480 });
    $('#huy', h.el).onclick = h.tat; $('#dn', h.el).onclick = () => { h.tat(); hopDangNhap(); };
    return;
  }
  const h = hop(`<h2>📎 Tải tệp – ${m.ten}</h2>
    <label class="tha" id="tha"><input type="file" id="tep" multiple hidden>📂 Bấm chọn tệp, hoặc kéo thả tệp vào đây<br><small>PowerPoint, Word, PDF, ảnh, video ngắn, Scratch… tối đa khoảng 50 MB mỗi tệp</small></label>
    <div class="ghi" style="margin-top:8px">Tệp tải lên mở được bằng link (ai có link đều xem được), không cần đăng nhập. Tệp lớn hoặc cần giữ kín thì cô dùng Google Drive + 🔗 Dán link.</div>
    <div id="tienDo" class="ghi" style="margin-top:8px"></div>
    <div class="hang" style="margin-top:10px"><button class="nut mo" id="huy">Đóng</button></div>`, { rong: 520 });
  $('#huy', h.el).onclick = h.tat;
  const len = async files => {
    for (const f of files) {
      $('#tienDo', h.el).textContent = '⏳ Đang tải ' + f.name + '…';
      try {
        const url = await taiTepLen(f);
        (kh.tl[m.id] = kh.tl[m.id] || []).push({ id: maMoi(), nguon: 'tep', loai: m.id, ten: f.name, url, ic: icTep(f.name), nhan: (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB' });
        kh.sua = Date.now(); luu();
      } catch (e) { $('#tienDo', h.el).textContent = '⚠️ ' + f.name + ': ' + e.message; veMuc(kh, m); return; }
    }
    h.tat(); veMuc(kh, m); bao('Đã gắn ' + files.length + ' tệp.');
  };
  $('#tep', h.el).onchange = e => e.target.files.length && len([...e.target.files]);
  const tha = $('#tha', h.el);
  tha.ondragover = e => { e.preventDefault(); tha.classList.add('keo'); };
  tha.ondragleave = () => tha.classList.remove('keo');
  tha.ondrop = e => { e.preventDefault(); tha.classList.remove('keo'); if (e.dataTransfer.files.length) len([...e.dataTransfer.files]); };
}

/* ===================== Đăng nhập (2 tài khoản) ===================== */
async function hopDangNhap() {
  CL = await nguoiDungCL();
  const h = hop(`<h2>🔑 Cô đăng nhập</h2>
    <div class="buoc"><b>① Lưu kế hoạch lên mạng</b> <span class="ghi">– mật khẩu trang Phiếu tương tác – Giáo viên</span>
      ${GV ? '<div class="hang"><span class="ok">✅ Đã đăng nhập: kế hoạch lưu lên Google Sheet, mở được ở máy khác.</span><button class="nut nho mo" id="dxGV">Đăng xuất</button></div>'
        : `<form id="fGV" class="hang"><input class="o-nhap" type="password" id="mk" placeholder="Mật khẩu" autocomplete="current-password" required style="flex:1 1 200px"><button class="nut nho chinh" type="submit">Đăng nhập</button></form><div class="loi" id="gvLoi"></div>`}</div>
    <div class="buoc"><b>② Tài khoản ClassLive</b> <span class="ghi">– để thấy bài ClassLive, bài Tạo slide của cô và tải tệp lên</span>
      ${CL ? `<div class="hang"><span class="ok">✅ ${esc(anEmail(CL.email))}</span><button class="nut nho mo" id="dxCL">Đăng xuất</button></div>`
        : `<form id="fCL" class="cot"><div class="hang"><input class="o-nhap" type="email" id="em" placeholder="Email" autocomplete="username" required style="flex:1 1 200px"><input class="o-nhap" type="password" id="mk2" placeholder="Mật khẩu ClassLive" autocomplete="current-password" required style="flex:1 1 160px"></div><div class="hang"><button class="nut nho chinh" type="submit">Đăng nhập</button></div></form><div class="loi" id="clLoi"></div>`}</div>
    <div class="hang" style="margin-top:10px"><button class="nut mo" id="dong">Đóng</button></div>`, { rong: 560 });
  const xong = () => { h.tat(); veLai(); };
  $('#dong', h.el).onclick = h.tat;
  if ($('#dxGV', h.el)) $('#dxGV', h.el).onclick = () => { GV = null; ghiLS(KEY_GV, null); trangThai = 'cho'; xong(); };
  if ($('#dxCL', h.el)) $('#dxCL', h.el).onclick = async () => { await dangXuatCL(); CL = null; delete DU.classlive; delete DU.slide; xong(); };
  if ($('#fGV', h.el)) $('#fGV', h.el).onsubmit = async e => {
    e.preventDefault(); const mk = $('#mk', h.el).value; $('#gvLoi', h.el).textContent = 'Đang kiểm tra…';
    try {
      const d = await fetch(URL_MAC_DINH + '?action=kiemtra&mk=' + encodeURIComponent(mk), { cache: 'no-store' }).then(r => r.json());
      if (!d.ok) { $('#gvLoi', h.el).textContent = d.loi || 'Sai mật khẩu.'; return; }
      GV = { url: URL_MAC_DINH, mk }; ghiLS(KEY_GV, GV); bao('Cô đã đăng nhập.');
      await taiCuaCo(); if (trangThai === 'cho') luu();
      xong();
    } catch (err) { $('#gvLoi', h.el).textContent = 'Không kết nối được. Cô kiểm tra mạng rồi thử lại.'; }
  };
  if ($('#fCL', h.el)) $('#fCL', h.el).onsubmit = async e => {
    e.preventDefault(); $('#clLoi', h.el).textContent = 'Đang đăng nhập…';
    try { CL = await dangNhapCL($('#em', h.el).value, $('#mk2', h.el).value); delete DU.classlive; delete DU.slide; bao('Đã đăng nhập ClassLive.'); xong(); }
    catch (err) { $('#clLoi', h.el).textContent = err.message; }
  };
}

/* ===================== Điều hướng ===================== */
function veLai() {
  $$('.man').forEach(m => m.remove());
  const mm = location.hash.match(/^#\/moi\?(.*)$/);
  if (mm) {
    const q = new URLSearchParams(mm[1]), nhom = q.get('nhom') || '', ten = q.get('ten') || '';
    const so = soBai(ten)[0], co = CO.kh.find(k => k.nhom === nhom && (so ? soBai(k.ten)[0] === so : k.ten === ten));
    if (co) { location.replace('#/kh/' + co.id); return; }
    history.replaceState(null, '', '#/'); trangChu(); hopKH(null, { nhom, ten }); return;
  }
  const m = location.hash.match(/^#\/kh\/([\w-]+)/);
  const kh = m && CO.kh.find(k => k.id === m[1]);
  if (kh) veKH(kh); else trangChu();
  scrollTo(0, 0);
}
window.addEventListener('hashchange', veLai);
(async function batDau() {
  DMUC.tai();
  await taiCuaCo();
  CL = await nguoiDungCL();
  veLai();
  tuDongCapNhat().catch(e => console.warn('Tự cập nhật tài liệu mới chưa được', e));
})();
// Cô quay lại thẻ này (vừa tạo bài ở ClassLive / SlideBox / Tạo slide): đọc lại bài của cô, tự gắn bài mới vào đúng kế hoạch
let lanDoc = Date.now();
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || Date.now() - lanDoc < 5000 || $('.man')) return;
  lanDoc = Date.now();
  await Promise.all(['classlive', 'slide'].map(id => napNguon(id, true)));
  CL = await nguoiDungCL();
  const truoc = JSON.stringify(CO.kh.map(k => k.tl));
  await tuDongCapNhat().catch(() => {});
  if (JSON.stringify(CO.kh.map(k => k.tl)) === truoc) { const y = scrollY; veLai(); scrollTo(0, y); }
});
export { nhomCua };
