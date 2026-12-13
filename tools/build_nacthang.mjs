// Nấc thang Python: lập danh sách file .py Claude làm → nacthang/claude.json
// Cách dùng: chép file vào nacthang/claude/ (tên không dấu, nối bằng gạch ngang),
// ghi tên đẹp + mô tả + nấc (1 dễ → 6 khó) vào nacthang/claude/_ten.json  { "ten-file.py": { "ten": "...", "mota": "...", "nac": 1 } },
// rồi chạy: node tools/build_nacthang.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TM = path.join(GOC, 'nacthang', 'claude'), RA = path.join(GOC, 'nacthang', 'claude.json');
const doc = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } };
const cu = Object.fromEntries((doc(RA) || []).map(x => [x.file, x])), ten = doc(path.join(TM, '_ten.json')) || {};
const homNay = new Date().toISOString().slice(0, 10);
const ds = fs.readdirSync(TM).filter(f => /\.py$/i.test(f)).map(f => {
  const b = fs.readFileSync(path.join(TM, f));
  if (b.includes(0)) throw new Error(f + ' không phải file Python (chữ) hợp lệ');
  const t = ten[f] || {};
  return { file: f, ten: t.ten || f.replace(/\.py$/i, '').replace(/[-_]+/g, ' ').trim(), mota: t.mota || '', nac: Number(t.nac) || 0,
    kb: Math.max(1, Math.round(b.length / 1024)), ngay: (cu[f] && cu[f].ngay) || homNay };
}).sort((a, b) => (a.nac || 99) - (b.nac || 99) || a.ten.localeCompare(b.ten, 'vi'));
fs.writeFileSync(RA, JSON.stringify(ds, null, 1) + '\n');
console.log('Nấc thang Python: ' + ds.length + ' file Claude làm → nacthang/claude.json');
