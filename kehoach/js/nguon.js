// Kế hoạch dạy học – đọc các tài liệu có sẵn trên web Cô Thùy Tin và tìm cái hợp với từng bài.
// Nguồn: Góc trò chơi (thư viện mẫu + bộ có sẵn + bộ của cô), Slide zoom (baigiang/), Phiếu tương tác (phieu.json),
// ClassLive và Tạo slide (Supabase, cùng tài khoản ClassLive – chỉ khi cô đã đăng nhập).
import { boDau } from '../../trochoi/js/chung.js';
import { KHO as KHO_SAN } from '../../trochoi/js/kho.js';

export const NHOM = [
  ['tin3', 'Tin học 3'], ['tin4', 'Tin học 4'], ['tin5', 'Tin học 5'], ['tin6', 'Tin học 6'], ['tin7', 'Tin học 7'], ['tin8', 'Tin học 8'], ['tin9', 'Tin học 9'],
  ['cn3', 'Công nghệ 3'], ['cn4', 'Công nghệ 4'], ['cn5', 'Công nghệ 5'],
  ['scratch', 'Lập trình Scratch'], ['minecraft', 'MakeCode Minecraft'], ['khac', 'Môn khác / chuyên đề khác']];
// + môn, khối cô tự thêm (assets/js/danhmuc.js); giu: mã nhóm đang dùng, luôn có trong danh sách
const DMUC = window.DanhMuc;
export const dsNhom = (...giu) => { const r = NHOM.concat(DMUC.nhom().map(g => [g.id, g.ten])); giu.forEach(id => { if (id && !r.some(n => n[0] === id) && DMUC.tenId(id)) r.push([id, DMUC.tenId(id)]); }); return r; };
export const tenNhom = id => (NHOM.find(n => n[0] === id) || [, DMUC.tenId(id)])[1];

export const TRO = [
  { id: 'nghieng', ten: 'Nghiêng đầu chọn đáp án', icon: '🙆' }, { id: 'timtu', ten: 'Tìm từ khoá', icon: '🔎' },
  { id: 'ochu', ten: 'Ô chữ bí mật', icon: '🧩' }, { id: 'duoihinh', ten: 'Đuổi hình bắt chữ', icon: '🖼️' },
  { id: 'latthe', ten: 'Lật thẻ tìm cặp', icon: '🃏' }, { id: 'sapxep', ten: 'Sắp xếp các bước', icon: '🪜' },
  { id: 'matthu', ten: 'Giải mật thư', icon: '🔐' }, { id: 'bienmat', ten: 'Hình nào biến mất?', icon: '🫥' },
  { id: 'cobao', ten: 'Cô bảo', icon: '🗣️' }, { id: 'mauchu', ten: 'Màu hay chữ?', icon: '🎨', khongBo: true },
  { id: 'tinhnham', ten: 'Tính nhẩm tiếp sức', icon: '🧮', khongBo: true }];
const tro = id => TRO.find(t => t.id === id) || { ten: id, icon: '🎮' };

/** "Tin học – Scratch lớp 3" → ['scratch','tin3'] */
export function nhomCua(mon) {
  const k = boDau(mon).toLowerCase(), r = new Set();
  if (k.includes('scratch')) r.add('scratch');
  if (k.includes('minecraft')) r.add('minecraft');
  const so = [...k.matchAll(/(\d)/g)].map(m => +m[1]).filter(n => n >= 3 && n <= 9);
  DMUC.nhom().filter(g => k === boDau(g.ten).toLowerCase()).forEach(g => r.add(g.id));
  if (k.includes('cong nghe')) so.filter(n => n <= 5).forEach(n => r.add('cn' + n));
  else if (k.includes('tin hoc') || /scratch/.test(k)) so.forEach(n => r.add('tin' + n));
  if (k.includes('thcs') && !so.length) ['tin6', 'tin7', 'tin8', 'tin9'].forEach(n => r.add(n));
  return [...r];
}

