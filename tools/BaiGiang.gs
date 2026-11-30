/**
 * NHẬN KẾT QUẢ BÀI GIẢNG ZOOM – Cô Thùy Tin   (bảng tính "Bài giảng zoom slide", tách riêng với phiếu bài tập)
 *
 * CÀI ĐẶT (một lần):
 *  1. Mở bảng tính → Tiện ích mở rộng → Apps Script → xoá hết mã mẫu, dán TOÀN BỘ mã này, đổi MAT_KHAU, bấm 💾 Lưu.
 *  2. Chọn hàm "caiDat" ở thanh trên → bấm ▶ Chạy → cho phép quyền truy cập (Google hỏi 1 lần).
 *     → bảng tính có menu "🎓 Cô Thùy Tin"; tự tạo nhận xét tháng vào 6 giờ sáng ngày 1 hằng tháng.
 *  3. Triển khai → Tùy chọn triển khai mới → loại "Ứng dụng web" → Thực thi với tư cách: Tôi; Ai có quyền truy cập: Bất kỳ ai
 *     → Triển khai → chép link kết thúc bằng /exec gửi cho Claude (gắn vào nút "Tính điểm" của các bài giảng).
 *     Sửa mã lần sau: Triển khai → Quản lý triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai (link giữ nguyên).
 *
 * BẢNG TÍNH GỒM:
 *  - "DuLieu": mỗi lần học sinh bấm "Tính điểm" ở bài giảng = 1 dòng (kể cả chưa đạt). Dữ liệu cũ từ Padlet cũng ở đây.
 *  - "Lớp …": mỗi học sinh 1 dòng; mỗi bài giảng = tiêu đề gộp 2 ô, bên dưới cột Điểm + cột Nhận xét (lấy lần tốt nhất).
 *  - "TongHop": bài giảng nào đã giao cho lớp nào (dựa trên bài học sinh đã nộp), số em đạt chứng nhận, điểm trung bình.
 *  - "NX tháng MM-YYYY": nhận xét tổng hợp hằng tháng = bài giảng (bảng này) + phiếu bài tập (bảng "Kết quả Phiếu tương tác")
 *    + bài tập thường xuyên khối 9 (bảng "Nộp bài tập thường xuyên"). Tự tạo ngày 1 hằng tháng cho tháng vừa qua.
 */
const MAT_KHAU = 'doi-mat-khau-nay';                                   // ← cô đổi (dùng cho việc đọc dữ liệu sau này)
const PHIEU_ID = '1D1zD5fKwvyaZwwASRTUgQw6X3WwTH4JdGEnjtVJ9kuk';       // bảng "Kết quả Phiếu tương tác" (có trang DanhSach)
const BTTX_ID = '1XsYHpKyu0AiHK0pKeBR57GsFEunrwUR0TTfxpq1vdec';        // bảng "Nộp bài tập thường xuyên (Câu trả lời)"
const TRANG_DL = 'DuLieu', TRANG_TH = 'TongHop';
const COT = ['Thời gian', 'Lớp', 'Họ và tên (em gõ)', 'Tên trong danh sách', 'Mức khớp', 'Bộ bài', 'Mã bài', 'Tên bài',
  'Số sao', 'Tổng câu', 'Điểm (thang 10)', 'Xếp loại', 'Nhận xét', 'Đạt chứng nhận', 'Nguồn'];
const MUC = { chac: 'Chắc chắn', gan: 'Gần đúng', khong: 'Không có trong danh sách', bo: 'Cô bỏ' };
const MAU_BO = { 'Tin học 3': '#1E9BD7', 'Tin học 4': '#E8A200', 'Tin học 5': '#2F9B4A', 'Tin học 6': '#4C9B22', 'Tin học 7': '#E8762B',
  'Tin học 8': '#7B3FE0', 'Tin học 9': '#3A8DFF', 'Bảng tính THCS': '#2DA44E', 'ClickLearning – Scratch': '#8338EC' };

