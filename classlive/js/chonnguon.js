// Chọn bài từ SlideBox / chọn câu hỏi từ Ngân hàng câu hỏi → thành slide ClassLive (trang chữ, trang PDF, câu hỏi)
import { Store } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $$, esc, toast, modal } from './ui.js';
import { pageCount } from './pdf.js';

const rid = () => Math.random().toString(36).slice(2, 10);
const norm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
// Môn, khối cô tự thêm (dùng chung mọi trang CoThuyTools) – chỉ tải khi cô mở hộp chọn
const danhMuc = async () => { if (!window.DanhMuc) await import('../../assets/js/danhmuc.js'); return window.DanhMuc; };
const SB = '../slidebox/', NH = '../nganhang/kho/';

/* ---------- đổi slide SlideBox → slide ClassLive ---------- */
const chu = x => (x == null ? '' : typeof x === 'string' ? x : x.t || x.text || '').replace(/\*\*/g, '').trim();
function dongSlide(s) {
  const L = [];
  if (s.lead) L.push(chu(s.lead));
  (s.items || []).forEach((x, i) => { const t = chu(x); if (t) L.push(s.type === 'agenda' ? `${i + 1}. ${t}` : ((x && x.d ? '    – ' : '• ') + t)); });
  (s.cards || []).forEach(c => L.push(`${c.icon && !/^[a-z-]+$/.test(c.icon) ? c.icon + ' ' : '• '}${chu(c.t)}${c.s ? ': ' + chu(c.s) : ''}`));
  (s.steps || []).forEach((t, i) => L.push(`${i + 1}. ${chu(t)}`));
  if (s.left && s.right) [s.left, s.right].forEach(c => { L.push(chu(c.title) + ':'); (c.items || []).forEach(t => L.push('• ' + chu(t))); });
  if (s.def) L.push((s.term ? s.term + ': ' : '') + chu(s.def));
  if (s.sub) L.push(chu(s.sub));
  return L.filter(Boolean).join('\n');
}
const cauQ = c => ({ id: rid(), type: 'quiz', q: c.q, o: c.o.slice(0, 4), a: c.a != null && c.a < 4 ? c.a : 0, why: c.why || '', points: 10, time: 30 });
export function slideBoxThanhCL(d, tenNhom) {
  const items = []; let soCau = 0;
  d.slides.forEach(s => {
    if (s.type === 'quiz' && s.quiz) { const o = s.quiz.opts || s.quiz.o || []; if (o.length >= 2) { items.push(cauQ({ q: s.quiz.q, o, a: s.quiz.ans != null ? s.quiz.ans : s.quiz.a })); soCau++; } return; }
    if (s.type === 'cover') { items.push({ id: rid(), type: 'text', title: s.title || d.title, body: [s.kicker || tenNhom || '', s.sub].filter(Boolean).join('\n') }); return; }
    const body = dongSlide(s);
    if (s.title || body) items.push({ id: rid(), type: 'text', title: chu(s.title) || d.title, body });
    (s.cau || []).forEach(c => { if (c.o && c.o.length >= 2) { items.push(cauQ(c)); soCau++; } });
  });
  if (!soCau && d.cauNH) d.cauNH.forEach(c => { if (c.o && c.o.length >= 2) { const k = items.length - 1; items.splice(k, 0, cauQ(c)); soCau++; } });
  return { items, soCau };
}

