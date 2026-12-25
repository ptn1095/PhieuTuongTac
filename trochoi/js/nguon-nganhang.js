// Lấy câu từ Ngân hàng câu hỏi (../nganhang/kho/*.json) để làm bộ cho Góc trò chơi.
// Đề cương ôn tập học kì (VD "Ôn tập cuối học kì I") nằm sẵn trong ngân hàng như một bài riêng.
import { $, $$, esc, hop, bao, chuHoa, tron } from './chung.js';

const sach = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const boCham = s => sach(s).replace(/[.。]$/, '');
const ngan = (s, n = 60) => sach(s).length <= n;
const soChu = s => chuHoa(s).length;

/** Câu ngắn có đáp án một từ / cụm từ: [{hoi, dap}] – dùng cho mật thư, ô chữ, tìm từ */
function dapNgan(ds, max = 14) {
  const r = [];
  ds.forEach(c => {
    if (c.loai === 'dien' && c.da && c.da.length === 1) { const d = sach(c.da[0][0]); if (soChu(d) >= 2 && soChu(d) <= max) r.push({ hoi: sach(c.q), dap: d }); }
    else if (c.loai === 'tn' && c.o && c.o[c.a] != null) { const d = boCham(c.o[c.a]); if (soChu(d) >= 3 && soChu(d) <= max && d.split(' ').length <= 3 && !/^\d+$/.test(chuHoa(d))) r.push({ hoi: sach(c.q), dap: d }); }
  });
  // chỉ giữ đáp án là chữ (không số, ngoặc, dấu câu), không phải Đúng/Sai/Có/Không – hợp cho ô chữ, tìm từ
  const thay = new Set();
  return r.filter(x => { const k = chuHoa(x.dap); if (/[^\p{Script=Latin}\s-]/u.test(x.dap) || /^(DUNG|SAI|CO|KHONG)$/.test(k)) return false; if (thay.has(k)) return false; thay.add(k); return true; });
}
/** Ô chữ tự xếp: chọn một từ khoá, mỗi chữ cái tìm một câu có đáp án chứa chữ đó */
export function xepOChuTuDong(ung) {
  const tron_ = tron(ung);
  // từ khoá: chỉ gồm chữ cái, ưu tiên từ dài (6–9 chữ cái) cho ô chữ đẹp
  const khoaUng = tron_.filter(x => { const k = chuHoa(x.dap); return x.dap.split(/\s+/).length <= 2 && k.length >= 4 && k.length <= 9 && /^[A-Z]+$/.test(k); })
    .sort((a, b) => (soChu(b.dap) >= 6) - (soChu(a.dap) >= 6));
  for (const k of khoaUng) {
    const K = chuHoa(k.dap), dung = new Set([k]), hang = [];
    for (const ch of K) {
      const c = tron_.find(x => !dung.has(x) && chuHoa(x.dap).includes(ch));
      if (!c) break;
      dung.add(c); hang.push({ hoi: c.hoi, dap: c.dap });
    }
    if (hang.length === K.length) return { khoa: k.dap, hang };
  }
  return null;
}
/** Đổi danh sách câu ngân hàng → nội dung bộ của từng trò. Trả {nd, so} hoặc null nếu không đủ. */
export const CHUYEN = {
  nghieng: ds => {
    const cau = [];
    ds.forEach(c => {
      if (c.loai === 'tn' && c.o && c.o[c.a] != null) {
        const sai = c.o.filter((x, i) => i !== c.a && !/^(cả|tất cả|không có|a và|b và)/i.test(sach(x)));
        if (sai.length) cau.push({ hoi: sach(c.q), dung: sach(c.o[c.a]), sai: sach(sai[Math.floor(Math.random() * sai.length)]) });
      } else if (c.loai === 'ds' && c.y) {
        (c.y.length === 1 && !c.y[0].t ? [{ t: c.q, d: c.y[0].d }] : c.y).forEach(y => cau.push({ hoi: sach(y.t), dung: y.d ? 'Đúng' : 'Sai', sai: y.d ? 'Sai' : 'Đúng' }));
      }
    });
    return cau.length >= 3 ? { nd: { cau }, so: cau.length + ' câu' } : null;
  },
  latthe: ds => {
    const cap = [];
    ds.forEach(c => { if (c.loai === 'ghep' && c.cap) c.cap.forEach(([a, b]) => { if (ngan(a, 40) && ngan(b, 40)) cap.push({ a: sach(a), b: sach(b) }); }); });
    return cap.length >= 4 ? { nd: { cap }, so: cap.length + ' cặp' } : null;
  },
  matthu: ds => {
    const tu = dapNgan(ds, 12).map(x => ({ tu: x.dap, goiy: x.hoi }));
    return tu.length >= 2 ? { nd: { tu }, so: tu.length + ' từ bí mật' } : null;
  },
  timtu: ds => {
    const tu = dapNgan(ds, 12).map(x => x.dap);
    return tu.length >= 5 ? { nd: { tu: tu.slice(0, 40) }, so: Math.min(40, tu.length) + ' từ khoá' } : null;
  },
  ochu: ds => {
    const x = xepOChuTuDong(dapNgan(ds, 14));
    return x ? { nd: x, so: 'Từ khoá ' + chuHoa(x.khoa) + ' • ' + x.hang.length + ' hàng' } : null;
  }
};
export const coTheLay = tro => !!CHUYEN[tro.id];

