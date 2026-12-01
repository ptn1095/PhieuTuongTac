"""Phiếu đánh giá năng lực số – phiên bản 2: Miền 1, 2, 4, 5 (không chấm Miền 3, 6).

Bám sát: Tin học 3 KNTT bài 1–8; Tin học 5 KNTT bài 1–7.
Mỗi phiếu 8 bài = 8 năng lực thành phần, mỗi bài 5 câu:
  câu a, b, c: chỉ báo bậc CHUẨN của lớp (lớp 3: Bậc 1, lớp 5: Bậc 2)
  câu d, e   : chỉ báo bậc VƯỢT (lớp 3: Bậc 2, lớp 5: Bậc 3)
Quy đổi (rubric của tổ: đạt ≥ 80% yêu cầu thì ghi nhận bậc; vượt = đạt tuyệt đối gồm cả câu nâng cao):
  5/5 → bậc VƯỢT; 4/5 → bậc CHUẨN; 3/5 → lớp 5: Bậc 1, lớp 3: Bậc 0; 0–2/5 → Bậc 0.

Chạy: python3 tools/nguon/gen_nls2.py [đường-dẫn-bảng-ánh-xạ.json]
"""
import json, os, sys

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GUI = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec'
NGAY = '2026-12-01'

NL_TEN = {
    '1.1': 'Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số',
    '1.2': 'Đánh giá dữ liệu, thông tin và nội dung số',
    '1.3': 'Quản lí dữ liệu, thông tin và nội dung số',
    '2.1': 'Tương tác thông qua công nghệ số',
    '2.2': 'Chia sẻ thông tin và nội dung thông qua công nghệ số',
    '2.5': 'Quy tắc ứng xử trên mạng',
    '4.1': 'Bảo vệ thiết bị',
    '4.2': 'Bảo vệ dữ liệu cá nhân và quyền riêng tư',
    '4.3': 'Bảo vệ sức khỏe và an ninh số',
    '5.1': 'Giải quyết các vấn đề kỹ thuật',
    '5.2': 'Xác định nhu cầu và giải pháp công nghệ',
}


def ab(text, dung, *sai):
    lc = [dung, *sai]
    m = max(len(x) for x in lc)
    return {'text': text, 'lc': lc, 'da': dung, 'cot': 4 if m <= 14 else (2 if m <= 34 else 1)}


def bai(nl, yc, bai_sgk, cb_chuan, cb_vuot, cau):
    return {'loai': 'abcd', 'yc': yc, 'cau': cau, '_nl': nl, '_sgk': bai_sgk, '_cbc': cb_chuan, '_cbv': cb_vuot}


