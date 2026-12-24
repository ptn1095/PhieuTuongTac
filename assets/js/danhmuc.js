/* MÔN – KHỐI – BÀI cô tự thêm, dùng chung cho mọi trang CoThuyTools.
   Gắn: <script src="../assets/js/danhmuc.js"></script> (đặt sau thungrac.js)
   - Thêm ở một trang là mọi trang khác thấy: Ngân hàng câu hỏi, SlideBox, Tạo slide, Kế hoạch dạy học, Góc trò chơi, Tạo phiếu, ClassLive.
   - Lưu trên máy (localStorage.ctt_danhmuc) và trên Google Sheet nhận điểm (trang tính NoiDungTroChoi, dòng "danhmuc-cua-co")
     khi máy đã nhớ mật khẩu trang Giáo viên. Không cần cập nhật Apps Script. Ai có link nhận điểm cũng đọc được dòng này.
   - Dữ liệu: { t, lop: [{ mon, khoi }], bai: [{ mon, khoi, ten }] }. Khối: "3", "10", "Câu lạc bộ"…; "cd" = Chuyên đề.
   - Mã nhóm môn – lớp của SlideBox / Kế hoạch / Trò chơi: tin3, cn5, scratch… như cũ; nhóm cô thêm: "dm-<Môn>-<Khối>" (đọc ngược ra tên được).
   - Xoá thì cất vào Thùng rác chung (loại "danhmuc"). */
