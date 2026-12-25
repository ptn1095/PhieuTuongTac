// Góc trò chơi – Cô Thùy Tin
// Hai cách dùng: (1) trên máy cô, chiếu lên bảng; (2) cô gửi link ?choi=<trò>&bo=<bộ>, học sinh tự chơi trên máy mình.
// Điểm gửi về Google Sheet nhận điểm phiếu (trang tính "TroChoi"); bộ câu cô soạn lưu ở trang tính "NoiDungTroChoi".
import { $, $$, esc, the, hop, bao, am, amTat, datAm, phaoGiay, soVN, boDau, hinhHTML } from './chung.js';
import { KHO } from './kho.js';
import { coTheLay, layTuNganHang } from './nguon-nganhang.js';
import { taoXlsx, taiXuong } from './xlsx.js';
import { doiDuoc } from './doitro.js';
import nghieng from './tro/nghieng.js';
import timtu from './tro/timtu.js';
import ochu from './tro/ochu.js';
import duoihinh from './tro/duoihinh.js';
import latthe from './tro/latthe.js';
import sapxep from './tro/sapxep.js';
import matthu from './tro/matthu.js';
import bienmat from './tro/bienmat.js';
import mauchu from './tro/mauchu.js';
import tinhnham from './tro/tinhnham.js';
import cobao from './tro/cobao.js';

const TRO = [nghieng, timtu, ochu, duoihinh, latthe, sapxep, matthu, bienmat, mauchu, tinhnham, cobao];
const tim = id => TRO.find(t => t.id === id);
// Cô chọn số lượng mỗi phiên: số cặp thẻ (Lật thẻ) hoặc số câu hỏi (Nghiêng đầu). Giá trị đi theo opt.soCap / lượt nd.cap / link ?cap=
const SO_LUONG = tro => tro.soCap ? { ds: tro.soCap, don: 'cặp', tieuDe: '🃏 Số cặp thẻ', mac: 'Dễ 6 cặp • Vừa 8 cặp • Khó 10 cặp.', dem: nd => nd && nd.cap ? nd.cap.length : 0, thua: 'cặp thẻ' }
  : tro.soCau ? { ds: tro.soCau, don: 'câu', tieuDe: '🔢 Số câu hỏi mỗi phiên', mac: 'Dễ 8 câu • Vừa 10 câu • Khó 12 câu. Bấm Chơi lại thì đổi sang câu khác, giữ nguyên số câu.', dem: nd => nd && nd.cau ? nd.cau.length : 0, thua: 'câu' } : null;
const donSL = tro => (SO_LUONG(tro) || { don: 'cặp' }).don;
const URL_MAC_DINH = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec';
const KEY_GV = 'coThuyTin_gv', KEY_HS = 'gtc_hs', KEY_RIENG = 'gtc_bo_rieng', KEY_CHON = 'gtc_chon';
const MUC = [['de', 'Dễ'], ['vua', 'Vừa'], ['kho', 'Khó']];
const app = $('#app');
const docLS = (k, md) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? md; } catch (e) { return md; } };
const ghiLS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

let GV = docLS(KEY_GV, null);
const URL_GS = () => (GV && GV.url) || URL_MAC_DINH;
let LOP = {}, DS_LOP = [], BO_CO = [], BO_CL = [], daTaiBo = false;
const Q = new URLSearchParams(location.search);
const CHE_DO_HS = Q.has('choi');

/* ===== Tải dữ liệu ===== */
async function taiLop() {
  try { LOP = await fetch('../lop.json').then(r => r.json()); } catch (e) { LOP = {}; }
}
const tenKhoi = { 'khoi-3': 'Khối 3', 'khoi-4': 'Khối 4', 'khoi-5': 'Khối 5', 'khoi-6': 'Khối 6', 'khoi-7': 'Khối 7', 'khoi-8': 'Khối 8', 'khoi-9': 'Khối 9', 'doi-tuyen': 'Đội tuyển' };
function tatCaLop() {
  const s = new Set(Object.values(LOP).flat());
  DS_LOP.forEach(r => s.add(r[0]));
  return [...s];
}
function chonLopHTML(chon = '') {
  let h = '<option value="">– Chọn lớp –</option>';
  const da = new Set();
  Object.entries(LOP).forEach(([k, ds]) => {
    h += `<optgroup label="${esc(tenKhoi[k] || k)}">` + ds.map(l => { da.add(l); return `<option${l === chon ? ' selected' : ''}>${esc(l)}</option>`; }).join('') + '</optgroup>';
  });
  const khac = tatCaLop().filter(l => !da.has(l));
  if (khac.length) h += '<optgroup label="Lớp khác">' + khac.map(l => `<option${l === chon ? ' selected' : ''}>${esc(l)}</option>`).join('') + '</optgroup>';
  return h;
}
async function taiDanhSach() {
  if (!GV || !GV.mk) return;
  try {
    const d = await fetch(URL_GS() + '?action=dslop&mk=' + encodeURIComponent(GV.mk), { cache: 'no-store' }).then(r => r.json());
    if (d.ok) DS_LOP = d.danhSach || [];
  } catch (e) {}
}
/** Bộ câu cô soạn: đọc từ Google Sheet (ai cũng đọc được), kèm bản lưu tạm trên máy nếu chưa lưu lên được. */
async function taiBoCo(id) {
  try {
    const d = await fetch(URL_GS() + '?action=nddoc' + (id ? '&id=' + encodeURIComponent(id) : ''), { cache: 'no-store' }).then(r => r.json());
    if (d.ok) { if (!id) { BO_CO = d.bo; napDM(); if (napSao() && $('#xemTC') && !$('.man')) veXem(); } daTaiBo = true; return d.bo; }
  } catch (e) {}
  return [];
}
const boRieng = () => docLS(KEY_RIENG, []);
async function taiBoClassLive() {
  try {
    const ds = await fetch('../classlive/bocauhoi/danhsach.json').then(r => r.json());
    BO_CL = ds.filter(b => !b.anh).map(b => ({ id: 'cl-' + b.file.replace(/\.json$/, ''), file: b.file, ten: b.title, mota: b.mota, nd: null, tro: 'nghieng', loai: 'cl' }));
  } catch (e) { BO_CL = []; }
}
async function napClassLive(b) {
  if (b.nd) return b.nd;
  const d = await fetch('../classlive/bocauhoi/' + b.file).then(r => r.json());
  // Câu 4 lựa chọn → giữ đáp án đúng + 1 đáp án sai ngẫu nhiên. Bỏ các lựa chọn kiểu "Cả A và B", "Tất cả…"
  const cau = (d.items || []).filter(i => i.type === 'quiz' && Array.isArray(i.o) && i.o[i.a] != null).map(i => {
    const sai = i.o.filter((x, k) => k !== i.a && !/^(cả|tất cả|không có|a và|b và)/i.test(String(x).trim()));
    return { hoi: String(i.q).replace(/^Câu\s*\d+\s*[:.]\s*/i, ''), dung: i.o[i.a], sai: sai[Math.floor(Math.random() * sai.length)] || i.o.find((x, k) => k !== i.a) };
  });
  b.nd = { cau };
  return b.nd;
}
/* Thư viện mẫu theo khối lớp (trochoi/kho/*.json, dựng bằng tools/build_trochoi.mjs) */
const NHOM_TEN = { cn3: 'Công nghệ 3', cn4: 'Công nghệ 4', cn5: 'Công nghệ 5', tin3: 'Tin học 3', tin4: 'Tin học 4', tin5: 'Tin học 5',
  tin6: 'Tin học 6', tin7: 'Tin học 7', tin8: 'Tin học 8', tin9: 'Tin học 9', scratch: 'Scratch', minecraft: 'MakeCode Minecraft' };
/* Môn, khối cô tự thêm (assets/js/danhmuc.js) */
const DMUC = window.DanhMuc, NHOM_GOC = new Set(Object.keys(NHOM_TEN));
function napDM() {   // + mã nhóm đang gắn trong các bộ của cô
  const co = new Map(DMUC.nhom().map(g => [g.id, g.ten]));
  BO_CO.concat(boRieng()).flatMap(b => (b.nd && b.nd._nhom) || []).forEach(n => { if (!NHOM_GOC.has(n) && DMUC.tenId(n)) co.set(n, DMUC.tenId(n)); });
  Object.keys(NHOM_TEN).forEach(n => { if (!NHOM_GOC.has(n) && !co.has(n)) delete NHOM_TEN[n]; });
  co.forEach((t, n) => { NHOM_TEN[n] = t; });
}
const capHoc = () => { const m = Object.keys(NHOM_TEN).filter(n => !NHOM_GOC.has(n)); return CAP_HOC.concat(m.length ? [['📗 Môn, khối cô thêm', m]] : []); };
const CAP_HOC = [['👩‍🏫 Kho cô Thùy Tin', ['co', 'sao']], ['🌱 Tiểu học', ['cn3', 'cn4', 'cn5', 'tin3', 'tin4', 'tin5']], ['🎓 THCS', ['tin6', 'tin7', 'tin8', 'tin9']], ['🧩 Chuyên đề', ['scratch', 'minecraft']]];
/* Kho cô Thùy Tin: các bộ cô tự soạn (co) và các bộ cô đánh dấu sao (sao) */
const KHO_CO = { co: 'Bộ cô soạn', sao: '⭐ Bộ hay dùng' };
const tenMuc = n => NHOM_TEN[n] || KHO_CO[n] || n;
const demKhoCo = (tro, n) => n === 'co' ? BO_CO.filter(b => b.tro === tro.id).length + boRieng().filter(b => b.tro === tro.id && !BO_CO.some(c => c.id === b.id)).length
  : (SAO[tro.id] || []).length;
const moiKhoi = t => !t.coBo || t.id === 'cobao';   // trò không cần nội dung theo bài → dùng được cho mọi khối
const TV = {}; let MUC_TV = null;
async function taiTV(id) {
  if (!TV[id] && !['nghieng', 'timtu', 'ochu', 'duoihinh', 'latthe', 'sapxep', 'matthu', 'bienmat'].includes(id)) TV[id] = Promise.resolve([]);   // trò không có thư viện
  if (!TV[id]) TV[id] = fetch('kho/' + id + '.json').then(r => r.ok ? r.json() : []).catch(() => []);
  return TV[id];
}
const tvDaTai = id => Array.isArray(TV[id + '_ds']) ? TV[id + '_ds'] : [];
async function napTV(id) { TV[id + '_ds'] = await taiTV(id); return TV[id + '_ds']; }
async function taiMuc() { if (!MUC_TV) MUC_TV = await fetch('kho/muc.json').then(r => r.json()).catch(() => ({ tro: {} })); return MUC_TV; }
/** số bộ có sẵn (kho sẵn + thư viện) của trò cho một khối / chuyên đề */
const demBo = (tro, n) => !NHOM_GOC.has(n) ? cacBo(tro).filter(b => (b.nhom || []).includes(n)).length : (KHO[tro.id] || []).filter(b => (b.nhom || []).includes(n)).length + ((((MUC_TV || {}).tro || {})[tro.id] || {})[n] || 0);
function cacBo(tro) {
  const san = (KHO[tro.id] || []).map(b => ({ ...b, loai: 'san' }));
  const tv = tvDaTai(tro.id).map(b => ({ ...b, loai: 'tv' }));
  const nhan = b => ({ ...b, nhom: (b.nd && b.nd._nhom) || [] });
  const co = BO_CO.filter(b => b.tro === tro.id).map(b => ({ ...nhan(b), loai: 'co' }));
  const rieng = boRieng().filter(b => b.tro === tro.id && !co.some(c => c.id === b.id)).map(b => ({ ...nhan(b), loai: 'may' }));
  const cl = tro.id === 'nghieng' ? BO_CL : [];
  return [...co, ...rieng, ...san, ...tv, ...cl];
}
async function timBo(tro, id) {
  if (id && id.startsWith('cl-') && !BO_CL.length) await taiBoClassLive();
  if (id && id.startsWith('tv-')) await napTV(tro.id);   // bộ câu hỏi ClassLive (trang học sinh chưa tải sẵn)
  let b = cacBo(tro).find(x => x.id === id);
  if (!b && id && !id.startsWith('san-') && !id.startsWith('cl-') && !id.startsWith('tv-')) { const r = await taiBoCo(id); if (r[0]) b = { ...r[0], loai: 'co' }; }
  if (b && b.loai === 'cl') await napClassLive(b);
  return b || null;
}

