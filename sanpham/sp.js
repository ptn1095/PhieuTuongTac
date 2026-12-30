// SẢN PHẨM HỌC SINH (trang cô): xem bài học sinh nộp (sp_bai), chia theo lớp, thư mục, chạy thử, tải về, sửa tên, xoá.
// Học sinh nộp ở nop.html (không đăng nhập). Cơ sở dữ liệu: sanpham/supabase.sql.
// Tên học sinh tự sửa theo danh sách lớp trên máy cô (Khu vườn lớp học, chỉ lưu trong trình duyệt) bằng khopTen.
(function () {
  'use strict';
  const CFG = window.CLASSLIVE || {}, KHO = window.TS_KHO, $ = id => document.getElementById(id), { esc } = SP;
  const anEmail = e => { const s = String(e || ''), i = s.indexOf('@'); if (i < 1) return s; const t = s.slice(0, i); return (t.length <= 3 ? t[0] + '*' : t.slice(0, 2) + '*' + t.slice(-1)) + s.slice(i); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  let sb = null, USER = null, HOP = null, BAI = [], LOPC = localStorage.getItem('sp_loc_lop') || '', TMC = localStorage.getItem('sp_loc_tm') || '', BGC = localStorage.getItem('sp_loc_bai') || '', LOAIC = localStorage.getItem('sp_loc_loai') || '', CD = localStorage.getItem('sp_cd') || 'lop', keo = null;
  const DSHS = (() => { try { const d = window.DSLop && DSLop.tai(); return d && d.hs ? d.hs.map(h => [h.lop, h.ten]) : []; } catch (e) { return []; } })();

  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 3500); }
  function dangLam(t) { $('dangLamChu').textContent = t || ''; $('dangLam').classList.toggle('hidden', !t); }
  const ok = r => { if (r.error) throw new Error(r.error.message); return r.data; };
  const chuaCaiDat = e => /sp_hop|sp_bai|schema cache|does not exist|PGRST20/i.test(e.message || '');
  const linkHS = () => new URL('nop.html?ma=' + HOP.ma, location.href).href;
  const tenTM = id => ((HOP && HOP.thu_muc) || []).find(f => f.id === id)?.ten;
  const tenHien = b => b.ten_sua || b.ten;
  const dsGiao = () => (HOP && HOP.bai) || [];
  const tenGiao = id => (dsGiao().find(g => g.id === id) || {}).ten;
  const loaiCua = b => SP.LOAI[b.loai] ? b.loai : 'scratch', LB = b => SP.LOAI[loaiCua(b)];
  const LGs = g => (g.loais && g.loais.length ? g.loais : [g.loai || 'scratch']).filter(k => SP.LOAI[k]);
  const LG = g => ({ icon: LGs(g).map(k => SP.LOAI[k].icon).join('') });
  const chuan = s => SP.khongDau(s).toLowerCase().replace(/\s+/g, ' ').trim();
  // chấm theo từng lần nộp (một lần nộp nhiều file = một 'nhóm' → chấm một lần cho cả nhóm)
  const nhomCua = b => b.nhom || b.id, cungNhom = b => BAI.filter(x => nhomCua(x) === nhomCua(b));
  const DA_CHAM = new Set();
  const CHON = new Set();      // thẻ bài cô tích chọn để tải về   // bài vừa chấm trong buổi này: vẫn hiện ở mục Chấm bài để cô thêm nhận xét
  const chuaCham = ds => new Set(ds.filter(b => !b.muc).map(nhomCua)).size;

  // ---------- tải dữ liệu ----------
  async function taiHop() {
    let h = ok(await sb.from('sp_hop').select('*').eq('owner', USER.id).maybeSingle());
    if (!h) h = ok(await sb.from('sp_hop').insert({}).select('*').single());
    HOP = h;
  }
  async function taiBai() {
    // máy chủ trả tối đa 1000 dòng mỗi lần → đọc từng trang để quản lý được hàng nghìn bài
    const tat = [];
    for (let tu = 0; tu < 50000; tu += 1000) {
      const t = ok(await sb.from('sp_bai').select('*').eq('owner', USER.id).order('created_at', { ascending: false }).range(tu, tu + 999));
      tat.push(...t); if (t.length < 1000) break;
    }
    BAI = tat;
    await suaTen();
  }
  // tự sửa tên theo danh sách lớp của cô (nếu máy có danh sách)
  // tên gọi riêng cô đặt cho từng lớp (em gõ tên này → tự đổi thành tên trong danh sách)
  const BI_DANH = {
    '3A4': { 'thien an a': 'Trần Thiên An', 'thien an b': 'Nguyễn Vũ Thiên An' }
  };
  async function suaTen() {
    const can = [];
    BAI.forEach(b => {
      const bd = (BI_DANH[b.lop] || {})[chuan(b.ten)];
      if (bd && b.ten_sua !== bd) { b.ten_sua = bd; b._tuSua = true; can.push(b); return; }
      if (b.ten_sua || !DSHS.length) return;
      const r = khopTen(b.ten, b.lop, DSHS, []);
      if (r.ten) { if (r.ten !== b.ten) can.push(b); b.ten_sua = r.ten; b._tuSua = r.ten !== b.ten; }
      else { b._goiY = r.goiY; b._khong = r.muc === 'khong'; }
    });
    for (const b of can) { const r = await sb.from('sp_bai').update({ ten_sua: b.ten_sua }).eq('id', b.id); if (r.error) { b.ten_sua = null; b._tuSua = false; } }
    if (can.length) bao('Đã tự sửa ' + can.length + ' tên học sinh viết sai cho đúng danh sách lớp.', 5000);
  }
  async function luuHop(gt) { Object.assign(HOP, gt); ok(await sb.from('sp_hop').update(gt).eq('owner', USER.id)); }

  // ---------- vẽ ----------
  function veHop() {
    $('nutMo').setAttribute('aria-pressed', HOP.mo);
    $('ttHop').innerHTML = HOP.mo ? '<span class="den mo"></span>Đang mở nhận bài' : '<span class="den"></span>Đã đóng – học sinh chưa nộp được';
    $('lopNhan').innerHTML = 'Lớp nộp: ' + HOP.lop.map(l => `<span>${esc(l)}</span>`).join('') + ' <button type="button" id="suaLop">Sửa</button>';
    $('lkHS').textContent = linkHS(); $('moLk').href = linkHS();
    $('suaLop').onclick = suaLop;
  }
  function locBai() {
    const q = SP.khongDau($('tim').value.trim()).toLowerCase();
    return BAI.filter(b => (!LOPC || b.lop === LOPC) && (!LOAIC || loaiCua(b) === LOAIC) && (!BGC || (BGC === 'khong' ? !tenGiao(b.bai_id) : b.bai_id === BGC)) && (q ? SP.khongDau(tenHien(b) + ' ' + b.ten).toLowerCase().includes(q) : true));
  }
  function veLoc() {
    const lops = [...new Set([...HOP.lop, ...BAI.map(b => b.lop)])];
    if (LOPC && !lops.includes(LOPC)) LOPC = '';
    const chip = (v, nhan, n) => `<button type="button" class="chip lop${LOPC === v ? ' chon' : ''}" data-lop="${esc(v)}">${nhan}<i>${n}</i></button>`;
    $('locLop').innerHTML = chip('', '🎒 Tất cả lớp', BAI.length) + lops.map(l => chip(l, esc(l), BAI.filter(b => b.lop === l).length)).join('');
    const c0 = (k, nhan, n) => `<button type="button" class="chip hop-loai${LOAIC === k ? ' chon' : ''}" data-loai="${k}" ${k ? `style="--m:${SP.LOAI[k].mau}"` : ''}>${nhan}<i>${n}</i></button>`;
    $('locHop').innerHTML = '<b class="nhan">🎁 Hộp:</b>' + c0('', 'Tất cả hộp', BAI.length) + Object.entries(SP.LOAI).map(([k, l]) => c0(k, l.icon + ' ' + l.ten, BAI.filter(b => loaiCua(b) === k).length)).join('');
    const g = dsGiao(); if (BGC && BGC !== 'khong' && !tenGiao(BGC)) BGC = '';
    const tatCaLop = BAI.filter(b => (!LOPC || b.lop === LOPC) && (!LOAIC || loaiCua(b) === LOAIC)), c3 = (id, nhan, n, dong) => `<button type="button" class="chip giao${BGC === id ? ' chon' : ''}${dong ? ' dong' : ''}" data-giao="${esc(id)}">${nhan}<i>${n}</i></button>`;
    const gc = g.find(x => x.id === BGC);
    $('baiGiao').innerHTML = '<b class="nhan">📝 Bài:</b>' + c3('', 'Tất cả bài', tatCaLop.length)
      + g.filter(x => (!LOAIC || LGs(x).includes(LOAIC)) && (!LOPC || !x.lop || !x.lop.length || x.lop.includes(LOPC))).map(x => c3(x.id, (x.mo === false ? '🔒 ' : '') + LG(x).icon + ' ' + esc(x.ten), tatCaLop.filter(b => b.bai_id === x.id).length, x.mo === false)).join('')
      + (tatCaLop.some(b => !tenGiao(b.bai_id)) && g.length ? c3('khong', 'Chưa gắn bài', tatCaLop.filter(b => !tenGiao(b.bai_id)).length) : '')
      + `<button type="button" class="chip moi" data-taobai="1">＋ Tạo bài mới</button>`
      + (gc ? `<span class="tm-sua"><button type="button" data-mobai="1">${gc.mo === false ? '🔓 Mở nhận bài này' : '🔒 Đóng nhận bài này'}</button><button type="button" data-lopbai="1">🎒 Lớp giao: ${esc(gc.lop && gc.lop.length ? gc.lop.join(', ') : 'tất cả')}</button><button type="button" data-doibai="1">✏️ Đổi tên</button><button type="button" data-xoabai="1">✖ Xoá bài</button></span>` : '');
    document.querySelectorAll('[data-cd]').forEach(b => b.classList.toggle('chon', b.dataset.cd === CD));
    const nc = chuaCham(locBai()); $('soChuaCham').textContent = nc; $('soChuaCham').classList.toggle('hidden', !nc);
    veLich();
    const a = locBai(), tm = HOP.thu_muc || [];
    if (TMC && TMC !== 'chua' && !tenTM(TMC)) TMC = '';
    const c2 = (id, nhan, n) => `<button type="button" class="chip${TMC === id ? ' chon' : ''}" data-tm="${id}">${nhan}<i>${n}</i></button>`;
    $('thuMuc').innerHTML = c2('', '🎁 Tất cả', a.length) + c2('chua', '📄 Chưa xếp', a.filter(b => !tenTM(b.thu_muc)).length)
      + tm.map(f => c2(f.id, '📁 ' + esc(f.ten), a.filter(b => b.thu_muc === f.id).length)).join('')
      + `<button type="button" class="chip moi" data-moi="1">＋ Tạo thư mục</button>`
      + (tenTM(TMC) ? `<span class="tm-sua"><button type="button" data-doiten="1">✏️ Đổi tên thư mục</button><button type="button" data-xoatm="1">✖ Xoá thư mục</button></span>` : '');
  }
  function ve() {
    veLoc();
    const bang = CD === 'lop';
    ['thuMuc', 'ds'].forEach(id => $(id).classList.toggle('hidden', bang)); $('bangLop').classList.toggle('hidden', !bang);
    $('canhBao').innerHTML = DSHS.length ? '' : '<div class="canh-bao">💡 Máy này chưa có danh sách học sinh nên em chưa tự sửa tên được. Cô mở <a href="../quanlylop/">🌷 Khu vườn lớp học</a> trên máy này, chọn file Excel danh sách một lần, rồi quay lại đây.</div>';
    const nutRac = window.ThungRac ? `<a class="nut phu" href="${ThungRac.link('sanpham')}" title="Xem, lấy lại bài đã xoá">${ThungRac.icon(22)} Thùng rác</a>` : '';
    if (bang) { $('taiNhieu').innerHTML = `<button type="button" class="nut phu" data-tai="sangthe" title="Mở Thẻ bài để chọn nhiều bài rồi xoá">☑ Chọn để xoá</button>` + nutRac; return veBangLop(); }
    let a = locBai().filter(b => TMC === '' ? true : TMC === 'chua' ? !tenTM(b.thu_muc) : b.thu_muc === TMC);
    if (CD === 'cham') a = a.filter(b => !b.muc || b.cham_boi === 'claude' || DA_CHAM.has(nhomCua(b)));
    tinhLan();
    const dangHien = a.filter(b => b.path || b.link);
    $('taiNhieu').innerHTML = dangHien.length ? `<button type="button" class="nut phu" data-tai="hien">⬇ Tải ${LOPC ? 'lớp ' + esc(LOPC) : 'tất cả'}${BGC && tenGiao(BGC) ? ' · ' + esc(tenGiao(BGC)) : ''} (${dangHien.length} file)</button>`
      + (CHON.size ? `<button type="button" class="nut" data-tai="chon">⬇ Tải ${CHON.size} bài đã chọn</button><button type="button" class="nut do" data-tai="xoa">🗑 Xoá ${CHON.size} bài đã chọn</button><button type="button" class="nut phu" data-tai="bo">✖ Bỏ chọn</button>` : `<button type="button" class="nut phu" data-tai="het">☑ Chọn hết</button>`) : '';
    $('taiNhieu').insertAdjacentHTML('beforeend', nutRac);
    a.sort($('sapXep').value === 'ten' ? (x, y) => tenHien(x).split(' ').pop().localeCompare(tenHien(y).split(' ').pop(), 'vi') || tenHien(x).localeCompare(tenHien(y), 'vi') || y.created_at.localeCompare(x.created_at) : (x, y) => y.created_at.localeCompare(x.created_at));
    if (!a.length) {
      if (CD === 'cham' && BAI.length) { $('ds').innerHTML = `<div class="trong-rong">${SP.HOP}<h3>🎉 Cô đã chấm hết rồi!</h3></div>`; return; }
      $('ds').innerHTML = `<div class="trong-rong">${SP.HOP}<h3>${BAI.length ? 'Không có bài nào ở đây.' : 'Hộp còn trống.'}</h3></div>`;
      return;
    }
    $('ds').innerHTML = a.map(b => {
      const l = LB(b), url = b.path ? SP.urlFile(CFG, b.path) : '', tenF = b.path ? tenTep(b).replace(/\.[^.]+$/, '') : '';
      const duoi = b.path ? b.path.split('.').pop() : '', tai = url ? `<a class="nut phu" href="${esc(url + '?download=' + encodeURIComponent(tenF + '.' + duoi))}" download="${esc(tenF)}.${duoi}" title="Tải file về máy">⬇ Tải về</a>` : '';
      const mo = loaiCua(b) === 'scratch' ? `<button type="button" class="nut tim" data-tac="chay" title="Mở to bài ngay trên trang">▶ Chạy thử</button>`
        : loaiCua(b) === 'canva' ? `<a class="nut tim" href="${esc(b.link)}" target="_blank" rel="noopener noreferrer" title="Mở bài trên Canva">🎨 Mở Canva</a>`
        : loaiCua(b) === 'pdf' ? `<a class="nut tim" href="${esc(url)}" target="_blank" rel="noopener" title="Đọc ngay trên web">👀 Xem</a>`
        : `<a class="nut tim" href="https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}" target="_blank" rel="noopener" title="Xem ngay trên web">👀 Xem</a>`;
      const goiY = !b.ten_sua && b._goiY && b._goiY.length ? `<div class="goi-ten">🤔 Có phải là: ${b._goiY.map(t => `<button type="button" data-chon="${esc(t)}">${esc(t)}</button>`).join('')}</div>`
        : !b.ten_sua && DSHS.length && b._khong ? '<div class="goi-ten">🤔 Không thấy tên này trong danh sách lớp. Bấm ✏️ để chọn đúng tên.</div>' : '';
      return `<div class="the${CHON.has(b.id) ? ' duoc-chon' : ''}" draggable="true" data-id="${b.id}">
        <div class="dau-the"><label class="chon-the" title="Chọn để tải về hoặc xoá"><input type="checkbox" data-chonthe="1"${CHON.has(b.id) ? ' checked' : ''}></label><div class="ic" style="background:${l.mau}">${l.icon}</div><div><div class="ten">${esc(tenHien(b))}</div>${b.ten_sua && b.ten_sua !== b.ten ? `<div class="goc">Em gõ: “${esc(b.ten)}”${b._tuSua ? ' · đã tự sửa' : ''}</div>` : ''}</div></div>
        <div class="huy"><span class="lop">${esc(b.lop)}</span><span style="background:${l.mau}22;color:${l.mau}">${l.icon} ${l.ten}</span>${tenGiao(b.bai_id) ? `<span class="giao">📝 ${esc(tenGiao(b.bai_id))}</span>` : ''}${b._lan > 1 ? `<span class="lan">Lần ${b._lan}</span>` : ''}${tenTM(b.thu_muc) ? `<span class="tm">📁 ${esc(tenTM(b.thu_muc))}</span>` : ''}<span>${SP.gio(b.created_at)}</span>${b.path ? `<span>${b.kb >= 1024 ? (b.kb / 1024).toFixed(1) + ' MB' : b.kb + ' KB'}</span>` : ''}</div>
        ${goiY}
        <div class="cham">${Object.entries(SP.MUC).map(([k, m]) => `<button type="button" class="m m-${k}${b.muc === k ? ' chon' : ''}" data-muc="${k}" title="${m.ten}">${m.ic} ${m.ten}</button>`).join('')}<button type="button" class="m nx" data-nx="1" title="Viết nhận xét">💬 Nhận xét</button></div>
        ${b.cham_boi === 'claude' && b.muc ? '<div class="cl-cham" title="Claude tự chấm – cô bấm mức khác để sửa, hoặc bấm lại đúng mức để giữ">🤖 Claude chấm · cô xem lại</div>' : ''}
        ${b.nhan_xet ? `<div class="nx-co">💬 ${esc(b.nhan_xet)}</div>` : ''}
        <div class="tac">
          ${mo}${tai}
          <button type="button" class="nut phu" data-tac="ph" title="Trang xem cho phụ huynh (chỉ xem)">👪</button>
          <button type="button" class="nut phu" data-tac="tm" title="Xếp vào thư mục">📁</button>
          <button type="button" class="nut phu" data-tac="ten" title="Sửa tên học sinh">✏️</button>
          <button type="button" class="nut phu" data-tac="xoa" title="Xoá bài">🗑</button>
        </div></div>`;
    }).join('');
  }

  // ---------- bảng lớp: ai nộp rồi có sao ----------
  function veBangLop() {
    const gc = dsGiao().find(x => x.id === BGC), lopBai = gc && gc.lop && gc.lop.length ? gc.lop : null;
    const a = locBai(), lops = (LOPC ? [LOPC] : [...new Set([...HOP.lop, ...a.map(b => b.lop)])]).filter(l => !lopBai || lopBai.includes(l) || a.some(b => b.lop === l));
    const tb = BGC === 'khong' ? 'Chưa gắn bài' : tenGiao(BGC);
    $('bangLop').innerHTML = lops.map(l => {
      const nop = {}; a.filter(b => b.lop === l).forEach(b => { const k = chuan(tenHien(b)); (nop[k] = nop[k] || { ten: tenHien(b), ds: [] }).ds.push(b); });
      const ds = DSHS.filter(r => r[0] === l).map(r => r[1]);
      const ten = [...ds, ...Object.values(nop).filter(x => !ds.some(t => chuan(t) === chuan(x.ten))).map(x => x.ten)]
        .sort((x, y) => x.split(' ').pop().localeCompare(y.split(' ').pop(), 'vi') || x.localeCompare(y, 'vi'));
      const soNop = ten.filter(t => nop[chuan(t)]).length;
      const o = ten.map(t => {
        const x = nop[chuan(t)], la = x && !ds.some(d => chuan(d) === chuan(t)) && ds.length;
        return `<button type="button" class="o-hs${x ? ' co' : ''}" data-hs="${esc(t)}" data-l="${esc(l)}" title="${x ? 'Bấm để xem bài' : 'Chưa nộp'}">
          <span class="sao">${x ? '⭐' : '☆'}</span><b>${esc(t)}</b>${x && new Set(x.ds.map(b => b.nhom || b.id)).size > 1 ? `<i>${new Set(x.ds.map(b => b.nhom || b.id)).size} lần</i>` : ''}${la ? '<i class="la" data-themds="1" title="Thêm bạn này vào danh sách lớp chính thức">ngoài DS ＋</i><i class="la xoa-ngoai" data-xoangoai="1" title="Xoá bài của bạn này (vào Thùng rác)">🗑</i>' : ''}</button>`;
      }).join('');
      return `<section class="o bang"><h3>🎒 Lớp ${esc(l)}${tb ? ' · 📝 ' + esc(tb) : ''} <span class="dem">${soNop}${ds.length ? '/' + ds.length : ''} bạn đã nộp</span><span class="nut-lop"><button type="button" class="nut phu nut-phlop" data-tailop="${esc(l)}" title="Tải các file của lớp về máy (một file .zip)">⬇ Tải cả lớp</button><button type="button" class="nut phu nut-phlop" data-phlop="${esc(l)}" title="Một link cho phụ huynh cả lớp: chọn tên con để xem sản phẩm">👪 Link phụ huynh lớp ${esc(l)}</button></span></h3>
        ${ds.length ? `<div class="thanh-lop"><i style="width:${Math.round(soNop / ds.length * 100)}%"></i></div>` : ''}
        ${ten.length ? `<div class="luoi-hs">${o}</div>` : '<p class="nho">Chưa có bạn nào nộp.</p>'}</section>`;
    }).join('');
  }
  function taoGiao() {
    const k0 = LOAIC || 'scratch';
    $('hopTrong').innerHTML = `<h2>＋ Tạo bài mới</h2>
      <input id="oGiao" class="o-ten" style="font-size:17px" maxlength="80" placeholder="Tên bài (ví dụ: Bài 5 – Mèo đuổi chuột)">
      <p style="margin:12px 0 6px;font-weight:700">Hộp nộp:</p>
      <div class="chon-hop">${Object.entries(SP.LOAI).map(([k, l]) => `<label style="--m:${l.mau}"><input type="checkbox" name="loaiGiao" value="${k}"${k === k0 ? ' checked' : ''}><span>${l.icon}</span><b>${esc(l.hop)}</b><small>${l.link ? 'đường link' : Object.keys(l.duoi).map(d => '.' + d).join(' ')}</small></label>`).join('')}</div>
      <p style="margin:14px 0 6px;font-weight:700">Giao cho lớp:</p>
      <div class="chon-lop-giao">${HOP.lop.map(l => `<label><input type="checkbox" name="lopGiao" value="${esc(l)}"${!LOPC || LOPC === l ? ' checked' : ''}> ${esc(l)}</label>`).join('')}</div>
      <div class="hang"><button class="nut" data-x="tao">Tạo bài</button><button class="nut phu" data-x="">Thôi</button></div>`;
    $('hop').classList.remove('hidden'); $('oGiao').focus();
    const tao = async () => {
      const ten = $('oGiao').value.trim().slice(0, 80), loais = [...$('hopTrong').querySelectorAll('[name=loaiGiao]:checked')].map(x => x.value), loai = loais[0];
      if (!ten) { $('oGiao').focus(); return bao('Cô gõ tên bài nhé.'); }
      if (!loais.length) return bao('Cô tích ít nhất một hộp nhé.');
      const lop = [...$('hopTrong').querySelectorAll('[name=lopGiao]:checked')].map(x => x.value);
      if (!lop.length) return bao('Cô tích ít nhất một lớp nhé.');
      $('hop').classList.add('hidden');
      const g = { id: uid(), ten, loai, loais, lop, mo: true };
      try { await luuHop({ bai: [...dsGiao(), g] }); BGC = g.id; localStorage.setItem('sp_loc_bai', BGC); ve(); bao('Đã tạo ' + ten + ' (' + loais.map(k => SP.LOAI[k].icon + ' ' + SP.LOAI[k].ten).join(' + ') + '). Học sinh chọn bài này khi nộp.'); }
      catch (e) { bao('Chưa tạo được: ' + e.message, 6000); }
    };
    $('hopTrong').onclick = e => { const x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'tao') tao(); else $('hop').classList.add('hidden'); };
    $('oGiao').onkeydown = e => { if (e.key === 'Enter') tao(); };
  }


  // ---------- tải nhiều file về máy: gói thành một file .zip (KHÔNG nén – giữ nguyên từng file) ----------
  function tinhLan() {
    // lần nộp thứ mấy của mỗi em (theo lớp + bài + tên)
    const lan = {}, k = b => b.lop + '|' + (b.bai_id || '') + '|' + chuan(tenHien(b)), lanNhom = {};
    BAI.slice().sort((x, y) => x.created_at.localeCompare(y.created_at)).forEach(b => { const n = nhomCua(b); if (lanNhom[n] == null) { lan[k(b)] = (lan[k(b)] || 0) + 1; lanNhom[n] = lan[k(b)]; } b._lan = lanNhom[n]; });
  }
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const sach = t => String(t || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 150) || 'Bai';
  // tên file khi tải về (mọi loại file): Lớp Tên học sinh Tên bài.đuôi
  const tenTep = b => sach(b.lop + ' ' + tenHien(b) + (tenGiao(b.bai_id) ? ' ' + tenGiao(b.bai_id) : '') + (b._lan > 1 ? ' lan ' + b._lan : '')) + '.' + b.path.split('.').pop().toLowerCase();
  async function taiZip(ds, tenZip) {
    ds = ds.filter(b => b.path || b.link);
    if (!ds.length) return bao('Không có file nào để tải.');
    const tep = ds.filter(b => b.path), canva = ds.filter(b => !b.path && b.link);
    if (tep.length === 1 && !canva.length) { const b = tep[0], t = tenTep(b);
      const a = document.createElement('a'); a.href = SP.urlFile(CFG, b.path) + '?download=' + encodeURIComponent(t); a.download = t; a.click(); return; }
    const tong = tep.reduce((n, b) => n + (b.kb || 0), 0);
    if (tong > 1900 * 1024) return bao('Các file nặng quá (' + Math.round(tong / 1024) + ' MB). Cô chọn từng lớp hoặc từng bài rồi tải nhé.', 7000);
    const dung = new Set(), ten = p => { let q = p, i = 2; while (dung.has(q.toLowerCase())) q = p.replace(/(\.[^.\/]+)?$/, m => ' (' + i++ + ')' + m); dung.add(q.toLowerCase()); return q; };
    const thuMuc = b => sach(b.lop) + '/' + sach(tenGiao(b.bai_id) || 'Chưa gắn bài') + '/';
    const enc = new TextEncoder(), phan = [], tt = []; let vt = 0, loi = 0;
    const now = new Date(), gio = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), ngay = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const them = (duong, du) => {
      const tn = enc.encode(duong), c = crc32(du), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, gio, true); h.setUint16(12, ngay, true);
      h.setUint32(14, c, true); h.setUint32(18, du.length, true); h.setUint32(22, du.length, true); h.setUint16(26, tn.length, true); h.setUint16(28, 0, true);
      phan.push(h.buffer, tn, du); tt.push({ tn, c, n: du.length, vt }); vt += 30 + tn.length + du.length;
    };
    try {
      for (let i = 0; i < tep.length; i++) {
        const b = tep[i]; dangLam('Đang gom file ' + (i + 1) + '/' + tep.length + '…');
        try {
          const r = await fetch(SP.urlFile(CFG, b.path)); if (!r.ok) throw new Error(r.status);
          const du = new Uint8Array(await r.arrayBuffer());
          them(ten(thuMuc(b) + tenTep(b)), du);
        } catch (e) { loi++; }
      }
      if (canva.length) {
        const nhom = {}; canva.forEach(b => { (nhom[thuMuc(b)] = nhom[thuMuc(b)] || []).push(tenHien(b) + (b._lan > 1 ? ' (lần ' + b._lan + ')' : '') + ': ' + b.link); });
        Object.entries(nhom).forEach(([tm, ds]) => them(ten(tm + 'Link Canva.txt'), enc.encode('\ufeff' + ds.join('\r\n') + '\r\n')));
      }
      if (!tt.length) throw new Error('chưa tải được file nào');
      const cd = []; let cdn = 0;
      tt.forEach(f => { const h = new DataView(new ArrayBuffer(46));
        h.setUint32(0, 0x02014b50, true); h.setUint16(4, 20, true); h.setUint16(6, 20, true); h.setUint16(8, 0x0800, true); h.setUint16(10, 0, true); h.setUint16(12, gio, true); h.setUint16(14, ngay, true);
        h.setUint32(16, f.c, true); h.setUint32(20, f.n, true); h.setUint32(24, f.n, true); h.setUint16(28, f.tn.length, true); h.setUint32(42, f.vt, true);
        cd.push(h.buffer, f.tn); cdn += 46 + f.tn.length; });
      const e = new DataView(new ArrayBuffer(22));
      e.setUint32(0, 0x06054b50, true); e.setUint16(8, tt.length, true); e.setUint16(10, tt.length, true); e.setUint32(12, cdn, true); e.setUint32(16, vt, true);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([...phan, ...cd, e.buffer], { type: 'application/zip' })); a.download = sach(tenZip) + '.zip'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      bao('Đã tải ' + tt.length + ' file' + (loi ? ' (' + loi + ' file chưa tải được, cô thử lại sau)' : '') + '.', 6000);
    } catch (e) { bao('Chưa tải được: ' + e.message, 6000); }
    dangLam('');
  }

  // ---------- ▶ Chạy thử: bài Scratch hiện to ngay trên trang (thanh trên: ✕ · 👁 Xem bên trong · tên · 🔗 Chia sẻ · ⬇ Tải về) ----------
  let XEM = null;
  const TW = 'https://turbowarp.org/';
  const thamSo = b => 'project_url=' + encodeURIComponent(SP.urlFile(CFG, b.path)) + '&project_title=' + encodeURIComponent(tenHien(b));
  function moXem(b) {
    if (!b || !b.path) return;
    XEM = b; tinhLan();
    $('xemTen').textContent = tenHien(b) + ' · ' + b.lop + (tenGiao(b.bai_id) ? ' · ' + tenGiao(b.bai_id) : '');
    const t = tenTep(b); $('xemTai').href = SP.urlFile(CFG, b.path) + '?download=' + encodeURIComponent(t); $('xemTai').download = t;
    $('xemKhung').src = TW + 'embed?' + thamSo(b) + '&addons=pause,remove-curved-stage-border&fullscreen-background=%23101828';
    $('xem').classList.remove('hidden'); document.body.classList.add('dang-xem'); $('xemDong').focus();
  }
  function dongXem() { if (!XEM) return; XEM = null; $('xemKhung').src = 'about:blank'; $('xem').classList.add('hidden'); document.body.classList.remove('dang-xem'); }
  $('xemDong').onclick = dongXem;
  $('xem').addEventListener('click', e => { if (e.target === $('xem')) dongXem(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && XEM) dongXem(); });
  $('xemTrong').onclick = () => {
    if (!XEM) return;
    const w = Math.min(screen.availWidth, 1600), h = screen.availHeight;
    const cs = open(TW + 'editor?' + thamSo(XEM), 'sanpham_trong', `popup=yes,width=${w},height=${h},left=${Math.round((screen.availWidth - w) / 2)},top=0`);
    if (cs) { cs.focus(); dongXem(); } else bao('Trình duyệt đang chặn cửa sổ mới. Cô cho phép cửa sổ bật lên (popup) rồi bấm 👁 Xem bên trong lại nhé.', 7000);
  };
  $('xemChiaSe').onclick = async () => {
    if (!XEM) return;
    const lk = new URL('../daoscratch/?mo=' + encodeURIComponent(SP.urlFile(CFG, XEM.path)) + '&ten=' + encodeURIComponent(tenHien(XEM) + ' - ' + XEM.lop), location.href).href;
    try { await navigator.clipboard.writeText(lk); bao('Đã chép link bài của ' + tenHien(XEM) + '. Mở ra là thấy bài hiện to, chỉ để xem và chạy.', 6000); } catch (e) { prompt('Cô chép link này để gửi:', lk); }
  };

  // ---------- thêm học sinh chính thức vào danh sách lớp (danh sách chung của Khu vườn lớp học, lưu trên máy cô) ----------
  function moThemHS(lop, ten, ma) {
    $('hopTrong').innerHTML = `<h2>＋ Thêm học sinh vào danh sách lớp</h2>
      <label class="o-nhan">Họ và tên<input id="thTen" class="o-ten" maxlength="60" value="${esc(SP.chuanTen(ten))}"></label>
      <label class="o-nhan">Mã học sinh<input id="thMa" class="o-ten" maxlength="20" value="${esc(ma || '')}" placeholder="FCG…"></label>
      <label class="o-nhan">Lớp<select id="thLop" class="o-ten">${HOP.lop.map(l => `<option${l === lop ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      <div class="hang"><button class="nut" data-x="luu">Lưu</button><button class="nut phu" data-x="">Thôi</button></div>`;
    $('hop').classList.remove('hidden'); $('thTen').focus();
    $('hopTrong').onclick = e => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (!x.dataset.x) return $('hop').classList.add('hidden');
      const t = SP.chuanTen($('thTen').value), m = $('thMa').value.trim().toUpperCase(), l = $('thLop').value;
      if (!SP.tenHopLe(t)) return bao('Tên chỉ có chữ cái và dấu cách nhé.');
      if (!window.DSLop) return bao('Chưa mở được danh sách lớp.');
      const d = DSLop.tai() || { hs: [], gv: [] }, cu = m && d.hs.find(h => h.ma === m);
      if (cu) Object.assign(cu, { ten: t, lop: l, khoi: parseInt(l, 10) || cu.khoi });
      else if (d.hs.some(h => h.lop === l && chuan(h.ten) === chuan(t))) { $('hop').classList.add('hidden'); return bao(t + ' đã có trong danh sách lớp ' + l + '.'); }
      else d.hs.push({ ma: m, ten: t, ns: null, gt: '', khoi: parseInt(l, 10) || '', lop: l });
      if (!DSLop.luu(d)) return bao('Chưa lưu được danh sách lớp trên máy này.', 6000);
      sessionStorage.setItem('sp_bao', 'Đã thêm ' + t + ' (' + (m || 'chưa có mã') + ') vào danh sách lớp ' + l + '.');
      location.replace(location.pathname);   // tải lại để tự sửa tên bài đã nộp theo danh sách mới
    };
  }

  // ---------- chấm bài (điểm thường xuyên Tiểu học) ----------
  async function cham(b, gt) {
    const ds = cungNhom(b), ids = ds.map(x => x.id);
    if ('muc' in gt) { gt.cham_luc = gt.muc ? new Date().toISOString() : null; gt.cham_boi = null; }
    try {
      ok(await sb.from('sp_bai').update(gt).in('id', ids));
      ds.forEach(x => Object.assign(x, gt)); DA_CHAM.add(nhomCua(b)); ve();
      if ('muc' in gt) bao(gt.muc ? SP.MUC[gt.muc].ic + ' ' + tenHien(b) + ': ' + SP.MUC[gt.muc].ten : 'Đã bỏ mức đánh giá của ' + tenHien(b) + '.');
      else bao('Đã lưu nhận xét cho ' + tenHien(b) + '.');
    } catch (e) { bao('Chưa lưu được: ' + e.message, 6000); }
  }
  const NX_MAU = ['Sản phẩm của em rất sáng tạo, cô khen!', 'Em hoàn thành đúng yêu cầu của bài.', 'Chương trình chạy đúng, em trình bày đẹp.', 'Em cần hoàn thiện thêm phần còn thiếu nhé.', 'Em chú ý làm đúng theo các bước cô hướng dẫn.', 'Em cố gắng hơn ở bài sau nhé!'];
  function vietNX(b) {
    $('hopTrong').innerHTML = `<h2>💬 Nhận xét – ${esc(tenHien(b))} (${esc(b.lop)})</h2>
      ${tenGiao(b.bai_id) ? `<p class="nho">📝 ${esc(tenGiao(b.bai_id))}</p>` : ''}
      <textarea id="oNX" class="o-ten" rows="3" maxlength="300" style="font-size:16px;width:100%;resize:vertical">${esc(b.nhan_xet || '')}</textarea>
      <div class="goi-nx">${NX_MAU.map(t => `<button type="button" data-g="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="hang"><button class="nut" data-x="luu">Lưu nhận xét</button>${b.nhan_xet ? '<button class="nut phu" data-x="xoa">Xoá nhận xét</button>' : ''}<button class="nut phu" data-x="">Thôi</button></div>`;
    $('hop').classList.remove('hidden'); $('oNX').focus();
    $('hopTrong').onclick = e => {
      const g = e.target.closest('[data-g]'); if (g) { const o = $('oNX'); o.value = (o.value.trim() ? o.value.trim() + ' ' : '') + g.dataset.g; o.focus(); return; }
      const x = e.target.closest('[data-x]'); if (!x) return; $('hop').classList.add('hidden');
      if (x.dataset.x === 'luu') cham(b, { nhan_xet: $('oNX').value.trim().slice(0, 300) || null }); else if (x.dataset.x === 'xoa') cham(b, { nhan_xet: null });
    };
  }
  // lịch chấm: tối thứ Tư hằng tuần
  const GIO = () => (localStorage.getItem('sp_gio_cham') || '20:00').split(':').map(Number);
  function thuTuToi() {
    const [h, m] = GIO(), d = new Date(); d.setHours(h, m, 0, 0);
    let them = (3 - d.getDay() + 7) % 7; if (them === 0 && Date.now() > d.getTime() + 2 * 3600e3) them = 7;
    d.setDate(d.getDate() + them); return d;
  }
  const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  function veLich() {
    // Lịch chấm: Claude tự chấm 17:00 hằng ngày (thay cho lịch tối thứ Tư trước đây)
    const n = chuaCham(BAI), cl = new Set(BAI.filter(b => b.cham_boi === 'claude').map(nhomCua)).size;
    $('lichCham').className = 'lich-cham';
    $('nutThuGon').classList.remove('toi-nay'); $('soThuGon').classList.add('hidden');
    $('lichCham').innerHTML = `<b>🤖 Claude tự chấm lúc 17:00 hằng ngày</b> <span>${cl ? '<b>' + cl + '</b> lượt Claude đã chấm (có dấu 🤖) · ' : ''}${n ? 'còn <b>' + n + '</b> lượt chưa chấm' : 'đã chấm hết'}</span>`
      + `<span class="lich-nut">${n ? '<button type="button" class="nut" data-lich="cham">✍️ Chấm ngay</button>' : ''}</span>`;
  }
  function suKienLich(k) {
    const d = thuTuToi(), c = new Date(d.getTime() + 90 * 60e3), tieuDe = '✍️ Chấm sản phẩm học sinh (điểm thường xuyên)', url = location.href.split('?')[0];
    const moTa = 'Mở trang Sản phẩm học sinh → ✍️ Chấm bài: ' + url;
    if (k === 'gg') return open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(tieuDe) + '&dates=' + z(d) + '/' + z(c) + '&recur=' + encodeURIComponent('RRULE:FREQ=WEEKLY;BYDAY=WE') + '&details=' + encodeURIComponent(moTa), '_blank', 'noopener');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Co Thuy Tin//San pham hoc sinh//VI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:cham-sanpham-' + USER.id + '@cothuytin', 'DTSTAMP:' + z(new Date()),
      'DTSTART:' + z(d), 'DTEND:' + z(c), 'RRULE:FREQ=WEEKLY;BYDAY=WE', 'SUMMARY:' + tieuDe, 'DESCRIPTION:' + moTa, 'URL:' + url,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + tieuDe, 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'lich-cham-san-pham.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    bao('Đã tải file lịch. Cô mở file để thêm vào lịch điện thoại / Outlook (nhắc trước 10 phút).', 6000);
  }
  // ---------- link chung cả lớp cho phụ huynh: chọn tên con, chỉ thấy sản phẩm (không có mức chấm, nhận xét) ----------
  async function moPHLop(lop) {
    dangLam('Đang mở link phụ huynh…');
    let x;
    try {
      x = ok(await sb.from('sp_xem').select('*').eq('owner', USER.id).eq('lop', lop).eq('ca_lop', true).maybeSingle());
      if (!x) x = ok(await sb.from('sp_xem').insert({ owner: USER.id, lop, ten: '', ca_lop: true }).select('*').single());
    } catch (e) { dangLam(''); return bao(/sp_xem|ca_lop|schema cache|does not exist/i.test(e.message) ? 'Máy chủ chưa có link phụ huynh: cô chạy lại tệp supabase.sql mới nhất nhé.' : 'Chưa mở được: ' + e.message, 7000); }
    dangLam('');
    const lk = new URL('xem.html?t=' + x.token, location.href).href;
    let qr = '';
    if (window.qrcode) { const m = qrcode(0, 'M'); m.addData(lk); m.make(); qr = m.createSvgTag({ cellSize: 5, margin: 1, scalable: true }); }
    $('hopTrong').innerHTML = `<h2>👪 Link phụ huynh lớp ${esc(lop)}</h2>
      <div class="ph-lk"><div class="qr nho-qr">${qr}</div><div style="flex:1;min-width:0"><code class="lk-ph">${esc(lk)}</code></div></div>
      <div class="hang"><button class="nut" data-x="chep">📋 Chép link</button><a class="nut tim" href="${esc(lk)}" target="_blank" rel="noopener">👀 Mở xem</a><button class="nut phu" data-x="tat" title="Link cũ sẽ không mở được nữa">🚫 Tắt link</button><button class="nut phu" data-x="">Đóng</button></div>`;
    $('hop').classList.remove('hidden');
    $('hopTrong').onclick = async e => {
      const b = e.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'chep') { try { await navigator.clipboard.writeText(lk); } catch (er) { } return bao('Đã chép link phụ huynh lớp ' + lop + '.'); }
      $('hop').classList.add('hidden');
      if (b.dataset.x === 'tat') { if (!confirm('Tắt link phụ huynh lớp ' + lop + '?\nLink cũ sẽ không mở được nữa. Lần sau cô bấm lại sẽ có link mới.')) return;
        try { ok(await sb.from('sp_xem').delete().eq('token', x.token)); bao('Đã tắt link phụ huynh lớp ' + lop + '.'); } catch (er) { bao('Chưa tắt được: ' + er.message, 6000); } }
    };
  }
  // ---------- trang xem cho phụ huynh (chỉ xem) ----------
  async function moPH(lop, ten) {
    dangLam('Đang mở trang phụ huynh…');
    let x;
    try {
      const ds = BAI.filter(b => b.lop === lop && chuan(tenHien(b)) === chuan(ten));
      const ten_ds = [...new Set(ds.flatMap(b => [tenHien(b), b.ten]))].slice(0, 40);
      x = ok(await sb.from('sp_xem').select('*').eq('owner', USER.id).eq('lop', lop).eq('ten', ten).eq('ca_lop', false).maybeSingle());
      if (!x) x = ok(await sb.from('sp_xem').insert({ owner: USER.id, lop, ten, ten_ds }).select('*').single());
      else if (ten_ds.some(t => !(x.ten_ds || []).includes(t))) { x.ten_ds = [...new Set([...(x.ten_ds || []), ...ten_ds])].slice(0, 60); ok(await sb.from('sp_xem').update({ ten_ds: x.ten_ds }).eq('token', x.token)); }
    } catch (e) { dangLam(''); return bao(chuaCaiDat(e) || /sp_xem/.test(e.message) ? 'Máy chủ chưa có trang phụ huynh: cô chạy lại tệp supabase.sql mới nhất nhé.' : 'Chưa mở được: ' + e.message, 7000); }
    dangLam('');
    const lk = new URL('xem.html?t=' + x.token, location.href).href;
    const n = new Set(BAI.filter(b => b.lop === lop && chuan(tenHien(b)) === chuan(ten)).map(nhomCua)).size;
    let qr = '';
    if (window.qrcode) { const m = qrcode(0, 'M'); m.addData(lk); m.make(); qr = m.createSvgTag({ cellSize: 5, margin: 1, scalable: true }); }
    $('hopTrong').innerHTML = `<h2>👪 Xem cho phụ huynh</h2>
      <p><b>${esc(ten)}</b> · lớp ${esc(lop)} · ${n} lượt nộp</p>
      <div class="ph-lk"><div class="qr nho-qr">${qr}</div><div style="flex:1;min-width:0"><code class="lk-ph">${esc(lk)}</code>
        <label class="nho" style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="phCham"${x.hien_cham ? ' checked' : ''}> Cho phụ huynh xem mức đánh giá và nhận xét của cô</label></div></div>
      <div class="hang"><button class="nut" data-x="chep">📋 Chép link</button><a class="nut tim" href="${esc(lk)}" target="_blank" rel="noopener">👀 Mở xem</a><button class="nut phu" data-x="tat" title="Link cũ sẽ không mở được nữa">🚫 Tắt link</button><button class="nut phu" data-x="">Đóng</button></div>`;
    $('hop').classList.remove('hidden');
    $('phCham').onchange = async e => { try { ok(await sb.from('sp_xem').update({ hien_cham: e.target.checked }).eq('token', x.token)); x.hien_cham = e.target.checked; bao(e.target.checked ? 'Phụ huynh sẽ thấy mức đánh giá và nhận xét.' : 'Đã ẩn mức đánh giá và nhận xét với phụ huynh.'); } catch (er) { bao('Chưa lưu được: ' + er.message, 6000); } };
    $('hopTrong').onclick = async e => {
      const b = e.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'chep') { try { await navigator.clipboard.writeText(lk); } catch (er) { } return bao('Đã chép link xem cho phụ huynh của ' + ten + '.'); }
      $('hop').classList.add('hidden');
      if (b.dataset.x === 'tat') { if (!confirm('Tắt link xem của ' + ten + '?\nPhụ huynh mở link cũ sẽ không xem được nữa. Lần sau cô bấm 👪 sẽ có link mới.')) return;
        try { ok(await sb.from('sp_xem').delete().eq('token', x.token)); bao('Đã tắt link xem của ' + ten + '.'); } catch (er) { bao('Chưa tắt được: ' + er.message, 6000); } }
    };
  }

  // ---------- thao tác ----------
  const timB = id => BAI.find(b => b.id === id);
  async function datTen(b, t) {
    try { ok(await sb.from('sp_bai').update({ ten_sua: t || null }).eq('id', b.id)); b.ten_sua = t || null; b._tuSua = false; b._goiY = null; b._khong = false; ve(); bao('Đã lưu tên: ' + (t || b.ten)); }
    catch (e) { bao('Chưa lưu được: ' + e.message, 6000); }
  }
  function suaTenHop(b) {
    const ds = DSHS.filter(r => r[0] === b.lop).map(r => r[1]).sort((x, y) => x.split(' ').pop().localeCompare(y.split(' ').pop(), 'vi'));
    $('hopTrong').innerHTML = `<h2>✏️ Tên học sinh – lớp ${esc(b.lop)}</h2>
      <p class="nho">Em gõ: “${esc(b.ten)}”</p>
      <input id="oTen" class="o-ten" style="font-size:17px" list="dsTen" value="${esc(tenHien(b))}" maxlength="60">
      <datalist id="dsTen">${ds.map(t => `<option value="${esc(t)}">`).join('')}</datalist>
      <div class="hang"><button class="nut" data-x="luu">Lưu tên</button>${b.ten_sua ? '<button class="nut phu" data-x="goc">Dùng lại tên em gõ</button>' : ''}<button class="nut phu" data-x="">Thôi</button></div>`;
    $('hop').classList.remove('hidden'); $('oTen').focus(); $('oTen').select();
    $('hopTrong').onclick = e => {
      const x = e.target.closest('[data-x]'); if (!x) return; const v = x.dataset.x, t = SP.chuanTen($('oTen').value);
      $('hop').classList.add('hidden');
      if (v === 'luu' && t) datTen(b, t === b.ten ? '' : t); else if (v === 'goc') datTen(b, '');
    };
    $('oTen').onkeydown = e => { if (e.key === 'Enter') $('hopTrong').querySelector('[data-x=luu]').click(); };
  }
  async function chuyen(id, tm) {
    const b = timB(id); if (!b || (b.thu_muc || '') === tm) return;
    try { ok(await sb.from('sp_bai').update({ thu_muc: tm || null }).eq('id', id)); b.thu_muc = tm || null; ve(); bao(tm ? 'Đã xếp bài của ' + tenHien(b) + ' vào 📁 ' + tenTM(tm) + '.' : 'Đã bỏ bài ra khỏi thư mục.'); }
    catch (e) { bao('Chưa xếp được: ' + e.message, 6000); }
  }
  async function taoTM() {
    const ten = (prompt('Tên thư mục mới (ví dụ: Bài hay, Trò chơi, Chủ đề 5…):') || '').trim().slice(0, 60); if (!ten) return null;
    const f = { id: uid(), ten };
    try { await luuHop({ thu_muc: [...(HOP.thu_muc || []), f] }); return f; } catch (e) { bao('Chưa tạo được: ' + e.message, 6000); return null; }
  }
  // xoá = chuyển vào Thùng rác chung (giữ 90 ngày): cất nguyên dòng, file vẫn nằm trên kho cho tới khi xoá hẳn
  async function xoaBai(ids, tm) {
    const ds = ids.map(timB).filter(Boolean); if (!ds.length) return;
    dangLam('Đang xoá…');
    try {
      const goc = b => Object.fromEntries(Object.entries(b).filter(([k]) => k[0] !== '_')), mot = b => ({ loai: 'sanpham', ten: tenHien(b) + ' – lớp ' + b.lop, phu: [LB(b).ten, tenGiao(b.bai_id)].filter(Boolean).join(' · '), du: { bai: [goc(b)] } });
      await ThungRac.them(tm ? { loai: 'sanpham', ten: 'Thư mục “' + tm.ten + '”', phu: ds.length + ' bài', du: { tm, bai: ds.map(goc) } } : ds.map(mot));
      for (let i = 0; i < ds.length; i += 100) ok(await sb.from('sp_bai').delete().in('id', ds.slice(i, i + 100).map(b => b.id)));
      BAI = BAI.filter(b => !ids.includes(b.id)); ids.forEach(i => CHON.delete(i));
      bao('Đã chuyển ' + ds.length + ' bài vào 🗑 Thùng rác. ' + ThungRac.cau(), 5000);
    } catch (e) { dangLam(''); ve(); throw e; }
    dangLam(''); ve();
  }
  function xoaThuMuc() {
    const f = (HOP.thu_muc || []).find(t => t.id === TMC); if (!f) return;
    const trong = BAI.filter(b => b.thu_muc === f.id);
    $('hopTrong').innerHTML = `<h2>✖ Xoá thư mục “${esc(f.ten)}”</h2><p>Thư mục có <b>${trong.length}</b> bài.</p>
      <div class="hang"><button class="nut" data-x="giu">Xoá thư mục, giữ bài<br>(bài về mục Chưa xếp)</button>${trong.length ? '<button class="nut do" data-x="het">Xoá cả thư mục và bài</button>' : ''}<button class="nut phu" data-x="">Thôi</button></div>
      <p class="nho">${ThungRac.cau()}</p>`;
    $('hop').classList.remove('hidden');
    $('hopTrong').onclick = async e => {
      const x = e.target.closest('[data-x]'); if (!x) return; $('hop').classList.add('hidden'); if (!x.dataset.x) return;
      try {
        if (x.dataset.x === 'het' && trong.length) await xoaBai(trong.map(b => b.id), f);
        else await ThungRac.them({ loai: 'sp-hop', ten: 'Thư mục “' + f.ten + '”', phu: 'giữ lại bài', du: { thu_muc: f, xep: trong.map(b => b.id) } });
        if (x.dataset.x !== 'het' && trong.length) { ok(await sb.from('sp_bai').update({ thu_muc: null }).eq('thu_muc', f.id).eq('owner', USER.id)); trong.forEach(b => { b.thu_muc = null; }); }
        await luuHop({ thu_muc: HOP.thu_muc.filter(t => t.id !== f.id) }); TMC = ''; ve(); bao('Đã chuyển thư mục “' + f.ten + '” vào 🗑 Thùng rác.');
      } catch (er) { bao('Chưa xoá được: ' + er.message, 6000); }
    };
  }
  function moMenu(id, nut) {
    const b = timB(id), m = $('menu'), r = nut.getBoundingClientRect();
    m.innerHTML = '<b>Xếp vào thư mục</b>' + (HOP.thu_muc || []).map(f => `<button type="button" data-v="${f.id}"${b.thu_muc === f.id ? ' class="chon"' : ''}>📁 ${esc(f.ten)}</button>`).join('')
      + (b.thu_muc ? '<button type="button" data-v="">↩ Bỏ khỏi thư mục</button>' : '') + '<button type="button" data-v="+">＋ Tạo thư mục mới…</button>';
    m.style.left = Math.min(r.left + scrollX, scrollX + innerWidth - 240) + 'px'; m.style.top = (r.bottom + scrollY + 6) + 'px';
    m.classList.remove('hidden');
    m.onclick = async e => { const x = e.target.closest('[data-v]'); if (!x) return; m.classList.add('hidden'); let v = x.dataset.v; if (v === '+') { const f = await taoTM(); if (!f) return; v = f.id; } chuyen(id, v); };
  }
  async function suaLop() {
    const t = prompt('Các lớp được nộp bài (cách nhau bằng dấu phẩy):', HOP.lop.join(', ')); if (t == null) return;
    const lop = [...new Set(t.split(/[,;]+/).map(s => s.trim().toUpperCase()).filter(Boolean))].slice(0, 30);
    if (!lop.length) return bao('Cần ít nhất một lớp.');
    try { await luuHop({ lop }); veHop(); ve(); bao('Đã lưu các lớp: ' + lop.join(', ')); } catch (e) { bao('Chưa lưu được: ' + e.message, 6000); }
  }

  // ---------- sự kiện ----------
  $('nutMo').onclick = async () => {
    const mo = !HOP.mo;
    try { await luuHop({ mo }); veHop(); bao(mo ? '🎁 Đã mở hộp: học sinh nộp bài được rồi.' : '🔒 Đã đóng hộp: học sinh tạm thời không nộp được.'); } catch (e) { bao('Chưa đổi được: ' + e.message, 6000); }
  };
  $('chepLk').onclick = async () => { try { await navigator.clipboard.writeText(linkHS()); } catch (e) { } bao('Đã chép đường link nộp bài.'); };
  $('nutQR').onclick = () => {
    let svg = 'Chưa tải được mã QR – cô dùng đường link nhé.';
    if (window.qrcode) { const m = qrcode(0, 'M'); m.addData(linkHS()); m.make(); svg = m.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); }
    $('hopTrong').innerHTML = `<h2 style="text-align:center">🎁 Quét để nộp bài</h2><div class="qr">${svg}</div><p class="nho" style="text-align:center;word-break:break-all">${esc(linkHS())}</p><div class="hang" style="justify-content:center"><button class="nut phu" data-x="">Đóng</button></div>`;
    $('hop').classList.remove('hidden'); $('hopTrong').onclick = e => { if (e.target.closest('[data-x]')) $('hop').classList.add('hidden'); };
  };
  $('baiGiao').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const gc = dsGiao().find(x => x.id === BGC);
    try {
      if (b.dataset.taobai) return taoGiao();
      if (b.dataset.mobai && gc) { await luuHop({ bai: dsGiao().map(x => x.id === gc.id ? { ...x, mo: x.mo === false } : x) }); ve(); return bao(gc.mo === false ? '🔒 Đã đóng nhận ' + gc.ten + '.' : '🔓 Đã mở nhận ' + gc.ten + '.'); }
      if (b.dataset.lopbai && gc) {
        const t = prompt('Giao bài “' + gc.ten + '” cho các lớp (cách nhau bằng dấu phẩy, để trống = tất cả lớp):', (gc.lop || []).join(', ')); if (t == null) return;
        const lop = [...new Set(t.split(/[,;]+/).map(x => x.trim().toUpperCase()).filter(Boolean))];
        await luuHop({ bai: dsGiao().map(x => x.id === gc.id ? { ...x, lop } : x) }); ve(); return bao('Đã giao “' + gc.ten + '” cho ' + (lop.length ? 'lớp ' + lop.join(', ') : 'tất cả các lớp') + '.');
      }
      if (b.dataset.doibai && gc) { const t = (prompt('Tên mới cho bài:', gc.ten) || '').trim(); if (t) { await luuHop({ bai: dsGiao().map(x => x.id === gc.id ? { ...x, ten: t.slice(0, 80) } : x) }); ve(); } return; }
      if (b.dataset.xoabai && gc) {
        const n = BAI.filter(x => x.bai_id === gc.id).length;
        if (!confirm('Xoá bài “' + gc.ten + '” khỏi danh sách?' + (n ? '\n' + n + ' bài học sinh đã nộp vẫn giữ lại (về mục Chưa gắn bài).' : ''))) return;
        await ThungRac.them({ loai: 'sp-hop', ten: gc.ten, phu: 'Bài giao', du: { bai: gc } });
        await luuHop({ bai: dsGiao().filter(x => x.id !== gc.id) }); BGC = ''; ve(); return bao('Đã chuyển “' + gc.ten + '” vào 🗑 Thùng rác.');
      }
    } catch (er) { return bao('Chưa lưu được: ' + er.message, 6000); }
    if (b.dataset.giao == null) return;
    BGC = b.dataset.giao; localStorage.setItem('sp_loc_bai', BGC); ve();
  });
  // thu gọn: đường link, lịch chấm, lọc theo hộp nằm trong nút mũi tên ở góc màn hình
  let MO_GON = localStorage.getItem('sp_mo_gon') === '1';
  function veGon() {
    $('thuGon').classList.toggle('hidden', !MO_GON); $('nutThuGon').setAttribute('aria-expanded', MO_GON);
    $('nutThuGon').querySelector('.mt').textContent = MO_GON ? '▲' : '◀';
  }
  $('nutThuGon').onclick = () => {
    MO_GON = !MO_GON; localStorage.setItem('sp_mo_gon', MO_GON ? '1' : '0');
    if (!MO_GON && LOAIC) { LOAIC = ''; localStorage.setItem('sp_loc_loai', ''); ve(); }
    veGon(); if (MO_GON) scrollTo({ top: 0, behavior: 'smooth' });
  };
  // ---------- nhờ Claude chấm: link CHỈ ĐỌC cho Claude, kết quả Claude gửi lại là file .json, cô xem rồi bấm nhập ----------
  async function linkTroLy() {
    dangLam('Đang tạo link…'); let x;
    try {
      x = ok(await sb.from('sp_xem').select('*').eq('owner', USER.id).eq('tro_ly', true).maybeSingle());
      if (!x) x = ok(await sb.from('sp_xem').insert({ owner: USER.id, lop: '', ten: '__troly__', tro_ly: true }).select('*').single());
    } catch (e) { dangLam(''); return bao(/tro_ly|sp_xem|schema cache|does not exist/i.test(e.message) ? 'Máy chủ chưa có phần này: cô chạy lại tệp supabase.sql mới nhất nhé.' : 'Chưa tạo được: ' + e.message, 7000); }
    dangLam('');
    const lk = new URL('xem.html?cham=' + x.token, location.href).href;
    $('hopTrong').innerHTML = `<h2>🤖 Link cho Claude chấm giúp</h2>
      <p>Cô chép link này gửi cho Claude. Claude chỉ <b>đọc</b> được bài các em đã nộp, không sửa, không xoá được gì.</p>
      <code class="lk-ph">${esc(lk)}</code>
      <div class="hang"><button class="nut" data-x="chep">📋 Chép link</button><button class="nut phu" data-x="tat">🚫 Tắt link</button><button class="nut phu" data-x="">Đóng</button></div>`;
    $('hop').classList.remove('hidden');
    $('hopTrong').onclick = async e => {
      const b = e.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'chep') { try { await navigator.clipboard.writeText(lk); } catch (er) { } return bao('Đã chép link cho Claude.'); }
      $('hop').classList.add('hidden');
      if (b.dataset.x === 'tat') { try { ok(await sb.from('sp_xem').delete().eq('token', x.token)); bao('Đã tắt link. Claude không đọc được bài nữa.'); } catch (er) { bao('Chưa tắt được: ' + er.message, 6000); } }
    };
  }
  async function nhapCham(f) {
    let ds;
    try { const j = JSON.parse(await f.text()); ds = (Array.isArray(j) ? j : j.cham || []).filter(c => c && c.id && (SP.MUC[c.muc] || c.nhan_xet)); }
    catch (e) { return bao('File kết quả chưa đúng. Cô gửi lại file .json Claude gửi nhé.', 6000); }
    const co = ds.map(c => ({ c, b: timB(c.id) })).filter(x => x.b);
    if (!co.length) return bao('File không có bài nào khớp với hộp của cô.', 6000);
    const daCham = co.filter(x => x.b.muc).length, dem = k => co.filter(x => x.c.muc === k).length;
    $('hopTrong').innerHTML = `<h2>📥 Nhập kết quả chấm</h2>
      <p><b>${co.length}</b> lượt nộp: ${Object.entries(SP.MUC).map(([k, m]) => `${m.ic} ${m.ten}: <b>${dem(k)}</b>`).join(' · ')}</p>
      ${daCham ? `<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ghiDe"> Ghi đè ${daCham} bài cô đã chấm</label>` : ''}
      <div class="hang"><button class="nut" data-x="nhap">Nhập</button><button class="nut phu" data-x="">Thôi</button></div>`;
    $('hop').classList.remove('hidden');
    $('hopTrong').onclick = async e => {
      const b = e.target.closest('[data-x]'); if (!b) return; $('hop').classList.add('hidden'); if (!b.dataset.x) return;
      const ghiDe = $('ghiDe') && $('ghiDe').checked; let n = 0;
      dangLam('Đang nhập kết quả…');
      try {
        for (const { c, b: bai } of co) {
          if (bai.muc && !ghiDe) continue;
          const gt = {}; if (SP.MUC[c.muc]) { gt.muc = c.muc; gt.cham_luc = new Date().toISOString(); gt.cham_boi = 'claude'; } if (c.nhan_xet) gt.nhan_xet = String(c.nhan_xet).slice(0, 300);
          const ids = cungNhom(bai).map(x => x.id);
          ok(await sb.from('sp_bai').update(gt).in('id', ids)); cungNhom(bai).forEach(x => Object.assign(x, gt)); n++;
        }
        bao('Đã nhập kết quả chấm cho ' + n + ' lượt nộp.', 6000);
      } catch (er) { bao('Chưa nhập hết được: ' + er.message, 7000); }
      dangLam(''); ve();
    };
  }
  $('troLy').onclick = e => { const b = e.target.closest('[data-tl]'); if (!b) return; if (b.dataset.tl === 'link') linkTroLy(); else $('fileCham').click(); };
  $('fileCham').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) nhapCham(f); };
  $('taiNhieu').onclick = e => {
    const b = e.target.closest('[data-tai]'); if (!b) return; const k = b.dataset.tai;
    if (k === 'sangthe') { CD = 'the'; localStorage.setItem('sp_cd', CD); ve(); return bao('Cô tích vào ô ở góc từng bài, rồi bấm 🗑 Xoá.', 5000); }
    const hien = () => [...$('ds').querySelectorAll('.the')].map(t => timB(t.dataset.id)).filter(Boolean);
    if (k === 'het') { hien().forEach(x => CHON.add(x.id)); return ve(); }
    if (k === 'xoa') { const ids = BAI.filter(x => CHON.has(x.id)).map(x => x.id); if (ids.length && confirm('Chuyển ' + ids.length + ' bài đã chọn vào Thùng rác?\n' + ThungRac.cau())) xoaBai(ids).catch(er => bao('Chưa xoá được: ' + er.message, 6000)); return; }
    if (k === 'bo') { CHON.clear(); return ve(); }
    if (k === 'chon') return taiZip(BAI.filter(x => CHON.has(x.id)), 'San pham da chon');
    taiZip(hien(), 'San pham ' + (LOPC ? 'lop ' + LOPC : 'tat ca') + (BGC && tenGiao(BGC) ? ' - ' + tenGiao(BGC) : ''));
  };
  $('lichCham').onclick = e => {
    const b = e.target.closest('[data-lich]'); if (!b) return; const k = b.dataset.lich;
    if (k === 'cham') { CD = 'cham'; localStorage.setItem('sp_cd', CD); ve(); return scrollTo({ top: $('ds').offsetTop - 140, behavior: 'smooth' }); }
    if (k === 'gio') { const t = (prompt('Giờ chấm bài tối thứ Tư (ví dụ 20:00):', GIO().map(v => String(v).padStart(2, '0')).join(':')) || '').trim(); if (/^([01]?\d|2[0-3]):[0-5]\d$/.test(t)) { localStorage.setItem('sp_gio_cham', t); veLich(); bao('Đã đổi giờ chấm: ' + t + ' tối thứ Tư.'); } return; }
    suKienLich(k);
  };
  document.querySelector('.che-do').onclick = e => { const b = e.target.closest('[data-cd]'); if (!b) return; CD = b.dataset.cd; localStorage.setItem('sp_cd', CD); ve(); };
  $('bangLop').onclick = e => {
    const pl = e.target.closest('[data-phlop]'); if (pl) return moPHLop(pl.dataset.phlop);
    const tl = e.target.closest('[data-tailop]'); if (tl) { tinhLan(); return taiZip(locBai().filter(b => b.lop === tl.dataset.tailop), 'San pham lop ' + tl.dataset.tailop + (BGC && tenGiao(BGC) ? ' - ' + tenGiao(BGC) : '')); }
    const xn = e.target.closest('[data-xoangoai]');
    if (xn) {
      const o = xn.closest('.o-hs'), ds = locBai().filter(b => b.lop === o.dataset.l && chuan(tenHien(b)) === chuan(o.dataset.hs));
      if (ds.length && confirm('Xoá ' + ds.length + ' bài của “' + o.dataset.hs + '” (' + o.dataset.l + ', ngoài danh sách)?\nBài vào Thùng rác. ' + ThungRac.cau())) xoaBai(ds.map(b => b.id)).catch(er => bao('Chưa xoá được: ' + er.message, 6000));
      return;
    }
    const td = e.target.closest('[data-themds]'); if (td) { const o = td.closest('.o-hs'); return moThemHS(o.dataset.l, o.dataset.hs, ''); }
    const b = e.target.closest('.o-hs.co'); if (!b) return;
    CD = 'the'; LOPC = b.dataset.l; TMC = ''; $('tim').value = b.dataset.hs; ve(); scrollTo({ top: $('ds').offsetTop - 120, behavior: 'smooth' });
  };
  $('locHop').onclick = e => { const b = e.target.closest('[data-loai]'); if (!b) return; LOAIC = b.dataset.loai; localStorage.setItem('sp_loc_loai', LOAIC); ve(); };
  $('locLop').onclick = e => { const b = e.target.closest('[data-lop]'); if (!b) return; LOPC = b.dataset.lop; localStorage.setItem('sp_loc_lop', LOPC); ve(); };
  $('thuMuc').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.moi) { const f = await taoTM(); if (f) { TMC = f.id; localStorage.setItem('sp_loc_tm', TMC); ve(); bao('Đã tạo 📁 ' + f.ten + '. Kéo bài thả vào tên thư mục để xếp.'); } return; }
    if (b.dataset.doiten) { const f = HOP.thu_muc.find(x => x.id === TMC); const t = f && (prompt('Tên mới cho thư mục:', f.ten) || '').trim(); if (t) { try { await luuHop({ thu_muc: HOP.thu_muc.map(x => x.id === f.id ? { ...x, ten: t.slice(0, 60) } : x) }); ve(); } catch (er) { bao('Chưa đổi được: ' + er.message, 6000); } } return; }
    if (b.dataset.xoatm) return xoaThuMuc();
    if (b.dataset.tm == null) return;
    TMC = b.dataset.tm; localStorage.setItem('sp_loc_tm', TMC); ve();
  });
  $('ds').addEventListener('click', e => {
    const t = e.target.closest('.the'); if (!t) return; const b = timB(t.dataset.id);
    const c = e.target.closest('[data-chon]'); if (c) return datTen(b, c.dataset.chon);
    const ct = e.target.closest('[data-chonthe]'); if (ct) { if (ct.checked) CHON.add(b.id); else CHON.delete(b.id); return ve(); }
    const mu = e.target.closest('[data-muc]'); if (mu) return cham(b, { muc: b.muc === mu.dataset.muc && b.cham_boi !== 'claude' ? null : mu.dataset.muc });
    if (e.target.closest('[data-nx]')) return vietNX(b);
    const n = e.target.closest('[data-tac]'); if (!n) return;
    ({
      chay: () => moXem(b), tm: () => moMenu(b.id, n), ten: () => suaTenHop(b), ph: () => moPH(b.lop, tenHien(b)),
      xoa: () => { if (confirm('Chuyển bài của ' + tenHien(b) + ' (' + b.lop + ') vào Thùng rác?\n' + ThungRac.cau())) xoaBai([b.id]).catch(e => bao('Chưa xoá được: ' + e.message, 6000)); }
    })[n.dataset.tac]();
  });
  document.addEventListener('click', e => { if (!e.target.closest('#menu') && !e.target.closest('[data-tac=tm]')) $('menu').classList.add('hidden'); });
  $('hop').addEventListener('click', e => { if (e.target === $('hop')) $('hop').classList.add('hidden'); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { $('hop').classList.add('hidden'); $('menu').classList.add('hidden'); } });
  $('tim').oninput = () => { if ($('tim').value && CD === 'lop') CD = 'the'; ve(); }; $('sapXep').onchange = () => { localStorage.setItem('sp_sx', $('sapXep').value); ve(); };
  $('sapXep').value = localStorage.getItem('sp_sx') || 'moi';
  $('taiLai').onclick = async () => { dangLam('Đang tải bài mới…'); try { await taiBai(); ve(); } catch (e) { bao('Chưa tải được: ' + e.message, 6000); } dangLam(''); };

  // kéo thẻ bài → tên thư mục
  $('ds').addEventListener('dragstart', e => { const t = e.target.closest('.the'); if (!t) return; keo = t.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', keo); t.classList.add('dang'); document.body.classList.add('dang-keo'); });
  $('ds').addEventListener('dragend', e => { const t = e.target.closest('.the'); if (t) t.classList.remove('dang'); document.body.classList.remove('dang-keo'); $('thuMuc').querySelectorAll('.tha').forEach(x => x.classList.remove('tha')); setTimeout(() => { keo = null; }, 50); });
  $('thuMuc').addEventListener('dragover', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); $('thuMuc').querySelectorAll('.tha').forEach(x => x !== b && x.classList.remove('tha')); b.classList.add('tha'); });
  $('thuMuc').addEventListener('dragleave', e => { const b = e.target.closest('[data-tm]'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('tha'); });
  $('thuMuc').addEventListener('drop', e => { const b = e.target.closest('[data-tm]'); if (!b || !keo) return; e.preventDefault(); b.classList.remove('tha'); const v = b.dataset.tm; chuyen(keo, v === 'chua' ? '' : v); });

  // ---------- đăng nhập ----------
  async function moHop() {
    dangLam('Đang mở hộp…');
    try { sb = await KHO.client(); await taiHop(); await taiBai(); $('khuCo').classList.remove('hidden'); $('nutThuGon').classList.remove('hidden');
      setTimeout(() => { const sb0 = sessionStorage.getItem('sp_bao'); if (sb0) { sessionStorage.removeItem('sp_bao'); bao(sb0, 6000); }
        const th = new URLSearchParams(location.search).get('themhs'); if (th) { const [m, l, ...t] = th.split('|'); moThemHS(l, t.join('|'), m); } }, 300); if (!MO_GON && LOAIC) LOAIC = ''; veGon(); veHop(); ve(); }
    catch (e) {
      $('khuCo').classList.add('hidden');
      $('oDN').classList.remove('hidden');
      $('dnKq').innerHTML = `<div class="loi">${chuaCaiDat(e) ? 'Máy chủ chưa có chỗ cất sản phẩm học sinh: cần chạy tệp sanpham/supabase.sql trong Supabase một lần.' : 'Chưa mở được: ' + esc(e.message)}</div>`;
    }
    dangLam('');
  }
  function veTK() {
    $('oDN').classList.toggle('hidden', !!USER);
    $('taiKhoan').innerHTML = USER ? `👩‍🏫 ${esc(anEmail(USER.email))} <button type="button" id="dangXuat">Đăng xuất</button>` : '';
    if (USER) $('dangXuat').onclick = async () => { await KHO.dangXuat(); USER = null; BAI = []; HOP = null; $('khuCo').classList.add('hidden'); $('nutThuGon').classList.add('hidden'); veTK(); };
  }
  $('fDN').onsubmit = async e => {
    e.preventDefault(); const b = $('fDN').querySelector('button'); b.disabled = true; $('dnKq').innerHTML = '';
    try { USER = await KHO.dangNhap($('dnEmail').value, $('dnMk').value); $('dnMk').value = ''; veTK(); await moHop(); }
    catch (er) { $('dnKq').innerHTML = `<div class="loi">${esc(er.message)}</div>`; }
    b.disabled = false;
  };
  (async function batDau() {
    try { USER = await Promise.race([KHO.user(), new Promise((_, no) => setTimeout(() => no(new Error('chậm')), 8000))]); } catch (e) { USER = null; }
    veTK(); if (USER) await moHop();
  })();
})();
