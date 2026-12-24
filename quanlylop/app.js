/* Khu vườn lớp học – Quản lí học sinh & giáo viên.
   BÍ MẬT: danh sách chỉ lưu trong bộ nhớ trình duyệt của máy cô (xem assets/js/dslop.js),
   không gửi lên mạng, không nằm trong kho GitHub. Nút "Xoá dữ liệu trên máy này" xoá sạch.
   Chỉ đọc các cột cần thiết; các trang tính và cột khác bị bỏ qua. */
(function () {
  'use strict';

  /* ---------------- Tiện ích ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bo = (s) => String(s == null ? '' : s).replace(/ /g, ' ').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim();
  const sach = (s) => String(s == null ? '' : s).replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
  const vnSo = (a, b) => String(a).localeCompare(String(b), 'vi', { numeric: true, sensitivity: 'base' });
  let hanBao;
  function bao(t) { const b = $('#bao'); b.textContent = t; b.classList.add('hien'); clearTimeout(hanBao); hanBao = setTimeout(() => b.classList.remove('hien'), 2600); }
  async function chep(t, loi) {
    try { await navigator.clipboard.writeText(t); }
    catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
    bao(loi || 'Đã sao chép');
  }
  const MAU = [
    { c: '#FF8FB8', d: '#E0628F', n: '#FFE6F0' }, { c: '#6FCF7F', d: '#43A957', n: '#E6F8E9' },
    { c: '#FFC93E', d: '#E2AE2B', n: '#FFF5D6' }, { c: '#B796FF', d: '#8C66E6', n: '#F1EAFF' },
    { c: '#7FD3FF', d: '#4AAEE0', n: '#E4F6FF' }, { c: '#FFA07A', d: '#E27A52', n: '#FFEDE4' },
    { c: '#5FD6C4', d: '#35AE9C', n: '#E0F8F4' }, { c: '#F28BE0', d: '#C85FB6', n: '#FDE6F8' },
    { c: '#A3D65C', d: '#7DB036', n: '#F0F9E2' }
  ];
  const mauKhoi = (k) => MAU[(parseInt(k, 10) || 0) % MAU.length];

  /* ---------------- Dữ liệu (chỉ trong bộ nhớ) ---------------- */
  let D = null;        // { hs:[], gv:[], lop:Map, khoi:[] }
  let lopCuaToi = new Set(); // tên lớp cô đánh dấu (lưu trên máy)
  let tabHien = 'tracuu';

  /* ---------------- Đọc Excel ---------------- */
  const laMa = (h) => /^(mshs|mhs|ma hs|ma hoc sinh|ma so hoc sinh)$/.test(h);
  const laTen = (h) => /^(ho va ten|ho ten|ho va ten hoc sinh|ten hoc sinh)$/.test(h);
  const laLop = (h) => /^lop( |$|\d)/.test(h) && !/ace|cu|truoc|dang ky/.test(h);
  const laKhoi = (h) => /^khoi( |$|\d)/.test(h);

  function timDauBang(rows, kiem) {
    for (let r = 0; r < Math.min(rows.length, 12); r++) {
      const h = (rows[r] || []).map(bo);
      const kq = kiem(h);
      if (kq) return { r, h, cot: kq };
    }
    return null;
  }
  function cotHS(h) {
    const tim = (f) => h.findIndex(f);
    const c = {
      ma: tim(laMa), ten: tim(laTen), lop: tim(laLop), khoi: tim(laKhoi),
      ns: tim((x) => /^ngay sinh$/.test(x)), ngay: tim((x) => x === 'ngay'), thang: tim((x) => x === 'thang'),
      nam: tim((x) => x === 'nam' || x === 'nam sinh'), gt: tim((x) => /^gioi tinh/.test(x))
    };
    return c.ma >= 0 && c.ten >= 0 && c.lop >= 0 ? c : null;
  }
  function cotGV(h) {
    const tim = (f) => h.findIndex(f);
    const c = {
      khoi: tim(laKhoi), lop: tim((x) => x === 'lop' || laLop(x)), phong: tim((x) => /^phong/.test(x)),
      gvcn: tim((x) => x === 'gvcn'), emcn: tim((x) => /email gvcn/.test(x)), sdtcn: tim((x) => /(sdt|dien thoai) gvcn/.test(x)),
      gvbt: tim((x) => x === 'gvbt'), embt: tim((x) => /email gvbt/.test(x)), sdtbt: tim((x) => /(sdt|dien thoai) gvbt/.test(x)),
      gc: h.map((x, i) => (/^ghi chu/.test(x) ? i : -1)).filter((i) => i >= 0)
    };
    return c.lop >= 0 && (c.gvcn >= 0 || c.gvbt >= 0) ? c : null;
  }

  function ngaySinh(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number' && v > 1000 && v < 80000) {
      const p = XLSX.SSF.parse_date_code(v);
      if (p) return { d: p.d, m: p.m, y: p.y };
    }
    const s = String(v).trim();
    let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
    if (m) return { d: +m[1], m: +m[2], y: +m[3] };
    m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return { d: +m[3], m: +m[2], y: +m[1] };
    return null;
  }
  function soDT(v) {
    let s = String(v == null ? '' : v).replace(/[^\d+]/g, '');
    if (/^\d{9}$/.test(s)) s = '0' + s;
    return s;
  }
  const dtDep = (s) => (s.length === 10 ? s.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3') : s);
  const gioiTinh = (v) => { const b = bo(v); return b === 'nam' ? 'Nam' : (b === 'nu' ? 'Nữ' : sach(v)); };
  const khoiTuLop = (l) => { const m = String(l).match(/^(\d+)/); return m ? m[1] : ''; };

  function docSo(buf) {
    // Lượt 1: chỉ đọc vài dòng đầu mỗi trang để tìm đúng trang cần.
    const nhe = XLSX.read(buf, { type: 'array', sheetRows: 12 });
    const canHS = [], canGV = [];
    nhe.SheetNames.forEach((n) => {
      const rows = XLSX.utils.sheet_to_json(nhe.Sheets[n], { header: 1, raw: true, defval: '' });
      if (timDauBang(rows, cotHS)) canHS.push(n);
      else if (timDauBang(rows, cotGV)) canGV.push(n);
    });
    if (!canHS.length && !canGV.length) return null;
    // Lượt 2: chỉ đọc trọn các trang cần (trang khác không được mở).
    const wb = XLSX.read(buf, { type: 'array', sheets: canHS.concat(canGV) });
    const hs = [], daCo = new Set(), gv = [];
    canHS.forEach((n) => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '' });
      const t = timDauBang(rows, cotHS); const c = t.cot;
      for (let r = t.r + 1; r < rows.length; r++) {
        const x = rows[r]; const ma = sach(x[c.ma]); const ten = sach(x[c.ten]); const lop = sach(x[c.lop]);
        if (!ten || !lop) continue;
        const khoa = ma || (ten + '|' + lop);
        if (daCo.has(khoa)) continue; daCo.add(khoa);
        let ns = null;
        if (c.ngay >= 0 && c.thang >= 0 && c.nam >= 0 && +x[c.ngay] && +x[c.thang] && +x[c.nam]) ns = { d: +x[c.ngay], m: +x[c.thang], y: +x[c.nam] };
        if (!ns && c.ns >= 0) ns = ngaySinh(x[c.ns]);
        hs.push({
          ma, ten, lop, ns, gt: c.gt >= 0 ? gioiTinh(x[c.gt]) : '',
          khoi: (c.khoi >= 0 && String(x[c.khoi]).match(/\d+/)) ? String(x[c.khoi]).match(/\d+/)[0] : khoiTuLop(lop),
          tim: bo(ten + ' ' + ma), stt: hs.length
        });
      }
    });
    canGV.forEach((n) => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '' });
      const t = timDauBang(rows, cotGV); const c = t.cot;
      const g = (x, i) => (i >= 0 ? sach(x[i]) : '');
      for (let r = t.r + 1; r < rows.length; r++) {
        const x = rows[r]; const lop = g(x, c.lop);
        if (!lop) continue;
        gv.push({
          lop, khoi: (g(x, c.khoi).match(/\d+/) || [khoiTuLop(lop)])[0], phong: g(x, c.phong),
          gvcn: g(x, c.gvcn), emcn: g(x, c.emcn), sdtcn: soDT(g(x, c.sdtcn)),
          gvbt: g(x, c.gvbt), embt: g(x, c.embt), sdtbt: soDT(g(x, c.sdtbt)),
          gc: c.gc.map((i) => g(x, i)).filter(Boolean).join(' · ')
        });
      }
    });
    return dungDL(hs, gv);
  }

  function dungDL(hs, gv) {
    const lop = new Map();
    const lay = (ten, khoi) => { if (!lop.has(ten)) lop.set(ten, { ten, khoi, hs: [], pc: null }); return lop.get(ten); };
    hs.forEach((h) => lay(h.lop, h.khoi).hs.push(h));
    gv.forEach((p) => { const l = lay(p.lop, p.khoi); l.pc = p; if (!l.khoi) l.khoi = p.khoi; });
    const khoi = Array.from(new Set(Array.from(lop.values()).map((l) => l.khoi).filter(Boolean))).sort((a, b) => a - b);
    // Danh bạ giáo viên (gộp theo email hoặc tên)
    const ds = new Map();
    const them = (ten, em, sdt, vai, p) => {
      if (!ten) return;
      const k = (em || bo(ten)).toLowerCase();
      if (!ds.has(k)) ds.set(k, { ten, em, sdt, vai: [], khoi: new Set(), phong: new Set(), tk: '' });
      const g = ds.get(k); if (!g.em && em) g.em = em; if (!g.sdt && sdt) g.sdt = sdt;
      g.vai.push({ vai, lop: p.lop }); if (p.khoi) g.khoi.add(p.khoi); if (p.phong) g.phong.add(p.phong);
      if (vai === 'GVCN' && /truong khoi|to truong|pho khoi/.test(bo(p.gc))) g.tk = p.gc;
    };
    gv.forEach((p) => { them(p.gvcn, p.emcn, p.sdtcn, 'GVCN', p); them(p.gvbt, p.embt, p.sdtbt, 'GVBT', p); });
    const dsGV = Array.from(ds.values()).map((g) => ({ ...g, tim: bo([g.ten, g.em, g.vai.map((v) => v.lop).join(' '), Array.from(g.phong).join(' ')].join(' ')) }));
    dsGV.sort((a, b) => vnSo(tenGoi(a.ten), tenGoi(b.ten)) || vnSo(a.ten, b.ten));
    return { hs, gv, lop, khoi, dsGV };
  }
  const tenGoi = (t) => { const p = sach(t).split(' '); return p[p.length - 1] || ''; };
  const xepTen = (a, b) => vnSo(tenGoi(a.ten), tenGoi(b.ten)) || vnSo(a.ten, b.ten);
  const dsLop = () => Array.from(D.lop.values()).sort((a, b) => (a.khoi - b.khoi) || vnSo(a.ten, b.ten));

  function docFile(file) {
    return new Promise((ok, loi) => {
      const fr = new FileReader();
      fr.onload = () => { try { ok(docSo(new Uint8Array(fr.result))); } catch (e) { loi(e); } };
      fr.onerror = () => loi(fr.error);
      fr.readAsArrayBuffer(file);
    });
  }

  async function napFile(file) {
    if (!file) return;
    bao('Đang đọc file trên máy…');
    try {
      const kq = await docFile(file);
      if (!kq || (!kq.hs.length && !kq.gv.length)) { bao('Không tìm thấy trang danh sách học sinh hay phân công giáo viên trong file này.'); return; }
      D = kq;
      const daLuu = window.DSLop && DSLop.luu(kq);
      batDau();
      bao(`Đã đọc ${kq.hs.length} học sinh, ${kq.lop.size} lớp` + (daLuu ? ' và lưu trên máy này' : ''));
    } catch (e) { console.error(e); bao('Không đọc được file. Cô thử lưu lại dạng .xlsx rồi mở lại nhé.'); }
  }
  function tuMayNay() {
    const d = window.DSLop && DSLop.tai();
    if (!d || !d.hs) return false;
    D = dungDL(d.hs.map((h, i) => ({ ...h, tim: bo(h.ten + ' ' + h.ma), stt: i })), d.gv || []);
    D.capNhat = d.capNhat || '';
    return true;
  }

  /* ---------------- Lớp của tôi, nhóm tự tạo (chỉ lưu tên lớp / mã HS trên máy) ---------------- */
  const KHOA_CUATOI = 'vuonlop_cuatoi';
  function docCuaToi() { try { return new Set(JSON.parse(localStorage.getItem(KHOA_CUATOI) || '[]')); } catch (e) { return new Set(); } }
  function luuCuaToi() { try { localStorage.setItem(KHOA_CUATOI, JSON.stringify(Array.from(lopCuaToi))); } catch (e) {} }
  lopCuaToi = docCuaToi();
  let NHOM = window.DSLop ? DSLop.nhom() : [];
  const luuNhom = () => window.DSLop && DSLop.luuNhom(NHOM);
  const theoMa = () => { const m = new Map(); D.hs.forEach((h) => h.ma && m.set(h.ma, h)); return m; };
  const hsNhom = (n) => { const m = theoMa(); return n.ma.map((x) => m.get(x)).filter(Boolean); };
  const ngauNhien = (ten, kieu) => `/NgauNhienCoThuyTin/?lop=${encodeURIComponent(ten)}${kieu === 'nhom' ? '#nhom' : '#chon'}`;

  /* ---------------- Tổng quan (ẩn, bấm nút mới hiện) ---------------- */
  function batDau() {
    $('#nap').hidden = true; $('#thanh').hidden = false; $('#nutTQ').hidden = false;
    const nam = D.hs.filter((h) => h.gt === 'Nam').length, nu = D.hs.filter((h) => h.gt === 'Nữ').length;
    const so = [
      ['Học sinh', D.hs.length, MAU[0]], ['Lớp', D.lop.size, MAU[1]], ['Giáo viên', D.dsGV.length, MAU[3]],
      ['Nam', nam, MAU[4]], ['Nữ', nu, MAU[7]]
    ];
    $('#sohoa').innerHTML = so.map(([t, s, m]) => `<div class="bong" style="background:linear-gradient(180deg,${m.c}cc,${m.c});--d:${m.d}"><b>${s.toLocaleString('vi-VN')}</b><span>${t}</span></div>`).join('');
    $('#capnhat').textContent = D.capNhat ? `Danh sách lưu trên máy này từ ${D.capNhat}.` : 'Danh sách đã lưu trên máy này.';
    if (!khoiDangChon) khoiDangChon = lopCuaToi.size ? '*' : (D.khoi[0] || '');
    moTab(tabHien);
  }
  function quenMay() {
    if (!confirmXoa) { confirmXoa = Date.now(); $('#xoadl').textContent = '❓ Bấm lần nữa để xoá'; setTimeout(() => { confirmXoa = 0; const b = $('#xoadl'); if (b) b.textContent = '🧹 Xoá dữ liệu trên máy này'; }, 3000); return; }
    confirmXoa = 0;
    if (window.DSLop) DSLop.quenMay();
    if (window.ThungRac) ThungRac.quen(['lop', 'sodo']);   // tên học sinh cất tạm trong thùng rác cũng xoá theo
    try { localStorage.removeItem(KHOA_CUATOI); } catch (e) {}
    D = null; lopCuaToi = new Set(); NHOM = window.DSLop ? DSLop.nhom() : [];
    $$('.tab').forEach((t) => (t.hidden = true));
    ['#kqtim', '#luoiLop', '#inLop', '#dsgv', '#dssn', '#kqss', '#khoiLop', '#khoiGV', '#sohoa'].forEach((s) => ($(s).innerHTML = ''));
    $('#otim').value = ''; $('#timgv').value = '';
    $('#nap').hidden = false; $('#tongquan').hidden = true; $('#thanh').hidden = true; $('#nutTQ').hidden = true;
    $('#chonfile').value = '';
    bao('Đã xoá dữ liệu học sinh khỏi máy này');
  }
  let confirmXoa = 0;

  /* ---------------- Tab ---------------- */
  function moTab(t) {
    tabHien = t;
    $$('.canh').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
    $$('.tab').forEach((s) => (s.hidden = s.id !== 'tab-' + t));
    if (!D) return;
    ({ tracuu: veTraCuu, lop: veLop, gv: veGV, sn: veSN, ss: () => {} })[t]();
  }

  /* ---------------- 1. Tra cứu ---------------- */
  const tuoi = (ns) => { if (!ns) return ''; const n = new Date(); let t = n.getFullYear() - ns.y; if (n.getMonth() + 1 < ns.m || (n.getMonth() + 1 === ns.m && n.getDate() < ns.d)) t--; return t; };
  const nsStr = (ns) => (ns ? `${String(ns.d).padStart(2, '0')}/${String(ns.m).padStart(2, '0')}/${ns.y}` : '');
  const goiDT = (s) => (s ? `<a href="tel:${esc(s)}">📞 ${esc(dtDep(s))}</a>` : '');
  const thuDT = (s) => (s ? `<a href="mailto:${esc(s)}">✉️ ${esc(s)}</a>` : '');

  function theHS(h) {
    const l = D.lop.get(h.lop); const p = l && l.pc; const m = mauKhoi(h.khoi);
    const nh = NHOM.filter((n) => n.ma.includes(h.ma)).map((n) => n.ten);
    return `<div class="thehs" style="--vien:${m.c}">
      <h3>${esc(h.ten)}</h3>
      ${h.ma ? `<span class="ma" data-chep="${esc(h.ma)}" title="Bấm để sao chép">${esc(h.ma)} ⧉</span>` : ''}
      <dl>
        <dt>Lớp</dt><dd><button class="nhanlop" data-lop="${esc(h.lop)}">${esc(h.lop)}</button>${p && p.phong ? ` · phòng ${esc(p.phong)}` : ''}</dd>
        ${nh.length ? `<dt>Nhóm</dt><dd>🏆 ${esc(nh.join(', '))}</dd>` : ''}
        ${h.ns ? `<dt>Ngày sinh</dt><dd>${nsStr(h.ns)} (${tuoi(h.ns)} tuổi)</dd>` : ''}
        ${h.gt ? `<dt>Giới tính</dt><dd>${esc(h.gt)}</dd>` : ''}
        ${p && p.gvcn ? `<dt>GVCN</dt><dd>${esc(p.gvcn)}<br>${goiDT(p.sdtcn)}</dd>` : ''}
        ${p && p.gvbt ? `<dt>GVBT</dt><dd>${esc(p.gvbt)}<br>${goiDT(p.sdtbt)}</dd>` : ''}
      </dl></div>`;
  }
  function theGV(g) {
    const m = MAU[(g.ten.length + (g.em || '').length) % MAU.length];
    const chu = tenGoi(g.ten).charAt(0).toUpperCase();
    return `<div class="thegv"><div class="avt" style="--c:${m.c};--d:${m.d}">${esc(chu)}</div><div>
      <h3>${esc(g.ten)}</h3>
      <div class="vai">${g.vai.map((v) => `<span class="${v.vai === 'GVCN' ? 'cn' : ''}">${v.vai} ${esc(v.lop)}</span>`).join('')}${g.tk ? `<span class="tk">${esc(g.tk)}</span>` : ''}</div>
      <div class="lienhe">${goiDT(g.sdt)}${thuDT(g.em)}${g.phong.size ? `<span>🚪 Phòng ${esc(Array.from(g.phong).join(', '))}</span>` : ''}</div>
    </div></div>`;
  }
  function veTraCuu() {
    const q = bo($('#otim').value); const kq = $('#kqtim');
    if (!q) { kq.innerHTML = `<div class="trong" style="grid-column:1/-1"><span class="to">🌻</span>Gõ vài chữ của tên (không cần dấu) hoặc mã học sinh.<br>Ví dụ: <i>diệu anh</i>, <i>dieu anh 1g1</i>, <i>FCG11446</i></div>`; return; }
    const tu = q.split(' ');
    const hs = D.hs.filter((h) => tu.every((t) => h.tim.includes(t) || bo(h.lop) === t)).slice(0, 60);
    const gv = D.dsGV.filter((g) => tu.every((t) => g.tim.includes(t))).slice(0, 20);
    if (!hs.length && !gv.length) { kq.innerHTML = `<div class="trong" style="grid-column:1/-1"><span class="to">🍃</span>Không thấy ai khớp với “${esc($('#otim').value)}”.</div>`; return; }
    kq.innerHTML = hs.map(theHS).join('') + gv.map(theGV).join('');
  }

  /* ---------------- 2. Danh sách lớp + nhóm (Đội tuyển) ---------------- */
  let khoiDangChon = '', lopDangChon = '', xepTheoTen = false, xemSoDo = false;
  function nutKhoi(hop, dangChon, coTatCa) {
    const laLopTab = hop.id === 'khoiLop';
    hop.innerHTML = (coTatCa ? `<button data-k="" class="${dangChon === '' ? 'on' : ''}">Tất cả</button>` : '') +
      (laLopTab && lopCuaToi.size ? `<button data-k="*" class="${dangChon === '*' ? 'on' : ''}">⭐ Lớp của tôi</button>` : '') +
      (laLopTab ? `<button data-k="DT" class="${dangChon === 'DT' ? 'on' : ''}">🏆 Lớp tự tạo</button>` : '') +
      D.khoi.map((k) => `<button data-k="${esc(k)}" class="${dangChon === k ? 'on' : ''}">Khối ${esc(k)}</button>`).join('') +
      (laLopTab ? '<button class="taomoi" data-tao="1">＋ Tạo lớp mới</button>' : '');
  }
  function oNhom(n, i) {
    const m = MAU[(i + 3) % MAU.length]; const id = 'nhom:' + i;
    return `<button class="olop ${id === lopDangChon ? 'on' : ''}" data-lop="${esc(id)}" style="--c:${m.c};--d:${m.d};--n:${m.n}"><span class="sao">🏆</span><b class="nho">${esc(n.ten)}</b><span>${n.ma.length} HS</span></button>`;
  }
  function veLop() {
    if (khoiDangChon === '*' && !lopCuaToi.size) khoiDangChon = D.khoi[0] || '';
    nutKhoi($('#khoiLop'), khoiDangChon, false);
    let html;
    if (khoiDangChon === 'DT') {
      html = NHOM.map(oNhom).join('') + '<button class="olop them" id="taoNhom" style="--c:#ddd;--d:#c9c9c9;--n:#fff"><b>＋</b><span>Tạo lớp mới</span></button>';
    } else {
      const ds = dsLop().filter((l) => (khoiDangChon === '*' ? lopCuaToi.has(l.ten) : l.khoi === khoiDangChon));
      html = (khoiDangChon === '*' ? NHOM.map((n, i) => (lopCuaToi.has('nhom:' + n.ten) ? oNhom(n, i) : '')).join('') : '') + ds.map((l) => {
        const m = mauKhoi(l.khoi);
        return `<button class="olop ${l.ten === lopDangChon ? 'on' : ''}" data-lop="${esc(l.ten)}" style="--c:${m.c};--d:${m.d};--n:${m.n}">
          ${lopCuaToi.has(l.ten) ? '<span class="sao">⭐</span>' : ''}<b>${esc(l.ten)}</b><span>${l.hs.length} HS${l.pc && l.pc.phong ? ' · ' + esc(l.pc.phong) : ''}</span></button>`;
      }).join('');
    }
    $('#luoiLop').innerHTML = html || '<div class="trong">Chưa có lớp nào.</div>';
    const t = $('#taoNhom'); if (t) t.onclick = taoLopMoi;
    veMotLop();
  }
  function taoLopMoi() {
    const ten = (prompt('Tên lớp mới (ví dụ: CLB Robotics, Đội tuyển Tin K4-5):') || '').trim(); if (!ten) return;
    if (NHOM.some((n) => n.ten === ten) || D.lop.has(ten)) { bao('Đã có lớp tên “' + ten + '”, cô đặt tên khác nhé.'); return; }
    NHOM.push({ ten, ma: [] }); luuNhom(); khoiDangChon = 'DT'; lopDangChon = 'nhom:' + (NHOM.length - 1); veLop();
    setTimeout(() => { const o = $('#timThem'); if (o) { o.scrollIntoView({ behavior: 'smooth', block: 'center' }); o.focus(); } }, 100);
    bao('Đã tạo lớp ' + ten + '. Gõ tên học sinh để thêm vào lớp.');
  }
  const sapXep = (a) => (xepTheoTen ? a.slice().sort(xepTen) : a);
  function nutChung(ten, hs, laNhom) {
    const sao = laNhom ? 'nhom:' + ten : ten;
    return `<div class="cacnut">
        <a class="nut nut-hong nho" href="${ngauNhien(ten, 'goi')}" target="_blank" rel="noopener">🎯 Gọi ngẫu nhiên</a>
        <a class="nut nut-xanh nho" href="${ngauNhien(ten, 'nhom')}" target="_blank" rel="noopener">🧺 Chia nhóm</a>
        <button class="nut nut-hong nho" id="nutSoDo">${xemSoDo ? '📋 Xem danh sách' : '🪑 Sơ đồ chỗ ngồi'}</button>
        <button class="nut nut-vang nho" id="nutSao" data-sao="${esc(sao)}">${lopCuaToi.has(sao) ? '⭐ Bỏ khỏi lớp của tôi' : '☆ Lớp của tôi'}</button>
        <button class="nut nut-trang nho" id="nutXep">${xepTheoTen ? '🔢 Theo thứ tự' : '🔤 Xếp theo tên'}</button>
        <button class="nut nut-trang nho" id="nutChep">📋 Sao chép tên</button>
        <button class="nut nut-tim nho" id="nutTai">⬇️ Tải Excel</button>
        <button class="nut nut-trang nho" id="nutIn">🖨️ In</button>
      </div>`;
  }
  function ganNutChung(ten, hs) {
    $('#nutSao').onclick = (e) => { const s = e.currentTarget.dataset.sao; lopCuaToi.has(s) ? lopCuaToi.delete(s) : lopCuaToi.add(s); luuCuaToi(); veLop(); };
    $('#nutXep').onclick = () => { xepTheoTen = !xepTheoTen; veMotLop(); };
    $('#nutSoDo').onclick = () => { xemSoDo = !xemSoDo; veMotLop(); };
    $('#nutChep').onclick = () => chep(hs.map((h) => h.ten).join('\n'), `Đã sao chép ${hs.length} tên`);
    $('#nutIn').onclick = () => window.print();
    $('#nutTai').onclick = () => {
      const bang = [['STT', 'Mã HS', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'Lớp']].concat(hs.map((h, i) => [i + 1, h.ma, h.ten, nsStr(h.ns), h.gt, h.lop]));
      const ws = XLSX.utils.aoa_to_sheet(bang); ws['!cols'] = [{ wch: 5 }, { wch: 12 }, { wch: 28 }, { wch: 12 }, { wch: 9 }, { wch: 8 }];
      const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, ten.replace(/[\\/?*[\]:]/g, '').slice(0, 30) || 'Danh sach');
      XLSX.writeFile(wb, `Danh sach ${ten}.xlsx`);
    };
  }
  const dongHS = (h, i, xoa) => `<tr><td>${i + 1}</td><td class="ten">${esc(h.ten)}</td><td class="an-dt">${esc(h.ma)}</td><td>${xoa ? esc(h.lop) : nsStr(h.ns)}</td><td>${h.gt ? `<span class="gt ${h.gt === 'Nam' ? 'nam' : 'nu'}">${esc(h.gt)}</span>` : ''}</td>${xoa ? `<td class="cacnut-in"><button class="xoahs" data-ma="${esc(h.ma)}" title="Bỏ khỏi lớp">✕</button></td>` : ''}</tr>`;
  function veMotLop() {
    const hop = $('#inLop');
    if (lopDangChon.startsWith('nhom:')) return veMotNhom(+lopDangChon.slice(5));
    const l = D.lop.get(lopDangChon);
    if (!l) { hop.innerHTML = '<div class="trong"><span class="to">🌷</span>Chọn một lớp ở trên để xem danh sách.</div>'; return; }
    const p = l.pc || {}; const hs = sapXep(l.hs.slice().sort((x, y) => x.stt - y.stt));
    const nam = hs.filter((h) => h.gt === 'Nam').length, nu = hs.filter((h) => h.gt === 'Nữ').length;
    hop.innerHTML = `<div class="dauLop"><div>
        <h2>Lớp ${esc(l.ten)}</h2>
        <div class="gvl">${p.phong ? `🚪 Phòng <b>${esc(p.phong)}</b><br>` : ''}${p.gvcn ? `🌸 GVCN: <b>${esc(p.gvcn)}</b> ${goiDT(p.sdtcn)}<br>` : ''}${p.gvbt ? `🌼 GVBT: <b>${esc(p.gvbt)}</b> ${goiDT(p.sdtbt)}` : ''}</div>
        <div class="sl"><span>👧👦 Sĩ số: ${hs.length}</span><span>Nam: ${nam}</span><span>Nữ: ${nu}</span></div>
      </div>${nutChung(l.ten, hs, false)}</div>
      <table class="bang"><thead><tr><th>STT</th><th>Họ và tên</th><th class="an-dt">Mã HS</th><th>Ngày sinh</th><th>Giới tính</th></tr></thead><tbody>
      ${hs.map((h, i) => dongHS(h, i, false)).join('')}</tbody></table>`;
    ganNutChung(l.ten, hs);
    hienSoDo(l.ten);
  }
  /* Sơ đồ chỗ ngồi phòng máy (sodo.html) hiện ngay dưới lớp đang chọn, dùng danh sách của lớp đó */
  function hienSoDo(ten) {
    const hop = $('#inLop'); if (!xemSoDo) return;
    $$('.bang, .themhs', hop).forEach((x) => x.remove());
    const k = document.createElement('iframe');
    k.className = 'khungsodo'; k.title = 'Sơ đồ chỗ ngồi lớp ' + ten;
    k.src = 'sodo.html?nhung=1&lop=' + encodeURIComponent(ten);
    hop.appendChild(k);
  }
  // lớp tự tạo: xoá = cất vào Thùng rác trên máy này (không gửi lên mạng), giữ 90 ngày
  async function xoaLop(cs) {
    const ds = cs.map((i) => NHOM[i]).filter(Boolean);
    await ThungRac.them(ds.map((n) => ({ loai: 'lop', ten: n.ten, phu: n.ma.length + ' học sinh', rieng: true, du: { lop: n } })));
    ds.forEach((n) => { lopCuaToi.delete('nhom:' + n.ten); }); luuCuaToi();
    NHOM = NHOM.filter((n) => !ds.includes(n)); luuNhom(); lopDangChon = ''; veLop(); bao('Đã chuyển vào 🗑 Thùng rác. ' + ThungRac.cau());
  }
  if (window.ThungRac && $('#hangXoaLop')) ThungRac.chon({ nut: $('#hangXoaLop'), lopNut: 'nut nut-trang nho', lopPhu: 'nut nut-trang nho', lopXoa: 'nut nut-hong nho', hop: () => $('#luoiLop'), the: '.olop[data-lop^="nhom:"]', ma: (t) => t.dataset.lop, nhan: 'lớp tự tạo', mau: '#FF7FAE', nhom: 'khac', bao,
    dieuKien: () => { khoiDangChon = 'DT'; veLop(); if (NHOM.length) return true; bao('Chưa có lớp nào cô tự tạo.'); return false; }, xoa: (ids) => xoaLop(ids.map((x) => +x.slice(5))) });
  function veMotNhom(i) {
    const n = NHOM[i]; const hop = $('#inLop');
    if (!n) { lopDangChon = ''; hop.innerHTML = ''; return; }
    const hs = sapXep(hsNhom(n));
    hop.innerHTML = `<div class="dauLop"><div>
        <h2>🏆 ${esc(n.ten)}</h2>
        <div class="gvl">Lớp cô tự tạo, học sinh chọn từ danh sách toàn trường (lưu trên máy này).</div>
        <div class="sl"><span>👧👦 Sĩ số: ${hs.length}</span><span>Nam: ${hs.filter((h) => h.gt === 'Nam').length}</span><span>Nữ: ${hs.filter((h) => h.gt === 'Nữ').length}</span>
          <button class="nut nut-trang nho" id="doiTen">✏️ Đổi tên</button><button class="nut nut-trang nho" id="xoaNhom">🗑️ Xoá lớp</button></div>
      </div>${nutChung(n.ten, hs, true)}</div>
      <div class="themhs">
        <div class="otim nho"><span>➕</span><input id="timThem" type="search" placeholder="Thêm học sinh: gõ tên hoặc mã, có thể kèm lớp (vd: minh 3a2)" autocomplete="off"></div>
        <div id="goiYThem" class="goiythem"></div>
      </div>
      <table class="bang"><thead><tr><th>STT</th><th>Họ và tên</th><th class="an-dt">Mã HS</th><th>Lớp</th><th>Giới tính</th><th></th></tr></thead><tbody>
      ${hs.map((h, j) => dongHS(h, j, true)).join('') || '<tr><td colspan="6" class="trong">Chưa có học sinh. Gõ tên vào ô ở trên để thêm.</td></tr>'}</tbody></table>`;
    ganNutChung(n.ten, hs);
    $('#doiTen').onclick = () => { const t = (prompt('Tên mới của lớp:', n.ten) || '').trim(); if (!t) return; if (lopCuaToi.delete('nhom:' + n.ten)) { lopCuaToi.add('nhom:' + t); luuCuaToi(); } n.ten = t; luuNhom(); veLop(); };
    $('#xoaNhom').onclick = (e) => {
      const b = e.currentTarget; if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = '❓ Bấm lần nữa để xoá'; return; }
      xoaLop([i]).catch((er) => bao('Chưa xoá được: ' + er.message));
    };
    $$('.xoahs', hop).forEach((b) => (b.onclick = () => { n.ma = n.ma.filter((m) => m !== b.dataset.ma); luuNhom(); veLop(); }));
    const o = $('#timThem'), gy = $('#goiYThem');
    o.oninput = () => {
      const tu = bo(o.value).split(' ').filter(Boolean); if (!tu.length) { gy.innerHTML = ''; return; }
      const co = new Set(n.ma);
      const kq = D.hs.filter((h) => !co.has(h.ma) && tu.every((t) => h.tim.includes(t) || bo(h.lop) === t)).slice(0, 12);
      gy.innerHTML = kq.map((h) => `<button data-ma="${esc(h.ma)}">＋ <b>${esc(h.ten)}</b> <small>${esc(h.lop)}${h.ns ? ' · ' + nsStr(h.ns) : ''}</small></button>`).join('') || '<span class="goiy">Không thấy học sinh nào.</span>';
    };
    gy.onclick = (e) => { const b = e.target.closest('button[data-ma]'); if (!b) return; n.ma.push(b.dataset.ma); luuNhom(); const giu = o.value; veLop(); const o2 = $('#timThem'); o2.value = giu; o2.focus(); o2.oninput(); bao('Đã thêm vào ' + n.ten); };
    hienSoDo(n.ten);
  }

  /* ---------------- 3. Danh bạ GV ---------------- */
  let khoiGV = '';
  function veGV() {
    nutKhoi($('#khoiGV'), khoiGV, true);
    const tu = bo($('#timgv').value).split(' ').filter(Boolean);
    const ds = D.dsGV.filter((g) => (!khoiGV || g.khoi.has(khoiGV)) && tu.every((t) => g.tim.includes(t)));
    $('#dsgv').innerHTML = ds.map(theGV).join('') || '<div class="trong" style="grid-column:1/-1"><span class="to">🍃</span>Không có giáo viên nào khớp.</div>';
  }

  /* ---------------- 4. Sinh nhật ---------------- */
  let snKhi = 'tuan', snPham = null, snDs = [];
  const TEN_THANG = ['', 'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  const THU = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  function veSN() {
    const nay = new Date(); nay.setHours(0, 0, 0, 0);
    const selT = $('#snThang');
    if (!selT.options.length) { selT.innerHTML = TEN_THANG.slice(1).map((t, i) => `<option value="${i + 1}">${t}</option>`).join(''); selT.value = nay.getMonth() + 1; }
    selT.hidden = snKhi !== 'chon';
    const selP = $('#snPham');
    selP.innerHTML = (lopCuaToi.size ? '<option value="*">⭐ Lớp của tôi</option>' : '') + '<option value="">Toàn trường</option>' +
      NHOM.map((n, i) => `<option value="n${i}">🏆 ${esc(n.ten)}</option>`).join('') +
      D.khoi.map((k) => `<option value="k${esc(k)}">Khối ${esc(k)}</option>`).join('') +
      dsLop().map((l) => `<option value="l${esc(l.ten)}">Lớp ${esc(l.ten)}</option>`).join('');
    if (snPham === null) snPham = lopCuaToi.size ? '*' : '';
    selP.value = snPham; if (selP.value !== snPham) { snPham = ''; selP.value = ''; }
    $$('#snKhi button').forEach((b) => b.classList.toggle('on', b.dataset.k === snKhi));

    const maNhom = (i) => new Set((NHOM[i] || { ma: [] }).ma);
    const nhomCuaToi = new Set(NHOM.filter((n) => lopCuaToi.has('nhom:' + n.ten)).flatMap((n) => n.ma));
    const trongNhom = snPham[0] === 'n' ? maNhom(+snPham.slice(1)) : null;
    const trongPham = (h) => snPham === '' || (snPham === '*' ? (lopCuaToi.has(h.lop) || nhomCuaToi.has(h.ma)) :
      (snPham[0] === 'n' ? trongNhom.has(h.ma) : (snPham[0] === 'k' ? h.khoi === snPham.slice(1) : h.lop === snPham.slice(1))));
    let ngayDs = [];
    if (snKhi === 'homnay') ngayDs = [new Date(nay)];
    else if (snKhi === 'tuan') { const t2 = new Date(nay); t2.setDate(nay.getDate() - ((nay.getDay() + 6) % 7)); for (let i = 0; i < 7; i++) { const d = new Date(t2); d.setDate(t2.getDate() + i); ngayDs.push(d); } }
    else { const th = snKhi === 'thang' ? nay.getMonth() : (+selT.value - 1); const d = new Date(nay.getFullYear(), th, 1); while (d.getMonth() === th) { ngayDs.push(new Date(d)); d.setDate(d.getDate() + 1); } }
    const theoNgay = new Map(ngayDs.map((d) => [(d.getMonth() + 1) + '-' + d.getDate(), d]));
    snDs = D.hs.filter((h) => h.ns && trongPham(h) && theoNgay.has(h.ns.m + '-' + h.ns.d))
      .map((h) => ({ h, d: theoNgay.get(h.ns.m + '-' + h.ns.d) }))
      .sort((a, b) => (a.d - b.d) || vnSo(a.h.lop, b.h.lop) || xepTen(a.h, b.h));
    const hop = $('#dssn');
    if (!snDs.length) { hop.innerHTML = '<div class="trong" style="grid-column:1/-1"><span class="to">🎈</span>Không có bạn nào sinh nhật trong khoảng này.</div>'; return; }
    hop.innerHTML = '<p class="goiy" style="grid-column:1/-1">🎉 Bấm vào một bạn để chúc mừng sinh nhật trên màn hình.</p>' + snDs.map(({ h, d }, i) => {
      const homnay = +d === +nay; const tuoiMoi = d.getFullYear() - h.ns.y;
      return `<button class="thesn ${homnay ? 'homnay' : ''}" data-i="${i}"><div class="ngaysn"><b>${d.getDate()}</b><span>${homnay ? 'Hôm nay' : THU[d.getDay()]}</span></div>
        <div><h4>${homnay ? '🎉 ' : ''}${esc(h.ten)}</h4><small>Lớp ${esc(h.lop)} · tròn ${tuoiMoi} tuổi · ${nsStr(h.ns)}</small></div><span class="banhnho">🎂</span></button>`;
    }).join('');
  }

  /* ---------------- 4b. Màn chúc mừng sinh nhật ---------------- */
  let tiec = null;
  function chucMung(h, d) {
    dongTiec();
    const tuoiMoi = d.getFullYear() - h.ns.y;
    const o = document.createElement('div'); o.className = 'tiec'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Chúc mừng sinh nhật');
    const nen = Array.from({ length: 5 }, (_, i) => `<span class="nen" style="--x:${(i - 2) * 34}px;--tre:${i * 0.13}s"><i></i></span>`).join('');
    o.innerHTML = `<canvas class="phao"></canvas>
      <button class="dongtiec" aria-label="Đóng">✕</button>
      <div class="loichuc">
        <div class="hb">${'Happy Birthday'.split('').map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div>
        <div class="tenchuc">${esc(h.ten)}</div>
        <div class="phuchuc">Lớp ${esc(h.lop)} · tròn ${tuoiMoi} tuổi 🎈</div>
      </div>
      <div class="banh3d" aria-hidden="true">
        <div class="tang t3"><div class="kem"></div></div>
        <div class="tang t2"><div class="kem"></div><div class="dautay dautay1"></div><div class="dautay dautay2"></div><div class="dautay dautay3"></div></div>
        <div class="tang t1"><div class="kem"></div></div>
        <div class="dia"></div>
        <div class="cacnen">${nen}</div>
        <div class="so">${tuoiMoi}</div>
      </div>
      <div class="bong-bay" aria-hidden="true">${['#FFB3CF', '#B9E6FF', '#FFE59E', '#D6C4FF', '#B8F0C6', '#FFC9B0'].map((c, i) => `<span style="--c:${c};--l:${6 + i * 17}%;--t:${i * 0.7}s"></span>`).join('')}</div>`;
    document.body.appendChild(o); document.body.style.overflow = 'hidden';
    o.querySelector('.dongtiec').onclick = dongTiec;
    o.addEventListener('keydown', (e) => { if (e.key === 'Escape') dongTiec(); });
    o.querySelector('.dongtiec').focus();
    tiec = { o, phao: phaoBong(o.querySelector('.phao')), nhac: nhacVui() };
  }
  function dongTiec() {
    if (!tiec) return;
    tiec.phao.dung(); tiec.nhac.dung(); tiec.o.remove(); tiec = null; document.body.style.overflow = '';
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tiec) dongTiec(); });

  function phaoBong(cv) {
    const g = cv.getContext('2d'); let W, H, chay = true, hat = [], ten = [], t0 = 0;
    const co = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; co(); addEventListener('resize', co);
    const MAUP = ['#FF8FB8', '#FFD45E', '#7FD3FF', '#B796FF', '#8CE99A', '#FFA07A', '#FFFFFF'];
    function no(x, y) {
      const c = MAUP[Math.floor(Math.random() * MAUP.length)], c2 = MAUP[Math.floor(Math.random() * MAUP.length)], n = 70 + Math.random() * 40;
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 5.5; hat.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 1 + Math.random() * 2.4, c: i % 3 ? c : c2, l: 1, g: .012 + Math.random() * .012 }); }
    }
    function phong() { ten.push({ x: W * (0.12 + Math.random() * 0.76), y: H, vy: -(H / 75 + Math.random() * 4), dich: H * (0.12 + Math.random() * 0.3) }); }
    function buoc(t) {
      if (!chay) return;
      if (t - t0 > 420) { phong(); if (Math.random() < .5) phong(); t0 = t; }
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      ten = ten.filter((r) => { r.y += r.vy; r.vy *= .985; g.fillStyle = '#FFF3C4'; g.beginPath(); g.arc(r.x, r.y, 2.6, 0, 7); g.fill(); if (r.y <= r.dich || r.vy > -1.2) { no(r.x, r.y); return false; } return true; });
      hat = hat.filter((p) => { p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + .06; p.l -= p.g; if (p.l <= 0) return false; g.globalAlpha = p.l; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); return true; });
      g.globalAlpha = 1; requestAnimationFrame(buoc);
    }
    requestAnimationFrame(buoc); no(W * .3, H * .3); no(W * .7, H * .25);
    return { dung() { chay = false; removeEventListener('resize', co); } };
  }

  /* Nhạc vui: giai điệu Happy Birthday (dân gian, không bản quyền) phối nhẹ, lặp đến khi đóng */
  function nhacVui() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return { dung() {} };
    const a = new AC(); const tong = a.createGain(); tong.gain.value = 0.22; tong.connect(a.destination);
    const vang = a.createDelay(); vang.delayTime.value = 0.18; const fb = a.createGain(); fb.gain.value = 0.22; vang.connect(fb).connect(vang); vang.connect(tong);
    const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
    function not(n, t, d, kieu, am) {
      const o = a.createOscillator(), gg = a.createGain(); o.type = kieu; o.frequency.value = hz(n);
      gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(am, t + 0.015); gg.gain.exponentialRampToValueAtTime(0.0008, t + d);
      o.connect(gg); gg.connect(tong); if (kieu === 'triangle') gg.connect(vang); o.start(t); o.stop(t + d + 0.05);
    }
    // [nốt MIDI, số phách]  (giọng Đô trưởng, 3/4)
    const GIAI = [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2],
      [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2], [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 2]];
    const HOP = [[48, 52, 55], [43, 47, 50], [43, 47, 50], [48, 52, 55], [48, 52, 55], [41, 45, 48], [48, 52, 55], [43, 47, 50], [48, 52, 55]];
    const PHACH = 0.36; let chay = true, hen;
    function choi(t) {
      let x = t + PHACH; // phách lấy đà
      GIAI.forEach(([n, p]) => { not(n, x, p * PHACH * 1.1, 'triangle', .5); not(n + 12, x, .12, 'sine', .08); x += p * PHACH; });
      // đệm: mỗi ô nhịp 3 phách – bass + hợp âm nảy
      const soO = Math.ceil((x - t - PHACH) / (3 * PHACH));
      for (let i = 0; i < soO; i++) {
        const h = HOP[Math.min(i, HOP.length - 1)], b = t + PHACH + i * 3 * PHACH;
        not(h[0] - 12, b, PHACH * 1.6, 'sine', .45);
        [1, 2].forEach((k) => h.forEach((n) => not(n + 12, b + k * PHACH, .16, 'square', .035)));
      }
      // tiếng lắc leng keng
      for (let y = t + PHACH; y < x; y += PHACH / 2) not(96 + (Math.random() * 5 | 0), y, .05, 'sine', .03);
      return x + PHACH * 2;
    }
    function lap() { if (!chay) return; const het = choi(a.currentTime + 0.05); hen = setTimeout(lap, (het - a.currentTime) * 1000); }
    if (a.state === 'suspended') a.resume();
    lap();
    return { dung() { chay = false; clearTimeout(hen); tong.gain.setTargetAtTime(0, a.currentTime, 0.05); setTimeout(() => a.close(), 300); } };
  }

  /* ---------------- 5. So sánh file mới với danh sách đã lưu ---------------- */
  let banMoi = null;
  async function soSanh(file) {
    if (!file || !D) return;
    bao('Đang đọc file mới trên máy…');
    let moiDL;
    try { moiDL = await docFile(file); } catch (e) { bao('Không đọc được file.'); return; }
    if (!moiDL) { bao('File không có trang danh sách phù hợp.'); return; }
    const cu = D;
    const khoa = (h) => h.ma || (bo(h.ten) + '|' + nsStr(h.ns));
    const mCu = new Map(cu.hs.map((h) => [khoa(h), h])), mMoi = new Map(moiDL.hs.map((h) => [khoa(h), h]));
    const moi = moiDL.hs.filter((h) => !mCu.has(khoa(h))).sort((a, b) => vnSo(a.lop, b.lop) || xepTen(a, b));
    const mat = cu.hs.filter((h) => !mMoi.has(khoa(h))).sort((a, b) => vnSo(a.lop, b.lop) || xepTen(a, b));
    const chuyen = moiDL.hs.filter((h) => mCu.has(khoa(h)) && mCu.get(khoa(h)).lop !== h.lop).map((h) => ({ h, tu: mCu.get(khoa(h)).lop })).sort((a, b) => vnSo(a.h.lop, b.h.lop));
    const doiGV = [];
    const pcCu = new Map(cu.gv.map((p) => [p.lop, p]));
    moiDL.gv.forEach((p) => {
      const c = pcCu.get(p.lop); if (!c) { if (pcCu.size) doiGV.push(`Lớp ${esc(p.lop)}: lớp mới trong bảng phân công`); return; }
      [['gvcn', 'GVCN'], ['gvbt', 'GVBT'], ['phong', 'Phòng']].forEach(([k, t]) => { if (bo(c[k]) !== bo(p[k])) doiGV.push(`Lớp ${esc(p.lop)} – ${t}: ${esc(c[k] || '(trống)')} <span class="mui">→</span> ${esc(p[k] || '(trống)')}`); });
    });
    const li = (a) => a.length ? `<ul>${a.join('')}</ul>` : '<p class="goiy">Không có.</p>';
    banMoi = moiDL;
    $('#kqss').innerHTML = `
      <div class="khoiss"><h3>🌱 Học sinh mới (${moi.length})</h3>${li(moi.map((h) => `<li><b>${esc(h.ten)}</b> – lớp ${esc(h.lop)}${h.ma ? ` (${esc(h.ma)})` : ''}</li>`))}</div>
      <div class="khoiss"><h3>🦋 Chuyển lớp (${chuyen.length})</h3>${li(chuyen.map(({ h, tu }) => `<li><b>${esc(h.ten)}</b>: ${esc(tu)} <span class="mui">→</span> ${esc(h.lop)}</li>`))}</div>
      <div class="khoiss"><h3>🍂 Không còn trong danh sách mới (${mat.length})</h3>${li(mat.map((h) => `<li><b>${esc(h.ten)}</b> – lớp cũ ${esc(h.lop)}${h.ma ? ` (${esc(h.ma)})` : ''}</li>`))}</div>
      <div class="khoiss"><h3>👩‍🏫 Thay đổi phân công (${doiGV.length})</h3>${li(doiGV.map((t) => `<li>${t}</li>`))}</div>
      <p style="margin-top:18px"><button class="nut nut-xanh" id="dungBanMoi">💾 Dùng bản mới này thay danh sách đã lưu</button></p>`;
    $('#dungBanMoi').onclick = () => {
      if (!banMoi) return; D = banMoi; banMoi = null; const ok = window.DSLop && DSLop.luu(D); D.capNhat = new Date().toLocaleDateString('vi-VN');
      $('#kqss').innerHTML = ''; batDau(); bao(ok ? 'Đã thay bằng danh sách mới' : 'Đã mở danh sách mới');
    };
    $('#chonCu').value = '';
    bao('Đã so sánh xong');
  }

  /* ---------------- Sự kiện ---------------- */
  $('#chonfile').addEventListener('change', (e) => napFile(e.target.files[0]));
  $('#mokhac').onclick = () => $('#chonfile').click();
  $('#xoadl').onclick = quenMay;
  $('#nutTQ').onclick = () => { const t = $('#tongquan'); t.hidden = !t.hidden; $('#nutTQ').classList.toggle('on', !t.hidden); };
  const vt = $('#vungtha');
  ['dragenter', 'dragover'].forEach((ev) => document.addEventListener(ev, (e) => { e.preventDefault(); vt.classList.add('keo'); }));
  ['dragleave', 'drop'].forEach((ev) => document.addEventListener(ev, (e) => { e.preventDefault(); if (ev === 'drop' || e.target === document.documentElement) vt.classList.remove('keo'); }));
  document.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (f && !D) napFile(f); });
  $$('.canh').forEach((b) => (b.onclick = () => moTab(b.dataset.tab)));
  let hanTim; $('#otim').addEventListener('input', () => { clearTimeout(hanTim); hanTim = setTimeout(veTraCuu, 120); });
  $('#timgv').addEventListener('input', () => D && veGV());
  $('#khoiLop').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tao) { taoLopMoi(); return; } khoiDangChon = b.dataset.k; veLop(); });
  $('#luoiLop').addEventListener('click', (e) => { const b = e.target.closest('.olop[data-lop]'); if (!b) return; lopDangChon = b.dataset.lop; veLop(); $('#inLop').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('#khoiGV').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; khoiGV = b.dataset.k; veGV(); });
  $('#snKhi').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; snKhi = b.dataset.k; veSN(); });
  $('#snThang').addEventListener('change', veSN);
  $('#snPham').addEventListener('change', (e) => { snPham = e.target.value; veSN(); });
  $('#dssn').addEventListener('click', (e) => { const b = e.target.closest('.thesn'); if (!b) return; const x = snDs[+b.dataset.i]; if (x) chucMung(x.h, x.d); });
  $('#chonCu').addEventListener('change', (e) => soSanh(e.target.files[0]));
  document.addEventListener('click', (e) => {
    const l = e.target.closest('.nhanlop'); if (l) { const lop = D.lop.get(l.dataset.lop); khoiDangChon = lop ? lop.khoi : khoiDangChon; lopDangChon = l.dataset.lop; moTab('lop'); window.scrollTo({ top: $('#inLop').offsetTop - 20, behavior: 'smooth' }); return; }
    const m = e.target.closest('[data-chep]'); if (m) chep(m.dataset.chep, 'Đã sao chép mã ' + m.dataset.chep);
  });
  if (tuMayNay()) batDau();

  /* ---------------- Nền vườn hoa 3D (vẽ bằng máy, không cần ảnh) ---------------- */
  function veVuon() {
    const cv = $('#vuon'); const w = cv.clientWidth, h = cv.clientHeight; const r = Math.min(2, window.devicePixelRatio || 1) * 0.6;
    cv.width = Math.round(w * r); cv.height = Math.round(h * r);
    const g = cv.getContext('2d'); g.scale(r, r);
    let s = 7; const rd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    // trời
    let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#BFE7FF'); gr.addColorStop(0.45, '#FFF1F6'); gr.addColorStop(1, '#FFE9C9');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // mặt trời
    gr = g.createRadialGradient(w * 0.8, h * 0.14, 10, w * 0.8, h * 0.14, h * 0.35); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(1, 'rgba(255,250,210,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // đồi xa → gần
    const doi = [['#B9E5B8', 0.42], ['#9BD69E', 0.52], ['#7CC784', 0.62], ['#5DB46B', 0.74]];
    doi.forEach(([c, y0], i) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 40) g.lineTo(x, h * y0 + Math.sin(x / (160 + i * 50) + i * 2) * (24 + i * 8));
      g.lineTo(w, h); g.closePath(); g.fill();
    });
    // cây tròn
    for (let i = 0; i < 9; i++) {
      const x = rd() * w, y = h * (0.45 + rd() * 0.12), rr = 40 + rd() * 60;
      g.fillStyle = '#8B6A4E'; g.fillRect(x - 6, y, 12, rr * 0.9);
      const t = g.createRadialGradient(x - rr * 0.3, y - rr * 0.4, rr * 0.1, x, y - rr * 0.1, rr);
      t.addColorStop(0, '#C8F0B9'); t.addColorStop(0.6, '#6CC173'); t.addColorStop(1, '#3E9150');
      g.fillStyle = t; g.beginPath(); g.arc(x, y - rr * 0.1, rr, 0, 7); g.fill();
    }
    // hoa (xa nhỏ, gần to)
    const mau = [['#FFD3E4', '#FF6FA5'], ['#FFF0B3', '#FFB81F'], ['#E5D6FF', '#9B6BFF'], ['#FFFFFF', '#FFC1D6'], ['#FFD9C7', '#FF7A45'], ['#D6F1FF', '#55B6F0'], ['#FFE0F7', '#E25FCC']];
    const hoa = [];
    for (let i = 0; i < 230; i++) { const y = h * (0.5 + Math.pow(rd(), 0.8) * 0.55); hoa.push({ x: rd() * w, y, k: 4 + ((y - h * 0.5) / (h * 0.55)) * 30 * (0.7 + rd() * 0.6), m: mau[Math.floor(rd() * mau.length)], c: 5 + Math.floor(rd() * 2), q: rd() * 6 }); }
    hoa.sort((a, b) => a.y - b.y).forEach((f) => {
      g.strokeStyle = '#3F9150'; g.lineWidth = Math.max(1, f.k / 8); g.beginPath(); g.moveTo(f.x, f.y); g.quadraticCurveTo(f.x + f.k * 0.3, f.y + f.k * 1.4, f.x, f.y + f.k * 2.6); g.stroke();
      for (let p = 0; p < f.c; p++) {
        const a = f.q + (p / f.c) * Math.PI * 2, px = f.x + Math.cos(a) * f.k * 0.6, py = f.y + Math.sin(a) * f.k * 0.6 * 0.8;
        const cg = g.createRadialGradient(px - f.k * 0.2, py - f.k * 0.25, f.k * 0.05, px, py, f.k * 0.7);
        cg.addColorStop(0, f.m[0]); cg.addColorStop(1, f.m[1]);
        g.fillStyle = cg; g.beginPath(); g.ellipse(px, py, f.k * 0.62, f.k * 0.45, a, 0, 7); g.fill();
      }
      const tg = g.createRadialGradient(f.x - f.k * 0.1, f.y - f.k * 0.12, 1, f.x, f.y, f.k * 0.32);
      tg.addColorStop(0, '#FFF6C2'); tg.addColorStop(1, '#F0A500');
      g.fillStyle = tg; g.beginPath(); g.arc(f.x, f.y, f.k * 0.3, 0, 7); g.fill();
    });
    // đốm sáng bokeh
    for (let i = 0; i < 26; i++) { const x = rd() * w, y = rd() * h, rr = 10 + rd() * 40; const b = g.createRadialGradient(x, y, 0, x, y, rr); b.addColorStop(0, 'rgba(255,255,255,.55)'); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  }
  let hanVe; window.addEventListener('resize', () => { clearTimeout(hanVe); hanVe = setTimeout(veVuon, 200); });
  veVuon();
  // cánh hoa rơi
  const ch = $('#canhhoa'); const mauCanh = [['#FFC2D9', '#FF7FAE'], ['#FFE9A8', '#FFC93E'], ['#E2D2FF', '#B796FF'], ['#FFFFFF', '#FFD0E0']];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span'); const m = mauCanh[i % mauCanh.length];
    s.style.cssText = `left:${Math.random() * 100}%;--c:${m[0]};--c2:${m[1]};animation-duration:${12 + Math.random() * 14}s;animation-delay:${-Math.random() * 20}s;transform:scale(${0.6 + Math.random() * 0.8})`;
    ch.appendChild(s);
  }
})();