/* ===== Gửi điểm (hàng chờ dùng chung với phiếu: mạng yếu thì tự gửi lại) ===== */
const CHO = 'coThuyTin_choGui';
const docCho = () => docLS(CHO, []);
const ghiCho = a => { try { a.length ? localStorage.setItem(CHO, JSON.stringify(a)) : localStorage.removeItem(CHO); } catch (e) {} };
const guiMot = url => fetch(url, { method: 'GET', mode: 'no-cors', cache: 'no-store' });
function guiLaiCho() { docCho().forEach(x => guiMot(x.url).then(() => ghiCho(docCho().filter(y => y.url !== x.url)), () => {})); }
window.addEventListener('online', guiLaiCho);
if (docCho().length) { guiLaiCho(); setInterval(guiLaiCho, 20000); }
function guiDiem(p, baoKQ) {
  const url = URL_GS() + '?' + new URLSearchParams({ action: 'trochoi', ...p }).toString();
  guiMot(url).then(() => baoKQ('ok'), () => { const a = docCho(); a.push({ url, luc: Date.now() }); ghiCho(a); baoKQ('cho'); });
}

/* ===== Khung trang ===== */
function dauTrang() {
  return `<header class="dau"><div class="thanh clay">
    <a class="logo" href="./"><div class="bieu emo">🎮</div><div><h1>Góc <span>trò chơi</span></h1><p>Khởi động đầu giờ • Ôn bài cuối giờ</p></div></a>
    <div class="dk">
      <a class="nut nho" href="../cothuytools/">🧰 CoThuyTools</a>
      ${GV ? `<a class="nut nho" href="../giaovien/#trochoi" target="_blank" rel="noopener">📊 Xem điểm</a>` : ''}
      <button class="nut nho" id="nutCo">${GV ? '✅ Cô đã đăng nhập' : '🔑 Cô đăng nhập'}</button>
      <button class="nut nho" id="nutAm" title="Bật / tắt âm thanh">${amTat() ? '🔇' : '🔊'}</button>
    </div></div></header>`;
}
function ganDau() {
  $('#nutAm').onclick = e => { datAm(!amTat()); e.currentTarget.textContent = amTat() ? '🔇' : '🔊'; am('bam'); };
  $('#nutCo').onclick = () => GV ? hopDangXuat() : dangNhap();
}
function dangNhap(sau) {
  const h = hop(`<h2>🔑 Cô đăng nhập</h2>
    <p class="ghi">Dùng mật khẩu của trang <b>Phiếu tương tác – Giáo viên</b>. Đăng nhập để lấy danh sách lớp, soạn bộ câu hỏi và xem điểm.</p>
    <form id="fDN" class="cot"><label class="nhan">Mật khẩu<input class="o-nhap" type="password" id="mk" autocomplete="current-password" required></label>
    <div class="loi" id="dnLoi"></div><div class="hang"><button class="nut chinh" type="submit">Đăng nhập</button><button class="nut mo" type="button" id="huy">Để sau</button></div></form>`, { rong: 440 });
  $('#huy', h.el).onclick = h.tat;
  $('#mk', h.el).focus();
  $('#fDN', h.el).onsubmit = async e => {
    e.preventDefault();
    const mk = $('#mk', h.el).value, url = URL_MAC_DINH;
    $('#dnLoi', h.el).textContent = 'Đang kiểm tra…';
    try {
      const d = await fetch(url + '?action=kiemtra&mk=' + encodeURIComponent(mk), { cache: 'no-store' }).then(r => r.json());
      if (!d.ok) { $('#dnLoi', h.el).textContent = d.loi || 'Sai mật khẩu.'; return; }
      GV = { url, mk }; ghiLS(KEY_GV, GV); h.tat(); bao('Cô đã đăng nhập.');
      await taiDanhSach(); sau ? sau() : veLai();
    } catch (err) { $('#dnLoi', h.el).textContent = 'Không kết nối được. Cô kiểm tra mạng rồi thử lại.'; }
  };
}
function hopDangXuat() {
  const h = hop(`<h2>Cô đã đăng nhập</h2><p class="ghi">Máy này đang nhớ mật khẩu của cô. Nếu đây là máy chung của học sinh, cô nên đăng xuất.</p>
    <div class="hang"><button class="nut" id="dx">Đăng xuất</button><button class="nut mo" id="dong">Đóng</button></div>`, { rong: 420 });
  $('#dong', h.el).onclick = h.tat;
  $('#dx', h.el).onclick = () => { GV = null; DS_LOP = []; ghiLS(KEY_GV, null); h.tat(); veLai(); };
}

/* ===== Xem trước nội dung một bộ (từ khoá, câu hỏi…) ===== */
const sachTT = x => String(x == null ? '' : x).replace(/<[^>]+>/g, '').trim();
/** Vài mục đầu tiên của bộ – hiện ngay dưới tên bộ */
function nganBo(nd) {
  if (!nd) return '';
  const ds = nd.tu ? nd.tu.map(t => typeof t === 'string' ? t : t.tu) : nd.hang ? nd.hang.map(h => h.dap) : nd.cap ? nd.cap.map(c => c.a + ' ↔ ' + c.b)
    : nd.cau && nd.cau[0] && nd.cau[0].dap ? nd.cau.map(c => c.dap) : nd.cau ? nd.cau.map(c => c.hoi) : nd.bai ? nd.bai.map(b => b.ten) : nd.hinh ? nd.hinh : nd.lenh ? nd.lenh : [];
  const n = nd.cau && !nd.cau[0].dap ? 2 : nd.hinh ? 14 : 6;
  return ds.slice(0, n).map(sachTT).join(nd.hinh ? ' ' : ' • ') + (ds.length > n ? ' …' : '');
}
/** Toàn bộ nội dung – trong hộp Xem */
function dayBo(nd) {
  if (!nd) return '<p class="ghi">Bộ này chưa có nội dung.</p>';
  const li = a => '<ol class="xt-ds">' + a.map(x => `<li>${x}</li>`).join('') + '</ol>';
  if (nd.hang) return `<p>🔑 Từ khoá hàng dọc: <b class="xt-khoa">${esc(nd.khoa)}</b></p>` + li(nd.hang.map(h => `${esc(sachTT(h.hoi))} → <b>${esc(h.dap)}</b>`));
  if (nd.tu) return `<div class="xt-chip">${nd.tu.map(t => typeof t === 'string' ? `<span>${esc(t)}</span>` : `<span title="${esc(t.goiy || '')}"><b>${esc(t.tu)}</b>${t.goiy ? ' – ' + esc(sachTT(t.goiy)) : ''}</span>`).join('')}</div>`;
  if (nd.cap) return li(nd.cap.map(c => `${esc(c.a)} ↔ <b>${esc(c.b)}</b>`));
  if (nd.cau && nd.cau[0] && nd.cau[0].dap) return li(nd.cau.map(c => `<span class="emo">${(c.hinh || []).map(esc).join(' + ')}</span> → <b>${esc(c.dap)}</b>${c.goiy ? ' <span class="ghi">(' + esc(c.goiy) + ')</span>' : ''}`));
  if (nd.cau) return li(nd.cau.map(c => `${esc(sachTT(c.hoi))}<br><span class="xt-dung">✓ ${esc(sachTT(c.dung))}</span>${c.sai ? ` <span class="xt-sai">✗ ${esc(sachTT(c.sai))}</span>` : ''}`));
  if (nd.bai) return nd.bai.map(b => `<h4>${esc(b.ten)}</h4>` + li(b.buoc.map(esc))).join('');
  if (nd.hinh) return `<div class="xt-hinh">${nd.hinh.map(h => hinhHTML(h)).join('')}</div>`;
  if (nd.lenh) return li(nd.lenh.map(esc));
  return '';
}

/* Chủ đề (đoán theo tên và nội dung bộ) */
const CHU_DE = [
  ['thietbi', '💻 Máy tính, thiết bị', /may tinh|thiet bi|ban phim|chuot|man hinh|phan cung|phan mem|cpu|o cung|may in|laptop|webcam/],
  ['internet', '🌐 Internet, an toàn mạng', /internet|mang may tinh|website|trang web|thu dien tu|email|tim kiem|an toan|mat khau|trinh duyet|wifi/],
  ['vanban', '📝 Soạn thảo, trình chiếu', /soan thao|van ban|trinh chieu|trang chieu|dinh dang|powerpoint|slide|phong chu|hieu ung/],
  ['bangtinh', '📊 Bảng tính', /bang tinh|o tinh|cong thuc|countif|sumif|\bsum\b|bieu do|excel|dia chi o/],
  ['laptrinh', '🧩 Lập trình, thuật toán', /lap trinh|thuat toan|scratch|khoi lenh|vong lap|cau truc lap|re nhanh|chuong trinh|makecode|bien nho|su kien/],
  ['thongtin', '💡 Thông tin, tệp, thư mục', /thong tin|tep|thu muc|du lieu|luu tru|so do/],
  ['congnghe', '🔧 Công nghệ đời sống', /den hoc|quat dien|hoa|cay canh|do dung|san pham|thiet ke|lap rap|mo hinh|may thu|ti vi|sang che/],
  ['ontap', '📘 Ôn tập, đề cương', /on tap|de cuong|hoc ki|danh gia/]
];
const CHU_CUA = new WeakMap();
function chuDeBo(b) {
  if (CHU_CUA.has(b)) return CHU_CUA.get(b);
  if (b.loai === 'co' || b.loai === 'may') { const r = (b.nd && b.nd._cd) || []; CHU_CUA.set(b, r); return r; }   // bộ của cô: chỉ theo chủ đề cô tự tích
  const ten = boDau(b.ten.toLowerCase()), nd = boDau((ten + ' ' + (b.mota || '') + ' ' + (b.nd ? JSON.stringify(b.nd) : '')).toLowerCase());
  const r = CHU_DE.filter(([k, , re]) => re.test(k === 'ontap' ? ten : nd)).map(x => x[0]);
  CHU_CUA.set(b, r); return r;
}
/* ⭐ Bộ hay dùng: nhớ trên máy, luôn xếp lên đầu */
/* ⭐ cả trò chơi lẫn bộ câu: lưu trên máy, cô đăng nhập thì lưu cả lên Google Sheet (dòng "trochoi-sao") để máy khác cũng thấy */
const KEY_SAO = 'gtc_sao', KEY_SAO_TRO = 'gtc_sao_tro', ID_SAO = 'trochoi-sao';
let SAO = docLS(KEY_SAO, {}), SAO_TRO = docLS(KEY_SAO_TRO, []);
const coSao = (t, id) => (SAO[t] || []).includes(id);
let henSao;
function guiSao() {
  if (!GV || !GV.mk) return;
  clearTimeout(henSao);
  henSao = setTimeout(() => fetch(URL_GS(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: GV.mk, id: ID_SAO, tro: 'sao', ten: 'Đánh dấu sao Góc trò chơi', nd: JSON.stringify({ bo: SAO, tro: SAO_TRO }) }) }).catch(() => {}), 800);
}
const doiSao = (t, id) => { const a = SAO[t] = SAO[t] || []; const i = a.indexOf(id); i < 0 ? a.unshift(id) : a.splice(i, 1); ghiLS(KEY_SAO, SAO); guiSao(); return i < 0; };
const doiSaoTro = id => { const i = SAO_TRO.indexOf(id); i < 0 ? SAO_TRO.push(id) : SAO_TRO.splice(i, 1); ghiLS(KEY_SAO_TRO, SAO_TRO); guiSao(); return i < 0; };
/** đọc sao đã lưu trên Google Sheet (sau khi tải các bộ của cô) */
function napSao() {
  const r = BO_CO.find(b => b.id === ID_SAO);
  if (!r || !r.nd) return false;
  SAO = r.nd.bo || {}; SAO_TRO = r.nd.tro || []; ghiLS(KEY_SAO, SAO); ghiLS(KEY_SAO_TRO, SAO_TRO);
  return true;
}
const xepTro = ds => ds.map((t, i) => [t, i]).sort((a, b) => SAO_TRO.includes(b[0].id) - SAO_TRO.includes(a[0].id) || a[1] - b[1]).map(x => x[0]);

/* ===== Trang chủ ===== */
const KEY_XEM = 'gtc_xem';
let XEM = docLS(KEY_XEM, { kieu: 'tro', nhom: '' });
const theTro = (t, dem) => `<button class="the-tc clay${SAO_TRO.includes(t.id) ? ' co-sao' : ''}" data-id="${t.id}" style="--c:${t.mau};--cn:${t.mauNhat}">
      <span class="sao-tro" role="button" tabindex="0" data-saotro="${t.id}" title="${SAO_TRO.includes(t.id) ? 'Bỏ sao' : 'Đánh dấu trò hay dùng (lên đầu)'}">${SAO_TRO.includes(t.id) ? '★' : '☆'}</span>
      ${dem ? `<span class="nhan-the so-bo">${dem}</span>` : t.nhan ? `<span class="nhan-the ${t.nhan === 'Webcam' ? 'moi' : ''}">${esc(t.nhan)}</span>` : ''}
      <div class="icon emo">${t.icon}</div><h3>${esc(t.ten)}</h3><p>${esc(t.mota)}</p></button>`;
