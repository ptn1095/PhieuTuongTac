"""Vẽ các mẫu viền phiếu (SVG) – chạy: python3 tools/tao_vien.py

Mỗi mẫu là một thư mục assets/vien/<mã>/ gồm:
  top.svg (794×337)  phần đầu tờ phiếu
  mid.svg (794×160)  dải giữa, lặp theo chiều dọc
  bot.svg (794×225)  phần cuối tờ phiếu
  bg.svg  (794×1123) cả trang A4 – nền ảnh kết quả, ảnh xem trước khi chọn viền
Khung giấy trắng luôn ở cùng chỗ với viền gốc (x 40–754, trên 72, dưới cách đáy 60), nên nội dung phiếu
(lề trên 124, hai bên 84, dưới 196) không bao giờ đè lên hình trang trí.
Danh sách mẫu (mã, tên) cũng ghi trong assets/vien/vien.json để các trang đọc.
"""
import json
import math
import os
import random

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, TOPH, MIDH, BOTH, PAGE = 794, 337, 160, 225, 1123
X0, X1, PT, PB = 40, 754, 72, 165   # khung giấy: trái, phải, mép trên (ở top), mép dưới (ở bot)
R = 26


def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            f'{body}</svg>\n')


def ky(mau, gach):
    """Chữ ký Cô Thùy Tin góc trên phải."""
    return (f'<text x="742" y="46" text-anchor="end" font-family="\'Segoe Script\',\'Brush Script MT\',\'Comic Sans MS\',cursive" '
            f'font-style="italic" font-weight="bold" font-size="30" fill="{mau}">Cô Thùy Tin</text>'
            f'<path d="M566 58 Q650 50 744 54" stroke="{gach}" stroke-width="4" fill="none" stroke-linecap="round"/>')


def sao(cx, cy, r, fill, xoay=0):
    p = []
    for i in range(10):
        a = math.radians(xoay - 90 + i * 36)
        rr = r if i % 2 == 0 else r * 0.45
        p.append(f"{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}")
    return f'<polygon points="{" ".join(p)}" fill="{fill}"/>'


def tim(cx, cy, s, fill):
    return (f'<path transform="translate({cx},{cy}) scale({s})" d="M0 6 C-10 -4 -20 4 -10 14 L0 24 L10 14 C20 4 10 -4 0 6Z" fill="{fill}"/>')


def chan(cx, cy, s, fill, xoay=0):
    """Dấu chân thú."""
    return (f'<g transform="translate({cx},{cy}) rotate({xoay}) scale({s})" fill="{fill}">'
            '<ellipse cx="0" cy="6" rx="9" ry="7.5"/><circle cx="-9" cy="-5" r="3.6"/><circle cx="-3" cy="-10" r="3.6"/>'
            '<circle cx="4" cy="-10" r="3.6"/><circle cx="10" cy="-5" r="3.6"/></g>')


def bong(cx, cy, r, mau):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{mau}" stroke-width="2" opacity=".8"/>'
            f'<circle cx="{cx - r * .35:.1f}" cy="{cy - r * .35:.1f}" r="{max(1.2, r * .22):.1f}" fill="#fff" opacity=".9"/>')


# ---------------------------------------------------------------- 1. Máy tính
def mt_le(h, seed):
    """Đường mạch điện ở lề trái/phải (lặp được)."""
    rnd = random.Random(seed)
    s = ''
    for x in (12, 26):
        s += f'<line x1="{x}" y1="0" x2="{x}" y2="{h}" stroke="#9CC3EE" stroke-width="2"/>'
        s += f'<line x1="{W - x}" y1="0" x2="{W - x}" y2="{h}" stroke="#9CC3EE" stroke-width="2"/>'
    for y in range(20, h, 40):
        x = 12 if rnd.random() < .5 else 26
        s += f'<circle cx="{x}" cy="{y}" r="4" fill="#fff" stroke="#3B8BE0" stroke-width="2"/>'
        s += f'<circle cx="{W - (26 if x == 12 else 12)}" cy="{y + 20 if y + 20 < h else y}" r="4" fill="#fff" stroke="#3B8BE0" stroke-width="2"/>'
    return s


