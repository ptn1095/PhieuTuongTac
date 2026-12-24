// Ngân hàng câu hỏi – tạo đề, xuất Word / Excel, đưa câu sang ClassLive, Góc trò chơi, phiếu bài tập
import { $, esc, hop, bao, tron, chuHoa } from '../../trochoi/js/chung.js';
import { MUC, MUC_TH, LOAI, LET, bo, boDau, sach, napXLSX } from './doc.js';
import { ANH, anhWord, anhCuaCau, catTamChoClassLive } from './anh.js';
import { taoDocx } from './docx.js';

const ABC = 'abcdefgh';
const homNay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const tenTep = s => boDau(s).replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'ngan-hang';
const giuThuTu = o => o.some(x => /^(cả|tất cả|không có|a và|b và|cả hai|các ý trên|tất cả các)/i.test(sach(x)) || /\b(A|B|C)\s*(và|,)\s*(B|C|D)\b/.test(x));
function taiVe(ten, noiDung, kieu) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(noiDung instanceof Blob ? noiDung : new Blob([noiDung], { type: kieu }));
  a.download = ten; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
const tieuHoc = khoi => +khoi && +khoi <= 5;
const tenMon = (mon, khoi) => mon + (khoi && khoi !== 'cd' ? ' ' + khoi : '');

