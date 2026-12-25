// Dựng kho Ngân hàng câu hỏi: gom câu cô đã soạn ở bài giảng zoom (baigiang/*/_nguon), phiếu (phieu/*/config.json),
// bộ câu ClassLive (classlive/bocauhoi) và các tệp soạn sẵn (nganhang/soansan/*.txt – cùng cách viết với mẫu Word).
// Chạy: node tools/build_nganhang.mjs   →  nganhang/kho/<môn>-<khối>.json + nganhang/kho/danhsach.json
// Mức độ: câu soạn sẵn ghi rõ; câu gom từ bài giảng/phiếu được máy đoán (cô sửa lại được trên trang).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const D = await import(pathToFileURL(path.join(GOC, 'nganhang/js/doc.js')).href);
const { bo, boThe, sach, maCau, doanMuc, tuChu, loiCau } = D;
const doc = p => fs.readFileSync(path.join(GOC, p), 'utf8');
const co = p => fs.existsSync(path.join(GOC, p));

const kho = [], daCo = new Map(), loi = [];
const soBai = t => { const m = String(t).match(/^\s*bài\s*(\d+\s*[a-z]?)\b/i); return m ? m[1].replace(/\s/g, '').toLowerCase() : null; };
const chuanBai = t => sach(String(t).replace(/^(\s*bài\s*\d+\s*[a-zA-Z]?)\s*[:.\-–]\s*/i, (m, a) => a.replace(/\s+/g, ' ').replace(/(\d)([a-z])$/i, (x, d, l) => d + l.toLowerCase()) + '. '));
const MUCLUC = {};   // tên bài theo SGK: MUCLUC['Tin học|3']['6'] = 'Bài 6. Khám phá thông tin trên Internet'

// Ảnh có sẵn trong kho: '[ảnh: anh/…png]' sau câu hỏi / lựa chọn, '[ảnh live: …]' = ảnh ghép sẵn cho ClassLive. Mã ảnh theo nội dung tệp.
const ANH_KHO = {};
function maAnh(p) {
  if (!co('nganhang/' + p)) throw new Error('Không thấy ảnh nganhang/' + p);
  const id = 'a' + createHash('sha1').update(fs.readFileSync(path.join(GOC, 'nganhang', p))).digest('hex').slice(0, 14);
  ANH_KHO[id] = p; return id;
}
function tachAnh(c) {
  const lay = (s, re, nhan) => String(s || '').replace(re, (m, p) => { nhan(p.trim()); return ''; }).trim();
  c.q = lay(c.q, /\[ảnh live:([^\]]+)\]/g, p => { maAnh(p); c.hinhCL = p; });
  c.q = lay(c.q, /\[ảnh:([^\]]+)\]/g, p => { c.hinh = maAnh(p); });
  if (c.o) c.o = c.o.map((x, i) => lay(x, /\[ảnh:([^\]]+)\]/g, p => { (c.oh = c.oh || [])[i] = maAnh(p); }));
  if (c.hinh && !c.hinhCL) c.hinhCL = ANH_KHO[c.hinh];
}
function them(c, nguon) {
  c.q = boThe(c.q); c.why = boThe(c.why || '');
  if (c.o) c.o = c.o.map(boThe);
  if (c.y) c.y.forEach(x => x.t = boThe(x.t));
  if (c.cap) c.cap = c.cap.map(x => x.map(boThe));
  if (c.da) c.da = c.da.map(x => x.map(boThe));
  if (!c.muc) c.muc = doanMuc(c.q);
  const dung = c.loai === 'tn' ? c.o[c.a] : c.loai === 'ds' ? c.y.map(x => x.t + x.d).join() : c.loai === 'dien' ? c.da.flat().join() : c.cap.flat().join();
  const k = bo(c.mon + c.khoi + c.q + dung);
  if (!c.q || daCo.has(k)) return;
  const p = loiCau(c);
  if (p.length) { loi.push(`${nguon}: "${c.q.slice(0, 60)}" – ${p.join(', ')}`); return; }
  c.id = maCau(c.mon, c.khoi, c.q, dung);
  c.ng = nguon;
  daCo.set(k, 1); kho.push(c);
}

/* ---------- 1. Câu soạn sẵn (nganhang/soansan/*.txt) ---------- */
let soSan = 0;
if (co('nganhang/soansan')) for (const f of fs.readdirSync(path.join(GOC, 'nganhang/soansan')).filter(f => f.endsWith('.txt')).sort()) {
  const ds = tuChu(doc('nganhang/soansan/' + f));
  ds.forEach(c => { delete c.dong; c.bai = chuanBai(c.bai); tachAnh(c); them(c, 'Soạn sẵn'); });
  soSan += ds.length;
}