def mt_top():
    s = mt_le(TOPH, 1)
    # mạch điện ngang lề trên
    s += ('<g stroke="#2ECC71" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">'
          '<polyline points="236,22 300,22 316,38 420,38"/><polyline points="236,52 280,52 296,36"/>'
          '<polyline points="430,22 470,22 486,50 540,50"/></g>'
          '<g fill="#fff" stroke="#27AE60" stroke-width="3"><circle cx="420" cy="38" r="6"/><circle cx="296" cy="36" r="5"/>'
          '<circle cx="430" cy="22" r="5"/><circle cx="540" cy="50" r="6"/></g>')
    # màn hình
    s += ('<g transform="translate(14,8)"><rect x="0" y="0" width="132" height="88" rx="10" fill="#2D3E50"/>'
          '<rect x="8" y="8" width="116" height="66" rx="5" fill="#5BC0EB"/>'
          '<rect x="8" y="8" width="116" height="14" rx="5" fill="#3FA3D6"/><circle cx="18" cy="15" r="3" fill="#FF6B6B"/>'
          '<circle cx="28" cy="15" r="3" fill="#FFD93D"/><circle cx="38" cy="15" r="3" fill="#6BCB77"/>'
          '<text x="66" y="60" text-anchor="middle" font-family="Consolas,monospace" font-weight="bold" font-size="26" fill="#fff">&lt;/&gt;</text>'
          '<rect x="56" y="88" width="20" height="14" fill="#34495E"/><rect x="36" y="100" width="60" height="8" rx="4" fill="#2D3E50"/></g>')
    # chip CPU
    s += '<g transform="translate(168,14)">'
    for i in range(5):
        s += (f'<rect x="{6 + i * 10}" y="-7" width="4" height="8" fill="#B0BEC5"/><rect x="{6 + i * 10}" y="55" width="4" height="8" fill="#B0BEC5"/>'
              f'<rect x="-7" y="{6 + i * 10}" width="8" height="4" fill="#B0BEC5"/><rect x="55" y="{6 + i * 10}" width="8" height="4" fill="#B0BEC5"/>')
    s += ('<rect x="0" y="0" width="56" height="56" rx="6" fill="#34495E"/><rect x="10" y="10" width="36" height="36" rx="4" fill="#4A6278" stroke="#F1C40F" stroke-width="2"/>'
          '<text x="28" y="33" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="13" fill="#F1C40F">CPU</text></g>')
    # USB bên phải
    s += ('<g transform="translate(764,96) rotate(14)"><rect x="-14" y="0" width="28" height="62" rx="6" fill="#E67E22"/>'
          '<rect x="-9" y="-18" width="18" height="20" fill="#BDC3C7"/><rect x="-5" y="-13" width="4" height="4" fill="#7F8C8D"/>'
          '<rect x="1" y="-13" width="4" height="4" fill="#7F8C8D"/><circle cx="0" cy="44" r="5" fill="#fff" opacity=".7"/></g>')
    # bánh răng nhỏ bên trái
    s += banh_rang(22, 190, 14, '#3B8BE0')
    s += ky('#1E5FAF', '#2ECC71')
    return s


def banh_rang(cx, cy, r, mau):
    s = f'<g transform="translate({cx},{cy})" fill="{mau}">'
    for i in range(8):
        s += f'<rect x="-3.5" y="{-r - 6}" width="7" height="9" rx="1.5" transform="rotate({i * 45})"/>'
    return s + f'<circle r="{r}"/><circle r="{r * .42:.1f}" fill="#fff"/></g>'


def mt_bot():
    s = mt_le(BOTH, 3)
    # bàn phím
    s += '<g transform="translate(8,138)"><rect x="0" y="0" width="292" height="78" rx="10" fill="#2D3E50"/>'
    mau = ['#ECF0F1', '#ECF0F1', '#ECF0F1', '#5BC0EB', '#ECF0F1', '#FFD93D', '#ECF0F1']
    for hang in range(3):
        for c in range(12):
            s += f'<rect x="{10 + c * 23}" y="{9 + hang * 20}" width="19" height="15" rx="3" fill="{mau[(c + hang * 3) % 7]}"/>'
    s += '<rect x="70" y="69" width="150" height="0" fill="none"/></g>'
    # chuột
    s += ('<path d="M330 156 q0 -24 22 -24 q22 0 22 24 v26 q0 24 -22 24 q-22 0 -22 -24z" fill="#ECF0F1" stroke="#2D3E50" stroke-width="4"/>'
          '<line x1="352" y1="134" x2="352" y2="160" stroke="#2D3E50" stroke-width="3"/><rect x="348" y="142" width="8" height="12" rx="4" fill="#5BC0EB"/>'
          '<path d="M352 132 q-6 -24 30 -30" stroke="#2D3E50" stroke-width="3" fill="none"/>')
    # thanh RAM
    s += '<g transform="translate(420,180)"><rect x="0" y="0" width="210" height="34" rx="3" fill="#27AE60"/>'
    for i in range(6):
        s += f'<rect x="{12 + i * 33}" y="6" width="24" height="16" rx="2" fill="#1B2631"/>'
    for i in range(26):
        s += f'<rect x="{6 + i * 7.8:.1f}" y="27" width="4" height="7" fill="#F1C40F"/>'
    s += '</g>'
    # thùng máy
    s += ('<g transform="translate(684,58)"><rect x="0" y="0" width="92" height="158" rx="10" fill="#34495E"/>'
          '<rect x="10" y="12" width="72" height="12" rx="3" fill="#2C3E50"/><rect x="10" y="30" width="72" height="12" rx="3" fill="#2C3E50"/>'
          '<circle cx="46" cy="96" r="26" fill="#2C3E50" stroke="#5BC0EB" stroke-width="3"/>'
          '<g fill="#5BC0EB">' + ''.join(f'<path d="M46 96 L{46 + 22 * math.cos(math.radians(a)):.1f} {96 + 22 * math.sin(math.radians(a)):.1f} A22 22 0 0 1 {46 + 22 * math.cos(math.radians(a + 40)):.1f} {96 + 22 * math.sin(math.radians(a + 40)):.1f}Z" opacity=".75"/>' for a in range(0, 360, 72)) +
          '</g><circle cx="46" cy="96" r="6" fill="#ECF0F1"/><circle cx="70" cy="140" r="6" fill="#2ECC71"/></g>')
    # tai nghe
    s += ('<g transform="translate(560,92)" fill="none" stroke="#E74C3C" stroke-width="7" stroke-linecap="round"><path d="M0 50 q0 -48 44 -48 q44 0 44 48"/></g>'
          '<rect x="550" y="136" width="20" height="34" rx="8" fill="#E74C3C"/><rect x="638" y="136" width="20" height="34" rx="8" fill="#E74C3C"/>')
    return s


