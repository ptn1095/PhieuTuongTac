// Hiển thị trang PDF rõ nét, giữ nguyên tỉ lệ (vẽ bằng pdf.js theo đúng độ phân giải màn hình)
import { Store } from './store.js';
const V = '4.10.38', BASE = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${V}`;
let lib = null;
const docs = new Map();
async function L() {
  if (!lib) { lib = await import(`${BASE}/build/pdf.min.mjs`); lib.GlobalWorkerOptions.workerSrc = `${BASE}/build/pdf.worker.min.mjs`; }
  return lib;
}
export async function openPdf(src) {
  if (!docs.has(src)) docs.set(src, (async () => {
    const l = await L(), url = await Store.pdfUrl(src);
    return l.getDocument({ url, cMapUrl: `${BASE}/cmaps/`, cMapPacked: true, standardFontDataUrl: `${BASE}/standard_fonts/` }).promise;
  })().catch(e => { docs.delete(src); throw e; }));
  return docs.get(src);
}
export async function pageCount(src) { return (await openPdf(src)).numPages; }

// vẽ trang vào canvas, vừa khít hộp (w×h) – trả về kích thước hiển thị
const tasks = new WeakMap();
export async function renderInto(canvas, src, pageNo, w, h) {
  const doc = await openPdf(src), page = await doc.getPage(pageNo);
  const v1 = page.getViewport({ scale: 1 });
  const k = Math.min(w / v1.width, h / v1.height), dpr = Math.min(3, window.devicePixelRatio || 1);
  const vp = page.getViewport({ scale: k * dpr });
  const old = tasks.get(canvas); if (old) try { old.cancel(); } catch (e) {}
  const off = document.createElement('canvas'); off.width = Math.round(vp.width); off.height = Math.round(vp.height);
  const t = page.render({ canvasContext: off.getContext('2d'), viewport: vp }); tasks.set(canvas, t);
  try { await t.promise; } catch (e) { if (e && e.name === 'RenderingCancelledException') return null; throw e; }
  canvas.width = off.width; canvas.height = off.height;
  canvas.getContext('2d').drawImage(off, 0, 0);
  canvas.style.width = Math.round(v1.width * k) + 'px'; canvas.style.height = Math.round(v1.height * k) + 'px';
  return { w: v1.width * k, h: v1.height * k };
}
export async function thumb(src, pageNo, width = 320) {
  const doc = await openPdf(src), page = await doc.getPage(pageNo), v1 = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: width / v1.width }), c = document.createElement('canvas');
  c.width = vp.width; c.height = vp.height;
  await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  return c.toDataURL('image/jpeg', .8);
}