# ======================================================================
#                LỚP 3 – Tin học 3 KNTT, bài 1 → bài 8
# ======================================================================
L3 = [
 bai('1.1', '<b>Em tìm kiếm thông tin.</b> Chọn đáp án đúng.', 'Bài 1, Bài 6',
     'Xác định được thông tin cần dùng để ra quyết định; biết máy tính cần kết nối Internet để xem thông tin; chọn được nơi tìm thông tin phù hợp (có người lớn hướng dẫn).',
     'Tự lập được danh sách điều cần tìm trước khi tìm; biết chọn lọc đúng thông tin mình cần, bỏ qua thông tin không liên quan.', [
  ab('Thấy trời có nhiều mây đen, em quyết định mang áo mưa. Thông tin giúp em ra quyết định là:',
     'Trời có nhiều mây đen', 'Hôm nay là thứ Hai', 'Em thích màu xanh', 'Cặp sách của em rất nặng'),
  ab('Muốn xem tin tức, video trên Internet, máy tính của em cần:',
     'Được kết nối Internet', 'Có thêm một chiếc loa', 'Có máy in', 'Tắt màn hình đi'),
  ab('Em muốn tìm hiểu về loài chim cánh cụt (thức ăn, nơi sống, hình ảnh). Em tìm ở đâu được nhiều thông tin nhất?',
     'Trang web về động vật trên Internet, có bố mẹ hoặc thầy cô hướng dẫn', 'Trong hộp bút của em',
     'Trên chiếc đồng hồ treo tường', 'Trên chiếc máy tính đang tắt'),
  ab('Em chuẩn bị giới thiệu về con mèo trước lớp. <b>Trước khi</b> tìm trên Internet, em nên làm gì?',
     'Ghi ra những điều cần tìm: mèo ăn gì, sống ở đâu, có đặc điểm gì', 'Mở thật nhiều trang web bất kì',
     'Xem phim hoạt hình trước cho vui', 'Chép lại tất cả những gì nhìn thấy'),
  ab('Trang tin thiếu nhi có rất nhiều bài. Em chỉ cần biết <b>thời tiết ngày mai</b> để chuẩn bị đi dã ngoại. Em làm gì?',
     'Chọn đọc mục thời tiết, bỏ qua các tin không liên quan', 'Đọc hết mọi bài trên trang',
     'Xem quảng cáo đồ chơi', 'Tắt máy vì có quá nhiều tin'),
 ]),
 bai('1.2', '<b>Em đánh giá thông tin.</b> Chọn đáp án đúng.', 'Bài 6',
     'Nhận biết được thông tin trên Internet có thể không chính xác, không phù hợp; chọn được thông tin phù hợp với lứa tuổi; biết đóng lại và báo người lớn khi gặp nội dung xấu.',
     'Biết kiểm tra lại thông tin đáng ngờ bằng cách hỏi thầy cô, bố mẹ hoặc đối chiếu với sách trước khi tin và dùng.', [
  ab('Ý nào <b>đúng</b> về thông tin trên Internet?',
     'Có thông tin không chính xác hoặc không phù hợp với em', 'Mọi thông tin đều chính xác',
     'Mọi thông tin đều phù hợp với trẻ em', 'Trên Internet chỉ có chữ, không có hình ảnh'),
  ab('Thông tin nào <b>phù hợp</b> với học sinh lớp 3?',
     'Video hướng dẫn vẽ con mèo cho thiếu nhi', 'Phim có cảnh đánh nhau, bạo lực',
     'Trò chơi dành cho người lớn', 'Quảng cáo mời mua hàng trên mạng'),
  ab('Đang xem Internet, em gặp hình ảnh đáng sợ. Em nên:',
     'Đóng lại ngay và báo bố mẹ, thầy cô', 'Xem tiếp cho biết', 'Gửi cho bạn cùng xem', 'Giấu, không nói với ai'),
  ab('Bạn Nam đọc trên mạng: “Uống nước đá giúp cao nhanh gấp đôi”. Nam nên làm gì?',
     'Hỏi thầy cô, bố mẹ hoặc xem sách để kiểm tra lại', 'Tin ngay vì thông tin có trên mạng',
     'Kể cho cả lớp cùng làm theo', 'Uống thật nhiều nước đá'),
  ab('Hai trang web ghi khác nhau: con nhện có 6 chân, con nhện có 8 chân. Em làm thế nào?',
     'Đối chiếu với sách hoặc hỏi thầy cô để biết thông tin đúng', 'Chọn trang có hình đẹp hơn',
     'Chọn trang em mở ra trước', 'Ghi cả hai, không cần kiểm tra'),
 ]),
 bai('1.3', '<b>Em sắp xếp và lưu thông tin.</b> Chọn đáp án đúng.', 'Bài 7, Bài 8',
     'Biết sắp xếp, phân loại giúp tìm kiếm dễ hơn; biết thông tin trong máy tính được lưu trong tệp, thư mục chứa tệp và thư mục khác.',
     'Tự chọn được thư mục phù hợp để lưu tệp mới; tự phân loại được đồ vật, thông tin thành các nhóm trên sơ đồ hình cây.', [
  ab('Vì sao cần sắp xếp đồ vật, thông tin một cách hợp lí?',
     'Để tìm kiếm nhanh và dễ dàng hơn', 'Để đồ vật nhiều lên', 'Để khó tìm hơn', 'Vì sắp xếp cho vui, không có ích'),
  ab('Trong máy tính, bài vẽ hay bài viết của em được lưu thành:',
     'Tệp', 'Chuột', 'Bàn phím', 'Loa'),
  ab('Thư mục trong máy tính dùng để:',
     'Chứa các tệp và các thư mục khác', 'Gõ chữ vào máy tính', 'Phát ra âm thanh', 'Bật, tắt màn hình'),
  ab('Ổ đĩa D có thư mục <b>Hoc tap</b>, trong đó có thư mục <b>Toan</b> và <b>Tieng Viet</b>. Em vừa vẽ xong bức tranh <b>Con meo.png</b> cho môn Mĩ thuật. Lưu thế nào để dễ tìm nhất?',
     'Tạo thư mục My thuat trong Hoc tap rồi lưu tranh vào đó', 'Lưu vào thư mục Toan',
     'Lưu vào thư mục Tieng Viet', 'Không cần lưu, tắt máy luôn'),
  ab('Em vẽ sơ đồ hình cây cho các đồ vật: bút chì, thước kẻ, áo, quần, quả bóng, cầu lông. Cách chia nhóm nào hợp lí?',
     'Đồ dùng học tập (bút chì, thước kẻ) – Quần áo (áo, quần) – Đồ chơi thể thao (quả bóng, cầu lông)',
     'Nhóm 1 (bút chì, áo) – Nhóm 2 (thước kẻ, quả bóng) – Nhóm 3 (quần, cầu lông)',
     'Một nhóm duy nhất có tất cả đồ vật',
     'Mỗi đồ vật là một nhóm riêng, không có nhóm chung'),
 ]),
 bai('2.5', '<b>Em ứng xử văn minh khi dùng máy tính.</b> Chọn đáp án đúng.', 'Bài 4, Bài 6',
     'Biết các quy tắc ứng xử đơn giản: không tự ý xem, sửa bài của bạn; dùng lời lẽ lễ phép khi trao đổi qua máy tính; không chia sẻ nội dung trêu chọc người khác.',
     'Tự chọn được cách ứng xử phù hợp trong tình huống mới: xin phép khi dùng sản phẩm của bạn, góp ý lịch sự khi bạn sai.', [
  ab('Khi dùng máy tính ở phòng máy, em nên:',
     'Chỉ mở bài của mình, không tự ý xem hay sửa bài của bạn', 'Xóa bài của bạn ngồi bên cạnh',
     'Đổi hình nền máy của bạn để trêu', 'Mở xem bài của các bạn khi bạn đi vắng'),
  ab('Khi nhắn tin hỏi bài thầy cô qua máy tính, em viết thế nào?',
     'Lời lẽ lễ phép, có chào hỏi, xưng hô đúng', 'Viết tắt khó hiểu, không chào hỏi',
     'Dùng từ ngữ thô lỗ', 'Gửi liên tục thật nhiều tin giống nhau'),
  ab('Bạn gửi cho em một bức ảnh trêu chọc một bạn khác trong lớp. Em nên:',
     'Không gửi tiếp và kể với thầy cô hoặc bố mẹ', 'Gửi cho cả lớp cùng cười',
     'Viết thêm lời chế giễu', 'Sửa ảnh cho buồn cười hơn'),
  ab('Em muốn dùng bức tranh bạn Lan vẽ trên máy tính để trang trí bài của nhóm. Em làm gì?',
     'Hỏi xin phép Lan và ghi tên Lan là người vẽ', 'Tự lấy dùng, không cần hỏi',
     'Lấy dùng và ghi tên mình là người vẽ', 'Xóa tên Lan khỏi bức tranh'),
  ab('Trong nhóm học tập trên mạng, một bạn trả lời sai. Em ứng xử thế nào?',
     'Nhẹ nhàng góp ý và giải thích lại cho bạn', 'Chê bạn kém trước cả nhóm',
     'Rủ các bạn khác chế giễu', 'Im lặng rồi nói xấu bạn sau'),
 ]),
 bai('4.1', '<b>Em giữ gìn máy tính.</b> Chọn đáp án đúng.', 'Bài 3, Bài 4',
     'Biết tắt máy đúng cách; biết giữ tay khô, sạch, không để đồ ăn, nước uống gần máy; biết những việc nguy hiểm về điện cần tránh.',
     'Tự xử lí đúng khi máy có dấu hiệu bất thường (ngừng dùng, báo thầy cô); biết lưu bài, đóng phần mềm trước khi tắt máy để không mất dữ liệu.', [
  ab('Cách tắt máy tính <b>đúng</b> là:',
     'Nháy Start → chọn Power → chọn Shut down', 'Rút dây điện ra khỏi ổ cắm',
     'Chỉ cần tắt màn hình', 'Nhấn giữ nút nguồn thật lâu mỗi lần tắt'),
  ab('Việc nào giúp máy tính dùng bền lâu?',
     'Giữ tay khô, sạch; không để đồ ăn, nước uống gần máy', 'Vừa ăn bánh vừa gõ phím',
     'Đập mạnh lên bàn phím', 'Để cốc nước ngay cạnh bàn phím'),
  ab('Việc nào <b>nguy hiểm</b>, em không được làm?',
     'Tự cắm, rút dây điện khi tay ướt', 'Ngồi đúng tư thế khi dùng máy',
     'Báo thầy cô khi máy có vấn đề', 'Tắt máy đúng cách sau khi dùng'),
  ab('Máy tính ở phòng máy bỗng có mùi khét và khói nhẹ. Em làm gì?',
     'Ngừng dùng, đứng xa máy và báo ngay thầy cô', 'Tiếp tục làm bài cho xong',
     'Tự mở thân máy ra xem', 'Đổ nước vào máy cho nguội'),
  ab('Làm bài xong, em chuẩn bị tắt máy. Việc cần làm <b>trước</b> để không mất bài là:',
     'Lưu bài, đóng phần mềm rồi mới tắt máy', 'Tắt máy luôn cho nhanh',
     'Rút dây điện', 'Tắt màn hình rồi đi về'),
 ]),
 bai('4.3', '<b>Em bảo vệ sức khỏe khi dùng máy tính.</b> Chọn đáp án đúng.', 'Bài 4',
     'Biết tư thế ngồi đúng, khoảng cách từ mắt đến màn hình và cách bố trí ánh sáng phù hợp khi dùng máy tính.',
     'Tự nhận ra dấu hiệu mệt mỏi và chọn cách nghỉ ngơi phù hợp; biết cùng bố mẹ thống nhất thời gian dùng máy tính hợp lí.', [
  ab('Tư thế ngồi <b>đúng</b> khi dùng máy tính là:',
     'Lưng thẳng, mắt nhìn thẳng màn hình, hai chân đặt ngay ngắn trên sàn', 'Cúi sát mặt vào màn hình',
     'Nằm bò ra bàn', 'Ngồi vắt chân lên ghế'),
  ab('Khoảng cách từ mắt đến màn hình nên là:',
     'Từ 50 cm đến 80 cm', 'Khoảng 5 cm', 'Khoảng 10 cm', 'Khoảng 3 mét'),
  ab('Ánh sáng trong phòng khi dùng máy tính nên thế nào?',
     'Không chiếu thẳng vào màn hình và không chiếu thẳng vào mắt', 'Tắt hết đèn, chỉ để ánh sáng màn hình',
     'Đèn chiếu thẳng vào mắt', 'Nắng chiếu thẳng vào màn hình'),
  ab('Dùng máy tính một lúc lâu, em thấy mỏi mắt. Em nên:',
     'Nghỉ giải lao, nhìn ra xa, đứng dậy vận động', 'Dụi mắt thật mạnh rồi làm tiếp',
     'Đưa mắt sát vào màn hình', 'Tăng độ sáng màn hình lên cao nhất'),
  ab('Ở nhà, cách dùng máy tính và Internet nào là hợp lí?',
     'Thống nhất với bố mẹ thời gian dùng, xen kẽ nghỉ ngơi và vận động', 'Dùng đến tận khuya',
     'Dùng cả ngày, bỏ cả bữa ăn', 'Vừa ăn cơm vừa xem'),
 ]),
 bai('5.1', '<b>Em xử lí sự cố khi dùng chuột, bàn phím.</b> Chọn đáp án đúng.', 'Bài 4, Bài 5',
     'Biết đặt tay đúng trên hàng phím cơ sở, dùng đúng ngón gõ phím cách; biết dùng phím xóa để sửa lỗi gõ sai.',
     'Tự phát hiện và xử lí được sự cố đơn giản khi dùng chuột, bàn phím (chuột không chạy, chữ hiện in hoa); biết báo thầy cô khi không tự xử lí được.', [
  ab('Khi đặt tay lên bàn phím, hai ngón trỏ đặt lên hai phím có gai là:',
     'F và J', 'A và ;', 'G và H', 'D và K'),
  ab('Phím cách (Space) được gõ bằng ngón nào?',
     'Ngón cái', 'Ngón út', 'Ngón trỏ', 'Ngón giữa'),
  ab('Em gõ sai một chữ ngay bên trái con trỏ soạn thảo. Em nhấn phím nào để xóa chữ đó?',
     'Backspace', 'Enter', 'Phím cách (Space)', 'Shift'),
  ab('Em đẩy chuột nhưng con trỏ trên màn hình không di chuyển. Em làm gì trước tiên?',
     'Kiểm tra dây chuột đã cắm chắc chưa; nếu vẫn không được thì báo thầy cô', 'Đập chuột xuống bàn',
     'Rút dây điện máy tính', 'Đổi sang máy của bạn mà không nói'),
  ab('Em gõ “meo con” nhưng màn hình lại hiện “MEO CON”. Em làm gì?',
     'Nhấn phím Caps Lock để tắt chữ in hoa rồi gõ lại', 'Tắt máy tính',
     'Gõ mạnh tay hơn', 'Xin đổi bàn phím mới'),
 ]),
 bai('5.2', '<b>Em chọn thiết bị, phần mềm phù hợp.</b> Chọn đáp án đúng.', 'Bài 2, Bài 3, Bài 5',
     'Nhận biết được các bộ phận của máy tính dùng để nhập, xử lí, đưa ra thông tin; nhận biết các loại máy tính thông dụng.',
     'Tự chọn được thiết bị, phần mềm phù hợp với nhu cầu của mình và gia đình (luyện gõ phím, gọi video cho người thân ở xa).', [
  ab('Em muốn gõ chữ vào máy tính. Em dùng bộ phận nào?',
     'Bàn phím', 'Màn hình', 'Loa', 'Thân máy'),
  ab('Bộ phận nào hiển thị kết quả làm việc của máy tính?',
     'Màn hình', 'Chuột', 'Bàn phím', 'Phím cách'),
  ab('Loại máy tính nào gọn nhẹ, có màn hình cảm ứng, dùng ngón tay chạm để điều khiển?',
     'Máy tính bảng', 'Máy tính để bàn', 'Máy tính có chuột rời', 'Máy tính có bàn phím rời'),
  ab('Em muốn luyện gõ bàn phím bằng 10 ngón cho nhanh và đúng. Em chọn phần mềm nào?',
     'Phần mềm luyện gõ bàn phím', 'Phần mềm vẽ tranh', 'Phần mềm xem phim', 'Máy tính bỏ túi'),
  ab('Gia đình em muốn gọi video (có hình và tiếng) cho bà ở xa. Thiết bị nào phù hợp nhất?',
     'Điện thoại thông minh hoặc máy tính bảng có kết nối Internet', 'Máy tính bỏ túi',
     'Chiếc đài chỉ nghe được', 'Đồng hồ treo tường'),
 ]),
]

