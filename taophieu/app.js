// Tạo phiếu mới ngay trên web (máy cô) – Cô Thùy Tin
// Cô tải tệp Word / PDF / Excel / chữ soạn theo mẫu (cùng mẫu với Ngân hàng câu hỏi) → máy đọc câu hỏi →
// cô chọn tên phiếu, lớp, mẫu viền → bấm Tạo phiếu. Phiếu lưu trên Google Sheet nhận điểm (assets/js/phieucuaco.js),
// hiện ngay trong kho phiếu ở trạng thái "Chưa giao"; giao, gửi điểm, tổng hợp điểm giống mọi phiếu khác.
import { $, $$, esc, hop, bao } from '../trochoi/js/chung.js';
import { LET, bo, sach, maCau, loiCau, docTep, tuChu } from '../nganhang/js/doc.js';
import { ANH, doiAnhCau, anhHTML, anhCuaCau, dayAnh } from '../nganhang/js/anh.js';
import { taoConfig } from '../nganhang/js/xuat.js';

const URL_MAC_DINH = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec';
const PCC = window.PhieuCuaCo;
const docLS = (k, md) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? md; } catch (e) { return md; } };
const ghiLS = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let GV = docLS('coThuyTin_gv', null);
const app = $('#app');

// Khối có trên trang chủ kho phiếu (khối của ngân hàng câu hỏi → khối trên web)
// Có sẵn khối 3–9 + khối cô tự thêm (assets/js/danhmuc.js). Trang chủ tự hiện khối nào có phiếu.
const DMUC = window.DanhMuc;
const motKhoi = k => k === 'cd' ? ['cd', 'doi-tuyen', 'Đội tuyển Tin học'] : [k, 'khoi-' + k.replace(/ /g, '_'), DMUC.tenKhoi(k)];
const dsKhoi = () => DMUC.xepKhoi(DMUC.dsKhoi().concat(TINH.khoi)).map(motKhoi);
const dsMon = () => [...new Set(DMUC.dsMon().concat(TINH.mon))];
const opMon = () => dsMon().map(m => `<option ${m === TINH.mon ? 'selected' : ''}>${esc(m)}</option>`).join('');
const opKhoi = () => dsKhoi().map(([k, , t]) => `<option value="${esc(k)}" ${k === TINH.khoi ? 'selected' : ''}>${esc(t)}</option>`).join('');
const tenKhoiWeb = x => x === 'doi-tuyen' ? 'Đội tuyển Tin học' : DMUC.tenKhoi(String(x || '').replace(/^khoi-/, '').replace(/_/g, ' '));
let LOP = {}, VIEN = [], TINH = docLS('tp_chon', { mon: 'Tin học', khoi: '3', vien: 'mac-dinh', tron: true, xemDapAn: true, nganHang: false });
let DS = [], anhHong = 0, DA_TAO = [], SLUG_KHO = new Set();