/** Số bài / tiết nhắc trong tên: "Bài 1–4: …" → [1,2,3,4]; "Tiết 9" → [9] */
export function soBai(t) {
  const k = boDau(t).toLowerCase(), r = new Set();
  for (const m of k.matchAll(/\b(?:bai|tiet)\s*(\d{1,2})[a-z]?((?:\s*(?:[,–-]|va)\s*\d{1,2}[a-z]?)*)/g)) {
    let truoc = +m[1]; r.add(truoc);
    for (const p of m[2].matchAll(/([,–-]|va)\s*(\d{1,2})/g)) {
      const n = +p[2];
      if (p[1] === '–' || p[1] === '-') for (let i = truoc + 1; i <= n && i - truoc < 30; i++) r.add(i); else r.add(n);
      truoc = n;
    }
  }
  return [...r];
}
const BO_QUA = new Set('bai tiet cua cho voi cac nhung mot trong tren duoi va la de khi thi nao gi em hoc phan tap luyen on'.split(' '));
const tu = t => new Set(boDau(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(w => w.length > 1 && !BO_QUA.has(w) && !/^\d+$/.test(w)));
function giong(a, b) {
  const A = tu(a), B = tu(b); if (!A.size || !B.size) return 0;
  let c = 0; A.forEach(w => B.has(w) && c++);
  return c / Math.min(A.size, B.size);
}
/** Điểm hợp giữa kế hoạch (nhóm, tên bài) và một tài liệu { nhom:[], ten } */
export function diemHop(kh, x) {
  if (kh.nhom && kh.nhom !== 'khac' && x.nhom && x.nhom.length && !x.nhom.includes(kh.nhom)) return 0;
  const a = soBai(kh.ten), b = soBai(x.ten), g = giong(kh.ten, x.ten);
  let d = g * 6;
  if (a.length && b.length) d += a.some(n => b.includes(n)) ? 8 + (b.length === 1 ? 2 : 0) : -6;
  if (x.nhom && x.nhom.includes(kh.nhom)) d += 1;
  // bài ClassLive làm từ đúng bộ SlideBox đã gắn trong kế hoạch → chắc chắn hợp
  if (x.sbRef && (kh.tl && kh.tl.slide || []).some(i => [x.sbRef, 'sb:' + x.sbRef, 'sbm:' + x.sbRef].includes(i.ref))) d += 20;
  return d;
}
export const goiY = (kh, ds, n = 3, nguong = 5) => ds.map(x => ({ x, d: diemHop(kh, x) })).filter(o => o.d >= nguong).sort((p, q) => q.d - p.d).slice(0, n).map(o => o.x);

/* ===================== Tải các nguồn ===================== */
const cache = {};
/** Quên dữ liệu đã tải để đọc lại (cô vừa thêm bài ở ClassLive / SlideBox / Tạo slide trong thẻ khác) */
export const quenCache = (...ks) => (ks.length ? ks : Object.keys(cache)).forEach(k => delete cache[k]);
const mot = (k, f) => cache[k] || (cache[k] = f().catch(e => { delete cache[k]; throw e; }));
const docJS = t => JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1));

/** Slide zoom: mọi bài trong baigiang/ */
export const taiZoom = () => mot('zoom', async () => {
  const ds = await fetch('../baigiang/ds.json', { cache: 'no-cache' }).then(r => r.json());
  const out = [];
  await Promise.all(ds.map(async app => {
    const nhom = nhomCua(app.mon || app.ten);
    if (!app.ds) { out.push({ loai: 'zoom', ref: app.link, ten: app.ten, nhom, nhan: app.mon, url: '../baigiang/' + app.link, ic: app.ic }); return; }
    try {
      const list = docJS(await fetch('../baigiang/' + app.ds, { cache: 'no-cache' }).then(r => r.text()));
      list.forEach(x => out.push({ loai: 'zoom', ref: app.link + x.key, ten: x.title || x.en || x.key, nhom, nhan: app.ten, url: '../baigiang/' + app.link + x.key + '/', ic: x.ic || app.ic }));
    } catch (e) { out.push({ loai: 'zoom', ref: app.link, ten: app.ten, nhom, nhan: app.mon, url: '../baigiang/' + app.link, ic: app.ic }); }
  }));
  return out;
});

/** Phiếu tương tác */
export const taiPhieu = () => mot('phieu', async () => {
  const ds = await fetch('../phieu.json', { cache: 'no-cache' }).then(r => r.json());
  return ds.map(p => ({ loai: 'phieu', ref: p.link, ten: p.ten, nhom: nhomCua(p.mon), nhan: p.mon, url: '../' + p.link, them: p.soCau ? p.soCau + ' câu' : '' }));
});