# ---------------------------------------------------------------- 2. Dân gian Việt Nam
def tre(x, y0, y1, dot=46, mau='#7CB342', toi='#558B2F', rong=12):
    s = f'<rect x="{x - rong / 2}" y="{y0}" width="{rong}" height="{y1 - y0}" fill="{mau}"/>'
    s += f'<rect x="{x - rong / 2 + 2}" y="{y0}" width="3" height="{y1 - y0}" fill="#fff" opacity=".25"/>'
    y = y0 + dot / 2
    while y < y1:
        s += f'<rect x="{x - rong / 2 - 1.5}" y="{y:.0f}" width="{rong + 3}" height="4" rx="2" fill="{toi}"/>'
        y += dot
    return s


def la_tre(x, y, goc, dai=30, mau='#8BC34A'):
    return (f'<path transform="translate({x},{y}) rotate({goc})" d="M0 0 Q{dai * .5} -{dai * .22:.1f} {dai} 0 Q{dai * .5} {dai * .22:.1f} 0 0Z" fill="{mau}"/>')


def dg_le(h, lech):
    s = ''
    for x, l in ((10, 0), (W - 10, 23)):
        s += tre(x, -10, h + 10, 46, rong=11)
        y = 30 + (lech + l) % 80
        while y < h:
            s += la_tre(x, y, 200 if x < 400 else -20, 26) + la_tre(x, y + 6, 160 if x < 400 else 20, 22, '#9CCC65')
            y += 80
    return s


def mai_nha(x, y, rong, cao, mau='#C0392B'):
    """Mái ngói cong (đình làng / nhà quê)."""
    t = (f'<path d="M{x} {y + cao} Q{x + 10} {y + cao - 6} {x + 18} {y + 10} L{x + rong - 18} {y + 10} '
         f'Q{x + rong - 10} {y + cao - 6} {x + rong} {y + cao} Q{x + rong / 2} {y + cao - 14} {x} {y + cao}Z" fill="{mau}"/>')
    for i in range(1, 9):
        xx = x + 18 + (rong - 36) * i / 9
        t += f'<line x1="{xx:.1f}" y1="{y + 12}" x2="{xx + (xx - x - rong / 2) * .08:.1f}" y2="{y + cao - 8}" stroke="#922B21" stroke-width="2"/>'
    t += f'<path d="M{x + 6} {y + 10} L{x + rong - 6} {y + 10}" stroke="#7B241C" stroke-width="6" stroke-linecap="round"/>'
    t += (f'<path d="M{x + 4} {y + 10} q-10 -2 -12 -14" stroke="#7B241C" stroke-width="5" fill="none" stroke-linecap="round"/>'
          f'<path d="M{x + rong - 4} {y + 10} q10 -2 12 -14" stroke="#7B241C" stroke-width="5" fill="none" stroke-linecap="round"/>')
    return t


def dg_top():
    s = dg_le(TOPH, 0)
    # nhà quê mái ngói, tường vàng
    s += ('<rect x="78" y="52" width="150" height="22" fill="#F5CBA7"/><rect x="138" y="58" width="30" height="16" fill="#8E5A2B"/>'
          '<rect x="92" y="58" width="22" height="12" fill="#8E5A2B"/><rect x="192" y="58" width="22" height="12" fill="#8E5A2B"/>')
    s += mai_nha(58, 16, 190, 44)
    # chim én
    for x, y, k in ((300, 26, 1), (334, 14, .8), (362, 34, .7)):
        s += f'<path transform="translate({x},{y}) scale({k})" d="M-16 0 Q-8 -8 0 2 Q8 -8 16 0 Q8 -3 0 6 Q-8 -3 -16 0Z" fill="#34495E"/>'
    # cánh diều
    s += ('<g transform="translate(430,10) rotate(12)"><path d="M0 0 L26 24 L0 52 L-26 24Z" fill="#F39C12"/><path d="M0 0 L0 52 M-26 24 L26 24" stroke="#A04000" stroke-width="2"/>'
          '<path d="M0 52 q10 12 -2 22 q-12 10 2 22" stroke="#A04000" stroke-width="2" fill="none"/>'
          '<path d="M-4 62 l8 4 l-8 4z M-6 82 l8 4 l-8 4z" fill="#E74C3C"/></g>')
    s += ky('#8E2C1F', '#7CB342')
    return s


def cay_da(x, y):
    s = (f'<path d="M{x + 40} {y + 200} q6 -70 -4 -120 h40 q-10 50 -4 120z" fill="#795548"/>'
         f'<g stroke="#6D4C41" stroke-width="3" fill="none">'
         f'<path d="M{x + 20} {y + 90} q-6 50 -2 110"/><path d="M{x + 98} {y + 90} q8 50 2 110"/><path d="M{x + 6} {y + 70} q-4 60 0 130"/>'
         f'<path d="M{x + 118} {y + 72} q6 60 0 128"/></g>')
    for cx, cy, r, m in ((x + 30, y + 52, 44, '#558B2F'), (x + 94, y + 46, 48, '#689F38'), (x + 62, y + 18, 46, '#7CB342'),
                         (x + 130, y + 72, 34, '#558B2F'), (x + 0, y + 80, 32, '#689F38'), (x + 70, y + 74, 40, '#8BC34A')):
        s += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{m}"/>'
    return s