/* ---------- 2. Bài giảng zoom ---------- */
function layDS(thuMuc) {
  const s = doc(`baigiang/${thuMuc}/ds.js`);
  return JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1));
}
// tìm các đối tượng { q: …, o: […], a: n, why: … } trong mã nguồn
function layQuiz(src) {
  const out = []; const re = /\{\s*q\s*:/g; let m;
  while ((m = re.exec(src))) {
    let i = m.index, sau = 0, chuoi = null;
    for (; i < src.length; i++) {
      const ch = src[i];
      if (chuoi) { if (ch === '\\') i++; else if (ch === chuoi) chuoi = null; continue; }
      if (ch === "'" || ch === '"' || ch === '`') chuoi = ch;
      else if (ch === '{' || ch === '[') sau++;
      else if (ch === '}' || ch === ']') { sau--; if (!sau) break; }
    }
    try { const o = new Function('return (' + src.slice(m.index, i + 1) + ')')(); if (o && o.q && Array.isArray(o.o) && Number.isInteger(o.a)) out.push(o); } catch (e) { /* có hàm vẽ hình: bỏ qua */ }
    re.lastIndex = i;
  }
  return out;
}
const KHOA_HOC = [
  ['clicklearn-tin3', 'Tin học', '3'], ['clicklearn-tin4', 'Tin học', '4'], ['clicklearn-tin5', 'Tin học', '5'], ['clicklearn-tin6', 'Tin học', '6'],
  ['clicklearn-tin7', 'Tin học', '7'], ['clicklearn-tin8', 'Tin học', '8'], ['clicklearn-tin9', 'Tin học', '9'],
  ['congnghevui', 'Công nghệ', '3'], ['congnghevui4', 'Công nghệ', '4'], ['congnghevui5', 'Công nghệ', '5'],
  ['bangtinh', 'Tin học', null, 'Bảng tính – '], ['clicklearn-da3', 'Tin học', '5', 'Scratch Dự án 3 – '],
  ['clicklearning', 'Tin học', 'cd', 'Scratch – '], ['minecraft3d', 'Tin học', 'cd', 'MakeCode Minecraft – ']
];
let soZoom = 0;
for (const [tm, mon, khoi0, tienTo] of KHOA_HOC) {
  if (!co(`baigiang/${tm}/_nguon`)) continue;
  const DS = layDS(tm), theoKey = {};
  for (const f of fs.readdirSync(path.join(GOC, `baigiang/${tm}/_nguon`)).filter(f => f.endsWith('.js'))) {
    const s = doc(`baigiang/${tm}/_nguon/${f}`), k = (s.match(/key\s*:\s*'([^']+)'/) || [])[1];
    if (k) theoKey[k] = s;
  }
  for (const b of DS) {
    const src = theoKey[b.key]; if (!src) continue;
    let khoi = khoi0, ten = chuanBai(b.title);
    if (tm === 'bangtinh') {
      khoi = (b.lop.match(/\d/) || ['cd'])[0];
      if (khoi === '9') ten = ten.replace(/^Bài (\d+)\./, 'Bài $1a.');   // Tin 9 KNTT: phần bảng tính là Bài 9a–13a
      else ten = 'Bảng tính – ' + ten;
    } else if (tienTo) ten = tienTo + ten;
    else (MUCLUC[mon + '|' + khoi] = MUCLUC[mon + '|' + khoi] || {})[soBai(ten)] = ten;
    if (tm === 'bangtinh' && khoi === '9') (MUCLUC['Tin học|9'] = MUCLUC['Tin học|9'] || {})[soBai(ten)] = ten;
    for (const z of layQuiz(src)) {
      if (z.o.some(x => /<svg|<img/i.test(String(x))) || /<svg|<img/i.test(String(z.q))) continue;
      them({ mon, khoi, bai: ten, muc: null, loai: 'tn', q: z.q, o: z.o.map(String), a: z.a, why: z.why || '' }, 'Bài giảng zoom');
      soZoom++;
    }
  }
}
const tenTheoMucLuc = (mon, khoi, t) => { const n = soBai(t); return (n && MUCLUC[mon + '|' + khoi] && MUCLUC[mon + '|' + khoi][n]) || chuanBai(t); };

/* ---------- 3. Phiếu bài tập ---------- */
let soPhieu = 0;
for (const slug of fs.readdirSync(path.join(GOC, 'phieu')).sort()) {
  if (!co(`phieu/${slug}/config.json`)) continue;
  const P = JSON.parse(doc(`phieu/${slug}/config.json`)), w = P.web || {};
  const mon = /công nghệ/i.test(w.mon) ? 'Công nghệ' : 'Tin học';
  const ks = [].concat(w.khoi || []), kh = ks.map(k => (String(k).match(/khoi-(\d)/) || [])[1]).find(Boolean) || 'cd';
  let bai = /^bài\s*\d/i.test(w.ten) ? tenTheoMucLuc(mon, kh, w.ten) : (/scratch/i.test(w.mon) ? 'Scratch – ' : '') + sach(w.ten);
  // phiếu luyện bảng tính Tin 9 → đúng bài trong SGK
  if (mon === 'Tin học' && kh === '9') for (const [re, n] of [[/countif/i, '10a'], [/sumif/i, '11a'], [/hàm if\b/i, '12a'], [/xác thực/i, '9a']]) if (re.test(w.ten)) { bai = tenTheoMucLuc(mon, kh, 'Bài ' + n); break; }
  for (const b of P.bai || []) {
    if (b.hinh || b.khungHinh) continue;
    const cau = (b.cau || []).filter(c => !c.hinh && !/<svg|<img/i.test(JSON.stringify(c)));
    const ra = c => them({ mon, khoi: kh, bai, muc: null, ...c, q: String(c.q).replace(/^\s*(?:[a-h]\)|\d+[.)])\s+/i, '') }, 'Phiếu bài tập');
    if (b.loai === 'abcd') cau.forEach(c => { const o = (c.lc || b.lc || []).map(String), a = o.indexOf(String(c.da)); if (a >= 0 && o.length >= 2) { ra({ loai: 'tn', q: c.text, o, a }); soPhieu++; } });
    else if (b.loai === 'ds') cau.forEach(c => { ra({ loai: 'ds', q: c.text, y: [{ t: '', d: c.da === 'Đ' }] }); soPhieu++; });
    else if (b.loai === 'go') cau.forEach(c => { const da = c.text.split('{}').length - 1 > 1 ? c.da.map(x => [].concat(x)) : [[].concat(c.da)]; ra({ loai: 'dien', q: c.text.replace(/\{\}/g, '……'), da }); soPhieu++; });
    else if (b.loai === 'dien') cau.forEach(c => { ra({ loai: 'dien', q: c.text.replace(/\{\}/g, '……'), da: [].concat(c.da).map(x => [x]) }); soPhieu++; });
    else if (['noi', 'noidot', 'chon'].includes(b.loai) && cau.length >= 2 && cau.length <= 8) { ra({ loai: 'ghep', q: boThe(b.yc || 'Ghép mỗi ý ở cột trái với một ý ở cột phải.'), cap: cau.map(c => [c.text, c.da]) }); soPhieu++; }
  }
}

