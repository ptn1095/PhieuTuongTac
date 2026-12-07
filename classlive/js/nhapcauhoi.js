// Tạo bộ câu hỏi trắc nghiệm từ tệp Excel / Word (hoặc dán chữ) – có tệp mẫu cho cô tải về
import { glass, ic, GR } from './icons.js';
import { $, $$, esc, modal, toast, errMsg, LET } from './ui.js';

const VENDOR = new URL('../vendor/', import.meta.url).href, MAU = new URL('../mau/', import.meta.url).href;
const loadScript = (src, name) => window[name] ? Promise.resolve(window[name]) : new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = src; s.onload = () => res(window[name]); s.onerror = () => rej(new Error('Không tải được bộ đọc tệp')); document.head.append(s);
});
const rid = () => Math.random().toString(36).slice(2, 10);
const bo = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();
const clean = s => String(s ?? '').replace(/ /g, ' ').replace(/[ \t]+/g, ' ').trim();

// đáp án: chữ A–D, số 1–4, hoặc chính nội dung lựa chọn
function answerOf(v, o) {
  const s = clean(v); if (!s) return null;
  const m = s.match(/^\(?([A-Da-d])\)?[.)]?$/); if (m) return 'ABCD'.indexOf(m[1].toUpperCase());
  if (/^[1-4]$/.test(s)) return +s - 1;
  const i = o.findIndex(x => bo(x) === bo(s)); return i >= 0 ? i : null;
}

/* ---------- Excel / CSV: mỗi dòng một câu ---------- */
export function fromRows(rows) {
  rows = rows.map(r => (r || []).map(clean));
  let hi = rows.findIndex(r => r.some(c => /cau hoi|noi dung/.test(bo(c))));
  const col = { q: 1, a: 2, b: 3, c: 4, d: 5, da: 6, gt: 7, diem: 8, tg: 9 };
  if (hi >= 0) {
    const H = rows[hi].map(bo), f = re => H.findIndex(h => re.test(h));
    const q = f(/cau hoi|noi dung/); if (q >= 0) col.q = q;
    ['a', 'b', 'c', 'd'].forEach(k => { const i = H.findIndex(h => new RegExp('^(lua chon |phuong an |dap an )?' + k + '$').test(h)); if (i >= 0) col[k] = i; });
    const da = f(/dap an dung|^dap an$|^da$|dap an/); if (da >= 0 && ![col.a, col.b, col.c, col.d].includes(da)) col.da = da;
    const gt = f(/giai thich|loi giai/); col.gt = gt;
    col.diem = f(/^diem/); col.tg = f(/thoi gian|giay/);
  } else {   // không có dòng tiêu đề: đoán theo thứ tự STT | Câu hỏi | A | B | C | D | Đáp án
    hi = -1; if (rows[0] && !/^\d+$/.test(rows[0][0] || '') && rows[0].length >= 6) Object.assign(col, { q: 0, a: 1, b: 2, c: 3, d: 4, da: 5, gt: 6, diem: -1, tg: -1 });
  }
  const out = [];
  rows.slice(hi + 1).forEach((r, k) => {
    const q = r[col.q] || ''; const o = [r[col.a], r[col.b], r[col.c], r[col.d]].map(x => x || '');
    if (!q && o.every(x => !x)) return;
    const it = { id: rid(), type: 'quiz', q, o, a: answerOf(r[col.da], o), why: col.gt >= 0 ? r[col.gt] || '' : '',
      points: +(col.diem >= 0 && r[col.diem]) || 10, time: +(col.tg >= 0 && r[col.tg]) || 30, from: 'nhap', line: 'dòng ' + (hi + k + 2) };
    out.push(it);
  });
  return out;
}

