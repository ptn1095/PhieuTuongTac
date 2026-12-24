// Ngân hàng câu hỏi – đọc câu hỏi từ Excel, Word, PDF hoặc chữ dán (chạy ngay trên trình duyệt, không gọi AI).
// Các hàm đọc chữ / đọc dòng không cần trình duyệt, nên công cụ dựng kho (tools/build_nganhang.mjs) dùng chung.
//
// Một câu hỏi: { id, mon, khoi, bai, muc: 'B'|'H'|'V', loai: 'tn'|'ds'|'dien'|'ghep', q, o, a, y, da, cap, why }
//   tn   trắc nghiệm: o = các lựa chọn, a = vị trí lựa chọn đúng (0 = A)
//   ds   đúng / sai : y = [{ t: ý, d: true|false }] (một ý thì t = '' và câu hỏi chính là nhận định)
//   dien điền từ / trả lời ngắn: da = [[cách viết 1, cách viết 2…] cho chỗ trống 1, […] chỗ trống 2…]
//   ghep ghép cặp   : cap = [[vế trái, vế phải]…]
// Ảnh (không bắt buộc): hinh = ảnh của câu hỏi; oh = ảnh của từng lựa chọn trắc nghiệm (cùng vị trí với o).
//   Trên trang là mã ảnh ('a…', xem anh.js); lúc vừa đọc từ Word là dataURL.

export const MUC = { B: 'Biết', H: 'Hiểu', V: 'Vận dụng' };
export const MUC_TH = { B: 'Mức 1', H: 'Mức 2', V: 'Mức 3' };
export const LOAI = { tn: 'Trắc nghiệm', ds: 'Đúng / Sai', dien: 'Điền từ', ghep: 'Ghép cặp' };
export const MON = ['Tin học', 'Công nghệ'];
export const KHOI = ['3', '4', '5', '6', '7', '8', '9'];
export const LET = 'ABCDEFGH';

export const boDau = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
export const bo = s => boDau(s).toLowerCase().replace(/\s+/g, ' ').trim();
export const sach = s => String(s ?? '').replace(/ /g, ' ').replace(/[ \t]+/g, ' ').trim();
export const boThe = s => String(s ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

/** Mã câu cố định (để ⭐, ẩn, sửa vẫn nhớ khi kho được dựng lại) */
export function maCau(...p) {
  let h1 = 0x811c9dc5, h2 = 0x1234567;
  for (const ch of bo(p.join('|'))) { const c = ch.codePointAt(0); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822519) + 7; }
  return ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)).slice(0, 12);
}

export function docMuc(s) {
  const b = bo(s);
  if (!b) return null;
  if (/van dung|muc 3|^3$|^v$|^vd$/.test(b)) return 'V';
  if (/hieu|muc 2|ket noi|^2$|^h$|^th$/.test(b)) return 'H';
  if (/biet|muc 1|^1$|^b$|^nb$/.test(b)) return 'B';
  return null;
}
export function docLoai(s) {
  const b = bo(s);
  if (!b) return null;
  if (/dung\s*\/?\s*sai|^d\s*\/\s*s$|^ds$|dung sai/.test(b)) return 'ds';
  if (/ghep|noi/.test(b)) return 'ghep';
  if (/dien|tra loi ngan|khuyet|tu luan ngan/.test(b)) return 'dien';
  if (/trac nghiem|nhieu lua chon|abcd|^tn$/.test(b)) return 'tn';
  return null;
}
// Môn, khối cô tự thêm (assets/js/danhmuc.js) – công cụ dựng kho không có nên để trống
const monThem = () => globalThis.DanhMuc ? globalThis.DanhMuc.dsMon().filter(m => !MON.includes(m)) : [];
const khoiThem = () => globalThis.DanhMuc ? globalThis.DanhMuc.khoiThem() : [];
export function docMon(s) {
  const b = bo(s);
  if (!/^(tin hoc|cong nghe)( \d|$)/.test(b)) {
    const m = monThem().sort((x, y) => y.length - x.length).find(x => b === bo(x) || b.startsWith(bo(x) + ' ')); if (m) return m;
  }
  if (/cong nghe|^cn/.test(b)) return 'Công nghệ';
  if (/tin/.test(b)) return 'Tin học';
  return null;
}
export function docKhoi(s) {
  const k = bo(s).replace(/^(khoi|lop) /, ''), them = khoiThem().find(x => bo(x) === k || (/^\d+$/.test(x) && k.split(/\D+/).includes(x))); if (them) return them;
  if (/chuyen de|doi tuyen|^cd$/.test(bo(s))) return 'cd';
  const m = String(s ?? '').match(/[3-9]/); return m ? m[0] : null;
}

