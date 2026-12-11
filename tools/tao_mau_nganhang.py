# Tạo tệp mẫu Excel / Word cho Ngân hàng câu hỏi: python3 tools/tao_mau_nganhang.py nganhang/mau
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
out = sys.argv[1]

# ---------- Excel ----------
wb = Workbook(); ws = wb.active; ws.title = 'Cau hoi'
H = ['Môn', 'Khối', 'Bài', 'Mức độ', 'Dạng', 'Câu hỏi', 'A', 'B', 'C', 'D', 'Đáp án', 'Giải thích']
ws.append(H)
rows = [
 ['Tin học', 3, 'Bài 3. Máy tính và em', 'Biết', 'Trắc nghiệm', 'Bộ phận nào của máy tính dùng để gõ chữ?', 'Chuột', 'Bàn phím', 'Loa', 'Màn hình', 'B', 'Bàn phím dùng để gõ chữ, số.'],
 ['Tin học', 3, 'Bài 3. Máy tính và em', 'Hiểu', 'Đúng/Sai', 'Chuột dùng để in bài ra giấy.', '', '', '', '', 'Sai', 'Máy in mới in bài ra giấy.'],
 ['Tin học', 9, 'Bài 10a. Sử dụng hàm COUNTIF', 'Hiểu', 'Đúng/Sai', 'Về hàm COUNTIF:', 'Đếm số ô thoả mãn một điều kiện.', 'Dùng để tính tổng các số.', 'Điều kiện dạng chữ phải đặt trong dấu ngoặc kép.', 'Có thể đếm ô có giá trị lớn hơn 5.', 'Đ, S, Đ, Đ', ''],
 ['Tin học', 3, 'Bài 3. Máy tính và em', 'Vận dụng', 'Điền từ', 'Thiết bị dùng để gõ chữ là ……, dùng để di chuyển con trỏ là ……', '', '', '', '', 'bàn phím | ban phim; chuột', ''],
 ['Công nghệ', 5, 'Bài 2. Nhà sáng chế', 'Biết', 'Ghép cặp', 'Ghép nhà sáng chế với sáng chế', 'Giêm Oát = Máy hơi nước', 'Ê-đi-xơn = Bóng đèn sợi đốt', 'Gra-ham Beo = Điện thoại', '', '', ''],
]
for r in rows: ws.append(r)
hd = PatternFill('solid', fgColor='5CE1E6'); thin = Side(style='thin', color='BBBBBB')
for c in ws[1]: c.font = Font(bold=True); c.fill = hd; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
for row in ws.iter_rows(min_row=1, max_row=200, max_col=len(H)):
    for c in row: c.border = Border(top=thin, bottom=thin, left=thin, right=thin)
    for c in row[1:]: c.alignment = Alignment(wrap_text=True, vertical='top')
for col, w in zip('ABCDEFGHIJKL', [11, 7, 30, 11, 13, 48, 22, 22, 22, 22, 18, 32]): ws.column_dimensions[col].width = w
ws.freeze_panes = 'A2'
for col, f in [('A', '"Tin học,Công nghệ"'), ('B', '"3,4,5,6,7,8,9,Chuyên đề"'), ('D', '"Biết,Hiểu,Vận dụng"'), ('E', '"Trắc nghiệm,Đúng/Sai,Điền từ,Ghép cặp"')]:
    dv = DataValidation(type='list', formula1=f, allow_blank=True); ws.add_data_validation(dv); dv.add(f'{col}2:{col}1000')
