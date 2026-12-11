/**
 * TRỢ LÝ ĐỔI POWERPOINT → PDF – Cô Thùy Tin  (dùng cho SlideBox → 🎬 Sang ClassLive)
 *
 * Khi cô bấm "Sang ClassLive" ở một bài PowerPoint đã tải lên SlideBox, trang web gửi link file PowerPoint (trên kho tệp ClassLive)
 * sang đây. Mã này nhờ Google Drive của cô đổi file thành Google Slides, xuất ra PDF, cất PDF về kho tệp ClassLive
 * (thư mục riêng của cô), xoá bản tạm trên Drive, rồi trả link PDF cho trang web. Mỗi slide = một trang PDF, giữ nguyên hình.
 *
 * CÀI ĐẶT (một lần, khoảng 3 phút):
 *  1. Mở https://script.google.com → ＋ Dự án mới → xoá hết mã mẫu, dán TOÀN BỘ mã này → đặt tên dự án "Đổi PDF SlideBox" → bấm 💾 Lưu.
 *  2. Chọn hàm "thu" ở thanh trên → bấm ▶ Chạy → cho phép quyền truy cập (Google hỏi 1 lần: Drive và kết nối ra ngoài).
 *  3. Triển khai → Tùy chọn triển khai mới → bánh răng ⚙ chọn "Ứng dụng web" → Thực thi với tư cách: Tôi;
 *     Ai có quyền truy cập: Bất kỳ ai → Triển khai → chép link kết thúc bằng /exec.
 *  4. Ở SlideBox, bấm 🎬 Sang ClassLive ở một bài PowerPoint → dán link /exec vào ô "Link trợ lý" → Lưu. Máy nhớ luôn (mọi máy cùng tài khoản).
 *  Sửa mã lần sau: Triển khai → Quản lý triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai (link giữ nguyên).
 *
 * AN TOÀN: chỉ nhận file nằm trên kho tệp ClassLive của cô (SUPABASE bên dưới) và chỉ cất PDF bằng chính phiên đăng nhập
 * ClassLive của cô (kho tệp chỉ cho ghi vào thư mục của người đang đăng nhập).
 */
const SUPABASE = 'https://nzaubqoggwznmglmxgtq.supabase.co';
const ANON_KEY = 'sb_publishable_d8CagAcoUSCyAlfieU4j0A_LLR9wEmK';   // khoá công khai của ClassLive (giống trong classlive/cauhinh.js)

function doPost(e) {
  let tam = null;
  try {
    const q = JSON.parse(e.postData.contents || '{}');
    const nguon = String(q.pptx || ''), token = String(q.token || ''), duongDan = String(q.path || '');
    if (nguon.indexOf(SUPABASE + '/storage/v1/object/public/slides/') !== 0) return tra({ ok: false, loi: 'Chỉ đổi được file trên kho tệp ClassLive của cô.' });
    if (!token || !/^[\w-]+\/[\w\/.-]+\.pdf$/.test(duongDan)) return tra({ ok: false, loi: 'Thiếu thông tin đăng nhập ClassLive.' });

    // 1. tải file PowerPoint
    const r = UrlFetchApp.fetch(nguon, { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return tra({ ok: false, loi: 'Không tải được file PowerPoint (' + r.getResponseCode() + ').' });
    const blob = r.getBlob().setContentType('application/vnd.openxmlformats-officedocument.presentationml.presentation');

    // 2. đổi thành Google Slides (bản tạm trên Drive của cô)
    const meta = { name: 'tam-slidebox-' + Date.now(), mimeType: 'application/vnd.google-apps.presentation' };
    const ranh = 'ranh' + Date.now();
    const than = Utilities.newBlob('--' + ranh + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n--' + ranh + '\r\nContent-Type: ' + blob.getContentType() + '\r\n\r\n').getBytes()
      .concat(blob.getBytes()).concat(Utilities.newBlob('\r\n--' + ranh + '--').getBytes());
    const up = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
      method: 'post', contentType: 'multipart/related; boundary=' + ranh, payload: than,
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
    });
    if (up.getResponseCode() !== 200) return tra({ ok: false, loi: 'Google chưa đổi được file: ' + up.getContentText().slice(0, 200) });
    tam = JSON.parse(up.getContentText()).id;

    // 3. xuất PDF (đường xuất giống nút Tải xuống → PDF trong Google Slides)
    const pdf = UrlFetchApp.fetch('https://docs.google.com/presentation/d/' + tam + '/export/pdf', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
    if (pdf.getResponseCode() !== 200) return tra({ ok: false, loi: 'Google chưa xuất được PDF (' + pdf.getResponseCode() + ').' });

    // 4. cất PDF về kho tệp ClassLive (thư mục của cô, bằng phiên đăng nhập của cô)
    const cat = UrlFetchApp.fetch(SUPABASE + '/storage/v1/object/slides/' + duongDan, {
      method: 'post', contentType: 'application/pdf', payload: pdf.getBlob().getBytes(),
      headers: { Authorization: 'Bearer ' + token, apikey: ANON_KEY, 'cache-control': 'max-age=31536000' }, muteHttpExceptions: true
    });
    // không cất được (quyền kho tệp…) → gửi PDF về để trang web tự cất bằng tài khoản của cô
    if (cat.getResponseCode() !== 200) return tra({ ok: true, b64: Utilities.base64Encode(pdf.getBlob().getBytes()), ghi: cat.getContentText().slice(0, 200) });
    return tra({ ok: true, url: SUPABASE + '/storage/v1/object/public/slides/' + duongDan });
  } catch (er) {
    return tra({ ok: false, loi: String(er && er.message || er) });
  } finally {
    if (tam) try { DriveApp.getFileById(tam).setTrashed(true); } catch (x) { }
  }
}

function doGet() { return tra({ ok: true, ten: 'Trợ lý đổi PowerPoint → PDF của SlideBox đang chạy.' }); }
function tra(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Chạy 1 lần lúc cài để Google hỏi quyền (Drive + kết nối ra ngoài). */
function thu() {
  DriveApp.getRootFolder();
  UrlFetchApp.fetch(SUPABASE + '/storage/v1/version', { muteHttpExceptions: true });
  Logger.log('Đã cấp quyền. Giờ cô Triển khai → Ứng dụng web nhé.');
}