/* ===================== Tệp Word (HTML mà Word mở được) ===================== */
const CSS_WORD = `@page WordSection1{size:21cm 29.7cm;margin:1.8cm 1.8cm 1.8cm 2.2cm}div.WordSection1{page:WordSection1}
body{font-family:'Times New Roman',serif;font-size:13pt;line-height:1.35}p{margin:0 0 4pt}
table{border-collapse:collapse}td{vertical-align:top;padding:1pt 4pt}.vien td,.vien th{border:1px solid #000;padding:3pt 6pt}
.phan{font-weight:bold;margin:10pt 0 4pt}.cau{margin:6pt 0 2pt}.giua{text-align:center}.dung{font-weight:bold;text-decoration:underline}`;
function boWord(than) {
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><meta name=ProgId content=Word.Document><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>${CSS_WORD}</style></head><body><div class="WordSection1">${than}</div></body></html>`;
}
const NGAT_TRANG = '<br clear=all style="mso-special-character:line-break;page-break-before:always">';
// Tải về tệp Word thật (.docx) – có cả ảnh, mở được bằng Word, WPS, Google Tài liệu
function taiWord(ten, than) { taiVe(tenTep(ten) + '.docx', taoDocx(than)); }
// chữ câu hỏi kèm ảnh (nếu có) cho Word / bản in
const qW = c => esc(c.q) + (c.hinh && ANH[c.hinh] ? '<br>' + anhWord(c.hinh) : '');

// lựa chọn trắc nghiệm: 4 cột nếu ngắn, 2 cột nếu vừa, 1 cột nếu dài
function lcHTML(o, dung, oh = []) {
  const coAnh = oh.some(Boolean);
  const dai = Math.max(...o.map(x => x.length)), cot = coAnh ? (o.length === 4 || o.length === 2 ? 2 : 1) : dai <= 16 && o.length === 4 ? 4 : dai <= 38 ? 2 : 1;
  const o2 = o.map((x, i) => `<td style="width:${100 / cot}%"><span class="${i === dung ? 'dung' : ''}"><b>${LET[i]}.</b> ${esc(x)}</span>${oh[i] ? '<br>' + anhWord(oh[i], 220, 140) : ''}</td>`);
  let h = '<table style="width:100%;margin-left:14pt">';
  for (let i = 0; i < o2.length; i += cot) h += '<tr>' + o2.slice(i, i + cot).join('') + '</tr>';
  return h + '</table>';
}

/* ===================== Tạo đề ===================== */
const PHAN = [
  ['tn', 'TRẮC NGHIỆM NHIỀU LỰA CHỌN', (th) => th ? 'Khoanh tròn vào chữ cái trước câu trả lời đúng.' : 'Mỗi câu hỏi chỉ chọn một phương án đúng.'],
  ['ds', 'TRẮC NGHIỆM ĐÚNG – SAI', () => 'Ghi Đ (đúng) hoặc S (sai) vào ô trống.'],
  ['dien', 'ĐIỀN TỪ / TRẢ LỜI NGẮN', () => 'Điền từ thích hợp vào chỗ chấm hoặc viết câu trả lời ngắn.'],
  ['ghep', 'GHÉP CẶP', () => 'Nối mỗi ý ở cột A với một ý phù hợp ở cột B.']
];
const LAMA = ['I', 'II', 'III', 'IV'];

export function taoDe(nguon, D, sao) {
  const cau = [], thieu = [];
  for (const l of Object.keys(LOAI)) for (const m of Object.keys(MUC)) {
    const n = D.sl[l][m]; if (!n) continue;
    let ung = tron(nguon.filter(c => c.loai === l && c.muc === m));
    if (D.uuTienSao) ung = ung.filter(c => sao.has(c.id)).concat(ung.filter(c => !sao.has(c.id)));
    // tránh 2 câu giống hệt nhau
    const lay = [], da = new Set();
    for (const c of ung) { const k = bo(c.q); if (da.has(k)) continue; da.add(k); lay.push(c); if (lay.length >= n) break; }
    if (lay.length < n) thieu.push(`${LOAI[l]} – ${MUC[m]}: cần ${n}, chỉ có ${lay.length} câu`);
    cau.push(...lay);
  }
  if (!cau.length) return { loi: 'Chưa bốc được câu nào. Cô kiểm tra lại số câu và các bài đã chọn nhé.' };
  const khoi = cau[0].khoi, th = tieuHoc(khoi);
  // mỗi mã đề: thứ tự câu trong từng phần + thứ tự lựa chọn
  const ma = Array.from({ length: D.soMa }, (_, k) => {
    const ds = [];
    for (const [l] of PHAN) {
      let p = cau.filter(c => c.loai === l);
      if (D.daoCau && (k > 0 || D.soMa === 1)) p = tron(p);
      p.forEach(c => {
        const x = { c };
        if (l === 'tn') x.hv = D.daoLC && k > 0 && !giuThuTu(c.o) ? tron(c.o.map((_, i) => i)) : c.o.map((_, i) => i);
        if (l === 'ghep') { x.phai = tron(c.cap.map((_, i) => i)); if (c.cap.length > 1 && x.phai.every((v, i) => v === i)) x.phai.push(x.phai.shift()); }
        ds.push(x);
      });
    }
    return { ma: D.maDau + k, ds };
  });
  const diemPhan = l => cau.filter(c => c.loai === l).length * D.diem[l];
  const dapAn = x => {
    const c = x.c;
    if (c.loai === 'tn') return LET[x.hv.indexOf(c.a)];
    if (c.loai === 'ds') return c.y.length === 1 && !c.y[0].t ? (c.y[0].d ? 'Đ' : 'S') : c.y.map((y, i) => `${ABC[i]}) ${y.d ? 'Đ' : 'S'}`).join('; ');
    if (c.loai === 'dien') return c.da.map((d, i) => (c.da.length > 1 ? `(${i + 1}) ` : '') + d.join(' / ')).join('; ');
    return c.cap.map((_, i) => `${i + 1} – ${ABC[x.phai.indexOf(i)]}`).join('; ');
  };
  const html = (k, nhan = {}) => {
    const M = ma[k], mon = nhan.mon || cau[0].mon;
    let h = `<table style="width:100%"><tr><td style="width:42%" class="giua"><b>${esc(D.truong)}</b><br>${esc(tenMon(mon, khoi).toUpperCase())}</td>
      <td class="giua"><b>${esc(D.ten)}</b><br>${esc(D.namHoc)}<br><i>Thời gian làm bài: ${D.phut} phút</i></td></tr></table>
      <p style="margin-top:6pt">Họ và tên: ………………………………………… Lớp: ………… <span style="float:right;border:1px solid #000;padding:1pt 6pt"><b>Mã đề ${M.ma}</b></span></p>`;
    let so = 0, phan = 0;
    for (const [l, ten, hd] of PHAN) {
      const p = M.ds.filter(x => x.c.loai === l); if (!p.length) continue;
      h += `<p class="phan">PHẦN ${LAMA[phan++]}. ${ten} (${+diemPhan(l).toFixed(2)} điểm)</p><p><i>${hd(th)}</i></p>`;
      for (const x of p) {
        const c = x.c; so++;
        if (l === 'tn') h += `<p class="cau"><b>Câu ${so}.</b> ${qW(c)}</p>${lcHTML(x.hv.map(i => c.o[i]), -1, x.hv.map(i => (c.oh || [])[i]))}`;
        else if (l === 'ds') {
          if (c.y.length === 1 && !c.y[0].t) h += `<p class="cau"><b>Câu ${so}.</b> ${qW(c)} <span style="border:1px solid #000">&nbsp;&nbsp;&nbsp;&nbsp;</span></p>`;
          else h += `<p class="cau"><b>Câu ${so}.</b> ${qW(c)}</p><table class="vien" style="width:96%;margin-left:14pt"><tr><th>Ý</th><th>Nội dung</th><th style="width:44pt">Đ / S</th></tr>${c.y.map((y, i) => `<tr><td class="giua">${ABC[i]})</td><td>${esc(y.t)}</td><td></td></tr>`).join('')}</table>`;
        } else if (l === 'dien') h += `<p class="cau"><b>Câu ${so}.</b> ${qW(c)}</p>${/_{3,}|…{2,}|\.{4,}/.test(c.q) ? '' : '<p style="margin-left:14pt">Trả lời: ……………………………………………………………</p>'}`;
        else h += `<p class="cau"><b>Câu ${so}.</b> ${qW(c)}</p><table class="vien" style="width:96%;margin-left:14pt"><tr><th style="width:50%">Cột A</th><th>Cột B</th></tr>${c.cap.map((_, i) => `<tr><td>${i + 1}. ${esc(c.cap[i][0])}</td><td>${ABC[i]}. ${esc(c.cap[x.phai[i]][1])}</td></tr>`).join('')}</table><p style="margin-left:14pt">Trả lời: ${c.cap.map((_, i) => `${i + 1} – ……`).join(';  ')}</p>`;
      }
    }
    return h + '<p class="giua" style="margin-top:12pt"><b>------ HẾT ------</b></p>';
  };
  const bangDA = (k) => {
    const M = ma[k]; let so = 0;
    return `<p class="phan">Mã đề ${M.ma}</p><table class="vien" style="width:100%"><tr><th style="width:50pt">Câu</th><th style="width:90pt">Dạng</th><th>Đáp án</th><th style="width:50pt">Điểm</th></tr>
      ${M.ds.map(x => `<tr><td class="giua">${++so}</td><td>${LOAI[x.c.loai]}</td><td>${esc(dapAn(x))}</td><td class="giua">${D.diem[x.c.loai]}</td></tr>`).join('')}</table>`;
  };
  const maTran = () => `<p class="phan">Bảng số câu theo mức độ</p><table class="vien"><tr><th>Dạng câu</th>${Object.keys(MUC).map(m => `<th>${(th ? MUC_TH[m] + ' – ' : '') + MUC[m]}</th>`).join('')}<th>Tổng</th><th>Điểm</th></tr>
    ${Object.keys(LOAI).filter(l => cau.some(c => c.loai === l)).map(l => `<tr><td>${LOAI[l]}</td>${Object.keys(MUC).map(m => `<td class="giua">${cau.filter(c => c.loai === l && c.muc === m).length}</td>`).join('')}<td class="giua">${cau.filter(c => c.loai === l).length}</td><td class="giua">${+diemPhan(l).toFixed(2)}</td></tr>`).join('')}
    <tr><td><b>Tổng</b></td>${Object.keys(MUC).map(m => `<td class="giua"><b>${cau.filter(c => c.muc === m).length}</b></td>`).join('')}<td class="giua"><b>${cau.length}</b></td><td class="giua"><b>${+Object.keys(LOAI).reduce((s, l) => s + diemPhan(l), 0).toFixed(2)}</b></td></tr></table>
    <p class="phan">Các bài trong đề</p><p>${[...new Set(cau.map(c => c.bai))].map(esc).join('<br>')}</p>`;
  const tenDe = nhan => `${D.ten} ${tenMon(nhan.mon || cau[0].mon, khoi)}`;
  return {
    cau, ma, thieu, html: k => html(k),
    taiWord: nhan => taiWord(tenDe(nhan) + ' - cac ma de', ma.map((_, k) => html(k, nhan)).join(NGAT_TRANG)),
    taiDapAn: nhan => taiWord(tenDe(nhan) + ' - dap an', `<p class="giua"><b>ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM</b><br>${esc(D.ten)} – ${esc(tenMon(nhan.mon || cau[0].mon, khoi))} – ${esc(D.namHoc)}</p>${maTran()}${ma.map((_, k) => bangDA(k)).join('')}`),
    inDe: nhan => {
      const w = window.open('', '_blank');
      if (!w) return bao('Trình duyệt chặn cửa sổ mới. Cô cho phép mở cửa sổ rồi bấm lại nhé.', 'loi');
      w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(tenDe(nhan))}</title><style>${CSS_WORD}@media print{.ngat{page-break-before:always}}body{max-width:19cm;margin:1cm auto}</style></head><body>
        ${ma.map((_, k) => html(k, nhan)).join('<div class="ngat"></div>')}<div class="ngat"></div><p class="giua"><b>ĐÁP ÁN</b></p>${maTran()}${ma.map((_, k) => bangDA(k)).join('')}
        <script>setTimeout(()=>print(),400)<\/script></body></html>`);
      w.document.close();
    }
  };
}