/** Đoán mức độ khi nguồn không ghi (câu gom từ bài giảng, phiếu) */
export function doanMuc(q) {
  const b = bo(q);
  if (/em (nen|se|can|phai) |em lam gi|em xu li|tinh huong|neu em|truong hop nao|ket qua (cua|la)|cong thuc nao|=\w+\(|in ra|chuong trinh .* (hien|noi)|bao nhieu lan|gia tri cua|sap xep .* thu tu/.test(b)) return 'V';
  if (/vi sao|tai sao|de lam gi|nham muc dich|y nghia|loi ich|tac dung|khac nhau|giong nhau|vai tro|nhan dinh nao dung|phat bieu nao (dung|sai)|dieu gi se|nao (dung|sai) nhat|giai thich/.test(b)) return 'H';
  return 'B';
}

const DA_DUNG = /^(d|dung|true|x|co|yes|đ)$/i, DA_SAI = /^(s|sai|false|khong|no)$/i;
const laDung = v => { const b = bo(v).replace(/[().]/g, ''); return DA_DUNG.test(b) ? true : DA_SAI.test(b) ? false : null; };

/* ================= Kiểm tra một câu ================= */
export function loiCau(c) {
  const p = [];
  if (!c.q && !c.hinh && !(c.loai === 'ds' && c.y && c.y.some(x => x.t))) p.push('thiếu nội dung câu hỏi');
  if (c.loai === 'tn') {
    const coLC = i => !!(sach((c.o || [])[i]) || (c.oh && c.oh[i]));
    const n = (c.o || []).filter((x, i) => coLC(i)).length;
    if (n < 2) p.push(`mới có ${n} lựa chọn`);
    if (c.a == null || c.a < 0 || !coLC(c.a)) p.push('chưa đánh dấu đáp án đúng');
  } else if (c.loai === 'ds') {
    if (!c.y || !c.y.length) p.push('chưa có ý Đúng / Sai');
    else if (c.y.some(x => x.d !== true && x.d !== false)) p.push('có ý chưa ghi Đúng hay Sai');
  } else if (c.loai === 'dien') {
    if (!c.da || !c.da.length || c.da.some(x => !x.length || !x[0])) p.push('chưa có đáp án');
    const n = soCho(c.q);
    if (n > 1 && c.da && c.da.length !== n) p.push(`có ${n} chỗ trống nhưng ${c.da.length} đáp án`);
  } else if (c.loai === 'ghep') {
    if (!c.cap || c.cap.length < 2) p.push('cần ít nhất 2 cặp');
    else if (c.cap.some(x => !x[0] || !x[1])) p.push('có cặp thiếu vế');
  } else p.push('chưa rõ dạng câu hỏi');
  if (!c.mon) p.push('thiếu môn');
  if (!c.khoi) p.push('thiếu khối');
  return p;
}
export const CHO = /_{3,}|…{2,}|\.{4,}|…\.{2,}/g;
export const soCho = q => (String(q || '').match(CHO) || []).length;

/* ================= Excel / CSV: mỗi dòng một câu ================= */
// Môn | Khối | Bài | Mức độ | Dạng | Câu hỏi | A | B | C | D | (E | F) | Đáp án | Giải thích
export function tuDong(rows, md = {}) {
  rows = rows.map(r => (r || []).map(x => sach(x)));
  const hi = rows.findIndex(r => r.some(c => /^(cau hoi|noi dung( cau hoi)?)$/.test(bo(c))));
  const H = hi >= 0 ? rows[hi].map(bo) : [];
  const f = re => H.findIndex(h => re.test(h));
  let col;
  if (hi >= 0) {
    col = { mon: f(/^mon/), khoi: f(/^(khoi|lop)/), bai: f(/^(bai|chu de|ten bai)/), muc: f(/^muc/), loai: f(/^(dang|loai)/),
      q: f(/^(cau hoi|noi dung)/), da: f(/^(dap an|da$)/), why: f(/giai thich|loi giai|huong dan/), o: [] };
    for (const L of 'abcdefgh') { const i = H.findIndex(h => new RegExp('^(lua chon |phuong an |y |cap )?' + L + '$').test(h)); if (i >= 0) col.o.push(i); }
  } else {   // không có dòng tiêu đề: theo đúng thứ tự cột của tệp mẫu
    col = { mon: 0, khoi: 1, bai: 2, muc: 3, loai: 4, q: 5, o: [6, 7, 8, 9], da: 10, why: 11 };
  }
  const out = [];
  rows.slice(hi + 1).forEach((r, k) => {
    const g = i => i >= 0 ? r[i] || '' : '';
    const q = g(col.q), o = col.o.map(g);
    if (!q && o.every(x => !x)) return;
    const c = taoCau({
      mon: docMon(g(col.mon)) || md.mon || '', khoi: docKhoi(g(col.khoi)) || md.khoi || '', bai: g(col.bai) || md.bai || '',
      muc: docMuc(g(col.muc)) || md.muc || null, loai: docLoai(g(col.loai)), q, o, daChu: g(col.da), why: g(col.why)
    });
    c.dong = 'dòng ' + (hi + k + 2);
    out.push(c);
  });
  return out;
}

// dựng câu từ các phần đã tách (dùng chung cho Excel và Word)
function taoCau({ mon, khoi, bai, muc, loai, q, o = [], daChu = '', why = '', y, cap, a = null, hinh = null, oh = null }) {
  o = Array.from({ length: Math.max(o.length, oh ? oh.length : 0) }, (_, i) => sach(o[i])); const coO = o.filter((x, i) => x || (oh && oh[i]));
  const da = sach(daChu);
  // đoán dạng khi không ghi
  if (!loai) {
    if (cap && cap.length) loai = 'ghep';
    else if (y && y.length) loai = 'ds';
    else if (coO.length && !oh && coO.every(x => /\s(=|→|->|⇒)\s/.test(x))) loai = 'ghep';
    else if (coO.length >= 2) loai = 'tn';
    else if (laDung(da) != null || /^([a-h]\s*[-:.)]?\s*[đds]\b[,;\s]*)+$/i.test(bo(da))) loai = 'ds';
    else loai = 'dien';
  }
  const c = { mon, khoi, bai: sach(bai), muc: muc || doanMuc(q), loai, q: sach(q), why: sach(why) };
  if (hinh) c.hinh = hinh;
  if (loai === 'tn') {
    // bỏ ô trống ở cuối, giữ thứ tự A, B, C…
    while (o.length && !o[o.length - 1] && !(oh && oh[o.length - 1])) o.pop();
    c.o = o; c.a = a;
    if (oh && oh.some(Boolean)) c.oh = o.map((_, i) => oh[i] || '');
    if (c.a == null && da) {
      const m = da.match(/^\(?([A-Ha-h])\)?[.)]?$/);
      if (m) c.a = LET.indexOf(m[1].toUpperCase());
      else if (/^[1-8]$/.test(da)) c.a = +da - 1;
      else { const i = o.findIndex(x => bo(x) === bo(da)); c.a = i >= 0 ? i : null; }
    }
  } else if (loai === 'ds') {
    if (y && y.length) c.y = y;
    else if (coO.length) c.y = coO.map(t => ({ t, d: null }));
    else c.y = [{ t: '', d: null }];
    // ý có ghi (Đ)/(S) ở cuối
    c.y.forEach(x => { const m = x.t.match(/\s*[([]\s*(đúng|sai|đ|s)\s*[)\]]\s*$/i); if (m) { x.t = x.t.slice(0, m.index).trim(); x.d = laDung(m[1]); } });
    if (da) {
      const tung = [...da.matchAll(/([a-h])\s*[-:.)]?\s*(đúng|sai|đ|s)(?![\p{L}])/giu)];
      if (tung.length && c.y.length > 1) tung.forEach(m => { const i = 'abcdefgh'.indexOf(m[1].toLowerCase()); if (c.y[i]) c.y[i].d = laDung(m[2]); });
      else {
        const ds = da.split(/[,;\s]+/).map(laDung).filter(v => v != null);
        if (ds.length === c.y.length) c.y.forEach((x, i) => x.d = ds[i]);
        else if (c.y.length === 1 && ds.length) c.y[0].d = ds[0];
      }
    }
  } else if (loai === 'dien') {
    c.da = da ? da.split(/\s*;\s*|\s*\n\s*/).map(p => p.replace(/^\(?\d+\)\s*[:.]?\s*/, '').split(/\s*\|\s*|\s+\/\s+/).map(sach).filter(Boolean)).filter(x => x.length) : [];
  } else if (loai === 'ghep') {
    c.cap = cap && cap.length ? cap : coO.map(x => x.split(/\s+(?:=|→|->|⇒)\s+|\s*=\s*/)).filter(x => x.length >= 2).map(x => [sach(x[0]), sach(x.slice(1).join(' = '))]);
    if (!c.cap.length && da) c.cap = da.split(/\s*[;\n]\s*/).map(x => x.split(/\s*(?:=|→|->)\s*/)).filter(x => x.length >= 2).map(x => [sach(x[0]), sach(x[1])]);
  }
  return c;
}