let DS_KHO = null;
const KHO_FILE = {};
async function taiDS() { if (!DS_KHO) DS_KHO = await window.DanhMuc.gopKho((await fetch('../nganhang/kho/danhsach.json').then(r => r.json())).kho); return DS_KHO; }
const maKho = k => k.file || k.ma;   // k.cau: câu cô tự thêm trong Ngân hàng (kho mới của môn, khối cô thêm thì chỉ có phần này)
async function taiFile(f) {
  if (!KHO_FILE[f]) { const k = DS_KHO.find(x => maKho(x) === f) || DS_KHO[0]; KHO_FILE[f] = (k.file ? await fetch('../nganhang/kho/' + k.file).then(r => r.json()).then(a => a.filter(c => !c.hinh && !c.oh)) : []).concat((k.cau || []).map(c => ({ ...c, bai: c.bai || 'Chưa ghi bài' }))); }
  return KHO_FILE[f];
}

/** Hộp chọn câu từ ngân hàng. xong({ten, nd}) */
export async function layTuNganHang(tro, xong) {
  const h = hop(`<h2>📚 Lấy câu từ Ngân hàng câu hỏi</h2>
    <div class="ghi">Chọn môn, khối rồi tích các bài (có cả <b>đề cương ôn tập học kì</b>). Máy tự đổi câu hỏi cho hợp với trò <b>${esc(tro.ten)}</b>.</div>
    <div class="hang" style="margin:10px 0"><select class="o-nhap" id="nhKho" style="max-width:260px"><option>Đang tải…</option></select>
      <button class="nut nho" id="nhHet">Chọn hết</button><button class="nut nho mo" id="nhBo">Bỏ chọn</button></div>
    <div class="nh-bai" id="nhBai"></div>
    <div class="ghi" id="nhTT" style="margin:8px 0;font-weight:800"></div>
    <label class="nhan">Tên bộ<input class="o-nhap" id="nhTen"></label>
    <div class="hang" style="margin-top:10px"><button class="nut chinh" id="nhTao" disabled>✔ Tạo bộ</button><button class="nut mo" id="nhHuy">Huỷ</button></div>`, { rong: 720 });
  $('#nhHuy', h.el).onclick = h.tat;
  let ds = [];
  try { ds = await taiDS(); } catch (e) { $('#nhBai', h.el).innerHTML = '<p class="loi">Chưa tải được ngân hàng câu hỏi. Cô kiểm tra mạng rồi thử lại.</p>'; return; }
  const goc = JSON.parse(localStorage.getItem('gtc_nh_kho') || '""') || 'tin-9.json';
  $('#nhKho', h.el).innerHTML = ds.map(k => `<option value="${esc(maKho(k))}"${maKho(k) === goc ? ' selected' : ''}>${esc(k.mon)} ${esc(k.khoi === 'cd' ? 'chuyên đề' : /^\d+$/.test(k.khoi) ? 'lớp ' + k.khoi : '– ' + k.khoi)} (${k.so} câu)</option>`).join('');
  let cau = [];
  const capNhat = () => {
    const bai = new Set($$('#nhBai input:checked', h.el).map(i => i.value));
    const chon = cau.filter(c => bai.has(c.bai)), r = bai.size ? CHUYEN[tro.id](chon) : null;
    $('#nhTT', h.el).innerHTML = !bai.size ? 'Cô tích chọn ít nhất một bài.' : r ? '✓ Được ' + esc(r.so) + ' cho trò này.' : '<span class="loi">Các bài đã chọn chưa đủ câu phù hợp cho trò này, cô chọn thêm bài nhé.</span>';
    $('#nhTao', h.el).disabled = !r;
    if (!$('#nhTen', h.el).dataset.sua) $('#nhTen', h.el).value = bai.size === 1 ? [...bai][0] : bai.size ? $('#nhKho option:checked', h.el).textContent.replace(/\s*\(.*\)$/, '') + ' – ' + bai.size + ' bài' : '';
    return r;
  };
  const moKho = async () => {
    const f = $('#nhKho', h.el).value; localStorage.setItem('gtc_nh_kho', JSON.stringify(f));
    $('#nhBai', h.el).innerHTML = '<div class="ghi">Đang tải…</div>';
    cau = await taiFile(f);
    const dem = new Map(); cau.forEach(c => dem.set(c.bai, (dem.get(c.bai) || 0) + 1));
    const uu = b => /học kì|đề cương/i.test(b) ? 2 : /ôn tập/i.test(b) ? 1 : 0;   // đề cương học kì lên đầu
    const bai = [...dem.keys()].sort((a, b) => uu(b) - uu(a) || a.localeCompare(b, 'vi', { numeric: true }));
    $('#nhBai', h.el).innerHTML = bai.map(b => { const r = CHUYEN[tro.id](cau.filter(c => c.bai === b)); return `<label class="nh-1${r ? '' : ' it'}"><input type="checkbox" value="${esc(b)}">
      <span>${uu(b) === 2 ? '📘 Đề cương: ' : uu(b) ? '⭐ ' : ''}${esc(b)}</span><small>${r ? esc(r.so) : dem.get(b) + ' câu, ít câu hợp'}</small></label>`; }).join('');
    $$('#nhBai input', h.el).forEach(i => i.onchange = capNhat);
    capNhat();
  };
  $('#nhKho', h.el).onchange = moKho;
  $('#nhHet', h.el).onclick = () => { $$('#nhBai input', h.el).forEach(i => i.checked = true); capNhat(); };
  $('#nhBo', h.el).onclick = () => { $$('#nhBai input', h.el).forEach(i => i.checked = false); capNhat(); };
  $('#nhTen', h.el).oninput = () => { $('#nhTen', h.el).dataset.sua = 1; };
  $('#nhTao', h.el).onclick = async () => {
    const r = capNhat(); if (!r) return;
    const ten = $('#nhTen', h.el).value.trim() || 'Bộ từ ngân hàng câu hỏi';
    $('#nhTao', h.el).disabled = true;
    try { await xong({ ten, nd: r.nd }); h.tat(); } catch (e) { bao('Chưa tạo được bộ: ' + e.message, 'loi'); $('#nhTao', h.el).disabled = false; }
  };
  moKho();
}