/* ================== NHẬN KẾT QUẢ TỪ BÀI GIẢNG ================== */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!p.bai || !p.ten) return tra_(p, { ok: true, tin: 'Trang nhận kết quả bài giảng đang hoạt động.' });
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ten = an_(p.ten, 60), lop = an_(String(p.lop || '').toUpperCase().replace(/\s+/g, ''), 20);
    const sao = Number(p.sao), tong = Number(p.tong) || 10, dat = String(p.dat) === '1' || sao >= Number(p.can || 8);
    if (!ten || !lop || isNaN(sao)) return tra_(p, { ok: false, tin: 'Thiếu họ tên, lớp hoặc điểm.' });
    const k = khopTen(ten, lop, docDanhSach_(), []);
    const nx = nhanXet_(sao, tong, dat);
    const dong = [new Date(), lop, ten, k.muc === 'chac' || k.muc === 'gan' ? k.ten : '', MUC[k.muc] || '', an_(p.bo, 60), an_(p.bai, 40),
      an_(p.tenbai, 120), sao, tong, nx.diem, nx.loai, nx.loi, dat ? 'Đạt' : 'Chưa đạt', 'Web'];
    trangDL_().appendRow(dong);
    try { dungLop_(lop); dungTongHop_(); } catch (err) { console.error(err); }
    return tra_(p, { ok: true, diem: nx.diem, loai: nx.loai, nhanxet: nx.loi, dat, tenchuan: dong[3] });
  } finally { lock.releaseLock(); }
}
function tra_(p, o) {   // JSONP để trang bài giảng đọc được kết quả
  const cb = String(p.cb || '').replace(/[^\w.$]/g, '');
  if (cb) return ContentService.createTextOutput(cb + '(' + JSON.stringify(o) + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function nhanXet_(sao, tong, dat) {
  const r = tong ? sao / tong : 0, diem = Math.round(r * 100) / 10;
  if (!dat) return { diem, loai: 'Chưa đạt', loi: 'Chưa đạt chứng nhận – em xem lại câu sai và làm lại bài nhé.' };
  if (r >= 1) return { diem, loai: 'Xuất sắc tuyệt đối', loi: 'Xuất sắc tuyệt đối! Em nắm vững toàn bộ kiến thức bài học.' };
  if (r >= 0.9) return { diem, loai: 'Xuất sắc', loi: 'Xuất sắc! Em hiểu bài rất tốt.' };
  return { diem, loai: 'Hoàn thành tốt', loi: 'Hoàn thành tốt. Em xem lại câu sai để nhớ bài hơn.' };
}
function an_(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim().slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function trangDL_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TRANG_DL);
  if (!sh) { sh = ss.insertSheet(TRANG_DL); sh.appendRow(COT); sh.getRange(1, 1, 1, COT.length).setFontWeight('bold').setBackground('#DDEBFF'); sh.setFrozenRows(1); }
  return sh;
}
function docDanhSach_() {   // danh sách lớp chính thức lấy từ bảng phiếu (trang DanhSach), nhớ tạm 10 phút
  const c = CacheService.getScriptCache(), v = c.get('ds');
  if (v) return JSON.parse(v);
  let ds = [];
  try { const sh = SpreadsheetApp.openById(PHIEU_ID).getSheetByName('DanhSach'); if (sh && sh.getLastRow() > 1) ds = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues().filter(r => r[0] && r[1]); } catch (e) {}
  try { c.put('ds', JSON.stringify(ds), 600); } catch (e) {}
  return ds;
}

/* ================== DỰNG TRANG LỚP ================== */
const kd_ = s => String(s || '').normalize('NFC').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
function docDL_() {
  const sh = trangDL_(); if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, COT.length).getValues().map(r => ({ t: r[0], lop: String(r[1]).trim(), go: String(r[2]).trim(), chuan: String(r[3]).trim(),
    muc: r[4], bo: String(r[5]), ma: String(r[6]), bai: String(r[7]), sao: Number(r[8]), tong: Number(r[9]), diem: Number(r[10]), loai: r[11], nx: r[12], dat: r[13] === 'Đạt' }))
    .filter(x => x.lop && x.go && x.muc !== MUC.bo);
}
const soBai_ = x => { const m = String(x.bai).match(/Bài\s*(\d+)/i); return m ? Number(m[1]) : 99; };
const thuTuBo_ = b => { const k = Object.keys(MAU_BO).indexOf(b); return k < 0 ? 50 : k; };
function dsBai_(recs) {
  const m = {}; recs.forEach(x => { const k = x.bo + '|' + x.ma; if (!m[k]) m[k] = { bo: x.bo, ma: x.ma, bai: x.bai, so: soBai_(x) }; });
  return Object.values(m).sort((a, b) => thuTuBo_(a.bo) - thuTuBo_(b.bo) || a.bo.localeCompare(b.bo) || a.so - b.so || a.ma.localeCompare(b.ma));
}
function capNhatTatCa() {
  const lops = [...new Set(docDL_().map(x => x.lop))].sort();
  lops.forEach(dungLop_); dungTongHop_();
  SpreadsheetApp.getActiveSpreadsheet().toast('Đã cập nhật ' + lops.length + ' lớp và trang Tổng hợp.', 'Cô Thùy Tin', 5);
}
function dungLop_(lop) {
  const all = docDL_(), recs = all.filter(x => x.lop === lop), bais = dsBai_(recs);
  const ds = docDanhSach_().filter(r => String(r[0]).replace(/\s+/g, '') === lop).map(r => String(r[1]).trim());
  const hs = [], idx = {};
  const them = (ten, coDS) => { const k = kd_(ten); if (!(k in idx)) { idx[k] = hs.length; hs.push({ ten, coDS, bai: {} }); } return hs[idx[k]]; };
  ds.forEach(t => them(t, true));
  recs.forEach(x => {
    const h = them(x.chuan || x.go, !!x.chuan), k = x.bo + '|' + x.ma, cu = h.bai[k];
    if (!cu || x.diem > cu.diem || (x.diem === cu.diem && x.t > cu.t)) h.bai[k] = x;
  });
  const ss = SpreadsheetApp.getActiveSpreadsheet(), ten = 'Lớp ' + lop;
  let sh = ss.getSheetByName(ten); if (!sh) sh = ss.insertSheet(ten);
  sh.clear(); sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).breakApart();
  const nC = 3 + bais.length * 2, nR = 3 + hs.length;
  if (sh.getMaxColumns() < nC) sh.insertColumnsAfter(sh.getMaxColumns(), nC - sh.getMaxColumns());
  if (sh.getMaxRows() < nR + 2) sh.insertRowsAfter(sh.getMaxRows(), nR + 2 - sh.getMaxRows());
  const g = Array.from({ length: nR }, () => Array(nC).fill(''));
  g[0][0] = 'LỚP ' + lop + ' – KẾT QUẢ BÀI GIẢNG ZOOM (điểm & nhận xét lần tốt nhất)';
  g[1][0] = 'STT'; g[1][1] = 'Họ và tên'; g[1][2] = 'Số bài đạt chứng nhận';
  bais.forEach((b, j) => { g[1][3 + j*2] = b.bo + ' – ' + b.bai; g[2][3 + j*2] = 'Điểm'; g[2][4 + j*2] = 'Nhận xét'; });
  hs.forEach((h, i) => {
    const r = g[3 + i]; r[0] = i + 1; r[1] = h.ten + (h.coDS ? '' : ' (chưa khớp danh sách)');
    let n = 0;
    bais.forEach((b, j) => { const x = h.bai[b.bo + '|' + b.ma]; if (x) { r[3 + j*2] = x.diem; r[4 + j*2] = x.nx; if (x.dat) n++; } });
    r[2] = n;
  });
  sh.getRange(1, 1, nR, nC).setValues(g);
  sh.getRange(1, 1, 1, nC).setFontWeight('bold').setFontSize(13).setBackground('#3D1A78').setFontColor('#fff');
  ['A2:A3', 'B2:B3', 'C2:C3'].forEach(a => sh.getRange(a).merge());
  sh.getRange(2, 1, 2, nC).setFontWeight('bold').setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true).setBackground('#EDE7FF');
  bais.forEach((b, j) => {
    const c = 4 + j*2, mau = MAU_BO[b.bo] || '#8338EC';
    sh.getRange(2, c, 1, 2).merge().setBackground(mau).setFontColor('#fff');
    sh.getRange(3, c, 1, 2).setBackground('#F4F1FF');
    sh.setColumnWidth(c, 60); sh.setColumnWidth(c + 1, 230);
  });
  if (hs.length) {
    sh.getRange(4, 4, hs.length, Math.max(1, bais.length * 2)).setWrap(true).setVerticalAlignment('middle');
    bais.forEach((b, j) => sh.getRange(4, 4 + j*2, hs.length, 1).setHorizontalAlignment('center').setNumberFormat('0.0'));
    sh.getRange(4, 1, hs.length, 1).setHorizontalAlignment('center'); sh.getRange(4, 3, hs.length, 1).setHorizontalAlignment('center');
    sh.getRange(3, 1, hs.length + 1, nC).setBorder(true, true, true, true, true, true, '#C9C2E8', SpreadsheetApp.BorderStyle.SOLID);
  }
  sh.setRowHeight(2, 54); sh.setColumnWidth(1, 44); sh.setColumnWidth(2, 210); sh.setColumnWidth(3, 90);
  sh.setFrozenRows(3); sh.setFrozenColumns(2);
  return sh;
}