/* ================= Word / PDF / chữ dán ================= */
// paras: [{ t: chữ của đoạn, mark: phần lựa chọn được in đậm / gạch chân }]
// Dòng bối cảnh (áp cho các câu sau): "Môn: Tin học", "Khối: 3" (hoặc Lớp), "Bài: …", "Mức độ: Biết" hoặc dòng tiêu đề "I. NHẬN BIẾT".
// Câu: "Câu 1. …" hoặc "Câu 1 (Đúng/Sai) [Hiểu]: …"; lựa chọn "A. …" (đáp án: "Đáp án: B", dấu * trước chữ cái, in đậm/gạch chân);
// Đúng/Sai: các ý "a) … (Đ)" hoặc "Đáp án: a-Đ, b-S"; Điền từ: "Đáp án: bàn phím | ban phim; chuột"; Ghép cặp: "Bàn phím = Gõ chữ".
export function tuChu(paras, md = {}) {
  if (typeof paras === 'string') paras = paras.split(/\r?\n/).map(t => ({ t }));
  const out = [], bc = { mon: md.mon || '', khoi: md.khoi || '', bai: md.bai || '', muc: md.muc || null };
  let cur = null, last = null;
  const QRE = /^(?:câu|cau|question)\s*(\d+)\s*((?:[([][^)\]]*[)\]]\s*)*)[.:)\-–]?\s*(.*)$/i, NRE = /^(\d+)\s*[.)]\s+(.*)$/;
  const YRE = /^([a-h])\s*\)\s*(.*)$/i;
  const xong = () => {
    if (!cur) return;
    if (cur.a == null && cur.marks.length === 1) cur.a = cur.marks[0];
    const c = taoCau({ ...cur.bc, muc: cur.muc || cur.bc.muc, loai: cur.loai, q: cur.q, o: cur.o, daChu: cur.da, why: cur.why, y: cur.y.length ? cur.y : null, cap: cur.cap, a: cur.a, hinh: cur.hinh, oh: cur.oh });
    c.dong = cur.dong; out.push(c); cur = null;
  };
  for (const p of paras) {
    const t = sach(p.t), anh = p.anh && p.anh[0];
    let m;
    if (!t) {   // đoạn chỉ có ảnh: ảnh của lựa chọn vừa viết, hoặc ảnh của câu hỏi
      if (anh && cur) { if (last === 'o' && cur.o.length) (cur.oh = cur.oh || [])[cur.o.length - 1] = anh; else if (!cur.hinh) cur.hinh = anh; }
      continue;
    }
    // dòng bối cảnh: có thể nhiều mục trên một dòng, cách nhau bởi |
    const phan = t.split(/\s*\|\s*/), nhan = phan.map(x => x.match(/^(môn|mon|khối|khoi|lớp|lop|bài|bai|chủ đề|chu de|mức độ|muc do|mức|muc)\s*[:：]\s*(.+)$/i));
    if (nhan.every(Boolean)) {
      xong();
      nhan.forEach(([, k, v]) => {
        const kb = bo(k);
        if (kb === 'mon') bc.mon = docMon(v) || bc.mon;
        else if (kb === 'khoi' || kb === 'lop') { bc.khoi = docKhoi(v) || bc.khoi; const mm = docMon(v); if (mm) bc.mon = mm; }
        else if (kb.startsWith('muc')) bc.muc = docMuc(v) || bc.muc;
        else bc.bai = sach(v);
      });
      continue;
    }
    // dòng tiêu đề mức độ: "I. NHẬN BIẾT", "Phần 2 – Thông hiểu", "MỨC 3"
    if (t.length < 40 && /^((phan|muc)?\s*[ivx\d]+\s*[.:\-–)]\s*)?(nhan biet|biet|thong hieu|hieu|van dung( cao)?|muc [123])\s*(\(.*\))?$/.test(bo(t))) { xong(); bc.muc = docMuc(t); continue; }
    if ((m = t.match(QRE)) || ((!cur || cur.o.length >= 2 && (cur.a != null || cur.da)) && (m = t.match(NRE)))) {
      xong();
      const the = m.length > 3 ? m[2] : '', rest = m.length > 3 ? m[3] : m[2];
      cur = { bc: { ...bc }, q: '', o: [], a: null, da: '', why: '', y: [], cap: [], marks: [], loai: null, muc: null, dong: 'câu ' + m[1], hinh: anh || null, oh: null };
      (the.match(/[([][^)\]]*[)\]]/g) || []).forEach(x => { const s = x.slice(1, -1); cur.loai = docLoai(s) || cur.loai; cur.muc = docMuc(s) || cur.muc; });
      const s = tachLC(rest);
      if (s.opts.length >= 2) { cur.q = s.pre; themLC(cur, s.opts, p.mark); last = 'o'; } else { cur.q = rest; last = 'q'; }
      continue;
    }
    if (!cur) continue;   // lời dẫn trước câu 1
    if (/^\(.*\)$/.test(t) && t.length > 25) continue;   // dòng ghi chú trong ngoặc (hướng dẫn của tệp mẫu)
    if ((m = t.match(/^(?:đáp án|dap an|đa|da|trả lời|tra loi)\s*(?:đúng|dung)?\s*[:.\-–]\s*(.*)$/i))) { cur.da = (cur.da ? cur.da + '; ' : '') + m[1]; last = 'da'; continue; }
    if ((m = t.match(/^(?:giải thích|giai thich|lời giải|loi giai|hướng dẫn|huong dan)\s*[:.\-–]\s*(.*)$/i))) { cur.why = m[1]; last = 'gt'; continue; }
    if ((m = t.match(/^(?:mức độ|muc do|mức|muc)\s*[:：]\s*(.+)$/i))) { cur.muc = docMuc(m[1]) || cur.muc; continue; }
    if ((m = t.match(/^(?:dạng|dang|loại|loai)\s*[:：]\s*(.+)$/i))) { cur.loai = docLoai(m[1]) || cur.loai; continue; }
    // lựa chọn có ảnh: "A." (hoặc "A. chữ") kèm ảnh trong cùng đoạn
    if (anh && (m = t.match(/^(\*?)\s*([A-H])\s*[.)]\s*(.*)$/))) {
      const i = LET.indexOf(m[2]); cur.o[i] = m[3].replace(/\*\s*$/, ''); (cur.oh = cur.oh || [])[i] = anh;
      if (m[1] || /\*\s*$/.test(m[3])) cur.a = i; last = 'o'; continue;
    }
    if (anh && !cur.hinh && last !== 'o') cur.hinh = anh;
    const s = tachLC(t);
    if (s.opts.length && !s.pre) { themLC(cur, s.opts, p.mark); last = 'o'; continue; }
    if ((m = t.match(YRE)) && !cur.o.length) { cur.y.push({ t: m[2], d: null }); last = 'y'; continue; }
    if ((m = t.match(/^(.+?)\s+(?:=|→|->|⇒)\s+(.+)$/)) && !cur.o.length && (cur.loai === 'ghep' || cur.cap.length || !cur.loai)) {
      if (cur.loai === 'ghep' || cur.loai == null) { cur.cap.push([sach(m[1].replace(/^[-–•+]\s*/, '')), sach(m[2])]); last = 'cap'; continue; }
    }
    // dòng nối tiếp
    if (last === 'q') cur.q += ' ' + t;
    else if (last === 'o' && cur.o.length) cur.o[cur.o.length - 1] += ' ' + t;
    else if (last === 'y' && cur.y.length) cur.y[cur.y.length - 1].t += ' ' + t;
    else if (last === 'gt') cur.why += ' ' + t;
    else if (last === 'da') cur.da += ' ' + t;
  }
  xong();
  // câu Đúng/Sai chỉ có 1 ý → nhận định là chính câu hỏi; ghép cặp không ghi dạng nhưng có cặp
  return out;

  function tachLC(t) {
    const ORE = /(^|\s)(\*?)\s*([A-H])\s*[.)]\s+/g, idx = []; let m;
    while ((m = ORE.exec(t))) idx.push({ at: m.index + m[1].length, end: ORE.lastIndex, star: !!m[2], L: m[3] });
    const seq = [];
    for (const x of idx) {
      if (!seq.length) { if (x.L === 'A' || x.at === 0) seq.push(x); }
      else if (x.L === LET[LET.indexOf(seq[seq.length - 1].L) + 1]) seq.push(x);
    }
    if (!seq.length) return { pre: t, opts: [] };
    return { pre: t.slice(0, seq[0].at).trim(), opts: seq.map((x, i) => ({ L: x.L, star: x.star, t: t.slice(x.end, i + 1 < seq.length ? seq[i + 1].at : undefined).trim() })) };
  }
  function themLC(c, opts, mark) {
    for (const o of opts) {
      let tx = o.t, st = o.star;
      if (/\*\s*$/.test(tx)) { st = true; tx = tx.replace(/\*\s*$/, ''); }
      const i = LET.indexOf(o.L); if (i < 0) continue;
      c.o[i] = tx;
      if (st) c.a = i;
      if (mark && opts.length === 1) c.marks.push(i);
    }
  }
}

