// Đảo vị trí A/B/C/D. Câu có lựa chọn kiểu "Cả A và B", "Tất cả các ý trên" thì giữ nguyên thứ tự.
export const CHUCAI = /(^|[^\p{L}\d$])[ABCD]\s*(và|,|hoặc|&)\s*[ABCD]([^\p{L}\d]|$)|(cả|đáp án|phương án|ý|câu)\s+[ABCD]([^\p{L}\d]|$)/u,
  LIENQUAN = /tất cả (đều|các (đáp án|ý|phương án|câu))|cả (hai|ba|bốn) (đáp án|ý|phương án|câu|đều)|đều (đúng|sai)|(đáp án|ý|phương án|câu) (ở )?trên|không có (đáp án|ý|phương án|câu) nào/iu;
export const fixedOrder = o => !Array.isArray(o) || o.some(t => CHUCAI.test(String(t)) || LIENQUAN.test(String(t)));

// thứ tự hiển thị cố định theo "hạt giống" (mã học sinh + mã câu): mỗi em một thứ tự, tải lại trang vẫn giữ nguyên.
// trả về mảng P: ô thứ i trên màn hình là lựa chọn gốc P[i]
export function permFor(seed, o) {
  const n = (o || []).length, P = Array.from({ length: n }, (_, i) => i);
  if (n < 2 || fixedOrder(o)) return P;
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; }
  return P;
}
