// Khảo sát học sinh, hai nguồn: phiếu cuối giờ của mọi phiên ClassLive (bảng participants, cột sv_*)
// và phiếu sau khi tải chứng nhận ở bài tự học (bảng khaosat_cn, xem khaosat/supabase.sql)
import { LEVELS, faceSVG } from '../classlive/js/faces.js';
import { muc, boChoiLai, CHUA } from '../classlive/js/demks.js';
const $ = i => document.getElementById(i), KHO = window.TS_KHO, TR = window.ThungRac;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const boDau = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const ngay = t => new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const pt = x => x == null ? '–' : Math.round(x * 100) + '%';
const tenMuc = k => (LEVELS.find(l => l.k === k) || {}).n || '';
const soLop = (a, b) => a.localeCompare(b, 'vi', { numeric: true });
const KHONG_LOP = 'Chưa ghi lớp', NGAY = 864e5;
const CAU_CL = [{ k: 'sv_fun', n: 'Hứng thú với buổi học', c: 'Hứng thú', t: 'hứng thú', m: 'var(--vui)' }, { k: 'sv_smooth', n: 'Chương trình phần mềm chạy mượt', c: 'Chạy mượt', t: 'chạy mượt', m: 'var(--muot)' }];
const CAU_BAI = [{ k: 'sv_fun', n: 'Cảm nhận về bài học', c: 'Cảm nhận', t: 'vui hoặc tuyệt vời', m: 'var(--vui)' }];
let CAU = CAU_CL, BAI = false, CHUA_BAT = false;   // BAI: đang xem nguồn bài tự học
const KHO_DL = { cl: { em: [], phien: {} }, bai: { em: [], phien: {} } };
// Buổi cô loại khỏi bảng tổng hợp (cả buổi, mọi mức; phiếu gốc và báo cáo ClassLive giữ nguyên, lấy lại được).
// LOAI: { mã phiên: true (loại) | false (lấy lại) }, lưu trong cấu hình 'khaosat' của cô. Buổi chưa có trong LOAI thì xét LOAI_SAN: buổi có đa số em trả lời ở lớp đó, trong ngày đó (giờ Việt Nam).
const LOAI_SAN = [{ lop: '9A6', ngay: '2026-12-25' }];
let CL_GOC = { em: [], phien: {} }, LOAI = {}, DA_LOAI = [];
let EM = [], PHIEN = {}, TIM = '', CHUA_VUI = false, SO_GY = 10;

const bao = (t, ms = 4500) => { const b = $('bao'); b.textContent = t; b.hidden = false; clearTimeout(bao.t); bao.t = setTimeout(() => { b.hidden = true; }, ms); };

