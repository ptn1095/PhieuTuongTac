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
 *    + bài tập thường xuyên khối 9 (bảng "Nộp bài tập thường xuyên") + các buổi ClassLive. Tự tạo ngày 1 hằng tháng cho tháng vừa qua.
 *  - "NX tuần dd-MM-yyyy": nhận xét tổng hợp tuần (thứ Hai → Chủ nhật), cùng nguồn như tháng. Tự tạo 6 giờ sáng thứ Hai cho tuần vừa qua.
 *  - "ClassLive": mỗi học sinh trong mỗi buổi học ClassLive = 1 dòng (Tuần, Tháng, bài, đúng/sai/chưa trả lời, điểm, hạng, thời gian…).
 *
 * KẾT QUẢ CLASSLIVE (trang …/classlive/) gửi về đây khi cô kết thúc phiên:
 *  - Bài có slide zoom  → trang DuLieu như bài zoom học sinh tự làm (đúng cột bài zoom ở trang lớp).
 *  - Bài khác: lớp 9…  → trang chấm "9A…" của bảng "Nộp bài tập thường xuyên" (thêm cột "CL - <tên bài>", ghi điểm thang 10);
 *              lớp khác → trang "CL - <tên bài>" của bảng "Kết quả Phiếu tương tác" (cùng dạng các trang phiếu, trang tổng hợp điểm đọc được).
 *  - Mọi bài: thêm vào trang "ClassLive".
 *  Sau khi dán mã mới: chạy lại "caiDat" một lần (thêm lịch nhận xét tuần) và triển khai Phiên bản mới.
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
  if (p.action === 'phienban') return tra_(p, { ok: true, v: 2 });
  if (p.nguon === 'ClassLive' && p.ten) return nhanClassLive_(p);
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

/* ================== KẾT QUẢ CLASSLIVE ================== */
const TRANG_CL = 'ClassLive';
const COT_CL = ['Thời gian', 'Tuần', 'Tháng', 'Lớp', 'Họ và tên (em gõ)', 'Tên trong danh sách', 'Mức khớp', 'Loại bài', 'Bộ bài', 'Mã bài', 'Tên bài',
  'Đúng', 'Sai', 'Chưa trả lời', 'Tổng câu', 'Điểm (thang 10)', 'Tỉ lệ đúng', 'Điểm Live', 'Hạng', 'Sĩ số buổi', 'TG trả lời TB (giây)', 'Xếp loại', 'Nhận xét',
  'Chi tiết từng câu', 'Đã ghi vào', 'Mã phiên'];
const TIEU_DE_PHIEU = ['Thời gian nộp', 'Họ và tên', 'Lớp', 'Điểm', 'Số câu đúng', 'Nhận xét', 'Chi tiết đúng/sai', 'Tên trong danh sách', 'Mức khớp'];
const dauTuan_ = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const nhanTuan_ = d => { const a = dauTuan_(d), b = new Date(a); b.setDate(a.getDate() + 6);
  const f = x => ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2); return f(a) + ' – ' + f(b) + '/' + b.getFullYear(); };
