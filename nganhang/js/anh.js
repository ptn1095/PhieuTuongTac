// Ảnh trong câu hỏi.
// Mỗi ảnh được thu nhỏ rồi đặt mã 'a…'. Câu hỏi chỉ giữ mã (c.hinh, c.oh[i]); nội dung ảnh nằm ở ANH[mã].
// Trên máy: lưu trong IndexedDB (không giới hạn 5 MB như localStorage).
// Trên Google Sheet: gói nhiều ảnh thành một dòng 'nganhang-anh-…' của trang tính NoiDungTroChoi (mỗi dòng ≤ 1,4 MB).
export const ANH = {}, KICH = {};
export const laMaAnh = s => typeof s === 'string' && /^a[0-9a-z]{8,}$/.test(s);
const bam = s => { let h1 = 0x811c9dc5, h2 = 0x9e3779b1; for (let i = 0; i < s.length; i += 1) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822519); } return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36); };

/* ----- IndexedDB ----- */
let dbP = null;
const db = () => dbP = dbP || new Promise((ok, loi) => {
  const r = indexedDB.open('nganhang', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('anh');
  r.onsuccess = () => ok(r.result); r.onerror = () => loi(r.error);
});
async function ghiMay(id, v) { try { const d = await db(); await new Promise((ok, loi) => { const t = d.transaction('anh', 'readwrite'); t.objectStore('anh').put(v, id); t.oncomplete = ok; t.onerror = () => loi(t.error); }); } catch (e) {} }
/** Cất tạm một ảnh để trang ClassLive (cùng trang web) lấy sang; ClassLive lấy xong thì xoá. */
export async function catTamChoClassLive(dataURL) { const k = 'cl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); await ghiMay(k, dataURL); return k; }
export async function taiAnhMay() {
  try {
    const d = await db();
    await new Promise(ok => { const t = d.transaction('anh').objectStore('anh').openCursor(); t.onsuccess = () => { const c = t.result; if (!c) return ok(); if (!String(c.key).startsWith('cl_')) ANH[c.key] = c.value; c.continue(); }; t.onerror = () => ok(); });
  } catch (e) {}
  await Promise.all(Object.keys(ANH).map(doKich));
}
function doKich(id) {
  if (KICH[id] || !ANH[id]) return;
  return new Promise(ok => { const i = new Image(); i.onload = () => { KICH[id] = { w: i.naturalWidth, h: i.naturalHeight }; ok(); }; i.onerror = () => ok(); i.src = ANH[id]; });
}

/** Ảnh của câu có sẵn trong kho (danhsach.json → anh: { mã: đường dẫn }): hiện ngay bằng đường dẫn, rồi đổi sang dataURL để tải Word / sang ClassLive dùng được. */
export function napAnhKho(ds) {
  const can = Object.entries(ds || {}).filter(([id]) => !ANH[id]);
  can.forEach(([id, p]) => { ANH[id] = p; });
  return Promise.all(can.map(async ([id, p]) => {
    try {
      const r = await fetch(p); if (!r.ok) return;
      const b = await r.blob(); ANH[id] = await new Promise((ok, loi) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => loi(f.error); f.readAsDataURL(b); });
      await doKich(id);
    } catch (e) {}
  }));
}

/* ----- Thu nhỏ ảnh: cạnh dài ≤ cd px; ảnh ít màu (sơ đồ, chụp màn hình) giữ PNG nếu nhẹ hơn ----- */
export function nenAnh(src, cd = 960) {
  return new Promise((ok, loi) => {
    const doc = s => { const i = new Image(); i.onload = () => {
      const k = Math.min(1, cd / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
      const jpg = c.toDataURL('image/jpeg', .82), png = c.toDataURL('image/png');
      ok(png.length < jpg.length * 1.15 ? png : jpg);
    }; i.onerror = () => loi(new Error('Không đọc được ảnh này (Word đôi khi lưu hình vẽ dạng EMF/WMF). Cô chèn lại ảnh dạng PNG hoặc JPG nhé.')); i.src = s; };
    if (typeof src === 'string') doc(src);
    else { const r = new FileReader(); r.onload = () => doc(r.result); r.onerror = () => loi(r.error); r.readAsDataURL(src); }
  });
}
/** dataURL / tệp ảnh → mã ảnh (đã thu nhỏ, đã lưu trên máy) */
export async function themAnh(src) {
  const d = await nenAnh(src), id = 'a' + bam(d);
  if (!ANH[id]) { ANH[id] = d; ghiMay(id, d); }
  await doKich(id);
  return id;
}
/** Đổi ảnh dataURL (vừa đọc từ Word) trong danh sách câu thành mã ảnh. Trả về số ảnh không đọc được. */
export async function doiAnhCau(ds) {
  let hong = 0;
  const doi = async v => { if (!v || laMaAnh(v)) return v; try { return await themAnh(v); } catch (e) { hong++; return ''; } };
  for (const c of ds) {
    if (c.hinh) c.hinh = await doi(c.hinh) || undefined;
    if (c.oh) { c.oh = await Promise.all(c.oh.map(doi)); if (!c.oh.some(Boolean)) delete c.oh; }
    if (!c.hinh) delete c.hinh;
  }
  return hong;
}
export const anhCuaCau = c => [c.hinh, ...(c.oh || [])].filter(laMaAnh);

/** <img> để hiện trên trang / in. lop: 'cau' (ảnh câu hỏi) hoặc 'lc' (ảnh lựa chọn) */
export const anhHTML = (id, lop = 'cau') => ANH[id] ? `<img class="anh-${lop}" src="${ANH[id]}" alt="Ảnh">` : (id ? `<span class="anh-thieu">🖼️ (ảnh đang tải…)</span>` : '');
/** <img> cho tệp Word: có width / height (Word không hiểu max-width) */
export function anhWord(id, rongMax = 420, caoMax = 260) {
  if (!ANH[id]) return '';
  const k = KICH[id] || { w: rongMax, h: caoMax }, r = Math.min(1, rongMax / k.w, caoMax / k.h);
  return `<img src="${ANH[id]}" width="${Math.round(k.w * r)}" height="${Math.round(k.h * r)}">`;
}

/* ----- Google Sheet ----- */
const GOI_MAX = 1400000;
/** Đưa ảnh chưa có trên Sheet lên (thành các gói mới). Trả về danh sách gói đã thêm [{ id, anh: [mã…] }]. */
export async function dayAnh(maCan, daCo, guiGoi) {
  const thieu = [...new Set(maCan)].filter(id => ANH[id] && !daCo.has(id));
  const goi = []; let cur = null, co = 0;
  for (const id of thieu) {
    if (!cur || co + ANH[id].length > GOI_MAX) { cur = { anh: {} }; goi.push(cur); co = 0; }
    cur.anh[id] = ANH[id]; co += ANH[id].length;
  }
  const xong = [];
  for (const g of goi) { const id = await guiGoi(g); xong.push({ id, anh: Object.keys(g.anh) }); }
  return xong;
}
/** Tải các gói có ảnh còn thiếu trên máy */
export async function taiGoi(dsGoi, docGoi) {
  const can = dsGoi.filter(g => g.anh.some(id => !ANH[id]));
  await Promise.all(can.map(async g => {
    try { const nd = await docGoi(g.id); for (const [id, d] of Object.entries((nd && nd.anh) || {})) { ANH[id] = d; ghiMay(id, d); await doKich(id); } } catch (e) {}
  }));
  return can.length;
}
