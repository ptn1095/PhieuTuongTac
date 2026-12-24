/* THÙNG RÁC CHUNG của CoThuyTools (dùng cho mọi trang).
   Gắn: <script src="../assets/js/thungrac.js"></script>
   - Đã đăng nhập ClassLive: mỗi thứ đã xoá là MỘT dòng trong bảng ts_decks (nguon = 'thungrac', deck.rac = { loai, ten, ids, du }).
     Không cần chạy thêm SQL. Chưa đăng nhập: cất tạm trên máy (localStorage), lần sau đăng nhập tự đưa lên mạng.
   - rieng: true → chỉ nằm trên máy này, không bao giờ gửi lên mạng (danh sách lớp, giấy nhớ, việc cần làm).
   - Giữ 90 ngày rồi tự xoá hẳn (dọn khi cô mở trang). Trang xem / lấy lại: thungrac/.
   - Bài SlideBox vẫn nằm trong cấu hình 'slidebox' (rac), trang Thùng rác đọc chung.
   Nguyên tắc: cất vào thùng rác XONG mới gỡ khỏi chỗ cũ; cất không được thì báo lỗi và không xoá gì.
   ThungRac.chon(…): nút "☑ Chọn" + thanh xoá ở góc màn hình, ăn theo giao diện từng trang. */