/* ---------- chọn bài từ SlideBox ---------- */
export async function pickSlideBox(cb) {
  const m = modal(`<div class="row"><h2 style="font-size:21px">${glass('folder', GR.sea, 40)} Chọn bài từ SlideBox</h2><span class="sp"></span><button class="btn sm icon ghost" data-close>${ic('x')}</button></div>
    <p class="muted" style="font-size:13.5px;margin:6px 0 0">Mỗi mục thành một trang chữ, câu hỏi trắc nghiệm của mục chèn ngay sau. Bài PowerPoint cô tải lên (đã đổi PDF) giữ nguyên hình từng slide.</p>
    <input class="inp" id="sbs" placeholder="Tìm bài… (VD: bài 5, Scratch, COUNTIF)" style="margin:12px 0">
    <div class="zlist" id="sbl"><div class="empty">Đang tải SlideBox…</div></div>`);
  let ds;
  try { ds = await (await fetch(SB + 'kho/ds.json', { cache: 'no-cache' })).json(); }
  catch (e) { m.$('#sbl').innerHTML = `<div class="empty">Không tải được SlideBox (${esc(e.message)})</div>`; return; }
  // bài cô tự tạo / tải lên (lưu trên mạng, cùng tài khoản)
  let cua = [];
  try {
    if (Store.sb) {
      const { data: ss } = await Store.sb.auth.getSession();
      if (ss.session) { const { data } = await Store.sb.from('ts_decks').select('id,title,so_slide,sb:deck->slidebox').eq('owner', ss.session.user.id).not('deck->slidebox', 'is', null).order('updated_at', { ascending: false }).limit(300); cua = (data || []).filter(x => x.sb && x.sb.loai !== 'video' && x.sb.loai !== 'gs'); }
    }
  } catch (e) { console.warn(e); }
  const MAU = { 'Tin học': '#7FD3F7', 'Công nghệ': '#9BE7A0', 'Chuyên đề': '#FFC56B' };
  const open = new Set();
  const DMUC = await danhMuc();   // bài cô lưu vào môn, lớp cô tự thêm
  [...new Set(cua.map(x => x.sb.nhom))].forEach(id => { const g = DMUC.docId(id); if (g && !ds.nhom.some(n => n.id === id)) ds.nhom.push({ ...g, bai: [] }); });
  const nhoms = ds.nhom.map(n => ({ ...n, cua: cua.filter(x => x.sb.nhom === n.id) }));
  const draw = () => {
    const ns = norm(m.$('#sbs').value.trim());
    m.$('#sbl').innerHTML = nhoms.map((n, gi) => {
      const ls = n.bai.map((b, li) => ({ t: b.title, k: 'b' + li, ic: '📦' })).concat(n.cua.map((x, ci) => ({ t: x.sb.ten || x.title, k: 'c' + ci, ic: x.sb.loai === 'pptx' ? '📊' : '🪄' }))).filter(l => !ns || norm(l.t + ' ' + n.ten).includes(ns));
      if (!ls.length) return '';
      const on = ns || open.has(gi);
      return `<div class="zg${on ? ' on' : ''}" style="--c:${MAU[n.mon] || '#C7B8FF'}"><button type="button" class="zh" data-gi="${gi}"><span class="zi">${n.mon === 'Công nghệ' ? '🌱' : n.mon === 'Chuyên đề' ? '⭐' : '💻'}</span><span class="zt">${esc(n.ten)}<small>${ls.length} bài${n.cua.length ? ` • ${n.cua.length} bài cô tự tạo` : ''}</small></span>${ic('down', 20)}</button>
        ${on ? `<div class="zs">${ls.map(l => `<div class="zl" data-g="${gi}" data-k="${l.k}"><span style="font-size:20px">${l.ic}</span><span>${esc(l.t)}</span></div>`).join('')}</div>` : ''}</div>`;
    }).join('') || '<div class="empty">Không thấy bài nào</div>';
    $$('.zh', m.el).forEach(e => e.onclick = () => { const i = +e.dataset.gi; open.has(i) ? open.delete(i) : open.add(i); m.$('#sbs').value = ''; draw(); });
    $$('.zl', m.el).forEach(e => e.onclick = () => chon(nhoms[+e.dataset.g], e.dataset.k));
  };
  async function chon(n, k) {
    try {
      toast('Đang đọc bài…', 8000);
      if (k[0] === 'b') {
        const decks = await (await fetch(SB + 'kho/' + n.id + '.json')).json(), b = n.bai[+k.slice(1)], d = decks.find(x => x.id === b.id);
        const { items } = slideBoxThanhCL(d, n.ten);
        m.close(); cb(n.ten + ' – ' + d.title, items); return;
      }
      const x = n.cua[+k.slice(1)];
      const { data: r } = await Store.sb.from('ts_decks').select('deck').eq('id', x.id).maybeSingle();
      const d = r.deck, ten = d.slidebox && d.slidebox.ten || d.title;
      if (d.pdfFile) {   // PowerPoint đã có bản PDF → giữ nguyên hình từng slide
        const n2 = await pageCount(d.pdfFile.url), its = [];
        for (let p = 1; p <= n2; p++) its.push({ id: rid(), type: 'pdf', src: d.pdfFile.url, page: p, name: (d.gocFile && d.gocFile.ten) || '' });
        its.push(...slideBoxThanhCL(d, n.ten).items.filter(i => i.type === 'quiz'));
        m.close(); cb(ten, its); return;
      }
      if (d.gocFile) {
        m.$('#sbl').innerHTML = `<div class="empty" style="text-align:left;line-height:1.6">📊 <b>${esc(ten)}</b> là PowerPoint cô tải lên, chưa có bản PDF để giữ nguyên hình.<br>
          <a class="btn sm pri" href="${SB}?nhom=${encodeURIComponent(n.id)}#cuaco-${encodeURIComponent(x.id)}" target="_blank" rel="noopener" style="margin-top:8px">Mở trong SlideBox → bấm 🎬 Sang ClassLive</a>
          <button class="btn sm" id="sbchu" style="margin-top:8px">Dùng trang chữ + câu hỏi</button></div>`;
        m.$('#sbchu').onclick = () => { m.close(); cb(ten, slideBoxThanhCL(d, n.ten).items); };
        return;
      }
      m.close(); cb(ten, slideBoxThanhCL(d, n.ten).items);
    } catch (e) { toast('Chưa đọc được bài: ' + e.message, 4500); }
  }
  m.$('#sbs').oninput = draw;
  draw();
}