g = wb.create_sheet('Huong dan')
for t in ['CÁCH ĐIỀN MẪU NGÂN HÀNG CÂU HỎI – mỗi dòng một câu (giữ nguyên dòng tiêu đề, xoá các dòng ví dụ rồi điền câu của cô)', '',
  'Môn: Tin học hoặc Công nghệ. Khối: 3 đến 9 (Chuyên đề cho Scratch, Minecraft…). Bài: ghi như SGK, VD "Bài 3. Máy tính và em".',
  'Mức độ: Biết / Hiểu / Vận dụng (tiểu học: Mức 1 / Mức 2 / Mức 3 cũng được). Để trống thì máy tự đoán.',
  'Dạng: Trắc nghiệm / Đúng/Sai / Điền từ / Ghép cặp. Để trống thì máy tự đoán theo cách cô điền.', '',
  'TRẮC NGHIỆM: điền lựa chọn vào cột A–D (có thể chỉ 2–3 lựa chọn). Đáp án: chữ cái A, B, C hoặc D.',
  'ĐÚNG/SAI 1 nhận định: ghi nhận định vào cột Câu hỏi, để trống A–D. Đáp án: Đúng hoặc Sai.',
  'ĐÚNG/SAI nhiều ý (kiểu đề THCS mới): Câu hỏi là phần dẫn, các ý a, b, c, d ghi vào cột A–D. Đáp án: Đ, S, Đ, S (theo thứ tự).',
  'ĐIỀN TỪ: chỗ trống viết …… (hai dấu ba chấm) hoặc ___. Đáp án: mỗi chỗ trống cách nhau dấu chấm phẩy ;  – nhiều cách viết cách nhau dấu |',
  '   VD: bàn phím | ban phim; chuột',
  'GHÉP CẶP: mỗi ô A–D ghi một cặp đúng dạng  vế trái = vế phải  (VD: Bàn phím = Gõ chữ). Khi làm bài, máy tự xáo vế phải.', '',
  'Lưu tệp .xlsx rồi vào Ngân hàng câu hỏi → Nhập câu hỏi → chọn tệp. Máy đọc ngay trên trình duyệt, cho xem trước, câu thiếu sẽ được tô đỏ.']:
    g.append([t])
g.column_dimensions['A'].width = 140; g['A1'].font = Font(bold=True, size=13)
wb.save(f'{out}/mau-ngan-hang-cau-hoi.xlsx')

# ---------- Word ----------
d = Document()
st = d.styles['Normal']; st.font.name = 'Times New Roman'; st.font.size = Pt(13)
for s in d.sections: s.left_margin = s.right_margin = Cm(2); s.top_margin = s.bottom_margin = Cm(1.8)
def p(t, b=False, i=False, mau=None, giua=False):
    para = d.add_paragraph(); r = para.add_run(t); r.bold = b; r.italic = i
    if mau: r.font.color.rgb = RGBColor.from_string(mau)
    if giua: para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    para.paragraph_format.space_after = Pt(2); return para
p('MẪU NGÂN HÀNG CÂU HỎI (Word / PDF)', b=True, giua=True)
p('Chữ màu xám là hướng dẫn, cô xoá đi khi soạn. Lưu .docx hoặc Lưu thành PDF rồi tải lên trang Ngân hàng câu hỏi.', i=True, mau='808080', giua=True)
p('Dòng "Môn | Khối | Bài" áp cho các câu bên dưới, đến khi gặp dòng mới. Tiêu đề I. NHẬN BIẾT / II. THÔNG HIỂU / III. VẬN DỤNG đặt mức độ cho các câu sau nó.', i=True, mau='808080')
p('Môn: Tin học | Khối: 3 | Bài: Bài 3. Máy tính và em', b=True)
p('I. NHẬN BIẾT', b=True)
p('Câu 1. Bộ phận nào của máy tính dùng để gõ chữ?')
p('A. Chuột'); para = d.add_paragraph(); r = para.add_run('B. Bàn phím'); r.bold = True; para.paragraph_format.space_after = Pt(2)
p('C. Loa'); p('D. Màn hình')
p('(Đáp án đúng: in đậm cả lựa chọn, hoặc gõ dấu * trước chữ cái như *B., hoặc thêm dòng "Đáp án: B")', i=True, mau='808080')
p('Giải thích: Bàn phím dùng để gõ chữ, số vào máy tính.')
p('Câu 2 (Đúng/Sai). Chuột dùng để in bài ra giấy.')
p('Đáp án: Sai')
p('II. THÔNG HIỂU', b=True)
p('Câu 3 (Đúng/Sai). Cho các nhận định về máy tính:')
p('a) Màn hình hiển thị chữ và hình ảnh. (Đ)'); p('b) Loa dùng để nhập chữ vào máy tính. (S)'); p('c) Bàn phím và chuột là thiết bị vào. (Đ)'); p('d) Máy tính hoạt động được khi không có điện. (S)')
p('(Hoặc ghi một dòng: Đáp án: a-Đ, b-S, c-Đ, d-S)', i=True, mau='808080')
p('Câu 4 (Ghép cặp). Nối mỗi thiết bị với tác dụng của nó.')
t = d.add_table(rows=3, cols=2); t.style = 'Table Grid'
for i, (a, b) in enumerate([('Bàn phím', 'Gõ chữ, số'), ('Loa', 'Phát ra âm thanh'), ('Chuột', 'Điều khiển con trỏ')]):
    t.cell(i, 0).text = a; t.cell(i, 1).text = b