/* ===================== Khung trang ===================== */
function dauTrang() {
  return `<header class="dau"><div class="thanh clay">
    <a class="logo" href="./"><div class="bieu emo">📝</div><div><h1>Tạo phiếu <span>mới</span></h1><p>Phiếu bài tập tương tác • tự chấm điểm • gửi điểm về cho cô</p></div></a>
    <div class="dk"><a class="nut nho" href="../cothuytools/">🧰 CoThuyTools</a><a class="nut nho" href="../">← Kho phiếu</a><a class="nut nho" href="../giaovien/">📊 Tổng hợp điểm</a>
      ${GV && GV.mk ? '<button class="nut nho" id="dx">✅ Cô đã đăng nhập</button>' : ''}</div></div></header>`;
}
function ve() {
  if (!GV || !GV.mk) return veDangNhap();
  app.innerHTML = dauTrang() + `<main class="tp">
    <section class="clay the-tp"><h2>① Tải tệp mẫu, soạn câu hỏi theo mẫu</h2>
      <div class="hang"><a class="nut nho troi" href="../nganhang/mau/mau-ngan-hang-cau-hoi.docx" download>📄 Mẫu Word</a>
        <a class="nut nho xanh" href="../nganhang/mau/mau-ngan-hang-cau-hoi.xlsx" download>📊 Mẫu Excel</a>
        <a class="nut nho" href="mau-phieu.txt" download>🔤 Mẫu chữ (.txt)</a>
        <button class="nut nho mo" id="hd">❓ Cách soạn 4 dạng câu</button></div>
      <div class="ghi">Dùng chung mẫu với <a href="../nganhang/">Ngân hàng câu hỏi</a>: trắc nghiệm A/B/C/D, Đúng/Sai, Điền từ, Ghép cặp. PDF: soạn bằng mẫu Word rồi Lưu thành PDF (PDF ảnh chụp thì máy không đọc được chữ).</div></section>

    <section class="clay the-tp"><h2>② Chọn tệp Word / PDF / Excel / chữ – hoặc dán chữ</h2>
      <div class="luoi2"><label class="nhan">Môn<span class="dm-kem"><select class="o-nhap" id="mon">${opMon()}</select>${DMUC.nutCong('mon', 'themMon')}</span></label>
        <label class="nhan">Khối<span class="dm-kem"><select class="o-nhap" id="khoi">${opKhoi()}</select>${DMUC.nutCong('khoi', 'themKhoi')}</span></label></div>
      <label class="tha" id="tha"><input type="file" id="tep" accept=".docx,.pdf,.xlsx,.xls,.csv,.ods,.txt" hidden>📂 Bấm chọn tệp (Word .docx, PDF, Excel, .txt) hoặc kéo thả tệp vào đây</label>
      <textarea class="o-nhap" id="dan" rows="4" placeholder="Hoặc dán chữ vào đây:&#10;Câu 1. Bộ phận nào dùng để gõ chữ?&#10;A. Chuột&#10;*B. Bàn phím&#10;C. Loa&#10;D. Màn hình"></textarea>
      <div id="xt"></div></section>

    <section class="clay the-tp" id="buoc3"></section>

    <section class="clay the-tp"><h2>📚 Phiếu cô đã tạo trên web</h2><div id="daTao"><div class="ghi">⏳ Đang tải…</div></div></section>
  </main>`;
  if ($('#dx')) $('#dx').onclick = dangXuat;
  $('#hd').onclick = huongDan;
  $('#mon').onchange = e => { TINH.mon = e.target.value; ghiLS('tp_chon', TINH); docLai(); };
  $('#khoi').onchange = e => { TINH.khoi = e.target.value; TINH.lop = null; ghiLS('tp_chon', TINH); docLai(); veBuoc3(); };
  [['#themMon', 'mon'], ['#themKhoi', 'khoi']].forEach(([s, loai]) => $(s).onclick = e => { e.preventDefault();
    DMUC.mo({ loai, mon: TINH.mon, khoi: TINH.khoi, xong: r => { TINH.mon = r.mon; TINH.khoi = r.khoi; TINH.lop = null; ghiLS('tp_chon', TINH); $('#mon').innerHTML = opMon(); $('#khoi').innerHTML = opKhoi(); docLai(); } }); });
  const tha = $('#tha');
  $('#tep').onchange = e => { nguon = e.target.files[0]; docLai(); };
  tha.ondragover = e => { e.preventDefault(); tha.classList.add('on'); };
  tha.ondragleave = () => tha.classList.remove('on');
  tha.ondrop = e => { e.preventDefault(); tha.classList.remove('on'); nguon = e.dataTransfer.files[0]; docLai(); };
  let t; $('#dan').oninput = e => { clearTimeout(t); t = setTimeout(() => { nguon = e.target.value.trim() || null; docLai(); }, 350); };
  veXem(); veBuoc3(); taiDaTao(); DMUC.tai();
}
DMUC.nghe(() => { if ($('#mon')) { $('#mon').innerHTML = opMon(); $('#khoi').innerHTML = opKhoi(); } });

