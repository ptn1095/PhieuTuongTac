// Ảnh trong câu hỏi / trang chữ: thu nhỏ (cạnh dài tối đa 1280 điểm ảnh, nén WebP) rồi cất vào kho tệp
import { Store } from './store.js';

export const MAXSIDE = 1280;
/** Thu nhỏ + nén ảnh → Blob (WebP, trình duyệt không hỗ trợ thì JPEG). */
export async function shrink(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error('Tệp này không phải ảnh hoặc trình duyệt không đọc được');
  const k = Math.min(1, MAXSIDE / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').drawImage(bmp, 0, 0, w, h); bmp.close && bmp.close();
  const out = t => new Promise(r => cv.toBlob(r, t, .82));
  let b = await out('image/webp');
  if (!b || b.type !== 'image/webp') b = await out('image/jpeg');
  return b;
}
/** Thu nhỏ rồi cất ảnh, trả về đường link (chế độ thử: ảnh nằm ngay trong bài). */
export async function uploadImage(file) {
  if (file.size > 25 * 1024 * 1024) throw new Error('Ảnh lớn hơn 25 MB');
  return Store.uploadImage(await shrink(file));
}
/** Lấy ảnh đầu tiên trong dữ liệu dán (Ctrl+V). */
export const pastedImage = e => [...((e.clipboardData && e.clipboardData.items) || [])].find(x => x.kind === 'file' && /^image\//.test(x.type))?.getAsFile() || null;
/** Các đường link ảnh trong danh sách slide. */
export const imagesOf = items => (items || []).map(i => i && i.img).filter(Boolean);
