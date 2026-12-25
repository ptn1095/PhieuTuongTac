// Đếm phiếu khảo sát: đổi về 3 mức và không tính lần "Chơi lại" là thêm một em chưa trả lời
// Máy chủ lưu 1 thất vọng • 3 vui • 4 tuyệt vời; phiếu trước đây có thêm 2 (bình thường), khi xem thì tính là Vui.
// Công tắc phiếu khảo sát cuối giờ của học sinh. Cô đang tạm tắt (25/12/2026): kết thúc là hiện điểm ngay. Bật lại: đổi thành true.
export const BAT_KHAO_SAT = false;
export const muc = k => k === 2 ? 3 : k >= 1 && k <= 4 ? k : null;
export const CHUA = 'Chưa trả lời';
// câu viết đủ ý: từ 3 từ khác nhau trở lên, không gõ bừa kiểu "a", "aaa aaa", "...."
export const duY = s => { const tu = String(s).normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; return new Set(tu).size >= 3 && new Set(tu.join('')).size >= 4; };

// ds: [{ name, lop, session_id? }] ; daTL(e): em này đã gửi phiếu chưa.
// Chơi lại thì tên có thêm số ("An 2", "An 3"…) và máy không hỏi lại phiếu: bỏ các lần chưa trả lời, vẫn giữ đủ mọi phiếu đã gửi.
export function boChoiLai(ds, daTL) {
  const khoa = (e, ten) => [e.session_id || '', e.lop || '', ten.toLowerCase()].join('|');
  const theoTen = new Map(ds.map(e => [khoa(e, e.name), e])), nhom = new Map();
  const goc = e => { const m = e.name.match(/^(.*\S) (\d{1,2})$/), g = m && +m[2] >= 2 && theoTen.get(khoa(e, m[1])); return g ? goc(g) : e; };
  ds.forEach(e => { const g = goc(e); nhom.has(g) ? nhom.get(g).push(e) : nhom.set(g, [e]); });
  const giu = new Set();
  nhom.forEach((a, g) => { const r = a.filter(daTL); (r.length ? r : [g]).forEach(e => giu.add(e)); });
  return ds.filter(e => giu.has(e));
}