def trau(x, y):
    return (f'<g transform="translate({x},{y})">'
            '<path d="M20 20 q60 -22 120 0 q8 22 0 40 h-10 v34 h-12 v-30 h-66 v30 h-12 v-36 q-26 -8 -20 -38z" fill="#5D6D7E"/>'
            '<path d="M140 18 q22 -6 30 10 q8 18 -8 28 q-14 6 -26 -6z" fill="#5D6D7E"/>'
            '<path d="M150 14 q-6 -20 12 -24 q-8 10 -4 22z M168 14 q12 -18 28 -10 q-16 2 -22 16z" fill="#ECE5D8"/>'
            '<circle cx="160" cy="30" r="3" fill="#fff"/><circle cx="160" cy="30" r="1.6" fill="#222"/>'
            '<ellipse cx="170" cy="46" rx="7" ry="5" fill="#85929E"/>'
            '<path d="M20 26 q-14 4 -12 26" stroke="#5D6D7E" stroke-width="4" fill="none" stroke-linecap="round"/>'
            # em bé thổi sáo trên lưng trâu
            '<circle cx="78" cy="-24" r="11" fill="#F5CBA7"/><path d="M62 -30 q16 -18 32 0z" fill="#F1C40F"/>'
            '<path d="M66 -14 h24 l4 30 h-32z" fill="#3498DB"/><line x1="86" y1="-20" x2="112" y2="-12" stroke="#8E5A2B" stroke-width="3"/>'
            '</g>')


def dg_bot():
    s = dg_le(BOTH, 37)
    # ruộng lúa
    s += '<path d="M0 168 Q200 150 400 166 T794 160 V225 H0Z" fill="#C5E1A5"/>'
    for i in range(30):
        x = 14 + i * 27
        s += (f'<path d="M{x} 222 q-2 -16 -8 -26 M{x} 222 q0 -18 2 -30 M{x} 222 q4 -14 10 -22" stroke="#7CB342" stroke-width="2.5" fill="none" stroke-linecap="round"/>')
    s += '<path d="M0 200 Q200 190 400 202 T794 198" stroke="#AED581" stroke-width="3" fill="none"/>'
    s += cay_da(18, 10)
    s += trau(440, 112)
    # nón lá
    s += '<path d="M330 196 l30 -26 l30 26z" fill="#F7DC6F" stroke="#B7950B" stroke-width="2"/><path d="M340 188 h40 M348 181 h24" stroke="#B7950B" stroke-width="1.5"/>'
    return s


# ---------------------------------------------------------------- 3. Động vật đáng yêu
def dv_le(h, lech):
    s = ''
    y = 30 + lech
    i = 0
    while y < h:
        s += chan(20, y, .9, '#F8BBD0', 20 if i % 2 else -10) + chan(W - 20, y + 40, .9, '#F8BBD0', -20 if i % 2 else 10)
        y += 80
        i += 1
    return s


def meo(x, y):
    return (f'<g transform="translate({x},{y})">'
            '<path d="M-40 -18 L-34 -60 L-10 -36Z M40 -18 L34 -60 L10 -36Z" fill="#FFB74D"/>'
            '<path d="M-34 -24 L-31 -50 L-17 -36Z M34 -24 L31 -50 L17 -36Z" fill="#FFCCBC"/>'
            '<ellipse cx="0" cy="0" rx="46" ry="40" fill="#FFB74D"/>'
            '<path d="M-10 -38 q4 8 0 16 M0 -40 v16 M10 -38 q-4 8 0 16" stroke="#F57C00" stroke-width="3" fill="none" stroke-linecap="round"/>'
            '<ellipse cx="-16" cy="-2" rx="6" ry="8" fill="#3E2723"/><ellipse cx="16" cy="-2" rx="6" ry="8" fill="#3E2723"/>'
            '<circle cx="-14" cy="-5" r="2.2" fill="#fff"/><circle cx="18" cy="-5" r="2.2" fill="#fff"/>'
            '<path d="M-4 10 L4 10 L0 15Z" fill="#E91E63"/><path d="M0 15 q-6 8 -12 2 M0 15 q6 8 12 2" stroke="#3E2723" stroke-width="2" fill="none" stroke-linecap="round"/>'
            '<ellipse cx="-28" cy="12" rx="7" ry="4" fill="#FF8A80" opacity=".7"/><ellipse cx="28" cy="12" rx="7" ry="4" fill="#FF8A80" opacity=".7"/>'
            '<path d="M-30 8 h-22 M-30 14 l-20 6 M30 8 h22 M30 14 l20 6" stroke="#8D6E63" stroke-width="1.6"/>'
            # hai chân bám mép giấy
            '<ellipse cx="-26" cy="38" rx="14" ry="10" fill="#FFB74D" stroke="#F57C00" stroke-width="2"/>'
            '<ellipse cx="26" cy="38" rx="14" ry="10" fill="#FFB74D" stroke="#F57C00" stroke-width="2"/></g>')