/* ---------- 4. Bộ câu ClassLive ---------- */
let soCL = 0;
if (co('classlive/bocauhoi/danhsach.json')) for (const b of JSON.parse(doc('classlive/bocauhoi/danhsach.json'))) {
  const d = JSON.parse(doc('classlive/bocauhoi/' + b.file));
  const mon = /công nghệ/i.test(b.khoi) ? 'Công nghệ' : 'Tin học', khoi = (String(b.khoi).match(/\d/) || ['cd'])[0];
  let bai = b.title;
  for (const it of d.items || []) {
    if (it.type === 'text' && /^bài/i.test(it.title || '')) bai = tenTheoMucLuc(mon, khoi, it.title);
    if (it.img) continue;   // câu có ảnh: đã có bản đủ ảnh trong nganhang/soansan
    if (it.type === 'quiz' && Array.isArray(it.o) && it.o[it.a] != null) {
      them({ mon, khoi, bai, muc: null, loai: 'tn', q: String(it.q).replace(/^Câu\s*\d+\s*[:.]\s*/i, ''), o: it.o.map(String), a: it.a, why: it.why || '' }, 'ClassLive');
      soCL++;
    }
  }
}

/* ---------- Ghi kho ---------- */
const NHOM = {};
for (const c of kho) {
  const f = (c.mon === 'Công nghệ' ? 'cn' : 'tin') + '-' + c.khoi;
  (NHOM[f] = NHOM[f] || []).push(c);
}
const thuMuc = path.join(GOC, 'nganhang/kho');
fs.mkdirSync(thuMuc, { recursive: true });
for (const f of fs.readdirSync(thuMuc)) if (f.endsWith('.json')) fs.unlinkSync(path.join(thuMuc, f));
const soTN = s => { const m = String(s).match(/(\d+)\s*([a-z]?)/i); return m ? +m[1] + (m[2] ? m[2].toLowerCase().charCodeAt(0) / 1000 : 0) : 999; };
const ds = Object.entries(NHOM).sort().map(([f, cs]) => {
  cs.sort((a, b) => (/^bài/i.test(a.bai) ? 0 : 1) - (/^bài/i.test(b.bai) ? 0 : 1) || soTN(a.bai) - soTN(b.bai) || a.bai.localeCompare(b.bai, 'vi'));
  fs.writeFileSync(path.join(thuMuc, f + '.json'), JSON.stringify(cs.map(({ mon, khoi, ...c }) => c)));
  return { file: f + '.json', mon: cs[0].mon, khoi: cs[0].khoi, so: cs.length };
});
fs.writeFileSync(path.join(thuMuc, 'danhsach.json'), JSON.stringify({ kho: ds, anh: Object.fromEntries(Object.entries(ANH_KHO).filter(([id]) => kho.some(c => c.hinh === id || (c.oh || []).includes(id)))) }, null, 1));
console.log(`Ngân hàng câu hỏi: ${kho.length} câu (soạn sẵn ${soSan}, bài zoom ${soZoom}, phiếu ${soPhieu}, ClassLive ${soCL}; trùng đã gộp)`);
ds.forEach(x => console.log(`  ${x.mon} ${x.khoi}: ${x.so} câu`));
if (loi.length) { console.log(`Bỏ qua ${loi.length} câu lỗi:`); loi.slice(0, 30).forEach(x => console.log('  - ' + x)); }
if (process.argv.includes('--chat') && loi.some(x => x.startsWith('Soạn sẵn'))) process.exit(1);