/* ===================== Tải danh sách câu (Word / Excel) ===================== */
export function xuatWord(ds, { ten = 'Bộ câu hỏi' } = {}) {
  if (!ds.length) return;
  const nhom = new Map();
  ds.forEach(c => { const k = `${tenMon(c.mon, c.khoi)} – ${c.bai || 'Chưa ghi bài'}`; nhom.set(k, (nhom.get(k) || []).concat(c)); });
  let so = 0, h = `<p class="giua"><b>${esc(ten.toUpperCase())}</b><br><i>${ds.length} câu – đáp án đúng in đậm, gạch chân</i></p>`;
  for (const [k, cs] of nhom) {
    h += `<p class="phan">${esc(k)}</p>`;
    for (const c of cs) {
      so++;
      const muc = `<i>[${(tieuHoc(c.khoi) ? MUC_TH[c.muc] + ' – ' : '') + MUC[c.muc]} • ${LOAI[c.loai]}]</i>`;
      h += `<p class="cau"><b>Câu ${so}.</b> ${esc(c.q)} ${muc}${c.hinh && ANH[c.hinh] ? '<br>' + anhWord(c.hinh) : ''}</p>`;
      if (c.loai === 'tn') h += lcHTML(c.o, c.a, c.oh || []);
      else if (c.loai === 'ds') h += c.y.length === 1 && !c.y[0].t ? `<p style="margin-left:14pt">Đáp án: <b>${c.y[0].d ? 'Đúng' : 'Sai'}</b></p>` : c.y.map((y, i) => `<p style="margin-left:14pt">${ABC[i]}) ${esc(y.t)} – <b>${y.d ? 'Đ' : 'S'}</b></p>`).join('');
      else if (c.loai === 'dien') h += `<p style="margin-left:14pt">Đáp án: <b>${esc(c.da.map(d => d.join(' / ')).join('; '))}</b></p>`;
      else h += c.cap.map(([a, b]) => `<p style="margin-left:14pt">${esc(a)} → <b>${esc(b)}</b></p>`).join('');
      if (c.why) h += `<p style="margin-left:14pt"><i>Giải thích: ${esc(c.why)}</i></p>`;
    }
  }
  taiWord(ten + ' ' + homNay(), h);
}
// cùng dạng cột với tệp mẫu Excel → sửa xong tải lên lại được
export async function xuatExcel(ds) {
  const X = await napXLSX();
  const rows = [['Môn', 'Khối', 'Bài', 'Mức độ', 'Dạng', 'Câu hỏi', 'A', 'B', 'C', 'D', 'E', 'F', 'Đáp án', 'Giải thích', 'Ảnh']];
  ds.forEach(c => {
    let o = [], da = '';
    if (c.loai === 'tn') { o = c.o; da = LET[c.a]; }
    else if (c.loai === 'ds') { if (c.y.length === 1 && !c.y[0].t) da = c.y[0].d ? 'Đúng' : 'Sai'; else { o = c.y.map(y => y.t); da = c.y.map(y => y.d ? 'Đ' : 'S').join(', '); } }
    else if (c.loai === 'dien') da = c.da.map(d => d.join(' | ')).join('; ');
    else o = c.cap.map(([a, b]) => a + ' = ' + b);
    o = o.concat(Array(6).fill('')).slice(0, 6);
    rows.push([c.mon, c.khoi === 'cd' ? 'Chuyên đề' : c.khoi, c.bai, MUC[c.muc], LOAI[c.loai], c.q, ...o, da, c.why || '', anhCuaCau(c).length ? 'Có ảnh – xem trên trang hoặc tải Word' : '']);
  });
  const ws = X.utils.aoa_to_sheet(rows);
  ws['!cols'] = [10, 8, 34, 10, 12, 60, 24, 24, 24, 24, 16, 16, 14, 40, 22].map(w => ({ wch: w }));
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Cau hoi');
  X.writeFile(wb, 'ngan-hang-cau-hoi-' + homNay() + '.xlsx');
}