/* ===================== Đăng nhập ===================== */
function veDangNhap() {
  app.innerHTML = dauTrang() + `<main class="tp"><section class="clay the-tp" style="max-width:480px;margin:30px auto">
    <h2>🔑 Cô đăng nhập</h2><p class="ghi">Dùng mật khẩu của trang <b>Tổng hợp điểm</b>. Phiếu cô tạo được lưu lên Google Sheet nhận điểm.</p>
    <form id="fDN" class="cot"><label class="nhan">Mật khẩu<input class="o-nhap" type="password" id="mk" autocomplete="current-password" required></label>
    <div class="loi" id="dnLoi"></div><button class="nut chinh" type="submit">Đăng nhập</button></form></section></main>`;
  $('#mk').focus();
  $('#fDN').onsubmit = async e => {
    e.preventDefault();
    const mk = $('#mk').value;
    $('#dnLoi').textContent = 'Đang kiểm tra…';
    try {
      const d = await fetch(URL_MAC_DINH + '?action=kiemtra&mk=' + encodeURIComponent(mk), { cache: 'no-store' }).then(r => r.json());
      if (!d.ok) { $('#dnLoi').textContent = d.loi || 'Sai mật khẩu.'; return; }
      GV = { url: URL_MAC_DINH, mk }; ghiLS('coThuyTin_gv', GV); ve();
    } catch (err) { $('#dnLoi').textContent = 'Không kết nối được. Cô kiểm tra mạng rồi thử lại.'; }
  };
}
function dangXuat() {
  const h = hop(`<h2>Cô đã đăng nhập</h2><p class="ghi">Máy này đang nhớ mật khẩu của cô. Nếu đây là máy chung, cô nên đăng xuất.</p>
    <div class="hang"><button class="nut" id="dxOk">Đăng xuất</button><button class="nut mo" id="dong">Đóng</button></div>`, { rong: 420 });
  $('#dong', h.el).onclick = h.tat;
  $('#dxOk', h.el).onclick = () => { GV = null; ghiLS('coThuyTin_gv', null); h.tat(); ve(); };
}
function huongDan() {
  hop(`<h2>❓ Cách soạn câu hỏi</h2>
    <div class="hd-ngan cot">
      <div><b>Trắc nghiệm</b> (học sinh bấm ô A/B/C/D): <code>Câu 1. …</code> rồi <code>A. …</code> <code>B. …</code> <code>C. …</code> <code>D. …</code>. Đáp án đúng: gõ <code>*</code> trước chữ cái (<code>*B.</code>), hoặc in đậm / gạch chân lựa chọn đúng, hoặc dòng <code>Đáp án: B</code>.</div>
      <div><b>Đúng / Sai</b> (2 nút Đúng – Sai): <code>Câu 2 (Đúng/Sai). Chuột dùng để in.</code> + <code>Đáp án: Sai</code>. Nhiều ý: mỗi ý một dòng <code>a) … (Đ)</code>, <code>b) … (S)</code>.</div>
      <div><b>Điền từ</b> (học sinh gõ đáp án): <code>Câu 3 (Điền từ). Thiết bị dùng để gõ chữ là ……</code> + <code>Đáp án: bàn phím</code>. Nhiều cách viết: <code>bàn phím | ban phim</code>.</div>
      <div><b>Ghép cặp</b> (nối chấm): <code>Câu 4 (Ghép cặp). Nối thiết bị với tác dụng</code> rồi mỗi cặp một dòng <code>Bàn phím = Gõ chữ</code> (hoặc bảng 2 cột trong Word).</div>
      <div><b>Ảnh</b>: chèn ảnh PNG/JPG ngay dưới câu hỏi (hoặc dưới lựa chọn) trong Word.</div>
      <div><b>Excel</b>: mỗi dòng một câu, các cột <code>Môn | Khối | Bài | Mức độ | Dạng | Câu hỏi | A | B | C | D | Đáp án | Giải thích</code>.</div>
    </div><div class="hang" style="margin-top:12px"><button class="nut" onclick="this.closest('.man').remove()">Đã hiểu</button></div>`, { rong: 720 });
}

