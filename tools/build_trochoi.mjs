// Dựng Thư viện mẫu của Góc trò chơi: trochoi/kho/<trò>.json + trochoi/kho/muc.json
// Nguồn: ngân hàng câu hỏi (nganhang/kho/*.json, tự đổi sang dạng của từng trò) + bộ soạn tay (trochoi/js/thuvien-tay.js).
// Chạy: node tools/build_trochoi.mjs   (chạy lại mỗi khi ngân hàng câu hỏi hoặc thuvien-tay.js thay đổi)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// ngẫu nhiên có hạt giống: chạy lại vẫn ra cùng kết quả (không đổi tệp nếu ngân hàng không đổi)
let hat = 20261208;
Math.random = () => { hat |= 0; hat = hat + 0x6D2B79F5 | 0; let t = Math.imul(hat ^ hat >>> 15, 1 | hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const { CHUYEN } = await import(path.join(GOC, 'trochoi/js/nguon-nganhang.js'));
const { TAY } = await import(path.join(GOC, 'trochoi/js/thuvien-tay.js'));

export const NHOM = [
  { id: 'cn3', ten: 'Công nghệ 3', cap: 'th' }, { id: 'cn4', ten: 'Công nghệ 4', cap: 'th' }, { id: 'cn5', ten: 'Công nghệ 5', cap: 'th' },
  { id: 'tin3', ten: 'Tin học 3', cap: 'th' }, { id: 'tin4', ten: 'Tin học 4', cap: 'th' }, { id: 'tin5', ten: 'Tin học 5', cap: 'th' },
  { id: 'tin6', ten: 'Tin học 6', cap: 'thcs' }, { id: 'tin7', ten: 'Tin học 7', cap: 'thcs' }, { id: 'tin8', ten: 'Tin học 8', cap: 'thcs' }, { id: 'tin9', ten: 'Tin học 9', cap: 'thcs' },
  { id: 'scratch', ten: 'Lập trình Scratch', cap: 'cd' }, { id: 'minecraft', ten: 'MakeCode Minecraft', cap: 'cd' }
];

const ds = JSON.parse(fs.readFileSync(path.join(GOC, 'nganhang/kho/danhsach.json'), 'utf8')).kho;
// Chia ngân hàng thành các "mạch": mỗi khối một mạch, riêng Scratch và Minecraft thành mạch chuyên đề
const MACH = [];
const themMach = (nhom, bai, cau) => { let m = MACH.find(x => x.nhom === nhom); if (!m) MACH.push(m = { nhom, bai: [] }); let b = m.bai.find(x => x.ten === bai); if (!b) m.bai.push(b = { ten: bai, cau: [] }); b.cau.push(...cau); };
for (const k of ds) {
  const cau = JSON.parse(fs.readFileSync(path.join(GOC, 'nganhang/kho', k.file), 'utf8')).filter(c => !c.hinh && !c.oh);   // trò chơi chưa hiện được ảnh câu hỏi
  const theoBai = new Map(); cau.forEach(c => { if (!theoBai.has(c.bai)) theoBai.set(c.bai, []); theoBai.get(c.bai).push(c); });
  for (const [bai, cs] of theoBai) {
    const nhom = /^scratch/i.test(bai) ? 'scratch' : /minecraft/i.test(bai) ? 'minecraft' : (k.mon === 'Công nghệ' ? 'cn' : 'tin') + k.khoi;
    if (!NHOM.some(n => n.id === nhom)) continue;
    themMach(nhom, bai, cs);
  }
}
const deCuong = b => /học kì|đề cương/i.test(b);
const soBai = b => (b.match(/^Bài\s+(\d+[A-Z]?)/i) || [])[1];
const gonTen = b => b.replace(/^Bài\s+\d+[A-Z]?\.\s*/i, '').replace(/^(Scratch|MakeCode Minecraft)\s*(–\s*)?/i, '');
function tenNhom(bs) {
  if (bs.length === 1) return (deCuong(bs[0].ten) ? '📘 ' : '') + bs[0].ten;
  const a = soBai(bs[0].ten), z = soBai(bs[bs.length - 1].ten);
  if (a && z) return `Bài ${a}–${z}: ${gonTen(bs[0].ten)}, ${gonTen(bs[1].ten)}${bs.length > 2 ? '…' : ''}`;
  const ngan = [...new Set(bs.map(b => gonTen(b.ten).replace(/^Tiết\s*\d+:\s*/i, '').split(' – ')[0]))];
  return ngan.slice(0, 3).join(', ') + (ngan.length > 3 ? '…' : '');
}
const id = (tro, nhom, i) => `tv-${tro}-${nhom}-${i}`;

// Gom các bài liền nhau tới khi đủ nội dung cho một bộ (đề cương học kì luôn đứng riêng)
function gom(bai, du, toiDa = 6) {
  const ra = []; let cum = [];
  const day = () => { if (cum.length) ra.push(cum); cum = []; };
  for (const b of bai) {
    if (deCuong(b.ten)) { day(); ra.push([b]); continue; }
    cum.push(b);
    const r = du(cum); if (r || cum.length >= toiDa) day();
  }
  // phần thừa cuối: nhập vào cụm trước nếu một mình không đủ
  if (ra.length && !du(ra[ra.length - 1]) && ra.length > 1 && !deCuong(ra[ra.length - 1][0].ten)) { const cuoi = ra.pop(); if (!deCuong(ra[ra.length - 1][0].ten)) ra[ra.length - 1].push(...cuoi); else ra.push(cuoi); }
  return ra;
}
const cauCua = bs => bs.flatMap(b => b.cau);

const DU = {
  nghieng: { du: bs => { const r = CHUYEN.nghieng(cauCua(bs)); return r && r.nd.cau.length >= 6 ? r : null; }, toiDa: 3 },
  timtu: { du: bs => { const r = CHUYEN.timtu(cauCua(bs)); return r && r.nd.tu.filter(t => t.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').length <= 10).length >= 9 ? r : null; }, toiDa: 6, cat: nd => ({ tu: nd.tu.slice(0, 16) }) },
  matthu: { du: bs => { const r = CHUYEN.matthu(cauCua(bs)); return r && r.nd.tu.length >= 6 ? r : null; }, toiDa: 6, cat: nd => ({ tu: nd.tu.slice(0, 10) }) },
  latthe: { du: bs => { const r = CHUYEN.latthe(cauCua(bs)); return r && r.nd.cap.length >= 6 ? r : null; }, toiDa: 8, cat: nd => ({ cap: nd.cap.slice(0, 12) }) },
  ochu: { du: bs => { const r = CHUYEN.ochu(cauCua(bs)); return r && r.nd.hang.length >= 5 ? r : null; }, toiDa: 4 }
};

const RA = path.join(GOC, 'trochoi/kho');
fs.mkdirSync(RA, { recursive: true });
const muc = { nhom: NHOM, tro: {} };
for (const tro of new Set([...Object.keys(DU), ...Object.keys(TAY)])) {
  const bo = [];
  (TAY[tro] || []).forEach(b => bo.push({ ...b, nguon: 'tay' }));
  if (DU[tro]) for (const m of MACH) {
    const { du, toiDa, cat } = DU[tro];
    let i = 0;
    for (const bs of gom(m.bai, du, toiDa)) {
      const r = du(bs) || (tro === 'nghieng' || tro === 'ochu' ? CHUYEN[tro](cauCua(bs)) : null);
      if (!r) continue;
      if (tro === 'ochu' && r.nd.hang.length < 4) continue;
      bo.push({ id: id(tro, m.nhom, ++i), nhom: [m.nhom], ten: tenNhom(bs), nd: cat ? cat(r.nd) : r.nd, nguon: 'nh' });
    }
  }
  fs.writeFileSync(path.join(RA, tro + '.json'), JSON.stringify(bo));
  // mục lục nhẹ để trang chủ đếm số bộ theo khối mà không cần tải hết nội dung
  muc.tro[tro] = {};
  bo.forEach(b => b.nhom.forEach(n => { muc.tro[tro][n] = (muc.tro[tro][n] || 0) + 1; }));
  console.log(tro.padEnd(9), String(bo.length).padStart(4), 'bộ', JSON.stringify(muc.tro[tro]));
}
fs.writeFileSync(path.join(RA, 'muc.json'), JSON.stringify(muc, null, 1));