/* ===================== Sang ClassLive ===================== */
// Ghép ảnh câu hỏi + ảnh các lựa chọn (đánh số Hình 1, 2, …) thành một ảnh cho ClassLive (ClassLive mỗi câu một ảnh)
function taiHinh(src) { return new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = loi; i.src = src; }); }
async function ghepAnh(hinh, dsLc) {
  const R = 1000, PAD = 16, cot = dsLc.length > 1 ? 2 : 1, oR = cot === 2 ? (R - PAD * 3) / 2 : R - PAD * 2;
  const tren = hinh ? await taiHinh(hinh) : null;
  const lc = await Promise.all(dsLc.map(async x => ({ ...x, im: await taiHinh(x.src) })));
  const kTren = tren ? Math.min(1, R / tren.naturalWidth) : 0, hTren = tren ? tren.naturalHeight * kTren : 0;
  const o = lc.map(x => { const k = Math.min(1, oR / x.im.naturalWidth, 360 / x.im.naturalHeight); return { ...x, w: x.im.naturalWidth * k, h: x.im.naturalHeight * k }; });
  const NHAN = 34, hang = []; for (let i = 0; i < o.length; i += cot) hang.push(o.slice(i, i + cot));
  const hLc = hang.reduce((t, r) => t + NHAN + Math.max(...r.map(x => x.h)) + PAD, 0);
  const W = tren && !o.length ? Math.round(tren.naturalWidth * kTren) : R, H = Math.round(hTren + (o.length ? PAD + hLc : 0));
  const c = document.createElement('canvas'); c.width = W; c.height = Math.max(1, H);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, c.height);
  if (tren) g.drawImage(tren, (W - tren.naturalWidth * kTren) / 2, 0, tren.naturalWidth * kTren, hTren);
  let y = hTren + (tren ? PAD : 0);
  hang.forEach(r => {
    const mh = Math.max(...r.map(x => x.h));
    r.forEach((x, j) => {
      const x0 = PAD + j * (oR + PAD);
      g.fillStyle = '#7c3aed'; g.beginPath(); (g.roundRect ? g.roundRect(x0, y, 110, 28, 14) : g.rect(x0, y, 110, 28)); g.fill();
      g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif'; g.textBaseline = 'middle'; g.fillText(x.nhan, x0 + 14, y + 15);
      g.drawImage(x.im, x0, y + NHAN, x.w, x.h);
      g.strokeStyle = '#d6d3e0'; g.lineWidth = 2; g.strokeRect(x0 - 1, y + NHAN - 1, x.w + 2, x.h + 2);
    });
    y += NHAN + mh + PAD;
  });
  return c.toDataURL('image/png');
}
// Trắc nghiệm nhiều hơn 4 lựa chọn: ClassLive chỉ có A–D → bỏ bớt lựa chọn sai ở cuối
function bonLuaChon(o, a) {
  const giu = o.map((_, i) => i);
  while (giu.length > 4) { const k = [...giu].reverse().find(i => i !== a && i < o.length - 1) ?? [...giu].reverse().find(i => i !== a); giu.splice(giu.indexOf(k), 1); }
  return giu;
}
export async function sangClassLive(ds) {
  const items = [];
  let bo = 0, thieuAnh = 0, coAnh = 0;
  for (const c of ds) {
    let img = null, oChu = null, a = null;
    if (c.loai === 'tn' && c.o.length >= 2 && c.a != null) {
      const giu = bonLuaChon(c.o, c.a), oh = c.oh || [];
      const lc = giu.map((i, k) => ({ i, k, src: oh[i] && ANH[oh[i]], nhan: 'Hình ' + (k + 1) }));
      oChu = lc.map(x => x.src ? (sach(c.o[x.i]) ? `${c.o[x.i]} (${x.nhan})` : x.nhan) : (sach(c.o[x.i]) || x.nhan));
      a = giu.indexOf(c.a);
      const hinh = c.hinh && ANH[c.hinh], anhLc = lc.filter(x => x.src);
      if (anhCuaCau(c).some(id => !ANH[id])) thieuAnh++;
      if (hinh || anhLc.length) { coAnh++; img = 'nganhang-anh:' + await catTamChoClassLive(anhLc.length ? await ghepAnh(hinh, anhLc) : hinh); }
      items.push({ type: 'quiz', q: c.q, o: oChu, a, why: c.why || '', points: 10, time: img ? 45 : 30, ...(img ? { img } : {}) });
    } else if (c.loai === 'ds') {
      if (c.hinh && ANH[c.hinh]) { coAnh++; img = 'nganhang-anh:' + await catTamChoClassLive(ANH[c.hinh]); }
      const them = img ? { img } : {};
      if (c.y.length === 1 && !c.y[0].t) items.push({ type: 'quiz', q: c.q, o: ['Đúng', 'Sai'], a: c.y[0].d ? 0 : 1, why: c.why || '', points: 10, time: 20, ...them });
      else c.y.forEach(y => items.push({ type: 'quiz', q: `${c.q} – ${y.t}`, o: ['Đúng', 'Sai'], a: y.d ? 0 : 1, why: '', points: 10, time: 20, ...them }));
    } else bo++;
  }
  const ok = items.filter(i => i.a != null && i.a >= 0);
  if (!ok.length) return bao('ClassLive chỉ nhận câu trắc nghiệm và Đúng / Sai (có đáp án). Cô chọn thêm các câu dạng đó nhé.', 'loi');
  const goiY = ds[0].bai && ds.every(c => c.bai === ds[0].bai) ? ds[0].bai : `${tenMon(ds[0].mon, ds[0].khoi)} – Ôn tập`;
  const h = hop(`<h2>🎬 Đưa sang ClassLive</h2>
    <p class="ghi">${ok.length} câu hỏi sẽ thành một bài giảng mới trong ClassLive (trang tiêu đề + câu hỏi).${coAnh ? ` ${coAnh} câu có ảnh: ảnh được mang sang cùng câu hỏi; lựa chọn là ảnh được ghép vào ảnh câu hỏi, ghi “Hình 1, Hình 2…”.` : ''}${ds.some(c => c.loai === 'tn' && c.o.length > 4) ? ' ClassLive có 4 lựa chọn A–D nên câu có 5 lựa chọn sẽ bớt một lựa chọn sai.' : ''}${bo ? ` ${bo} câu điền từ / ghép cặp được bỏ qua vì ClassLive chưa có dạng này.` : ''}${thieuAnh ? ` ${thieuAnh} câu có ảnh chưa tải xong về máy này nên có thể thiếu ảnh.` : ''}</p>
    <label class="nhan">Tên bài<input class="o-nhap" id="tenBai" value="${esc(goiY)}"></label>
    <div class="hang" style="margin-top:12px"><button class="nut chinh" id="mo">Mở ClassLive và tạo bài</button><button class="nut mo" id="huy">Huỷ</button></div>`, { rong: 520 });
  $('#huy', h.el).onclick = h.tat;
  $('#mo', h.el).onclick = () => {
    const title = $('#tenBai', h.el).value.trim() || goiY;
    localStorage.setItem('nganhang_classlive', JSON.stringify({ title, items: [{ type: 'text', title, body: `${ok.length} câu hỏi – từ Ngân hàng câu hỏi` }, ...ok], luc: Date.now() }));
    h.tat(); window.open('../classlive/#/gv', '_blank');
  };
}