/* ===================== Đọc tệp ===================== */
let nguon = null;
const md = () => ({ mon: TINH.mon, khoi: TINH.khoi, bai: '', muc: null });
async function docLai() {
  if (!nguon) { DS = []; veXem(); veBuoc3(); return; }
  $('#xt').innerHTML = '<div class="buoc">⏳ Đang đọc…</div>';
  try {
    DS = nguon instanceof File ? await docTep(nguon, md()) : tuChu(nguon, md());
    // phiếu dùng môn/khối cô chọn ở trên (tệp có ghi khối khác thì vẫn theo lựa chọn của cô)
    DS.forEach(c => { c.mon = TINH.mon; c.khoi = TINH.khoi; });
    anhHong = await doiAnhCau(DS);
    if (!DS.length) throw new Error('Không thấy câu hỏi nào. Cô xem lại tệp có viết giống tệp mẫu không nhé (mỗi câu bắt đầu bằng “Câu 1.”).');
  } catch (e) { DS = []; $('#xt').innerHTML = `<div class="buoc"><span class="loi">${esc(e.message)}</span></div>`; veBuoc3(); return; }
  veXem(); veBuoc3();
}
const tenDang = { tn: 'Trắc nghiệm', ds: 'Đúng / Sai', dien: 'Điền từ', ghep: 'Ghép cặp' };
function cauHTML(c) {
  let than = '';
  if (c.loai === 'tn') than = `<div class="lc">${(c.o || []).map((o, i) => `<span class="${i === c.a ? 'dung' : ''}">${LET[i]}. ${esc(o)}${c.oh && c.oh[i] ? anhHTML(c.oh[i], 'lc') : ''}</span>`).join('')}</div>`;
  else if (c.loai === 'ds') than = (c.y || []).length === 1 && !c.y[0].t ? `<div class="dap">→ ${c.y[0].d ? 'Đúng' : 'Sai'}</div>`
    : `<ul class="y">${(c.y || []).map((x, i) => `<li><span class="dsn ${x.d ? 'd' : 's'}">${x.d ? 'Đ' : 'S'}</span>${'abcdefgh'[i]}) ${esc(x.t)}</li>`).join('')}</ul>`;
  else if (c.loai === 'dien') than = `<div class="dap">Đáp án: ${(c.da || []).map((x, i) => (c.da.length > 1 ? `(${i + 1}) ` : '') + esc(x.join(' / '))).join('; ')}</div>`;
  else if (c.loai === 'ghep') than = `<table class="ghep">${(c.cap || []).map(([a, b]) => `<tr><td>${esc(a)}</td><td>→ ${esc(b)}</td></tr>`).join('')}</table>`;
  return `<div class="the"><span class="nhan-nho l">${tenDang[c.loai] || '?'}</span></div><div class="hoi">${esc(c.q)}</div>${c.hinh ? `<div>${anhHTML(c.hinh)}</div>` : ''}${than}`;
}
const cauTot = () => DS.filter(c => !loiCau(c).length);
function veXem() {
  const x = $('#xt'); if (!x) return;
  if (!DS.length) { x.innerHTML = ''; return; }
  const ok = cauTot(), hong = DS.length - ok.length, soAnh = DS.reduce((n, c) => n + anhCuaCau(c).length, 0);
  x.innerHTML = `<div class="buoc"><b>Máy đọc được ${DS.length} câu${soAnh ? `, ${soAnh} ảnh` : ''}</b>
    <div class="ghi">${anhHong ? `<b style="color:#B4492A">${anhHong} ảnh không đọc được – cô chèn lại ảnh PNG/JPG.</b> ` : ''}${hong ? `<b style="color:#B4492A">${hong} câu cần sửa</b> (sẽ bị bỏ qua nếu cô vẫn tạo phiếu).` : 'Tất cả đều ổn ✓'}</div>
    <div class="xt">${DS.map((c, i) => { const p = loiCau(c); return `<div class="mot ${p.length ? 'loi' : ''}"><div>${i + 1}. ${cauHTML(c)}</div>${p.length ? `<div class="c">⚠️ ${esc(c.dong || '')}: ${p.join(', ')}</div>` : ''}</div>`; }).join('')}</div></div>`;
}