/** Trò chơi: thư viện mẫu theo khối + bộ có sẵn + bộ cô soạn (Google Sheet) */
export const taiTroChoi = (urlGS) => mot('tro', async () => {
  const out = [];
  TRO.filter(t => t.khongBo).forEach(t => out.push({ loai: 'tro', ref: t.id, tro: t.id, ten: t.ten, nhom: [], nhan: 'Trò chơi (không cần bộ câu)', url: '../trochoi/#/tro/' + t.id, ic: t.icon }));
  Object.entries(KHO_SAN).forEach(([id, ds]) => ds.forEach(b => out.push(boTro(id, b, 'Bộ có sẵn'))));
  const muc = await fetch('../trochoi/kho/muc.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({ tro: {} }));
  await Promise.all(Object.keys(muc.tro || {}).map(id => fetch('../trochoi/kho/' + id + '.json', { cache: 'no-cache' }).then(r => r.json())
    .then(ds => ds.forEach(b => out.push(boTro(id, b, 'Thư viện')))).catch(() => {})));
  try {
    const d = await fetch(urlGS + '?action=nddoc', { cache: 'no-store' }).then(r => r.json());
    (d.bo || []).filter(b => TRO.some(t => t.id === b.tro)).forEach(b => out.push(boTro(b.tro, { id: b.id, ten: b.ten, nhom: (b.nd && b.nd._nhom) || [] }, 'Bộ của cô')));
  } catch (e) { /* chưa đọc được Google Sheet: vẫn dùng thư viện */ }
  return out;
});
function boTro(id, b, nguon) {
  const t = tro(id);
  return { loai: 'tro', ref: id + '/' + b.id, tro: id, ten: b.ten, tenHien: t.ten + ': ' + b.ten, nhom: [].concat(b.nhom || []), nhan: t.ten + ' • ' + nguon, url: '../trochoi/#/tro/' + id + '/' + encodeURIComponent(b.id), ic: t.icon };
}

/** SlideBox: bộ slide có sẵn mỗi bài + bài cô tự lưu vào SlideBox trên máy này (bài lưu trên mạng đọc ở taiSlide) */
export const taiSlideBox = () => mot('slidebox', async () => {
  const ds = await fetch('../slidebox/kho/ds.json', { cache: 'no-cache' }).then(r => r.json());
  const out = [];
  ds.nhom.forEach(n => n.bai.forEach(b => out.push({ loai: 'slidebox', ref: 'sb:' + b.id, ten: b.title, nhom: [n.id], nhan: 'SlideBox • ' + n.ten + ' • ' + b.so + ' slide', url: '../slidebox/#' + b.id, ic: '📦' })));
  try { JSON.parse(localStorage.getItem('slidebox_cuaco') || '[]').forEach(x => out.push({ loai: 'slidebox', ref: 'sbm:' + x.k, ten: x.title, nhom: [x.nhom], nhan: 'SlideBox • Bài cô tự tạo (trên máy này)', url: '../slidebox/?nhom=' + x.nhom + '#cuaco-' + x.k, ic: '🪄' })); } catch (e) { }
  return out;
});

/* ===================== Supabase (ClassLive, Tạo slide) ===================== */
let sbP = null;
export function supabase() {
  if (!sbP) sbP = (async () => {
    const CFG = window.CLASSLIVE || {};
    if (!CFG.url || !CFG.anonKey) throw new Error('Chưa cấu hình ClassLive');
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    return createClient(CFG.url, CFG.anonKey);
  })().catch(e => { sbP = null; throw e; });
  return sbP;
}
export async function nguoiDungCL() {
  try { const sb = await supabase(); const { data } = await sb.auth.getSession(); return data.session ? data.session.user : null; } catch (e) { return null; }
}
export async function dangNhapCL(email, mk) {
  const sb = await supabase();
  const { data, error } = await sb.auth.signInWithPassword({ email: String(email).trim(), password: mk });
  if (error) throw new Error(/invalid/i.test(error.message) ? 'Email hoặc mật khẩu chưa đúng.' : error.message);
  delete cache.cl; delete cache.slide;
  return data.user;
}
export async function dangXuatCL() { const sb = await supabase(); await sb.auth.signOut(); delete cache.cl; delete cache.slide; }

/** Bài giảng ClassLive của cô, kèm số lần đã trình chiếu */
export const taiClassLive = () => mot('cl', async () => {
  const u = await nguoiDungCL(); if (!u) return null;
  const sb = await supabase();
  const { data: ls, error } = await sb.from('lectures').select('id,title,items,updated_at').order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  const { data: ss } = await sb.from('sessions').select('lecture_id,created_at').order('created_at', { ascending: false }).limit(1000);
  const lan = {};
  (ss || []).forEach(s => { if (s.lecture_id) (lan[s.lecture_id] = lan[s.lecture_id] || []).push(s.created_at); });
  const an = window.ThungRac ? await window.ThungRac.idAn('cl-bai').catch(() => new Set()) : new Set();   // bài đang nằm trong Thùng rác
  return (ls || []).filter(l => !an.has(l.id)).map(l => {
    const items = l.items || [], q = items.filter(i => i.type === 'quiz').length, sb = (items.find(i => i.sb) || {}).sb;
    // bài tạo từ SlideBox: xếp theo môn – lớp và tên bài SlideBox gốc để tự gắn đúng kế hoạch
    return { loai: 'classlive', ref: l.id, ten: sb && sb.ten ? sb.ten + ' ' + l.title : l.title, tenHien: l.title, sbRef: sb && sb.ref, nhom: sb && sb.nhom ? [sb.nhom] : [], url: '../classlive/#/gv/batdau/' + l.id, url2: '../classlive/#/gv/bai/' + l.id,
      nhan: items.length + ' slide' + (q ? ' • ' + q + ' câu hỏi' : ''), lan: (lan[l.id] || []).length };
  });
});

/** Bài trong Tạo slide (mục Bài đang làm) */
export const taiSlide = () => mot('slide', async () => {
  const u = await nguoiDungCL(); if (!u) return null;
  const sb = await supabase();
  let { data, error } = await sb.from('ts_decks').select('id,title,so_slide,updated_at,sb:deck->slidebox').eq('owner', u.id).not('nguon', 'in', '(cauhinh-thumuc,daoscratch-hs,thungrac)').order('updated_at', { ascending: false }).limit(300);
  if (error) ({ data, error } = await sb.from('ts_decks').select('id,title,so_slide,updated_at').eq('owner', u.id).not('nguon', 'in', '(cauhinh-thumuc,daoscratch-hs,thungrac)').order('updated_at', { ascending: false }).limit(300));
  if (error) return [];
  // bài đã "Lưu vào SlideBox": mở trong SlideBox, xếp đúng môn – lớp
  return (data || []).map(d => d.sb && d.sb.nhom
    ? { loai: 'slidebox', ref: d.id, ten: d.sb.ten || d.title, nhom: [d.sb.nhom], url: '../slidebox/?nhom=' + d.sb.nhom + '#cuaco-' + d.id, url2: '../taoslide/?bai=' + d.id, nhan: 'SlideBox • ' + (d.sb.loai === 'video' ? 'Video' : d.sb.loai === 'gs' ? 'Google Slides' : d.sb.loai === 'pptx' ? 'PowerPoint cô tải lên • ' + d.so_slide + ' slide' : 'Bài cô tự tạo • ' + d.so_slide + ' slide'), ic: d.sb.loai === 'video' ? '🎬' : '🪄' }
    : { loai: 'slide', ref: d.id, ten: d.title, nhom: [], url: '../taoslide/?bai=' + d.id, nhan: d.so_slide + ' slide • Tạo slide' });
});

/** Tải tệp của cô lên kho tệp ClassLive (thư mục riêng của cô), trả về link mở được */
export async function taiTepLen(file) {
  const u = await nguoiDungCL(); if (!u) throw new Error('Cô đăng nhập tài khoản ClassLive trước nhé.');
  const sb = await supabase();
  const ten = boDau(file.name).replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(-80) || 'tep';
  const path = `${u.id}/kehoach/${Date.now().toString(36)}-${ten}`;
  const { error } = await sb.storage.from('slides').upload(path, file, { contentType: file.type || 'application/octet-stream', cacheControl: '31536000' });
  if (error) throw new Error(/exceed|too large|size/i.test(error.message) ? 'Tệp quá lớn (tối đa khoảng 50 MB). Cô đưa tệp lên Google Drive rồi dán link nhé.' : error.message);
  return sb.storage.from('slides').getPublicUrl(path).data.publicUrl;
}