/* ================= Đọc tệp (trình duyệt) ================= */
const VENDOR = new URL('../../classlive/vendor/', import.meta.url).href;
const PDFV = '4.10.38', PDFB = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFV}`;
export const napThuVien = (src, ten) => window[ten] ? Promise.resolve(window[ten]) : new Promise((ok, loi) => {
  const s = document.createElement('script'); s.src = src; s.onload = () => ok(window[ten]); s.onerror = () => loi(new Error('Không tải được bộ đọc tệp. Cô kiểm tra mạng rồi thử lại.')); document.head.append(s);
});
export const napXLSX = () => napThuVien(VENDOR + 'xlsx.mini.min.js', 'XLSX');

export async function docTep(f, md) {
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  if (['xlsx', 'xlsm', 'xls', 'csv', 'ods'].includes(ext)) {
    const X = await napXLSX();
    const wb = X.read(await f.arrayBuffer(), { type: 'array' });
    const ten = wb.SheetNames.find(n => /cau hoi|ngan hang/.test(bo(n))) || wb.SheetNames[0];
    return tuDong(X.utils.sheet_to_json(wb.Sheets[ten], { header: 1, raw: false, defval: '' }), md);
  }
  if (ext === 'docx') {
    const M = await napThuVien(VENDOR + 'mammoth.browser.min.js', 'mammoth');
    const r = await M.convertToHtml({ arrayBuffer: await f.arrayBuffer() }, { styleMap: ['u => u'] });
    return tuChu(doanHTML(r.value), md);
  }
  if (ext === 'pdf') return tuChu(await chuPDF(f), md);
  if (ext === 'txt') return tuChu(await f.text(), md);
  if (ext === 'doc') throw new Error('Tệp .doc đời cũ chưa đọc được. Cô mở bằng Word rồi chọn Lưu thành → .docx nhé.');
  throw new Error('Máy chỉ đọc được tệp Excel (.xlsx, .csv), Word (.docx) hoặc PDF.');
}

// HTML (từ Word) → đoạn; bảng 2 cột → "trái = phải" (để soạn câu ghép cặp bằng bảng)
export function doanHTML(html) {
  const d = document.createElement('div'); d.innerHTML = html; const out = [];
  const duyet = el => {
    for (const e of el.children) {
      if (e.tagName === 'TABLE') {
        e.querySelectorAll('tr').forEach(tr => {
          const td = [...tr.children].map(x => sach(x.textContent));
          if (td.length === 2 && td[0] && td[1]) out.push({ t: td[0] + ' = ' + td[1] });
          else td.filter(Boolean).forEach(t => out.push({ t }));
        });
      } else if (/^(P|LI|H\d)$/.test(e.tagName)) {
        const t = e.textContent || '';
        const dam = [...e.querySelectorAll('strong, b, u')].map(x => x.textContent).join('');
        const than = t.replace(/^\s*\*?\s*[A-H]\s*[.)]\s*/, '');
        const anh = [...e.querySelectorAll('img')].map(i => i.getAttribute('src')).filter(x => /^data:image\//.test(x || ''));
        out.push({ t, mark: !!than.trim() && sach(dam).replace(/^\*?\s*[A-H]\s*[.)]\s*/, '').length >= sach(than).length * .9, ...(anh.length ? { anh } : {}) });
      } else duyet(e);
    }
  };
  duyet(d);
  return out;
}

// PDF có chữ (không phải bản quét): ghép chữ theo dòng
async function chuPDF(f) {
  const lib = await import(`${PDFB}/build/pdf.min.mjs`);
  lib.GlobalWorkerOptions.workerSrc = `${PDFB}/build/pdf.worker.min.mjs`;
  const doc = await lib.getDocument({ data: await f.arrayBuffer(), cMapUrl: `${PDFB}/cmaps/`, cMapPacked: true, standardFontDataUrl: `${PDFB}/standard_fonts/` }).promise;
  const dong = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    let y = null, cur = '';
    for (const it of tc.items) {
      if (!('str' in it)) continue;
      const yy = Math.round(it.transform[5]);
      if (y !== null && Math.abs(yy - y) > 3) { dong.push(cur); cur = ''; }
      cur += it.str;
      if (it.hasEOL) { dong.push(cur); cur = ''; y = null; } else y = yy;
    }
    if (cur) dong.push(cur);
  }
  const chu = dong.map(sach).filter(Boolean);
  if (!chu.length) throw new Error('Tệp PDF này là ảnh chụp/quét nên máy không đọc được chữ. Cô dùng bản Word hoặc PDF xuất từ Word nhé.');
  return chu.map(t => ({ t }));
}