(function () {
  'use strict';
  if (window.DanhMuc) return;
  const KHOA = 'ctt_danhmuc', ID = 'danhmuc-cua-co', TRO = 'nganhang-danhmuc';   // "nganhang…" để Góc trò chơi không tải nhầm
  const URL_GS = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec';
  const MON = ['Tin học', 'Công nghệ'], CHUYEN = 'Chuyên đề';
  const CO_SAN = { 'Tin học': ['3', '4', '5', '6', '7', '8', '9', 'cd'], 'Công nghệ': ['3', '4', '5'] };
  const CD = { scratch: 'Scratch', minecraft: 'Minecraft', khac: 'Chuyên đề khác', 'scratch-bvh': 'Scratch – Bùi Việt Hà', 'scratch-tht': 'Scratch – Tin học trẻ' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bo = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
  const docLS = (k, md) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || md; } catch (e) { return md; } };
  const chuan = d => ({ t: +(d && d.t) || 0, lop: Array.isArray(d && d.lop) ? d.lop.filter(x => x && x.mon && x.khoi) : [], bai: Array.isArray(d && d.bai) ? d.bai.filter(x => x && x.mon && x.khoi && x.ten) : [] });
  let DM = chuan(docLS(KHOA, null));

  /* ---------- tên, mã ---------- */
  // tên môn / khối nằm trong mã nhóm, đường dẫn, thuộc tính HTML → bỏ các dấu dễ gây lỗi
  const sachTen = (s, n = 40) => String(s == null ? '' : s).normalize('NFC').replace(/[_:|#&?%+<>"'`~\\/=;,\[\]{}]+/g, ' ').replace(/-/g, '–').replace(/\s+/g, ' ').trim().slice(0, n).trim();
  function chuanMon(s) { const t = sachTen(s); return MON.concat(CHUYEN, DM.lop.map(x => x.mon)).find(m => bo(m) === bo(t)) || t; }
  function chuanKhoi(s) {
    let t = sachTen(s); const so = t.match(/^(?:khối|khoi|lớp|lop|k)?\s*0*(\d{1,2})$/i);
    if (so) return String(+so[1]);
    if (/^(chuyen de|cd)$/.test(bo(t))) return 'cd';
    t = t.replace(/^(?:khối|lớp)\s+/i, '');
    const cu = DM.lop.find(x => bo(x.khoi) === bo(t)); return cu ? cu.khoi : t && t[0].toUpperCase() + t.slice(1);
  }
  const laSo = k => /^\d+$/.test(k);
  const tenKhoi = k => k === 'cd' ? CHUYEN : laSo(k) ? 'Khối ' + k : String(k || '');
  const tenNhom = (mon, khoi) => mon === CHUYEN ? tenKhoi(khoi) : laSo(khoi) ? mon + ' ' + khoi : mon + ' – ' + tenKhoi(khoi);
  function taoId(mon, khoi) {
    if (mon === CHUYEN) { const c = Object.keys(CD).find(k => bo(CD[k]) === bo(khoi)); if (c) return c; }
    if (laSo(khoi) && mon === 'Tin học') return 'tin' + khoi;
    if (laSo(khoi) && mon === 'Công nghệ') return 'cn' + khoi;
    return 'dm-' + mon.replace(/ /g, '_') + '-' + khoi.replace(/ /g, '_');
  }
  function docId(id) {   // mã nhóm → { id, mon, khoi, ten } (đọc được cả khi cô đã gỡ khỏi danh sách)
    id = String(id || ''); let m;
    if (CD[id]) return { id, mon: CHUYEN, khoi: CD[id], ten: CD[id] };
    if ((m = id.match(/^(tin|cn)(\d+)$/))) { const mon = m[1] === 'tin' ? 'Tin học' : 'Công nghệ'; return { id, mon, khoi: m[2], ten: mon + ' ' + m[2] }; }
    if ((m = id.match(/^dm-([^-]+)-([^-]+)$/))) { const mon = m[1].replace(/_/g, ' '), khoi = m[2].replace(/_/g, ' '); return { id, mon, khoi, ten: tenNhom(mon, khoi) }; }
    return null;
  }
  const tenId = id => (docId(id) || {}).ten || '';
  const coSan = (mon, khoi) => mon === CHUYEN ? Object.values(CD).some(t => bo(t) === bo(khoi)) : (CO_SAN[mon] || []).includes(khoi);

  /* ---------- danh sách ---------- */
  const xepKhoi = ds => [...new Set(ds)].sort((a, b) => (a === 'cd') - (b === 'cd') || laSo(b) - laSo(a) || (laSo(a) ? a - b : a.localeCompare(b, 'vi')));
  const dsMon = () => [...new Set(MON.concat(DM.lop.map(x => x.mon)))];
  const khoiThem = mon => xepKhoi(DM.lop.filter(x => !mon || x.mon === mon).map(x => x.khoi));
  const dsKhoi = mon => xepKhoi((mon ? CO_SAN[mon] || (mon === CHUYEN ? Object.values(CD) : []) : CO_SAN['Tin học']).concat(khoiThem(mon)));
  const dsBai = (mon, khoi) => DM.bai.filter(b => (!mon || b.mon === mon) && (!khoi || b.khoi === khoi)).map(b => b.ten);
  const nhom = () => DM.lop.filter(x => !coSan(x.mon, x.khoi)).map(x => docId(taoId(x.mon, x.khoi))).filter(Boolean)
    .sort((a, b) => a.mon.localeCompare(b.mon, 'vi') || xepKhoi([a.khoi, b.khoi]).indexOf(a.khoi) - .5);

  /* ---------- lưu: áp ngay trên máy, rồi gộp với bản trên Google Sheet ---------- */
  const NGHE = new Set(), nghe = f => { NGHE.add(f); return () => NGHE.delete(f); };
  const baoDoi = () => NGHE.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  const gv = () => docLS('coThuyTin_gv', null), url = () => (gv() && gv().url) || URL_GS;
  const ghiMay = () => { try { localStorage.setItem(KHOA, JSON.stringify(DM)); } catch (e) { } };
  async function docMang() {
    const ctl = new AbortController(), h = setTimeout(() => ctl.abort(), 12000);
    try { const d = await fetch(url() + '?action=nddoc&id=' + ID, { cache: 'no-store', signal: ctl.signal }).then(r => r.json()); if (!d.ok) throw new Error(d.loi || 'Chưa đọc được'); return d.bo && d.bo[0] && d.bo[0].nd ? chuan(d.bo[0].nd) : null; }
    finally { clearTimeout(h); }
  }
  async function ghiMang() {
    const g = gv(); if (!g || !g.mk) return false;
    const d = await fetch(url(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: g.mk, id: ID, tro: TRO, ten: 'Môn, khối, bài cô tự thêm', nd: JSON.stringify(DM) }) }).then(r => r.json());
    if (!d.ok) throw new Error(d.loi || 'Chưa lưu được'); return true;
  }
  let hang = Promise.resolve();   // các việc đọc / ghi mạng chạy lần lượt
  const cho = [];                 // thay đổi chưa đưa lên mạng xong
  function sua(f) {   // f sửa thẳng vào dữ liệu, chạy lại nhiều lần vẫn ra một kết quả
    const goc = DM.t; cho.push(f); f(DM); DM.t = Date.now(); ghiMay(); baoDoi();
    hang = hang.then(async () => {
      const m = await docMang();
      if (m && m.t > goc && m.t !== DM.t) {   // máy khác vừa thêm: lấy bản đó rồi áp lại các thay đổi đang chờ
        const cu = JSON.stringify([DM.lop, DM.bai]); cho.forEach(x => x(m)); m.t = Date.now(); DM = m; ghiMay();
        if (JSON.stringify([DM.lop, DM.bai]) !== cu) baoDoi();
      }
      await ghiMang();
    }).catch(e => console.warn('Môn, khối, bài: mới lưu trên máy này', e)).then(() => { cho.splice(cho.indexOf(f), 1); });
    return hang;
  }
  let dangTai = null;
  function tai() {   // đọc bản mới nhất trên mạng (gọi khi mở trang)
    if (!dangTai) dangTai = hang = hang.then(async () => {
      try {
        const m = await docMang();
        if (cho.length) return;   // cô vừa thêm trong lúc chờ: để lượt sau gộp
        if (m && m.t > DM.t) { DM = m; ghiMay(); baoDoi(); }
        else if (DM.t && (!m || m.t < DM.t)) await ghiMang();
      } catch (e) { console.warn('Môn, khối, bài: chưa đọc được trên mạng', e); }
    });
    return dangTai;
  }

  /* ---------- thêm / gỡ ---------- */
  const themLop = (d, mon, khoi) => { if (!coSan(mon, khoi) && !d.lop.some(x => x.mon === mon && x.khoi === khoi)) d.lop.push({ mon, khoi }); };
  const themBai = (d, mon, khoi, ten) => { if (!d.bai.some(x => x.mon === mon && x.khoi === khoi && bo(x.ten) === bo(ten))) d.bai.push({ mon, khoi, ten }); };
  const layLai = x => sua(d => { (x.lop || []).forEach(l => themLop(d, l.mon, l.khoi)); (x.bai || []).forEach(b => themBai(d, b.mon, b.khoi, b.ten)); });
  async function xoa(x) {   // x: { mon } | { mon, khoi } | { mon, khoi, ten }
    const hop = l => l.mon === x.mon && (!x.khoi || l.khoi === x.khoi);
    const du = { lop: x.ten ? [] : DM.lop.filter(hop), bai: DM.bai.filter(b => hop(b) && (!x.ten || b.ten === x.ten)) };
    if (window.ThungRac) await ThungRac.them({ loai: 'danhmuc', ten: x.ten || (x.khoi ? tenNhom(x.mon, x.khoi) : 'Môn ' + x.mon), phu: x.ten ? 'Bài · ' + tenNhom(x.mon, x.khoi) : x.khoi ? 'Khối' : 'Môn', du });
    sua(d => { if (!x.ten) d.lop = d.lop.filter(l => !hop(l)); d.bai = d.bai.filter(b => !(hop(b) && (!x.ten || b.ten === x.ten))); });
  }

  /* ---------- câu cô thêm trong Ngân hàng câu hỏi (để Góc trò chơi, ClassLive lấy được cả môn, khối mới) ---------- */
  async function cauCuaCo() {
    const may = docLS('nh_cua_co', null); let mang = null;
    try { const d = await fetch(url() + '?action=nddoc&id=nganhang-cua-co', { cache: 'no-store' }).then(r => r.json()); mang = d.ok && d.bo && d.bo[0] && d.bo[0].nd; } catch (e) { }
    return ((mang && (!may || (mang.t || 0) > (may.t || 0)) ? mang : may) || {}).cau || [];
  }
  // danh sách kho câu có sẵn + câu cô thêm: kho nào có câu của cô thì thêm `cau`; môn – khối chưa có kho thì thành kho mới (file = '')
  async function gopKho(kho) {
    const ra = kho.map(k => ({ ...k }));
    (await cauCuaCo()).filter(c => !c.hinh && !(c.oh && c.oh.some(Boolean))).forEach(c => {
      let k = ra.find(x => x.mon === c.mon && x.khoi === c.khoi);
      if (!k) ra.push(k = { file: '', ma: 'co:' + c.mon + '|' + c.khoi, mon: c.mon, khoi: c.khoi, so: 0 });
      (k.cau = k.cau || []).push(c); k.so++;
    });
    return ra;
  }

  /* ---------- hộp thêm ---------- */
  const CSS = `
.dm-hop{--dm:#7C4DDB;border:0;border-radius:24px;padding:0;width:min(560px,calc(100vw - 20px));max-height:calc(100dvh - 24px);background:#fff;color:#2B2350;box-shadow:0 24px 70px rgba(30,15,70,.4);font:600 15px/1.4 'Nunito','Be Vietnam Pro',system-ui,sans-serif}
.dm-hop::backdrop{background:rgba(30,20,60,.5)}
.dm-hop *{box-sizing:border-box}
.dm-hop form{display:flex;flex-direction:column;gap:14px;padding:20px 22px;margin:0}
.dm-hop h2{margin:0;font-size:21px;line-height:1.25;color:inherit}
.dm-hop button{font:inherit;cursor:pointer}
.dm-tab{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#F1EBFF;border-radius:14px;padding:4px}
.dm-tab button{border:0;background:none;border-radius:11px;padding:9px 4px;font-weight:800;color:#5B4A8A}
.dm-tab button[aria-pressed=true]{background:var(--dm);color:#fff}
.dm-o{display:flex;flex-direction:column;gap:6px;font-weight:800;font-size:14px}
.dm-hop input[type=text],.dm-hop select,.dm-hop textarea{font:inherit;font-weight:600;font-size:16px;width:100%;border:2px solid #DDD2F5;border-radius:12px;padding:10px 12px;background:#fff;color:inherit;margin:0;min-width:0}
.dm-hop textarea{min-height:96px;resize:vertical}
.dm-hop :is(input,select,textarea,button):focus-visible{outline:3px solid #C9B2FF;outline-offset:1px}
.dm-chip{display:flex;flex-wrap:wrap;gap:7px}
.dm-chip button{min-width:44px;min-height:40px;border:2px solid #DDD2F5;background:#fff;border-radius:999px;padding:4px 14px;font-weight:800;color:inherit}
.dm-chip button[aria-pressed=true]{background:var(--dm);border-color:var(--dm);color:#fff}
.dm-hai{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.dm-ghi{font-size:13.5px;font-weight:600;color:#6B6189}
.dm-loi{color:#B42318;font-weight:800;font-size:14px}.dm-loi:empty{display:none}
.dm-cuoi{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
.dm-cuoi button{border:0;border-radius:14px;padding:11px 20px;font-weight:800;background:#EEE8FA;color:#4A3B78}
.dm-cuoi button[type=submit]{background:var(--dm);color:#fff}
.dm-co{border-top:2px dashed #E6DDF8;padding-top:12px}
.dm-co summary{cursor:pointer;font-weight:800}
.dm-ds{max-height:220px;overflow:auto;margin-top:8px;display:flex;flex-direction:column;gap:4px}
.dm-ds>div{display:flex;align-items:center;gap:8px;background:#F8F5FF;border-radius:10px;padding:4px 4px 4px 12px;font-size:14.5px}
.dm-ds>div>span{flex:1;min-width:0;overflow-wrap:anywhere}
.dm-ds .c2{margin-left:18px}.dm-ds .c3{margin-left:36px;font-weight:600}
.dm-ds button{border:0;background:none;border-radius:8px;min-width:38px;min-height:36px}.dm-ds button:hover{background:#FFE1E1}
.dm-nut{border:2px dashed currentColor!important;background:transparent!important;box-shadow:none!important;cursor:pointer}
.dm-kem{display:flex;gap:6px;align-items:stretch;min-width:0;flex:1}.dm-kem>:first-child{flex:1;min-width:0}
.dm-cong{flex:none;min-width:44px;min-height:40px;border:2px dashed #A98BE8;border-radius:12px;background:#F6F1FF;color:#6A3FC9;font:800 18px/1 system-ui,sans-serif;cursor:pointer}
.dm-cong:hover{background:#E9DEFF}
@media(max-width:480px){.dm-hop form{padding:16px}.dm-hai{grid-template-columns:1fr}.dm-cuoi button{flex:1}}`;
  const ganCSS = () => { if (document.getElementById('dmCSS')) return; const s = document.createElement('style'); s.id = 'dmCSS'; s.textContent = CSS; document.head.append(s); };
  const TEN = { mon: 'môn', khoi: 'khối', bai: 'bài' };
  // nút ＋ nhỏ đặt cạnh ô chọn; bấm thì gọi mo() (trang tự gắn onclick)
  const nutCong = (loai, id) => { ganCSS(); return `<button type="button" class="dm-cong" ${id ? `id="${id}"` : ''} title="Thêm ${TEN[loai]} mới" aria-label="Thêm ${TEN[loai]} mới">＋</button>`; };

  /* o: { loai: 'mon'|'khoi'|'bai', mon, khoi, nhom (mã nhóm, thay cho mon + khoi), xong({ loai, mon, khoi, bai, id }) } */
  function mo(o) {
    ganCSS(); o = { loai: 'mon', ...o };
    const g = o.nhom && docId(o.nhom); let mon = (g ? g.mon : o.mon) || 'Tin học', khoi = (g ? g.khoi : o.khoi) || '', loai = o.loai, xem = false;
    const h = document.createElement('dialog'); h.className = 'dm-hop'; h.setAttribute('aria-label', 'Thêm môn, khối, bài'); document.body.append(h);
    const q = s => h.querySelector(s), tat = () => { h.close(); h.remove(); };
    const op = (ds, v, ten = x => x) => ds.map(x => `<option value="${esc(x)}"${x === v ? ' selected' : ''}>${esc(ten(x))}</option>`).join('');
    const monCo = () => [...new Set(dsMon().concat(CHUYEN, mon))];
    const chips = bot => `<div class="dm-chip">${'123456789'.split('').filter(k => !bot.includes(k)).map(k => `<button type="button" data-k="${k}" aria-pressed="false">${k}</button>`).join('')}</div>`;
    function cay() {
      const cac = [...new Set(DM.lop.map(x => x.mon).concat(DM.bai.map(x => x.mon)))];
      if (!cac.length) return '';
      const nut = (m, k, t, ten) => `<button type="button" data-xoa="${esc(JSON.stringify({ mon: m, ...(k ? { khoi: k } : {}), ...(t ? { ten: t } : {}) }))}" title="Xoá ${esc(ten)}" aria-label="Xoá ${esc(ten)}">🗑</button>`;
      return `<details class="dm-co"${xem ? ' open' : ''}><summary>📋 Môn, khối, bài cô đã thêm</summary><div class="dm-ds">${cac.map(m =>
        `<div><span>📚 ${esc(m)}</span>${MON.includes(m) || m === CHUYEN ? '' : nut(m, '', '', 'môn ' + m)}</div>` + xepKhoi(DM.lop.concat(DM.bai).filter(x => x.mon === m).map(x => x.khoi)).map(k =>
          `<div class="c2"><span>🏫 ${esc(tenKhoi(k))}</span>${coSan(m, k) ? '' : nut(m, k, '', tenNhom(m, k))}</div>` + DM.bai.filter(b => b.mon === m && b.khoi === k).map(b => `<div class="c3"><span>📖 ${esc(b.ten)}</span>${nut(m, k, b.ten, b.ten)}</div>`).join('')).join('')).join('')}</div></details>`;
    }
    function ve() {
      if (loai === 'bai') { const ds = dsKhoi(mon); if (!ds.includes(khoi) && !(g && mon === g.mon)) khoi = ds[0] || ''; }
      const oMon = `<label class="dm-o">Môn<select id="dmMon">${op(monCo(), mon)}</select></label>`;
      h.innerHTML = `<form novalidate><h2>➕ Thêm ${TEN[loai]} mới</h2>
        <div class="dm-tab">${[['mon', '📚 Môn'], ['khoi', '🏫 Khối'], ['bai', '📖 Bài']].map(([k, t]) => `<button type="button" data-tab="${k}" aria-pressed="${k === loai}">${t}</button>`).join('')}</div>
        ${loai === 'mon' ? `<label class="dm-o">Tên môn<input type="text" id="dmTen" maxlength="40" placeholder="VD: Toán, Tiếng Việt, Robotics" autocomplete="off"></label>
          <div class="dm-o">Các khối học môn này (chọn được nhiều)${chips([])}</div><label class="dm-o">Khối khác (nếu có)<input type="text" id="dmKhac" placeholder="VD: 10, Câu lạc bộ" autocomplete="off"></label>`
        : loai === 'khoi' ? `${oMon}<div class="dm-o">Khối muốn thêm (chọn được nhiều)${chips(dsKhoi(mon))}</div>
          <label class="dm-o">Khối khác<input type="text" id="dmKhac" placeholder="VD: 10, Câu lạc bộ, Đội tuyển Robot" autocomplete="off"></label>`
        : `<div class="dm-hai">${oMon}<label class="dm-o">Khối<select id="dmKhoi">${op([...new Set(dsKhoi(mon).concat(khoi || []))], khoi, tenKhoi)}</select></label></div>
          <label class="dm-o">Tên bài (mỗi dòng một bài)<textarea id="dmBai" placeholder="Bài 1. Các số trong phạm vi 10 000&#10;Bài 2. Phép cộng"></textarea></label>`}
        <div class="dm-loi" role="alert"></div>
        <div class="dm-ghi">Thêm một lần, dùng được ở mọi trang CoThuyTools. ${gv() && gv().mk ? '☁️ Máy khác của cô cũng thấy.' : '💾 Đang lưu trên máy này; cô đăng nhập mật khẩu trang Giáo viên thì máy khác cũng thấy.'}</div>
        <div class="dm-cuoi"><button type="button" data-dong>Đóng</button><button type="submit">➕ Thêm</button></div>${cay()}</form>`;
      const d = q('details'); if (d) d.ontoggle = () => { xem = d.open; };
      const f = q('#dmTen') || q('#dmBai') || (loai === 'khoi' && q('.dm-chip button')); if (f) f.focus();
    }
    const loi = t => { q('.dm-loi').textContent = t; };
    h.addEventListener('keydown', e => e.stopPropagation());   // Esc, phím tắt không lọt xuống hộp thoại / trang bên dưới
    h.addEventListener('paste', e => e.stopPropagation());
    h.addEventListener('close', () => h.remove());
    h.addEventListener('change', e => { if (e.target.id === 'dmMon') { mon = e.target.value; const chu = q('#dmBai') && q('#dmBai').value; ve(); if (chu) q('#dmBai').value = chu; } if (e.target.id === 'dmKhoi') khoi = e.target.value; });
    h.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('dong' in b.dataset) return tat();
      if (b.dataset.tab) { loai = b.dataset.tab; return ve(); }
      if (b.dataset.k) return b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      if (b.dataset.xoa) {
        const x = JSON.parse(b.dataset.xoa), ten = x.ten || (x.khoi ? tenNhom(x.mon, x.khoi) : 'môn ' + x.mon);
        if (!confirm('Chuyển “' + ten + '”' + (x.ten ? '' : ' (kèm các bài trong danh sách này)') + ' vào Thùng rác?\nCâu hỏi, slide, kế hoạch, trò chơi cô đã làm KHÔNG bị xoá; mục nào còn nội dung thì vẫn hiện để cô mở.' + (window.ThungRac ? '\n' + ThungRac.cau() : ''))) return;
        b.disabled = true;
        try { await xoa(x); xem = true; ve(); } catch (er) { b.disabled = false; loi('Chưa xoá được: ' + er.message); }
      }
    });
    h.addEventListener('submit', e => {
      e.preventDefault();
      if (loai === 'bai') {
        const ds = [...new Set(q('#dmBai').value.split(/\n/).map(x => x.replace(/\s+/g, ' ').trim().slice(0, 160)).filter(Boolean))];
        if (!khoi) return loi('Môn này chưa có khối nào. Cô bấm 🏫 Khối ở trên để thêm khối trước nhé.');
        if (!ds.length) return loi('Cô gõ tên bài nhé.');
        const m = mon, k = khoi; sua(d => { themLop(d, m, k); ds.forEach(t => themBai(d, m, k, t)); });
      } else {
        const t = loai === 'mon' ? chuanMon(q('#dmTen').value) : mon;
        if (!t) return loi('Cô gõ tên môn nhé.');
        const ks = [...new Set([...h.querySelectorAll('[data-k][aria-pressed=true]')].map(b => b.dataset.k).concat(q('#dmKhac').value.split(/[,;]/).map(chuanKhoi).filter(Boolean)))];
        if (!ks.length) return loi('Cô chọn ít nhất một khối nhé.');
        const moi = ks.filter(k => !dsKhoi(t).includes(k) && !coSan(t, k));
        if (!moi.length) return loi('Khối này đã có sẵn trong ' + (t === CHUYEN ? 'Chuyên đề' : 'môn ' + t) + ' rồi.');
        mon = t; khoi = moi[0]; sua(d => moi.forEach(k => themLop(d, t, k)));
        ks.length = 0; ks.push(...moi);
      }
      const bai = loai === 'bai' ? q('#dmBai').value.split(/\n/).map(x => x.replace(/\s+/g, ' ').trim().slice(0, 160)).filter(Boolean)[0] : '';
      tat(); if (o.xong) o.xong({ loai, mon, khoi, bai, id: taoId(mon, khoi) });
    });
    ve(); h.showModal();
    const f = q('#dmTen') || q('#dmBai'); if (f) f.focus();
  }

  window.DanhMuc = { MON, CHUYEN, dsMon, dsKhoi, khoiThem, dsBai, nhom, taoId, docId, tenId, tenKhoi, tenNhom, xepKhoi, coSan, mo, nutCong, ganCSS, nghe, tai, layLai, gopKho, bo };
})();