function trangChu() {
  document.title = 'Góc trò chơi – Cô Thùy Tin';
  app.innerHTML = dauTrang() + `<main>
    <div class="chao"><h2>Hôm nay chơi trò gì nhỉ? 🎉</h2><p>Chọn một trò để chiếu lên bảng, hoặc bấm vào trò rồi chọn “Giao link” để cả lớp chơi trên máy của mình.</p></div>
    <div id="luotMo"></div>
    <div class="tab-xem" role="tablist"><button class="chip" data-kieu="tro" aria-pressed="${XEM.kieu !== 'nd'}">🎮 Chọn theo trò chơi</button>
      <button class="chip" data-kieu="nd" aria-pressed="${XEM.kieu === 'nd'}">📚 Chọn theo nội dung bài học</button></div>
    <div id="xemTC"></div></main>`;
  ganDau();
  veLuotMo();
  $$('.tab-xem .chip').forEach(b => b.onclick = () => { am('bam'); XEM.kieu = b.dataset.kieu; ghiLS(KEY_XEM, XEM); $$('.tab-xem .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); veXem(); });
  veXem();
}
async function veXem() {
  const el = $('#xemTC'); if (!el) return;
  const ganThe = () => $$('.the-tc', el).forEach(b => b.onclick = e => {
    const s = e.target.closest('[data-saotro]');
    if (s) { const co = doiSaoTro(s.dataset.saotro); am('bam'); bao(co ? '⭐ Đã đánh dấu trò hay dùng, trò này luôn lên đầu.' : 'Đã bỏ sao.'); veXem(); return; }
    am('bam');
    if (XEM.kieu === 'nd' && XEM.nhom) { const c = CHON[b.dataset.id] = CHON[b.dataset.id] || {}; c.loc = XEM.nhom; ghiLS(KEY_CHON, CHON); }
    location.hash = '#/tro/' + b.dataset.id;
  });
  if (XEM.kieu !== 'nd') { el.innerHTML = `<div class="luoi">${xepTro(TRO).map(t => theTro(t)).join('')}</div>`; return ganThe(); }
  let moCap = '';   // nhóm đang xổ ra (bộ lọc thu gọn 1 dòng)
  const veChon = () => { const c = $('.chon-nd', el); if (c) c.innerHTML = capHoc().map(([ten, ds]) => {
    const dang = ds.includes(XEM.nhom);
    return `<div class="cap-hoc${dang ? ' dang' : ''}${moCap === ten ? ' mo' : ''}"><button type="button" class="chip mo-cap" data-cap="${esc(ten)}" aria-expanded="${moCap === ten}">${ten}${dang ? `<span class="dang-chon">${esc(tenMuc(XEM.nhom))}</span>` : ''}<i>▾</i></button>`
      + `<div class="nhom-chip xo">${ds.map(n => `<button class="chip${KHO_CO[n] ? ' kho-co' : ''}" data-nhom="${esc(n)}" aria-pressed="${XEM.nhom === n}">${esc(tenMuc(n))}</button>`).join('')}</div></div>`;
  }).join('') + '<button type="button" class="chip dm-nut" data-themmuc="1">＋ Thêm môn, khối</button>'; const x = c && c.querySelector('.cap-hoc.mo .xo'); if (x) { x.style.left = '0px'; const r = x.getBoundingClientRect(), du = r.right - (innerWidth - 12); if (du > 0) x.style.left = -Math.min(du, r.left - 12) + 'px'; } };
  el.innerHTML = `<div class="khoi clay chon-nd"></div>
    <div id="ndTro"><div class="ghi" style="text-align:center;margin:18px">Cô chọn môn – khối lớp hoặc chuyên đề ở trên, máy sẽ hiện các trò chơi có sẵn nội dung phù hợp.</div></div>`;
  veChon();
  $('.chon-nd', el).onclick = e => {
    if (e.target.closest('[data-themmuc]')) return DMUC.mo({ loai: 'mon', xong: r => { napDM(); XEM.nhom = r.id; ghiLS(KEY_XEM, XEM); veChon(); veNd(); } });
    const m = e.target.closest('.mo-cap');
    if (m) { am('bam'); moCap = m.parentNode.classList.contains('mo') ? '' : m.dataset.cap; return veChon(); }
    const b = e.target.closest('[data-nhom]'); if (!b) return;
    am('bam'); XEM.nhom = b.dataset.nhom; ghiLS(KEY_XEM, XEM); moCap = ''; veChon(); veNd();
  };
  if (!document._dongCap) { document._dongCap = 1; document.addEventListener('click', e => { const c = $('.chon-nd'); if (c && c.querySelector('.cap-hoc.mo') && !e.composedPath().includes(c)) { c.querySelectorAll('.cap-hoc.mo').forEach(x => x.classList.remove('mo')); } }); }
  const veNd = async () => {
    const n = XEM.nhom; if (!n || !tenMuc(n) || n === tenMuc(n)) return;
    $('#ndTro').innerHTML = '<div class="ghi" style="text-align:center;margin:18px">Đang tải thư viện…</div>';
    await taiMuc();
    if ((KHO_CO[n] || !NHOM_GOC.has(n)) && !daTaiBo) await taiBoCo();
    if (XEM.nhom !== n || !$('#ndTro')) return;
    if (KHO_CO[n]) {
      const co = xepTro(TRO.filter(t => t.coBo && demKhoCo(t, n) > 0));
      $('#ndTro').innerHTML = `<h3 class="tieu-nd">👩‍🏫 Kho cô Thùy Tin – <b>${esc(KHO_CO[n])}</b></h3>
        ${co.length ? `<div class="luoi">${co.map(t => theTro(t, demKhoCo(t, n) + ' bộ')).join('')}</div>`
          : `<div class="ghi" style="margin:6px">${n === 'co' ? 'Cô chưa soạn bộ nào. Cô vào một trò, bấm <b>✏️ Soạn bộ mới</b> hoặc <b>📚 Lấy từ Ngân hàng câu hỏi</b>.' : 'Cô chưa đánh dấu sao bộ nào. Trong danh sách bộ của mỗi trò, cô bấm ☆ bên trái tên bộ.'}</div>`}`;
      return ganThe();
    }
    const co = xepTro(TRO.filter(t => !moiKhoi(t) && demBo(t, n) > 0)), chung = xepTro(TRO.filter(moiKhoi));
    $('#ndTro').innerHTML = `<h3 class="tieu-nd">🎯 Trò chơi có sẵn nội dung <b>${esc(tenMuc(n))}</b></h3>
      ${co.length ? `<div class="luoi">${co.map(t => theTro(t, demBo(t, n) + ' bộ')).join('')}</div>` : `<div class="ghi">Chưa có bộ nào cho mục này.${NHOM_GOC.has(n) ? '' : ' Cô vào một trò, bấm <b>✏️ Soạn bộ mới</b> rồi tích <b>📂 Xếp bộ này vào kho</b> và chọn mục này.'}</div>`}
      <h3 class="tieu-nd">🌈 Trò dùng được cho mọi khối</h3><div class="luoi">${chung.map(t => theTro(t)).join('')}</div>`;
    ganThe();
  };
  veNd();
}

/* ===== Màn chuẩn bị ===== */
let CHON = docLS(KEY_CHON, {});   // nhớ lựa chọn gần nhất của cô cho từng trò
async function manChuanBi(tro) {
  document.title = tro.ten + ' – Góc trò chơi';
  const c = CHON[tro.id] = CHON[tro.id] || {};
  c.md = c.md || 'vua'; c.soNguoi = c.soNguoi || 1;
  if (!c.nguoi) c.nguoi = [{}, {}];
  app.innerHTML = dauTrang() + `<main>
    <div class="hang" style="margin:6px 4px 0"><a class="nut nho mo" href="#/">← Tất cả trò chơi</a></div>
    <div class="cb">
      <section class="khoi clay cot">
        <div class="dau-tro"><div class="icon emo" style="background:${tro.mau}">${tro.icon}</div><div><h2>${esc(tro.ten)}</h2><div class="ghi">${esc(tro.mota)}</div></div></div>
        <div class="cach">${tro.cach}</div>
        ${tro.coBo ? `<h3>📚 Chọn bộ câu hỏi</h3><div class="loc-bo"><div class="nhom-chip" id="locBo"></div><div class="nhom-chip" id="locCD"></div><input class="o-nhap" id="timBo" placeholder="🔎 Tìm theo tên bài…"></div><div class="ds-bo" id="dsBo"></div>
          <div class="hang"><button class="nut nho tim" id="soanMoi">✏️ Soạn bộ mới</button>${coTheLay(tro) ? '<button class="nut nho troi" id="layNH">📚 Lấy từ Ngân hàng câu hỏi</button>' : ''}<span class="ghi" id="ghiBo"></span></div>${GV ? '<div class="hang" id="hangXoa"></div>' : ''}` : ''}
      </section>
      <section class="khoi clay cot">
        ${tro.khongMucDo ? '' : `<h3>🎚️ Mức độ</h3><div class="nhom-chip" id="mucDo">${MUC.map(([k, n]) => `<button class="chip" data-md="${k}" aria-pressed="${c.md === k}">${n}</button>`).join('')}</div>`}
        ${SO_LUONG(tro) ? `<h3>${SO_LUONG(tro).tieuDe}</h3><div class="nhom-chip" id="soCap"><button class="chip" data-c="" aria-pressed="${!c.soCap}">Theo mức độ</button>${SO_LUONG(tro).ds.map(n => `<button class="chip" data-c="${n}" aria-pressed="${+c.soCap === n}">${n} ${SO_LUONG(tro).don}</button>`).join('')}</div><div class="ghi" id="soCapGhi"></div>` : ''}
        ${tro.haiNguoi ? `<h3>👥 Số bạn chơi cùng lúc</h3><div class="nhom-chip" id="soNguoi"><button class="chip" data-n="1" aria-pressed="${c.soNguoi === 1}">1 bạn</button><button class="chip" data-n="2" aria-pressed="${c.soNguoi === 2}">2 bạn thi đấu</button></div>` : ''}
        <h3>🙋 Ai chơi?</h3>
        ${tro.caLop ? '<div class="ghi">Trò này cả lớp cùng chơi, không tính điểm.</div>' : `
        <label class="nhan">Lớp<select class="o-nhap" id="lop">${chonLopHTML(c.lop || '')}</select></label>
        <div class="nguoi-choi" id="nguoiChoi"></div>
        <label class="hang ghi" style="cursor:pointer"><input type="checkbox" id="caLop" ${c.caLop ? 'checked' : ''}> Cả lớp cùng chơi, không lưu điểm</label>
        ${GV ? '' : '<div class="ghi">💡 Cô <a href="#" id="dnNhanh">đăng nhập</a> để chọn tên học sinh từ danh sách lớp.</div>'}`}
        <div class="nut-cuoi"><button class="nut to chinh" id="batDau">▶ Bắt đầu</button>
          ${tro.chiMayCo ? '' : '<button class="nut to troi" id="giaoLink">🔗 Giao link cho học sinh</button>'}</div>
        <div class="loi" id="cbLoi" style="color:#C0392B;font-weight:800"></div>
      </section>
    </div>
    ${tro.caLop ? '' : `<section class="khoi clay ls" id="lichSu"><div class="hang" style="justify-content:space-between"><h3 style="margin:0">📜 Lịch sử chơi</h3>
      <button class="nut nho" id="lsTai">↻ Tải lại</button></div><div id="lsND" class="ghi">Đang tải…</div></section>`}</main>`;
  ganDau();
  $$('#mucDo .chip').forEach(b => b.onclick = () => { c.md = b.dataset.md; $$('#mucDo .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); am('bam'); });
  const ghiCap = () => { const g = $('#soCapGhi'), sl = SO_LUONG(tro); if (!g || !sl) return; const b = cacBo(tro).find(x => x.id === c.bo), co = b ? sl.dem(b.nd) : 0;
    g.textContent = !c.soCap ? sl.mac : co && co < +c.soCap ? `Bộ đang chọn chỉ có ${co} ${sl.thua} nên sẽ hiện ${co} ${sl.thua}.` : (tro.soCau ? 'Bấm Chơi lại thì đổi sang câu khác, giữ nguyên số câu.' : ''); };
  $$('#soCap .chip').forEach(b => b.onclick = () => { c.soCap = b.dataset.c; $$('#soCap .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); am('bam'); ghiLS(KEY_CHON, CHON); ghiCap(); });
  $$('#soNguoi .chip').forEach(b => b.onclick = () => { c.soNguoi = +b.dataset.n; $$('#soNguoi .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); veNguoi(); });
  const dn = $('#dnNhanh'); if (dn) dn.onclick = e => { e.preventDefault(); dangNhap(); };
  const veNguoi = () => {
    const el = $('#nguoiChoi'); if (!el) return;
    const lop = $('#lop').value, ds = DS_LOP.filter(r => r[0] === lop).map(r => r[1]);
    const n = tro.haiNguoi ? c.soNguoi : 1, MAU = ['#FF7EB6', '#47B2E0'];
    el.innerHTML = Array.from({ length: n }, (_, i) => `<div class="o-nguoi"><span class="so-nguoi" style="background:${MAU[i]}">${n > 1 ? (i ? 'P' : 'T') : '🙂'}</span>
      ${ds.length ? `<select class="o-nhap" data-i="${i}"><option value="">– Chọn tên${n > 1 ? (i ? ' bạn bên phải' : ' bạn bên trái') : ''} –</option>${ds.map(t => `<option${c.nguoi[i].ten === t ? ' selected' : ''}>${esc(t)}</option>`).join('')}<option value="__go">✏️ Gõ tên khác…</option></select>`
        : `<input class="o-nhap" data-i="${i}" placeholder="Họ và tên${n > 1 ? (i ? ' bạn đứng bên phải' : ' bạn đứng bên trái') : ' học sinh'}" value="${esc(c.nguoi[i].ten || '')}">`}</div>`).join('');
    $$('[data-i]', el).forEach(o => o.onchange = () => {
      if (o.value === '__go') { const t = prompt('Họ và tên học sinh:'); if (t) { c.nguoi[o.dataset.i].ten = t.trim(); const op = new Option(t.trim(), t.trim(), true, true); o.add(op, o.options.length - 1); } else o.value = ''; }
      else c.nguoi[o.dataset.i].ten = o.value.trim();
    });
    el.classList.toggle('an', !!(($('#caLop') || {}).checked));
  };
  if ($('#lop')) { $('#lop').onchange = () => { c.lop = $('#lop').value; veNguoi(); }; $('#caLop').onchange = () => { c.caLop = $('#caLop').checked; veNguoi(); }; veNguoi(); }
  if (GV && !DS_LOP.length) taiDanhSach().then(() => { if ($('#lop')) { $('#lop').innerHTML = chonLopHTML(c.lop || ''); veNguoi(); } });

  if (window.ThungRac && $('#hangXoa')) ThungRac.chon({ nut: $('#hangXoa'), lopNut: 'nut nho', lopPhu: 'nut nho mo', lopXoa: 'nut nho tr-xoa', hop: () => $('#dsBo'), the: '.bo', nhan: 'bộ của cô', mau: '#B388FF', nhom: 'cauhoi', bao,
    ma: t => { const b = cacBo(tro).find(x => x.id === t.dataset.id); return b && (b.loai === 'co' || b.loai === 'may') ? b.id : null; },
    dieuKien: () => { if (!cacBo(tro).some(b => b.loai === 'co' || b.loai === 'may')) { bao('Trò này chưa có bộ nào cô tự soạn.'); return false; } c.loc = 'co'; veBo(); return true; },
    xoa: async ids => { await xoaBo(tro, ids); veBo(); } });
  // Danh sách bộ
  const veBo = () => {
    if (!tro.coBo) return;
    const tat = cacBo(tro);
    // chip lọc: Tất cả • Của cô • các khối / chuyên đề có bộ
    const coNhom = Object.keys(NHOM_TEN).filter(n => tat.some(b => (b.nhom || []).includes(n)));
    if (c.loc && !['co', 'cl', 'sao'].includes(c.loc) && !coNhom.includes(c.loc)) c.loc = '';
    const chips = [['', 'Tất cả'], ...((SAO[tro.id] || []).some(id => tat.some(b => b.id === id)) ? [['sao', '⭐ Hay dùng']] : []), ...(tat.some(b => b.loai === 'co' || b.loai === 'may') ? [['co', '👩‍🏫 Của cô']] : []), ...coNhom.map(n => [n, NHOM_TEN[n]]), ...(tat.some(b => b.loai === 'cl') ? [['cl', 'ClassLive']] : [])];
    $('#locBo').innerHTML = chips.map(([k, t]) => `<button class="chip nho" data-loc="${k}" aria-pressed="${(c.loc || '') === k}">${esc(t)}</button>`).join('');
    $$('#locBo .chip').forEach(b => b.onclick = () => { c.loc = b.dataset.loc; ghiLS(KEY_CHON, CHON); am('bam'); veBo(); });
    const tu = boDau($('#timBo').value.trim().toLowerCase());
    const quaKhoi = tat.filter(b => !c.loc || (c.loc === 'sao' ? coSao(tro.id, b.id) : c.loc === 'co' ? (b.loai === 'co' || b.loai === 'may') : c.loc === 'cl' ? b.loai === 'cl' : (b.nhom || []).includes(c.loc) || (b.nhom || []).includes('tatca')));
    // chip chủ đề: chỉ hiện chủ đề có bộ trong phần đang lọc
    const coCD = CHU_DE.filter(([k]) => quaKhoi.some(b => chuDeBo(b).includes(k)));
    if (c.cd && !coCD.some(x => x[0] === c.cd)) c.cd = '';
    $('#locCD').innerHTML = coCD.length > 1 ? '<span class="ghi">Chủ đề:</span>' + [['', 'Mọi chủ đề'], ...coCD].map(([k, t]) => `<button class="chip nho cd" data-cd="${k}" aria-pressed="${(c.cd || '') === k}">${esc(t)}</button>`).join('') : '';
    $$('#locCD .chip').forEach(b => b.onclick = () => { c.cd = b.dataset.cd; ghiLS(KEY_CHON, CHON); am('bam'); veBo(); });
    const ds = quaKhoi.filter(b => (!c.cd || chuDeBo(b).includes(c.cd)) && (!tu || boDau(b.ten.toLowerCase()).includes(tu)))
      .map((b, i) => [b, i]).sort((x, y) => coSao(tro.id, y[0].id) - coSao(tro.id, x[0].id) || x[1] - y[1]).map(x => x[0]);   // ⭐ lên đầu
    if (c.boCho && tat.some(b => b.id === c.boCho)) { c.bo = c.boCho; delete c.boCho; ghiLS(KEY_CHON, CHON); }   // bộ chọn sẵn từ Kế hoạch dạy học (chờ thư viện tải xong)
    if (!ds.some(b => b.id === c.bo) && !(tu && tat.some(b => b.id === c.bo))) c.bo = ds[0] && ds[0].id;
    $('#dsBo').innerHTML = ds.length ? ds.map(b => {
      const tt = (b.nd ? tro.tomTat(b.nd) : (b.mota || '')) + (b.nhom && b.nhom[0] !== 'tatca' && !c.loc ? ' • ' + b.nhom.map(n => NHOM_TEN[n]).join(', ') : '');
      const loai = { san: ['Kho sẵn', ''], tv: ['Thư viện', 'tv'], co: ['Của cô', 'co'], may: ['Chỉ trên máy này', 'co'], cl: ['ClassLive', 'cl'] }[b.loai];
      const sao = coSao(tro.id, b.id);
      return `<div class="bo${sao ? ' co-sao' : ''}" role="radio" tabindex="0" aria-checked="${b.id === c.bo}" data-id="${esc(b.id)}"><button class="nut-sao" data-sao="${esc(b.id)}" title="${sao ? 'Bỏ đánh dấu hay dùng' : 'Đánh dấu bộ hay dùng (luôn lên đầu)'}" aria-pressed="${sao}">${sao ? '★' : '☆'}</button><div class="ten-bo">${esc(b.ten)}<small>${esc(tt)}</small>${b.nd ? `<span class="xt-ngan">${esc(nganBo(b.nd))}</span>` : ''}</div>
        <button class="nut nho" data-xem="${esc(b.id)}" title="Xem toàn bộ nội dung">👁 Xem</button>
        <span class="loai ${loai[1]}">${loai[0]}</span>${b.loai === 'co' || b.loai === 'may' ? `<button class="nut nho" data-sua="${esc(b.id)}" title="Sửa">✏️</button>` : ''}
        ${b.loai === 'san' || b.loai === 'tv' ? `<button class="nut nho mo" data-chep="${esc(b.id)}" title="Chép bộ này ra để sửa thành bộ của cô">⧉</button>` : ''}</div>`;
    }).join('') : '<div class="ghi" style="padding:10px">Không có bộ nào khớp. Cô chọn “Tất cả” hoặc xoá ô tìm kiếm nhé.</div>';
    $$('#dsBo .bo').forEach(el => {
      el.onclick = e => { if (e.target.closest('button')) return; c.bo = el.dataset.id; $$('#dsBo .bo').forEach(x => x.setAttribute('aria-checked', x === el)); am('bam'); ghiCap(); };
      el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } };
    });
    $$('#dsBo [data-sao]').forEach(b => b.onclick = () => { const co = doiSao(tro.id, b.dataset.sao); am('bam'); bao(co ? '⭐ Đã đánh dấu bộ hay dùng, bộ này luôn nằm trên cùng.' : 'Đã bỏ đánh dấu.'); veBo(); });
    $$('#dsBo [data-xem]').forEach(b => b.onclick = async () => {
      const g = cacBo(tro).find(x => x.id === b.dataset.xem); if (!g) return;
      if (g.loai === 'cl') await napClassLive(g);
      const coSua = g.loai === 'co' || g.loai === 'may';
      const h = hop(`<h2>${tro.icon} ${esc(g.ten)}</h2><div class="ghi">${esc(tro.ten)} • ${esc(g.nd ? tro.tomTat(g.nd) : '')}${g.nhom && g.nhom[0] !== 'tatca' ? ' • ' + g.nhom.map(n => NHOM_TEN[n]).join(', ') : ''}</div>
        <div class="xt-nd">${dayBo(g.nd)}</div>
        <div id="xtDoi"></div>
        <div class="hang" style="margin-top:12px"><button class="nut chinh" id="xtChon">✔ Chọn bộ này</button>
          <button class="nut" id="xtSua">${coSua ? '✏️ Sửa bộ' : '⧉ Chép ra để sửa'}</button><button class="nut mo" id="xtDong">Đóng</button></div>`, { rong: 720 });
      $('#xtDong', h.el).onclick = h.tat;
      // Một bộ dùng cho nhiều trò
      const doi = doiDuoc(tro.id, g.nd);
      if (doi.length) {
        $('#xtDoi', h.el).innerHTML = `<h4 style="margin:12px 0 6px">🔁 Dùng nội dung này cho trò khác</h4><div class="nhom-chip">${doi.map(({ tro: t, r }) => { const T = tim(t);
          return `<button class="nut nho${r.nd ? '' : ' mo'}" data-doi="${t}" ${r.nd ? '' : 'disabled'} title="${esc(r.nd ? 'Tạo bộ ' + r.so + ' cho trò ' + T.ten : r.loi)}">${T.icon} ${esc(T.ten)}${r.nd ? ' <small>(' + esc(r.so) + ')</small>' : ''}</button>`; }).join('')}</div>
          <div class="ghi">Máy tạo một bộ mới (của cô) cho trò đó từ các câu hỏi – đáp án ở trên, rồi chuyển sang trò đó. Nút mờ là bộ này chưa đủ nội dung hợp với trò.</div>`;
        $$('[data-doi]', h.el).forEach(b => b.onclick = async () => {
          const T = tim(b.dataset.doi), r = doi.find(x => x.tro === T.id).r;
          b.disabled = true;
          try {
            const nhom = (g.nhom || []).filter(n => NHOM_TEN[n]), cd = chuDeBo(g);
            const id = await luuBoNhanh(T, g.ten, { ...r.nd, ...(nhom.length ? { _nhom: nhom } : {}), ...(cd.length ? { _cd: cd } : {}) });
            const cT = CHON[T.id] = CHON[T.id] || {}; cT.bo = id; cT.loc = ''; ghiLS(KEY_CHON, CHON);
            h.tat(); bao('Đã tạo bộ “' + g.ten + '” cho trò ' + T.ten + '.'); location.hash = '#/tro/' + T.id;
          } catch (e) { b.disabled = false; bao('Chưa tạo được bộ: ' + e.message, 'loi'); }
        });
      }
      $('#xtChon', h.el).onclick = () => { c.bo = g.id; ghiLS(KEY_CHON, CHON); h.tat(); veBo(); am('bam'); };
      $('#xtSua', h.el).onclick = () => { h.tat(); coSua ? soanBo(tro, g, veBo) : soanBo(tro, { ten: g.ten + ' (bản của cô)', nd: JSON.parse(JSON.stringify(g.nd)), nhom: g.nhom, cd: chuDeBo(g) }, veBo); };
    });
    $$('#dsBo [data-sua]').forEach(b => b.onclick = () => soanBo(tro, cacBo(tro).find(x => x.id === b.dataset.sua), veBo));
    $$('#dsBo [data-chep]').forEach(b => b.onclick = () => { const g = cacBo(tro).find(x => x.id === b.dataset.chep); soanBo(tro, { ten: g.ten + ' (bản của cô)', nd: JSON.parse(JSON.stringify(g.nd)), nhom: g.nhom, cd: chuDeBo(g) }, veBo); });
    $('#ghiBo').textContent = daTaiBo ? '' : 'Đang tải bộ câu hỏi của cô…';
    ghiCap();
  };
  if (tro.coBo) {
    let hen; $('#timBo').oninput = () => { clearTimeout(hen); hen = setTimeout(veBo, 150); };
    veBo();
    if (!Array.isArray(TV[tro.id + '_ds'])) napTV(tro.id).then(() => { if (location.hash === '#/tro/' + tro.id) veBo(); });
    $('#soanMoi').onclick = () => soanBo(tro, null, veBo);
    if ($('#layNH')) $('#layNH').onclick = () => layTuNganHang(tro, async ({ ten, nd }) => { c.bo = await luuBoNhanh(tro, ten, nd); ghiLS(KEY_CHON, CHON); veBo(); bao('Đã tạo bộ “' + ten + '”.'); });
    if (!daTaiBo) taiBoCo().then(() => { if (location.hash === '#/tro/' + tro.id) veBo(); });
    if (tro.id === 'nghieng' && !BO_CL.length) taiBoClassLive().then(() => { if (location.hash === '#/tro/' + tro.id) veBo(); });
  }

  const layNguoi = () => {
    if (tro.caLop || ($('#caLop') && $('#caLop').checked)) return { ok: true, nguoi: [], luu: false };
    const lop = $('#lop').value, n = tro.haiNguoi ? c.soNguoi : 1;
    const nguoi = Array.from({ length: n }, (_, i) => ({ ten: (c.nguoi[i].ten || '').trim(), lop }));
    if (!lop) return { loi: 'Cô chọn lớp trước nhé (hoặc đánh dấu “Cả lớp cùng chơi”).' };
    if (nguoi.some(x => !x.ten)) return { loi: n > 1 ? 'Cô chọn tên cho cả hai bạn nhé.' : 'Cô chọn hoặc gõ tên học sinh nhé.' };
    return { ok: true, nguoi, luu: true };
  };
  $('#batDau').onclick = async () => {
    $('#cbLoi').textContent = '';
    if (!tro.caLop) $$('#nguoiChoi [data-i]').forEach(o => { if (o.value !== '__go') c.nguoi[o.dataset.i].ten = o.value.trim(); });
    const ng = layNguoi(); if (!ng.ok) { $('#cbLoi').textContent = ng.loi; return; }
    let bo = null;
    if (tro.coBo) { bo = await timBo(tro, c.bo); if (!bo) { $('#cbLoi').textContent = 'Cô chọn một bộ câu hỏi nhé.'; return; } }
    ghiLS(KEY_CHON, CHON);
    choi(tro, { bo, md: c.md, soCap: SO_LUONG(tro) ? c.soCap || '' : '', soNguoi: tro.haiNguoi ? c.soNguoi : 1, nguoi: ng.nguoi, luu: ng.luu, o: 'may-co' }, () => manChuanBi(tro));
  };
  const gl = $('#giaoLink'); if (gl) gl.onclick = () => giaoLink(tro, tro.coBo ? cacBo(tro).find(b => b.id === c.bo) : null, c.md, () => veLichSu(tro), null, SO_LUONG(tro) ? c.soCap || '' : '');
  if ($('#lichSu')) { $('#lsTai').onclick = () => veLichSu(tro, true); veLichSu(tro); }
}

/* ===== Giao link cho học sinh ===== */
/* ===== Lượt chơi (mỗi lần cô giao link) – lưu ở trang tính NoiDungTroChoi, dòng có "Trò chơi" = luot ===== */
const cacLuot = tro => BO_CO.filter(b => b.tro === 'luot' && b.nd && b.nd.tro === tro.id).sort((a, b) => String(b.nd.mo).localeCompare(String(a.nd.mo)));
async function luuLuot(l) {
  const d = await fetch(URL_GS(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: GV.mk, id: l.id || '', tro: 'luot', ten: l.ten, nd: JSON.stringify(l.nd) }) }).then(x => x.json());
  if (!d.ok) throw new Error(d.loi || 'loi');
  l.id = d.id; BO_CO = BO_CO.filter(x => x.id !== d.id).concat(l);
  return l;
}
async function taoLuot(tro, bo, md, soCap = '') {
  if (!GV) return null;
  // còn lượt đang mở cùng trò, cùng bộ, cùng mức độ thì dùng lại
  const cu = cacLuot(tro).find(l => !l.nd.dong && (l.nd.bo || '') === (bo ? bo.id : '') && (l.nd.md || '') === (tro.khongMucDo ? '' : md) && String(l.nd.cap || '') === String(soCap));
  if (cu) return cu;
  try { return await luuLuot({ tro: 'luot', ten: tro.ten + (bo ? ' – ' + bo.ten : ''), nd: { tro: tro.id, bo: bo ? bo.id : '', boTen: bo ? bo.ten : '', md: tro.khongMucDo ? '' : md, cap: soCap, mo: new Date().toISOString(), dong: '' } }); }
  catch (e) { return null; }
}
function linkLuot(tro, l, bo, md, soCap) {
  const u = new URL(location.href.split('#')[0].split('?')[0]);
  u.searchParams.set('choi', tro.id); if (bo || (l && l.nd.bo)) u.searchParams.set('bo', bo ? bo.id : l.nd.bo);
  if (!tro.khongMucDo) u.searchParams.set('md', md || (l && l.nd.md) || 'vua');
  const cap = soCap || (l && l.nd.cap); if (cap) u.searchParams.set('cap', cap);
  if (l) u.searchParams.set('luot', l.id);
  return u.toString();
}
async function ketThucLuot(l, imLang) {
  l.nd.dong = new Date().toISOString();
  try { await luuLuot(l); if (!imLang) bao('Đã kết thúc lượt chơi. Học sinh mở link này sẽ không chơi được nữa.'); return true; }
  catch (e) { l.nd.dong = ''; if (!imLang) bao('Chưa kết thúc được, cô kiểm tra mạng rồi thử lại.', 'loi'); return false; }
}
async function giaoLink(tro, bo, md, sau, luotCo, soCap = '') {
  const cho = hop('<h2>🔗 Đang tạo lượt chơi…</h2>', { rong: 400 });
  if (luotCo) soCap = luotCo.nd.cap || '';
  const luot = luotCo || await taoLuot(tro, bo, md, soCap);
  cho.tat();
  sau && sau();
  const link = linkLuot(tro, luot, bo, md, soCap);
  if (luotCo && !bo) { bo = cacBo(tro).find(b => b.id === luotCo.nd.bo) || null; md = luotCo.nd.md; }
  const canhBao = bo && bo.loai === 'may' ? '<p class="loi">⚠️ Bộ này mới chỉ lưu trên máy cô, học sinh mở link sẽ không thấy. Cô mở bộ, bấm Lưu lại khi có mạng.</p>' : '';
  const h = hop(`<h2>🔗 Giao link: ${esc(tro.ten)}</h2>
    <div class="ghi">${bo ? 'Bộ: <b>' + esc(bo.ten) + '</b> • ' : ''}${tro.khongMucDo ? '' : 'Mức độ: <b>' + MUC.find(m => m[0] === md)[1] + '</b>'}${soCap ? ' • <b>' + soCap + ' ' + SO_LUONG(tro).thua + '</b>' : ''}</div>${canhBao}
    <div class="qr" id="qr"></div>
    <div class="link-o"><input class="o-nhap" readonly value="${esc(link)}" id="lk"><button class="nut tim" id="chep">Chép link</button></div>
    <p class="ghi">Học sinh quét mã hoặc mở link, nhập họ tên và chọn lớp rồi chơi. Chơi xong, điểm tự gửi về Google Sheet của cô (trang tính <b>TroChoi</b>). Em chơi lại bao nhiêu lần cũng được, lần nào cũng được ghi.</p>
    ${luot ? `<p class="ghi">🕒 Lượt chơi mở lúc <b>${gio(luot.nd.mo)}</b>. Hết giờ, cô bấm <b>⏹ Kết thúc lượt chơi</b> (ở đây hoặc trong Lịch sử chơi) để khoá link.</p>`
      : `<p class="ghi">${GV ? '⚠️ Chưa tạo được lượt chơi (mạng yếu hoặc mã nhận điểm chưa cập nhật), link vẫn dùng được nhưng không kết thúc được.' : '💡 Cô đăng nhập để theo dõi lịch sử và kết thúc lượt chơi.'}</p>`}
    <div class="hang"><a class="nut" href="${esc(link)}" target="_blank" rel="noopener">👀 Mở thử</a>${luot ? '<button class="nut" id="ketThuc">⏹ Kết thúc lượt chơi</button>' : ''}<button class="nut mo" id="dong">Đóng</button></div>`, { rong: 560 });
  if ($('#ketThuc', h.el)) $('#ketThuc', h.el).onclick = async () => { if (!confirm('Kết thúc lượt chơi này? Học sinh mở link sẽ không chơi được nữa.')) return; await ketThucLuot(luot); h.tat(); sau && sau(); };
  try { const q = qrcode(0, 'M'); q.addData(link); q.make(); $('#qr', h.el).innerHTML = q.createImgTag(6, 8); } catch (e) { $('#qr', h.el).remove(); }
  if (bo && bo.loai === 'co') {   // thử đọc bộ như học sinh sẽ đọc
    const kt = the('p', 'ghi', '⏳ Đang kiểm tra học sinh mở được bộ này chưa…'); $('#qr', h.el) ? $('#qr', h.el).before(kt) : h.el.append(kt);
    taiBoCo(bo.id).then(r => { kt.innerHTML = r.length ? '<span class="ok">✓ Học sinh mở được bộ này.</span>'
      : '<span class="loi">⚠️ Học sinh chưa mở được bộ này (mã nhận điểm Apps Script chưa cập nhật hoặc mạng yếu). Học sinh sẽ chơi tạm bộ có sẵn.</span>'; });
  }
  $('#dong', h.el).onclick = h.tat;
  $('#chep', h.el).onclick = () => { const i = $('#lk', h.el); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).catch(() => document.execCommand('copy')); bao('Đã chép link.'); };
}

const gio = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }); };
const ngayKhoa = s => { const d = new Date(s); return isNaN(d) ? '' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
let DIEM_TC = null;   // các dòng điểm trò chơi (trang tính TroChoi), cần cô đăng nhập
async function taiDiemTC(moi) {
  if (!GV) return null;
  if (DIEM_TC && !moi) return DIEM_TC;
  try { const d = await fetch(URL_GS() + '?action=tonghop&mk=' + encodeURIComponent(GV.mk), { cache: 'no-store' }).then(r => r.json()); if (d.ok) DIEM_TC = d.trochoi || []; } catch (e) {}
  return DIEM_TC;
}
/** Gom các lượt chơi theo lớp: [{lop, so (số lượt), em (số học sinh), tb}] */
function theoLop(dong) {
  const m = new Map();
  dong.forEach(r => { const l = r[2] || '?'; if (!m.has(l)) m.set(l, []); m.get(l).push(r); });
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'vi', { numeric: true })).map(([lop, ds]) => {
    const d = ds.map(r => Number(String(r[5]).replace(',', '.'))).filter(v => !isNaN(v));
    return { lop, so: ds.length, em: new Set(ds.map(r => (r[8] || r[1]).toLowerCase())).size, tb: d.length ? d.reduce((a, b) => a + b, 0) / d.length : NaN };
  });
}
const chipLop = ds => ds.length ? ds.map(x => `<span class="ls-lop"><b>${esc(x.lop)}</b> ${x.em} em${isNaN(x.tb) ? '' : ' • TB ' + soVN(Math.round(x.tb * 10) / 10)}</span>`).join('') : '<span class="ghi">Chưa có lớp nào chơi</span>';
/** Các dòng điểm thuộc một lượt giao link (cùng bộ, trong khoảng thời gian lượt mở) */
function dongCuaLuot(l, cuaTro, dung) {
  const mo = new Date(l.nd.mo).getTime(), dong = l.nd.dong ? new Date(l.nd.dong).getTime() : Infinity;
  return cuaTro.filter((r, i) => { const t = new Date(r[0]).getTime(); const ok = r[7] === 'Link' && t >= mo - 60000 && t <= dong + 5 * 60000 && (!l.nd.boTen || r[4] === l.nd.boTen); if (ok && dung) dung.add(i); return ok; });
}
/** Trang chủ: mọi lượt chơi đang mở của tất cả trò – kết thúc từng lượt hoặc tất cả một lần */
async function veLuotMo(moi) {
  const el = $('#luotMo'); if (!el) return;
  if (!GV) { el.innerHTML = ''; return; }
  if (moi || !daTaiBo) await taiBoCo();
  const dsMo = TRO.flatMap(t => cacLuot(t).filter(l => !l.nd.dong).map(l => ({ t, l })));
  if (!$('#luotMo')) return;
  if (!dsMo.length) { el.innerHTML = `<div class="khoi clay luot-mo trong"><b>📜 Lượt chơi đang mở</b><span class="ghi">Không có lượt giao link nào đang mở.</span><button class="nut nho" id="lmTai">↻ Tải lại</button></div>`; $('#lmTai').onclick = () => veLuotMo(true); return; }
  const diem = await taiDiemTC(moi);
  if (!$('#luotMo')) return;
  el.innerHTML = `<section class="khoi clay luot-mo"><div class="hang" style="justify-content:space-between"><h3 style="margin:0">📜 Lượt chơi đang mở <span class="so-mo">${dsMo.length}</span></h3>
      <div class="hang"><button class="nut nho" id="lmTai">↻ Tải lại</button><button class="nut nho chinh" id="lmTatHet">⏹ Kết thúc tất cả</button></div></div>
    ${dsMo.map(({ t, l }, k) => { const ds = dongCuaLuot(l, (diem || []).filter(r => r[3] === t.ten));
      return `<div class="ls-luot"><div class="ls-dau"><span class="emo lm-icon">${t.icon}</span><b>${esc(t.ten)}</b><span>${esc(l.nd.boTen || '')}${l.nd.md ? ' • ' + (MUC.find(m => m[0] === l.nd.md) || [, ''])[1] : ''}${l.nd.cap ? ' • ' + l.nd.cap + ' ' + donSL(t) : ''}</span>
        <span class="ghi">🕒 mở ${gio(l.nd.mo)} • ${ds.length} lượt chơi</span>
        <span class="ls-nut"><button class="nut nho" data-kqmo="${k}">📊 Kết quả</button><button class="nut nho" data-link="${k}">🔗 Link</button><button class="nut nho chinh" data-kt="${k}">⏹ Kết thúc</button></span></div>
        <div class="ls-lops">${chipLop(theoLop(ds))}</div></div>`; }).join('')}</section>`;
  $('#lmTai').onclick = () => veLuotMo(true);
  $$('[data-kt]', el).forEach(b => b.onclick = async () => { const { l } = dsMo[b.dataset.kt]; if (!confirm('Kết thúc lượt chơi này? Học sinh mở link sẽ không chơi được nữa.')) return; b.disabled = true; await ketThucLuot(l); veLuotMo(); });
  $$('[data-link]', el).forEach(b => b.onclick = () => { const { t, l } = dsMo[b.dataset.link]; giaoLink(t, null, null, () => veLuotMo(), l); });
  $$('[data-kqmo]', el).forEach(b => b.onclick = () => { const { t, l } = dsMo[b.dataset.kqmo]; ketQuaLop(t.ten + ' – ' + (l.nd.boTen || '') + ' (' + gio(l.nd.mo) + ')', dongCuaLuot(l, (diem || []).filter(r => r[3] === t.ten))); });
  $('#lmTatHet').onclick = async () => {
    if (!confirm('Kết thúc tất cả ' + dsMo.length + ' lượt chơi đang mở? Học sinh mở các link này sẽ không chơi được nữa.')) return;
    $('#lmTatHet').disabled = true; let loi = 0;
    for (const { l } of dsMo) { if (!(await ketThucLuot(l, true))) loi++; }
    bao(loi ? 'Còn ' + loi + ' lượt chưa kết thúc được, cô kiểm tra mạng rồi thử lại.' : 'Đã kết thúc tất cả ' + dsMo.length + ' lượt chơi.', loi ? 'loi' : '');
    veLuotMo();
  };
}
/** Ghép các câu em làm sai vào cột chi tiết: " • Sai: câu 1; câu 2" (đọc lại ở Kết quả lớp) */
const ganSai = sai => sai && sai.length ? ' • Sai: ' + sai.slice(0, 12).map(t => String(t).replace(/<[^>]+>/g, '').replace(/[;•]/g, ',').replace(/\s+/g, ' ').trim().slice(0, 60)).join('; ') : '';
const docSai = ct => { const m = String(ct || '').match(/• Sai: (.*)$/); return m ? m[1].split('; ').filter(Boolean) : []; };
const boSai = ct => String(ct || '').replace(/ • Sai: .*$/, '');
const soDiem = v => { const d = Number(String(v).replace(',', '.')); return isNaN(d) ? null : d; };
/** Hộp Kết quả lớp: ai làm tốt, câu nào cả lớp hay sai, xuất Excel. dong = các dòng điểm trang tính TroChoi */
function ketQuaLop(tieuDe, dong) {
  const lops = [...new Set(dong.map(r => r[2] || '?'))].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  let lop = '';
  const tinh = () => {
    const ds = dong.filter(r => !lop || (r[2] || '?') === lop), hs = new Map(), cau = new Map();
    ds.forEach(r => {
      const ten = r[8] || r[1] || '?', k = ten.toLowerCase() + '|' + r[2], d = soDiem(r[5]);
      if (!hs.has(k)) hs.set(k, { ten, lop: r[2] || '', lan: 0, cao: null, cuoi: null, luc: '', ct: '' });
      const h = hs.get(k); h.lan++; if (d != null && (h.cao == null || d > h.cao)) h.cao = d;
      if (!h.luc || new Date(r[0]) >= new Date(h.luc)) { h.luc = r[0]; h.cuoi = d; h.ct = boSai(r[6]); }
      docSai(r[6]).forEach(c => cau.set(c, (cau.get(c) || 0) + 1));
    });
    const dsHS = [...hs.values()].sort((a, b) => (b.cao ?? -1) - (a.cao ?? -1) || a.ten.localeCompare(b.ten, 'vi'));
    const dsCau = [...cau.entries()].sort((a, b) => b[1] - a[1]);
    const diem = dsHS.map(h => h.cao).filter(v => v != null);
    return { ds, dsHS, dsCau, tb: diem.length ? diem.reduce((a, b) => a + b, 0) / diem.length : null, cao: diem.length ? Math.max(...diem) : null };
  };
  const h = hop(`<h2>📊 Kết quả: ${esc(tieuDe)}</h2><div class="nhom-chip" id="kqLop"></div><div id="kqND"></div>
    <div class="hang" style="margin-top:12px"><button class="nut chinh" id="kqXuat">⬇ Xuất Excel</button><button class="nut mo" id="kqDong">Đóng</button></div>`, { rong: 820 });
  $('#kqDong', h.el).onclick = h.tat;
  const ve = () => {
    $('#kqLop', h.el).innerHTML = lops.length > 1 ? [['', 'Tất cả lớp'], ...lops.map(l => [l, l])].map(([k, t]) => `<button class="chip nho" data-l="${esc(k)}" aria-pressed="${lop === k}">${esc(t)}</button>`).join('') : '';
    $$('#kqLop .chip', h.el).forEach(b => b.onclick = () => { lop = b.dataset.l; ve(); });
    const r = tinh(), n = r.ds.length;
    $('#kqND', h.el).innerHTML = !n ? '<p class="ghi">Chưa có học sinh nào chơi.</p>' : `
      <div class="kq-tong"><span><b>${r.dsHS.length}</b> em</span><span><b>${n}</b> lượt chơi</span>${r.tb != null ? `<span>TB (điểm cao nhất mỗi em) <b>${soVN(Math.round(r.tb * 10) / 10)}</b></span>` : ''}${r.cao != null ? `<span>Cao nhất <b>${soVN(r.cao)}</b></span>` : ''}</div>
      <div class="kq-2cot"><div><h4>🏅 Học sinh</h4><div class="kq-bang"><table><tr><th>#</th><th>Họ tên</th><th>Lớp</th><th>Cao nhất</th><th>Lần chơi</th></tr>
        ${r.dsHS.map((x, i) => `<tr><td>${i + 1}</td><td title="${esc(x.ct)}">${esc(x.ten)}</td><td>${esc(x.lop)}</td><td><b>${x.cao == null ? '' : soVN(x.cao)}</b></td><td>${x.lan}</td></tr>`).join('')}</table></div></div>
      <div><h4>❗ Câu / từ hay sai</h4>${r.dsCau.length ? `<div class="kq-bang"><table><tr><th>Câu / từ</th><th>Số lần sai</th></tr>${r.dsCau.map(([c, k]) => `<tr><td>${esc(c)}</td><td><span class="kq-thanh" style="--w:${Math.round(100 * k / r.dsCau[0][1])}%"></span>${k}</td></tr>`).join('')}</table></div>`
        : '<p class="ghi">Chưa có dữ liệu câu sai (chỉ có ở các lượt chơi từ hôm nay trở đi, với các trò Nghiêng đầu, Tìm từ, Ô chữ, Mật thư, Đuổi hình).</p>'}</div></div>`;
  };
  ve();
  $('#kqXuat', h.el).onclick = () => {
    const r = tinh();
    const blob = taoXlsx([
      { ten: 'Học sinh', rong: [5, 28, 8, 10, 10, 10, 20, 40], hang: [['STT', 'Họ và tên', 'Lớp', 'Điểm cao nhất', 'Điểm lần cuối', 'Số lần chơi', 'Lần cuối lúc', 'Chi tiết lần cuối'],
        ...r.dsHS.map((x, i) => [i + 1, x.ten, x.lop, x.cao ?? '', x.cuoi ?? '', x.lan, gio(x.luc), x.ct])] },
      { ten: 'Câu hay sai', rong: [60, 12], hang: [['Câu / từ', 'Số lần sai'], ...r.dsCau] },
      { ten: 'Các lượt chơi', rong: [18, 26, 8, 20, 30, 8, 40, 10], hang: [['Thời gian', 'Họ tên', 'Lớp', 'Trò chơi', 'Bộ câu', 'Điểm', 'Chi tiết', 'Chơi ở'],
        ...r.ds.map(x => [gio(x[0]), x[8] || x[1], x[2], x[3], x[4], soDiem(x[5]) ?? '', x[6], x[7]])] }]);
    taiXuong(blob, ('Ket qua ' + tieuDe + (lop ? ' ' + lop : '')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w\- ]+/g, ' ').replace(/\s+/g, '_').slice(0, 80) + '.xlsx');
  };
}
async function veLichSu(tro, moi) {
  const el = $('#lsND'); if (!el) return;
  if (!GV) { el.innerHTML = '💡 Cô <a href="#" id="lsDN">đăng nhập</a> để xem lịch sử chơi và kết thúc lượt chơi.'; $('#lsDN').onclick = e => { e.preventDefault(); dangNhap(); }; return; }
  el.textContent = 'Đang tải lịch sử…';
  if (moi || !daTaiBo) await taiBoCo();
  const diem = await taiDiemTC(moi);
  if (!$('#lsND')) return;
  const cuaTro = (diem || []).filter(r => r[3] === tro.ten);
  const luot = cacLuot(tro), dungLuot = new Set();
  let h = '';
  if (luot.length) h += '<h4>🔗 Các lượt giao link</h4>' + luot.map(l => {
    const ds = dongCuaLuot(l, cuaTro, dungLuot);
    return `<div class="ls-luot${l.nd.dong ? ' xong' : ''}"><div class="ls-dau"><span class="ls-tt">${l.nd.dong ? '⏹ Đã kết thúc' : '🟢 Đang mở'}</span>
      <b>${esc(l.nd.boTen || tro.ten)}</b>${l.nd.md ? ' • ' + (MUC.find(m => m[0] === l.nd.md) || [, ''])[1] : ''}${l.nd.cap ? ' • ' + l.nd.cap + ' ' + donSL(tro) : ''}
      <span class="ghi">🕒 ${gio(l.nd.mo)}${l.nd.dong ? ' → ' + gio(l.nd.dong) : ''} • ${ds.length} lượt chơi</span>
      <span class="ls-nut"><button class="nut nho" data-kqluot="${esc(l.id)}">📊 Kết quả</button>${l.nd.dong ? '' : `<button class="nut nho" data-link="${esc(l.id)}">🔗 Link</button><button class="nut nho chinh" data-kt="${esc(l.id)}">⏹ Kết thúc lượt chơi</button>`}</span></div>
      <div class="ls-lops">${chipLop(theoLop(ds))}</div></div>`;
  }).join('');
  // chơi trên máy cô: gom theo ngày
  const mayCo = cuaTro.filter(r => r[7] !== 'Link'), ngay = new Map();
  mayCo.forEach(r => { const k = ngayKhoa(r[0]); if (!ngay.has(k)) ngay.set(k, []); ngay.get(k).push(r); });
  if (ngay.size) h += '<h4>🖥️ Chơi trên máy cô</h4>' + [...ngay.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([k, ds]) =>
    `<div class="ls-luot"><div class="ls-dau"><b>📅 ${k.split('-').reverse().join('/')}</b><span class="ghi">${ds.length} lượt chơi</span><span class="ls-nut"><button class="nut nho" data-kqngay="${k}">📊 Kết quả</button></span></div><div class="ls-lops">${chipLop(theoLop(ds))}</div></div>`).join('');
  const conLai = cuaTro.filter((r, i) => r[7] === 'Link' && !dungLuot.has(i));
  if (conLai.length) h += '<h4>🔗 Link giao trước đây (chưa có lượt)</h4>' + `<div class="ls-luot"><div class="ls-dau"><span class="ghi">${conLai.length} lượt chơi • ${gio(conLai[0][0])} → ${gio(conLai[conLai.length - 1][0])}</span></div><div class="ls-lops">${chipLop(theoLop(conLai))}</div></div>`;
  el.innerHTML = h || 'Trò này chưa có ai chơi. Cô bấm <b>Giao link</b> hoặc <b>Bắt đầu</b> để mở lượt đầu tiên nhé.';
  if (diem === null) el.insertAdjacentHTML('beforeend', '<p class="loi">Chưa đọc được điểm từ Google Sheet nên chưa hiện được các lớp đã chơi.</p>');
  $$('[data-kt]', el).forEach(b => b.onclick = async () => { if (!confirm('Kết thúc lượt chơi này? Học sinh mở link sẽ không chơi được nữa.')) return; b.disabled = true; await ketThucLuot(luot.find(l => l.id === b.dataset.kt)); veLichSu(tro); });
  $$('[data-link]', el).forEach(b => b.onclick = () => giaoLink(tro, null, null, () => veLichSu(tro), luot.find(l => l.id === b.dataset.link)));
  $$('[data-kqluot]', el).forEach(b => b.onclick = () => { const l = luot.find(x => x.id === b.dataset.kqluot); ketQuaLop(tro.ten + ' – ' + (l.nd.boTen || '') + ' (' + gio(l.nd.mo) + ')', dongCuaLuot(l, cuaTro)); });
  $$('[data-kqngay]', el).forEach(b => b.onclick = () => ketQuaLop(tro.ten + ' – máy cô ' + b.dataset.kqngay.split('-').reverse().join('/'), ngay.get(b.dataset.kqngay)));
}

/** Lưu bộ mới: lên Google Sheet nếu cô đã đăng nhập (giao link được), không thì giữ trên máy này. Trả id. */
async function luuBoNhanh(tro, ten, nd) {
  if (GV && GV.mk) {
    try {
      const d = await fetch(URL_GS(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: GV.mk, id: '', tro: tro.id, ten, nd: JSON.stringify(nd) }) }).then(x => x.json());
      if (d.ok) { BO_CO = BO_CO.filter(x => x.id !== d.id).concat({ id: d.id, tro: tro.id, ten, nd, capnhat: d.capnhat }); return d.id; }
    } catch (e) {}
  }
  const id = 'may-' + Date.now().toString(36);
  ghiLS(KEY_RIENG, boRieng().concat({ id, tro: tro.id, ten, nd }));
  bao('Bộ mới chỉ lưu trên máy này' + (GV ? ' (chưa lưu lên Google Sheet được)' : ' – cô đăng nhập để giao link được'), 'loi');
  return id;
}