/* ---------- Word / chữ dán: "Câu 1. …", "A. …", "Đáp án: B", "Giải thích: …" ---------- */
// paras: [{ t: chữ của đoạn, mark: cả đoạn in đậm / gạch chân }]
export function fromParas(paras) {
  const out = []; let cur = null, last = null;
  const QRE = /^(?:câu|cau|question)\s*(\d+)\s*[.:)\-–]?\s*(.*)$/i, NRE = /^(\d+)\s*[.)]\s+(.*)$/;
  const ORE = /(^|\s)(\*?)\s*([A-D])\s*[.)]\s+/g;
  const push = () => { if (cur) { finish(cur); out.push(cur); } };
  const finish = c => {
    if (c.a == null && c.marks.length === 1) c.a = c.marks[0];
    c.o = c.o.map(clean); c.q = clean(c.q); c.why = clean(c.why);
  };
  for (const p of paras) {
    const t = clean(p.t); if (!t) continue;
    let m;
    if ((m = t.match(QRE)) || (!cur || cur.o.length >= 4 || cur.a != null) && (m = t.match(NRE))) {
      push(); cur = { id: rid(), type: 'quiz', q: '', o: [], a: null, why: '', points: 10, time: 30, from: 'nhap', line: 'câu ' + m[1], marks: [], star: [] };
      last = 'q'; const rest = m[2] || '';
      if (splitOpts(rest).opts.length >= 2) { const s = splitOpts(rest); cur.q = s.pre; addOpts(cur, s.opts, p.mark); last = 'o'; }
      else cur.q = rest;
      continue;
    }
    if (!cur) continue;   // đoạn giới thiệu trước câu 1: bỏ qua
    if ((m = t.match(/^(?:đáp án|dap an|đa|da)\s*(?:đúng|dung)?\s*[:.\-–]?\s*\(?([A-Da-d])\)?\b/i))) { cur.a = 'ABCD'.indexOf(m[1].toUpperCase()); last = 'da'; continue; }
    if ((m = t.match(/^(?:giải thích|giai thich|lời giải|loi giai|hướng dẫn|huong dan)\s*[:.\-–]\s*(.*)$/i))) { cur.why = m[1]; last = 'gt'; continue; }
    const s = splitOpts(t);
    if (s.opts.length && !s.pre) { addOpts(cur, s.opts, p.mark); last = 'o'; continue; }
    // dòng tiếp theo của câu hỏi / lựa chọn / giải thích
    if (last === 'q') cur.q += ' ' + t;
    else if (last === 'o' && cur.o.length) cur.o[cur.o.length - 1] += ' ' + t;
    else if (last === 'gt') cur.why += ' ' + t;
  }
  push();
  return out.map(c => { const { marks, star, ...it } = c; return it; });

  function splitOpts(t) {
    const idx = []; let m; ORE.lastIndex = 0;
    while ((m = ORE.exec(t))) idx.push({ at: m.index + m[1].length, end: ORE.lastIndex, star: !!m[2], L: m[3] });
    // chỉ nhận khi chữ cái tăng dần A, B, C… (tránh nhầm chữ "A." trong câu)
    const seq = []; for (const x of idx) { const want = seq.length ? 'ABCD'[('ABCD'.indexOf(seq[seq.length - 1].L)) + 1] : null; if (!seq.length ? true : x.L === want) seq.push(x); }
    if (!seq.length || (seq[0].at > 0 && seq[0].L !== 'A')) return { pre: t, opts: [] };
    return { pre: t.slice(0, seq[0].at).trim(), opts: seq.map((x, i) => ({ L: x.L, star: x.star, t: t.slice(x.end, i + 1 < seq.length ? seq[i + 1].at : undefined).trim() })) };
  }
  function addOpts(c, opts, mark) {
    for (const o of opts) {
      let tx = o.t, st = o.star;
      if (/\*\s*$/.test(tx)) { st = true; tx = tx.replace(/\*\s*$/, ''); }
      const i = 'ABCD'.indexOf(o.L); if (i < 0) continue;
      c.o[i] = tx;
      if (st) c.a = i;
      if (mark && opts.length === 1) c.marks.push(i);
    }
  }
}

// lỗi của từng câu (để báo cô sửa)
export function problems(it) {
  const p = [];
  if (!it.q) p.push('thiếu nội dung câu hỏi');
  const n = [0, 1, 2, 3].filter(i => clean(it.o[i])).length;
  if (n < 4) p.push(`mới có ${n}/4 lựa chọn`);
  if (it.a == null || it.a < 0) p.push('chưa đánh dấu đáp án đúng');
  return p;
}

async function readFile(f) {
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  if (['xlsx', 'xlsm', 'xls', 'csv', 'ods'].includes(ext)) {
    const X = await loadScript(VENDOR + 'xlsx.mini.min.js', 'XLSX');
    const wb = X.read(await f.arrayBuffer(), { type: 'array' });
    const name = wb.SheetNames.find(n => /cau hoi/.test(bo(n))) || wb.SheetNames[0];
    return fromRows(X.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: '' }));
  }
  if (ext === 'docx') {
    const M = await loadScript(VENDOR + 'mammoth.browser.min.js', 'mammoth');
    const r = await M.convertToHtml({ arrayBuffer: await f.arrayBuffer() }, { styleMap: ['u => u'] });
    return fromParas(htmlParas(r.value));
  }
  if (ext === 'txt') return fromParas((await f.text()).split(/\r?\n/).map(t => ({ t })));
  if (ext === 'doc') throw new Error('Tệp .doc đời cũ chưa đọc được. Cô mở bằng Word rồi Lưu thành .docx nhé.');
  throw new Error('Chỉ nhận tệp Excel (.xlsx, .csv) hoặc Word (.docx)');
}
// tách HTML (từ Word) thành đoạn; ghi nhận đoạn có phần lựa chọn in đậm / gạch chân
export function htmlParas(html) {
  const d = document.createElement('div'); d.innerHTML = html; const out = [];
  d.querySelectorAll('p, li, td').forEach(e => {
    if (e.tagName === 'TD' && e.querySelector('p')) return;
    const t = e.textContent || '';
    const marked = [...e.querySelectorAll('strong, b, u')].map(x => x.textContent).join('');
    const body = t.replace(/^\s*\*?\s*[A-D]\s*[.)]\s*/, '');
    out.push({ t, mark: !!body.trim() && clean(marked).replace(/^\*?\s*[A-D]\s*[.)]\s*/, '').length >= clean(body).length * .9 });
  });
  return out;
}