def tho(x, y):
    return (f'<g transform="translate({x},{y})">'
            '<ellipse cx="-16" cy="-56" rx="11" ry="34" fill="#fff" stroke="#E1BEE7" stroke-width="3" transform="rotate(-10 -16 -56)"/>'
            '<ellipse cx="16" cy="-56" rx="11" ry="34" fill="#fff" stroke="#E1BEE7" stroke-width="3" transform="rotate(10 16 -56)"/>'
            '<ellipse cx="-16" cy="-56" rx="5" ry="24" fill="#F8BBD0" transform="rotate(-10 -16 -56)"/>'
            '<ellipse cx="16" cy="-56" rx="5" ry="24" fill="#F8BBD0" transform="rotate(10 16 -56)"/>'
            '<ellipse cx="0" cy="0" rx="40" ry="35" fill="#fff" stroke="#E1BEE7" stroke-width="3"/>'
            '<circle cx="-13" cy="-4" r="5.5" fill="#4A148C"/><circle cx="13" cy="-4" r="5.5" fill="#4A148C"/>'
            '<circle cx="-11" cy="-6" r="2" fill="#fff"/><circle cx="15" cy="-6" r="2" fill="#fff"/>'
            '<ellipse cx="0" cy="8" rx="4" ry="3" fill="#F06292"/><path d="M0 11 q-5 6 -9 2 M0 11 q5 6 9 2" stroke="#4A148C" stroke-width="2" fill="none"/>'
            '<ellipse cx="-24" cy="10" rx="6" ry="3.5" fill="#F8BBD0"/><ellipse cx="24" cy="10" rx="6" ry="3.5" fill="#F8BBD0"/>'
            '<ellipse cx="-22" cy="34" rx="12" ry="9" fill="#fff" stroke="#E1BEE7" stroke-width="2"/>'
            '<ellipse cx="22" cy="34" rx="12" ry="9" fill="#fff" stroke="#E1BEE7" stroke-width="2"/></g>')


def gau(x, y, k=1):
    return (f'<g transform="translate({x},{y}) scale({k})">'
            '<ellipse cx="0" cy="70" rx="56" ry="52" fill="#A1887F"/><ellipse cx="0" cy="78" rx="34" ry="32" fill="#D7CCC8"/>'
            '<circle cx="-34" cy="-30" r="16" fill="#A1887F"/><circle cx="34" cy="-30" r="16" fill="#A1887F"/>'
            '<circle cx="-34" cy="-30" r="8" fill="#D7CCC8"/><circle cx="34" cy="-30" r="8" fill="#D7CCC8"/>'
            '<circle cx="0" cy="0" r="44" fill="#A1887F"/><ellipse cx="0" cy="14" rx="18" ry="13" fill="#D7CCC8"/>'
            '<ellipse cx="0" cy="8" rx="7" ry="5" fill="#4E342E"/><path d="M0 13 v6 M0 19 q-6 5 -10 0 M0 19 q6 5 10 0" stroke="#4E342E" stroke-width="2" fill="none"/>'
            '<circle cx="-15" cy="-8" r="5" fill="#3E2723"/><circle cx="15" cy="-8" r="5" fill="#3E2723"/>'
            '<circle cx="-13" cy="-10" r="1.8" fill="#fff"/><circle cx="17" cy="-10" r="1.8" fill="#fff"/>'
            '<ellipse cx="-27" cy="8" rx="6" ry="3.5" fill="#FF8A80" opacity=".6"/><ellipse cx="27" cy="8" rx="6" ry="3.5" fill="#FF8A80" opacity=".6"/>'
            '<ellipse cx="-40" cy="112" rx="18" ry="12" fill="#8D6E63"/><ellipse cx="40" cy="112" rx="18" ry="12" fill="#8D6E63"/></g>')


def ga_con(x, y):
    return (f'<g transform="translate({x},{y})"><ellipse cx="0" cy="8" rx="26" ry="24" fill="#FFEB3B"/><circle cx="0" cy="-20" r="18" fill="#FFEB3B"/>'
            '<path d="M-4 -34 q4 -10 8 0" stroke="#FBC02D" stroke-width="3" fill="none"/>'
            '<circle cx="-7" cy="-22" r="3" fill="#333"/><circle cx="7" cy="-22" r="3" fill="#333"/><path d="M-5 -14 L5 -14 L0 -8Z" fill="#FF9800"/>'
            '<path d="M-22 6 q-12 -2 -10 10 q8 2 12 -4" fill="#FDD835"/><path d="M-8 30 v6 M8 30 v6" stroke="#FF9800" stroke-width="3"/></g>')


def cho(x, y):
    return (f'<g transform="translate({x},{y})">'
            '<ellipse cx="0" cy="74" rx="48" ry="50" fill="#FFF3E0" stroke="#D7A86E" stroke-width="3"/>'
            '<circle cx="0" cy="0" r="42" fill="#FFF3E0" stroke="#D7A86E" stroke-width="3"/>'
            '<path d="M-36 -22 q-26 10 -20 50 q14 4 22 -20z M36 -22 q26 10 20 50 q-14 4 -22 -20z" fill="#A1673B"/>'
            '<circle cx="14" cy="-6" r="13" fill="#E0B98A" opacity=".7"/>'
            '<circle cx="-14" cy="-4" r="5" fill="#3E2723"/><circle cx="14" cy="-4" r="5" fill="#3E2723"/>'
            '<circle cx="-12" cy="-6" r="1.8" fill="#fff"/><circle cx="16" cy="-6" r="1.8" fill="#fff"/>'
            '<ellipse cx="0" cy="12" rx="7" ry="5" fill="#3E2723"/><path d="M0 17 q-7 8 -12 2 M0 17 q7 8 12 2" stroke="#3E2723" stroke-width="2" fill="none"/>'
            '<path d="M-6 24 q6 12 12 0z" fill="#F06292"/>'
            '<ellipse cx="-30" cy="116" rx="16" ry="10" fill="#FFF3E0" stroke="#D7A86E" stroke-width="2"/>'
            '<ellipse cx="30" cy="116" rx="16" ry="10" fill="#FFF3E0" stroke="#D7A86E" stroke-width="2"/></g>')


