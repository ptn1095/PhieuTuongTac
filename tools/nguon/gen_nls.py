"""Sinh 2 phiếu đánh giá năng lực số (Miền 3 – Sáng tạo nội dung số) cho lớp 3 và lớp 5.

Căn cứ: Rubric NLS Miền 3 – Tin học (cấp Tiểu học & THCS) của tổ, Thông tư 02/2025/TT-BGDĐT.
  Lớp 1–3: Bậc 1 (Cơ bản 1) là mức yêu cầu, Bậc 2 là vượt yêu cầu.
  Lớp 4–5: Bậc 2 (Cơ bản 2) là mức yêu cầu, Bậc 3 là vượt yêu cầu.
Mỗi phiếu 8 bài × 5 câu: Bài 1–4 = nhóm CHUẨN (3.1, 3.2, 3.3, 3.4), Bài 5–8 = nhóm VƯỢT (3.1…3.4).
Quy tắc chấm (duyệt từ bậc cao xuống, đạt ≥ 80% yêu cầu thì ghi nhận bậc): xem QUY_TAC bên dưới.

Chạy:  python3 tools/nguon/gen_nls.py [đường-dẫn-ghi-bảng-ánh-xạ.json]
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from scratch_svg import *  # noqa

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
GUI = 'https://script.google.com/macros/s/AKfycbypoQt_uqRBGqN9N-EfLDGdsMPrirkGAQLlFwRTlot7tpruG2jivFKT6U3pbA2LuQV00Q/exec'
NGAY = '2026-12-01'

# ---------- khối lệnh hay dùng ----------
FLAG = hat('events', 'when', I('flag'), 'clicked')
def KEY(k): return hat('events', 'when', D(k), 'key pressed')
def SAY(t): return stack('looks', 'say', T(t))
def SAYS(t, s): return stack('looks', 'say', T(t), 'for', N(s), 'seconds')
def MOVE(n): return stack('motion', 'move', N(n), 'steps')
def TURN(n): return stack('motion', 'turn', I('cw'), N(n), 'degrees')
def WAIT(n): return stack('control', 'wait', N(n), 'seconds')
def SOUND(s): return stack('sound', 'start sound', D(s))
NEXTC = stack('looks', 'next costume')
NEXTB = stack('looks', 'next backdrop')
def CX(n): return stack('motion', 'change x by', N(n))
def CY(n): return stack('motion', 'change y by', N(n))
def GOTO(x, y): return stack('motion', 'go to x:', N(x), 'y:', N(y))
def CHG(v, n): return stack('variables', 'change', D(v), 'by', N(n))
def SETV(v, n): return stack('variables', 'set', D(v), 'to', N(n))
def s(o): return svg(o)

# ---------- sơ đồ khối (lớp 5) ----------
def so_do_khoi():
    f = "font-family:Arial,sans-serif;font-size:15px"
    o = lambda x, y, w, t, c='#E8F5E1', b='#65B843': (
        f'<rect x="{x-w/2}" y="{y-17}" width="{w}" height="34" rx="17" fill="{c}" stroke="{b}" stroke-width="2"/>'
        f'<text x="{x}" y="{y}" text-anchor="middle" dominant-baseline="central" style="{f}">{t}</text>')
    r = lambda x, y, w, t: (
        f'<polygon points="{x-w/2+12},{y-17} {x+w/2+12},{y-17} {x+w/2-12},{y+17} {x-w/2-12},{y+17}" fill="#E3F2FC" stroke="#168DCE" stroke-width="2"/>'
        f'<text x="{x}" y="{y}" text-anchor="middle" dominant-baseline="central" style="{f}">{t}</text>')
    hcn = lambda x, y, w, t: (
        f'<rect x="{x-w/2}" y="{y-17}" width="{w}" height="34" fill="#FFF3E6" stroke="#F28C28" stroke-width="2"/>'
        f'<text x="{x}" y="{y}" text-anchor="middle" dominant-baseline="central" style="{f}">{t}</text>')
    mt = lambda pts: f'<polyline points="{pts}" fill="none" stroke="#444" stroke-width="2" marker-end="url(#mt)"/>'
    lb = lambda x, y, t: f'<text x="{x}" y="{y}" text-anchor="middle" style="{f};font-weight:bold;fill:#444">{t}</text>'
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="440" height="330" viewBox="0 0 440 330" style="max-width:100%">'
            '<defs><marker id="mt" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#444"/></marker></defs>'
            + o(220, 22, 120, 'Bắt đầu') + mt('220,39 220,62')
            + r(220, 80, 170, 'Nhập tuổi của em') + mt('220,97 220,122')
            + '<polygon points="220,122 320,160 220,198 120,160" fill="#FFF9DB" stroke="#E0B000" stroke-width="2"/>'
            + f'<text x="220" y="160" text-anchor="middle" dominant-baseline="central" style="{f}">Tuổi ≥ 6 ?</text>'
            + mt('120,160 70,160 70,222') + lb(95, 152, 'Sai') + hcn(70, 240, 120, 'Học mẫu giáo')
            + mt('320,160 370,160 370,222') + lb(345, 152, 'Đúng') + hcn(370, 240, 120, 'Vào lớp 1')
            + mt('70,257 70,290 158,290') + mt('370,257 370,290 282,290')
            + o(220, 290, 120, 'Kết thúc') + '</svg>')

# ---------- dựng câu hỏi ----------
def ab(text, dung, *sai, cot=None):
    lc = [dung, *sai]
    if cot is None:
        if any(x.startswith('<svg') for x in lc):
            cot = 2
        else:
            m = max(len(x) for x in lc)
            cot = 4 if m <= 14 else (2 if m <= 34 else 1)
    return {'text': text, 'lc': lc, 'da': dung, 'cot': cot}

def ds(text, dung):
    return {'text': text, 'da': 'Đ' if dung else 'S'}

def bai(loai, yc, nang_luc, bac, nhom, chi_bao, cau):
    return {'loai': loai, 'yc': yc, 'cau': cau, '_nl': nang_luc, '_bac': bac, '_nhom': nhom, '_cb': chi_bao}

NL_TEN = {'3.1': 'Phát triển nội dung số', '3.2': 'Tích hợp và tạo lập lại nội dung số',
          '3.3': 'Thực thi bản quyền và giấy phép', '3.4': 'Lập trình'}

# ======================================================================
#                               LỚP 3
# ======================================================================
L3 = [
 bai('abcd', '<b>Em tạo nội dung số.</b> Chọn đáp án đúng.', '3.1', 1, 'Chuẩn',
     'Xác định được cách tạo và chỉnh sửa nội dung đơn giản (nhân vật, hình nền, lời nói, trang phục) theo mẫu, có hướng dẫn; biết lưu sản phẩm.', [
  ab('Trong Scratch, muốn thêm một <b>nhân vật</b> có sẵn trong thư viện, em bấm vào nút nào?',
     'Chọn một nhân vật (Choose a Sprite)', 'Chọn hình nền (Choose a Backdrop)', 'Nút lá cờ xanh', 'Nút tròn màu đỏ (dừng)'),
  ab('Muốn đổi <b>hình nền</b> sân khấu thành bãi biển, em làm thế nào?',
     'Bấm Chọn hình nền (Choose a Backdrop) rồi chọn hình bãi biển', 'Mở thẻ Âm thanh (Sounds) rồi chọn bài hát',
     'Kéo nhân vật ra khỏi sân khấu', 'Bấm lá cờ xanh thật nhiều lần'),
  ab('Khối lệnh nào làm nhân vật <b>nói</b> “Xin chào!”?',
     s(SAY('Xin chào!')), s(MOVE(10)), s(SOUND('Meow')), s(WAIT(1))),
  ab('Em muốn tô lại màu áo cho nhân vật Mèo. Em mở thẻ nào?',
     'Thẻ Trang phục (Costumes)', 'Thẻ Âm thanh (Sounds)', 'Thẻ Mã (Code)', 'Nút Chọn hình nền'),
  ab('Làm xong dự án, để <b>lưu</b> dự án vào máy tính em chọn:',
     'Tệp (File) → Lưu về máy tính (Save to your computer)', 'Tệp (File) → Mới (New)',
     'Bấm nút tròn màu đỏ (dừng)', 'Tắt máy tính luôn'),
 ]),
 bai('abcd', '<b>Em ghép hình ảnh, âm thanh.</b> Chọn đáp án đúng.', '3.2', 1, 'Chuẩn',
     'Ghép được hình ảnh, âm thanh, lời nói đơn giản thành sản phẩm theo hướng dẫn; phân biệt nội dung được chỉnh sửa và không được chỉnh sửa.', [
  ab('Muốn chọn thêm một <b>âm thanh mới</b> từ thư viện cho nhân vật, em mở thẻ nào?',
     'Thẻ Âm thanh (Sounds)', 'Thẻ Trang phục (Costumes)', 'Nút Chọn hình nền', 'Nút lá cờ xanh'),
  ab('Khối lệnh nào làm <b>phát âm thanh</b>?',
     s(SOUND('Meow')), s(SAY('Meow')), s(NEXTC), s(MOVE(10))),
  ab('Em làm thiệp chúc mừng sinh nhật bạn trong Scratch. Cách ghép nào <b>đầy đủ</b> nhất?',
     'Hình nền bánh kem + nhân vật nói lời chúc + bản nhạc vui', 'Chỉ có hình nền màu trắng',
     'Chỉ có một âm thanh, không có hình', 'Chỉ có nhân vật đứng yên, không có lời chúc'),
  ab('Nội dung nào em <b>được</b> tự chỉnh sửa?',
     'Dự án Scratch do chính em làm ra', 'Phim hoạt hình của người khác trên Internet',
     'Bài làm trong máy của bạn ngồi bên cạnh', 'Ảnh trong tài khoản của bạn khác'),
  ab('Muốn khi bấm lá cờ xanh, nhân vật <b>vừa kêu “meo” vừa nói</b> “Xin chào!”, em chọn chương trình nào?',
     s(script(FLAG, SOUND('Meow'), SAY('Xin chào!'))), s(script(FLAG, MOVE(10))),
     s(script(FLAG, NEXTB)), s(script(FLAG, WAIT(1)))),
 ]),
 bai('ds', '<b>Em tôn trọng sản phẩm của người khác.</b> Mỗi câu sau đúng hay sai?', '3.3', 1, 'Chuẩn',
     'Tìm được tên tác giả trên sản phẩm số khi được hướng dẫn; biết ghi tên mình lên sản phẩm; biết nội dung trên Internet không hoàn toàn miễn phí, không sao chép tệp của bạn khi chưa được phép.', [
  ds('Muốn biết ai làm ra một dự án Scratch trên mạng, em xem <b>tên tác giả</b> ghi ở trang của dự án.', True),
  ds('Mọi thứ trên Internet đều miễn phí, em lấy về dùng thế nào cũng được.', False),
  ds('Em ghi tên mình vào sản phẩm (ví dụ: trên hình nền hoặc tên tệp) để cho biết em là tác giả.', True),
  ds('Bạn đi vắng, em mở máy của bạn và chép dự án của bạn về làm bài của mình.', False),
  ds('Muốn dùng hình vẽ của bạn trong dự án của em, em cần hỏi và được bạn đồng ý.', True),
 ]),
 bai('abcd', '<b>Em sắp xếp các bước.</b> Chọn đáp án đúng.', '3.4', 1, 'Chuẩn',
     'Nhận ra trình tự các bước thực hiện công việc, biết chia việc lớn thành việc nhỏ; liệt kê/ghép được các bước (khối lệnh) đơn giản để máy tính thực hiện theo mẫu.', [
  ab('Khối lệnh nào thường đặt <b>đầu tiên</b> để chương trình chạy khi bấm lá cờ xanh?',
     s(FLAG), s(MOVE(10)), s(SAY('Hello!')), s(WAIT(1))),
  ab('Thứ tự <b>đúng</b> khi làm bài trên máy tính là:',
     'Mở phần mềm → Làm bài → Lưu tệp → Đóng phần mềm', 'Mở phần mềm → Đóng phần mềm → Làm bài → Lưu tệp',
     'Làm bài → Mở phần mềm → Đóng phần mềm → Lưu tệp', 'Lưu tệp → Làm bài → Mở phần mềm → Đóng phần mềm'),
  ab('Mèo cần <b>đi 10 bước rồi mới nói</b> “Xin chào!”. Chương trình nào đúng thứ tự?',
     s(script(FLAG, MOVE(10), SAY('Xin chào!'))), s(script(FLAG, SAY('Xin chào!'), MOVE(10))),
     s(script(FLAG, MOVE(10))), s(script(FLAG, SAY('Xin chào!')))),
  ab('Việc lớn “Làm thiệp chúc mừng trên Scratch” được chia thành các việc nhỏ. Việc nào <b>không</b> thuộc việc làm thiệp?',
     'Mở trò chơi khác trên mạng để chơi', 'Chọn hình nền cho thiệp', 'Thêm nhân vật vào thiệp', 'Ghép khối lệnh để nhân vật nói lời chúc'),
  ab('Khối lệnh ' + s(WAIT(1)) + ' dùng để làm gì?',
     'Chờ 1 giây rồi mới chạy lệnh tiếp theo', 'Cho nhân vật đi 1 bước', 'Dừng hẳn chương trình', 'Đổi sang hình nền số 1'),
 ]),
 bai('abcd', '<b>Em tự sáng tạo.</b> Chọn đáp án đúng.', '3.1', 2, 'Vượt',
     'Tự chọn được cách thể hiện bản thân qua sản phẩm số đơn giản (chọn hình nền, nhân vật, lời nói hợp ý tưởng), tự chỉnh sửa và hoàn thiện nội dung mà không cần mẫu.', [
  ab('Em làm dự án Scratch giới thiệu sở thích <b>đá bóng</b> của em. Cách nào thể hiện rõ nhất?',
     'Hình nền sân bóng, nhân vật có quả bóng nói “Tớ thích đá bóng!”', 'Hình nền vũ trụ, nhân vật con cá đứng yên',
     'Chỉ có sân khấu trắng, không có gì', 'Hình nền sân bóng, nhân vật nói “Tớ thích vẽ tranh!”'),
  ab('Lời nói của nhân vật bị gõ thiếu chữ, khó hiểu. Em <b>tự sửa</b> thế nào?',
     'Bấm vào ô chữ trong khối nói (say) và gõ lại câu cho đúng', 'Xóa cả dự án rồi làm lại từ đầu',
     'Đổi sang hình nền khác', 'Bấm lá cờ xanh nhiều lần cho đến khi đúng'),
  ab('Muốn nhân vật trông như <b>đang bước đi</b>, em chọn chương trình nào?',
     s(script(FLAG, repeat(10, MOVE(10), NEXTC, WAIT(0.2)))), s(script(FLAG, repeat(10, NEXTB, WAIT(0.2)))),
     s(script(FLAG, repeat(10, SOUND('Meow')))), s(script(FLAG, SAY('Đi nào!')))),
  ab('Em muốn vẽ thêm một <b>chiếc mũ</b> cho nhân vật Mèo của mình. Em làm gì?',
     'Mở thẻ Trang phục (Costumes), dùng công cụ vẽ để vẽ thêm mũ', 'Chọn một hình nền mới có mũ',
     'Thêm âm thanh “mũ” trong thẻ Âm thanh', 'Kéo thêm khối “move 10 steps”'),
  ab('Em muốn gửi dự án của mình cho cô xem trên máy khác. Em làm gì?',
     'Lưu dự án về máy thành tệp (.sb3) rồi nộp tệp cho cô', 'Bấm nút tròn màu đỏ rồi tắt máy',
     'Đóng Scratch mà không lưu', 'Xóa dự án cho gọn máy'),
 ]),
 bai('abcd', '<b>Em làm mới sản phẩm theo ý mình.</b> Chọn đáp án đúng.', '3.2', 2, 'Vượt',
     'Chọn được cách sửa đổi, thêm bớt các phần đơn giản (nhân vật, trang phục, âm thanh, lời nói) để tạo sản phẩm mới theo ý tưởng riêng; biết tổng hợp ý từ 2–3 nguồn và nói lại bằng lời của mình.', [
  ab('Em muốn biến trò chơi “Hứng trái cây” thành “<b>Hứng ngôi sao</b>”. Cách nào hợp lý nhất?',
     'Giữ các khối lệnh, đổi trang phục trái cây thành ngôi sao, đổi hình nền bầu trời đêm', 'Xóa hết rồi làm lại từ đầu',
     'Chỉ đổi tên tệp thành “Hứng ngôi sao”', 'Chỉ bấm lá cờ xanh rồi đọc tên mới'),
  ab('Trong dự án “Mê cung”, em muốn có <b>tiếng reo</b> khi nhân vật về đích. Em thêm khối nào?',
     s(SOUND('Cheer')), s(MOVE(10)), s(TURN(15)), s(WAIT(1))),
  ab('Em làm thiệp “Ngày Nhà giáo”. Em có ảnh bông hoa, một bản nhạc và lời chúc tự viết. Cách nào tạo ra sản phẩm <b>mới của riêng em</b>?',
     'Ghép ảnh hoa làm hình nền, nhân vật nói lời chúc em tự viết, phát bản nhạc', 'Chép nguyên tấm thiệp của bạn',
     'Chỉ chép một lời chúc trên mạng', 'Chỉ phát bản nhạc, không có hình'),
  ab('Em tìm hiểu về con mèo từ 2 trang sách và 1 trang web để làm dự án giới thiệu. Em làm thế nào?',
     'Ghi lại ý chính từ các nguồn, rồi viết lại bằng lời của em cho nhân vật nói', 'Chép nguyên một đoạn rất dài trên trang web',
     'Chỉ đọc một nguồn, bỏ qua các nguồn khác', 'Không cần đọc, tự nghĩ ra cho nhanh'),
  ab('Dự án “Hello Friend” của em có Mèo chào Gấu. Muốn có thêm <b>bạn Thỏ</b> cùng chào, cách làm hợp lý nhất?',
     'Thêm nhân vật Thỏ, kéo khối lệnh chào sang Thỏ rồi sửa lời chào', 'Làm một dự án mới hoàn toàn',
     'Đổi tên nhân vật Mèo thành Thỏ', 'Thêm một hình nền có vẽ con thỏ'),
 ]),
 bai('abcd', '<b>Em hiểu về bản quyền.</b> Chọn đáp án đúng.', '3.3', 2, 'Vượt',
     'Nêu được ví dụ phần mềm/nội dung miễn phí và có phí; biết xin phép, ghi tên tác giả khi dùng sản phẩm của người khác; tôn trọng riêng tư, không đồng tình tự ý xem/sao chép tệp của bạn.', [
  ab('Phần mềm Scratch em dùng ở lớp là phần mềm:',
     'Miễn phí, ai cũng có thể dùng', 'Phải trả tiền mỗi lần dùng', 'Chỉ cô giáo mới được dùng', 'Của riêng một bạn trong lớp'),
  ab('Phần mềm nào sau đây thường phải <b>mua bản quyền</b> (trả phí) mới dùng đầy đủ?',
     'Microsoft Word', 'Scratch', 'Trình duyệt Google Chrome', 'Trang tìm kiếm Google'),
  ab('Bạn Minh quên chưa đóng bài trên máy. Em nên làm gì?',
     'Không xem, không sửa; nhắc bạn lưu và đóng bài', 'Mở xem thử bài của bạn', 'Chép bài của bạn về máy mình', 'Sửa giúp bạn mà không nói'),
  ab('Một bạn chép dự án của bạn khác rồi ghi tên mình là tác giả. Em nghĩ sao?',
     'Không đúng, cần xin phép và ghi tên tác giả thật', 'Đúng, vì dự án nằm trên máy chung',
     'Đúng, nếu đổi màu nhân vật', 'Không sao, vì không ai biết'),
  ab('Em muốn dùng một bản nhạc trên mạng cho dự án. Em nên làm gì?',
     'Chọn nhạc được phép dùng (như thư viện Scratch) hoặc ghi rõ tên tác giả, nguồn', 'Lấy bất kì bài nào rồi nói là em sáng tác',
     'Không cần quan tâm bản nhạc của ai', 'Cắt bỏ tên tác giả trước khi dùng'),
 ]),
 bai('abcd', '<b>Em tự viết kịch bản cho nhân vật.</b> Chọn đáp án đúng.', '3.4', 2, 'Vượt',
     'Tự thiết lập được kịch bản đơn giản theo từng bước cho nhân vật; sử dụng được cấu trúc điều khiển (lặp, nếu – thì) trong chương trình đơn giản.', [
  ab('Muốn nhân vật nhảy múa <b>mãi không dừng</b>, em dùng khối nào?',
     s(forever(NEXTC, WAIT(0.5))), s(repeat(10, NEXTC, WAIT(0.5))), s(script(NEXTC, WAIT(0.5))), s(WAIT(10))),
  ab('Chương trình ' + s(script(FLAG, repeat(4, MOVE(10)))) + ' làm nhân vật đi tất cả bao nhiêu bước?',
     '40 bước', '10 bước', '4 bước', '14 bước'),
  ab('Trò chơi Mê cung: “<b>Nếu</b> chạm tường màu đen <b>thì</b> quay về chỗ xuất phát”. Khối nào đúng?',
     s(if_(boo('sensing', 'touching color', C('#000000'), '?'), GOTO(-200, -150))),
     s(if_(boo('sensing', 'touching color', C('#000000'), '?'), SAY('Đen!'))),
     s(repeat(10, GOTO(-200, -150))), s(forever(MOVE(10)))),
  ab('Kịch bản cho <b>trái cây</b> trong trò “Hứng trái cây”, sắp xếp nào hợp lý?',
     'Hiện ở trên cao tại vị trí ngẫu nhiên → Rơi dần xuống → Nếu chạm giỏ thì phát âm thanh và quay lại trên cao',
     'Rơi dần xuống → Hiện ở trên cao → Nếu chạm giỏ thì dừng cả trò chơi',
     'Nếu chạm giỏ thì phát âm thanh → Hiện ở trên cao → Đứng yên',
     'Hiện ở dưới đất → Bay dần lên trời → Không làm gì khi chạm giỏ'),
  ab('Muốn bấm phím <b>mũi tên phải</b> thì nhân vật đi sang phải, em chọn chương trình nào?',
     s(script(KEY('right arrow'), CX(10))), s(script(KEY('left arrow'), CX(10))),
     s(script(KEY('right arrow'), CY(10))), s(script(FLAG, CX(10)))),
 ]),
]

# ======================================================================
#                               LỚP 5
# ======================================================================
L5 = [
 bai('abcd', '<b>Em tạo nội dung số.</b> Chọn đáp án đúng.', '3.1', 2, 'Chuẩn',
     'Chọn được cách thể hiện bản thân qua phương tiện số đơn giản; tự tạo được văn bản/sản phẩm đơn giản có chữ và hình ảnh (định dạng chữ, chèn ảnh) khi có hướng dẫn.', [
  ab('Trong Word, muốn chữ tiêu đề <b>in đậm</b>, em dùng:',
     'Nút B (Bold) hoặc Ctrl + B', 'Nút I (Italic) hoặc Ctrl + I', 'Nút U (Underline) hoặc Ctrl + U', 'Ctrl + C'),
  ab('Em muốn làm <b>thiệp chúc mừng</b> có lời chúc và hình ảnh. Phần mềm nào phù hợp?',
     'Phần mềm soạn thảo văn bản Word', 'Máy tính bỏ túi (Calculator)', 'Trình quản lí tệp (File Explorer)', 'Phần mềm luyện gõ phím'),
  ab('Muốn đổi cỡ chữ của một đoạn văn, việc <b>đầu tiên</b> em làm là:',
     'Chọn (bôi đen) đoạn văn cần đổi', 'Gõ lại cả đoạn văn', 'Lưu tệp', 'Chèn một hình ảnh'),
  ab('Để chèn ảnh có sẵn trong máy tính vào văn bản Word, em chọn:',
     'Insert → Pictures → This Device', 'Home → Font', 'File → Save As', 'View → Zoom'),
  ab('Em viết bài <b>giới thiệu bản thân</b>. Cách trình bày nào phù hợp nhất?',
     'Tiêu đề to, đậm; nội dung cỡ chữ vừa đọc; có ảnh minh họa sở thích', 'Mỗi chữ một màu, một phông chữ khác nhau',
     'Cả bài dùng cỡ chữ 8 cho gọn', 'Không có tiêu đề, không xuống dòng'),
 ]),
 bai('abcd', '<b>Em sửa đổi, kết hợp nội dung.</b> Chọn đáp án đúng.', '3.2', 2, 'Chuẩn',
     'Chọn được cách sửa đổi, tinh chỉnh, kết hợp các phần đơn giản để tạo nội dung mới theo ý tưởng riêng; tổng hợp thông tin từ 2–3 nguồn và trình bày lại.', [
  ab('Em có bài thơ đã gõ sẵn. Muốn biến bài thơ thành <b>poster</b>, em làm thế nào?',
     'Giữ nội dung thơ, thêm tiêu đề, chèn ảnh minh họa, đổi màu và cỡ chữ cho đẹp', 'Gõ lại toàn bộ bài thơ vào tệp mới, không thêm gì',
     'Xóa bài thơ, chỉ giữ lại ảnh', 'Chép poster của bạn khác'),
  ab('Em tìm thông tin về <b>Vịnh Hạ Long</b> ở 3 trang web. Em trình bày thế nào là đúng?',
     'Chọn ý chính từ các trang, viết lại bằng lời của em và ghi nguồn', 'Chép nguyên văn một trang web',
     'Chép nguyên 3 đoạn rồi nối lại với nhau', 'Chỉ dán ảnh, không có chữ'),
  ab('Trò chơi Scratch “Mèo đuổi chuột” của em chưa có <b>tính điểm</b>. Em sửa thế nào?',
     'Tạo biến Điểm, đặt bằng 0 khi bắt đầu, tăng 1 khi Mèo chạm chuột', 'Đổi sang hình nền khác',
     'Cho Mèo nói chữ “Điểm” một lần', 'Đổi tên tệp thành “Mèo đuổi chuột có điểm”'),
  ab('Để <b>sao chép</b> một đoạn văn sang chỗ khác trong Word, em làm:',
     'Chọn đoạn → Ctrl + C → đặt con trỏ chỗ mới → Ctrl + V', 'Chọn đoạn → Ctrl + V → đặt con trỏ chỗ mới → Ctrl + C',
     'Chọn đoạn → Ctrl + Z → Ctrl + S', 'Chọn đoạn → nhấn Delete → Ctrl + S'),
  ab('Em muốn tạo <b>phiên bản mới</b> cho dự án Scratch “Hello Friend” của mình. Thay đổi nào tạo ra nội dung mới?',
     'Thêm nhân vật, đổi lời thoại theo câu chuyện em nghĩ ra, thêm âm thanh', 'Chỉ đổi tên tệp',
     'Chạy lại dự án nhiều lần', 'Lưu thêm một bản giống hệt'),
 ]),
 bai('ds', '<b>Em và bản quyền.</b> Mỗi câu sau đúng hay sai?', '3.3', 2, 'Chuẩn',
     'Xác định được khi nào cần xin phép hoặc được phép sử dụng phần mềm/nội dung số (quy tắc đơn giản về bản quyền); biết ghi tên tác giả lên nội dung do mình tạo ra.', [
  ds('Muốn dùng ảnh do bạn chụp trong bài của em, em cần xin phép bạn.', True),
  ds('Ảnh nào tìm thấy trên Google cũng được tự do dùng, không cần ghi nguồn.', False),
  ds('Em ghi “Tác giả: (tên em), lớp 5A1” ở cuối sản phẩm do em làm ra.', True),
  ds('Cài bản “bẻ khóa” (crack) để dùng miễn phí phần mềm phải trả tiền là vi phạm bản quyền.', True),
  ds('Chia sẻ phim có bản quyền cho cả lớp tải về miễn phí là việc làm đúng.', False),
 ]),
 bai('abcd', '<b>Em lập trình.</b> Chọn đáp án đúng.', '3.4', 2, 'Chuẩn',
     'Tự thiết lập được kịch bản đơn giản (diễn tả ý tưởng theo từng bước) cho nhân vật; sử dụng được cấu trúc điều khiển (tuần tự, lặp, rẽ nhánh) và biến trong chương trình đơn giản.', [
  ab('Kịch bản: “Mèo đi 50 bước, nói “Xin chào!” trong 2 giây, rồi quay 90 độ”. Chương trình nào đúng?',
     s(script(FLAG, MOVE(50), SAYS('Xin chào!', 2), TURN(90))), s(script(FLAG, TURN(90), SAYS('Xin chào!', 2), MOVE(50))),
     s(script(FLAG, SAYS('Xin chào!', 2), MOVE(50), TURN(90))), s(script(FLAG, MOVE(50), TURN(90)))),
  ab('Chương trình ' + s(script(FLAG, repeat(5, MOVE(20)))) + ' làm nhân vật đi tất cả bao nhiêu bước?',
     '100 bước', '20 bước', '25 bước', '5 bước'),
  ab('Khối nào là <b>cấu trúc rẽ nhánh</b> (nếu … thì … nếu không thì …)?',
     s(ifelse(None, [], [])), s(repeat(10)), s(forever()), s(WAIT(1))),
  ab('Nhân vật hỏi “2 + 3 = ?”. Trả lời đúng thì nói “Đúng rồi!”, sai thì nói “Sai rồi!”. Chọn khối đúng.',
     s(ifelse(boo('operators', rep('sensing', 'answer'), '=', N(5)), [SAY('Đúng rồi!')], [SAY('Sai rồi!')])),
     s(ifelse(boo('operators', rep('sensing', 'answer'), '=', N(5)), [SAY('Sai rồi!')], [SAY('Đúng rồi!')])),
     s(ifelse(boo('operators', rep('sensing', 'answer'), '=', N(6)), [SAY('Đúng rồi!')], [SAY('Sai rồi!')])),
     s(repeat(5, SAY('Đúng rồi!')))),
  ab('Biến <b>Điểm</b> đang bằng 3. Sau khi chạy khối ' + s(CHG('Điểm', 2)) + ', biến Điểm bằng bao nhiêu?',
     '5', '2', '3', '6'),
 ]),
 bai('abcd', '<b>Em trình bày nội dung rõ ràng.</b> Chọn đáp án đúng.', '3.1', 3, 'Vượt',
     'Chỉ ra được cách tạo và chỉnh sửa nội dung ở định dạng rõ ràng, phổ biến (văn bản, trang chiếu) để hỗ trợ thuyết trình; tự thực hiện các thao tác định dạng nâng cao (căn lề, giãn dòng, danh sách).', [
  ab('Muốn đoạn văn <b>thẳng đều cả hai lề</b> trái và phải, em dùng:',
     'Căn đều hai bên (Justify – Ctrl + J)', 'Căn giữa (Center – Ctrl + E)', 'Căn trái (Left – Ctrl + L)', 'Căn phải (Right – Ctrl + R)'),
  ab('Để trang chiếu thuyết trình <b>dễ đọc</b>, em nên:',
     'Mỗi trang ít chữ, ghi ý chính, cỡ chữ to, có hình minh họa', 'Chép cả đoạn văn dài vào một trang chiếu',
     'Dùng cỡ chữ 10 để chứa được nhiều chữ', 'Chữ cùng màu với nền cho hài hòa'),
  ab('Em cần liệt kê 4 việc làm bảo vệ môi trường cho rõ ràng. Em dùng định dạng nào?',
     'Danh sách có dấu đầu dòng hoặc đánh số (Bullets/Numbering)', 'Tô màu nền vàng cho cả đoạn',
     'Viết tất cả vào một dòng thật dài', 'Đổi toàn bộ sang chữ in hoa'),
  ab('Các dòng chữ quá sát nhau, khó đọc. Em dùng lệnh nào trong thẻ Home?',
     'Giãn dòng (Line and Paragraph Spacing)', 'Màu chữ (Font Color)', 'Tô sáng chữ (Text Highlight Color)', 'Đổi kiểu chữ hoa/thường (Change Case)'),
  ab('Em giới thiệu “<b>Trường em</b>” trước cả lớp. Dạng sản phẩm nào phù hợp nhất?',
     'Bài trình chiếu nhiều trang, mỗi trang một ý, có ảnh', 'Một tệp văn bản dài 5 trang, không có ảnh',
     'Một tệp âm thanh không có hình', 'Một bảng tính chỉ toàn con số'),
 ]),
 bai('abcd', '<b>Em chỉnh sửa và hoàn thiện sản phẩm.</b> Chọn đáp án đúng.', '3.2', 3, 'Vượt',
     'Giải thích được cách điều chỉnh nội dung để đáp ứng yêu cầu cấu trúc cho trước; biết tinh chỉnh hình ảnh (cắt, đổi kích thước giữ tỉ lệ, bố trí chữ quanh ảnh) để làm phong phú văn bản.', [
  ab('Ảnh chèn vào văn bản <b>che mất chữ</b>. Em dùng lệnh nào?',
     'Wrap Text → Square (bố trí chữ bao quanh ảnh)', 'Xóa bớt đoạn văn bị che', 'Bấm nút B (in đậm)', 'Nhấn Ctrl + S'),
  ab('Muốn thu nhỏ ảnh mà ảnh <b>không bị méo</b>, em kéo:',
     'Nút tròn ở góc ảnh', 'Nút ở giữa cạnh trên của ảnh', 'Nút ở giữa cạnh bên phải của ảnh', 'Thanh cuộn của trang văn bản'),
  ab('Muốn <b>cắt bỏ phần thừa</b> ở mép ảnh, em dùng lệnh:',
     'Crop (Cắt ảnh) trong thẻ Picture Format', 'Delete (xóa cả ảnh)', 'Copy (sao chép ảnh)', 'Zoom (phóng to màn hình)'),
  ab('Cô yêu cầu bài có: Tiêu đề – Mở đầu – 3 ý chính – Kết luận – Nguồn tham khảo. Bài của em <b>thiếu Kết luận và Nguồn</b>. Em làm gì?',
     'Bổ sung đoạn kết luận, ghi nguồn ở cuối, giữ nguyên các phần đã đúng', 'Viết lại toàn bộ bài từ đầu',
     'Xóa bớt ý chính cho bài ngắn lại', 'Nộp luôn vì đã có tiêu đề'),
  ab('Khi chỉnh sửa một bài viết đã có, trình tự nào hợp lý nhất?',
     'Đọc lại, sửa nội dung và chính tả → Định dạng chữ, căn chỉnh ảnh → Lưu lại',
     'Lưu và đóng tệp → Đọc lại → Sửa chính tả',
     'Tô màu thật nhiều cho đẹp → Nộp bài, không đọc lại',
     'Xóa hết ảnh → Định dạng chữ → Không lưu'),
 ]),
 bai('abcd', '<b>Em ghi nguồn, tôn trọng bản quyền.</b> Chọn đáp án đúng.', '3.3', 3, 'Vượt',
     'Chỉ ra được các quy tắc thông thường về bản quyền và giấy phép; minh họa được cách trích dẫn nguồn rõ ràng; giải thích được vì sao nội dung số cần được bảo vệ bản quyền.', [
  ab('Cách <b>ghi nguồn</b> nào đúng và đầy đủ nhất cho một ảnh lấy trên mạng?',
     'Ảnh Vịnh Hạ Long – Nguồn: vi.wikipedia.org, truy cập ngày 01/12/2026', 'Nguồn: Internet', 'Nguồn: Google', 'Không cần ghi gì'),
  ab('Vì sao bài viết, ảnh, phần mềm cần được <b>bảo vệ bản quyền</b>?',
     'Để tôn trọng công sức tác giả; tác giả được quyết định ai được dùng sản phẩm', 'Để không ai được xem sản phẩm',
     'Vì mọi ảnh trên mạng đều là của Google', 'Để máy tính chạy nhanh hơn'),
  ab('Kí hiệu <b>©</b> ở cuối một trang web cho biết:',
     'Nội dung có bản quyền, thuộc về tác giả hoặc chủ sở hữu', 'Trang web miễn phí, ai cũng được chép',
     'Trang web có trò chơi', 'Trang web đang bị lỗi'),
  ab('Việc làm nào <b>không</b> tôn trọng bản quyền?',
     'Chép bài trên mạng rồi ghi tên mình là tác giả', 'Ghi rõ nguồn khi dùng ảnh của người khác',
     'Dùng phần mềm miễn phí hoặc có bản quyền', 'Xin phép tác giả trước khi dùng sản phẩm'),
  ab('Em dùng một câu nói hay của nhà văn trong bài. Cách <b>trích dẫn</b> đúng là:',
     'Đặt câu nói trong ngoặc kép và ghi tên tác giả, nguồn', 'Chép lại và coi như câu của em',
     'Sửa vài chữ để không ai nhận ra', 'Ghi “sưu tầm” là đủ'),
 ]),
 bai('abcd', '<b>Em mô tả thuật toán.</b> Quan sát sơ đồ khối và chọn đáp án đúng.<div style="text-align:center;margin-top:8px">'
     + so_do_khoi() + '</div>', '3.4', 3, 'Vượt',
     'Liệt kê được các hướng dẫn thông thường cho máy tính và mô tả thuật toán bằng sơ đồ khối; hiểu chương trình là dãy lệnh điều khiển máy tính; dùng được biến, biểu thức, vòng lặp để giải quyết nhiệm vụ.', [
  ab('Sơ đồ khối ở trên mô tả <b>cấu trúc</b> nào?',
     'Cấu trúc rẽ nhánh', 'Cấu trúc tuần tự', 'Cấu trúc lặp', 'Không có cấu trúc nào'),
  ab('Theo sơ đồ khối ở trên, bạn nhập tuổi là <b>5</b>. Kết quả là:',
     'Học mẫu giáo', 'Vào lớp 1', 'Nhập lại tuổi', 'Không có kết quả'),
  ab('<b>Chương trình máy tính</b> là:',
     'Dãy các lệnh mà máy tính hiểu và thực hiện được để làm một công việc', 'Một bức ảnh trên màn hình',
     'Bàn phím và chuột của máy tính', 'Một tệp nhạc để nghe'),
  ab('Biến <b>Tổng</b> bằng 0. Sau khi chạy ' + s(repeat(3, CHG('Tổng', 2))) + ', biến Tổng bằng bao nhiêu?',
     '6', '2', '3', '5'),
  ab('Chương trình nào (dùng Bút vẽ) vẽ được <b>hình vuông</b> cạnh 100 bước?',
     s(repeat(4, MOVE(100), TURN(90))), s(repeat(3, MOVE(100), TURN(120))),
     s(repeat(4, MOVE(100), TURN(60))), s(script(MOVE(100), TURN(90)))),
 ]),
]

QUY_TAC = {
 3: {'chuan': 1, 'vuot': 2, 'duoi': [(0, 0)], 'mo_ta': 'Lớp 1–3: Bậc 1 (Cơ bản 1) là mức yêu cầu'},
 5: {'chuan': 2, 'vuot': 3, 'duoi': [(2, 1), (0, 0)], 'mo_ta': 'Lớp 4–5: Bậc 2 (Cơ bản 2) là mức yêu cầu'},
}

PHIEU = [
 (3, 'nls3-danh-gia-nang-luc-so-hk1', L3, ['3A4', '3A5', '3A6'], 'khoi-3', 'Tin học 3'),
 (5, 'nls5-danh-gia-nang-luc-so-hk1', L5, ['5A1'], 'khoi-5', 'Tin học 5'),
]


def main():
    bang = []
    for lop, slug, ds_bai, ds_lop, khoi, mon in PHIEU:
        cfg = {
            'web': {'khoi': khoi, 'mon': mon, 'ten': 'Phiếu đánh giá năng lực số (Miền 3) – Học kì 1', 'ngay': NGAY},
            'ma': f'NLS {lop} - Miền 3 HK1',
            'mon': f'TIN HỌC {lop} – ĐÁNH GIÁ NĂNG LỰC SỐ',
            'tieuDe': 'Phiếu đánh giá năng lực số – Sáng tạo nội dung số (Học kì 1)',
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
                if b['loai'] == 'abcd':
                    assert c['da'] in c['lc'] and len(set(c['lc'])) == len(c['lc']), (lop, bi, ci)
                bang.append({'lop': lop, 'slug': slug, 'ma': cfg['ma'], 'bai': bi, 'nhan': f'B{bi}.{"abcde"[ci]}',
                             'nl': b['_nl'], 'nl_ten': NL_TEN[b['_nl']], 'bac': b['_bac'], 'nhom': b['_nhom'],
                             'chi_bao': b['_cb'], 'loai': b['loai'], 'text': c['text'], 'da': c['da'], 'lc': c.get('lc')})
    out = sys.argv[1] if len(sys.argv) > 1 else None
    if out:
        with open(out, 'w', encoding='utf-8') as f:
            json.dump({'cau': bang, 'quy_tac': QUY_TAC}, f, ensure_ascii=False, indent=1)
    print('Xong:', len(bang), 'câu')


if __name__ == '__main__':
    main()