/* ================== TỔNG HỢP: BÀI NÀO GIAO LỚP NÀO ================== */
function dungTongHop_() {
  const all = docDL_(), ds = docDanhSach_(), m = {};
  all.forEach(x => {
    const k = x.lop + '|' + x.bo + '|' + x.ma;
    const o = m[k] || (m[k] = { lop: x.lop, bo: x.bo, ma: x.ma, bai: x.bai, so: soBai_(x), hs: {}, dat: {}, luot: 0, dau: x.t, cuoi: x.t });
    const key = kd_(x.chuan || x.go); o.luot++;
    if (!(key in o.hs) || x.diem > o.hs[key]) o.hs[key] = x.diem;
    if (x.dat) o.dat[key] = 1;
    if (x.t < o.dau) o.dau = x.t; if (x.t > o.cuoi) o.cuoi = x.t;
  });
  const rows = Object.values(m).sort((a, b) => a.lop.localeCompare(b.lop) || thuTuBo_(a.bo) - thuTuBo_(b.bo) || a.so - b.so);
  const siSo = l => ds.filter(r => String(r[0]).replace(/\s+/g, '') === l).length;
  const out = [['Lớp', 'Bộ bài giảng', 'Bài giảng đã giao', 'Số HS đã nộp', 'Số HS đạt chứng nhận', 'Sĩ số (DanhSach)', 'Tỉ lệ đạt', 'Điểm TB (lần tốt nhất)', 'Lượt nộp', 'Ngày đầu', 'Gần nhất']];
  rows.forEach(o => {
    const d = Object.values(o.hs), n = d.length, nd = Object.keys(o.dat).length, ss = siSo(o.lop);
    out.push([o.lop, o.bo, o.bai, n, nd, ss || '', ss ? nd / ss : '', n ? Math.round(d.reduce((a, b) => a + b, 0) / n * 10) / 10 : '', o.luot, o.dau, o.cuoi]);
  });
  const ss2 = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss2.getSheetByName(TRANG_TH); if (!sh) sh = ss2.insertSheet(TRANG_TH, 0);
  sh.clear();
  sh.getRange(1, 1, out.length, out[0].length).setValues(out);
  sh.getRange(1, 1, 1, out[0].length).setFontWeight('bold').setBackground('#3D1A78').setFontColor('#fff').setWrap(true).setVerticalAlignment('middle');
  if (out.length > 1) {
    sh.getRange(2, 7, out.length - 1, 1).setNumberFormat('0%'); sh.getRange(2, 8, out.length - 1, 1).setNumberFormat('0.0');
    sh.getRange(2, 10, out.length - 1, 2).setNumberFormat('dd/MM/yyyy');
    sh.getRange(1, 1, out.length, out[0].length).setBorder(true, true, true, true, true, true, '#C9C2E8', SpreadsheetApp.BorderStyle.SOLID);
  }
  sh.setFrozenRows(1); sh.setColumnWidth(2, 170); sh.setColumnWidth(3, 300);
}