/* ===================== Thông tin phiếu + mẫu viền ===================== */
const khoiWeb = () => motKhoi(TINH.khoi)[1];
const anhVien = v => v === 'mac-dinh' ? '../assets/bg.jpg' : `../assets/vien/${v}/bg.svg`;
function goiYTen() {
  const bai = DS.length && DS.every(c => c.bai === DS[0].bai) && DS[0].bai ? DS[0].bai.replace(/^(Bài \S+)\.\s*/, '$1: ') : '';
  if (bai) return bai;
  if (nguon instanceof File) return nguon.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  return '';
}
function veBuoc3() {
  const b = $('#buoc3'); if (!b) return;
  if (!DS.length) { b.innerHTML = `<h2>③ Tên phiếu, lớp, mẫu viền</h2><div class="ghi">Cô chọn tệp ở bước ② trước nhé.</div>`; return; }
  const kw = khoiWeb(), lopKhoi = [...new Set((LOP[kw] || []).concat((TINH.lopThem || {})[kw] || []))], chon = new Set(TINH.lop && TINH.lop.k === kw ? TINH.lop.ds : lopKhoi);
  b.innerHTML = `<h2>③ Tên phiếu, lớp, mẫu viền</h2>
    <label class="nhan">Tên phiếu<input class="o-nhap" id="ten" value="${esc(goiYTen())}" placeholder="VD: Bài 3: Máy tính và em"></label>
    <div class="nhan">Lớp làm phiếu <span class="ghi">(${esc(motKhoi(TINH.khoi)[2])})</span></div>
    <div class="ds-lop">${lopKhoi.map(l => `<label class="chip-lop"><input type="checkbox" value="${esc(l)}" ${chon.has(l) ? 'checked' : ''}>${esc(l)}</label>`).join('') || '<span class="ghi">Khối này chưa có danh sách lớp, cô gõ tên lớp ở ô dưới nhé.</span>'}</div>
    <div class="dm-kem" style="max-width:420px;margin-top:8px"><input class="o-nhap" id="lopMoi" placeholder="Thêm lớp khác, VD: 1A1, 1A2" aria-label="Thêm lớp khác"><button type="button" class="nut nho" id="themLop">＋ Thêm lớp</button></div>
    <div class="nhan" style="margin-top:12px">Mẫu viền</div>
    <div class="luoi-vien">${VIEN.map(v => `<button type="button" class="vien ${v.ma === TINH.vien ? 'chon' : ''}" data-v="${v.ma}" aria-pressed="${v.ma === TINH.vien}">
      <img src="${anhVien(v.ma)}" alt="" loading="lazy"><span>${esc(v.ten)}</span></button>`).join('')}</div>
    <div class="hang tuy-chon">
      <label><input type="checkbox" id="tron" ${TINH.tron ? 'checked' : ''}> Trộn thứ tự phương án mỗi lần mở (chống nhìn bài)</label>
      <label><input type="checkbox" id="xemDA" ${TINH.xemDapAn ? 'checked' : ''}> Sau khi nộp, cho học sinh xem đáp án câu sai</label>
      <label><input type="checkbox" id="nganHang" ${TINH.nganHang ? 'checked' : ''}> Thêm luôn các câu này vào Ngân hàng câu hỏi</label>
    </div>
    <div class="ghi">Phiếu mới ở trạng thái <b>Chưa giao</b> (học sinh chưa thấy). Cô xem trước, rồi vào <b>Tổng hợp điểm → Giao phiếu</b> để giao cho lớp.</div>
    <div class="hang"><button class="nut to chinh" id="tao">✨ Tạo phiếu (${cauTot().length} câu)</button><span class="loi" id="taoLoi"></span></div>
    <div id="ketQua"></div>`;
  $$('.vien', b).forEach(n => n.onclick = () => { TINH.vien = n.dataset.v; ghiLS('tp_chon', TINH); $$('.vien', b).forEach(x => { x.classList.toggle('chon', x === n); x.setAttribute('aria-pressed', x === n); }); });
  const luuChon = () => { TINH.tron = $('#tron').checked; TINH.xemDapAn = $('#xemDA').checked; TINH.nganHang = $('#nganHang').checked;
    TINH.lop = { k: kw, ds: $$('.ds-lop input:checked', b).map(i => i.value) }; ghiLS('tp_chon', TINH); };
  $$('input[type=checkbox]', b).forEach(i => i.onchange = luuChon);
  const themLop = () => {
    const moi = $('#lopMoi').value.split(/[,;]+/).map(sach).filter(Boolean); if (!moi.length) return $('#lopMoi').focus();
    const ten = $('#ten').value; luuChon();
    TINH.lopThem = { ...TINH.lopThem, [kw]: [...new Set(((TINH.lopThem || {})[kw] || []).concat(moi))].filter(l => !(LOP[kw] || []).includes(l)) };
    TINH.lop.ds = [...new Set(TINH.lop.ds.concat(moi))]; ghiLS('tp_chon', TINH); veBuoc3(); $('#ten').value = ten;
  };
  $('#themLop').onclick = themLop; $('#lopMoi').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); themLop(); } };
  $('#tao').onclick = () => taoPhieu().catch(e => { $('#taoLoi').textContent = e.message; $('#tao').disabled = false; });
}