p('(Bảng 2 cột: mỗi hàng là một cặp đúng. Hoặc gõ mỗi cặp một dòng: Bàn phím = Gõ chữ, số)', i=True, mau='808080')
p('III. VẬN DỤNG', b=True)
p('Câu 5 (Điền từ). Thiết bị dùng để gõ chữ là ……, thiết bị dùng để di chuyển con trỏ là ……')
p('Đáp án: bàn phím | ban phim; chuột')
p('(Mỗi chỗ trống cách nhau dấu ; – nhiều cách viết được chấp nhận cách nhau dấu |)', i=True, mau='808080')
p('Câu 6 [Vận dụng]. Em thấy dây điện của máy tính bị hở. Em nên làm gì?')
p('A. Tự lấy băng dính quấn lại   B. Vẫn bật máy dùng bình thường   *C. Không chạm vào, báo ngay người lớn   D. Rút dây bằng tay ướt')
p('(Mức độ riêng cho một câu: ghi [Biết], [Hiểu], [Vận dụng] – tiểu học có thể ghi [Mức 1], [Mức 2], [Mức 3])', i=True, mau='808080')
# ----- câu có ảnh -----
import io
from PIL import Image, ImageDraw
def hinh(ve, w=240, h=170):
    im = Image.new('RGB', (w, h), 'white'); g = ImageDraw.Draw(im); ve(g, w, h)
    b = io.BytesIO(); im.save(b, 'PNG'); b.seek(0); return b
def chuot(g, w, h): g.rounded_rectangle([w*.36, h*.12, w*.64, h*.88], 40, fill='#8EC5FF', outline='#1D4E89', width=5); g.line([w*.5, h*.12, w*.5, h*.42], fill='#1D4E89', width=4); g.line([w*.36, h*.42, w*.64, h*.42], fill='#1D4E89', width=4)
def banphim(g, w, h):
    g.rounded_rectangle([12, h*.25, w-12, h*.8], 12, fill='#E8E8E8', outline='#444', width=4)
    for r in range(3):
        for c in range(8): x = 24 + c*26; y = h*.3 + r*26; g.rectangle([x, y, x+20, y+20], fill='white', outline='#666', width=2)
def manhinh(g, w, h): g.rectangle([30, 15, w-30, h-45], fill='#7FD4F7', outline='#333', width=6); g.rectangle([w*.44, h-45, w*.56, h-20], fill='#555'); g.rectangle([w*.3, h-20, w*.7, h-10], fill='#555')
def loa(g, w, h): g.rounded_rectangle([w*.32, 12, w*.68, h-12], 16, fill='#555', outline='#222', width=4); g.ellipse([w*.4, h*.45, w*.6, h*.75], fill='#999'); g.ellipse([w*.45, h*.15, w*.55, h*.3], fill='#999')
p('(Câu có ảnh: chèn ảnh ngay dưới câu hỏi là ảnh của câu hỏi; chèn ảnh ngay sau chữ A. B. C. D. là ảnh của lựa chọn. Ảnh PNG, JPG đều được.)', i=True, mau='808080')
p('Câu 7 [Biết]. Thiết bị trong hình dưới đây là gì?')
d.add_picture(hinh(chuot), width=Cm(4))
p('A. Bàn phím'); p('*B. Chuột'); p('C. Loa'); p('D. Máy in')
p('Câu 8 [Biết]. Hình nào là bàn phím?')
for L, ve in [('A', manhinh), ('*B', banphim), ('C', loa), ('D', chuot)]:
    para = d.add_paragraph(); para.add_run(L + '. ').bold = False; para.add_run().add_picture(hinh(ve), width=Cm(2.6)); para.paragraph_format.space_after = Pt(2)
p('Câu 9 (Điền từ) [Hiểu]. Thiết bị trong hình dùng để hiển thị chữ và hình ảnh. Đó là ……')
d.add_picture(hinh(manhinh), width=Cm(4))
p('Đáp án: màn hình | man hinh')
d.save(f'{out}/mau-ngan-hang-cau-hoi.docx')
print('ok')