/* ================== NHẬN XÉT TỔNG HỢP HẰNG THÁNG ================== */
function nhanXetThangTruoc() { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); nhanXetThang(d.getMonth() + 1, d.getFullYear()); }
function nhanXetThangNay() { const d = new Date(); nhanXetThang(d.getMonth() + 1, d.getFullYear()); }
function nhanXetThang(thang, nam) {
  if (!thang) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); thang = d.getMonth() + 1; nam = d.getFullYear(); }
  const tu = new Date(nam, thang - 1, 1), den = new Date(nam, thang, 1), trong = t => t instanceof Date && t >= tu && t < den;
  const ds = docDanhSach_(), hs = {};
  const lay = (lop, ten) => { lop = String(lop).replace(/\s+/g, '').toUpperCase(); const k = lop + '|' + kd_(ten);
    return hs[k] || (hs[k] = { lop, ten, bg: [], ph: [], bt: 0, btDiem: [] }); };
  // 1. bài giảng (bảng này)
  docDL_().filter(x => trong(x.t)).forEach(x => { const h = lay(x.lop, x.chuan || x.go), c = h.bg.find(b => b.ma === x.ma);
    if (!c) h.bg.push({ ma: x.ma, bai: x.bai, diem: x.diem, dat: x.dat }); else if (x.diem > c.diem) Object.assign(c, { diem: x.diem, dat: c.dat || x.dat }); });
  // 2. phiếu bài tập (bảng Kết quả Phiếu tương tác: mỗi phiếu một trang)
  try {
    SpreadsheetApp.openById(PHIEU_ID).getSheets().forEach(s => {
      if (s.getLastRow() < 2) return;
      const v = s.getRange(1, 1, s.getLastRow(), Math.min(9, s.getLastColumn())).getValues();
      if (v[0][0] !== 'Thời gian nộp' || v[0][1] !== 'Họ và tên') return;
      v.slice(1).forEach(r => { if (!trong(r[0]) || r[8] === 'Cô đã bỏ – không tính') return;
        const d = Number(String(r[3]).replace(',', '.')); lay(r[2], r[7] || r[1]).ph.push({ phieu: s.getName(), diem: isNaN(d) ? null : d }); });
    });
  } catch (e) { console.error('Không đọc được bảng phiếu: ' + e); }
  // 3. bài tập thường xuyên khối 9: số bài nộp trong tháng (biểu mẫu) + điểm đã chấm ở trang lớp 9Ax
  try {
    const bs = SpreadsheetApp.openById(BTTX_ID);
    bs.getSheets().forEach(s => {
      const n = s.getName();
      if (/câu trả lời/i.test(n)) {
        const v = s.getDataRange().getValues(); v.slice(1).forEach(r => { if (trong(r[0]) && r[1]) lay(r[2], khopTen(r[1], r[2], ds, []).ten || r[1]).bt++; });
      } else if (/^9A\d+$/i.test(n) && s.getLastRow() >= 3) {
        const v = s.getRange(3, 1, s.getLastRow() - 2, s.getLastColumn()).getDisplayValues();
        v.forEach(r => { if (!r[1]) return; const d = r.slice(3).map(x => Number(String(x).replace(',', '.'))).filter(x => !isNaN(x) && String(x) !== '');
          if (d.length) lay(n, r[1]).btDiem = d; });
      }
    });
  } catch (e) { console.error('Không đọc được bảng BTTX: ' + e); }
  // lớp có hoạt động → đưa cả danh sách lớp vào (em chưa làm gì cũng có dòng)
  const lopCo = new Set(Object.values(hs).filter(h => h.bg.length || h.ph.length || h.bt).map(h => h.lop));
  ds.forEach(r => { const l = String(r[0]).replace(/\s+/g, ''); if (lopCo.has(l)) lay(l, String(r[1]).trim()); });
  const tb = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : '';
  const dong = Object.values(hs).filter(h => lopCo.has(h.lop)).sort((a, b) => a.lop.localeCompare(b.lop, 'vi', { numeric: true }) ||
    ds.findIndex(r => kd_(r[1]) === kd_(a.ten)) - ds.findIndex(r => kd_(r[1]) === kd_(b.ten)));
  const out = [['Lớp', 'STT', 'Họ và tên', 'Bài giảng đạt chứng nhận', 'Tên các bài giảng', 'Điểm TB bài giảng', 'Số phiếu bài tập', 'Điểm TB phiếu',
    'BTTX K9 – số bài nộp trong tháng', 'BTTX K9 – điểm TB đã chấm', 'Nhận xét tổng hợp tháng ' + thang + '/' + nam]];
  let stt = 0, lopTruoc = '';
  dong.forEach(h => {
    stt = h.lop === lopTruoc ? stt + 1 : 1; lopTruoc = h.lop;
    const dat = h.bg.filter(b => b.dat), dBg = tb(h.bg.map(b => b.diem)), dPh = tb(h.ph.map(p => p.diem).filter(x => x !== null)), dBt = tb(h.btDiem);
    out.push([h.lop, stt, h.ten, dat.length, dat.map(b => b.bai).join('; '), dBg, h.ph.length, dPh, h.lop.startsWith('9') ? h.bt : '', h.lop.startsWith('9') ? dBt : '',
      loiThang_(h, dat.length, dBg, dPh, dBt)]);
  });
  const ss = SpreadsheetApp.getActiveSpreadsheet(), ten = 'NX tháng ' + ('0' + thang).slice(-2) + '-' + nam;
  let sh = ss.getSheetByName(ten); if (!sh) sh = ss.insertSheet(ten);
  sh.clear(); sh.getRange(1, 1, out.length, out[0].length).setValues(out);
  sh.getRange(1, 1, 1, out[0].length).setFontWeight('bold').setBackground('#FF7F11').setFontColor('#fff').setWrap(true).setVerticalAlignment('middle');
  sh.getRange(2, 5, Math.max(1, out.length - 1), 1).setWrap(true); sh.getRange(2, 11, Math.max(1, out.length - 1), 1).setWrap(true);
  sh.setColumnWidth(3, 190); sh.setColumnWidth(5, 280); sh.setColumnWidth(11, 420); sh.setFrozenRows(1); sh.setFrozenColumns(3);
  if (out.length > 1) sh.getRange(1, 1, out.length, out[0].length).setBorder(true, true, true, true, true, true, '#F3C89A', SpreadsheetApp.BorderStyle.SOLID);
  return sh;
}
function loiThang_(h, nDat, dBg, dPh, dBt) {
  const y = [];
  if (h.bg.length) y.push('hoàn thành ' + h.bg.length + ' bài giảng' + (nDat ? ' (' + nDat + ' chứng nhận' + (dBg !== '' ? ', TB ' + String(dBg).replace('.', ',') : '') + ')' : ''));
  if (h.ph.length) y.push('làm ' + h.ph.length + ' phiếu bài tập' + (dPh !== '' ? ' (TB ' + String(dPh).replace('.', ',') + ')' : ''));
  if (h.lop.startsWith('9') && h.bt) y.push('nộp ' + h.bt + ' bài tập thường xuyên');
  if (!y.length) return h.lop.startsWith('9') && dBt !== '' ? 'Tháng này em chưa có bài mới; điểm bài tập thường xuyên đã chấm TB ' + String(dBt).replace('.', ',') + '. Em cần chủ động hoàn thành bài đúng hạn.'
    : 'Tháng này em chưa hoàn thành bài giảng hay phiếu bài tập nào. Em cần cố gắng tham gia đầy đủ hơn.';
  const ds = [dBg, dPh, dBt].filter(x => x !== ''), d = ds.length ? ds.reduce((a, b) => a + b, 0) / ds.length : 0;
  const danh = d >= 9 ? 'Em học tập rất chăm chỉ, kết quả xuất sắc. Cô khen!' : d >= 8 ? 'Em học tập chăm chỉ, kết quả tốt.' :
    d >= 6.5 ? 'Em hoàn thành bài khá; xem lại câu sai để tiến bộ hơn.' : d > 0 ? 'Em cần ôn lại kiến thức và làm bài cẩn thận hơn.' : 'Em tích cực tham gia học tập.';
  return 'Em ' + y.join(', ') + '. ' + danh;
}