# ======================================================================
#                LỚP 5 – Tin học 5 KNTT, bài 1 → bài 7
# ======================================================================
L5 = [
 bai('1.1', '<b>Em tìm kiếm thông tin.</b> Chọn đáp án đúng.', 'Bài 2, Bài 3',
     'Xác định được thông tin cần tìm; dùng được máy tìm kiếm với từ khóa phù hợp; biết tìm trên website bằng danh mục hoặc ô tìm kiếm của website.',
     'Lập được kế hoạch tìm kiếm thông tin để giải quyết một vấn đề cụ thể; biết thu hẹp từ khóa khi kết quả quá nhiều, chưa đúng ý.', [
  ab('Để tìm thông tin trên Internet bằng máy tìm kiếm (ví dụ Google), em gõ từ khóa vào:',
     'Ô tìm kiếm của máy tìm kiếm', 'Thanh Taskbar', 'Một trang văn bản Word', 'Nút Start'),
  ab('Từ khóa tìm kiếm là:',
     'Từ hoặc cụm từ ngắn gọn thể hiện nội dung cần tìm', 'Mật khẩu để vào Internet',
     'Tên của trình duyệt web', 'Một câu thật dài kể lại mọi điều em muốn biết'),
  ab('Đang ở một website, muốn tìm nhanh bài viết em cần, em có thể:',
     'Dùng danh mục (menu) hoặc ô tìm kiếm của website', 'Tắt trình duyệt rồi mở lại',
     'Nháy vào mọi quảng cáo trên trang', 'Phóng to trang web thật lớn'),
  ab('Gia đình em sắp đi nghỉ hè ở Nha Trang. Để chuẩn bị quần áo, đồ dùng phù hợp, em cần tìm thông tin nào <b>trước tiên</b>?',
     'Thời tiết ở Nha Trang vào những ngày gia đình đi', 'Giá vé xem phim ở Hà Nội',
     'Tên các trò chơi điện tử mới', 'Thời tiết ở Hà Nội tuần trước'),
  ab('Em gõ từ khóa “thời tiết” nhưng kết quả quá nhiều, không đúng ý. Em sửa từ khóa thế nào?',
     'Thời tiết Nha Trang tháng 6', 'Thời', 'Tôi muốn biết tất cả mọi thứ', 'Nha'),
 ]),
 bai('1.2', '<b>Em đánh giá thông tin.</b> Chọn đáp án đúng.', 'Bài 2, Bài 3',
     'Nhận biết được nguồn thông tin đáng tin cậy và dấu hiệu thông tin không đáng tin; biết thông tin trên Internet cần kiểm tra trước khi dùng.',
     'Biết đối chiếu nhiều nguồn để kiểm chứng thông tin; phân biệt được quảng cáo với thông tin khách quan khi dùng thông tin để giải quyết vấn đề.', [
  ab('Nguồn nào thường cung cấp thông tin <b>đáng tin cậy</b> về tin tức giáo dục?',
     'Website chính thức của Bộ Giáo dục và Đào tạo', 'Trang cá nhân lạ không rõ tác giả',
     'Bình luận dưới một video', 'Tin nhắn chuyển tiếp không rõ nguồn'),
  ab('Dấu hiệu nào cho thấy thông tin <b>có thể không đáng tin</b>?',
     'Không rõ tác giả, không rõ nguồn, tiêu đề giật gân gây sốc', 'Có ghi rõ tác giả và ngày đăng',
     'Đăng trên trang web của trường học', 'Có trích nguồn từ sách giáo khoa'),
  ab('Ý nào <b>đúng</b>?',
     'Thông tin trên Internet cần được kiểm tra trước khi dùng', 'Mọi thông tin trên Internet đều đúng',
     'Trang web càng nhiều hình ảnh thì càng đáng tin', 'Thông tin xuất hiện đầu tiên khi tìm kiếm luôn đúng'),
  ab('Hai website cho thông tin khác nhau về cùng một sự kiện lịch sử. Em làm thế nào?',
     'Đối chiếu thêm sách giáo khoa và các trang chính thống, chọn thông tin được nguồn tin cậy xác nhận',
     'Chọn trang có giao diện đẹp hơn', 'Chọn trang em mở ra trước', 'Ghép hai thông tin lại với nhau'),
  ab('Em thấy dòng chữ “Khách sạn tốt nhất, rẻ nhất Nha Trang – đặt ngay!”. Em đánh giá thông tin này thế nào?',
     'Đây là quảng cáo, cần so sánh với đánh giá và thông tin từ nhiều nguồn khác', 'Chắc chắn đúng vì có chữ “tốt nhất”',
     'Đặt ngay để không bị hết phòng', 'Gửi cho mọi người vì đó là tin đúng'),
 ]),
 bai('1.3', '<b>Em quản lí tệp và thư mục.</b> Chọn đáp án đúng.', 'Bài 4, Bài 7',
     'Hiểu cây thư mục, thư mục con; biết tạo thư mục mới; đặt tên tệp, thư mục gợi nhớ nội dung.',
     'Tự chọn được vị trí lưu tệp hợp lí trong cây thư mục; tự tổ chức lại các tệp lộn xộn thành các thư mục con có cấu trúc.', [
  ab('Thư mục nằm bên trong một thư mục khác được gọi là:',
     'Thư mục con', 'Tệp', 'Ổ đĩa', 'Biểu tượng'),
  ab('Để tạo thư mục mới trong cửa sổ thư mục, em nháy nút phải chuột vào vùng trống rồi chọn:',
     'New → Folder', 'Copy', 'Delete', 'Rename'),
  ab('Tên thư mục nào <b>gợi nhớ nhất</b> để lưu ảnh chuyến tham quan bảo tàng?',
     'Anh_ThamQuan_BaoTang', 'New folder', 'aaa', '123'),
  ab('Thư mục <b>An</b> chứa <b>HOC_TAP</b> (gồm Toan, TiengViet, TinHoc) và <b>GIAI_TRI</b>. Em soạn xong bài văn <b>TaCanhBien.docx</b>. Lưu vào đâu hợp lí nhất?',
     'An → HOC_TAP → TiengViet', 'An → GIAI_TRI', 'An → HOC_TAP → Toan', 'Màn hình nền (Desktop)'),
  ab('Thư mục TinHoc có rất nhiều tệp của nhiều bài để lẫn lộn. Cách sắp xếp lại tốt nhất là:',
     'Tạo thư mục con cho từng bài rồi di chuyển tệp vào đúng thư mục', 'Xóa bớt các tệp cũ',
     'Đổi tên tất cả tệp thành số 1, 2, 3', 'Để nguyên, khi cần thì tìm từng tệp'),
 ]),
 bai('2.1', '<b>Em giao tiếp qua công nghệ số.</b> Chọn đáp án đúng.', 'Bài 1',
     'Nhận biết được phần mềm, công cụ số dùng để giao tiếp, học tập trực tuyến; biết quy tắc đơn giản khi tham gia lớp học trực tuyến.',
     'Tự chọn được cách giao tiếp số phù hợp với mục đích và người nhận (gửi bài cho thầy cô, họp nhóm trực tuyến).', [
  ab('Phần mềm nào giúp em học, họp trực tuyến có hình và tiếng với thầy cô, bạn bè?',
     'Google Meet hoặc Zoom', 'Microsoft Word', 'Phần mềm vẽ Paint', 'Máy tính bỏ túi (Calculator)'),
  ab('Nhờ máy tính có kết nối Internet, em có thể:',
     'Trò chuyện, học tập với người ở xa', 'Nấu cơm thay em', 'Đi học thay em', 'Làm bài tập thay em'),
  ab('Khi tham gia lớp học trực tuyến, em nên:',
     'Tắt micro khi không nói, bật micro khi được mời phát biểu', 'Bật micro cả buổi và nói chuyện riêng',
     'Tắt camera rồi đi chơi', 'Gõ tin nhắn linh tinh liên tục'),
  ab('Em cần gửi tệp bài tập cho cô giáo. Cách nào phù hợp nhất?',
     'Gửi qua email hoặc nhóm học tập của lớp, có lời chào và ghi rõ họ tên, lớp',
     'Gọi video đọc to bài cho cô nghe lúc nửa đêm', 'Gửi tệp không kèm lời nhắn, không ghi tên',
     'Đăng bài lên mạng xã hội công khai'),
  ab('Nhóm em ở xa nhau, cần cùng bàn bạc chuẩn bị bài thuyết trình. Cách nào phù hợp nhất?',
     'Họp trực tuyến để thảo luận và chia sẻ màn hình cho cả nhóm cùng xem', 'Mỗi bạn tự làm, không trao đổi',
     'Chờ đến hôm thuyết trình mới gặp nhau', 'Nhắn tin riêng cho từng bạn những nội dung khác nhau'),
 ]),
 bai('2.2', '<b>Em chia sẻ thông tin và ghi nguồn.</b> Chọn đáp án đúng.', 'Bài 5',
     'Biết ghi tên tác giả, nguồn khi chia sẻ nội dung của người khác; biết xin phép trước khi dùng sản phẩm có bản quyền.',
     'Ghi được nguồn đầy đủ (tên bài, website, đường link, ngày truy cập); biết chọn phạm vi chia sẻ phù hợp với người nhận.', [
  ab('Em đưa một bức ảnh do chú phóng viên chụp lên báo tường của lớp. Em cần:',
     'Ghi tên tác giả, nguồn của bức ảnh', 'Ghi tên em là người chụp', 'Không cần ghi gì', 'Cắt bỏ chữ kí trên ảnh'),
  ab('Em kể lại câu chuyện “Cây khế” theo lời văn của mình. Em ghi nguồn thế nào?',
     'Phỏng theo truyện cổ tích “Cây khế”', 'Tác giả: em (tự nghĩ ra)', 'Không cần ghi gì', 'Nguồn: Internet'),
  ab('Bạn Minh muốn dùng một bài hát của nhạc sĩ cho video của lớp. Minh cần:',
     'Xin phép hoặc kiểm tra bài hát được phép dùng, và ghi tên tác giả', 'Dùng luôn vì bài hát có trên mạng',
     'Đổi vài lời hát rồi ghi tên mình', 'Cắt bỏ tên nhạc sĩ'),
  ab('Cách ghi nguồn nào <b>đầy đủ nhất</b> khi dùng thông tin trên một website?',
     'Tên bài viết – tên website – đường link – ngày truy cập', 'Nguồn: Internet', 'Nguồn: Google', 'Sưu tầm'),
  ab('Em muốn chia sẻ tệp bài thuyết trình của nhóm. Cách chia sẻ nào phù hợp?',
     'Chỉ chia sẻ cho các bạn trong nhóm và cô giáo, có ghi nguồn các ảnh đã dùng',
     'Đăng công khai kèm số điện thoại của cả nhóm', 'Gửi cho mọi người lạ để được khen',
     'Xóa nguồn ảnh trước khi gửi cho gọn'),
 ]),
 bai('4.2', '<b>Em bảo vệ thông tin cá nhân.</b> Chọn đáp án đúng.', 'Bài 2, Bài 3',
     'Nhận biết được thông tin cá nhân cần giữ bí mật; không nhập thông tin cá nhân, không nháy vào quảng cáo, đường link lạ khi tìm thông tin trên website.',
     'Tự áp dụng được biện pháp bảo vệ tài khoản: đăng xuất khi dùng máy chung, đặt mật khẩu mạnh.', [
  ab('Một website lạ yêu cầu nhập họ tên, địa chỉ nhà, số điện thoại để nhận quà. Em làm gì?',
     'Không nhập, hỏi ý kiến bố mẹ hoặc thầy cô', 'Nhập ngay để nhận quà',
     'Nhập thông tin của bạn thân', 'Nhập rồi gửi link cho cả lớp'),
  ab('Thông tin nào là thông tin cá nhân cần <b>giữ bí mật</b>?',
     'Mật khẩu tài khoản', 'Tên bài hát em thích', 'Môn học em yêu thích', 'Màu sắc em thích'),
  ab('Đang tìm thông tin, em thấy dòng chữ “Bạn đã trúng thưởng điện thoại! Nhấn vào đây”. Em làm gì?',
     'Không nhấn, đóng lại và tiếp tục việc của mình', 'Nhấn ngay để nhận thưởng',
     'Nhập mật khẩu để xác nhận', 'Gửi cho bạn bè cùng nhận'),
  ab('Em dùng máy tính chung ở thư viện để vào tài khoản học tập. Xong việc, em làm gì?',
     'Đăng xuất tài khoản, không cho máy ghi nhớ mật khẩu', 'Để nguyên cho lần sau vào nhanh',
     'Ghi mật khẩu ra giấy dán cạnh máy', 'Tắt màn hình là đủ'),
  ab('Mật khẩu nào <b>an toàn nhất</b>?',
     'Hoa@Sen#2026', '123456', 'Tên của em', 'Ngày sinh của em'),
 ]),
 bai('5.1', '<b>Em xử lí sự cố khi soạn thảo.</b> Chọn đáp án đúng.', 'Bài 6, Bài 7',
     'Biết xử lí các sự cố đơn giản khi soạn thảo: khôi phục thao tác vừa làm, lưu văn bản, chỉnh kích thước ảnh.',
     'Tự tìm ra nguyên nhân và cách khắc phục sự cố thường gặp: gõ tiếng Việt bị sai dấu, không tìm thấy tệp đã lưu.', [
  ab('Lỡ tay xóa mất một đoạn văn, em nhấn tổ hợp phím nào để lấy lại?',
     'Ctrl + Z', 'Ctrl + S', 'Ctrl + B', 'Ctrl + P'),
  ab('Muốn lưu văn bản đang soạn, em nhấn tổ hợp phím:',
     'Ctrl + S', 'Ctrl + Z', 'Ctrl + I', 'Ctrl + U'),
  ab('Ảnh chèn vào văn bản quá to, tràn cả trang. Em làm gì?',
     'Chọn ảnh rồi kéo nút tròn ở góc ảnh để thu nhỏ', 'Xóa cả đoạn văn bản',
     'Tắt phần mềm rồi mở lại', 'Gõ thêm chữ cho ảnh nhỏ lại'),
  ab('Em gõ kiểu Telex “Vieejt Nam” để được chữ “Việt Nam”, nhưng màn hình vẫn hiện “Vieejt Nam”. Cách khắc phục là:',
     'Bật chế độ gõ tiếng Việt và chọn đúng kiểu gõ Telex', 'Tắt máy rồi bật lại',
     'Đổi sang phông chữ khác', 'Gõ mạnh tay hơn'),
  ab('Hôm qua em đã lưu bài văn, hôm nay mở máy không thấy tệp đâu. Em làm gì?',
     'Mở File Explorer, vào đúng thư mục đã lưu hoặc tìm theo tên tệp', 'Gõ lại bài từ đầu ngay',
     'Báo là máy tính làm mất bài', 'Mở bài của bạn để chép lại'),
 ]),
 bai('5.2', '<b>Em chọn phần mềm, công cụ số phù hợp.</b> Chọn đáp án đúng.', 'Bài 1, Bài 3',
     'Nhận biết được nhu cầu của bản thân và các phần mềm phù hợp với từng nhu cầu học tập, giải trí, giao tiếp.',
     'Tự chọn được giải pháp công nghệ phù hợp để giải quyết một vấn đề cụ thể (trình bày kết quả, tìm đường đi).', [
  ab('Em muốn soạn một bức thư chúc mừng có chữ và hình ảnh. Phần mềm nào phù hợp?',
     'Microsoft Word', 'Scratch', 'Máy tính bỏ túi (Calculator)', 'Google Meet'),
  ab('Phần mềm nào giúp em dịch một câu tiếng Anh sang tiếng Việt?',
     'Google Translate', 'Microsoft Word', 'Zoom', 'Paint'),
  ab('Em muốn tạo một trò chơi đơn giản bằng cách ghép các khối lệnh. Phần mềm nào phù hợp?',
     'Scratch', 'Microsoft Word', 'Google Translate', 'Zoom'),
  ab('Nhóm em cần trình bày trước lớp kết quả tìm hiểu về chuyến đi Nha Trang, có ảnh và bản đồ. Giải pháp nào phù hợp nhất?',
     'Làm bài trình chiếu có ảnh, bản đồ rồi chiếu lên màn hình', 'Đọc to các trang web đã tìm được',
     'Gửi đường link cho từng bạn tự xem', 'Viết tay lên một tờ giấy nhỏ'),
  ab('Đến Nha Trang, gia đình em muốn biết đường đi từ khách sạn ra bãi biển. Công cụ số nào phù hợp nhất?',
     'Ứng dụng bản đồ trực tuyến (như Google Maps)', 'Phần mềm soạn thảo văn bản',
     'Phần mềm luyện gõ phím', 'Phần mềm vẽ tranh'),
 ]),
]