def hoa(x, y, mau, r=9):
    s = f'<g transform="translate({x},{y})">'
    for i in range(5):
        a = math.radians(i * 72)
        s += f'<circle cx="{r * math.cos(a):.1f}" cy="{r * math.sin(a):.1f}" r="{r * .75:.1f}" fill="{mau}"/>'
    return s + f'<circle r="{r * .55:.1f}" fill="#FFEB3B"/></g>'


def dv_top():
    s = dv_le(TOPH, 120)
    s += meo(150, 52) + tho(470, 52)
    s += tim(280, 18, 1.1, '#F48FB1') + tim(330, 40, .8, '#CE93D8') + tim(536, 14, .9, '#F48FB1')
    s += chan(380, 22, .9, '#F8BBD0', 15) + chan(24, 40, 1, '#F8BBD0', -20)
    s += sao(250, 50, 9, '#FFD54F', 10) + sao(400, 52, 7, '#FFD54F')
    s += ky('#C2185B', '#FFB74D')
    return s


def dv_bot():
    s = dv_le(BOTH, 0)
    s += '<path d="M0 186 Q120 170 260 184 T520 182 T794 178 V225 H0Z" fill="#C8E6C9"/>'
    s += gau(70, 62, .95)
    s += ga_con(320, 174) + ga_con(372, 182)
    s += cho(712, 70)
    for x, m in ((200, '#F48FB1'), (250, '#CE93D8'), (450, '#81D4FA'), (520, '#F48FB1'), (590, '#FFCC80')):
        s += f'<line x1="{x}" y1="206" x2="{x}" y2="190" stroke="#66BB6A" stroke-width="3"/>' + hoa(x, 186, m)
    s += tim(470, 150, .8, '#F48FB1')
    return s


# ---------------------------------------------------------------- 4. Vũ trụ
def vt_sao(h, seed):
    rnd = random.Random(seed)
    s = ''
    for _ in range(int(h / 14)):
        x = rnd.choice([rnd.uniform(4, 36), rnd.uniform(W - 36, W - 4)])
        y = rnd.uniform(3, h - 3)
        r = rnd.choice([1, 1.3, 1.6, 2.2])
        s += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#fff" opacity="{rnd.uniform(.5, 1):.2f}"/>'
    return s


def vt_top():
    rnd = random.Random(7)
    s = vt_sao(TOPH, 11)
    for _ in range(40):
        s += f'<circle cx="{rnd.uniform(40, 560):.1f}" cy="{rnd.uniform(4, 66):.1f}" r="{rnd.choice([1, 1.4, 2])}" fill="#fff" opacity="{rnd.uniform(.5, 1):.2f}"/>'
    # sao Thổ
    s += ('<g transform="translate(78,64) rotate(-18)"><ellipse rx="70" ry="16" fill="none" stroke="#FFCC80" stroke-width="8"/>'
          '<circle r="42" fill="#FF8A65"/><path d="M-40 -10 q40 10 80 0" stroke="#FFAB91" stroke-width="7" fill="none"/>'
          '<path d="M-36 12 q36 10 72 0" stroke="#F4511E" stroke-width="5" fill="none" opacity=".6"/>'
          '<path d="M-70 0 a70 16 0 0 0 140 0" fill="none" stroke="#FFE0B2" stroke-width="8"/></g>')
    # trăng khuyết
    s += '<path d="M330 14 a26 26 0 1 0 22 40 a20 20 0 1 1 -22 -40z" fill="#FFF59D"/>'
    # sao chổi
    s += ('<path d="M420 20 L520 52" stroke="url(#saoChoi)" stroke-width="5" stroke-linecap="round"/>'
          '<defs><linearGradient id="saoChoi" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>'
          '<circle cx="520" cy="52" r="5" fill="#fff"/>')
    s += sao(250, 30, 10, '#FFD54F') + sao(600, 20, 7, '#FFD54F') + sao(200, 64, 6, '#B39DDB')
    # tên lửa bên phải
    s += ('<g transform="translate(772,150) rotate(20)"><path d="M0 -50 q16 18 14 56 h-28 q-2 -38 14 -56z" fill="#ECEFF1"/>'
          '<circle cx="0" cy="-14" r="7" fill="#4FC3F7" stroke="#455A64" stroke-width="3"/>'
          '<path d="M-14 0 l-10 18 l10 -4z M14 0 l10 18 l-10 -4z" fill="#E53935"/>'
          '<path d="M-8 6 q8 26 16 0z" fill="#FFB300"/></g>')
    s += ky('#FFD54F', '#8C9EFF')
    return s


