// Danh sách bài slide zoom cô tạo bằng công cụ "Tạo slide" (lưu trên Supabase, cùng dự án ClassLive).
// Thư viện bài giảng và tab Bài giảng của trang giáo viên gọi window.taiZoomSlide() để thêm một "cuốn sách".
window.taiZoomSlide = async function () {
  const C = window.CLASSLIVE || {};
  if (!C.url || !C.anonKey) return null;
  const r = await fetch(`${C.url}/rest/v1/ts_decks?select=id,info:zoom->info&cong_khai=eq.true&order=updated_at.desc&limit=300`, { headers: { apikey: C.anonKey, Authorization: 'Bearer ' + C.anonKey } });
  if (!r.ok) return null;
  const ds = (await r.json()).filter(x => x && x.info);
  if (!ds.length) return null;
  return {
    link: 'zoomslide/', ten: 'Bài giảng zoom tự tạo', ic: '🪐', mon: 'Slide zoom', mau: '#8338EC',
    mota: 'Các bài cô tạo bằng công cụ Tạo slide: bay – phóng to qua từng phần, câu trắc nghiệm mở khoá sau khi xem bài học, chấm sao' + (ds.some(x => x.info.cert) ? ', giấy chứng nhận.' : '.'),
    con: ds.map(x => ({ ten: x.info.ten + (x.info.mon ? ' – ' + x.info.mon : ''), link: 'zoomslide/?id=' + x.id, nhom: x.info.mon || '' })),
  };
};
