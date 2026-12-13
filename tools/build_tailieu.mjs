// Tài liệu đọc tham khảo: lập danh sách tài liệu Claude làm → tailieu/claude.json
// Cách dùng: chép tài liệu (PDF, Word, PowerPoint, Excel, ảnh, .txt…) vào tailieu/claude/ (tên không dấu, nối bằng gạch ngang),
// ghi tên đẹp + mô tả vào tailieu/claude/_ten.json  { "ten-file.pdf": { "ten": "...", "mota": "...", "thumuc": "TL tham khảo scratch/Tin học trẻ" } } (thumuc: tuỳ chọn, thư mục con trong 📚 Tham khảo),
// rồi chạy: node tools/build_tailieu.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TM = path.join(GOC, 'tailieu', 'claude'), RA = path.join(GOC, 'tailieu', 'claude.json');
const DUOI = /\.(pdf|docx?|pptx?|xlsx?|odt|odp|ods|rtf|txt|md|csv|epub|jpe?g|png|gif|webp|svg)$/i;
const doc = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } };
const cu = Object.fromEntries((doc(RA) || []).map(x => [x.file, x])), ten = doc(path.join(TM, '_ten.json')) || {};
const homNay = new Date().toISOString().slice(0, 10);
const ds = fs.readdirSync(TM).filter(f => DUOI.test(f)).map(f => {
  if (/[^\w.-]/.test(f)) throw new Error(f + ': tên tệp phải không dấu, không cách (nối bằng gạch ngang)');
  const kb = Math.max(1, Math.round(fs.statSync(path.join(TM, f)).size / 1024)), t = ten[f] || {};
  return { file: f, ten: t.ten || f.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim(), mota: t.mota || '', ...(t.thumuc ? { thumuc: t.thumuc } : {}), kb, ngay: (cu[f] && cu[f].ngay) || homNay };
}).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
fs.writeFileSync(RA, JSON.stringify(ds, null, 1) + '\n');
console.log('Tài liệu đọc tham khảo: ' + ds.length + ' tài liệu Claude làm → tailieu/claude.json');
