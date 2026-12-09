// Một bộ dùng cho nhiều trò: đổi nội dung bộ của trò này sang dạng của trò khác.
// Mọi bộ được đưa về danh sách mục chung {hoi, dap, sai?, hinh?}, rồi dựng lại cho trò đích.
import { chuHoa, tron } from './chung.js';
import { xepOChuTuDong } from './nguon-nganhang.js';

const sach = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const laEmoji = s => !/[\p{L}\d]/u.test(String(s).replace(/[\u{1F1E6}-\u{1F1FF}]/gu, ''));

/** nd của trò nguồn → [{hoi, dap, sai, hinh}] */
export function veMuc(tro, nd) {
  if (!nd) return [];
  const r = [];
  if (tro === 'nghieng') (nd.cau || []).forEach(c => { if (!/^(Đúng|Sai)$/.test(c.dung)) r.push({ hoi: sach(c.hoi), dap: sach(c.dung), sai: sach(c.sai) }); });
  if (tro === 'ochu') (nd.hang || []).forEach(h => r.push({ hoi: sach(h.hoi), dap: sach(h.dap) }));
  if (tro === 'matthu') (nd.tu || []).forEach(t => r.push({ hoi: sach(t.goiy), dap: sach(t.tu) }));
  if (tro === 'timtu') (nd.tu || []).forEach(t => r.push({ hoi: '', dap: sach(t) }));
  if (tro === 'latthe') (nd.cap || []).forEach(c => { const a = sach(c.a), b = sach(c.b); r.push(laEmoji(a) ? { hoi: b, dap: b, hinh: [a] } : { hoi: a, dap: b }); });
  if (tro === 'duoihinh') (nd.cau || []).forEach(c => r.push({ hoi: sach(c.goiy), dap: sach(c.dap), hinh: c.hinh }));
  return r.filter(m => m.dap);
}
const vuaO = (d, max) => { const n = chuHoa(d).length; return n >= 2 && n <= max && !/[^\p{Script=Latin}\s-]/u.test(d); };
const khongTrung = ds => { const t = new Set(); return ds.filter(m => { const k = chuHoa(m.dap); if (t.has(k)) return false; t.add(k); return true; }); };

/** Dựng nội dung cho trò đích. Trả {nd, so} hoặc {loi} */
export const DUNG = {
  nghieng: ds => {
    const co = ds.filter(m => m.hoi && m.hoi !== m.dap);
    const cau = co.map(m => {
      let sai = m.sai;
      if (!sai) { const khac = co.filter(x => chuHoa(x.dap) !== chuHoa(m.dap)); sai = khac.length ? khac[Math.floor(Math.random() * khac.length)].dap : ''; }
      return sai ? { hoi: m.hoi, dung: m.dap, sai } : null;
    }).filter(Boolean);
    return cau.length >= 3 ? { nd: { cau }, so: cau.length + ' câu' } : { loi: 'Cần ít nhất 3 câu có câu hỏi và đáp án.' };
  },
  timtu: ds => {
    const tu = khongTrung(ds.filter(m => vuaO(m.dap, 12))).map(m => m.dap);
    return tu.length >= 5 ? { nd: { tu }, so: tu.length + ' từ khoá' } : { loi: 'Cần ít nhất 5 đáp án ngắn (2–12 chữ cái, không có số).' };
  },
  matthu: ds => {
    const tu = khongTrung(ds.filter(m => vuaO(m.dap, 14))).map(m => ({ tu: m.dap, goiy: m.hoi !== m.dap ? m.hoi : '' }));
    return tu.length >= 2 ? { nd: { tu }, so: tu.length + ' từ bí mật' } : { loi: 'Cần ít nhất 2 đáp án ngắn (tối đa 14 chữ cái).' };
  },
  ochu: ds => {
    const x = xepOChuTuDong(khongTrung(ds.filter(m => m.hoi && m.hoi !== m.dap && vuaO(m.dap, 14))).map(m => ({ hoi: m.hoi, dap: m.dap })));
    return x ? { nd: x, so: 'Từ khoá ' + chuHoa(x.khoa) + ' • ' + x.hang.length + ' hàng' } : { loi: 'Chưa xếp được ô chữ: cần nhiều câu hỏi có đáp án ngắn hơn.' };
  },
  latthe: ds => {
    const cap = ds.map(m => m.hinh && m.hinh.length === 1 && laEmoji(m.hinh[0]) ? { a: m.hinh[0], b: m.dap } : m.hoi && m.hoi !== m.dap && m.hoi.length <= 60 && m.dap.length <= 40 ? { a: m.hoi, b: m.dap } : null).filter(Boolean);
    return cap.length >= 4 ? { nd: { cap: cap.slice(0, 16) }, so: Math.min(16, cap.length) + ' cặp' } : { loi: 'Cần ít nhất 4 cặp ngắn (câu hỏi tối đa 60 kí tự, đáp án tối đa 40).' };
  },
  duoihinh: ds => {
    const cau = ds.filter(m => m.hinh && m.hinh.length).map(m => ({ hinh: m.hinh.slice(0, 3), dap: m.dap, goiy: m.hoi !== m.dap ? m.hoi : '' }));
    return cau.length >= 2 ? { nd: { cau }, so: cau.length + ' câu' } : { loi: 'Bộ này không có hình nên chưa dùng được cho Đuổi hình.' };
  }
};
/** Các trò đích làm được từ một bộ: [{tro, r}] (r có nd hoặc loi) */
export function doiDuoc(troNguon, nd) {
  const ds = veMuc(troNguon, nd);
  if (!ds.length) return [];
  return Object.keys(DUNG).filter(t => t !== troNguon).map(t => ({ tro: t, r: DUNG[t](tron(ds)) }));
}