const nhanThang_ = d => ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
function nhanClassLive_(p) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ten = an_(p.ten, 60), lop = an_(String(p.lop || '').toUpperCase().replace(/\s+/g, ''), 20);
    const sao = Number(p.sao), tong = Number(p.tong) || 1, dat = String(p.dat) === '1';
    if (!ten || !lop || isNaN(sao)) return tra_(p, { ok: false, tin: 'Thiếu họ tên, lớp hoặc điểm.' });
    const t = p.ngay && !isNaN(new Date(p.ngay)) ? new Date(p.ngay) : new Date();
    const k = khopTen(ten, lop, docDanhSach_(), []), tenDS = k.muc === 'chac' || k.muc === 'gan' ? k.ten : '';
    const nx = nhanXet_(sao, tong, dat), tenBai = an_(p.tenbai || p.buoi, 120), zoom = p.loai === 'zoom';
    let dich;
    if (zoom) {
      trangDL_().appendRow([t, lop, ten, tenDS, MUC[k.muc] || '', an_(p.bo, 60), an_(p.bai, 40), tenBai, sao, tong, nx.diem, nx.loai, nx.loi, dat ? 'Đạt' : 'Chưa đạt', 'ClassLive']);
      try { dungLop_(lop); dungTongHop_(); } catch (err) { console.error(err); }
      dich = 'Bài giảng zoom slide';
    } else if (/^9/.test(lop) && ghiBTTX_(lop, ten, tenBai, nx.diem)) dich = 'Nộp bài tập thường xuyên – trang ' + lop;
    else { ghiPhieu_(t, lop, ten, tenBai, nx, sao, tong, p.chitiet); dich = 'Kết quả Phiếu tương tác – trang CL - ' + tenBai; }
    // trang ClassLive: mỗi phiên × học sinh 1 dòng (gửi lại thì ghi đè)
    const sh = trangCL_(), phien = an_(p.phien, 20);
    const dong = [t, nhanTuan_(t), nhanThang_(t), lop, ten, tenDS, MUC[k.muc] || '', zoom ? 'Slide zoom' : 'Bài thường', an_(p.bo, 60), an_(p.bai, 40), tenBai,
      sao, Number(p.sai) || 0, Number(p.chuatl) || 0, tong, nx.diem, sao / tong, Number(p.diemlive) || 0, Number(p.hang) || '', Number(p.siso) || '',
      p.tgtb === '' || p.tgtb == null ? '' : Number(p.tgtb), nx.loai, nx.loi, an_(p.chitiet, 1500), dich, phien];
    let hang = 0;
    if (sh.getLastRow() > 1 && phien) {
      const v = sh.getRange(2, 1, sh.getLastRow() - 1, COT_CL.length).getValues();
      const i = v.findIndex(r => r[25] === phien && r[3] === lop && kd_(r[4]) === kd_(ten));
      if (i >= 0) hang = i + 2;
    }
    if (hang) sh.getRange(hang, 1, 1, COT_CL.length).setValues([dong]); else sh.appendRow(dong);
    return tra_(p, { ok: true, diem: nx.diem, loai: nx.loai, nhanxet: nx.loi, dat, tenchuan: tenDS, dich });
  } finally { lock.releaseLock(); }
}
function trangCL_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TRANG_CL);
  if (!sh) {
    sh = ss.insertSheet(TRANG_CL); sh.appendRow(COT_CL);
    sh.getRange(1, 1, 1, COT_CL.length).setFontWeight('bold').setBackground('#FFE3EF').setWrap(true);
    sh.setFrozenRows(1); sh.getRange('Q:Q').setNumberFormat('0%'); sh.setColumnWidth(5, 180); sh.setColumnWidth(11, 240); sh.setColumnWidth(23, 300);
  }
  return sh;
}
// bài thường (không zoom), lớp ngoài khối 9 → bảng "Kết quả Phiếu tương tác", trang "CL - <tên bài>"
function ghiPhieu_(t, lop, ten, tenBai, nx, sao, tong, chitiet) {
  const ss = SpreadsheetApp.openById(PHIEU_ID), tenTrang = ('CL - ' + tenBai).replace(/[\[\]\*\?\/\\:]/g, ' ').slice(0, 90).trim();
  let sh = ss.getSheetByName(tenTrang);
  if (!sh) {
    sh = ss.insertSheet(tenTrang); sh.appendRow(TIEU_DE_PHIEU);
    sh.getRange(1, 1, 1, TIEU_DE_PHIEU.length).setFontWeight('bold').setBackground('#FFF3E6'); sh.setFrozenRows(1);
    sh.setColumnWidth(1, 150); sh.setColumnWidth(2, 190); sh.setColumnWidth(6, 320); sh.setColumnWidth(7, 520);
  }
  const k = khopTen(ten, lop, docDanhSach_(), docGhepPhieu_(ss));
  const dong = [t, ten, lop, nx.diem, sao + '/' + tong, nx.loi, an_(chitiet, 1500), k.muc === 'chac' || k.muc === 'gan' ? k.ten : '',
    { chac: 'Chắc chắn', gan: 'Gần đúng – cần cô xác nhận', khong: 'Không thấy trong danh sách', bo: 'Cô đã bỏ – không tính' }[k.muc] || ''];
  let hang = 0;
  if (sh.getLastRow() > 1) {
    const v = sh.getRange(2, 2, sh.getLastRow() - 1, 2).getValues();
    const i = v.findIndex(r => kd_(r[0]) === kd_(ten) && String(r[1]).replace(/\s+/g, '').toUpperCase() === lop);
    if (i >= 0) hang = i + 2;
  }
  if (hang) sh.getRange(hang, 1, 1, dong.length).setValues([dong]); else sh.appendRow(dong);
}
function docGhepPhieu_(ss) {
  try { const sh = ss.getSheetByName('GhepTen'); return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues() : []; } catch (e) { return []; }
}
// bài thường, lớp 9 → bảng "Nộp bài tập thường xuyên", trang chấm của lớp (9A1, 9A2…): cột "CL - <tên bài>", ghi điểm thang 10 (giữ điểm cao hơn)
function ghiBTTX_(lop, ten, tenBai, diem) {
  let sh;
  try { sh = SpreadsheetApp.openById(BTTX_ID).getSheets().find(s => s.getName().replace(/\s+/g, '').toUpperCase() === lop); } catch (e) { return false; }
  if (!sh) return false;
  const tieuDe = 'CL - ' + tenBai, nC = Math.max(3, sh.getLastColumn());
  const dau = sh.getRange(1, 1, 2, nC).getDisplayValues();
  let cot = 0;
  for (let c = 0; c < nC && !cot; c++) if (dau[0][c] === tieuDe || dau[1][c] === tieuDe) cot = c + 1;
  if (!cot) { cot = nC + 1; if (sh.getMaxColumns() < cot) sh.insertColumnsAfter(sh.getMaxColumns(), cot - sh.getMaxColumns());
    sh.getRange(2, cot).setValue(tieuDe).setFontWeight('bold').setWrap(true).setBackground('#FFE3EF'); }
  const nR = Math.max(0, sh.getLastRow() - 2);
  const ten2 = nR ? sh.getRange(3, 2, nR, 1).getDisplayValues().map(r => String(r[0]).trim()) : [];
  const k = khopTen(ten, lop, ten2.filter(Boolean).map(x => [lop, x]), []);
  let hang = k.muc === 'chac' || k.muc === 'gan' ? ten2.indexOf(k.ten) + 3 : 0;
  if (hang < 3) { hang = 3 + nR; sh.getRange(hang, 1, 1, 2).setValues([[nR + 1, ten + ' (ClassLive – chưa khớp danh sách)']]); }
  const o = sh.getRange(hang, cot), cu = Number(String(o.getDisplayValue()).replace(',', '.'));
  if (o.getDisplayValue() === '' || isNaN(cu) || diem > cu) o.setValue(diem);
  return true;
}
// đọc trang ClassLive cho nhận xét tuần / tháng
function docCL_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TRANG_CL);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, COT_CL.length).getValues().map(r => ({ t: r[0], lop: String(r[3]).trim(), go: String(r[4]).trim(),
    chuan: String(r[5]).trim(), bai: String(r[10]), diem: Number(r[15]), tile: Number(r[16]), zoom: r[7] === 'Slide zoom' })).filter(x => x.lop && x.go);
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
  return nhanXetKhoang_(new Date(nam, thang - 1, 1), new Date(nam, thang, 1), 'NX tháng ' + ('0' + thang).slice(-2) + '-' + nam, 'tháng ' + thang + '/' + nam, 'Tháng này', '#FF7F11');
}
/* ================== NHẬN XÉT TỔNG HỢP HẰNG TUẦN (thứ Hai → Chủ nhật) ================== */
function nhanXetTuanTruoc() { const a = dauTuan_(new Date()); a.setDate(a.getDate() - 7); return nhanXetTuan(a); }
function nhanXetTuanNay() { return nhanXetTuan(dauTuan_(new Date())); }
function nhanXetTuan(dau) {
  const tu = dauTuan_(dau || new Date()), den = new Date(tu); den.setDate(tu.getDate() + 7);
  const f = x => ('0' + x.getDate()).slice(-2) + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + x.getFullYear();
  return nhanXetKhoang_(tu, den, 'NX tuần ' + f(tu), 'tuần ' + nhanTuan_(tu), 'Tuần này', '#1E9BD7');
}
function nhanXetKhoang_(tu, den, tenTrang, nhan, ky, mauDau) {
  const trong = t => t instanceof Date && t >= tu && t < den;
  const ds = docDanhSach_(), hs = {};
  const lay = (lop, ten) => { lop = String(lop).replace(/\s+/g, '').toUpperCase(); const k = lop + '|' + kd_(ten);
    return hs[k] || (hs[k] = { lop, ten, bg: [], ph: [], bt: 0, btDiem: [], cl: [] }); };
  // 1. bài giảng (bảng này)
  docDL_().filter(x => trong(x.t)).forEach(x => { const h = lay(x.lop, x.chuan || x.go), c = h.bg.find(b => b.ma === x.ma);
    if (!c) h.bg.push({ ma: x.ma, bai: x.bai, diem: x.diem, dat: x.dat }); else if (x.diem > c.diem) Object.assign(c, { diem: x.diem, dat: c.dat || x.dat }); });
  // 2. phiếu bài tập (bảng Kết quả Phiếu tương tác: mỗi phiếu một trang)
  try {
    SpreadsheetApp.openById(PHIEU_ID).getSheets().forEach(s => {
      if (s.getLastRow() < 2) return;
      const v = s.getRange(1, 1, s.getLastRow(), Math.min(9, s.getLastColumn())).getValues();
      if (v[0][0] !== 'Thời gian nộp' || v[0][1] !== 'Họ và tên' || /^CL - /.test(s.getName())) return;   // trang CL - … đã tính ở mục ClassLive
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
        const dau = s.getRange(1, 1, 2, s.getLastColumn()).getDisplayValues(), boCot = c => /^CL - /.test(dau[0][c]) || /^CL - /.test(dau[1][c]);   // cột ClassLive tính riêng
        v.forEach(r => { if (!r[1]) return; const d = r.slice(3).filter((x, j) => !boCot(j + 3) && String(x).trim() !== '').map(x => Number(String(x).replace(',', '.'))).filter(x => !isNaN(x));
          if (d.length) lay(n, r[1]).btDiem = d; });
      }
    });
  } catch (e) { console.error('Không đọc được bảng BTTX: ' + e); }
  // 4. các buổi học ClassLive
  docCL_().filter(x => trong(x.t)).forEach(x => lay(x.lop, x.chuan || x.go).cl.push(x));
  // lớp có hoạt động → đưa cả danh sách lớp vào (em chưa làm gì cũng có dòng)
  const lopCo = new Set(Object.values(hs).filter(h => h.bg.length || h.ph.length || h.bt || h.cl.length).map(h => h.lop));
  ds.forEach(r => { const l = String(r[0]).replace(/\s+/g, ''); if (lopCo.has(l)) lay(l, String(r[1]).trim()); });
  const tb = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : '';
  const dong = Object.values(hs).filter(h => lopCo.has(h.lop)).sort((a, b) => a.lop.localeCompare(b.lop, 'vi', { numeric: true }) ||
    ds.findIndex(r => kd_(r[1]) === kd_(a.ten)) - ds.findIndex(r => kd_(r[1]) === kd_(b.ten)));
  const out = [['Lớp', 'STT', 'Họ và tên', 'Bài giảng đạt chứng nhận', 'Tên các bài giảng', 'Điểm TB bài giảng', 'Số phiếu bài tập', 'Điểm TB phiếu',
    'BTTX K9 – số bài nộp trong ' + ky.toLowerCase().replace(' này', ''), 'BTTX K9 – điểm TB đã chấm', 'Nhận xét tổng hợp ' + nhan,
    'ClassLive – số buổi', 'ClassLive – điểm TB', 'ClassLive – tỉ lệ đúng TB', 'ClassLive – các bài']]
  let stt = 0, lopTruoc = '';
  dong.forEach(h => {
    stt = h.lop === lopTruoc ? stt + 1 : 1; lopTruoc = h.lop;
    const dat = h.bg.filter(b => b.dat), dBg = tb(h.bg.map(b => b.diem)), dPh = tb(h.ph.map(p => p.diem).filter(x => x !== null)), dBt = tb(h.btDiem);
    const dCl = tb(h.cl.map(x => x.diem)), tlCl = h.cl.length ? h.cl.reduce((a, x) => a + x.tile, 0) / h.cl.length : '';
    out.push([h.lop, stt, h.ten, dat.length, dat.map(b => b.bai).join('; '), dBg, h.ph.length, dPh, h.lop.startsWith('9') ? h.bt : '', h.lop.startsWith('9') ? dBt : '',
      loiThang_(h, dat.length, dBg, dPh, dBt, dCl, ky), h.cl.length, dCl, tlCl, h.cl.map(x => x.bai).join('; ')]);
  });
  const ss = SpreadsheetApp.getActiveSpreadsheet(), ten = tenTrang;
  let sh = ss.getSheetByName(ten); if (!sh) sh = ss.insertSheet(ten);
  sh.clear(); sh.getRange(1, 1, out.length, out[0].length).setValues(out);
  sh.getRange(1, 1, 1, out[0].length).setFontWeight('bold').setBackground(mauDau).setFontColor('#fff').setWrap(true).setVerticalAlignment('middle');
  sh.getRange(2, 5, Math.max(1, out.length - 1), 1).setWrap(true); sh.getRange(2, 11, Math.max(1, out.length - 1), 1).setWrap(true);
  sh.setColumnWidth(3, 190); sh.setColumnWidth(5, 280); sh.setColumnWidth(11, 420); sh.setFrozenRows(1); sh.setFrozenColumns(3);
  if (out.length > 1) { sh.getRange(2, 14, out.length - 1, 1).setNumberFormat('0%'); sh.getRange(2, 15, out.length - 1, 1).setWrap(true); } sh.setColumnWidth(15, 260);
  if (out.length > 1) sh.getRange(1, 1, out.length, out[0].length).setBorder(true, true, true, true, true, true, '#F3C89A', SpreadsheetApp.BorderStyle.SOLID);
  return sh;
}
function loiThang_(h, nDat, dBg, dPh, dBt, dCl, ky) {
  ky = ky || 'Tháng này'; dCl = dCl === undefined ? '' : dCl;
  const y = [];
  if (h.bg.length) y.push('hoàn thành ' + h.bg.length + ' bài giảng' + (nDat ? ' (' + nDat + ' chứng nhận' + (dBg !== '' ? ', TB ' + String(dBg).replace('.', ',') : '') + ')' : ''));
  if (h.ph.length) y.push('làm ' + h.ph.length + ' phiếu bài tập' + (dPh !== '' ? ' (TB ' + String(dPh).replace('.', ',') + ')' : ''));
  if (h.lop.startsWith('9') && h.bt) y.push('nộp ' + h.bt + ' bài tập thường xuyên');
  if (h.cl && h.cl.length) y.push('tham gia ' + h.cl.length + ' buổi học ClassLive' + (dCl !== '' ? ' (TB ' + String(dCl).replace('.', ',') + ')' : ''));
  if (!y.length) return h.lop.startsWith('9') && dBt !== '' ? ky + ' em chưa có bài mới; điểm bài tập thường xuyên đã chấm TB ' + String(dBt).replace('.', ',') + '. Em cần chủ động hoàn thành bài đúng hạn.'
    : ky + ' em chưa hoàn thành bài giảng hay phiếu bài tập nào. Em cần cố gắng tham gia đầy đủ hơn.';
  const ds = [dBg, dPh, dBt, dCl].filter(x => x !== ''), d = ds.length ? ds.reduce((a, b) => a + b, 0) / ds.length : 0;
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
    .addItem('Tạo nhận xét tuần trước', 'nhanXetTuanTruoc')
    .addItem('Tạo nhận xét tuần này (tạm tính)', 'nhanXetTuanNay')
    .addSeparator().addItem('Cài đặt tự động (chạy 1 lần)', 'caiDat').addToUi();
}
function caiDat() {
  ScriptApp.getProjectTriggers().filter(t => ['nhanXetThangTruoc', 'nhanXetTuanTruoc'].includes(t.getHandlerFunction())).forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('nhanXetThangTruoc').timeBased().onMonthDay(1).atHour(6).create();
  ScriptApp.newTrigger('nhanXetTuanTruoc').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(6).create();
  trangDL_(); trangCL_(); onOpen();
  SpreadsheetApp.getActiveSpreadsheet().toast('Đã cài: thứ Hai hằng tuần tự tạo nhận xét tuần trước; ngày 1 hằng tháng tự tạo nhận xét tháng trước.', 'Cô Thùy Tin', 6);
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
