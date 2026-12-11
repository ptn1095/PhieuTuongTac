/* Vườn lớp học – Quản lí học sinh & giáo viên.
   BÍ MẬT: dữ liệu chỉ nằm trong bộ nhớ của trang. Không gửi đi đâu, không lưu vào máy
   (không localStorage / cookie / IndexedDB). Đóng hoặc tải lại trang là hết.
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
  let lopCuaToi = new Set(); // chỉ trong phiên này, không lưu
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
      D = kq; lopCuaToi = new Set();
      hienTongQuan(); moTab(tabHien);
      bao(`Đã đọc ${kq.hs.length} học sinh, ${kq.lop.size} lớp`);
    } catch (e) { console.error(e); bao('Không đọc được file. Cô thử lưu lại dạng .xlsx rồi mở lại nhé.'); }
  }

  /* ---------------- Tổng quan ---------------- */
  function hienTongQuan() {
    $('#nap').hidden = true; $('#tongquan').hidden = false; $('#thanh').hidden = false;
    const nam = D.hs.filter((h) => h.gt === 'Nam').length, nu = D.hs.filter((h) => h.gt === 'Nữ').length;
    const so = [
      ['Học sinh', D.hs.length, MAU[0]], ['Lớp', D.lop.size, MAU[1]], ['Giáo viên', D.dsGV.length, MAU[3]],
      ['Nam', nam, MAU[4]], ['Nữ', nu, MAU[7]]
    ];
    $('#sohoa').innerHTML = so.map(([t, s, m]) => `<div class="bong" style="background:linear-gradient(180deg,${m.c}cc,${m.c});--d:${m.d}"><b>${s.toLocaleString('vi-VN')}</b><span>${t}</span></div>`).join('');
    khoiDangChon = D.khoi[0] || ''; lopDangChon = '';
  }
  function xoaDL() {
    D = null; lopCuaToi = new Set();
    $$('.tab').forEach((t) => (t.hidden = true));
    ['#kqtim', '#luoiLop', '#inLop', '#dsgv', '#dssn', '#ccNoi', '#kqss', '#khoiLop', '#khoiGV', '#sohoa'].forEach((s) => ($(s).innerHTML = ''));
    $('#otim').value = ''; $('#timgv').value = '';
    $('#nap').hidden = false; $('#tongquan').hidden = true; $('#thanh').hidden = true;
    $('#chonfile').value = '';
    bao('Đã xoá dữ liệu khỏi trang');
  }

  /* ---------------- Tab ---------------- */
  function moTab(t) {
    tabHien = t;
    $$('.canh').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
    $$('.tab').forEach((s) => (s.hidden = s.id !== 'tab-' + t));
    if (!D) return;
    ({ tracuu: veTraCuu, lop: veLop, gv: veGV, sn: veSN, cc: veCC, ss: () => {} })[t]();
  }

  /* ---------------- 1. Tra cứu ---------------- */
  const tuoi = (ns) => { if (!ns) return ''; const n = new Date(); let t = n.getFullYear() - ns.y; if (n.getMonth() + 1 < ns.m || (n.getMonth() + 1 === ns.m && n.getDate() < ns.d)) t--; return t; };
  const nsStr = (ns) => (ns ? `${String(ns.d).padStart(2, '0')}/${String(ns.m).padStart(2, '0')}/${ns.y}` : '');
  const goiDT = (s) => (s ? `<a href="tel:${esc(s)}">📞 ${esc(dtDep(s))}</a>` : '');
  const thuDT = (s) => (s ? `<a href="mailto:${esc(s)}">✉️ ${esc(s)}</a>` : '');

  function theHS(h) {
    const l = D.lop.get(h.lop); const p = l && l.pc; const m = mauKhoi(h.khoi);
    return `<div class="thehs" style="--vien:${m.c}">
      <h3>${esc(h.ten)}</h3>
      ${h.ma ? `<span class="ma" data-chep="${esc(h.ma)}" title="Bấm để sao chép">${esc(h.ma)} ⧉</span>` : ''}
      <dl>
        <dt>Lớp</dt><dd><button class="nhanlop" data-lop="${esc(h.lop)}">${esc(h.lop)}</button>${p && p.phong ? ` · phòng ${esc(p.phong)}` : ''}</dd>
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

  /* ---------------- 2. Danh sách lớp ---------------- */
  let khoiDangChon = '', lopDangChon = '', xepTheoTen = false;
  function nutKhoi(hop, dangChon, coTatCa) {
    hop.innerHTML = (coTatCa ? `<button data-k="" class="${dangChon === '' ? 'on' : ''}">Tất cả</button>` : '') +
      (lopCuaToi.size && hop.id === 'khoiLop' ? `<button data-k="*" class="${dangChon === '*' ? 'on' : ''}">⭐ Lớp của tôi</button>` : '') +
      D.khoi.map((k) => `<button data-k="${esc(k)}" class="${dangChon === k ? 'on' : ''}">Khối ${esc(k)}</button>`).join('');
  }
  function veLop() {
    nutKhoi($('#khoiLop'), khoiDangChon, false);
    const ds = dsLop().filter((l) => (khoiDangChon === '*' ? lopCuaToi.has(l.ten) : l.khoi === khoiDangChon));
    $('#luoiLop').innerHTML = ds.map((l) => {
      const m = mauKhoi(l.khoi);
      return `<button class="olop ${l.ten === lopDangChon ? 'on' : ''}" data-lop="${esc(l.ten)}" style="--c:${m.c};--d:${m.d};--n:${m.n}">
        ${lopCuaToi.has(l.ten) ? '<span class="sao">⭐</span>' : ''}<b>${esc(l.ten)}</b><span>${l.hs.length} HS${l.pc && l.pc.phong ? ' · ' + esc(l.pc.phong) : ''}</span></button>`;
    }).join('') || '<div class="trong">Chưa có lớp nào.</div>';
    veMotLop();
  }
  function hsCuaLop(l) { const a = l.hs.slice(); return xepTheoTen ? a.sort(xepTen) : a.sort((x, y) => x.stt - y.stt); }
  function veMotLop() {
    const hop = $('#inLop'); const l = D.lop.get(lopDangChon);
    if (!l) { hop.innerHTML = '<div class="trong"><span class="to">🌷</span>Chọn một lớp ở trên để xem danh sách.</div>'; return; }
    const p = l.pc || {}; const hs = hsCuaLop(l);
    const nam = hs.filter((h) => h.gt === 'Nam').length, nu = hs.filter((h) => h.gt === 'Nữ').length;
    hop.innerHTML = `<div class="dauLop"><div>
        <h2>Lớp ${esc(l.ten)}</h2>
        <div class="gvl">${p.phong ? `🚪 Phòng <b>${esc(p.phong)}</b><br>` : ''}${p.gvcn ? `🌸 GVCN: <b>${esc(p.gvcn)}</b> ${goiDT(p.sdtcn)}<br>` : ''}${p.gvbt ? `🌼 GVBT: <b>${esc(p.gvbt)}</b> ${goiDT(p.sdtbt)}` : ''}</div>
        <div class="sl"><span>👧👦 Sĩ số: ${hs.length}</span><span>Nam: ${nam}</span><span>Nữ: ${nu}</span></div>
      </div>
      <div class="cacnut">
        <button class="nut nut-vang nho" id="nutSao">${lopCuaToi.has(l.ten) ? '⭐ Bỏ khỏi lớp của tôi' : '☆ Lớp của tôi'}</button>
        <button class="nut nut-trang nho" id="nutXep">${xepTheoTen ? '🔢 Theo thứ tự file' : '🔤 Xếp theo tên'}</button>
        <button class="nut nut-xanh nho" id="nutChep">📋 Sao chép tên</button>
        <button class="nut nut-tim nho" id="nutTai">⬇️ Tải Excel lớp</button>
        <button class="nut nut-hong nho" id="nutIn">🖨️ In</button>
      </div></div>
      <table class="bang"><thead><tr><th>STT</th><th>Họ và tên</th><th class="an-dt">Mã HS</th><th>Ngày sinh</th><th>Giới tính</th></tr></thead><tbody>
      ${hs.map((h, i) => `<tr><td>${i + 1}</td><td class="ten">${esc(h.ten)}</td><td class="an-dt">${esc(h.ma)}</td><td>${nsStr(h.ns)}</td><td>${h.gt ? `<span class="gt ${h.gt === 'Nam' ? 'nam' : 'nu'}">${esc(h.gt)}</span>` : ''}</td></tr>`).join('')}
      </tbody></table>`;
    $('#nutSao').onclick = () => { lopCuaToi.has(l.ten) ? lopCuaToi.delete(l.ten) : lopCuaToi.add(l.ten); veLop(); };
    $('#nutXep').onclick = () => { xepTheoTen = !xepTheoTen; veMotLop(); };
    $('#nutChep').onclick = () => chep(hs.map((h) => h.ten).join('\n'), `Đã sao chép ${hs.length} tên lớp ${l.ten}`);
    $('#nutIn').onclick = () => window.print();
    $('#nutTai').onclick = () => {
      const bang = [['STT', 'Mã HS', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'Lớp']].concat(hs.map((h, i) => [i + 1, h.ma, h.ten, nsStr(h.ns), h.gt, h.lop]));
      const ws = XLSX.utils.aoa_to_sheet(bang); ws['!cols'] = [{ wch: 5 }, { wch: 12 }, { wch: 28 }, { wch: 12 }, { wch: 9 }, { wch: 8 }];
      const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Lop ' + l.ten.replace(/[\\/?*[\]:]/g, ''));
      XLSX.writeFile(wb, `Danh sach lop ${l.ten}.xlsx`);
    };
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
  let snKhi = 'tuan', snPham = '';
  const TEN_THANG = ['', 'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
  const THU = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  function veSN() {
    const nay = new Date(); nay.setHours(0, 0, 0, 0);
    const selT = $('#snThang');
    if (!selT.options.length) { selT.innerHTML = TEN_THANG.slice(1).map((t, i) => `<option value="${i + 1}">${t}</option>`).join(''); selT.value = nay.getMonth() + 1; }
    selT.hidden = snKhi !== 'chon';
    const selP = $('#snPham'); const cu = snPham;
    selP.innerHTML = (lopCuaToi.size ? '<option value="*">⭐ Lớp của tôi</option>' : '') + '<option value="">Toàn trường</option>' +
      D.khoi.map((k) => `<option value="k${esc(k)}">Khối ${esc(k)}</option>`).join('') +
      dsLop().map((l) => `<option value="l${esc(l.ten)}">Lớp ${esc(l.ten)}</option>`).join('');
    if (cu === '' && lopCuaToi.size && !selP.dataset.daChon) snPham = '*';
    selP.value = snPham; if (selP.value !== snPham) { snPham = ''; selP.value = ''; }
    $$('#snKhi button').forEach((b) => b.classList.toggle('on', b.dataset.k === snKhi));

    const trongPham = (h) => snPham === '' || (snPham === '*' ? lopCuaToi.has(h.lop) : (snPham[0] === 'k' ? h.khoi === snPham.slice(1) : h.lop === snPham.slice(1)));
    // Khoảng ngày
    let ngayDs = [];
    if (snKhi === 'homnay') ngayDs = [new Date(nay)];
    else if (snKhi === 'tuan') { const t2 = new Date(nay); t2.setDate(nay.getDate() - ((nay.getDay() + 6) % 7)); for (let i = 0; i < 7; i++) { const d = new Date(t2); d.setDate(t2.getDate() + i); ngayDs.push(d); } }
    else { const th = snKhi === 'thang' ? nay.getMonth() : (+selT.value - 1); const d = new Date(nay.getFullYear(), th, 1); while (d.getMonth() === th) { ngayDs.push(new Date(d)); d.setDate(d.getDate() + 1); } }
    const theoNgay = new Map(ngayDs.map((d) => [(d.getMonth() + 1) + '-' + d.getDate(), d]));
    const ds = D.hs.filter((h) => h.ns && trongPham(h) && theoNgay.has(h.ns.m + '-' + h.ns.d))
      .map((h) => ({ h, d: theoNgay.get(h.ns.m + '-' + h.ns.d) }))
      .sort((a, b) => (a.d - b.d) || vnSo(a.h.lop, b.h.lop) || xepTen(a.h, b.h));
    const hop = $('#dssn');
    if (!ds.length) { hop.innerHTML = '<div class="trong" style="grid-column:1/-1"><span class="to">🎈</span>Không có bạn nào sinh nhật trong khoảng này.</div>'; return; }
    hop.innerHTML = ds.map(({ h, d }) => {
      const homnay = +d === +nay; const tuoiMoi = d.getFullYear() - h.ns.y;
      return `<div class="thesn ${homnay ? 'homnay' : ''}"><div class="ngaysn"><b>${d.getDate()}</b><span>${homnay ? 'Hôm nay' : THU[d.getDay()]}</span></div>
        <div><h4>${homnay ? '🎉 ' : ''}${esc(h.ten)}</h4><small>Lớp ${esc(h.lop)} · tròn ${tuoiMoi} tuổi · ${nsStr(h.ns)}</small></div></div>`;
    }).join('');
  }

  /* ---------------- 5. Công cụ lớp ---------------- */
  let ccLoai = 'goi', ccLop = '', daGoi = [], quay = null, diem = new Map();
  function veCC() {
    const sel = $('#ccLop'); const ds = dsLop();
    const sao = ds.filter((l) => lopCuaToi.has(l.ten)), khac = ds.filter((l) => !lopCuaToi.has(l.ten));
    sel.innerHTML = (sao.length ? `<optgroup label="⭐ Lớp của tôi">${sao.map((l) => `<option>${esc(l.ten)}</option>`).join('')}</optgroup>` : '') +
      D.khoi.map((k) => `<optgroup label="Khối ${esc(k)}">${khac.filter((l) => l.khoi === k).map((l) => `<option>${esc(l.ten)}</option>`).join('')}</optgroup>`).join('');
    if (!ccLop || !D.lop.has(ccLop)) ccLop = lopDangChon || (sao[0] || ds[0] || {}).ten || '';
    sel.value = ccLop;
    $$('#ccLoai button').forEach((b) => b.classList.toggle('on', b.dataset.k === ccLoai));
    ({ goi: veGoi, nhom: veNhom, diem: veDiem })[ccLoai]();
  }
  const hsCC = () => { const l = D.lop.get(ccLop); return l ? l.hs.slice().sort((a, b) => a.stt - b.stt) : []; };

  function veGoi() {
    const hs = hsCC();
    $('#ccNoi').innerHTML = `<div class="sanchoi">
      <div class="hoaGoi" id="hoaGoi"><b>${hs.length ? 'Ai sẽ được gọi? 🌸' : 'Lớp chưa có học sinh'}</b></div>
      <label class="chonso"><input type="checkbox" id="khongLap" checked> Không gọi lại bạn đã gọi</label>
      <button class="nut nut-hong" id="nutGoi">🎯 Gọi tên</button>
      <button class="nut nut-trang nho" id="nutLai">↺ Làm lại</button>
      <div class="daGoi" id="daGoi">${daGoi.map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>`;
    $('#nutLai').onclick = () => { daGoi = []; veGoi(); };
    $('#nutGoi').onclick = () => {
      if (quay || !hs.length) return;
      let con = $('#khongLap').checked ? hs.filter((h) => !daGoi.includes(h.ten)) : hs;
      if (!con.length) { bao('Đã gọi hết cả lớp! Bấm Làm lại nhé.'); return; }
      const hoa = $('#hoaGoi'), b = hoa.querySelector('b'); hoa.classList.remove('xong'); hoa.classList.add('quay');
      const chon = con[Math.floor(Math.random() * con.length)]; let n = 0; const tong = 22;
      const buoc = () => {
        if (!b.isConnected) { daGoi.push(chon.ten); quay = null; return; }
        b.textContent = hs[Math.floor(Math.random() * hs.length)].ten; n++;
        if (n < tong) quay = setTimeout(buoc, 40 + n * n * 0.6);
        else { b.textContent = '🌟 ' + chon.ten; hoa.classList.remove('quay'); hoa.classList.add('xong'); daGoi.push(chon.ten); quay = null;
          const dg = $('#daGoi'); if (dg) dg.innerHTML = daGoi.map((t) => `<span>${esc(t)}</span>`).join(''); }
      };
      buoc();
    };
  }

  let soNhom = 4, kieuNhom = 'nhom', tronGT = true, nhomKQ = null;
  function veNhom() {
    const hs = hsCC();
    $('#ccNoi').innerHTML = `<div class="sanchoi">
      <label class="chonso">Chia thành <input type="number" id="soNhom" min="1" max="${Math.max(1, hs.length)}" value="${soNhom}">
        <select id="kieuNhom"><option value="nhom">nhóm</option><option value="ban">bạn mỗi nhóm</option></select></label>
      <label class="chonso"><input type="checkbox" id="tronGT" ${tronGT ? 'checked' : ''}> Trộn đều nam nữ</label>
      <button class="nut nut-xanh" id="nutChia">🧺 Chia nhóm</button>
      ${nhomKQ ? '<button class="nut nut-trang nho" id="chepNhom">📋 Sao chép</button>' : ''}
      <div class="luoinhom">${(nhomKQ || []).map((g, i) => { const m = MAU[i % MAU.length]; return `<div class="gionhom" style="--c:${m.c};--d:${m.n}"><h4>Nhóm ${i + 1} <small>(${g.length})</small></h4><ol>${g.map((h) => `<li>${esc(h.ten)}</li>`).join('')}</ol></div>`; }).join('')}</div></div>`;
    $('#kieuNhom').value = kieuNhom;
    $('#nutChia').onclick = () => {
      soNhom = Math.max(1, parseInt($('#soNhom').value, 10) || 1); kieuNhom = $('#kieuNhom').value; tronGT = $('#tronGT').checked;
      const k = kieuNhom === 'nhom' ? Math.min(soNhom, hs.length) : Math.max(1, Math.ceil(hs.length / soNhom));
      const tron = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const thu = tronGT ? tron(hs.filter((h) => h.gt === 'Nam')).concat(tron(hs.filter((h) => h.gt !== 'Nam'))) : tron(hs);
      const g = Array.from({ length: k }, () => []);
      // rải lần lượt, bắt đầu từ nhóm đang ít người nhất để số người các nhóm lệch nhau tối đa 1
      thu.forEach((h) => { let min = 0; g.forEach((x, i) => { if (x.length < g[min].length) min = i; }); g[min].push(h); });
      nhomKQ = g; veNhom();
    };
    const c = $('#chepNhom'); if (c) c.onclick = () => chep(nhomKQ.map((g, i) => `Nhóm ${i + 1}: ` + g.map((h) => h.ten).join(', ')).join('\n'), 'Đã sao chép danh sách nhóm');
  }

  function veDiem() {
    const hs = hsCC();
    const ttTen = { '': 'Có mặt', p: 'Vắng có phép', k: 'Vắng không phép' };
    const vang = hs.filter((h) => diem.get(h.ma || h.ten));
    const p = vang.filter((h) => diem.get(h.ma || h.ten) === 'p'), k = vang.filter((h) => diem.get(h.ma || h.ten) === 'k');
    const homnay = new Date().toLocaleDateString('vi-VN');
    const tom = `Lớp ${ccLop} ngày ${homnay}: sĩ số ${hs.length}, có mặt ${hs.length - vang.length}, vắng ${vang.length}` +
      (vang.length ? ` (${vang.map((h) => `${h.ten} – ${diem.get(h.ma || h.ten) === 'p' ? 'P' : 'K'}`).join('; ')})` : '') + '.';
    $('#ccNoi').innerHTML = `<p class="goiy">Bấm vào tên để đổi: Có mặt → Vắng có phép → Vắng không phép. Điểm danh chỉ để xem và sao chép, không lưu lại.</p>
      <div class="dsdiem">${hs.map((h, i) => { const t = diem.get(h.ma || h.ten) || ''; return `<div class="dongdiem ${t}" data-k="${esc(h.ma || h.ten)}"><span class="stt">${i + 1}</span><span class="tn">${esc(h.ten)}</span><span class="tt">${ttTen[t]}</span></div>`; }).join('')}</div>
      <div class="tomtat">✅ ${esc(tom)}<br>Có phép: ${p.length} · Không phép: ${k.length}</div>
      <p><button class="nut nut-xanh nho" id="chepDiem">📋 Sao chép kết quả</button> <button class="nut nut-trang nho" id="xoaDiem">↺ Điểm danh lại</button></p>`;
    $$('.dongdiem').forEach((d) => (d.onclick = () => { const k2 = d.dataset.k; const t = diem.get(k2) || ''; const sau = t === '' ? 'p' : (t === 'p' ? 'k' : ''); sau ? diem.set(k2, sau) : diem.delete(k2); veDiem(); }));
    $('#chepDiem').onclick = () => chep(tom, 'Đã sao chép kết quả điểm danh');
    $('#xoaDiem').onclick = () => { hs.forEach((h) => diem.delete(h.ma || h.ten)); veDiem(); };
  }

  /* ---------------- 8. So sánh file ---------------- */
  async function soSanh(file) {
    if (!file || !D) return;
    bao('Đang đọc bản cũ trên máy…');
    let cu;
    try { cu = await docFile(file); } catch (e) { bao('Không đọc được file bản cũ.'); return; }
    if (!cu) { bao('File bản cũ không có trang danh sách phù hợp.'); return; }
    const khoa = (h) => h.ma || (bo(h.ten) + '|' + nsStr(h.ns));
    const mCu = new Map(cu.hs.map((h) => [khoa(h), h])), mMoi = new Map(D.hs.map((h) => [khoa(h), h]));
    const moi = D.hs.filter((h) => !mCu.has(khoa(h))).sort((a, b) => vnSo(a.lop, b.lop) || xepTen(a, b));
    const mat = cu.hs.filter((h) => !mMoi.has(khoa(h))).sort((a, b) => vnSo(a.lop, b.lop) || xepTen(a, b));
    const chuyen = D.hs.filter((h) => mCu.has(khoa(h)) && mCu.get(khoa(h)).lop !== h.lop).map((h) => ({ h, tu: mCu.get(khoa(h)).lop })).sort((a, b) => vnSo(a.h.lop, b.h.lop));
    const doiGV = [];
    const pcCu = new Map(cu.gv.map((p) => [p.lop, p]));
    D.gv.forEach((p) => {
      const c = pcCu.get(p.lop); if (!c) { if (pcCu.size) doiGV.push(`Lớp ${esc(p.lop)}: lớp mới trong bảng phân công`); return; }
      [['gvcn', 'GVCN'], ['gvbt', 'GVBT'], ['phong', 'Phòng']].forEach(([k, t]) => { if (bo(c[k]) !== bo(p[k])) doiGV.push(`Lớp ${esc(p.lop)} – ${t}: ${esc(c[k] || '(trống)')} <span class="mui">→</span> ${esc(p[k] || '(trống)')}`); });
    });
    const li = (a) => a.length ? `<ul>${a.join('')}</ul>` : '<p class="goiy">Không có.</p>';
    $('#kqss').innerHTML = `
      <div class="khoiss"><h3>🌱 Học sinh mới (${moi.length})</h3>${li(moi.map((h) => `<li><b>${esc(h.ten)}</b> – lớp ${esc(h.lop)}${h.ma ? ` (${esc(h.ma)})` : ''}</li>`))}</div>
      <div class="khoiss"><h3>🦋 Chuyển lớp (${chuyen.length})</h3>${li(chuyen.map(({ h, tu }) => `<li><b>${esc(h.ten)}</b>: ${esc(tu)} <span class="mui">→</span> ${esc(h.lop)}</li>`))}</div>
      <div class="khoiss"><h3>🍂 Không còn trong danh sách mới (${mat.length})</h3>${li(mat.map((h) => `<li><b>${esc(h.ten)}</b> – lớp cũ ${esc(h.lop)}${h.ma ? ` (${esc(h.ma)})` : ''}</li>`))}</div>
      <div class="khoiss"><h3>👩‍🏫 Thay đổi phân công (${doiGV.length})</h3>${li(doiGV.map((t) => `<li>${t}</li>`))}</div>`;
    cu = null; // bỏ bản cũ khỏi bộ nhớ
    $('#chonCu').value = '';
    bao('Đã so sánh xong');
  }

  /* ---------------- Sự kiện ---------------- */
  $('#chonfile').addEventListener('change', (e) => napFile(e.target.files[0]));
  $('#mokhac').onclick = () => $('#chonfile').click();
  $('#xoadl').onclick = xoaDL;
  const vt = $('#vungtha');
  ['dragenter', 'dragover'].forEach((ev) => document.addEventListener(ev, (e) => { e.preventDefault(); vt.classList.add('keo'); }));
  ['dragleave', 'drop'].forEach((ev) => document.addEventListener(ev, (e) => { e.preventDefault(); if (ev === 'drop' || e.target === document.documentElement) vt.classList.remove('keo'); }));
  document.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) napFile(f); });
  $$('.canh').forEach((b) => (b.onclick = () => moTab(b.dataset.tab)));
  let hanTim; $('#otim').addEventListener('input', () => { clearTimeout(hanTim); hanTim = setTimeout(veTraCuu, 120); });
  $('#timgv').addEventListener('input', () => D && veGV());
  $('#khoiLop').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; khoiDangChon = b.dataset.k; veLop(); });
  $('#luoiLop').addEventListener('click', (e) => { const b = e.target.closest('.olop'); if (!b) return; lopDangChon = b.dataset.lop; veLop(); $('#inLop').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('#khoiGV').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; khoiGV = b.dataset.k; veGV(); });
  $('#snKhi').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; snKhi = b.dataset.k; veSN(); });
  $('#snThang').addEventListener('change', veSN);
  $('#snPham').addEventListener('change', (e) => { snPham = e.target.value; e.target.dataset.daChon = '1'; veSN(); });
  $('#ccLop').addEventListener('change', (e) => { ccLop = e.target.value; daGoi = []; nhomKQ = null; veCC(); });
  $('#ccLoai').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; ccLoai = b.dataset.k; veCC(); });
  $('#chonCu').addEventListener('change', (e) => soSanh(e.target.files[0]));
  document.addEventListener('click', (e) => {
    const l = e.target.closest('.nhanlop'); if (l) { const lop = D.lop.get(l.dataset.lop); khoiDangChon = lop ? lop.khoi : khoiDangChon; lopDangChon = l.dataset.lop; moTab('lop'); window.scrollTo({ top: $('#inLop').offsetTop - 20, behavior: 'smooth' }); return; }
    const m = e.target.closest('[data-chep]'); if (m) chep(m.dataset.chep, 'Đã sao chép mã ' + m.dataset.chep);
  });
  // Rời trang: không giữ gì lại
  window.addEventListener('pagehide', () => { D = null; });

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