// ---------- đọc dữ liệu ----------
async function docHet(taoLenh) {   // máy chủ trả tối đa 1000 dòng một lần
  const ra = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await taoLenh().range(i, i + 999);
    if (error) throw new Error(error.message);
    ra.push(...data);
    if (data.length < 1000) return ra;
  }
}
async function tai() {
  try {
    const u = await KHO.user();
    $('dn').hidden = !!u; $('loc').hidden = !u;
    if (!u) { $('nd').innerHTML = ''; return; }
    const sb = await KHO.client();
    const [phien, em, an, ch, phieu] = await Promise.all([
      docHet(() => sb.from('sessions').select('id,title,created_at').eq('owner', u.id).order('id')),
      docHet(() => sb.from('participants').select('id,session_id,name,lop,sv_fun,sv_smooth,sv_note,sv_at').order('id')),
      TR.idAn('cl-phien'),
      KHO.layCauHinh('khaosat'),
      docHet(() => sb.from('khaosat_cn').select('id,bai,ten_bai,bo,ten,lop,muc,ghi_chu,created_at').eq('owner', u.id).order('id')).then(d => { CHUA_BAT = false; return d; }, e => { CHUA_BAT = /khaosat_cn/.test(e.message); if (!CHUA_BAT) throw e; return []; })]);
    // chỉ tính phiên không nằm trong Thùng rác và có ít nhất một em trả lời (phiên trước khi có khảo sát thì bỏ qua)
    const co = new Set(em.filter(e => e.sv_at).map(e => e.session_id));
    const phienCL = Object.fromEntries(phien.filter(p => co.has(p.id) && !an.has(p.id)).map(p => [p.id, { ...p, luc: Date.parse(p.created_at) }]));
    LOAI = (ch && ch.loai) || {};
    CL_GOC = { phien: phienCL, em: boChoiLai(em.filter(e => phienCL[e.session_id]), e => e.sv_at).map(e => ({ ...e, sv_fun: muc(e.sv_fun), sv_smooth: muc(e.sv_smooth), lop: e.lop || KHONG_LOP, luc: phienCL[e.session_id].luc })) };
    boBuoiLoai();
    // bài tự học: mỗi bài coi như một "buổi", mỗi phiếu có ngày riêng
    KHO_DL.bai = { phien: Object.fromEntries(phieu.map(p => [p.bai, { id: p.bai, title: (p.bo && !p.ten_bai.includes(p.bo) ? p.bo + ' – ' : '') + (p.ten_bai || p.bai) }])),
      em: phieu.map(p => ({ id: p.id, session_id: p.bai, name: p.ten, lop: p.lop || KHONG_LOP, sv_fun: p.muc, sv_note: p.ghi_chu, sv_at: p.created_at, luc: Date.parse(p.created_at) })) };
    chonNguon();
  } catch (e) {
    $('nd').innerHTML = `<div class="the rong"><h2>Chưa mở được kết quả</h2><p>${esc(e.message)}</p><button type="button" class="nut chinh" data-lai>Thử lại</button></div>`;
  }
}
const gonLop = l => l.replace(/[^\p{L}\d]/gu, '').toUpperCase().replace(/^LỚP/, '');
const ngayVN = t => new Date(Date.parse(t) + 7 * 36e5).toISOString().slice(0, 10);
function loaiSan(ds) {
  const r = traLoi(ds), nhieu = [...gom(r, e => gonLop(e.lop))].sort((a, b) => b[1].length - a[1].length)[0];
  return !!nhieu && LOAI_SAN.some(x => x.lop === nhieu[0] && nhieu[1].some(e => ngayVN(e.sv_at) === x.ngay));
}
function boBuoiLoai() {
  DA_LOAI = [...gom(CL_GOC.em, e => e.session_id)].filter(([id, a]) => LOAI[id] ?? loaiSan(a)).sort((a, b) => b[1][0].luc - a[1][0].luc);
  const bo = new Set(DA_LOAI.map(([id]) => id));
  KHO_DL.cl = { phien: CL_GOC.phien, em: CL_GOC.em.filter(e => !bo.has(e.session_id)) };
}
async function datLoai(id, loai, nut) {
  nut.disabled = true;
  try {
    const ch = await KHO.layCauHinh('khaosat') || {}, moi = { ...ch.loai, [id]: loai };   // đọc lại, lỡ cô vừa đổi ở máy khác
    if (!await KHO.luuCauHinh('khaosat', { ...ch, loai: moi })) throw new Error('cô đăng nhập lại nhé');
    LOAI = moi; const mo = MO; boBuoiLoai(); chonNguon(); MO = mo; ve();
    bao(loai ? 'Đã loại buổi này khỏi bảng tổng hợp. Cô lấy lại được ở cuối trang.' : 'Đã tính lại buổi này.');
  } catch (e) { nut.disabled = false; bao('Chưa lưu được: ' + e.message); }
}
function chonNguon() {
    ({ em: EM, phien: PHIEN } = KHO_DL[BAI ? 'bai' : 'cl']); CAU = BAI ? CAU_BAI : CAU_CL; MO = new Set();
    document.querySelectorAll('#nguon button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.ng === 'bai') === BAI));
    const cu = $('lop').value, ds = [...new Set(EM.map(e => e.lop))].sort(soLop);
    $('lop').innerHTML = '<option value="">Tất cả các lớp</option>' + ds.map(l => `<option value="${esc(l)}">${l === KHONG_LOP ? l : 'Lớp ' + esc(l)}</option>`).join('');
    if (ds.includes(cu)) $('lop').value = cu;
    moSan(); ve();
}

// ---------- lọc, tính ----------
function trongKhoang(luc) {
  const v = $('tg').value;
  if (v === 'tu') {
    const a = $('tu').value, b = $('den').value;
    return (!a || luc >= new Date(a + 'T00:00').getTime()) && (!b || luc <= new Date(b + 'T23:59:59.999').getTime());
  }
  if (!v) return true;
  const d = new Date(); d.setHours(0, 0, 0, 0);
  return luc >= d.getTime() - (v - 1) * NGAY;
}
const dangLoc = () => EM.filter(e => trongKhoang(e.luc) && (!$('lop').value || e.lop === $('lop').value));
function tinh(ds, k) {
  const v = ds.map(e => e[k]).filter(Boolean), n = v.length;
  return { n, hl: n ? v.filter(x => x >= 3).length / n : null, dem: LEVELS.map(l => v.filter(x => x === l.k).length) };
}
function gom(ds, khoa) { const m = new Map(); ds.forEach(e => { const k = khoa(e); m.has(k) ? m.get(k).push(e) : m.set(k, [e]); }); return m; }
const dauTuan = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
const tenEm = e => $('anTen').checked ? 'Một bạn' : e.name;

// ---------- vẽ ----------
// tên các em chọn từng mức: chọn lớp thì mở sẵn cả 3 mức, xem tất cả các lớp thì bấm vào khuôn mặt mới mở
let MO = new Set();
const moSan = () => { MO = new Set($('lop').value ? CAU.flatMap(c => LEVELS.map(l => c.k + l.k)) : []); };
// một em chọn ở nhiều buổi thì đếm là nhiều lượt, để số không lệch với danh sách tên
const donVi = ds => gom(ds, e => e.lop + '|' + e.name.toLowerCase()).size < ds.length ? 'lượt' : 'em';
const tenCuoi = t => t.trim().split(/\s+/).pop();
function veTen(ds) {
  const m = [...gom(ds, e => e.lop + '|' + e.name.toLowerCase()).values()].sort((a, b) => soLop(a[0].lop, b[0].lop) || tenCuoi(a[0].name).localeCompare(tenCuoi(b[0].name), 'vi') || a[0].name.localeCompare(b[0].name, 'vi'));
  return m.map(a => `<li>${esc(a[0].name)}${$('lop').value ? '' : ` <small>${esc(a[0].lop)}</small>`}${a.length > 1 ? ` <small>${a.length} ${BAI ? 'phiếu' : 'buổi'}</small>` : ''}</li>`).join('');
}
function veMuc(khoa, hinh, chu, so, ds, thanh) {
  const xem = ds.length && !$('anTen').checked, mo = xem && MO.has(khoa);
  return `<button type="button" class="muc${thanh ? '' : ' chua'}" data-muc="${khoa}" aria-expanded="${!!mo}"${xem ? '' : ' disabled'}>${hinh}<span class="gi"><span class="dg"><span>${chu}</span><span>${so}${xem ? '<i class="mui" aria-hidden="true"></i>' : ''}</span></span>${thanh}</span></button>${mo ? `<ul class="tenhs">${veTen(ds)}</ul>` : ''}`;
}
function veCau(ds, c, i) {
  const r = traLoi(ds), t = tinh(r, c.k), chua = ds.filter(e => !e.sv_at);
  return `<section class="the cau"><h2>${CAU.length > 1 ? i + 1 + '. ' : ''}${c.n}</h2>
    <div class="so">${pt(t.hl)}<small> vui hoặc tuyệt vời</small></div>
    ${LEVELS.map((l, j) => { const a = r.filter(e => e[c.k] === l.k); return veMuc(c.k + l.k, faceSVG(l.k, 40), l.n, `<b>${a.length}</b> ${donVi(a)} (${pt(t.n ? a.length / t.n : 0)})`, a, `<span class="thanh"><i class="f${l.k}" style="width:${t.n ? 100 * t.dem[j] / t.n : 0}%"></i></span>`); }).join('')}
    ${BAI ? '' : veMuc(c.k + 'chua', '<span class="o0" aria-hidden="true">?</span>', CHUA + ', không tính vào tỉ lệ', `<b>${chua.length}</b> ${donVi(chua)}`, chua, '')}</section>`;
}
const cot = ds => CAU.map(c => { const t = tinh(ds, c.k); return `<td class="s"><b>${pt(t.hl)}</b></td>`; }).join('');
const dauCot = () => CAU.map(c => `<th class="s">${c.c}</th>`).join('');
const traLoi = ds => ds.filter(e => e.sv_at);

const dem = (r, a) => BAI ? r.length : `${r.length}/${a.length}`;
function veLop(ds) {
  const m = [...gom(ds, e => e.lop)].filter(([, a]) => traLoi(a).length).sort((a, b) => soLop(a[0], b[0]));
  return `<section class="the"><h2>Theo lớp</h2><div class="cuon"><table><tr><th>Lớp</th><th class="s">${BAI ? 'Số bài' : 'Số buổi'}</th><th class="s">Trả lời</th>${dauCot()}<th class="s">Góp ý</th></tr>
    ${m.map(([l, a]) => { const r = traLoi(a); return `<tr><td><button type="button" class="lk" data-lop="${esc(l)}">${esc(l)}</button></td><td class="s">${new Set(r.map(e => e.session_id)).size}</td><td class="s">${dem(r, a)}</td>${cot(r)}<td class="s">${r.filter(e => e.sv_note).length}</td></tr>`; }).join('')}</table></div></section>`;
}
function veBuoi(ds) {
  const m = [...gom(ds, e => e.session_id)].filter(([, a]) => traLoi(a).length).map(([id, a]) => [id, a.sort((x, y) => y.luc - x.luc)]).sort((a, b) => b[1][0].luc - a[1][0].luc);
  return `<section class="the"><h2>${BAI ? 'Theo bài học' : 'Theo buổi'}</h2><div class="cuon"><table><tr><th>${BAI ? 'Gần nhất' : 'Ngày'}</th><th>${BAI ? 'Bài học' : 'Buổi học'}</th><th>Lớp</th><th class="s">Trả lời</th>${dauCot()}${BAI ? '' : '<th></th>'}</tr>
    ${m.map(([id, a]) => { const r = traLoi(a); return `<tr><td>${ngay(a[0].luc)}</td><td>${esc(PHIEN[id].title)}</td><td>${esc([...new Set(a.map(e => e.lop))].sort(soLop).join(', '))}</td><td class="s">${dem(r, a)}</td>${cot(r)}${BAI ? '' : `<td class="s"><a href="../classlive/#/gv/baocao/${esc(id)}">Báo cáo</a> <button type="button" class="lk" data-loai="${esc(id)}" title="Không tính cả buổi này vào bảng tổng hợp">Loại</button></td>`}</tr>`; }).join('')}</table></div></section>`;
}
function veLoai() {
  if (BAI || !DA_LOAI.length) return '';
  return `<section class="the" id="daLoai"><h2>Buổi đã loại (${DA_LOAI.length})</h2><p class="tomtat">Không tính cả buổi, gồm mọi phiếu ở cả 3 mức. Phiếu gốc và báo cáo ClassLive vẫn giữ nguyên.</p><div class="cuon"><table><tr><th>Ngày</th><th>Buổi học</th><th>Lớp</th><th class="s">Trả lời</th><th></th></tr>
    ${DA_LOAI.map(([id, a]) => `<tr><td>${ngay(a[0].luc)}</td><td>${esc(PHIEN[id].title)}</td><td>${esc([...new Set(a.map(e => e.lop))].sort(soLop).join(', '))}</td><td class="s">${dem(traLoi(a), a)}</td><td class="s"><a href="../classlive/#/gv/baocao/${esc(id)}">Báo cáo</a> <button type="button" class="lk" data-laylai="${esc(id)}">Lấy lại</button></td></tr>`).join('')}</table></div></section>`;
}
let TUAN = [];
function veTuan(ds) {
  TUAN = [...gom(ds, e => dauTuan(e.luc))].sort((a, b) => a[0] - b[0]).map(([t, a]) => ({ t, n: a.length, v: CAU.map(c => tinh(a, c.k).hl) }));
  if (TUAN.length < 2) return '';   // mới có một tuần thì chưa có gì để so
  return `<section class="the"><h2>Theo tuần</h2><div class="chuthich">${CAU.map(c => `<span><i style="background:${c.m}"></i>${c.n}</span>`).join('')}<span>Tỉ lệ em chọn Vui hoặc Tuyệt vời</span></div><div class="bd" id="bd"></div></section>`;
}
function veBieuDo() {
  const o = $('bd'); if (!o) return;
  const W = Math.max(280, o.clientWidth), H = 230, L = 46, R = 50, T = 12, B = 30, n = TUAN.length;
  const x = i => L + (W - L - R) * i / (n - 1), y = v => T + (H - T - B) * (1 - v);
  const nhay = Math.ceil(n / Math.max(2, Math.floor((W - L - R) / 62))), nhan = t => new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  const cuoi = CAU.map((c, j) => TUAN[n - 1].v[j]).map(v => v == null ? null : y(v));
  if (cuoi[0] != null && cuoi[1] != null && Math.abs(cuoi[0] - cuoi[1]) < 15) { const tren = cuoi[0] <= cuoi[1] ? 0 : 1, g = (cuoi[0] + cuoi[1]) / 2; cuoi[tren] = g - 8; cuoi[1 - tren] = g + 8; }
  o.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="Tỉ lệ vui hoặc tuyệt vời theo tuần, dùng phím mũi tên trái phải để xem từng tuần">
    ${[0, .25, .5, .75, 1].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#EEE8FA"/><text x="${L - 9}" y="${y(v) + 4}" text-anchor="end">${pt(v)}</text>`).join('')}
    ${TUAN.map((w, i) => (n - 1 - i) % nhay ? '' : `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${nhan(w.t)}</text>`).join('')}
    <line id="doc" y1="${T}" y2="${H - B}" stroke="#B9A8E0" visibility="hidden"/>
    ${CAU.map((c, j) => { const p = TUAN.map((w, i) => [i, w.v[j]]).filter(q => q[1] != null); return `<polyline points="${p.map(([i, v]) => x(i) + ',' + y(v)).join(' ')}" fill="none" style="stroke:${c.m}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${p.map(([i, v]) => `<circle cx="${x(i)}" cy="${y(v)}" r="4.5" style="fill:${c.m}" stroke="#fff" stroke-width="2"/>`).join('')}${cuoi[j] == null ? '' : `<text x="${W - R + 11}" y="${cuoi[j] + 4}" style="fill:var(--muc);font-weight:900">${pt(TUAN[n - 1].v[j])}</text>`}`; }).join('')}
  </svg><div class="meo" hidden></div>`;
  const svg = o.firstElementChild, meo = o.lastElementChild, doc = svg.querySelector('#doc'); let dang = n - 1;
  const hien = i => {
    dang = i; const w = TUAN[i]; doc.setAttribute('x1', x(i)); doc.setAttribute('x2', x(i)); doc.setAttribute('visibility', 'visible');
    meo.innerHTML = `Tuần từ ${ngay(w.t)}<br>${CAU.map((c, j) => `<i style="background:${c.m}"></i><b>${pt(w.v[j])}</b> ${c.t}`).join('<br>')}<br>${w.n} em trả lời`;
    meo.hidden = false; const r = meo.offsetWidth; meo.style.left = Math.max(0, x(i) + 12 + r > W ? x(i) - r - 12 : x(i) + 12) + 'px';
  };
  const tat = () => { meo.hidden = true; doc.setAttribute('visibility', 'hidden'); };
  svg.onpointermove = svg.onpointerdown = e => { const b = svg.getBoundingClientRect(); hien(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - b.left) * W / b.width - L) / (W - L - R) * (n - 1))))); };
  svg.onpointerleave = tat; svg.onblur = tat; svg.onfocus = () => hien(dang);
  svg.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); hien(Math.max(0, Math.min(n - 1, dang + d))); } };
}
function veGopY() {
  const o = $('gyDs'); if (!o) return;
  const q = boDau(TIM.trim());
  const ds = traLoi(dangLoc()).filter(e => e.sv_note && (!CHUA_VUI || CAU.some(c => e[c.k] === 1)) && (!q || boDau([e.sv_note, $('anTen').checked ? '' : e.name, e.lop].join(' ')).includes(q)))
    .sort((a, b) => Date.parse(b.sv_at) - Date.parse(a.sv_at));
  $('gySo').textContent = ds.length;
  o.innerHTML = ds.slice(0, SO_GY).map(e => `<div class="gy"><span class="mat">${CAU.map(c => e[c.k] ? `<span role="img" title="${c.n}: ${tenMuc(e[c.k])}" aria-label="${c.n}: ${tenMuc(e[c.k])}">${faceSVG(e[c.k], 32)}</span>` : '').join('')}</span><div><p>${esc(e.sv_note)}</p><small>${esc(tenEm(e))} · ${e.lop === KHONG_LOP ? e.lop.toLowerCase() : 'lớp ' + esc(e.lop)} · ${esc(PHIEN[e.session_id].title)} · ${ngay(e.luc)}</small></div></div>`).join('')
    + (ds.length > SO_GY ? `<button type="button" class="nut them" data-them>Xem thêm ${Math.min(30, ds.length - SO_GY)} góp ý</button>` : '')
    || '<div class="rong"><p>Không có góp ý nào khớp.</p></div>';
}
function ve() {
  const ds = dangLoc(), r = traLoi(ds); SO_GY = 10; $('xl').disabled = !r.length;
  if (BAI && CHUA_BAT) {
    $('nd').innerHTML = `<div class="the rong">${faceSVG(3, 80)}<h2>Cần bật chỗ lưu phiếu một lần</h2><p>Cô mở Supabase, vào SQL Editor, dán toàn bộ <a href="supabase.sql" target="_blank" rel="noopener">tệp này</a> rồi bấm Run. Sau đó mở lại trang này.</p></div>`; return;
  }
  if (!r.length) {
    $('nd').innerHTML = `<div class="the rong">${faceSVG(3, 80)}<h2>${EM.length ? 'Không có kết quả trong phần cô chọn' : 'Chưa có em nào trả lời khảo sát'}</h2><p>${EM.length ? 'Cô thử đổi lớp hoặc khoảng thời gian.' : BAI ? 'Khi các em tải giấy chứng nhận ở bài ClickLearn hoặc bài slide zoom, phiếu khảo sát hiện ra và kết quả về đây.' : 'Khi cô kết thúc một phiên ClassLive, các em sẽ thấy phiếu khảo sát và kết quả hiện ở đây.'}</p></div>${veLoai()}`; return;
  }
  // tỉ lệ trả lời chỉ tính trên các buổi có khảo sát trong phần đang lọc
  const soB = new Set(r.map(e => e.session_id)).size;
  $('nd').innerHTML = `<p class="tomtat">${BAI ? `<b>${r.length}</b> phiếu từ <b>${soB}</b> bài học, các em gửi sau khi tải giấy chứng nhận.` : `<b>${r.length}/${ds.length}</b> ${donVi(ds)} đã trả lời (${pt(r.length / ds.length)}), từ <b>${soB}</b> buổi học. Một em học nhiều buổi thì tính theo từng buổi.${DA_LOAI.length ? ` Không tính ${DA_LOAI.length} buổi đã loại (xem ở cuối trang).` : ''}`}</p>
    <div class="hai">${CAU.map((c, i) => veCau(ds, c, i)).join('')}</div>${veTuan(r)}${veLop(ds)}
    <section class="the"><div class="gydau"><h2>💬 Góp ý của học sinh (<span id="gySo"></span>)</h2><label class="tich"><input type="checkbox" id="chuaVui"${CHUA_VUI ? ' checked' : ''}> Chỉ em thất vọng</label><input class="o" id="tim" type="search" placeholder="🔎 Tìm trong góp ý…" aria-label="Tìm trong góp ý" value="${esc(TIM)}"></div><div id="gyDs"></div></section>${veBuoi(ds)}${veLoai()}`;
  veGopY(); veBieuDo();
}

// ---------- Excel ----------
async function excel() {
  const b = $('xl'); b.disabled = true;
  try {
    const X = await import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs'), wb = X.utils.book_new(), ds = dangLoc(), r = traLoi(ds);
    const them = (ten, dau, dong, rong) => { const s = X.utils.aoa_to_sheet([dau, ...dong]); s['!cols'] = rong.map(wch => ({ wch })); X.utils.book_append_sheet(wb, s, ten); };
    const so = a => CAU.flatMap(c => { const t = tinh(a, c.k); return [...t.dem, t.hl == null ? '' : Math.round(t.hl * 100)]; }), DAU = CAU.flatMap(({ c }) => [...LEVELS.map(l => c + ': ' + l.n), c + ': % vui hoặc tuyệt vời']), BUOI = BAI ? 'Bài học' : 'Buổi học', RONG = [18, 14, 19, 30, 20, 14, 20, 31];
    them('Theo lớp', ['Lớp', BAI ? 'Số bài' : 'Số buổi', 'Trả lời', 'Tham gia', ...DAU, 'Số góp ý'], [...gom(ds, e => e.lop)].filter(([, a]) => traLoi(a).length).sort((a, c) => soLop(a[0], c[0])).map(([l, a]) => { const t = traLoi(a); return [l, new Set(t.map(e => e.session_id)).size, t.length, a.length, ...so(t), t.filter(e => e.sv_note).length]; }), [14, 9, 9, 10, ...RONG, 10]);
    them(BAI ? 'Theo bài' : 'Theo buổi', [BAI ? 'Gần nhất' : 'Ngày', BUOI, 'Trả lời', 'Tham gia', ...DAU], [...gom(ds, e => e.session_id)].filter(([, a]) => traLoi(a).length).sort((a, c) => c[1][0].luc - a[1][0].luc).map(([id, a]) => { const t = traLoi(a); return [ngay(Math.max(...a.map(e => e.luc))), PHIEN[id].title, t.length, a.length, ...so(t)]; }), [12, 44, 9, 10, ...RONG]);
    const an = $('anTen').checked;
    them('Từng em', ['Ngày', BUOI, ...(an ? [] : ['Học sinh']), 'Lớp', ...CAU.map(c => c.c), 'Góp ý'], ds.sort((a, c) => c.luc - a.luc).map(e => [ngay(e.luc), PHIEN[e.session_id].title, ...(an ? [] : [e.name]), e.lop, ...(e.sv_at ? [...CAU.map(c => tenMuc(e[c.k])), e.sv_note || ''] : [...CAU.map(() => CHUA), ''])]), [12, 40, ...(an ? [] : [26]), 12, 12, 12, 60]);
    X.writeFile(wb, (BAI ? 'Khao sat bai tu hoc' : 'Khao sat hoc sinh') + ($('lop').value ? ' - ' + $('lop').value.replace(/[\\/:*?"<>|]+/g, ' ') : '') + '.xlsx');
  } catch (e) { bao('Chưa tạo được Excel: ' + e.message); }
  b.disabled = false;
}

// ---------- nút bấm ----------
$('tg').onchange = () => { $('tuChon').hidden = $('tg').value !== 'tu'; ve(); };
['tu', 'den', 'anTen'].forEach(i => { $(i).onchange = ve; });
$('lop').onchange = () => { moSan(); ve(); };
$('xl').onclick = excel;
$('nguon').onclick = e => { const b = e.target.closest('[data-ng]'); if (b) { BAI = b.dataset.ng === 'bai'; TIM = ''; CHUA_VUI = false; chonNguon(); } };
$('nd').onclick = e => {
  if (e.target.closest('[data-lai]')) return tai();
  if (e.target.closest('[data-them]')) { SO_GY += 30; return veGopY(); }
  const lo = e.target.closest('[data-loai],[data-laylai]'); if (lo) return datLoai(lo.dataset.loai || lo.dataset.laylai, !!lo.dataset.loai, lo);
  const mu = e.target.closest('[data-muc]');
  if (mu) {   // mở / đóng danh sách tên của một mức
    const k = mu.dataset.muc; MO.has(k) ? MO.delete(k) : MO.add(k);
    const ds = dangLoc(); document.querySelectorAll('.cau').forEach((o, i) => { o.outerHTML = veCau(ds, CAU[i], i); });
    return document.querySelector(`[data-muc="${k}"]`).focus({ preventScroll: true });
  }
  const l = e.target.closest('[data-lop]'); if (l) { $('lop').value = l.dataset.lop; moSan(); ve(); scrollTo({ top: 0, behavior: 'smooth' }); }
};
$('nd').addEventListener('input', e => { if (e.target.id === 'tim') TIM = e.target.value; else if (e.target.id === 'chuaVui') CHUA_VUI = e.target.checked; else return; SO_GY = 10; veGopY(); });
$('fDN').onsubmit = async e => {
  e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true; $('loi').textContent = '';
  try { await KHO.dangNhap($('em').value, $('mk').value); $('mk').value = ''; await tai(); } catch (er) { $('loi').textContent = er.message; }
  b.disabled = false;
};
let henVe; addEventListener('resize', () => { clearTimeout(henVe); henVe = setTimeout(veBieuDo, 150); });
tai();