/* ===================== Sang Góc trò chơi ===================== */
export function sangTroChoi(ds, { GV, URL_GS }) {
  const nghieng = [], cap = [], tu = [], hinh = [];
  const ngan = s => sach(s).length <= 60;
  ds.forEach(c => {
    // câu có ảnh: chỉ "Đuổi hình bắt chữ" hiện được ảnh (câu điền từ có ảnh, 1 đáp án ngắn)
    if (anhCuaCau(c).length) { if (c.loai === 'dien' && c.hinh && ANH[c.hinh] && c.da.length === 1 && chuHoa(c.da[0][0]).length <= 20) hinh.push({ hinh: [ANH[c.hinh]], dap: c.da[0][0], goiy: c.q }); return; }
    if (c.loai === 'tn') {
      const sai = c.o.filter((x, i) => i !== c.a && !/^(cả|tất cả|không có)/i.test(sach(x)));
      if (c.o[c.a] && sai.length) nghieng.push({ hoi: c.q, dung: c.o[c.a], sai: sai[Math.floor(Math.random() * sai.length)] });
    } else if (c.loai === 'ds') {
      (c.y.length === 1 && !c.y[0].t ? [{ t: c.q, d: c.y[0].d }] : c.y.map(y => ({ t: y.t, d: y.d }))).forEach(y => nghieng.push({ hoi: y.t, dung: y.d ? 'Đúng' : 'Sai', sai: y.d ? 'Sai' : 'Đúng' }));
    } else if (c.loai === 'ghep') c.cap.forEach(([a, b]) => { if (ngan(a) && ngan(b)) cap.push({ a, b }); });
    else if (c.loai === 'dien' && c.da.length === 1) { const t = c.da[0][0], n = chuHoa(t).length; if (n >= 2 && n <= 14) tu.push({ tu: t, goiy: c.q }); }
  });
  const TRO = [
    ['nghieng', '🙆 Nghiêng đầu chọn đáp án', 'từ câu trắc nghiệm, Đúng / Sai', nghieng.length, 3, { cau: nghieng }],
    ['latthe', '🃏 Lật thẻ tìm cặp', 'từ câu ghép cặp', cap.length, 3, { cap }],
    ['matthu', '🔐 Giải mật thư', 'từ câu điền từ (đáp án ngắn)', tu.length, 2, { tu }],
    ['duoihinh', '🖼️ Đuổi hình bắt chữ', 'từ câu điền từ có ảnh', hinh.length, 2, { cau: hinh }]
  ];
  const coThe = TRO.filter(t => t[3] >= t[4]);
  if (!coThe.length) return bao('Các câu đã chọn chưa đủ để làm trò chơi (cần ít nhất 3 câu trắc nghiệm / Đúng–Sai, hoặc 3 cặp ghép, hoặc 2 câu điền từ ngắn, hoặc 2 câu điền từ có ảnh). Câu trắc nghiệm có ảnh chưa dùng được trong trò chơi.', 'loi');
  const h = hop(`<h2>🎮 Đưa sang Góc trò chơi</h2>
    <div class="cot">${coThe.map((t, i) => `<label class="hang" style="cursor:pointer;font-weight:800"><input type="radio" name="tro" value="${i}" ${i ? '' : 'checked'}> ${t[1]} <span class="ghi">– ${t[3]} câu ${t[2]}</span></label>`).join('')}
    <label class="nhan">Tên bộ câu hỏi<input class="o-nhap" id="tenBo" value="${esc(ds[0].bai && ds.every(c => c.bai === ds[0].bai) ? ds[0].bai : tenMon(ds[0].mon, ds[0].khoi) + ' – Ôn tập')}"></label>
    <div class="ghi">${GV ? 'Bộ được lưu lên Google Sheet: cô chơi trên máy cô hoặc giao link cho học sinh đều được.' : 'Cô chưa đăng nhập nên bộ chỉ lưu trên máy này (giao link cho học sinh thì cần đăng nhập).'}</div>
    <div class="hang"><button class="nut chinh" id="tao">Tạo bộ và mở trò chơi</button><button class="nut mo" id="huy">Huỷ</button></div><div class="loi" id="tt"></div></div>`, { rong: 560 });
  $('#huy', h.el).onclick = h.tat;
  $('#tao', h.el).onclick = async () => {
    const t = coThe[+h.el.querySelector('input[name=tro]:checked').value], ten = $('#tenBo', h.el).value.trim() || 'Bộ từ ngân hàng câu hỏi';
    $('#tao', h.el).disabled = true; $('#tt', h.el).textContent = 'Đang lưu…';
    let id = null;
    if (GV && GV.mk) {
      try { const d = await fetch(URL_GS, { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: GV.mk, id: '', tro: t[0], ten, nd: JSON.stringify(t[5]) }) }).then(r => r.json()); if (d.ok) id = d.id; } catch (e) {}
    }
    if (!id) {
      id = 'may-' + Date.now().toString(36);
      const r = JSON.parse(localStorage.getItem('gtc_bo_rieng') || '[]'); r.push({ id, tro: t[0], ten, nd: t[5] }); localStorage.setItem('gtc_bo_rieng', JSON.stringify(r));
    }
    const chon = JSON.parse(localStorage.getItem('gtc_chon') || '{}'); chon[t[0]] = { ...(chon[t[0]] || {}), bo: id }; localStorage.setItem('gtc_chon', JSON.stringify(chon));
    h.tat(); bao('Đã tạo bộ “' + ten + '”.'); window.open('../trochoi/#/tro/' + t[0], '_blank');
  };
}