/* ===== Soạn bộ câu hỏi ===== */
// xoá bộ của cô = cất vào Thùng rác chung (giữ 90 ngày) rồi mới gỡ
async function xoaBo(tro, ids) {
  const ds = cacBo(tro).filter(b => ids.includes(b.id) && (b.loai === 'co' || b.loai === 'may'));
  if (ds.some(b => b.loai === 'co') && !(GV && GV.mk)) throw new Error('Cô đăng nhập trước nhé.');
  await ThungRac.them(ds.map(b => ({ loai: 'trochoi', ten: b.ten, phu: tro.ten, du: { id: b.id, tro: b.tro || tro.id, ten: b.ten, nd: b.nd, may: b.loai === 'may' } })));
  for (const b of ds) {
    if (b.loai === 'co') { const d = await fetch(URL_GS(), { method: 'POST', body: new URLSearchParams({ action: 'ndxoa', mk: GV.mk, id: b.id }) }).then(r => r.json()); if (!d.ok) throw new Error(d.loi || 'chưa xoá được trên Google Sheet'); }
    ghiLS(KEY_RIENG, boRieng().filter(x => x.id !== b.id)); BO_CO = BO_CO.filter(x => x.id !== b.id);
  }
  bao('Đã chuyển ' + (ds.length > 1 ? ds.length + ' bộ' : 'bộ “' + (ds[0] || {}).ten + '”') + ' vào 🗑 Thùng rác. ' + ThungRac.cau());
}
function soanBo(tro, bo, xong) {
  if (!GV) { dangNhap(() => soanBo(tro, bo, xong)); return; }
  const S = tro.soan, moi = !bo || !bo.id;
  const h = hop(`<h2>${moi ? '✏️ Soạn bộ mới' : '✏️ Sửa bộ'}: ${esc(tro.ten)}</h2>
    <div class="cot"><label class="nhan">Tên bộ<input class="o-nhap" id="tenBo" value="${esc(bo ? bo.ten : '')}" placeholder="VD: Ôn tập Bài 5 – Khối 5"></label>
    <div class="ghi">${S.huongDan}</div><div id="vung"></div><ul class="kiem-tra" id="kt"></ul>
    <div class="xep-kho"><label class="hang" style="cursor:pointer;font-weight:800"><input type="checkbox" id="coXep"> 📂 Xếp bộ này vào kho theo khối lớp / chủ đề để dễ tìm</label>
      <div class="ghi" id="xepGhi">Không tích thì bộ nằm ở mục <b>👩‍🏫 Của cô</b>.</div>
      <div id="xepChon" class="an"><div class="ghi" style="margin-top:6px">Khối lớp / chuyên đề:</div><div class="nhom-chip" id="xepNhom"></div>
        <div class="ghi" style="margin-top:6px">Chủ đề:</div><div class="nhom-chip" id="xepCD">${CHU_DE.map(([k, t]) => `<button type="button" class="chip nho cd" data-c="${k}" aria-pressed="false">${esc(t)}</button>`).join('')}</div></div></div>
    <div class="hang"><button class="nut chinh" id="luu">💾 Lưu bộ</button>${moi ? '' : '<button class="nut" id="xoa">🗑️ Xoá bộ</button>'}<button class="nut mo" id="huy">Huỷ</button><span id="tt" class="ghi"></span></div></div>`, { rong: 760, dong: false });
  const vung = $('#vung', h.el);
  // khối / chủ đề sẵn có: bộ của cô đã gắn, hoặc bộ chép từ thư viện
  const nhomCu = (bo && bo.nd && bo.nd._nhom) || (bo && bo.nhom || []).filter(n => NHOM_TEN[n]);
  const cdCu = (bo && bo.nd && bo.nd._cd) || (bo && bo.cd) || [];
  const veNhomXep = dang => {
    $('#xepNhom', h.el).innerHTML = Object.entries(NHOM_TEN).map(([k, t]) => `<button type="button" class="chip nho" data-n="${esc(k)}" aria-pressed="${dang.includes(k)}">${esc(t)}</button>`).join('') + '<button type="button" class="chip nho dm-nut" data-them>＋ Thêm môn, khối</button>';
    $$('#xepNhom [data-n]', h.el).forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
    $('#xepNhom [data-them]', h.el).onclick = () => DMUC.mo({ loai: 'mon', xong: r => { napDM(); veNhomXep($$('#xepNhom .chip[aria-pressed=true]', h.el).map(b => b.dataset.n).concat(r.id)); } });
  };
  veNhomXep(nhomCu);
  $$('#xepCD .chip', h.el).forEach(b => { b.setAttribute('aria-pressed', cdCu.includes(b.dataset.c)); b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
  $('#coXep', h.el).checked = !!(nhomCu.length || cdCu.length);
  const hienXep = () => { const co = $('#coXep', h.el).checked; $('#xepChon', h.el).classList.toggle('an', !co); $('#xepGhi', h.el).classList.toggle('an', co); };
  $('#coXep', h.el).onchange = hienXep; hienXep();
  const ganNhan = nd => {
    const o = { ...nd }; delete o._nhom; delete o._cd;
    if (!$('#coXep', h.el).checked) return o;
    const n = $$('#xepNhom .chip[aria-pressed=true]', h.el).map(b => b.dataset.n), c = $$('#xepCD .chip[aria-pressed=true]', h.el).map(b => b.dataset.c);
    if (n.length) o._nhom = n; if (c.length) o._cd = c;
    return o;
  };
  let layND;
  if (S.giaoDien) layND = S.giaoDien(vung, bo && bo.nd);   // trò có ảnh: ô soạn riêng
  else {
    vung.innerHTML = `<textarea class="o-nhap" id="noiDung" spellcheck="false" placeholder="${esc(S.mau)}">${esc(bo && bo.nd ? S.viet(bo.nd) : '')}</textarea>
      <div class="hang" style="margin-top:6px"><button class="nut nho mo" id="dienMau">Điền ví dụ mẫu</button></div>`;
    $('#dienMau', vung).onclick = () => { $('#noiDung', vung).value = S.mau; kiemTra(); };
    layND = () => S.doc($('#noiDung', vung).value);
    $('#noiDung', vung).oninput = () => kiemTra();
  }
  const kiemTra = () => { const r = layND(); $('#kt', h.el).innerHTML = (r.loi || []).map(l => `<li class="loi">${esc(l)}</li>`).join('') + (r.nd && !(r.loi || []).length ? `<li class="ok">✓ ${esc(tro.tomTat(r.nd))}</li>` : ''); return r; };
  vung.addEventListener('input', () => kiemTra());
  if (bo && bo.nd) kiemTra();
  $('#huy', h.el).onclick = h.tat;
  if ($('#xoa', h.el)) $('#xoa', h.el).onclick = async () => {
    if (!confirm('Chuyển bộ “' + bo.ten + '” vào Thùng rác? Link đã giao cho học sinh sẽ không mở được nữa.\n' + ThungRac.cau())) return;
    try { await xoaBo(tro, [bo.id]); } catch (e) { $('#tt', h.el).textContent = 'Chưa xoá được: ' + e.message; return; }
    h.tat(); xong && xong();
  };
  $('#luu', h.el).onclick = async () => {
    const ten = $('#tenBo', h.el).value.trim(), r = kiemTra();
    if (r.nd) r.nd = ganNhan(r.nd);
    if (!ten) { $('#tt', h.el).innerHTML = '<span class="loi">Cô đặt tên cho bộ nhé.</span>'; return; }
    if (!r.nd || (r.loi || []).length) { $('#tt', h.el).innerHTML = '<span class="loi">Cô sửa các dòng báo đỏ ở trên nhé.</span>'; return; }
    $('#luu', h.el).disabled = true; $('#tt', h.el).textContent = 'Đang lưu lên Google Sheet…';
    const id = moi ? '' : bo.id;
    try {
      const d = await fetch(URL_GS(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: GV.mk, id: bo && bo.loai === 'may' ? '' : id, tro: tro.id, ten, nd: JSON.stringify(r.nd) }) }).then(x => x.json());
      if (!d.ok) throw new Error(d.loi || 'loi');
      ghiLS(KEY_RIENG, boRieng().filter(x => x.id !== (bo && bo.id)));
      const moiBo = { id: d.id, tro: tro.id, ten, nd: r.nd, capnhat: d.capnhat };
      BO_CO = BO_CO.filter(x => x.id !== d.id && x.id !== (bo && bo.id)).concat(moiBo);
      CHON[tro.id].bo = d.id; h.tat(); bao('Đã lưu bộ “' + ten + '”.'); xong && xong();
    } catch (e) {
      // Chưa lưu lên được (mất mạng, hoặc mã nhận điểm chưa cập nhật) → giữ tạm trên máy này
      const idTam = (bo && bo.loai === 'may' && bo.id) || ('may-' + Date.now().toString(36));
      ghiLS(KEY_RIENG, boRieng().filter(x => x.id !== idTam).concat({ id: idTam, tro: tro.id, ten, nd: r.nd }));
      CHON[tro.id].bo = idTam; h.tat(); xong && xong();
      hop(`<h2>⚠️ Mới lưu trên máy này</h2><p>Chưa lưu được lên Google Sheet nên cô chơi trên máy này được, nhưng học sinh mở link sẽ chưa thấy bộ này.</p>
        <p class="ghi">Thường là do mạng yếu, hoặc mã nhận điểm (Apps Script) chưa được cập nhật bản mới có Góc trò chơi. Cô làm theo hướng dẫn cập nhật rồi mở bộ này, bấm Lưu lại là xong.</p>`, { rong: 480 });
    }
  };
}

