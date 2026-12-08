// Kho làm sẵn – chủ đề Tin học. Mỗi trò: danh sách bộ { id, ten, nd }.
// Cô muốn thêm bộ riêng thì bấm "Soạn bộ mới" trên trang (không cần sửa tệp này).
const ds = (s) => s.trim().split('\n').map(d => d.split('|').map(x => x.trim()));
export const KHO = {
  nghieng: [
    { id: 'san-nghieng-1', nhom: ['tin3', 'tin4', 'tin5'], ten: 'Thiết bị máy tính (Khối 3–5)', nd: { cau: ds(`
Thiết bị nào dùng để gõ chữ vào máy tính? | Bàn phím | Loa
Thiết bị nào dùng để nghe âm thanh riêng? | Tai nghe | Chuột
Bộ phận nào hiện hình ảnh, chữ cho em xem? | Màn hình | Bàn phím
Thiết bị nào in bài ra giấy? | Máy in | Webcam
Thiết bị nào điều khiển con trỏ trên màn hình? | Chuột | Micro
Thiết bị nào thu giọng nói của em? | Micro | Máy in
Thiết bị nào quay hình em khi học trực tuyến? | Webcam | Loa
Bộ phận nào được ví như “bộ não” của máy tính? | Bộ xử lí (CPU) | Màn hình
Muốn bật máy tính, em nhấn nút nào? | Nút nguồn | Phím cách
Phím dài nhất trên bàn phím là phím nào? | Phím cách | Phím Enter`).map(([hoi, dung, sai]) => ({ hoi, dung, sai })) } },
    { id: 'san-nghieng-2', nhom: ['tin3', 'tin4', 'tin5', 'tin6'], ten: 'Em an toàn trên mạng', nd: { cau: ds(`
Người lạ trên mạng hỏi địa chỉ nhà em. Em làm gì? | Không trả lời, báo bố mẹ | Gửi ngay cho người đó
Mật khẩu nào mạnh hơn? | Hoa@2026xanh | 123456
Có nên cho bạn thân biết mật khẩu của em? | Không nên | Có, vì là bạn thân
Em nhận tin nhắn “Bạn đã trúng thưởng, bấm vào đây”. Em làm gì? | Bỏ qua, không bấm | Bấm vào để nhận quà
Em thấy nội dung đáng sợ trên mạng. Em làm gì? | Tắt đi và kể với người lớn | Xem tiếp một mình
Dùng xong máy tính chung ở phòng máy, em làm gì? | Đăng xuất tài khoản | Để nguyên cho bạn sau dùng
Ngồi máy tính bao lâu thì nên nghỉ cho mắt? | Khoảng 30–45 phút | Chơi liền 3 giờ
Mắt em nên cách màn hình khoảng bao xa? | 50–80 cm | Khoảng 10 cm
Em muốn tải trò chơi về máy. Em làm thế nào? | Hỏi người lớn, tải ở trang chính thức | Tải ở bất kì trang nào
Bạn em bị chê bai, bắt nạt trên mạng. Em làm gì? | Báo thầy cô, bố mẹ | Im lặng, coi như không biết`).map(([hoi, dung, sai]) => ({ hoi, dung, sai })) } },
    { id: 'san-nghieng-3', nhom: ['tin6', 'tin7', 'tin8', 'tin9'], ten: 'Đúng hay Sai? (Khối 6–9)', nd: { giuViTri: true, cau: ds(`
1 byte bằng 8 bit. | Đúng
Bộ nhớ RAM vẫn giữ dữ liệu khi tắt máy. | Sai
Hàm SUM dùng để tính tổng. | Đúng
Thuật toán là dãy các bước để giải quyết một bài toán. | Đúng
Địa chỉ ô B3 nghĩa là cột 3, hàng B. | Sai
Hàm COUNTIF đếm các ô thoả mãn một điều kiện. | Đúng
Virus máy tính chỉ lây qua USB. | Sai
Công thức trong bảng tính bắt đầu bằng dấu =. | Đúng
1 KB bằng 1000 MB. | Sai
Thư điện tử có thể gửi kèm tệp. | Đúng`).map(([hoi, d]) => ({ hoi, dung: d, sai: d === 'Đúng' ? 'Sai' : 'Đúng' })) } }
  ],
  timtu: [
    { id: 'san-timtu-1', nhom: ['tin3', 'tin4', 'tin5'], ten: 'Thiết bị máy tính', nd: { tu: ['Chuột', 'Bàn phím', 'Màn hình', 'Loa', 'Máy in', 'Webcam', 'Tai nghe', 'Micro', 'CPU', 'USB'] } },
    { id: 'san-timtu-2', nhom: ['tin4', 'tin5', 'tin6'], ten: 'Internet và thư điện tử', nd: { tu: ['Internet', 'Web', 'Email', 'Trình duyệt', 'Mật khẩu', 'Tìm kiếm', 'Wifi', 'Liên kết', 'Tài khoản', 'Trang chủ'] } },
    { id: 'san-timtu-3', nhom: ['scratch', 'tin4', 'tin5'], ten: 'Lập trình Scratch', nd: { tu: ['Scratch', 'Nhân vật', 'Sân khấu', 'Khối lệnh', 'Lặp', 'Biến', 'Sự kiện', 'Trang phục', 'Phông nền', 'Lá cờ'] } },
    { id: 'san-timtu-4', nhom: ['tin7', 'tin8', 'tin9'], ten: 'Bảng tính (Khối 7–9)', nd: { tu: ['Ô tính', 'Cột', 'Hàng', 'Công thức', 'Hàm', 'SUM', 'COUNTIF', 'Biểu đồ', 'Sắp xếp', 'Lọc'] } }
  ],
  ochu: [
    { id: 'san-ochu-1', nhom: ['tin4', 'tin5', 'tin6'], ten: 'Từ khoá: INTERNET', nd: { khoa: 'INTERNET', hang: ds(`
Thiết bị dùng để in bài ra giấy | Máy in
Thiết bị dùng để gõ chữ, số vào máy tính | Bàn phím
Tên phần mềm lập trình có chú mèo màu cam | Scratch
Thư điện tử còn gọi là gì? | Email
Phần mềm dùng để mở trang web gọi là trình … | Trình duyệt
Muốn bật máy tính, em nhấn nút … | Nguồn
Trang … là nơi đăng thông tin trên Internet | Web
Thiết bị điều khiển con trỏ trên màn hình | Chuột`).map(([hoi, dap]) => ({ hoi, dap })) } },
    { id: 'san-ochu-2', nhom: ['tin3', 'tin4', 'tin5', 'tin6'], ten: 'Từ khoá: MẬT KHẨU', nd: { khoa: 'MẬT KHẨU', hang: ds(`
Bộ phận hiện hình ảnh, chữ cho em xem | Màn hình
Không chia sẻ thông tin cá nhân với người … | Lạ
Gặp nội dung xấu trên mạng, em báo ngay cho ai ở trường? | Thầy cô
Trên mạng xã hội, em chỉ … với người quen ngoài đời | Kết bạn
Em nên dùng Internet để … và giải trí lành mạnh | Học tập
Dùng xong máy tính chung, em cần … tài khoản | Đăng xuất
Phần mềm độc hại có thể lây lan giữa các máy tính | Vi rút`).map(([hoi, dap]) => ({ hoi, dap })) } },
    { id: 'san-ochu-3', nhom: ['tin5', 'tin6', 'tin7', 'tin8', 'scratch'], ten: 'Từ khoá: LẬP TRÌNH', nd: { khoa: 'LẬP TRÌNH', hang: ds(`
Khối lệnh này giúp thực hiện một việc nhiều lần | Lặp
Nơi các nhân vật Scratch hoạt động | Sân khấu
Thiết bị dùng để gõ chữ, số vào máy tính | Bàn phím
Các bước giải quyết bài toán theo thứ tự gọi là thuật … | Toán
Cấu trúc “Nếu … thì …” gọi là cấu trúc gì? | Rẽ nhánh
Đại lượng lưu giá trị có thể thay đổi khi chương trình chạy | Biến
Đối tượng thực hiện các lệnh trong Scratch | Nhân vật
Scratch ghép các … lại thành chương trình | Khối lệnh`).map(([hoi, dap]) => ({ hoi, dap })) } }
  ],
  duoihinh: [
    { id: 'san-duoihinh-1', nhom: ['tin3', 'tin4', 'tin5'], ten: 'Đuổi hình bắt chữ Tin học', nd: { cau: [
      { hinh: ['🐭', '💻'], dap: 'Chuột máy tính', goiy: 'Thiết bị điều khiển con trỏ' },
      { hinh: ['⚡', '✉️'], dap: 'Thư điện tử', goiy: 'Gửi thư qua Internet' },
      { hinh: ['👂', '🎵'], dap: 'Tai nghe', goiy: 'Đeo lên đầu để nghe' },
      { hinh: ['🔒', '🔤'], dap: 'Mật khẩu', goiy: 'Giữ bí mật, không cho ai biết' },
      { hinh: ['🦠', '💻'], dap: 'Vi rút máy tính', goiy: 'Phần mềm độc hại' },
      { hinh: ['🧠', '🤖'], dap: 'Trí tuệ nhân tạo', goiy: 'Máy móc biết “suy nghĩ”' },
      { hinh: ['🏠', '🌐'], dap: 'Trang chủ', goiy: 'Trang đầu tiên của một trang web' },
      { hinh: ['✂️', '📋'], dap: 'Cắt dán', goiy: 'Ctrl + X rồi Ctrl + V' },
      { hinh: ['🔍', '🌐'], dap: 'Tìm kiếm', goiy: 'Việc em làm trên Google' },
      { hinh: ['🪟', '💻'], dap: 'Cửa sổ', goiy: 'Mỗi phần mềm mở ra một …' },
      { hinh: ['☁️', '💾'], dap: 'Lưu trữ đám mây', goiy: 'Cất tệp trên Internet' },
      { hinh: ['🐱', '🧩'], dap: 'Scratch', goiy: 'Phần mềm lập trình kéo thả' },
      { hinh: ['🔁', '🧱'], dap: 'Khối lặp', goiy: 'Lệnh làm đi làm lại' },
      { hinh: ['📁', '📄'], dap: 'Thư mục', goiy: 'Chiếc “hộp” chứa các tệp' }
    ] } }
  ],
  latthe: [
    { id: 'san-latthe-1', nhom: ['tin3', 'tin4', 'tin5'], ten: 'Thiết bị máy tính', nd: { cap: ds(`
🖱️ | Chuột
⌨️ | Bàn phím
🖥️ | Màn hình
🖨️ | Máy in
🔊 | Loa
🎧 | Tai nghe
📷 | Webcam
🎤 | Micro
💾 | Đĩa lưu dữ liệu
🔌 | Dây nguồn`).map(([a, b]) => ({ a, b })) } },
    { id: 'san-latthe-2', nhom: ['tin4', 'tin5', 'tin6', 'tin7'], ten: 'Phím tắt hay dùng', nd: { cap: ds(`
Ctrl + C | Sao chép
Ctrl + V | Dán
Ctrl + X | Cắt
Ctrl + Z | Hoàn tác
Ctrl + S | Lưu
Ctrl + A | Chọn tất cả
Ctrl + P | In
Ctrl + F | Tìm kiếm`).map(([a, b]) => ({ a, b })) } },
    { id: 'san-latthe-3', nhom: ['tin6', 'tin7', 'tin8', 'tin9'], ten: 'Đơn vị dung lượng (Khối 6–9)', nd: { cap: ds(`
1 Byte | 8 bit
1 KB | 1024 Byte
1 MB | 1024 KB
1 GB | 1024 MB
1 TB | 1024 GB
Bit | Đơn vị nhỏ nhất`).map(([a, b]) => ({ a, b })) } }
  ],
  sapxep: [
    { id: 'san-sapxep-1', nhom: ['tin3', 'tin4', 'tin5'], ten: 'Bật, tắt máy tính và tìm kiếm', nd: { bai: [
      { ten: 'Bật máy tính', buoc: ['Bật công tắc ổ cắm điện', 'Nhấn nút nguồn trên thân máy', 'Bật màn hình', 'Chờ máy khởi động xong', 'Đăng nhập tài khoản'] },
      { ten: 'Tắt máy tính đúng cách', buoc: ['Lưu bài đang làm', 'Đóng các phần mềm', 'Bấm nút Start', 'Chọn Power rồi Shut down', 'Chờ máy tắt hẳn rồi tắt màn hình'] },
      { ten: 'Tìm thông tin trên Internet', buoc: ['Mở trình duyệt', 'Vào trang tìm kiếm Google', 'Gõ từ khoá cần tìm', 'Nhấn Enter', 'Chọn kết quả phù hợp', 'Đọc và ghi lại thông tin'] },
      { ten: 'Gửi thư điện tử', buoc: ['Đăng nhập hộp thư', 'Bấm Soạn thư', 'Nhập địa chỉ người nhận', 'Nhập tiêu đề thư', 'Viết nội dung thư', 'Bấm Gửi'] },
      { ten: 'Làm chương trình Scratch', buoc: ['Chọn nhân vật', 'Kéo khối “Khi bấm vào lá cờ xanh”', 'Ghép khối lệnh di chuyển', 'Bấm lá cờ xanh để chạy thử', 'Lưu dự án về máy'] }
    ] } }
  ],
  matthu: [
    { id: 'san-matthu-1', nhom: ['tin3', 'tin4', 'tin5', 'tin6'], ten: 'Thiết bị và phần mềm', nd: { tu: ds(`
Chuột | Thiết bị điều khiển con trỏ
Màn hình | Nơi hiện hình ảnh, chữ
Bàn phím | Dùng để gõ chữ
Máy in | In bài ra giấy
Loa | Phát ra âm thanh
Scratch | Phần mềm lập trình có chú mèo
Internet | Mạng kết nối cả thế giới
Mật khẩu | Giữ bí mật, không cho ai biết`).map(([tu, goiy]) => ({ tu, goiy })) } }
  ],
  bienmat: [
    { id: 'san-bienmat-1', nhom: ['tin3', 'tin4', 'tin5', 'tin6', 'tin7', 'tin8', 'tin9'], ten: 'Đồ dùng Tin học', nd: { hinh: ['🖥️', '💻', '🖱️', '⌨️', '🖨️', '🎧', '📷', '🎤', '💾', '🔋', '🔌', '📱', '⌚', '📡', '🕹️', '🔊', '💡', '📁', '🔒', '🤖'] } }
  ],
  cobao: [
    { id: 'san-cobao-1', nhom: ['tatca'], ten: 'Lệnh vận động tại chỗ', nd: { lenh: [
      'Giơ tay trái lên', 'Giơ tay phải lên', 'Giơ cả hai tay lên cao', 'Vỗ tay 2 cái', 'Vỗ tay 3 cái', 'Chạm tay vào mũi', 'Chạm tay vào tai',
      'Nháy mắt một cái', 'Gật đầu', 'Lắc đầu', 'Đứng lên', 'Ngồi xuống', 'Xoay cổ tay', 'Khoanh tay lên bàn', 'Làm động tác gõ bàn phím',
      'Làm động tác bấm chuột', 'Cười thật tươi', 'Ôm vai mình', 'Chỉ tay lên trần nhà', 'Giả làm robot đi 2 bước', 'Đặt tay lên đầu', 'Giơ ngón cái khen bạn bên cạnh'] } }
  ]
};
