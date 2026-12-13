// Thư viện mẫu soạn tay cho các trò không lấy được từ ngân hàng câu hỏi (Lật thẻ, Sắp xếp, Đuổi hình, Hình biến mất).
// nhom: cn3 cn4 cn5 tin3 tin4 tin5 tin6 tin7 tin8 tin9 scratch (một hoặc nhiều nhóm).
// tools/build_trochoi.mjs gộp tệp này với các bộ tự tạo từ ngân hàng câu hỏi → trochoi/kho/<trò>.json
const cap = s => s.trim().split('\n').map(d => { const [a, b] = d.split('|').map(x => x.trim()); return { a, b }; });
const bai = (ten, s) => ({ ten, buoc: s.trim().split('\n').map(x => x.trim()) });

export const TAY = {
  latthe: [
    { id: 'tv-latthe-cn3', nhom: ['cn3'], ten: 'Đồ dùng điện trong gia đình', nd: { cap: cap(`
💡 | Đèn học
🌀 | Quạt điện
📻 | Máy thu thanh (đài)
📺 | Máy thu hình (ti vi)
🔌 | Phích cắm điện
🎛️ | Nút điều chỉnh âm lượng
📡 | Ăng-ten
🔘 | Công tắc`) } },
    { id: 'tv-latthe-cn4', nhom: ['cn4'], ten: 'Hoa và cây cảnh', nd: { cap: cap(`
🌹 | Hoa hồng
🌻 | Hoa hướng dương
🌷 | Hoa tulip
🌸 | Hoa đào
🪴 | Chậu cây cảnh
🌵 | Cây xương rồng
🪣 | Tưới nước
🧤 | Găng tay làm vườn`) } },
    { id: 'tv-latthe-cn5', nhom: ['cn5'], ten: 'Sản phẩm công nghệ và công dụng', nd: { cap: cap(`
📱 Điện thoại | Liên lạc, gọi điện
🧊 Tủ lạnh | Bảo quản thực phẩm
☀️ Pin mặt trời | Biến ánh sáng thành điện
🔋 Pin | Cung cấp điện cho xe đồ chơi
💡 Bóng đèn | Chiếu sáng
🚲 Xe đạp | Đi lại
🖨️ Máy in 3D | Tạo vật thể từ bản thiết kế
✏️ Bản vẽ phác | Bước đầu của thiết kế`) } },
    { id: 'tv-latthe-tin3', nhom: ['tin3'], ten: 'Máy tính và em', nd: { cap: cap(`
🖱️ | Chuột
⌨️ | Bàn phím
🖥️ | Màn hình
💻 | Máy tính xách tay
📁 | Thư mục
📄 | Tệp
🌐 | Internet
🔒 | Mật khẩu`) } },
    { id: 'tv-latthe-tin4', nhom: ['tin4'], ten: 'Phần cứng và phần mềm', nd: { cap: cap(`
Bàn phím | Phần cứng
Trình duyệt web | Phần mềm
Màn hình | Phần cứng
Phần mềm soạn thảo | Phần mềm
Phím Enter | Xuống dòng
Phím Shift | Gõ chữ hoa
Phím Backspace | Xoá chữ bên trái
Phím cách | Tạo khoảng trống`) } },
    { id: 'tv-latthe-tin5', nhom: ['tin5'], ten: 'Soạn thảo và lập trình', nd: { cap: cap(`
Ctrl + B | Chữ đậm
Ctrl + I | Chữ nghiêng
Ctrl + U | Chữ gạch chân
Ctrl + C | Sao chép
Ctrl + V | Dán
Lặp | Làm lại nhiều lần
Nếu … thì | Rẽ nhánh
Biến | Lưu giá trị thay đổi`) } },
    { id: 'tv-latthe-tin6', nhom: ['tin6'], ten: 'Mạng máy tính và Internet', nd: { cap: cap(`
WWW | Mạng thông tin toàn cầu
Email | Thư điện tử
Trình duyệt | Mở trang web
URL | Địa chỉ trang web
Máy tìm kiếm | Google, Bing
Từ khoá | Từ gõ để tìm kiếm
Wifi | Kết nối không dây
Bit | Đơn vị nhỏ nhất`) } },
    { id: 'tv-latthe-tin7', nhom: ['tin7'], ten: 'Thiết bị, phần mềm, bảng tính', nd: { cap: cap(`
Bàn phím, chuột | Thiết bị vào
Màn hình, loa | Thiết bị ra
Windows | Hệ điều hành
Excel | Bảng tính
PowerPoint | Trình chiếu
=SUM(A1:A5) | Tính tổng
=AVERAGE(A1:A5) | Tính trung bình
Tìm kiếm nhị phân | Dãy đã sắp xếp`) } },
    { id: 'tv-latthe-tin8', nhom: ['tin8'], ten: 'Bảng tính và lập trình', nd: { cap: cap(`
Sắp xếp | Đổi thứ tự các hàng
Lọc | Hiện các hàng thoả điều kiện
Biểu đồ cột | So sánh số liệu
Biểu đồ tròn | Tỉ lệ các phần
Địa chỉ tuyệt đối | $A$1
Biến | Lưu giá trị
Lặp | Thực hiện nhiều lần
Rẽ nhánh | Nếu … thì … nếu không …`) } },
    { id: 'tv-latthe-tin9', nhom: ['tin9'], ten: 'Hàm trong bảng tính', nd: { cap: cap(`
SUM | Tính tổng
COUNT | Đếm ô có số
COUNTIF | Đếm ô thoả điều kiện
SUMIF | Tổng có điều kiện
IF | Chọn theo điều kiện
AVERAGE | Trung bình cộng
MAX | Giá trị lớn nhất
MIN | Giá trị nhỏ nhất`) } },
    { id: 'tv-latthe-scratch', nhom: ['scratch'], ten: 'Nhóm lệnh Scratch', nd: { cap: cap(`
Motion | Chuyển động
Looks | Hiển thị
Sound | Âm thanh
Events | Sự kiện
Control | Điều khiển
Sensing | Cảm biến
Operators | Phép toán
Variables | Biến`) } },
    { id: 'tv-latthe-scratch-dtk23-t1', nhom: ['scratch'], ten: 'Dự án ĐT K23 – Tiết 1: Khởi động', nd: { cap: cap(`
broadcast | Phát thông điệp
when I receive | Khi nhận thông điệp
switch backdrop to | Đổi phông nền
when this sprite clicked | Khi bấm vào nhân vật
show | Hiện nhân vật
hide | Ẩn nhân vật
go to x: y: | Đi tới vị trí x, y
start sound | Phát âm thanh`) } },
    { id: 'tv-latthe-scratch-dtk23-t2', nhom: ['scratch'], ten: 'Dự án ĐT K23 – Tiết 2: Khởi động', nd: { cap: cap(`
ask and wait | Hỏi và đợi trả lời
answer | Câu trả lời
pick random | Chọn số ngẫu nhiên
set … to | Đặt biến bằng
change … by | Thay đổi biến thêm
repeat | Lặp lại`) } },
    { id: 'tv-latthe-scratch-dtk23-t3', nhom: ['scratch'], ten: 'Dự án ĐT K23 – Tiết 3: Khởi động', nd: { cap: cap(`
when key pressed | Khi bấm phím
change x by | Di chuyển ngang
change y by | Di chuyển dọc
forever | Lặp mãi mãi
repeat until | Lặp cho đến khi
touching | Chạm vào
timer | Đồng hồ bấm giờ`) } },
    { id: 'tv-latthe-scratch-dtk23-t4', nhom: ['scratch'], ten: 'Dự án ĐT K23 – Tiết 4: Khởi động', nd: { cap: cap(`
list | Danh sách
add … to | Thêm vào danh sách
item … of | Lấy mục thứ … của danh sách
and | Và (cả hai cùng đúng)
when this sprite clicked | Khi bấm vào nhân vật
wait until | Đợi cho đến khi`) } },
    { id: 'tv-latthe-scratch-dtk23-t5', nhom: ['scratch'], ten: 'Dự án ĐT K23 – Tiết 5: Khởi động', nd: { cap: cap(`
set drag mode draggable | Cho phép kéo thả
mouse down | Chuột đang được bấm
touching mouse-pointer | Chạm con trỏ chuột
not | Không
go to (nhân vật) | Đi tới nhân vật
next costume | Trang phục tiếp theo
broadcast and wait | Phát thông điệp và đợi`) } },
    { id: 'tv-latthe-scratch-dtk23-t6', nhom: ['scratch'], ten: 'Dự án ĐT K23 – Tiết 6: Khởi động', nd: { cap: cap(`
change Tổng sao by Điểm | Cộng điểm vào tổng sao
play sound until done | Phát hết bài nhạc
set volume | Chỉnh âm lượng
forever | Lặp mãi mãi
switch backdrop | Đổi phông nền
broadcast | Phát thông điệp`) } }
  ],
  sapxep: [
    { id: 'tv-sapxep-cn3', nhom: ['cn3'], ten: 'Sử dụng đồ dùng điện', nd: { bai: [
      bai('Sử dụng đèn học', `Đặt đèn ở nơi chắc chắn
Cắm phích điện vào ổ
Bật công tắc
Chỉnh độ cao, hướng chiếu sáng
Học xong tắt đèn`),
      bai('Sử dụng quạt điện', `Đặt quạt chắc chắn, xa tầm tay em nhỏ
Cắm phích điện
Bấm nút chọn tốc độ gió
Bật nút quay nếu cần
Dùng xong tắt quạt, rút phích cắm`),
      bai('Nghe đài (máy thu thanh)', `Bật máy thu thanh
Chọn đài phát
Điều chỉnh âm lượng vừa nghe
Nghe xong tắt máy`)
    ] } },
    { id: 'tv-sapxep-cn4', nhom: ['cn4'], ten: 'Trồng hoa trong chậu', nd: { bai: [
      bai('Trồng cây con trong chậu', `Chuẩn bị chậu có lỗ thoát nước
Cho đất vào khoảng nửa chậu
Đặt cây con vào giữa chậu
Cho thêm đất, ấn nhẹ quanh gốc
Tưới nước nhẹ cho cây`),
      bai('Chăm sóc cây cảnh', `Quan sát cây hằng ngày
Tưới nước khi đất khô
Nhổ cỏ, bỏ lá héo
Bón phân theo hướng dẫn`)
    ] } },
    { id: 'tv-sapxep-cn5', nhom: ['cn5'], ten: 'Thiết kế và sử dụng đồ dùng', nd: { bai: [
      bai('Các bước thiết kế sản phẩm', `Xác định sản phẩm cần làm
Vẽ phác thảo ý tưởng
Chọn vật liệu, dụng cụ
Làm sản phẩm
Kiểm tra và hoàn thiện`),
      bai('Gọi điện bằng điện thoại', `Mở khoá màn hình
Mở ứng dụng Điện thoại
Nhập số cần gọi
Bấm nút gọi
Nói xong bấm kết thúc`),
      bai('Sử dụng tủ lạnh', `Để thức ăn nguội trước khi cất
Cho thức ăn vào hộp có nắp
Xếp đúng ngăn mát hoặc ngăn đá
Đóng kín cửa tủ ngay`)
    ] } },
    { id: 'tv-sapxep-tin3', nhom: ['tin3'], ten: 'Làm việc với máy tính', nd: { bai: [
      bai('Bật máy tính', `Bật công tắc điện
Nhấn nút nguồn trên thân máy
Bật màn hình
Chờ máy khởi động xong`),
      bai('Tạo thư mục mới', `Mở thư mục cần tạo
Nháy chuột phải vào chỗ trống
Chọn New rồi chọn Folder
Gõ tên thư mục
Nhấn Enter`),
      bai('Tắt máy tính', `Lưu bài, đóng phần mềm
Nháy nút Start
Chọn Power
Chọn Shut down`)
    ] } },
    { id: 'tv-sapxep-tin4', nhom: ['tin4'], ten: 'Internet và soạn thảo', nd: { bai: [
      bai('Tìm kiếm thông tin', `Mở trình duyệt
Vào trang tìm kiếm
Gõ từ khoá
Nhấn Enter
Chọn kết quả phù hợp`),
      bai('Soạn và lưu văn bản', `Mở phần mềm soạn thảo
Gõ nội dung
Chỉnh chữ đẹp
Bấm Lưu
Đặt tên tệp rồi bấm Save`)
    ] } },
    { id: 'tv-sapxep-tin5', nhom: ['tin5'], ten: 'Soạn thảo và chương trình', nd: { bai: [
      bai('Chèn hình vào văn bản', `Đặt con trỏ ở chỗ cần chèn
Chọn Insert
Chọn Pictures
Chọn hình rồi bấm Insert
Chỉnh kích thước hình`),
      bai('Thuật toán pha nước cam', `Rửa và bổ cam
Vắt lấy nước cam
Thêm đường, nước
Khuấy đều
Rót ra cốc`),
      bai('Sao chép một đoạn văn', `Bôi đen đoạn văn
Nhấn Ctrl + C
Đặt con trỏ ở chỗ mới
Nhấn Ctrl + V`)
    ] } },
    { id: 'tv-sapxep-tin6', nhom: ['tin6'], ten: 'Thư điện tử và thông tin', nd: { bai: [
      bai('Gửi thư điện tử', `Đăng nhập hộp thư
Bấm Soạn thư
Nhập địa chỉ người nhận
Nhập tiêu đề
Viết nội dung
Bấm Gửi`),
      bai('Các bước xử lí thông tin', `Thu nhận thông tin
Lưu trữ thông tin
Xử lí thông tin
Truyền thông tin`),
      bai('Tạo sơ đồ tư duy', `Viết chủ đề chính ở giữa
Vẽ các nhánh chính
Thêm nhánh con
Thêm màu sắc, hình ảnh`)
    ] } },
    { id: 'tv-sapxep-tin7', nhom: ['tin7'], ten: 'Bảng tính và thuật toán', nd: { bai: [
      bai('Nhập công thức tính tổng', `Chọn ô cần hiện kết quả
Gõ dấu =
Gõ SUM(
Chọn vùng cần tính
Gõ ) rồi nhấn Enter`),
      bai('Tìm kiếm tuần tự', `Xét phần tử đầu tiên
So sánh với giá trị cần tìm
Nếu bằng thì thông báo tìm thấy
Nếu chưa thì xét phần tử tiếp theo
Hết dãy thì thông báo không tìm thấy`)
    ] } },
    { id: 'tv-sapxep-tin8', nhom: ['tin8'], ten: 'Bảng tính nâng cao', nd: { bai: [
      bai('Lọc dữ liệu', `Chọn một ô trong bảng
Chọn Data
Chọn Filter
Bấm mũi tên ở cột cần lọc
Chọn điều kiện rồi bấm OK`),
      bai('Tạo biểu đồ', `Chọn vùng dữ liệu
Chọn Insert
Chọn loại biểu đồ
Thêm tiêu đề biểu đồ
Chỉnh vị trí, kích thước`)
    ] } },
    { id: 'tv-sapxep-tin9', nhom: ['tin9'], ten: 'Hàm và xác thực dữ liệu', nd: { bai: [
      bai('Dùng hàm COUNTIF', `Chọn ô hiện kết quả
Gõ =COUNTIF(
Chọn vùng cần đếm
Gõ dấu phẩy và điều kiện
Gõ ) rồi nhấn Enter`),
      bai('Đặt xác thực dữ liệu', `Chọn vùng ô
Chọn Data
Chọn Data Validation
Chọn kiểu ở mục Allow
Nhập giới hạn rồi bấm OK`),
      bai('Giải quyết vấn đề', `Xác định vấn đề
Thu thập thông tin
Đưa ra giải pháp
Thực hiện giải pháp
Đánh giá kết quả`)
    ] } },
    { id: 'tv-sapxep-scratch', nhom: ['scratch'], ten: 'Làm dự án Scratch', nd: { bai: [
      bai('Tạo trò chơi Hứng trái cây', `Chọn nhân vật và phông nền
Cho trái cây rơi từ trên xuống
Điều khiển cái rổ bằng phím
Cộng điểm khi rổ chạm trái cây
Bấm lá cờ xanh chạy thử`),
      bai('Cho nhân vật đi lại', `Kéo khối “khi bấm vào lá cờ xanh”
Thêm khối “liên tục”
Thêm khối “di chuyển 10 bước”
Thêm khối “nếu chạm cạnh thì bật lại”
Bấm lá cờ xanh`),
      bai('Lưu dự án', `Chọn menu Tệp (File)
Chọn Lưu về máy tính
Đặt tên dự án
Bấm Lưu`)
    ] } }
  ],
  duoihinh: [
    { id: 'tv-duoihinh-cn', nhom: ['cn3', 'cn4', 'cn5'], ten: 'Đuổi hình Công nghệ tiểu học', nd: { cau: [
      { hinh: ['📖', '💡'], dap: 'Đèn học', goiy: 'Bật lên khi em học bài buổi tối' },
      { hinh: ['🌬️', '⚡'], dap: 'Quạt điện', goiy: 'Làm mát khi trời nóng' },
      { hinh: ['🧊', '🏠'], dap: 'Tủ lạnh', goiy: 'Bảo quản thức ăn' },
      { hinh: ['🌸', '🪴'], dap: 'Chậu hoa', goiy: 'Trồng hoa ở ban công' },
      { hinh: ['☀️', '🔋'], dap: 'Pin mặt trời', goiy: 'Biến ánh sáng thành điện' },
      { hinh: ['📻', '🎵'], dap: 'Máy thu thanh', goiy: 'Còn gọi là cái đài' },
      { hinh: ['✏️', '📐'], dap: 'Thiết kế', goiy: 'Vẽ phác thảo trước khi làm sản phẩm' },
      { hinh: ['🚗', '🔋'], dap: 'Xe điện', goiy: 'Chạy bằng pin, không cần xăng' }
    ] } },
    { id: 'tv-duoihinh-thcs', nhom: ['tin6', 'tin7', 'tin8', 'tin9'], ten: 'Đuổi hình Tin học THCS', nd: { cau: [
      { hinh: ['🕸️', '🌍'], dap: 'Mạng toàn cầu', goiy: 'World Wide Web' },
      { hinh: ['📊', '📈'], dap: 'Biểu đồ', goiy: 'Vẽ từ số liệu bảng tính' },
      { hinh: ['🔢', '📋'], dap: 'Bảng tính', goiy: 'Excel' },
      { hinh: ['🧠', '🗺️'], dap: 'Sơ đồ tư duy', goiy: 'Chủ đề ở giữa, nhánh toả ra' },
      { hinh: ['🔍', '🔑'], dap: 'Từ khoá', goiy: 'Gõ vào máy tìm kiếm' },
      { hinh: ['🪜', '🧮'], dap: 'Thuật toán', goiy: 'Các bước giải bài toán' },
      { hinh: ['🦠', '🛡️'], dap: 'Phần mềm diệt virus', goiy: 'Bảo vệ máy tính' },
      { hinh: ['👥', '🌐'], dap: 'Mạng xã hội', goiy: 'Facebook, Zalo…' },
      { hinh: ['0️⃣', '1️⃣'], dap: 'Nhị phân', goiy: 'Máy tính dùng hai chữ số' }
    ] } },
    { id: 'tv-duoihinh-scratch', nhom: ['scratch'], ten: 'Đuổi hình Scratch', nd: { cau: [
      { hinh: ['🐱', '🎭'], dap: 'Nhân vật', goiy: 'Sprite' },
      { hinh: ['🎪', '🖼️'], dap: 'Sân khấu', goiy: 'Nơi nhân vật hoạt động' },
      { hinh: ['🏳️', '🟢'], dap: 'Lá cờ xanh', goiy: 'Bấm để chạy chương trình' },
      { hinh: ['🔁', '♾️'], dap: 'Liên tục', goiy: 'Khối lặp mãi mãi' },
      { hinh: ['👗', '🐱'], dap: 'Trang phục', goiy: 'Costume' },
      { hinh: ['✉️', '📢'], dap: 'Phát tin', goiy: 'Broadcast' },
      { hinh: ['🖊️', '📏'], dap: 'Bút vẽ', goiy: 'Nhóm lệnh Pen' },
      { hinh: ['🐑', '🐑'], dap: 'Bản sao', goiy: 'Clone' }
    ] } }
  ],
  bienmat: [
    { id: 'tv-bienmat-cn', nhom: ['cn3', 'cn4', 'cn5'], ten: 'Đồ dùng trong nhà', nd: { hinh: ['💡', '🌀', '📻', '📺', '🧊', '📱', '🔌', '🔋', '🪴', '🌷', '🌻', '🧹', '🪣', '🧺', '🍳', '⏰', '🚲', '🧸', '✂️', '📏'] } },
    { id: 'tv-bienmat-scratch', nhom: ['scratch'], ten: 'Nhân vật Scratch', nd: { hinh: ['🐱', '🐶', '🐸', '🐵', '🦊', '🐧', '🐟', '🦋', '🐝', '🦖', '🍎', '🍌', '⚽', '🎈', '⭐', '🚀', '🏳️', '🥁', '🎸', '👻'] } }
  ]
};