/* ---------- chọn câu hỏi từ Ngân hàng câu hỏi ---------- */
// câu có sẵn kèm ảnh: hinhCL = ảnh (đã ghép Hình 1, 2… nếu lựa chọn là ảnh)
const coAnhLC = c => !!(c.oh && c.oh.some(Boolean));
function cauSangCL(c) {
  if (c.loai === 'tn' && Array.isArray(c.o) && c.o.length >= 2 && c.a >= 0 && c.a < 4) return [{ id: rid(), type: 'quiz', q: c.q, o: c.o.slice(0, 4).map((t, i) => coAnhLC(c) ? `${t} (Hình ${i + 1})`.trim() : t), a: c.a, why: c.why || '', points: 10, time: c.hinhCL ? 45 : 30, from: 'nganhang', ...(c.hinhCL ? { img: new URL('../nganhang/' + c.hinhCL, location.href.split('#')[0]).href } : {}) }];
  if (c.loai === 'ds' && Array.isArray(c.y) && c.y.length) {
    if (c.y.length === 1 && !c.y[0].t) return [{ id: rid(), type: 'quiz', q: c.q, o: ['Đúng', 'Sai'], a: c.y[0].d ? 0 : 1, why: c.why || '', points: 10, time: 20, from: 'nganhang' }];
    return c.y.map(y => ({ id: rid(), type: 'quiz', q: `${c.q} – ${y.t}`, o: ['Đúng', 'Sai'], a: y.d ? 0 : 1, why: '', points: 10, time: 20, from: 'nganhang' }));
  }
  return [];
}
export async function pickNganHang(cb, { nut = 'Tạo bài giảng' } = {}) {
  const m = modal(`<div class="row"><h2 style="font-size:21px">${glass('quiz', GR.lime, 40)} Chọn câu từ Ngân hàng câu hỏi</h2><span class="sp"></span><button class="btn sm icon ghost" data-close>${ic('x')}</button></div>
    <div class="row" style="gap:8px;margin:12px 0 8px;flex-wrap:wrap"><select class="inp" id="nhm" style="flex:1 1 160px"></select><select class="inp" id="nhb" style="flex:2 1 240px"></select></div>
    <input class="inp" id="nhs" placeholder="Tìm trong câu hỏi…" style="margin-bottom:8px">
    <div class="row" style="margin-bottom:6px"><label class="muted" style="font-size:13.5px;cursor:pointer"><input type="checkbox" id="nhall"> Chọn tất cả câu đang hiện</label><span class="sp"></span><span class="muted" id="nhdem" style="font-size:13.5px"></span></div>
    <div class="nhlist" id="nhl"><div class="empty">Đang tải…</div></div>
    <div class="row" style="justify-content:flex-end;margin-top:12px;gap:8px"><button class="btn" data-close>Huỷ</button><button class="btn pri" id="nhok" disabled>${esc(nut)}</button></div>`);
  let kho;
  try { kho = (await (await fetch(NH + 'danhsach.json', { cache: 'no-cache' })).json()).kho; kho = await (await danhMuc()).gopKho(kho); }
  catch (e) { m.$('#nhl').innerHTML = `<div class="empty">Không tải được Ngân hàng câu hỏi (${esc(e.message)})</div>`; return; }
  const tenKho = k => k.mon === 'Tin học' && !/^\d+$/.test(k.khoi) ? 'Tin học – Chuyên đề (Scratch, Minecraft…)' : window.DanhMuc.tenNhom(k.mon, k.khoi);
  m.$('#nhm').innerHTML = kho.map((k, i) => `<option value="${i}">${esc(tenKho(k))} (${k.so} câu)</option>`).join('');
  const nho = localStorage.getItem('classlive:nhkho'); if (nho && kho[+nho]) m.$('#nhm').value = nho;
  let ds = [], chon = new Set();
  const loaiDung = c => cauSangCL(c).length > 0;
  async function taiKho() {
    m.$('#nhl').innerHTML = '<div class="empty">Đang tải…</div>'; localStorage.setItem('classlive:nhkho', m.$('#nhm').value);
    const k = kho[+m.$('#nhm').value];   // k.cau: câu cô tự thêm trong Ngân hàng
    ds = (k.file ? await (await fetch(NH + k.file)).json() : []).concat(k.cau || []).filter(loaiDung); chon = new Set();
    const bais = [...new Set(ds.map(c => c.bai || 'Chưa xếp bài'))];
    m.$('#nhb').innerHTML = '<option value="">Tất cả các bài</option>' + bais.map(b => `<option>${esc(b)}</option>`).join('');
    ve();
  }
  function hien() { const b = m.$('#nhb').value, s = norm(m.$('#nhs').value.trim()); return ds.map((c, i) => ({ c, i })).filter(({ c }) => (!b || (c.bai || 'Chưa xếp bài') === b) && (!s || norm(c.q + ' ' + (c.o || []).join(' ')).includes(s))); }
  function ve() {
    const h = hien();
    m.$('#nhl').innerHTML = h.slice(0, 300).map(({ c, i }) => `<label class="nhc${chon.has(i) ? ' on' : ''}"><input type="checkbox" data-i="${i}"${chon.has(i) ? ' checked' : ''}><span><b>${c.hinhCL ? '🖼️ ' : ''}${esc(c.q)}</b><small>${c.loai === 'ds' ? 'Đúng / Sai' : (c.o || []).map((o, k) => (k === c.a ? '✔ ' : '') + o).map(esc).join(' • ')}</small><em>${esc(c.bai || '')}${c.muc ? ' · Mức ' + esc(c.muc) : ''}</em></span></label>`).join('') + (h.length > 300 ? `<div class="empty">… còn ${h.length - 300} câu, cô tìm hoặc chọn bài để thu hẹp</div>` : '') || '<div class="empty">Không có câu trắc nghiệm / Đúng–Sai nào</div>';
    $$('input[data-i]', m.el).forEach(x => x.onchange = () => { const i = +x.dataset.i; x.checked ? chon.add(i) : chon.delete(i); x.closest('.nhc').classList.toggle('on', x.checked); dem(); });
    m.$('#nhall').checked = h.length > 0 && h.every(({ i }) => chon.has(i));
    dem();
  }
  function dem() { m.$('#nhdem').textContent = chon.size ? `Đã chọn ${chon.size} câu` : ''; m.$('#nhok').disabled = !chon.size; }
  m.$('#nhall').onchange = () => { hien().forEach(({ i }) => m.$('#nhall').checked ? chon.add(i) : chon.delete(i)); ve(); };
  m.$('#nhm').onchange = taiKho; m.$('#nhb').onchange = ve; m.$('#nhs').oninput = ve;
  m.$('#nhok').onclick = () => {
    const cs = [...chon].sort((a, b) => a - b).map(i => ds[i]), items = cs.flatMap(cauSangCL);
    const bai = m.$('#nhb').value, goiY = bai || (cs[0] && cs.every(c => c.bai === cs[0].bai) ? cs[0].bai : tenKho(kho[+m.$('#nhm').value]) + ' – Ôn tập');
    m.close(); cb(items, goiY);
  };
  try { await taiKho(); } catch (e) { m.$('#nhl').innerHTML = `<div class="empty">Không tải được (${esc(e.message)})</div>`; }
}