def vt_bot():
    s = vt_sao(BOTH, 13)
    rnd = random.Random(9)
    for _ in range(30):
        s += f'<circle cx="{rnd.uniform(200, 660):.1f}" cy="{rnd.uniform(170, 222):.1f}" r="{rnd.choice([1, 1.4])}" fill="#fff" opacity=".8"/>'
    # Trái Đất góc trái
    s += ('<g><circle cx="60" cy="190" r="110" fill="#29B6F6"/>'
          '<path d="M-10 120 q40 -30 70 0 q20 20 0 40 q-30 10 -40 40 q-30 0 -30 -80z M80 110 q30 -10 50 20 q10 30 -20 40 q-20 -20 -30 -60z M90 200 q30 -10 60 10 l-10 40 h-60z" fill="#66BB6A"/>'
          '<circle cx="60" cy="190" r="110" fill="none" stroke="#B3E5FC" stroke-width="5" opacity=".6"/></g>')
    # đĩa bay
    s += ('<g transform="translate(420,186)"><ellipse cx="0" cy="0" rx="58" ry="14" fill="#B0BEC5"/>'
          '<path d="M-26 -6 q0 -26 26 -26 q26 0 26 26z" fill="#80DEEA" opacity=".9"/>'
          '<circle cx="0" cy="-14" r="9" fill="#9CCC65"/><circle cx="-3" cy="-16" r="2" fill="#222"/><circle cx="4" cy="-16" r="2" fill="#222"/>'
          '<circle cx="-34" cy="2" r="4" fill="#FFEB3B"/><circle cx="0" cy="6" r="4" fill="#FF7043"/><circle cx="34" cy="2" r="4" fill="#FFEB3B"/></g>')
    # tên lửa phóng
    s += ('<g transform="translate(724,120)"><path d="M0 -64 q24 26 20 80 h-40 q-4 -54 20 -80z" fill="#ECEFF1"/>'
          '<path d="M0 -64 q12 12 16 26 h-32 q4 -14 16 -26z" fill="#E53935"/>'
          '<circle cx="0" cy="-12" r="10" fill="#4FC3F7" stroke="#455A64" stroke-width="4"/>'
          '<path d="M-20 4 l-16 28 l16 -6z M20 4 l16 28 l-16 -6z" fill="#E53935"/>'
          '<path d="M-12 18 q12 56 24 0z" fill="#FFB300"/><path d="M-6 18 q6 32 12 0z" fill="#FFF176"/></g>')
    s += sao(300, 190, 9, '#FFD54F') + sao(560, 200, 7, '#FFD54F') + sao(620, 176, 5, '#B39DDB')
    return s


# ---------------------------------------------------------------- 5. Đại dương
def dd_le(h, seed):
    rnd = random.Random(seed)
    s = ''
    y = 10
    while y < h:
        s += bong(rnd.uniform(10, 30), y, rnd.choice([4, 5, 7]), '#4FC3F7')
        s += bong(rnd.uniform(W - 30, W - 10), y + rnd.uniform(10, 30), rnd.choice([4, 6]), '#4FC3F7')
        y += rnd.uniform(34, 52)
    return s


def ca(x, y, k, mau, soc='#fff', lat=False):
    t = f'translate({x},{y}) scale({-k if lat else k},{k})'
    return (f'<g transform="{t}"><path d="M-30 0 q20 -24 46 -8 l16 -12 v40 l-16 -12 q-26 16 -46 -8z" fill="{mau}"/>'
            f'<path d="M-4 -12 v24 M6 -12 v22" stroke="{soc}" stroke-width="4" opacity=".8"/>'
            '<circle cx="-18" cy="-3" r="4" fill="#fff"/><circle cx="-18" cy="-3" r="2" fill="#222"/></g>')


def dd_top():
    s = dd_le(TOPH, 4)
    s += '<circle cx="34" cy="26" r="40" fill="#FFD54F"/>' + ''.join(
        f'<line x1="{34 + 48 * math.cos(math.radians(a)):.1f}" y1="{26 + 48 * math.sin(math.radians(a)):.1f}" x2="{34 + 62 * math.cos(math.radians(a)):.1f}" y2="{26 + 62 * math.sin(math.radians(a)):.1f}" stroke="#FFB300" stroke-width="4" stroke-linecap="round"/>'
        for a in range(0, 100, 25))
    # sóng
    s += '<path d="M100 66 q30 -26 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 V72 H100Z" fill="#4FC3F7"/>'
    s += '<path d="M100 66 q30 -26 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#0288D1" stroke-width="3" fill="none"/>'
    s += '<path d="M124 50 q10 -8 20 -2 M244 50 q10 -8 20 -2 M364 50 q10 -8 20 -2 M484 50 q10 -8 20 -2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'
    # thuyền buồm
    s += ('<g transform="translate(300,6)"><path d="M0 44 h60 l-10 14 h-40z" fill="#8D6E63"/><line x1="30" y1="0" x2="30" y2="44" stroke="#5D4037" stroke-width="3"/>'
          '<path d="M32 2 l24 38 h-24z" fill="#fff" stroke="#90A4AE" stroke-width="1.5"/><path d="M28 8 l-20 32 h20z" fill="#FF7043"/></g>')
    # hải âu
    for x, y in ((180, 22), (210, 12), (420, 18)):
        s += f'<path d="M{x - 12} {y} q6 -8 12 0 q6 -8 12 0" stroke="#37474F" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
    s += ky('#01579B', '#FF7043')
    return s


def san_ho(x, y, mau):
    return (f'<g transform="translate({x},{y})" stroke="{mau}" stroke-width="9" fill="none" stroke-linecap="round">'
            '<path d="M0 0 v-60 M0 -30 q-22 -6 -24 -34 M0 -44 q20 -6 22 -30 M-24 -64 q-6 -8 -12 -6 M22 -74 q4 -10 12 -8"/></g>')


def rong_bien(x, y, cao, mau):
    return f'<path d="M{x} {y} q-12 -{cao * .25:.0f} 0 -{cao * .5:.0f} q12 -{cao * .25:.0f} 0 -{cao * .5:.0f}" stroke="{mau}" stroke-width="7" fill="none" stroke-linecap="round"/>'


def sao_bien(x, y, r, mau):
    return sao(x, y, r, mau, 12) + f'<circle cx="{x}" cy="{y}" r="{r * .2:.1f}" fill="#fff" opacity=".6"/>'


