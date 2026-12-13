// Đảo file Scratch: lập danh sách file .sb3/.sb2 Claude làm → daoscratch/claude.json
// Cách dùng: chép file vào daoscratch/claude/ (tên không dấu, nối bằng gạch ngang),
// ghi tên đẹp + mô tả vào daoscratch/claude/_ten.json  { "ten-file.sb3": { "ten": "...", "mota": "...", "thumuc": "Tin học trẻ/Vẽ hình" } } (thumuc: tuỳ chọn, thư mục con trong 📚 Tham khảo),
// rồi chạy: node tools/build_daoscratch.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TM = path.join(GOC, 'daoscratch', 'claude'), RA = path.join(GOC, 'daoscratch', 'claude.json');
const doc = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } };
const cu = Object.fromEntries((doc(RA) || []).map(x => [x.file, x])), ten = doc(path.join(TM, '_ten.json')) || {};
const homNay = new Date().toISOString().slice(0, 10);
const ds = fs.readdirSync(TM).filter(f => /\.sb[23]$/i.test(f)).map(f => {
  const b = fs.readFileSync(path.join(TM, f));
  if (b.slice(0, 2).toString() !== 'PK') throw new Error(f + ' không phải file Scratch (zip) hợp lệ');
  const t = ten[f] || {};
  return { file: f, ten: t.ten || f.replace(/\.sb[23]$/i, '').replace(/[-_]+/g, ' ').trim(), mota: t.mota || '', ...(t.thumuc ? { thumuc: t.thumuc } : {}),
    kb: Math.max(1, Math.round(b.length / 1024)), ngay: (cu[f] && cu[f].ngay) || homNay };
}).sort((a, b) => b.ngay.localeCompare(a.ngay) || a.ten.localeCompare(b.ten, 'vi'));
fs.writeFileSync(RA, JSON.stringify(ds, null, 1) + '\n');
console.log('Đảo file Scratch: ' + ds.length + ' file Claude làm → daoscratch/claude.json');