async function taoPhieu() {
  const ok = cauTot(), ten = sach($('#ten').value), lop = $$('.ds-lop input:checked').map(i => i.value);
  $('#taoLoi').textContent = '';
  if (!ok.length) throw new Error('Chưa có câu nào hợp lệ.');
  if (!ten) { $('#ten').focus(); throw new Error('Cô đặt tên phiếu nhé.'); }
  if (!lop.length) throw new Error('Cô chọn ít nhất một lớp.');
  $('#tao').disabled = true; $('#tao').textContent = '⏳ Đang tạo phiếu…';
  const kw = khoiWeb(), cfg = taoConfig(ok, { ten, lop, kKhoi: kw });
  cfg.tron = !!TINH.tron;
  if (!TINH.xemDapAn) cfg.xemDapAn = false;
  if (TINH.vien && TINH.vien !== 'mac-dinh') cfg.vien = TINH.vien;
  cfg.web.taoTrenWeb = true;
  const daCo = new Set([...SLUG_KHO, ...DA_TAO.map(p => p.slug)]);
  const slug = PCC.taoSlug(({ 'Tin học': 'tin', 'Công nghệ': 'cn' }[TINH.mon] || TINH.mon) + (TINH.khoi === 'cd' ? '-dt' : TINH.khoi) + '-' + ten, daCo);
  const link = await PCC.luu(slug, cfg);
  let nh = '';
  if (TINH.nganHang) nh = await themNganHang(ok).catch(e => '⚠ Chưa thêm được vào Ngân hàng câu hỏi: ' + e.message);
  $('#tao').textContent = '✓ Đã tạo phiếu';
  const url = new URL('../' + link, location.href).href;
  $('#ketQua').innerHTML = `<div class="buoc xong"><b>🎉 Đã tạo phiếu “${esc(ten)}” – ${PCC.demCau(cfg).soCau} câu chấm điểm</b>
    <div class="ghi">Link phiếu: <a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a></div>
    ${nh ? `<div class="ghi">${esc(nh)}</div>` : ''}
    <div class="hang"><a class="nut chinh" href="${esc(url)}" target="_blank" rel="noopener">👀 Cô xem trước / làm thử</a>
      <a class="nut xanh" href="../giaovien/">📋 Giao phiếu cho lớp</a>
      <button class="nut mo" id="taoTiep">➕ Tạo phiếu khác</button></div></div>`;
  $('#taoTiep').onclick = () => { nguon = null; DS = []; ve(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  bao('Đã tạo phiếu.');
  taiDaTao();
}

// Thêm câu vào Ngân hàng câu hỏi của cô (giống nút Nhập ở trang Ngân hàng: lưu ảnh thành gói riêng trên Sheet)
async function themNganHang(ds) {
  const g = GV, url = g.url || URL_MAC_DINH, ID = 'nganhang-cua-co';
  const d = await fetch(url + '?action=nddoc&id=' + ID, { cache: 'no-store' }).then(r => r.json());
  const tuSheet = d.ok && d.bo && d.bo[0] ? d.bo[0].nd : null, may = docLS('nh_cua_co', null);
  let CO = { cau: [], sua: {}, an: [], sao: [], t: 0 };
  [tuSheet, may].filter(Boolean).sort((a, b) => (a.t || 0) - (b.t || 0)).forEach(x => { CO = { ...CO, ...x }; });
  const khoa = c => bo(c.mon + c.khoi + (c.bai || '') + c.q) + anhCuaCau(c).join(), co = new Set(CO.cau.map(khoa));
  let them = 0;
  ds.forEach(c => { const { dong, ...x } = c, k = khoa(x); if (co.has(k)) return; co.add(k); x.id = 'co' + maCau(x.mon, x.khoi, x.q, Date.now(), Math.random()); x.ng = 'Cô thêm'; CO.cau.push(x); them++; });
  if (!them) return 'Các câu này đã có trong Ngân hàng câu hỏi.';
  const daCo = new Set((CO.goi || []).flatMap(x => x.anh));
  const moi = await dayAnh(CO.cau.flatMap(anhCuaCau), daCo, async goi => {
    const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: g.mk, id: 'nganhang-anh-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tro: 'nganhang-anh', ten: 'Ảnh câu hỏi (máy tự ghi)', nd: JSON.stringify(goi) }) }).then(x => x.json());
    if (!r.ok) throw new Error(r.loi || 'Chưa lưu được ảnh');
    return r.id;
  });
  CO.goi = (CO.goi || []).concat(moi); CO.t = Date.now(); ghiLS('nh_cua_co', CO);
  const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: g.mk, id: ID, tro: 'nganhang', ten: 'Ngân hàng câu hỏi của cô', nd: JSON.stringify(CO) }) }).then(x => x.json());
  if (!r.ok) throw new Error(r.loi || 'Chưa lưu được.');
  return `Đã thêm ${them} câu vào Ngân hàng câu hỏi.`;
}