(function () {
  'use strict';
  if (window.ThungRac) return;
  const GOC = new URL('../../', (document.currentScript && document.currentScript.src) || location.href);
  const HAN = 90, NGAY = 864e5, NGUON = 'thungrac', LK = 'ctt_thungrac', LK_DON = 'ctt_thungrac_don';
  const URL_GS = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const maMoi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const docLS = (k, md) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? md; } catch (e) { return md; } };
  const ok = r => { if (r.error) throw new Error(r.error.message || String(r.error)); return r.data; };

  // nơi xoá → tên, biểu tượng (dùng ở trang Thùng rác)
  const LOAI = {
    'cl-phien': { ic: '📊', ten: 'Phiên ClassLive', nhom: 'classlive' }, 'cl-bai': { ic: '🎬', ten: 'Bài giảng ClassLive', nhom: 'classlive' },
    'cl-slide': { ic: '🖼️', ten: 'Slide trong bài ClassLive', nhom: 'classlive' },
    'slidebox': { ic: '📦', ten: 'SlideBox', nhom: 'slide' }, 'slide': { ic: '🪄', ten: 'Tạo slide', nhom: 'slide' },
    'daoscratch': { ic: '🐱', ten: 'Đảo Scratch', nhom: 'tep' }, 'nacthang': { ic: '🐍', ten: 'Nấc thang Python', nhom: 'tep' }, 'tailieu': { ic: '📚', ten: 'Tài liệu đọc', nhom: 'tep' },
    'sanpham': { ic: '🎁', ten: 'Sản phẩm học sinh', nhom: 'sanpham' }, 'sp-hop': { ic: '📝', ten: 'Bài giao / thư mục (Sản phẩm)', nhom: 'sanpham' },
    'phieu': { ic: '📄', ten: 'Phiếu tương tác', nhom: 'cauhoi' }, 'cauhoi': { ic: '🏦', ten: 'Ngân hàng câu hỏi', nhom: 'cauhoi' }, 'trochoi': { ic: '🎮', ten: 'Góc trò chơi', nhom: 'cauhoi' }, 'danhmuc': { ic: '🏷️', ten: 'Môn, khối, bài cô thêm', nhom: 'cauhoi' },
    'kehoach': { ic: '🗓️', ten: 'Kế hoạch dạy học', nhom: 'khac' }, 'thumuc': { ic: '📁', ten: 'Thư mục', nhom: 'khac' },
    'lop': { ic: '🌷', ten: 'Khu vườn lớp học', nhom: 'khac' }, 'sodo': { ic: '🪑', ten: 'Sơ đồ chỗ ngồi', nhom: 'khac' },
    'viec': { ic: '✅', ten: 'Việc cần làm', nhom: 'khac' }, 'giay': { ic: '📌', ten: 'Giấy nhớ', nhom: 'khac' }
  };
  const NHOM = [['classlive', '🎬 ClassLive'], ['slide', '📦 Slide'], ['tep', '📚 Tệp & tài liệu'], ['sanpham', '🎁 Sản phẩm HS'], ['cauhoi', '📝 Phiếu, câu hỏi, trò chơi'], ['khac', '🧰 Khác']];

  /* ---------- kết nối ---------- */
  let layKhach = null, dangNap = null;
  const napJS = duong => new Promise((res, rej) => { const s = document.createElement('script'); s.src = new URL(duong, GOC); s.onload = res; s.onerror = () => rej(new Error('Mạng chập chờn, chưa mở được thùng rác.')); document.head.append(s); });
  async function kho() {   // window.TS_KHO; trang nào chưa có thì tự nạp
    if (!window.TS_KHO) await (dangNap = dangNap || (async () => { if (!window.CLASSLIVE) await napJS('classlive/cauhinh.js'); if (!window.TS_KHO) await napJS('taoslide/js/kho.js'); })().catch(e => { dangNap = null; throw e; }));
    return window.TS_KHO;
  }
  const khach = async () => layKhach ? layKhach() : (await kho()).client();
  async function dangNhap() {   // { sb, uid } hoặc null khi chưa đăng nhập
    const sb = await khach(), { data } = await sb.auth.getSession();
    return data && data.session ? { sb, uid: data.session.user.id } : null;
  }
  // máy này từng đăng nhập ClassLive chưa (khỏi phải tải thư viện khi chưa cần)
  const coPhien = () => { try { return Object.keys(localStorage).some(k => /^sb-.+-auth-token$/.test(k)); } catch (e) { return false; } };

  /* ---------- cất tạm trên máy ---------- */
  const docMay = () => { const a = docLS(LK, []); return Array.isArray(a) ? a : []; };
  function ghiMay(a) {
    try { a.length ? localStorage.setItem(LK, JSON.stringify(a)) : localStorage.removeItem(LK); }
    catch (e) { throw new Error('Máy này hết chỗ cất tạm. Cô đăng nhập ClassLive rồi xoá lại nhé.'); }
  }
  const dong = m => ({ title: ('🗑 ' + (m.ten || 'Không tên')).slice(0, 200), so_slide: 0, nguon: NGUON, deck: { slides: [], rac: { loai: m.loai, ten: m.ten || 'Không tên', phu: m.phu || '', ids: m.ids || [], du: m.du || {} } } });
  // đưa những thứ cất tạm lên mạng khi cô đã đăng nhập
  async function dongBo(p) {
    const lam = async () => {
      for (const m of docMay().filter(x => !x.rieng)) {
        ok(await p.sb.from('ts_decks').insert(dong(m)));
        ghiMay(docMay().filter(x => x.id !== m.id));
      }
    };
    if (!docMay().some(x => !x.rieng)) return;
    try { navigator.locks ? await navigator.locks.request('ctt_thungrac', lam) : await lam(); } catch (e) { console.warn('Thùng rác: chưa đưa lên mạng được', e); }
  }

  /* ---------- cho vào thùng rác ---------- */
  // ds: một hoặc nhiều { loai, ten, phu?, ids?, du?, rieng? }
  async function them(ds) {
    ds = [].concat(ds).filter(Boolean); if (!ds.length) return;
    const may = ds.filter(m => m.rieng), mang = ds.filter(m => !m.rieng);
    if (mang.length) {
      let p = null;
      if (layKhach || window.TS_KHO || coPhien()) p = await dangNhap();   // lỗi mạng → ném lỗi, không xoá gì
      if (p) ok(await p.sb.from('ts_decks').insert(mang.map(dong)));
      else may.push(...mang);
    }
    if (may.length) ghiMay(may.map(m => ({ ...m, id: 'may-' + maMoi(), luc: Date.now() })).concat(docMay()));
  }

  /* ---------- đọc ---------- */
  async function docMang(p, cot, loai) {
    const tat = [];
    for (let tu = 0; tu < 20000; tu += 500) {
      let q = p.sb.from('ts_decks').select(cot).eq('owner', p.uid).eq('nguon', NGUON);
      if (loai) q = q.eq('deck->rac->>loai', loai);
      const t = ok(await q.order('created_at', { ascending: false }).order('id').range(tu, tu + 499));
      tat.push(...t); if (t.length < 500) break;
    }
    return tat;
  }
  // mã các dòng đang nằm trong thùng rác (phiên / bài ClassLive vẫn còn trong bảng, chỉ ẩn khỏi danh sách)
  async function idAn(loai) {
    const s = new Set(docMay().filter(m => m.loai === loai).flatMap(m => m.ids || []));
    const p = await dangNhap(); if (!p) return s;
    (await docMang(p, 'ids:deck->rac->ids', loai)).forEach(r => (r.ids || []).forEach(i => s.add(i)));
    return s;
  }
  // danh sách cho trang Thùng rác: mới xoá trước
  async function ds() {
    const p = await dangNhap(); let mang = [];
    if (p) {
      await dongBo(p);
      mang = (await docMang(p, 'id,created_at,loai:deck->rac->>loai,ten:deck->rac->>ten,phu:deck->rac->>phu')).map(r => ({ id: r.id, loai: r.loai, ten: r.ten, phu: r.phu || '', luc: Date.parse(r.created_at), o: 'mang' }));
    }
    const sb = Object.entries((await cauHinh('slidebox', p)).rac || {}).map(([id, r]) => ({ id: 'sb:' + id, sbId: id, loai: 'slidebox', ten: r.ten, phu: id.startsWith('cuaco-') ? 'Bài cô tự tạo' : 'Bài có sẵn', luc: r.luc, kieu: r.loai, o: 'sb' }));
    const may = docMay().map(m => ({ id: m.id, loai: m.loai, ten: m.ten, phu: m.phu || '', luc: m.luc, rieng: !!m.rieng, o: 'may' }));
    return { dn: !!p, ds: [...mang, ...sb, ...may].sort((a, b) => b.luc - a.luc) };
  }
  const conNgay = (m, nay) => Math.max(0, HAN - Math.floor(((nay || Date.now()) - m.luc) / NGAY));
  async function noiDung(m) {   // đọc đủ nội dung một mục
    if (m.o === 'may') return docMay().find(x => x.id === m.id) || null;
    const p = await canDN(), r = ok(await p.sb.from('ts_decks').select('deck').eq('id', m.id).eq('nguon', NGUON).maybeSingle());
    return r && r.deck.rac;
  }
  async function boDong(m) {
    if (m.o === 'may') return ghiMay(docMay().filter(x => x.id !== m.id));
    const p = await canDN(); ok(await p.sb.from('ts_decks').delete().eq('id', m.id).eq('nguon', NGUON));
  }
  async function canDN() { const p = await dangNhap(); if (!p) throw new Error('Cô đăng nhập tài khoản ClassLive trước nhé.'); return p; }

  /* ---------- cấu hình (thư mục, danh sách tệp): lấy bản mới nhất giữa máy và mạng ---------- */
  const LK_CH = { slidebox: 'slidebox_cauhinh', classlive: 'classlive:cauhinh:classlive', daoscratch: 'daoscratch_ch', nacthang: 'nacthang_ch', tailieu: 'tailieu_ch' };
  async function cauHinh(khoa, p) {
    const may = docLS(LK_CH[khoa], null), mang = p ? await (await kho()).layCauHinh(khoa) : null;
    return (mang && (!may || (mang.sua || 0) >= (may.sua || 0)) ? mang : may) || {};
  }
  async function luuCauHinh(khoa, ch, p) {
    ch.sua = Date.now();
    if (p) await (await kho()).luuCauHinh(khoa, ch);
    localStorage.setItem(LK_CH[khoa], JSON.stringify(ch));
  }

  /* ---------- Google Sheet (phiếu, trò chơi, câu hỏi, kế hoạch) ---------- */
  const gv = () => docLS('coThuyTin_gv', null), urlGS = () => (gv() && gv().url) || URL_GS;
  async function docGS(id) { const d = await fetch(urlGS() + '?action=nddoc&id=' + encodeURIComponent(id), { cache: 'no-store' }).then(r => r.json()); if (!d.ok) throw new Error(d.loi || 'Chưa đọc được Google Sheet.'); return d.bo && d.bo[0] ? d.bo[0].nd : null; }
  async function ghiGS(id, tro, ten, nd) {
    const g = gv(); if (!g || !g.mk) throw new Error('Cô mở trang Phiếu tương tác – Giáo viên, đăng nhập một lần rồi bấm Lấy lại nhé.');
    const d = await fetch(urlGS(), { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: g.mk, id, tro, ten, nd: JSON.stringify(nd) }) }).then(r => r.json());
    if (!d.ok) throw new Error(d.loi || 'Chưa lưu được lên Google Sheet.');
  }
  // tài liệu gộp một dòng (câu hỏi, kế hoạch): lấy bản mới nhất, thêm vào, ghi cả hai nơi
  async function themVaoGS(id, khoaMay, tro, ten, sua) {
    const may = docLS(khoaMay, null), mang = await docGS(id);
    const co = mang && (!may || (mang.t || 0) >= (may.t || 0)) ? mang : may || {};
    sua(co); co.t = Date.now();
    if (gv() && gv().mk) await ghiGS(id, tro, ten, co);
    localStorage.setItem(khoaMay, JSON.stringify(co));
  }
  const themMoi = (a, moi, khoa = 'id') => { a = a || []; const co = new Set(a.map(x => x[khoa])); return moi.filter(x => !co.has(x[khoa])).concat(a); };
  const tepCuaCo = khoa => async (d) => {
    const p = await canDN(), ch = await cauHinh(khoa, p);
    if (d.tm) ch.thuMuc = (ch.thuMuc || []).filter(f => f.id !== d.tm.id).concat(d.tm);
    ch.tep = themMoi(ch.tep, d.tep || []); ch.claude = ch.claude || {};
    (d.claude || []).forEach(f => { ch.claude[f] = { ...(ch.claude[f] || {}), an: 0 }; });
    if (d.tm && d.xep) {   // thư mục xoá riêng: xếp lại các tệp chưa vào thư mục khác
      ch.tep.forEach(t => { if (d.xep.includes(t.id) && !t.tm) t.tm = d.tm.id; });
      d.xep.filter(i => i.startsWith('cl:')).forEach(i => { const c = ch.claude[i.slice(3)] = ch.claude[i.slice(3)] || {}; if (!c.tm) c.tm = d.tm.id; });
    }
    if (khoa === 'daoscratch') ch.hsLai = 1;   // Đảo Scratch cập nhật lại mục Cho học sinh xem khi mở
    await luuCauHinh(khoa, ch, p);
  };
  const xoaTepCuaCo = async d => { const u = (d.tep || []).map(t => t.url).filter(Boolean); if (u.length) await (await kho()).xoaTep(u); };

  /* ---------- lấy lại / xoá hẳn theo từng loại ---------- */
  const themMay = (khoa, x) => { const a = docLS(khoa, []); localStorage.setItem(khoa, JSON.stringify(themMoi(a, [x]))); };
  const LAY = {
    'cl-phien': async () => { }, 'cl-bai': async () => { },   // chỉ cần bỏ dòng thùng rác là hiện lại
    async 'cl-slide'(d) {
      const p = await canDN(), l = ok(await p.sb.from('lectures').select('id,items').eq('id', d.bai).maybeSingle());
      if (!l) throw new Error('Bài giảng chứa slide này không còn nữa.');
      const its = l.items || []; if (its.some(x => x.id === d.slide.id)) return;
      its.splice(Math.min(d.vt, its.length), 0, d.slide); ok(await p.sb.from('lectures').update({ items: its }).eq('id', l.id));
    },
    async slide(d) { const p = await canDN(); ok(await p.sb.from('ts_decks').upsert({ ...d.dong, owner: p.uid })); },
    daoscratch: tepCuaCo('daoscratch'), nacthang: tepCuaCo('nacthang'), tailieu: tepCuaCo('tailieu'),
    async sanpham(d) {
      const p = await canDN();
      if (d.tm) await LAY['sp-hop']({ thu_muc: d.tm });
      ok(await p.sb.from('sp_bai').upsert(d.bai.map(b => ({ ...b, owner: p.uid }))));
    },
    async 'sp-hop'(d) {
      const p = await canDN(), h = ok(await p.sb.from('sp_hop').select('thu_muc,bai').eq('owner', p.uid).single()), gt = {};
      if (d.thu_muc) gt.thu_muc = (h.thu_muc || []).filter(x => x.id !== d.thu_muc.id).concat(d.thu_muc);
      if (d.bai) gt.bai = (h.bai || []).filter(x => x.id !== d.bai.id).concat(d.bai);
      ok(await p.sb.from('sp_hop').update(gt).eq('owner', p.uid));
      if (d.thu_muc && d.xep && d.xep.length) ok(await p.sb.from('sp_bai').update({ thu_muc: d.thu_muc.id }).in('id', d.xep).is('thu_muc', null));
    },
    async phieu(d) {
      if (!window.PhieuCuaCo) await napJS('assets/js/phieucuaco.js');
      if (!gv() || !gv().mk) throw new Error('Cô mở trang Phiếu tương tác – Giáo viên, đăng nhập một lần rồi bấm Lấy lại nhé.');
      await window.PhieuCuaCo.luu(d.slug, d.P);
    },
    async trochoi(d) { if (d.may) return themMay('gtc_bo_rieng', { id: d.id, tro: d.tro, ten: d.ten, nd: d.nd }); await ghiGS(d.id, d.tro, d.ten, d.nd); },
    cauhoi: d => themVaoGS('nganhang-cua-co', 'nh_cua_co', 'nganhang', 'Ngân hàng câu hỏi của cô', co => { co.cau = themMoi(co.cau, d.cau); co.sao = [...new Set((co.sao || []).concat(d.sao || []))]; }),
    kehoach: d => themVaoGS('kehoach-cua-co', 'kh_cua_co', 'kehoach', 'Kế hoạch dạy học của cô', co => { co.kh = themMoi(co.kh, [d.kh]); }),
    async thumuc(d) {   // thư mục SlideBox / ClassLive: { khoa, tm: { id, ten, bai } }
      const p = await dangNhap(), ch = await cauHinh(d.khoa, p), daXep = new Set((ch.thuMuc || []).flatMap(f => f.bai || []));
      ch.thuMuc = (ch.thuMuc || []).filter(f => f.id !== d.tm.id).concat({ ...d.tm, bai: (d.tm.bai || []).filter(i => !daXep.has(i)) });
      await luuCauHinh(d.khoa, ch, p);
    },
    async lop(d) {
      if (!window.DSLop) await napJS('assets/js/dslop.js');
      const a = window.DSLop.nhom(); if (a.some(n => n.ten === d.lop.ten)) throw new Error('Đã có lớp tên “' + d.lop.ten + '”. Cô đổi tên lớp đó rồi lấy lại nhé.');
      window.DSLop.luuNhom(a.concat(d.lop));
    },
    async danhmuc(d) { if (!window.DanhMuc) await napJS('assets/js/danhmuc.js'); await window.DanhMuc.layLai(d); },
    async sodo(d) { const s = docLS(d.khoaMay, {}); s[d.khoa] = d.sodo; localStorage.setItem(d.khoaMay, JSON.stringify(s)); },
    viec: async d => themMay('ctt_viec', d.muc), giay: async d => themMay('ctt_giay', d.muc)
  };
  async function donAnh(p, urls) {   // xoá ảnh ClassLive không còn bài nào dùng
    const dau = '/object/public/slides/' + p.uid + '/anh/', cua = [...new Set((urls || []).filter(x => typeof x === 'string' && x.includes(dau)))];
    if (!cua.length) return;
    const con = new Set(ok(await p.sb.from('lectures').select('items')).flatMap(l => (l.items || []).map(i => i && i.img).filter(Boolean)));
    (await docMang(p, 'img:deck->rac->du->slide->>img', 'cl-slide')).forEach(r => r.img && con.add(r.img));
    const bo = cua.filter(x => !con.has(x)).map(x => decodeURIComponent(x.split('/object/public/slides/')[1]));
    if (bo.length) ok(await p.sb.storage.from('slides').remove(bo));
  }
  // chạy TRƯỚC khi bỏ dòng thùng rác; loại không có ở đây thì chỉ cần bỏ dòng
  const HET = {
    async 'cl-phien'(d, r) { const p = await canDN(); ok(await p.sb.from('sessions').delete().in('id', r.ids)); },
    async 'cl-bai'(d, r) {
      const p = await canDN(), ls = ok(await p.sb.from('lectures').select('items').in('id', r.ids));
      ok(await p.sb.from('lectures').delete().in('id', r.ids));
      await donAnh(p, ls.flatMap(l => (l.items || []).map(i => i && i.img))).catch(e => console.warn('Chưa xoá được ảnh', e));
    },
    daoscratch: xoaTepCuaCo, nacthang: xoaTepCuaCo, tailieu: xoaTepCuaCo,
    async sanpham(d) { const p = await canDN(), ps = d.bai.map(b => b.path).filter(Boolean); if (ps.length) ok(await p.sb.storage.from('sanpham').remove(ps)); }
  };
  async function layLai(m) {
    if (m.o === 'sb') { const p = await dangNhap(), ch = await cauHinh('slidebox', p); delete ch.rac[m.sbId]; return luuCauHinh('slidebox', ch, p); }
    const r = await noiDung(m); if (!r) throw new Error('Mục này không còn trong thùng rác.');
    if (!LAY[r.loai]) throw new Error('Chưa lấy lại được loại này.');
    await LAY[r.loai](r.du || {}, r); await boDong(m);
  }
  async function xoaHan(m) {
    if (m.o === 'sb') { const p = await dangNhap(), ch = await cauHinh('slidebox', p); await sbXoaHan(ch, m.sbId); return luuCauHinh('slidebox', ch, p); }
    const r = await noiDung(m); if (!r) return;
    if (HET[r.loai]) await HET[r.loai](r.du || {}, r);
    await boDong(m);
    if (r.loai === 'cl-slide' && r.du.slide && r.du.slide.img) await donAnh(await canDN(), [r.du.slide.img]).catch(e => console.warn('Chưa xoá được ảnh', e));
  }
  // xoá hẳn một bài SlideBox (sửa thẳng vào cấu hình ch, nơi gọi tự lưu)
  async function sbXoaHan(ch, id) {
    const r = (ch.rac || {})[id] || {}; ch.daXoa = ch.daXoa || [];
    if (!id.startsWith('cuaco-')) { if (!ch.daXoa.includes(id)) ch.daXoa.push(id); }   // bài có sẵn: ẩn hẳn
    else {
      const k = id.slice(6), may = docLS('slidebox_cuaco', []);
      if (r.may || may.some(x => x.k === k)) localStorage.setItem('slidebox_cuaco', JSON.stringify(may.filter(x => x.k !== k)));
      else {
        await canDN(); const KHO = await kho(), row = await KHO.lay(k);
        if (row) {
          const d = row.deck || {}, sb = d.slidebox || {};
          if (['pptx', 'gs', 'video'].includes(sb.loai)) {   // bài chỉ có trong SlideBox: xoá cả bài và file gốc, ảnh trên kho tệp
            const tep = []; if (d.gocFile) tep.push(d.gocFile.url);
            (function duyet(o) { if (!o || typeof o !== 'object') return; Object.values(o).forEach(v => { if (typeof v === 'string' && v.includes('/object/public/slides/')) tep.push(v); else duyet(v); }); })(d.slides);
            try { await KHO.xoaTep(tep); } catch (er) { console.warn('Chưa xoá được tệp', er); }
            await KHO.xoa(k);
          } else await KHO.goSlideBox(k);   // bài làm ở Tạo slide: chỉ bỏ khỏi SlideBox, bài vẫn còn trong Bài đang làm
        }
      }
    }
    delete ch.rac[id]; (ch.thuMuc || []).forEach(f => { f.bai = (f.bai || []).filter(i => i !== id); });
  }

  /* ---------- tự dọn: quá 90 ngày thì xoá hẳn ---------- */
  // Giờ lấy theo máy chủ trang web, lấy mốc NHỎ hơn: máy tính chạy sai ngày cũng không xoá nhầm. Không hỏi được giờ thì để lần sau.
  async function gioThat() { const r = await fetch(new URL('cothuytools/congcu.json?gio=' + Date.now(), GOC), { method: 'HEAD', cache: 'no-store' }), t = Date.parse(r.headers.get('date') || ''); return t ? Math.min(t, Date.now()) : 0; }
  async function donCu() {
    const nay = await gioThat(); if (!nay) return 0;
    const cu = (await ds()).ds.filter(m => m.luc && nay - m.luc > HAN * NGAY); let n = 0;
    for (const m of cu) { try { await xoaHan(m); n++; } catch (e) { console.warn('Thùng rác: chưa dọn được', m.ten, e); } }
    localStorage.setItem(LK_DON, String(Date.now())); return n;
  }
  setTimeout(() => { if ((coPhien() || docMay().length) && Math.abs(Date.now() - (+docLS(LK_DON, 0) || 0)) > NGAY) donCu().catch(() => { }); }, 8000);

  /* ---------- hình thùng rác cute ---------- */
  let dem = 0;
  function icon(co = 40) {
    const i = 'tri' + (++dem);
    return `<svg class="tr-icon" width="${co}" height="${co}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${i}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB3D1"/><stop offset="1" stop-color="#FF7EA8"/></linearGradient><linearGradient id="${i}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9B6FF"/><stop offset="1" stop-color="#9B7BFF"/></linearGradient></defs>
      <ellipse cx="32" cy="60" rx="17" ry="2.6" fill="#3B2A6B" opacity=".14"/>
      <path d="M13 23h38l-3.4 30.2A6 6 0 0 1 41.6 58.5H22.4a6 6 0 0 1-6-5.300z" fill="url(#${i}a)"/><path d="M17.500 27l2.700 24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>
      <g class="tr-nap"><rect x="25" y="6.500" width="14" height="9" rx="4.500" fill="none" stroke="url(#${i}b)" stroke-width="4"/><rect x="8.500" y="13" width="47" height="10.500" rx="5.250" fill="url(#${i}b)"/><path d="M14 16.800h15" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".65"/></g>
      <circle cx="25" cy="38" r="3" fill="#3B2A6B"/><circle cx="39" cy="38" r="3" fill="#3B2A6B"/><circle cx="26" cy="37" r="1" fill="#fff"/><circle cx="40" cy="37" r="1" fill="#fff"/>
      <path d="M28.500 43.500q3.500 3.600 7 0" fill="none" stroke="#3B2A6B" stroke-width="2.400" stroke-linecap="round"/><ellipse cx="20.800" cy="43" rx="2.900" ry="1.900" fill="#FF4F8E" opacity=".45"/><ellipse cx="43.200" cy="43" rx="2.900" ry="1.900" fill="#FF4F8E" opacity=".45"/></svg>`;
  }
  const link = nhom => new URL('thungrac/' + (nhom ? '?nhom=' + nhom : ''), GOC).href;
  const cau = () => 'Lấy lại được trong ' + HAN + ' ngày ở 🗑 Thùng rác.';

  /* ---------- nút "☑ Chọn" + thanh xoá ở góc ---------- */
  const CSS = `
.tr-icon .tr-nap{transform-origin:54px 20px;transition:transform .25s cubic-bezier(.34,1.56,.64,1)}
a:hover>.tr-icon .tr-nap,button:hover>.tr-icon .tr-nap{transform:rotate(14deg) translateY(-3px)}
.tr-o{position:absolute;top:-9px;left:-9px;z-index:6;width:28px;height:28px;border-radius:9px;background:#fff;border:2.5px solid var(--tr-mau,#7C3AED);display:grid;place-items:center;font:900 17px/1 system-ui,sans-serif;color:transparent!important;box-shadow:0 2px 8px rgba(30,20,60,.22);pointer-events:none}
.tr-o.tr-trong{top:8px;left:8px}
.tr-chon-o{position:relative!important;cursor:pointer!important;outline:2px dashed color-mix(in srgb,var(--tr-mau,#7C3AED) 45%,transparent);outline-offset:2px}
.tr-chon-o.tr-roi{outline:3px solid var(--tr-mau,#7C3AED)}
.tr-chon-o.tr-roi>.tr-o{background:var(--tr-mau,#7C3AED);color:#fff!important}
.tr-thanh{position:fixed;right:18px;bottom:18px;z-index:9000;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end;max-width:calc(100vw - 36px);padding:12px 14px;border-radius:22px;background:#fff;color:#2B2350;border:2.5px solid var(--tr-mau,#7C3AED);box-shadow:0 14px 40px rgba(30,20,60,.28);font-weight:700}
.tr-thanh>.tr-icon{flex:none}.tr-thanh button:disabled{opacity:.45;cursor:not-allowed}
.tr-thanh .tr-xoa{background:#E5484D;color:#fff;border-color:#E5484D;box-shadow:0 3px 0 #A8282C}
.tr-co-thanh{padding-bottom:110px!important}
@media (max-width:600px){.tr-thanh{left:10px;right:10px;bottom:10px;max-width:none;justify-content:center}}
@media (prefers-reduced-motion:reduce){.tr-icon .tr-nap{transition:none}}`;
  const ganCSS = () => { if (document.getElementById('trCSS')) return; const s = document.createElement('style'); s.id = 'trCSS'; s.textContent = CSS; document.head.append(s); };
  let C = null;   // chế độ chọn đang bật: { o, chon:Set, thanh, theo }
  function dauThe() {
    if (!C) return; const { o, chon } = C, hop = o.hop(); if (!hop) return thoat();
    hop.querySelectorAll(o.the).forEach(t => {
      const id = o.ma(t); if (!id) return;
      if (!t.querySelector(':scope>.tr-o')) { const s = document.createElement('span'); s.className = 'tr-o' + (getComputedStyle(t).overflow === 'visible' ? '' : ' tr-trong'); s.textContent = '✓'; t.append(s); }
      t.classList.add('tr-chon-o'); t.classList.toggle('tr-roi', chon.has(id));
    });
  }
  const cacMa = () => { const h = C.o.hop(); return h ? [...h.querySelectorAll(C.o.the)].filter(t => t.offsetParent).map(C.o.ma).filter(Boolean) : []; };
  function veThanh() {
    const { o, chon, thanh } = C, n = chon.size, het = cacMa(), du = het.length && het.every(i => chon.has(i));
    thanh.innerHTML = `${icon(36)}<span>${n ? 'Đã chọn ' + n + ' ' + esc(o.nhan) : 'Bấm vào ' + esc(o.nhan) + ' muốn xoá'}</span><button type="button" class="${o.lopPhu}" data-tr="het">${du ? 'Bỏ chọn hết' : 'Chọn hết'}</button><button type="button" class="${o.lopXoa}" data-tr="xoa"${n ? '' : ' disabled'}>🗑 Xoá${n ? ' (' + n + ')' : ''}</button><button type="button" class="${o.lopPhu}" data-tr="thoi">Thôi</button>`;
  }
  function thoat() {
    if (!C) return; const c = C; C = null;
    c.theo.disconnect(); c.thanh.remove(); document.body.classList.remove('tr-co-thanh');
    document.querySelectorAll('.tr-o').forEach(x => x.remove());
    document.querySelectorAll('.tr-chon-o').forEach(x => x.classList.remove('tr-chon-o', 'tr-roi'));
    document.querySelectorAll('[data-tr-nut]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  }
  function bat(o) {
    thoat(); ganCSS();
    const thanh = document.createElement('div'); thanh.className = 'tr-thanh ' + (o.lopThanh || ''); thanh.setAttribute('role', 'toolbar'); thanh.setAttribute('aria-label', 'Xoá nhiều mục'); thanh.style.setProperty('--tr-mau', o.mau);
    const h = o.hop(); if (h) h.style.setProperty('--tr-mau', o.mau);
    C = { o, chon: new Set(), thanh, theo: new MutationObserver(ds => { if (C && ds.some(d => [...d.addedNodes].some(x => x.nodeType === 1 && !x.classList.contains('tr-o')))) dauThe(); }) };
    document.body.append(thanh); document.body.classList.add('tr-co-thanh');
    if (h) C.theo.observe(h, { childList: true, subtree: true });
    thanh.onclick = async e => {
      const b = e.target.closest('[data-tr]'); if (!b || !C) return; const c = C;
      if (b.dataset.tr === 'thoi') return thoat();
      if (b.dataset.tr === 'het') { const a = cacMa(); a.every(i => c.chon.has(i)) ? c.chon.clear() : a.forEach(i => c.chon.add(i)); dauThe(); return veThanh(); }
      const ds = [...c.chon]; if (!ds.length) return;
      if (!await (o.hoi || (t => confirm(t)))('Chuyển ' + ds.length + ' ' + o.nhan + ' đã chọn vào Thùng rác?\n' + cau())) return;
      thanh.querySelectorAll('button').forEach(x => { x.disabled = true; });
      try { await o.xoa(ds); if (C === c) thoat(); }
      catch (er) { if (C === c) veThanh(); o.bao('Chưa xoá được: ' + er.message); }
    };
    dauThe(); veThanh();
  }
  // bấm vào thẻ khi đang chọn: chỉ đánh dấu, không mở bài
  addEventListener('click', e => {
    if (!C || C.thanh.contains(e.target)) return; const h = C.o.hop(), t = e.target.closest && e.target.closest(C.o.the);
    if (!t || !h || !h.contains(t)) return; const id = C.o.ma(t); if (!id) return;
    e.preventDefault(); e.stopImmediatePropagation();
    C.chon.has(id) ? C.chon.delete(id) : C.chon.add(id); dauThe(); veThanh();
  }, true);
  addEventListener('dragstart', e => { if (C && e.target.closest && e.target.closest(C.o.the)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('keydown', e => { if (C && e.key === 'Escape') { e.stopImmediatePropagation(); thoat(); } }, true);
  addEventListener('hashchange', thoat);
  /* o: { nut (nơi đặt nút), hop: () => khung chứa thẻ, the: bộ chọn thẻ, ma: thẻ → mã, nhan: 'bài', mau, xoa: async mã[] => …, bao,
          lopNut, lopPhu, lopXoa: lớp CSS nút của trang, truoc: chèn trước phần tử này, dieuKien: () => được chọn không, hoi, coRac: trang đã có nút thùng rác } */
  function chon(o) {
    thoat();
    o = { lopNut: 'nut phu', lopPhu: 'nut phu', lopXoa: 'nut tr-xoa', mau: '#7C3AED', nhan: 'mục', bao: t => alert(t), ...o };
    if (!o.nut) return; ganCSS();
    const b = document.createElement('button'); b.type = 'button'; b.className = o.lopNut; b.dataset.trNut = '1'; b.setAttribute('aria-pressed', 'false'); b.title = 'Chọn nhiều ' + o.nhan + ' rồi xoá một lần'; b.textContent = '☑ Chọn để xoá';
    b.onclick = () => { if (C && b.getAttribute('aria-pressed') === 'true') return thoat(); if (o.dieuKien && !o.dieuKien()) return; bat(o); b.setAttribute('aria-pressed', 'true'); };
    const a = document.createElement('a'); a.className = o.lopNut + ' tr-mo'; a.href = link(o.nhom); a.title = 'Mở Thùng rác: xem, lấy lại những thứ đã xoá'; a.innerHTML = icon(22) + ' Thùng rác'; a.style.textDecoration = 'none'; a.style.display = 'inline-flex'; a.style.alignItems = 'center'; a.style.gap = '6px';
    setTimeout(() => { if (b.isConnected) a.style.color = getComputedStyle(b).color; });   // chữ cùng màu với nút của trang
    const cac = o.coRac ? [b] : [b, a];   // coRac: trang đã có sẵn nút thùng rác
    if (o.truoc) o.truoc.before(...cac); else o.nut.append(...cac);
    return { nut: b, mo: a };
  }

  // xoá dữ liệu học sinh trên máy này (Khu vườn lớp học) thì dọn luôn phần cất tạm của nó
  const quen = loai => ghiMay(docMay().filter(m => !loai.includes(m.loai)));

  window.ThungRac = { HAN, LOAI, NHOM, them, ds, idAn, layLai, xoaHan, sbXoaHan, donCu, conNgay, icon, link, cau, chon, thoat, esc, kho, dungKhach: f => { layKhach = f; }, coPhien, dangNhap, quen, LK };
})();