PHIEU = [
 (3, 'nls3-mien-1-2-4-5-hk1', L3, ['3A4', '3A5', '3A6'], 'khoi-3', 'Tin học 3', 1, 2),
 (5, 'nls5-mien-1-2-4-5-hk1', L5, ['5A1'], 'khoi-5', 'Tin học 5', 2, 3),
]


def main():
    bang = []
    for lop, slug, ds_bai, ds_lop, khoi, mon, ch, vu in PHIEU:
        cfg = {
            'web': {'khoi': khoi, 'mon': mon, 'ten': 'Phiếu đánh giá năng lực số (Miền 1, 2, 4, 5) – Học kì 1', 'ngay': NGAY},
            'ma': f'NLS {lop} - Miền 1245 HK1',
            'mon': f'TIN HỌC {lop} – ĐÁNH GIÁ NĂNG LỰC SỐ',
            'tieuDe': 'Phiếu đánh giá năng lực số – Thông tin, giao tiếp, an toàn, giải quyết vấn đề (Học kì 1)',
            'lop': ds_lop, 'tron': True, 'xemDapAn': False, 'guiB': GUI, 'guiA': None,
            'bai': [{k: v for k, v in b.items() if not k.startswith('_')} for b in ds_bai],
        }
        d = os.path.join(GOC, 'phieu', slug)
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'config.json'), 'w', encoding='utf-8') as f:
            json.dump(cfg, f, ensure_ascii=False, indent=1)
        for bi, b in enumerate(ds_bai, 1):
            assert len(b['cau']) == 5, (lop, bi)
            for ci, c in enumerate(b['cau']):
                assert c['da'] in c['lc'] and len(set(c['lc'])) == 4, (lop, bi, ci)
                vuot = ci >= 3
                bang.append({'lop': lop, 'ma': cfg['ma'], 'bai': bi, 'nhan': f'B{bi}.{"abcde"[ci]}',
                             'nl': b['_nl'], 'nl_ten': NL_TEN[b['_nl']], 'sgk': b['_sgk'],
                             'nhom': 'Vượt' if vuot else 'Chuẩn', 'bac': vu if vuot else ch,
                             'chi_bao': b['_cbv'] if vuot else b['_cbc'], 'text': c['text'], 'da': c['da']})
    if len(sys.argv) > 1:
        with open(sys.argv[1], 'w', encoding='utf-8') as f:
            json.dump(bang, f, ensure_ascii=False, indent=1)
    print('Xong:', len(bang), 'câu')


if __name__ == '__main__':
    main()