/* ================== MENU & CÀI ĐẶT ================== */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('🎓 Cô Thùy Tin')
    .addItem('Cập nhật các trang lớp + Tổng hợp', 'capNhatTatCa')
    .addItem('Tạo nhận xét tháng trước', 'nhanXetThangTruoc')
    .addItem('Tạo nhận xét tháng này (tạm tính)', 'nhanXetThangNay')
    .addSeparator().addItem('Cài đặt tự động (chạy 1 lần)', 'caiDat').addToUi();
}
function caiDat() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'nhanXetThangTruoc').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('nhanXetThangTruoc').timeBased().onMonthDay(1).atHour(6).create();
  trangDL_(); onOpen();
  SpreadsheetApp.getActiveSpreadsheet().toast('Đã cài: ngày 1 hằng tháng tự tạo nhận xét tháng trước.', 'Cô Thùy Tin', 6);
}

// ---- Bản sao của assets/js/khopten.js (giữ y hệt như trong NhanDiem.gs) ----
function khopTen(tenGo, lop, danhSach, ghep) {
  const thuong = s => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  const boDau = s => thuong(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const lopChuan = s => thuong(s).replace(/\s+/g, '');
  const L = lopChuan(lop), go = thuong(tenGo), goKD = boDau(tenGo);
  const ra = (ten, muc, goiY) => ({ ten: ten || '', muc, goiY: goiY || (ten ? [ten] : []) });
  if (!go) return ra('', 'khong', []);
  const ds = (danhSach || []).filter(r => lopChuan(r[0]) === L).map(r => String(r[1]).trim());
  const g = (ghep || []).find(r => lopChuan(r[0]) === L && thuong(r[1]) === go);
  if (g && String(g[2]).trim()) {
    const t = String(g[2]).trim();
    return t === '(bỏ)' ? ra('', 'bo', []) : ra(t, 'chac');
  }
  if (!ds.length) return ra('', 'khong', []);
  const duy = (arr, muc) => arr.length === 1 ? ra(arr[0], muc) : arr.length > 1 ? ra('', 'gan', arr.slice(0, 3)) : null;
  let k = duy(ds.filter(t => thuong(t) === go), 'chac'); if (k) return k;
  k = duy(ds.filter(t => boDau(t) === goKD), 'chac'); if (k) return k;
  const tu = s => boDau(s).split(' ').filter(Boolean);
  const goTu = tu(tenGo), sx = a => a.slice().sort().join(' ');
  k = duy(ds.filter(t => sx(tu(t)) === sx(goTu)), 'chac'); if (k) return k;
  const conDu = ds.filter(t => { const a = tu(t); return goTu.every(x => a.includes(x)) && goTu.includes(a[a.length - 1]); });
  if (conDu.length === 1) return ra(conDu[0], goTu.length >= 2 ? 'chac' : 'gan');
  if (conDu.length > 1) return ra('', 'gan', conDu.slice(0, 3));
  const kc = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n]; };
  const xep = ds.map(t => ({ t, d: Math.min(kc(boDau(t), goKD), kc(sx(tu(t)), sx(goTu))) })).sort((a, b) => a.d - b.d);
  const nguong = Math.min(3, Math.max(1, Math.floor(goKD.length * 0.15)));
  if (xep[0].d <= nguong && (xep.length === 1 || xep[1].d > xep[0].d)) return ra(xep[0].t, 'gan');
  return ra('', 'khong', xep.slice(0, 3).filter(x => x.d <= goKD.length / 2).map(x => x.t));
}
