// Phiếu cô tạo ngay trên web (nút "Tạo phiếu mới" ở kho phiếu, trang taophieu/).
// Không cần GitHub: nội dung phiếu lưu trên Google Sheet nhận điểm (trang tính NoiDungTroChoi, qua Apps Script ndluu/nddoc):
//   nganhang-phieu-ds      danh sách phiếu (thông tin hiện ở kho phiếu)
//   nganhang-phieu-<slug>  nội dung một phiếu (giống config.json của phiếu trong kho GitHub)
// (Mã bắt đầu bằng "nganhang" để Góc trò chơi không đọc nhầm khi lấy danh sách bộ câu hỏi.)
// Mở phiếu: phieu/cuaco/?p=<slug> – cùng khuôn engine với mọi phiếu, gửi điểm, giao phiếu, tổng hợp điểm như nhau.
window.PhieuCuaCo = (function () {
  const URL_MAC_DINH = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec';
  const TRO = 'nganhang-phieu', ID_DS = 'nganhang-phieu-ds', idPhieu = s => 'nganhang-phieu-' + s;
  const gv = () => { try { return JSON.parse(localStorage.getItem('coThuyTin_gv') || 'null'); } catch (e) { return null; } };
  const urlGS = () => (gv() && gv().url) || URL_MAC_DINH;
  const LINK = 'phieu/cuaco/?p=';

  async function doc(id, ms) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 12000);
    try {
      const d = await fetch(urlGS() + '?action=nddoc&id=' + encodeURIComponent(id), { cache: 'no-store', signal: ctl.signal }).then(r => r.json());
      return d.ok && d.bo && d.bo[0] ? d.bo[0].nd : null;
    } finally { clearTimeout(t); }
  }
  async function ghi(id, ten, nd) {
    const g = gv();
    if (!g || !g.mk) throw new Error('Cô cần đăng nhập (mật khẩu trang tổng hợp) trước.');
    const d = await fetch(g.url || URL_MAC_DINH, { method: 'POST', body: new URLSearchParams({ action: 'ndluu', mk: g.mk, id, tro: TRO, ten, nd: JSON.stringify(nd) }) }).then(r => r.json());
    if (!d.ok) throw new Error(d.loi || 'Chưa lưu được lên Google Sheet.');
    return d;
  }

  // Số câu chấm điểm + thời gian làm ước tính (giống tools/build_phieu.py)
  function demCau(P) {
    const so = P.bai.reduce((s, b) => s + (b.loai === 'bangtinh' ? (b.nhiemVu || []).length : ['dien', 'go'].includes(b.loai) ? b.cau.reduce((a, c) => a + (String(c.text).match(/\{\}/g) || []).length, 0) : (b.cau || []).length), 0);
    const giay = so * 30 + P.bai.filter(b => b.loai === 'bangtinh').reduce((s, b) => s + 60 * (b.nhiemVu || []).length, 0);
    return { soCau: so, phut: Math.max(5, Math.ceil(giay / 60 / 5) * 5) };
  }
  function thongTin(P, slug) {
    const w = P.web || {};
    return { slug, khoi: w.khoi, mon: w.mon || P.mon || '', ten: w.ten || P.tieuDe, lop: P.lop, ngay: w.ngay, ma: P.ma || P.tieuDe, vien: P.vien || '',
      ...demCau(P), ...Object.fromEntries(['mo', 'dong', 'hienTruoc', 'chuaGiao'].filter(k => w[k]).map(k => [k, w[k]])) };
  }
  // Danh sách thô (mỗi phiếu một dòng, khoi có thể là danh sách)
  async function danhSach(ms) { const nd = await doc(ID_DS, ms); return (nd && nd.ds) || []; }
  // Dạng giống phieu.json: mỗi khối một dòng, có link mở phiếu
  async function taiDS(ms) {
    try {
      const ds = await danhSach(ms || 7000);
      return ds.flatMap(p => (Array.isArray(p.khoi) ? p.khoi : [p.khoi]).map(k => ({ ...p, khoi: k, link: LINK + p.slug, cuaCo: true })));
    } catch (e) { return []; }
  }
  // Nội dung một phiếu (học sinh mở link). Mạng chập chờn thì dùng bản đã lưu trên máy lần trước.
  async function taiMot(slug) {
    const k = 'coThuyTin_pcc_' + slug;
    try {
      const nd = await doc(idPhieu(slug));
      if (nd) { try { localStorage.setItem(k, JSON.stringify(nd)); } catch (e) {} }
      else { try { localStorage.removeItem(k); } catch (e) {} }
      return nd;
    } catch (e) {
      try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e2) { return null; }
    }
  }
  async function luu(slug, P) {
    await ghi(idPhieu(slug), 'Phiếu: ' + (P.web && P.web.ten || P.tieuDe), P);
    const ds = (await danhSach()).filter(p => p.slug !== slug);
    ds.unshift(thongTin(P, slug));
    await ghi(ID_DS, 'Danh sách phiếu cô tạo trên web', { t: Date.now(), ds });
    return LINK + slug;
  }
  async function xoa(slug) {
    const g = gv();
    const ds = (await danhSach()).filter(p => p.slug !== slug);
    await ghi(ID_DS, 'Danh sách phiếu cô tạo trên web', { t: Date.now(), ds });
    await fetch(g.url || URL_MAC_DINH, { method: 'POST', body: new URLSearchParams({ action: 'ndxoa', mk: g.mk, id: idPhieu(slug) }) }).catch(() => {});
  }
  // Tên thư mục (slug): không dấu, không trùng phiếu trong kho GitHub (phieu.json) lẫn phiếu cô đã tạo
  function taoSlug(ten, daCo) {
    const goc = String(ten || 'phieu').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'phieu';
    let s = goc, i = 2;
    while (daCo.has(s)) s = goc + '-' + i++;
    return s;
  }
  return { taiDS, danhSach, taiMot, luu, xoa, taoSlug, demCau, LINK, urlGS };
})();