/* ===================== Phiếu đã tạo ===================== */
let nutChon = false;
// xoá = cất nội dung phiếu vào Thùng rác chung (giữ 90 ngày) rồi mới gỡ khỏi kho phiếu
async function xoaNhieu(slugs) {
  for (const s of slugs) {
    const p = DA_TAO.find(x => x.slug === s), P = await PCC.taiMot(s);
    if (P) await ThungRac.them({ loai: 'phieu', ten: p.ten, phu: (p.mon || '') + ' · ' + p.soCau + ' câu', du: { slug: s, P } });
    else if (!confirm('Máy không đọc được nội dung phiếu “' + p.ten + '” nên không cất vào Thùng rác được. Cô vẫn xoá hẳn phiếu này?')) continue;
    await PCC.xoa(s);
  }
  bao('Đã chuyển vào 🗑 Thùng rác. ' + ThungRac.cau()); taiDaTao();
}
async function taiDaTao() {
  const el = $('#daTao'); if (!el) return;
  try { DA_TAO = await PCC.danhSach(); } catch (e) { el.innerHTML = '<div class="ghi">Không tải được danh sách. Cô kiểm tra mạng rồi tải lại trang.</div>'; return; }
  if (!$('#daTao')) return;
  if (!DA_TAO.length) { el.innerHTML = '<div class="ghi">Chưa có phiếu nào. Phiếu cô tạo ở trên sẽ hiện ở đây.</div>'; return; }
  const tenK = k => (Array.isArray(k) ? k : [k]).map(tenKhoiWeb).join(', ');
  const tenV = v => (VIEN.find(x => x.ma === (v || 'mac-dinh')) || { ten: v }).ten;
  el.innerHTML = `<div class="ds-da-tao">${DA_TAO.map(p => `<div class="mot-pt">
    <img src="${anhVien(p.vien || 'mac-dinh')}" alt="">
    <div class="grow"><b>${esc(p.ten)}</b><div class="ghi">${esc(p.mon)} • ${esc(tenK(p.khoi))} • ${p.soCau} câu • ${esc((p.ngay || '').split('-').reverse().join('/'))} • viền: ${esc(tenV(p.vien))}</div>
      <div class="ghi">Lớp: ${esc((p.lop || []).join(', '))}</div></div>
    <div class="hang"><a class="nut nho" href="../${esc(PCC.LINK + p.slug)}" target="_blank" rel="noopener">👀 Xem</a>
      <button class="nut nho mo" data-vien="${esc(p.slug)}">🖼️ Đổi viền</button><button class="nut nho do" data-xoa="${esc(p.slug)}">🗑 Xoá</button></div></div>`).join('')}</div>`;
  if (window.ThungRac && !nutChon) {
    nutChon = true; const h = document.createElement('div'); h.className = 'hang'; h.style.marginBottom = '10px'; el.before(h);
    ThungRac.chon({ nut: h, lopNut: 'nut nho', lopPhu: 'nut nho mo', lopXoa: 'nut nho do', hop: () => $('#daTao'), the: '.mot-pt', ma: t => t.querySelector('[data-xoa]').dataset.xoa, nhan: 'phiếu', mau: '#FF7EB6', nhom: 'cauhoi', bao, xoa: xoaNhieu });
  }
  $$('[data-xoa]', el).forEach(b => b.onclick = () => xoaPhieu(DA_TAO.find(p => p.slug === b.dataset.xoa)));
  $$('[data-vien]', el).forEach(b => b.onclick = () => doiVien(DA_TAO.find(p => p.slug === b.dataset.vien)));
}
function xoaPhieu(p) {
  const h = hop(`<h2>🗑 Xoá phiếu?</h2><p>Xoá phiếu <b>${esc(p.ten)}</b>? Học sinh sẽ không mở được phiếu này nữa. <b>Điểm học sinh đã nộp vẫn giữ nguyên trên Google Sheet.</b> Phiếu nằm trong 🗑 Thùng rác 90 ngày, cô lấy lại được.</p>
    <div class="hang"><button class="nut do" id="ok">Xoá phiếu</button><button class="nut mo" id="huy">Không xoá</button></div><div class="loi" id="l"></div>`, { rong: 460 });
  $('#huy', h.el).onclick = h.tat;
  $('#ok', h.el).onclick = async () => {
    $('#ok', h.el).disabled = true;
    try { await xoaNhieu([p.slug]); h.tat(); }
    catch (e) { $('#l', h.el).textContent = e.message; $('#ok', h.el).disabled = false; }
  };
}
function doiVien(p) {
  let chon = p.vien || 'mac-dinh';
  const h = hop(`<h2>🖼️ Đổi mẫu viền – ${esc(p.ten)}</h2><div class="luoi-vien">${VIEN.map(v => `<button type="button" class="vien ${v.ma === chon ? 'chon' : ''}" data-v="${v.ma}"><img src="${anhVien(v.ma)}" alt=""><span>${esc(v.ten)}</span></button>`).join('')}</div>
    <div class="hang" style="margin-top:12px"><button class="nut chinh" id="ok">Lưu</button><button class="nut mo" id="huy">Đóng</button></div><div class="loi" id="l"></div>`, { rong: 860 });
  $$('.vien', h.el).forEach(n => n.onclick = () => { chon = n.dataset.v; $$('.vien', h.el).forEach(x => x.classList.toggle('chon', x === n)); });
  $('#huy', h.el).onclick = h.tat;
  $('#ok', h.el).onclick = async () => {
    $('#ok', h.el).disabled = true; $('#l', h.el).textContent = 'Đang lưu…';
    try {
      const cfg = await PCC.taiMot(p.slug); if (!cfg) throw new Error('Không đọc được phiếu.');
      if (chon === 'mac-dinh') delete cfg.vien; else cfg.vien = chon;
      await PCC.luu(p.slug, cfg); h.tat(); bao('Đã đổi viền.'); taiDaTao();
    } catch (e) { $('#l', h.el).textContent = e.message; $('#ok', h.el).disabled = false; }
  };
}

/* ===================== Khởi động ===================== */
(async () => {
  [LOP, VIEN, SLUG_KHO] = await Promise.all([
    fetch('../lop.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({})),
    fetch('../assets/vien/vien.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => [{ ma: 'mac-dinh', ten: 'Cô Thùy Tin' }]),
    fetch('../phieu.json', { cache: 'no-cache' }).then(r => r.json()).then(d => new Set(d.map(p => p.link.split('/').filter(Boolean).pop()))).catch(() => new Set())]);
  if (!VIEN.some(v => v.ma === TINH.vien)) TINH.vien = 'mac-dinh';
  ve();
})();
