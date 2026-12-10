// Nội dung soạn tay (theo SGK Kết nối tri thức) cho các bài chưa có bài giảng ClickLearn / Công nghệ vui.
// Mỗi bài: ten, muc: [{ ten, nho: [ý ghi nhớ…] }], can: tài nguyên cô tự chuẩn bị (ghi vào ghi chú).
export const SOAN_TAY = {
  tin9: [
    { ten: 'Bài 3. Thực hành: Đánh giá chất lượng thông tin', muc: [
      { ten: 'Tiêu chí đánh giá chất lượng thông tin', nho: ['Thông tin chất lượng phải: mới, chính xác, đầy đủ, sử dụng được.', 'Nguồn tin đáng tin cậy: cơ quan nhà nước, tổ chức uy tín, chuyên gia.'] },
      { ten: 'Đánh giá thông tin tìm được trên Internet', nho: ['Kiểm tra nguồn, tác giả, thời gian đăng tin.', 'So sánh, đối chiếu nhiều nguồn khác nhau trước khi tin.'] },
      { ten: 'Lựa chọn thông tin để giải quyết vấn đề', nho: ['Chỉ dùng thông tin đáp ứng đủ các tiêu chí chất lượng.', 'Thông tin sai, cũ, thiếu dẫn đến quyết định sai.'] },
    ], can: 'Vài bài báo / trang web thật (cả tin chuẩn và tin giả) để học sinh đánh giá.' },
    { ten: 'Bài 6. Thực hành: Khai thác phần mềm mô phỏng', muc: [
      { ten: 'Khám phá một phần mềm mô phỏng', nho: ['Phần mềm mô phỏng (VD: PhET) giúp quan sát hiện tượng khó thấy trong thực tế.', 'Thay đổi thông số → quan sát kết quả thay đổi.'] },
      { ten: 'Thực hành mô phỏng theo yêu cầu', nho: ['Làm theo các bước: chọn mô phỏng → đặt thông số → chạy → ghi nhận kết quả.', 'Rút ra nhận xét, kết luận từ kết quả mô phỏng.'] },
      { ten: 'Lợi ích và hạn chế của mô phỏng', nho: ['Lợi ích: an toàn, tiết kiệm, lặp lại nhiều lần, dễ quan sát.', 'Hạn chế: chỉ gần đúng với thực tế, không thay thế hoàn toàn thí nghiệm thật.'] },
    ], can: 'Link mô phỏng PhET (phet.colorado.edu) mở sẵn trên máy học sinh.' },
    { ten: 'Bài 8. Thực hành: Sử dụng công cụ trực quan trình bày thông tin trong trao đổi và hợp tác', muc: [
      { ten: 'Chọn công cụ trực quan phù hợp', nho: ['Công cụ trực quan: sơ đồ tư duy, bảng, biểu đồ, hình ảnh, video, bài trình chiếu.', 'Chọn công cụ phù hợp với nội dung và người nghe.'] },
      { ten: 'Tạo sản phẩm trình bày thông tin', nho: ['Nội dung ngắn gọn, rõ ràng, có điểm nhấn.', 'Kết hợp chữ với hình ảnh, sơ đồ cho dễ hiểu.'] },
      { ten: 'Trao đổi, hợp tác và góp ý', nho: ['Chia sẻ sản phẩm qua công cụ trực tuyến để cùng làm.', 'Góp ý lịch sự, xây dựng; tôn trọng ý kiến của bạn.'] },
    ], can: 'Phần mềm sơ đồ tư duy hoặc Canva / Google Trang trình bày để học sinh làm nhóm.' },
    { ten: 'Bài 9a. Sử dụng công cụ xác thực dữ liệu', muc: [
      { ten: 'Xác thực dữ liệu là gì?', nho: ['Xác thực dữ liệu (Data Validation) kiểm soát dữ liệu nhập vào ô.', 'Giúp tránh nhập sai, dữ liệu đúng và thống nhất.'] },
      { ten: 'Cách tạo quy tắc xác thực', nho: ['Chọn vùng ô → Data → Data Validation → Settings.', 'Chọn kiểu: Whole number, Decimal, List, Date, Text length… và điều kiện.'] },
      { ten: 'Thông báo nhập và cảnh báo lỗi', nho: ['Input Message: lời nhắc khi chọn ô.', 'Error Alert: thông báo khi nhập sai (Stop, Warning, Information).'] },
    ], can: 'Tệp Excel mẫu (bảng chi tiêu / bảng điểm) để thực hành.' },
    { ten: 'Bài 10a. Sử dụng hàm COUNTIF', muc: [
      { ten: 'Cú pháp hàm COUNTIF', nho: ['=COUNTIF(range, criteria) đếm số ô trong vùng thoả mãn điều kiện.', 'range: vùng cần đếm; criteria: điều kiện (số, chữ, biểu thức).'] },
      { ten: 'Viết điều kiện cho COUNTIF', nho: ['Điều kiện chữ, biểu thức đặt trong dấu nháy kép: ">=8", "Nam".', 'Ghép với ô: ">"&B2.'] },
      { ten: 'Ứng dụng COUNTIF', nho: ['Đếm số học sinh đạt điểm giỏi, số khoản chi theo loại…', 'Dùng địa chỉ tuyệt đối cho vùng khi sao chép công thức.'] },
    ], can: 'Tệp Excel bảng điểm / bảng thu chi để học sinh đếm.' },
    { ten: 'Bài 11a. Sử dụng hàm SUMIF', muc: [
      { ten: 'Cú pháp hàm SUMIF', nho: ['=SUMIF(range, criteria, [sum_range]) tính tổng các ô thoả mãn điều kiện.', 'Bỏ sum_range thì tính tổng ngay trên vùng range.'] },
      { ten: 'Cách hàm SUMIF hoạt động', nho: ['Kiểm tra điều kiện trên range, cộng giá trị tương ứng ở sum_range.', 'range và sum_range nên có cùng kích thước.'] },
      { ten: 'Ứng dụng SUMIF', nho: ['Tính tổng thu, tổng chi theo từng khoản mục.', 'Kết hợp với COUNTIF để thống kê dữ liệu.'] },
    ], can: 'Tệp Excel quản lí thu chi gia đình (dùng tiếp cho Bài 12a, 13a).' },
    { ten: 'Bài 12a. Sử dụng hàm IF', muc: [
      { ten: 'Cú pháp hàm IF', nho: ['=IF(logical_test, value_if_true, value_if_false).', 'Điều kiện đúng → trả về giá trị 1; sai → trả về giá trị 2.'] },
      { ten: 'Biểu thức điều kiện', nho: ['Dùng phép so sánh: =, >, <, >=, <=, <>.', 'Kết quả là chữ phải đặt trong dấu nháy kép: "Đạt".'] },
      { ten: 'Hàm IF lồng nhau', nho: ['Đặt hàm IF trong IF để xét nhiều trường hợp.', 'VD: =IF(D2>=8,"Giỏi",IF(D2>=6.5,"Khá","Chưa đạt")).'] },
    ], can: 'Tệp Excel bảng điểm để xếp loại, bảng chi tiêu để nhận xét Vượt / Không vượt.' },
    { ten: 'Bài 13a. Hoàn thiện bảng tính quản lí tài chính gia đình', muc: [
      { ten: 'Xác định yêu cầu bảng tính', nho: ['Bảng tính gồm các trang: Thu, Chi, Tổng hợp.', 'Xác định cần tính gì: tổng thu, tổng chi theo khoản, số dư.'] },
      { ten: 'Sử dụng hàm đã học', nho: ['Xác thực dữ liệu cho cột khoản mục, số tiền.', 'COUNTIF, SUMIF để thống kê; IF để nhận xét, cảnh báo.'] },
      { ten: 'Trình bày và chia sẻ kết quả', nho: ['Định dạng bảng, vẽ biểu đồ minh hoạ thu chi.', 'Kiểm tra lại công thức, lưu và chia sẻ sản phẩm.'] },
    ], can: 'Tệp Excel quản lí tài chính đã làm ở Bài 9a–12a.' },
    { ten: 'Bài 14. Giải quyết vấn đề', muc: [
      { ten: 'Các bước giải quyết vấn đề', nho: ['Xác định vấn đề → Tìm giải pháp → Chọn giải pháp tốt nhất → Thực hiện → Đánh giá.', 'Có thể quay lại bước trước nếu kết quả chưa tốt.'] },
      { ten: 'Giải quyết vấn đề với máy tính', nho: ['Mô tả rõ đầu vào, đầu ra của vấn đề.', 'Máy tính giúp xử lí nhanh, chính xác, lặp lại nhiều lần.'] },
      { ten: 'Chia nhỏ vấn đề', nho: ['Vấn đề phức tạp → chia thành các vấn đề nhỏ, dễ giải quyết hơn.', 'Giải từng phần rồi ghép lại thành lời giải.'] },
    ], can: 'Một tình huống thực tế (VD: tổ chức chuyến tham quan) để học sinh thảo luận nhóm.' },
    { ten: 'Bài 15. Bài toán tin học', muc: [
      { ten: 'Bài toán tin học là gì?', nho: ['Bài toán tin học: vấn đề cần giải quyết bằng máy tính.', 'Mỗi bài toán có đầu vào (Input) và đầu ra (Output).'] },
      { ten: 'Thuật toán và chương trình', nho: ['Thuật toán: dãy các bước giải bài toán.', 'Chương trình: thuật toán viết bằng ngôn ngữ lập trình để máy tính thực hiện.'] },
      { ten: 'Quá trình giải bài toán trên máy tính', nho: ['Xác định bài toán → Thiết kế thuật toán → Viết chương trình → Chạy thử, kiểm thử.', 'Kiểm thử để phát hiện và sửa lỗi chương trình.'] },
    ], can: 'Scratch hoặc Python mở sẵn để minh hoạ một thuật toán ngắn.' },
    { ten: 'Bài 16. Thực hành: Lập chương trình máy tính', muc: [
      { ten: 'Phân tích bài toán', nho: ['Xác định rõ đầu vào, đầu ra và các bước xử lí.', 'Mô tả thuật toán bằng sơ đồ khối hoặc liệt kê các bước.'] },
      { ten: 'Viết chương trình', nho: ['Chuyển thuật toán thành chương trình (Scratch / Python).', 'Dùng đúng cấu trúc tuần tự, rẽ nhánh, lặp.'] },
      { ten: 'Chạy thử và sửa lỗi', nho: ['Chạy với nhiều bộ dữ liệu khác nhau.', 'Tìm lỗi, sửa lỗi (gỡ lỗi) đến khi kết quả đúng.'] },
    ], can: 'Scratch / Python trên máy học sinh, đề bài thực hành in sẵn.' },
    { ten: 'Bài 17. Tin học và thế giới nghề nghiệp', muc: [
      { ten: 'Các nghề trong lĩnh vực tin học', nho: ['Lập trình viên, kĩ sư phần mềm, quản trị mạng, chuyên gia an ninh mạng, phân tích dữ liệu…', 'Mỗi nghề có công việc và yêu cầu riêng.'] },
      { ten: 'Tin học trong mọi ngành nghề', nho: ['Hầu hết ngành nghề đều cần ứng dụng tin học.', 'Kĩ năng tin học giúp làm việc hiệu quả, nhiều cơ hội việc làm.'] },
      { ten: 'Định hướng nghề nghiệp', nho: ['Tìm hiểu sở thích, năng lực của bản thân.', 'Tìm hiểu ngành học, trường đào tạo phù hợp.'] },
    ], can: 'Video ngắn giới thiệu nghề lập trình, an ninh mạng (cô tự chọn trên YouTube).' },
  ],
  cn3: [
    { ten: 'Bài 7. Dụng cụ và vật liệu làm thủ công', muc: [
      { ten: 'Vật liệu làm thủ công', nho: ['Vật liệu: giấy màu, bìa, que kem, len, vải, vỏ hộp…', 'Tận dụng vật liệu cũ, tái chế để bảo vệ môi trường.'] },
      { ten: 'Dụng cụ làm thủ công', nho: ['Dụng cụ: kéo, thước, bút chì, keo dán, băng dính.', 'Mỗi dụng cụ dùng cho một việc: cắt, đo, kẻ, dán.'] },
      { ten: 'Sử dụng dụng cụ an toàn', nho: ['Cầm kéo đúng cách, đưa kéo cho bạn bằng phần cán.', 'Dùng xong cất gọn gàng, giữ vệ sinh chỗ ngồi.'] },
    ], can: 'Bộ dụng cụ thật: kéo, thước, keo, giấy màu, bìa để giới thiệu.' },
    { ten: 'Bài 8. Làm đồ dùng học tập', muc: [
      { ten: 'Tìm hiểu sản phẩm mẫu', nho: ['Quan sát hình dạng, kích thước, các bộ phận của sản phẩm.', 'Đồ dùng học tập tự làm: ống cắm bút, thước kẻ, hộp bút…'] },
      { ten: 'Các bước làm đồ dùng học tập', nho: ['Chuẩn bị vật liệu, dụng cụ → Đo, kẻ, cắt → Lắp ghép, dán → Trang trí.', 'Làm cẩn thận, đúng kích thước.'] },
      { ten: 'Trưng bày và đánh giá', nho: ['Sản phẩm chắc chắn, đẹp, dùng được.', 'Giữ gìn và sử dụng đồ dùng tự làm.'] },
    ], can: 'Sản phẩm mẫu (ống cắm bút) cô làm sẵn, vật liệu cho từng nhóm.' },
    { ten: 'Bài 9. Làm biển báo giao thông', muc: [
      { ten: 'Một số biển báo giao thông', nho: ['Biển báo cấm: hình tròn, viền đỏ.', 'Biển báo nguy hiểm: hình tam giác, viền đỏ, nền vàng. Biển chỉ dẫn: hình vuông / chữ nhật, nền xanh.'] },
      { ten: 'Các bước làm biển báo', nho: ['Chuẩn bị bìa màu, que, kéo, keo → Cắt mặt biển → Vẽ, dán kí hiệu → Gắn cột biển.', 'Làm đúng hình dạng, màu sắc của biển báo.'] },
      { ten: 'Tuân thủ biển báo giao thông', nho: ['Biển báo giúp mọi người đi lại an toàn.', 'Em luôn chấp hành biển báo khi tham gia giao thông.'] },
    ], can: 'Hình ảnh biển báo thật, bìa màu, que tre / que kem.' },
    { ten: 'Bài 10. Làm đồ chơi', muc: [
      { ten: 'Tìm hiểu đồ chơi', nho: ['Đồ chơi giúp em vui chơi, thư giãn, khéo tay hơn.', 'Có thể tự làm đồ chơi từ vật liệu dễ tìm: máy bay giấy, chong chóng…'] },
      { ten: 'Các bước làm đồ chơi', nho: ['Chuẩn bị vật liệu → Làm các bộ phận → Lắp ráp → Trang trí, thử chơi.', 'Làm theo đúng hướng dẫn, an toàn.'] },
      { ten: 'Chơi an toàn, giữ gìn đồ chơi', nho: ['Chơi đúng cách, không gây nguy hiểm cho mình và bạn.', 'Cất giữ đồ chơi gọn gàng sau khi chơi.'] },
    ], can: 'Giấy thủ công, que, ghim để làm chong chóng / máy bay giấy.' },
  ],
  cn4: [
    { ten: 'Bài 7. Giới thiệu bộ lắp ghép mô hình kĩ thuật', muc: [
      { ten: 'Các chi tiết của bộ lắp ghép', nho: ['Bộ lắp ghép gồm: tấm lớn, tấm nhỏ, thanh thẳng, thanh chữ U, thanh chữ L, bánh xe, trục, vòng hãm…', 'Chi tiết được phân loại theo nhóm để dễ tìm.'] },
      { ten: 'Dụng cụ lắp ghép', nho: ['Dụng cụ: cờ lê, tua vít.', 'Ốc và vít dùng để ghép nối các chi tiết.'] },
      { ten: 'Thao tác lắp, tháo cơ bản', nho: ['Lắp: vặn vít theo chiều kim đồng hồ, giữ ốc bằng cờ lê.', 'Tháo: vặn ngược chiều kim đồng hồ; tháo xong cất vào đúng ngăn hộp.'] },
    ], can: 'Bộ lắp ghép mô hình kĩ thuật thật cho mỗi nhóm.' },
    { ten: 'Bài 8. Lắp ghép mô hình bập bênh', muc: [
      { ten: 'Tìm hiểu mô hình bập bênh', nho: ['Mô hình gồm: đế, giá đỡ, thanh bập bênh, ghế ngồi.', 'Chọn đúng, đủ chi tiết trước khi lắp.'] },
      { ten: 'Các bước lắp ghép', nho: ['Lắp từng bộ phận → Lắp ráp hoàn chỉnh mô hình.', 'Vặn chặt vít để mô hình chắc chắn.'] },
      { ten: 'Kiểm tra sản phẩm', nho: ['Bập bênh chuyển động lên xuống nhẹ nhàng.', 'Tháo mô hình, xếp chi tiết vào hộp đúng chỗ.'] },
    ], can: 'Bộ lắp ghép, hình mô hình bập bênh hoàn chỉnh.' },
    { ten: 'Bài 9. Lắp ghép mô hình robot', muc: [
      { ten: 'Tìm hiểu mô hình robot', nho: ['Mô hình robot gồm: đầu, thân, tay, chân (đế).', 'Chọn đúng, đủ chi tiết theo bảng.'] },
      { ten: 'Các bước lắp ghép robot', nho: ['Lắp từng bộ phận: chân, thân, tay, đầu → Ghép thành robot.', 'Lắp đúng vị trí, vặn chặt vít.'] },
      { ten: 'Kiểm tra và tháo mô hình', nho: ['Robot đứng vững, tay có thể chuyển động.', 'Tháo và cất chi tiết gọn gàng.'] },
    ], can: 'Bộ lắp ghép, hình mô hình robot mẫu.' },
    { ten: 'Bài 10. Đồ chơi dân gian', muc: [
      { ten: 'Một số đồ chơi dân gian', nho: ['Đồ chơi dân gian: diều, chong chóng, đèn ông sao, tò he, trống bỏi…', 'Làm từ vật liệu tự nhiên, dễ tìm: tre, giấy, lá…'] },
      { ten: 'Ý nghĩa của đồ chơi dân gian', nho: ['Gắn với văn hoá, lễ hội truyền thống Việt Nam.', 'Giúp trẻ em vui chơi, rèn sự khéo léo.'] },
      { ten: 'Chơi an toàn, giữ gìn', nho: ['Lựa chọn đồ chơi an toàn, phù hợp lứa tuổi.', 'Giữ gìn, bảo quản đồ chơi cẩn thận.'] },
    ], can: 'Ảnh / đồ chơi dân gian thật (chong chóng, tò he, đèn ông sao).' },
    { ten: 'Bài 11. Làm đèn lồng', muc: [
      { ten: 'Tìm hiểu đèn lồng', nho: ['Đèn lồng gồm: thân đèn, quai xách, trang trí.', 'Vật liệu: giấy màu, kéo, keo, thước, bút chì.'] },
      { ten: 'Các bước làm đèn lồng', nho: ['Kẻ, cắt giấy → Gấp đôi, cắt các đường song song → Cuộn, dán thân đèn → Gắn quai, trang trí.', 'Cắt đều tay, không cắt đứt mép giấy.'] },
      { ten: 'Trưng bày sản phẩm', nho: ['Đèn lồng cân đối, chắc chắn, đẹp mắt.', 'Dọn vệ sinh chỗ làm sau khi xong.'] },
    ], can: 'Giấy màu, kéo, keo; đèn lồng mẫu cô làm sẵn.' },
    { ten: 'Bài 12. Làm chuồn chuồn thăng bằng', muc: [
      { ten: 'Tìm hiểu chuồn chuồn thăng bằng', nho: ['Chuồn chuồn gồm: thân, cánh; đứng thăng bằng trên đầu ngón tay / que.', 'Hai cánh cân đối thì chuồn chuồn mới thăng bằng.'] },
      { ten: 'Các bước làm', nho: ['Vẽ, cắt thân và cánh → Dán cánh vào thân → Gắn vật nặng (đồng xu) ở đầu cánh → Trang trí.', 'Điều chỉnh để chuồn chuồn đứng thăng bằng.'] },
      { ten: 'Thử và chơi', nho: ['Đặt mũi chuồn chuồn lên đầu ngón tay để kiểm tra.', 'Chơi an toàn, giữ gìn sản phẩm.'] },
    ], can: 'Bìa cứng, đồng xu / kẹp giấy, kéo, keo; mẫu chuồn chuồn.' },
  ],
  cn5: [
    { ten: 'Bài 7. Lắp ráp mô hình xe điện chạy bằng pin', muc: [
      { ten: 'Tìm hiểu mô hình xe điện', nho: ['Mô hình gồm: khung xe, bánh xe, động cơ điện, hộp pin, công tắc, dây dẫn.', 'Pin cung cấp điện làm động cơ quay, kéo bánh xe chuyển động.'] },
      { ten: 'Các bước lắp ráp', nho: ['Lắp khung và bánh xe → Lắp động cơ, bộ truyền động → Lắp pin, công tắc, nối dây.', 'Lắp đúng thứ tự, nối dây đúng cực.'] },
      { ten: 'Kiểm tra và vận hành', nho: ['Bật công tắc: xe chạy thẳng, êm.', 'Tắt công tắc, tháo pin khi không dùng.'] },
    ], can: 'Bộ lắp ráp xe điện chạy pin, pin AA.' },
    { ten: 'Bài 8. Mô hình máy phát điện gió', muc: [
      { ten: 'Tìm hiểu máy phát điện gió', nho: ['Gió làm quay cánh quạt → máy phát biến cơ năng thành điện năng.', 'Năng lượng gió là năng lượng sạch, có thể tái tạo.'] },
      { ten: 'Lắp ráp mô hình', nho: ['Mô hình gồm: cánh quạt, máy phát (động cơ), trụ đỡ, đế, đèn LED.', 'Lắp đế → trụ → máy phát → cánh quạt → nối dây với đèn.'] },
      { ten: 'Vận hành và kiểm tra', nho: ['Thổi gió (quạt) vào cánh: cánh quay, đèn sáng.', 'Gió càng mạnh, cánh quay càng nhanh.'] },
    ], can: 'Bộ mô hình máy phát điện gió, quạt điện nhỏ để tạo gió.' },
    { ten: 'Bài 9. Mô hình điện mặt trời', muc: [
      { ten: 'Tìm hiểu điện mặt trời', nho: ['Tấm pin mặt trời biến năng lượng ánh sáng thành điện năng.', 'Điện mặt trời là năng lượng sạch, thân thiện môi trường.'] },
      { ten: 'Lắp ráp mô hình', nho: ['Mô hình gồm: tấm pin mặt trời, giá đỡ, động cơ / đèn, dây nối.', 'Lắp giá đỡ → gắn tấm pin → nối dây với động cơ (quạt) hoặc đèn.'] },
      { ten: 'Vận hành và kiểm tra', nho: ['Đặt tấm pin dưới nắng / đèn sáng: quạt quay, đèn sáng.', 'Hướng tấm pin về phía ánh sáng để nhận nhiều năng lượng nhất.'] },
    ], can: 'Bộ mô hình điện mặt trời; đèn bàn công suất lớn nếu trời không nắng.' },
  ],
};