/* ===================== Thành phiếu bài tập ===================== */
const GUI_B = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec';
const KHOI_GITHUB = ['khoi-3', 'khoi-4', 'khoi-5', 'khoi-9', 'doi-tuyen'];
export async function sangPhieu(ds) {
  const mon = ds[0].mon, khoi = ds[0].khoi;
  let LOP = {}; try { LOP = await fetch('../lop.json').then(r => r.json()); } catch (e) {}
  const kKhoi = khoi === 'cd' ? 'doi-tuyen' : 'khoi-' + khoi.replace(/ /g, '_'), lop = LOP[kKhoi] || [];
  const goiY = ds.every(c => c.bai === ds[0].bai) && ds[0].bai ? ds[0].bai.replace(/^(Bài \S+)\.\s*/, '$1: ') : 'Ôn tập';
  const h = hop(`<h2>📝 Thành phiếu bài tập tương tác</h2>
    <div class="cot"><label class="nhan">Tên phiếu<input class="o-nhap" id="ten" value="${esc(goiY)}"></label>
    <label class="nhan">Lớp làm phiếu<input class="o-nhap" id="lop" value="${esc(lop.join(', '))}"></label>
    <label class="nhan">Tên thư mục phiếu (không dấu)<input class="o-nhap" id="slug"></label>
    <div class="ghi">Phiếu tự chấm điểm, gửi điểm về Google Sheet như các phiếu khác. Câu trắc nghiệm → bấm ô A/B/C/D; Đúng/Sai → 2 nút; Điền từ → ô gõ; Ghép cặp → nối chấm.</div>
    <div class="buoc"><b>Cách nhanh nhất</b><div class="ghi">Bấm <b>⚡ Tạo phiếu ngay</b>: phiếu lưu trên Google Sheet của cô, hiện ngay trong kho phiếu ở mục “Chưa giao” (đổi mẫu viền ở trang <a href="../taophieu/" target="_blank">Tạo phiếu mới</a>).</div>
      <div class="hang"><button class="nut chinh" id="ngay">⚡ Tạo phiếu ngay</button></div><div class="ghi" id="ttNgay"></div></div>
    <div class="buoc" id="quaGH"><b>Hoặc đăng vào kho GitHub (2 bước)</b><div class="ghi">① Bấm <b>Mở GitHub</b> (đăng nhập tài khoản GitHub của cô) – nội dung phiếu đã điền sẵn. ② Bấm nút xanh <b>Commit changes</b>. Khoảng 2 phút sau phiếu hiện trên trang chủ ở mục “Chưa giao”.</div></div>
    <div class="hang"><a class="nut" id="gh" target="_blank" rel="noopener">🚀 Mở GitHub tạo phiếu</a><button class="nut" id="tai">⬇ Tải config.json</button><button class="nut mo" id="huy">Đóng</button></div>
    <div class="ghi" id="tt"></div></div>`, { rong: 620 });
  const ma = { 'Tin học': 'tin', 'Công nghệ': 'cn' }[mon] ? { 'Tin học': 'tin', 'Công nghệ': 'cn' }[mon] + (khoi === 'cd' ? '' : khoi) : boDau(mon + khoi).toLowerCase().replace(/[^a-z0-9]+/g, '');
  // khối cô tự thêm: chỉ tạo phiếu trên web (bộ dựng phiếu GitHub chỉ nhận các khối có sẵn)
  if (!KHOI_GITHUB.includes(kKhoi)) { $('#quaGH', h.el).remove(); $('#gh', h.el).style.display = 'none'; }
  const slugTu = t => ma + '-' + boDau(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
  $('#slug', h.el).value = slugTu(goiY);
  $('#ten', h.el).oninput = e => { $('#slug', h.el).value = slugTu(e.target.value); capNhat(); };
  ['#lop', '#slug'].forEach(s => $(s, h.el).oninput = capNhat);
  $('#huy', h.el).onclick = h.tat;
  let cfg;
  function capNhat() {
    const ten = $('#ten', h.el).value.trim() || 'Ôn tập', slug = $('#slug', h.el).value.trim().replace(/[^a-z0-9-]/g, '') || slugTu(ten);
    cfg = taoConfig(ds, { ten, lop: $('#lop', h.el).value.split(/[,;]+/).map(sach).filter(Boolean), kKhoi });
    const json = JSON.stringify(cfg, null, 1), duong = `phieu/${slug}/config.json`;
    const goc = 'https://github.com/ptn1095/PhieuTuongTac/new/main?filename=' + encodeURIComponent(duong);
    const day = goc + '&value=' + encodeURIComponent(json);
    $('#gh', h.el).href = day.length < 7500 ? day : goc;
    $('#gh', h.el).onclick = day.length < 7500 ? null : () => { navigator.clipboard && navigator.clipboard.writeText(json); bao('Phiếu dài: nội dung đã được chép, cô bấm vào ô soạn thảo trên GitHub rồi dán (Ctrl+V).'); };
    $('#tt', h.el).textContent = `${cfg.bai.reduce((s, b) => s + (b.cau || []).length, 0)} câu chấm điểm • ${duong}`;
    $('#tai', h.el).onclick = () => taiVe('config.json', json, 'application/json');
  }
  capNhat();
  $('#ngay', h.el).onclick = async () => {
    const P = window.PhieuCuaCo; if (!P) return;
    $('#ngay', h.el).disabled = true; $('#ttNgay', h.el).textContent = '⏳ Đang tạo phiếu…';
    try {
      const daCo = new Set((await P.danhSach()).map(p => p.slug));
      try { (await fetch('../phieu.json').then(r => r.json())).forEach(p => daCo.add(p.link.split('/').filter(Boolean).pop())); } catch (e) {}
      const link = await P.luu(P.taoSlug($('#slug', h.el).value || cfg.web.ten, daCo), cfg), url = new URL('../' + link, location.href).href;
      $('#ttNgay', h.el).innerHTML = `✅ Đã tạo phiếu: <a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a> – cô xem trước rồi vào Tổng hợp điểm → Giao phiếu để giao.`;
    } catch (e) { $('#ttNgay', h.el).textContent = '⚠ ' + e.message; $('#ngay', h.el).disabled = false; }
  };
}
const imgPhieu = (id, cao = 220) => ANH[id] ? `<img src="${ANH[id]}" alt="" style="max-width:100%;max-height:${cao}px;border-radius:8px;display:block;margin:6px 0">` : '';
const qP = c => esc(c.q) + (c.hinh ? imgPhieu(c.hinh) : '');
export function taoConfig(ds, { ten, lop, kKhoi }) {
  const mon = ds[0].mon, khoi = ds[0].khoi, bai = [];
  const tn = ds.filter(c => c.loai === 'tn'), dsy = ds.filter(c => c.loai === 'ds'), di = ds.filter(c => c.loai === 'dien'), gh = ds.filter(c => c.loai === 'ghep');
  if (tn.length) bai.push({ loai: 'abcd', yc: 'Chọn đáp án đúng.', cot: 2, cau: tn.map(c => { const dai = Math.max(...c.o.map(x => x.length)), oh = c.oh || [], lc = c.o.map((o, i) => oh[i] ? esc(o) + imgPhieu(oh[i], 130) : o); return { text: qP(c), cot: oh.some(Boolean) ? 2 : dai <= 14 ? 4 : dai <= 30 ? 2 : 1, lc, da: lc[c.a], ...(giuThuTu(c.o) ? { giuThuTu: true } : {}) }; }) });
  if (dsy.length) bai.push({ loai: 'ds', yc: 'Bấm <b>Đúng</b> hoặc <b>Sai</b> cho mỗi ý.', cau: dsy.flatMap(c => c.y.length === 1 && !c.y[0].t ? [{ text: qP(c), da: c.y[0].d ? 'Đ' : 'S' }] : c.y.map((y, i) => ({ text: `${i ? esc(c.q) : qP(c)} – ${esc(y.t)}`, da: y.d ? 'Đ' : 'S' }))) });
  if (di.length) bai.push({ loai: 'go', yc: 'Gõ đáp án vào ô trống.', boDau: true, cau: di.map(c => {
    let n = 0, text = esc(c.q).replace(/_{3,}|…{2,}|\.{4,}|…\.{2,}/g, () => (n++, '{}'));
    if (!n) { text += ' {}'; n = 1; }
    if (c.hinh) text = imgPhieu(c.hinh) + text;
    const da = c.da.slice(0, n).map(d => d.length > 1 ? d : d[0]);
    while (da.length < n) da.push(da[da.length - 1]);
    return { text, da: n === 1 ? da[0] : da };
  }) });
  gh.forEach(c => bai.push({ loai: 'noidot', yc: qP(c), lc: tron(c.cap.map(x => x[1])), cau: c.cap.map(([a, b]) => ({ text: esc(a), da: b })) }));
  const monSo = tenMon(mon, khoi);
  return {
    web: { khoi: kKhoi, mon: monSo, ten, ngay: homNay(), chuaGiao: true },
    ma: `${monSo} - ${ten}`.slice(0, 60), mon: monSo.toUpperCase() + (/^(Tin học|Công nghệ)$/.test(mon) ? ' – KẾT NỐI TRI THỨC' : ''), tieuDe: 'Phiếu bài tập – ' + ten,
    lop: lop.length ? lop : ['Lớp'], tron: true, guiB: GUI_B, guiA: null, bai
  };
}