def bach_tuoc(x, y):
    s = f'<g transform="translate({x},{y})">'
    for i in range(6):
        xx = -30 + i * 12
        s += f'<path d="M{xx} 20 q{-8 if i % 2 else 8} 20 {4 if i % 2 else -4} 40" stroke="#BA68C8" stroke-width="9" fill="none" stroke-linecap="round"/>'
    return s + ('<ellipse cx="0" cy="0" rx="40" ry="36" fill="#CE93D8"/>'
                '<circle cx="-14" cy="0" r="7" fill="#fff"/><circle cx="14" cy="0" r="7" fill="#fff"/>'
                '<circle cx="-12" cy="1" r="3.5" fill="#222"/><circle cx="16" cy="1" r="3.5" fill="#222"/>'
                '<path d="M-8 16 q8 8 16 0" stroke="#6A1B9A" stroke-width="3" fill="none" stroke-linecap="round"/>'
                '<ellipse cx="-26" cy="12" rx="6" ry="3.5" fill="#F48FB1"/><ellipse cx="26" cy="12" rx="6" ry="3.5" fill="#F48FB1"/></g>')


def dd_bot():
    s = dd_le(BOTH, 8)
    s += '<path d="M0 190 Q140 172 300 188 T620 184 T794 180 V225 H0Z" fill="#FFE0B2"/>'
    s += '<g fill="#FFCC80">' + ''.join(f'<circle cx="{x}" cy="{y}" r="2.5"/>' for x, y in ((60, 205), (140, 214), (240, 200), (380, 210), (500, 204), (640, 214), (720, 200))) + '</g>'
    s += rong_bien(30, 200, 150, '#43A047') + rong_bien(52, 204, 110, '#66BB6A') + rong_bien(560, 196, 90, '#43A047')
    s += san_ho(110, 200, '#FF7043') + san_ho(470, 196, '#F06292')
    s += sao_bien(230, 198, 18, '#FF8A65') + sao_bien(610, 204, 13, '#FFD54F')
    s += ca(300, 150, 1.1, '#FFB300', '#fff') + ca(380, 118, .8, '#4FC3F7', '#fff', True) + ca(170, 112, .7, '#EF5350', '#fff', True)
    s += bach_tuoc(720, 120)
    s += bong(330, 118, 6, '#4FC3F7') + bong(342, 96, 4, '#4FC3F7') + bong(150, 90, 5, '#4FC3F7')
    return s


# ---------------------------------------------------------------- Ghép
MAU = [
    # mã, tên, nền lề, khung giấy, viền khung, top, bot, lề (cho mid)
    ("may-tinh", "Máy tính – linh kiện", "#E6F0FB", "#FFFFFF", "#2F80ED", mt_top, mt_bot, lambda h: mt_le(h, 5)),
    ("dan-gian", "Dân gian Việt Nam", "#FBF0D6", "#FFFDF6", "#B5651D", dg_top, dg_bot, lambda h: dg_le(h, 0)),
    ("dong-vat", "Động vật đáng yêu", "#FFEFF5", "#FFFFFF", "#F06292", dv_top, dv_bot, lambda h: dv_le(h, 0)),
    ("vu-tru", "Vũ trụ", "#1F2456", "#FFFFFF", "#FFC94A", vt_top, vt_bot, lambda h: vt_sao(h, 3)),
    ("dai-duong", "Đại dương", "#D8F3FC", "#FFFFFF", "#29A9E0", dd_top, dd_bot, lambda h: dd_le(h, 2)),
]


def khung(nen, giay, vien, y0, y1):
    return (f'<rect width="{W}" height="100%" fill="{nen}"/>'
            f'<rect x="{X0}" y="{y0}" width="{X1 - X0}" height="{y1 - y0}" rx="{R}" fill="{giay}" stroke="{vien}" stroke-width="4"/>')


def main():
    thu_muc = os.path.join(GOC, "assets", "vien")
    ds = [{"ma": "mac-dinh", "ten": "Cô Thùy Tin (mặc định)"}]
    for ma, ten, nen, giay, vien, top, bot, le in MAU:
        d = os.path.join(thu_muc, ma)
        os.makedirs(d, exist_ok=True)
        t, b = top(), bot()
        with open(os.path.join(d, "top.svg"), "w", encoding="utf-8") as f:
            f.write(svg(W, TOPH, khung(nen, giay, vien, PT, TOPH + 60) + t))
        with open(os.path.join(d, "mid.svg"), "w", encoding="utf-8") as f:
            f.write(svg(W, MIDH, khung(nen, giay, vien, -60, MIDH + 60) + le(MIDH)))
        with open(os.path.join(d, "bot.svg"), "w", encoding="utf-8") as f:
            f.write(svg(W, BOTH, khung(nen, giay, vien, -60, PB) + b))
        cao_giua = PAGE - TOPH - BOTH
        with open(os.path.join(d, "bg.svg"), "w", encoding="utf-8") as f:
            f.write(svg(W, PAGE, khung(nen, giay, vien, PT, PAGE - BOTH + PB) + f'<g transform="translate(0,{TOPH})">{le(cao_giua)}</g>' + t +
                        f'<g transform="translate(0,{TOPH + cao_giua})">{b}</g>'))
        ds.append({"ma": ma, "ten": ten, "nen": nen})
        print("OK  assets/vien/" + ma)
    with open(os.path.join(thu_muc, "vien.json"), "w", encoding="utf-8") as f:
        json.dump(ds, f, ensure_ascii=False, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