/* ---------- Hộp thoại ---------- */
export function nhapCauHoi(onDone) {
  const m = modal(`<div class="row"><h2 style="font-size:21px">${glass('quiz', GR.rose, 40)} Tạo bộ câu hỏi từ Excel / Word</h2><span class="sp"></span><button class="btn sm icon ghost" data-close>${ic('x')}</button></div>
    <div class="nq">
      <div class="nqstep"><b>① Tải tệp mẫu</b><span class="muted">Sửa câu hỏi trong tệp mẫu, giữ đúng cách trình bày</span>
        <div class="row" style="gap:8px;margin-top:6px"><a class="btn sm sea" href="${MAU}mau-bo-cau-hoi.xlsx" download>${ic('download', 16)} Mẫu Excel</a><a class="btn sm" href="${MAU}mau-bo-cau-hoi.docx" download>${ic('download', 16)} Mẫu Word</a></div></div>
      <div class="nqstep"><b>② Tải tệp lên</b><span class="muted">Excel (.xlsx, .csv) hoặc Word (.docx) – hoặc dán chữ từ Word vào ô bên dưới</span>
        <label class="nqdrop" id="nqd"><input type="file" id="nqf" accept=".xlsx,.xlsm,.xls,.csv,.ods,.docx,.txt" hidden>📂 <b>Chọn tệp</b> hoặc kéo thả tệp vào đây</label>
        <textarea class="inp" id="nqt" rows="3" placeholder="Câu 1. Nội dung câu hỏi?&#10;A. …&#10;B. …&#10;C. …&#10;D. …&#10;Đáp án: B"></textarea></div>
      <div id="nqp"></div>
    </div>`);
  let items = [], fname = '';
  const show = () => {
    const ok = items.filter(it => !problems(it).length), bad = items.length - ok.length;
    m.$('#nqp').innerHTML = !items.length ? '' : `<div class="nqstep"><b>③ Kiểm tra</b><span class="muted">Đọc được <b style="color:var(--ink)">${items.length}</b> câu${bad ? ` – <b class="c-bad">${bad} câu cần sửa</b> (sẽ bỏ qua nếu cô vẫn tạo)` : ' – tất cả đều ổn ✓'}</span>
      <div class="nqlist">${items.map((it, i) => { const p = problems(it); return `<div class="nqi ${p.length ? 'bad' : ''}"><span class="nqn">${i + 1}</span><div style="flex:1;min-width:0"><div class="nqq">${esc(it.q || '(trống)')}</div>
        <div class="nqo">${[0, 1, 2, 3].map(k => `<span class="${it.a === k ? 'ok' : ''}">${LET[k]}. ${esc(it.o[k] || '…')}</span>`).join('')}</div>
        ${p.length ? `<div class="c-bad nqw">⚠️ ${esc(it.line)}: ${p.join(', ')}</div>` : ''}</div></div>`; }).join('')}</div>
      <label class="lb" for="nqn">Tên bài</label><input class="inp" id="nqn" value="${esc(fname || 'Bộ câu hỏi mới')}">
      <button class="btn pri lg" style="width:100%;margin-top:12px" id="nqgo" ${ok.length ? '' : 'disabled'}>${ic('plus', 18)} Tạo bài với ${ok.length} câu hỏi</button></div>`;
    const go = m.$('#nqgo');
    if (go) go.onclick = () => { const t = m.$('#nqn').value.trim() || 'Bộ câu hỏi mới'; m.close(); onDone(t, ok.map(({ line, ...it }) => it)); };
  };
  const take = async f => {
    if (!f) return;
    m.$('#nqp').innerHTML = '<div class="empty">⏳ Đang đọc tệp…</div>';
    try { items = await readFile(f); fname = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim(); if (!items.length) throw new Error('Không thấy câu hỏi nào. Cô xem lại tệp có giống tệp mẫu không nhé.'); show(); }
    catch (e) { items = []; m.$('#nqp').innerHTML = `<div class="state bad">${esc(errMsg(e))}</div>`; }
  };
  m.$('#nqf').onchange = e => take(e.target.files[0]);
  const dz = m.$('#nqd');
  dz.ondragover = e => { e.preventDefault(); dz.classList.add('on'); };
  dz.ondragleave = () => dz.classList.remove('on');
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove('on'); take(e.dataTransfer.files[0]); };
  let tt; m.$('#nqt').oninput = e => { clearTimeout(tt); tt = setTimeout(() => { const v = e.target.value; items = v.trim() ? fromParas(v.split(/\r?\n/).map(t => ({ t }))) : []; show(); }, 300); };
}