/* ===== Màn chơi ===== */
let dangChoi = null;
function choi(tro, opt, quayLai) {
  dungChoi();
  am('bam');
  document.body.classList.add('dang-choi');
  const ai = opt.nguoi.length ? opt.nguoi.map(n => esc(n.ten) + (n.lop ? ' – ' + esc(n.lop) : '')).join(' 🆚 ') : 'Cả lớp';
  const k = the('div', 'choi', `<div class="choi-dau"><div class="ten-tc"><span class="emo">${tro.icon}</span>${esc(tro.ten)}</div><span class="ai">🙋 ${ai}</span>
    <div class="gian"></div><div class="tt" id="tt"></div>
    <button class="nut nho" id="toan" title="Toàn màn hình">⛶</button><button class="nut nho" id="thoat" title="Thoát">✕</button></div><div class="san" id="san"></div>`);
  document.body.append(k);
  const san = $('#san', k), tt = $('#tt', k);
  $('#toan', k).onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
  const thoat = () => { dungChoi(); quayLai && quayLai(); };
  $('#thoat', k).onclick = () => { if (!dangChoi.daXong && !confirm('Dừng trò chơi? Điểm lượt này sẽ không được lưu.')) return; thoat(); };
  const ctx = {
    nd: opt.bo ? opt.bo.nd : null, md: opt.md || 'vua', soCap: opt.soCap || '', soNguoi: opt.soNguoi || 1, nguoi: opt.nguoi, tt,
    xong: kq => ketQua(tro, opt, kq, san, tt, () => choi(tro, opt, quayLai), thoat)
  };
  dangChoi = { k, don: null, daXong: false };
  // Màn vào trò: nhắc cách chơi, bấm để bắt đầu
  san.innerHTML = `<div class="vao-tro"><div class="icon-to emo">${tro.icon}</div><div class="de">${esc(tro.ten)}</div>
    ${opt.bo ? `<div class="phu-de">${esc(opt.bo.ten)}</div>` : ''}<div class="cach" style="font-size:clamp(15px,1.7vw,21px);text-align:left">${tro.cach}</div>
    <button class="nut to chinh" id="vao">▶ Bắt đầu chơi</button></div>`;
  $('#vao', san).onclick = () => { am('bam'); san.innerHTML = ''; try { dangChoi.don = tro.choi(san, ctx); } catch (e) { console.error(e); san.innerHTML = '<div class="de">Ôi, trò chơi gặp lỗi 😢</div><div class="phu-de">' + esc(e.message) + '</div>'; } };
  $('#vao', san).focus();
}
function dungChoi() {
  if (!dangChoi) return;
  try { dangChoi.don && dangChoi.don(); } catch (e) {}
  dangChoi.k.remove(); dangChoi = null;
  document.body.classList.remove('dang-choi');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
function sao(d) { const n = d >= 9 ? 3 : d >= 6.5 ? 2 : d >= 4 ? 1 : 0; return '⭐'.repeat(n) + '<span style="opacity:.25">' + '⭐'.repeat(3 - n) + '</span>'; }
function ketQua(tro, opt, kq, san, tt, choiLai, thoat) {
  if (dangChoi) { dangChoi.daXong = true; try { dangChoi.don && dangChoi.don(); } catch (e) {} dangChoi.don = null; }
  tt.innerHTML = '';
  const ds = kq.nguoi || [{ diem: kq.diem, chitiet: kq.chitiet, sai: kq.sai }];
  const cao = Math.max(...ds.map(x => x.diem || 0));
  if (cao >= 6.5 || tro.caLop) { am('thang'); phaoGiay(); } else am('het');
  let h = '';
  if (tro.caLop) h = `<div class="sao emo">🎉</div><div class="de">${esc(kq.chitiet || 'Hết lượt rồi!')}</div>`;
  else if (ds.length > 1) {
    h = `<div class="de">${kq.thang || 'Kết quả'}</div><div class="nhieu">${ds.map((x, i) => `<div>${esc((opt.nguoi[i] || {}).ten || (i ? 'Bạn bên phải' : 'Bạn bên trái'))}<b>${soVN(x.diem)}</b><span class="ghi">${esc(x.chitiet || '')}</span></div>`).join('')}</div>`;
  } else h = `<div class="sao emo">${sao(ds[0].diem)}</div><div class="so-diem">${soVN(ds[0].diem)}</div><div class="ct">${esc(ds[0].chitiet || '')}</div>`;
  const nutDoi = opt.o === 'may-co' ? '<button class="nut to" id="doi">👥 Đổi bạn khác</button>' : '<button class="nut to" id="doi">🔄 Đổi tên – Lớp</button>';
  san.innerHTML = `<div class="kq clay">${h}<div id="guiTT"></div>
    <div class="hang" style="justify-content:center"><button class="nut to chinh" id="lai">🔁 Chơi lại</button>${nutDoi}${CHE_DO_HS ? '' : '<button class="nut to mo" id="ve">🏠 Trò khác</button>'}</div></div>`;
  $('#lai', san).onclick = choiLai;
  if ($('#doi', san)) $('#doi', san).onclick = () => { if (opt.o === 'link') ghiLS(KEY_HS, null); thoat(); };
  if ($('#ve', san)) $('#ve', san).onclick = () => { dungChoi(); location.hash = '#/'; };
  if (opt.luu && opt.nguoi.length && !tro.caLop) {
    const g = $('#guiTT', san);
    g.innerHTML = '<span class="gui cho">⏳ Đang gửi điểm cho cô…</span>';
    let con = opt.nguoi.length, loi = false;
    opt.nguoi.forEach((n, i) => guiDiem({ ten: n.ten, lop: n.lop, tro: tro.ten, bo: opt.bo ? opt.bo.ten : (MUC.find(m => m[0] === opt.md) || [, ''])[1], diem: String(ds[i].diem).replace('.', ','), chitiet: (ds[i].chitiet || '') + ganSai(ds[i].sai), o: opt.o },
      s => { if (s !== 'ok') loi = true; if (--con === 0) g.innerHTML = loi ? '<span class="gui cho">📶 Mạng yếu, máy sẽ tự gửi lại điểm khi có mạng.</span>' : '<span class="gui">✓ Đã gửi điểm cho cô.</span>'; }));
  }
}

/* ===== Học sinh mở bằng link ===== */
async function trangHocSinh() {
  const tro = tim(Q.get('choi'));
  if (!tro) { app.innerHTML = '<div class="hs-vao clay"><h2>Không tìm thấy trò chơi 😢</h2><p class="ghi" style="text-align:center">Em kiểm tra lại link cô gửi nhé.</p></div>'; return; }
  document.title = tro.ten + ' – Cô Thùy Tin';
  app.innerHTML = `<div class="hs-vao clay"><div class="icon-to emo">${tro.icon}</div><h2>${esc(tro.ten)}</h2><div class="ghi" style="text-align:center" id="tenBo">Đang tải…</div>
    <form class="cot" id="fVao"><label class="nhan">Họ và tên<input class="o-nhap" id="ten" required autocomplete="name" placeholder="VD: Nguyễn Văn An"></label>
    <label class="nhan">Lớp<select class="o-nhap" id="lop" required></select></label><div class="loi" id="loi" style="color:#C0392B;font-weight:800"></div>
    <button class="nut to chinh" type="submit" id="vaoHS" disabled>▶ Vào chơi</button></form></div>`;
  const nho = docLS(KEY_HS, {});
  $('#ten').value = nho.ten || '';
  $('#lop').innerHTML = chonLopHTML(nho.lop || '');
  // Máy đã nhớ em trước → hiện lời chào + nút Đổi tên – Lớp (bạn khác dùng chung máy)
  if (nho.ten && nho.lop) {
    $$('#fVao label').forEach(l => l.classList.add('an'));
    $('#fVao').insertAdjacentHTML('afterbegin', `<div class="hs-nho" id="hsNho">👋 Em là <b>${esc(nho.ten)}</b> – lớp <b>${esc(nho.lop)}</b><button type="button" class="nut nho" id="doiTen">🔄 Đổi tên – Lớp</button></div>`);
    $('#doiTen').onclick = () => { ghiLS(KEY_HS, null); $('#hsNho').remove(); $$('#fVao label').forEach(l => l.classList.remove('an')); $('#ten').value = ''; $('#lop').value = ''; $('#ten').focus(); };
  }
  let bo = null;
  if (tro.coBo) {
    const id = Q.get('bo') || (KHO[tro.id] || [])[0].id;
    try { bo = await timBo(tro, id); } catch (e) {}
    if (!bo) {   // không đọc được bộ của cô (mạng yếu / mã nhận điểm chưa cập nhật) → vẫn cho chơi bộ có sẵn
      bo = await timBo(tro, (KHO[tro.id] || [])[0].id);
      $('#loi').innerHTML = '<span style="color:#8A6100">⚠️ Chưa mở được bộ câu hỏi cô giao, em chơi tạm bộ có sẵn nhé.</span>';
    }
    $('#tenBo').textContent = bo.ten;
  } else $('#tenBo').textContent = MUC.some(m => m[0] === Q.get('md')) ? 'Mức độ: ' + MUC.find(m => m[0] === Q.get('md'))[1] : '';
  if (Q.get('luot')) {
    const r = await taiBoCo(Q.get('luot'));
    if (r[0] && r[0].nd && r[0].nd.dong) { $('#fVao').innerHTML = '<div class="cach" style="text-align:center">⏹ Lượt chơi này cô đã <b>kết thúc</b> lúc ' + gio(r[0].nd.dong) + '.<br>Em chờ cô giao lượt mới nhé!</div>'; return; }
  }
  $("#vaoHS").disabled = false;
  $('#fVao').onsubmit = e => {
    e.preventDefault();
    const ten = $('#ten').value.trim().replace(/\s+/g, ' '), lop = $('#lop').value;
    if (ten.split(' ').length < 2) { $('#loi').textContent = 'Em gõ đầy đủ họ và tên nhé.'; return; }
    if (!lop) { $('#loi').textContent = 'Em chọn lớp nhé.'; return; }
    ghiLS(KEY_HS, { ten, lop });
    choi(tro, { bo, md: Q.get('md') || 'vua', soCap: Q.get('cap') || '', soNguoi: 1, nguoi: [{ ten, lop }], luu: true, o: 'link' }, () => trangHocSinh());
  };
}

/* ===== Điều hướng ===== */
function veLai() {
  if (CHE_DO_HS) return trangHocSinh();
  const m = location.hash.match(/^#\/tro\/([a-z]+)(?:\/([^?#]+))?/);
  const t = m && tim(m[1]);
  if (t && m[2]) {   // link từ Kế hoạch dạy học: #/tro/<trò>/<bộ> → chọn sẵn bộ đó
    const c = CHON[t.id] = CHON[t.id] || {}; c.bo = c.boCho = decodeURIComponent(m[2]); c.loc = ''; c.cd = ''; ghiLS(KEY_CHON, CHON);
    history.replaceState(null, '', '#/tro/' + t.id);
  }
  if (dangChoi) dungChoi();
  $$('.man').forEach(m => m.remove());   // đóng hộp thoại đang mở
  if (t) manChuanBi(t); else trangChu();
  scrollTo(0, 0);
}
window.addEventListener('hashchange', veLai);
(async function batDau() {
  if (!CHE_DO_HS) { DMUC.ganCSS(); napDM(); DMUC.nghe(() => { napDM(); if (XEM.kieu === 'nd' && $('#xemTC')) veXem(); }); DMUC.tai(); }
  await taiLop();
  veLai();
})();
