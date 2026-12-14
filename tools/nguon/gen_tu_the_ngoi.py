#!/usr/bin/env python3
"""Sinh file Scratch "Tư thế ngồi đúng khi dùng máy tính" (Tin học 3 – Bài 4, KNTT).

Chạy:  python3 tools/nguon/gen_tu_the_ngoi.py <thư-mục-sb3-mẫu-có-âm-thanh>
Kết quả: daoscratch/claude/tin3-bai4-tu-the-ngoi-dung.sb3
Âm thanh Pop / Đúng / Sai lấy từ file du-an-dt-k23-tiet-6-hoan-thien.sb3.
"""
import hashlib, json, os, sys, zipfile

GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RA = os.path.join(GOC, "daoscratch/claude/tin3-bai4-tu-the-ngoi-dung.sb3")
MAU = os.path.join(GOC, "daoscratch/claude/du-an-dt-k23-tiet-6-hoan-thien.sb3")
FONT = "Arial, Helvetica, sans-serif"

assets = {}


def md5(b):
    return hashlib.md5(b).hexdigest()


def costume(name, svg, cx=240, cy=180):
    b = svg.encode("utf-8")
    h = md5(b)
    assets[h + ".svg"] = b
    return {"name": name, "bitmapResolution": 1, "dataFormat": "svg", "assetId": h,
            "md5ext": h + ".svg", "rotationCenterX": cx, "rotationCenterY": cy}


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# ------------------------------------------------------------------ hình vẽ
def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
            f'viewBox="0 0 {w} {h}">{body}</svg>')


def text(x, y, s, size=16, color="#333", bold=False, anchor="start"):
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" fill="{color}" '
            f'text-anchor="{anchor}"{" font-weight=\"bold\"" if bold else ""}>{esc(s)}</text>')


def phong(chi_tiet=True):
    """Nền phòng máy: tường, sàn, cửa sổ bên trái, bàn và máy tính."""
    b = ['<rect width="480" height="360" fill="#FFF4DC"/>',
         '<rect y="300" width="480" height="60" fill="#E0B07A"/>',
         '<rect y="296" width="480" height="6" fill="#C98F55"/>']
    for x in range(0, 480, 60):
        b.append(f'<line x1="{x}" y1="302" x2="{x+30}" y2="360" stroke="#D29D63" stroke-width="2"/>')
    # cửa sổ
    b.append('<rect x="12" y="48" width="66" height="122" rx="4" fill="#BFE7FF" stroke="#8A5A2B" stroke-width="5"/>'
             '<line x1="45" y1="50" x2="45" y2="168" stroke="#8A5A2B" stroke-width="4"/>'
             '<line x1="14" y1="108" x2="76" y2="108" stroke="#8A5A2B" stroke-width="4"/>'
             '<circle cx="30" cy="72" r="9" fill="#FFD43B"/>'
             '<path d="M50 96 q8 -10 16 0 q6 -6 10 2 z" fill="#fff"/>')
    # bàn
    b.append('<rect x="160" y="200" width="112" height="9" rx="2" fill="#A86B32"/>'
             '<rect x="166" y="209" width="8" height="91" fill="#8A5527"/>'
             '<rect x="258" y="209" width="8" height="91" fill="#8A5527"/>')
    # bàn phím + chuột
    b.append('<rect x="176" y="194" width="36" height="6" rx="2" fill="#555"/>'
             '<rect x="179" y="192" width="30" height="3" rx="1" fill="#888"/>'
             '<ellipse cx="222" cy="197" rx="5" ry="3" fill="#666"/>')
    # màn hình (nhìn nghiêng, mặt quay về bên trái)
    b.append('<rect x="240" y="196" width="26" height="5" rx="2" fill="#444"/>'
             '<rect x="249" y="160" width="7" height="38" fill="#555"/>'
             '<polygon points="230,104 254,96 254,174 230,168" fill="#333"/>'
             '<polygon points="234,109 250,103 250,167 234,163" fill="#7FD3FF"/>'
             '<polygon points="236,114 248,110 248,124 236,127" fill="#fff" opacity="0.5"/>')
    return "".join(b)


DA, AO, QUAN, TOC = "#F6C9A0", "#4DA3FF", "#2F4A8A", "#3B2A20"


def ghe():
    return ('<rect x="92" y="150" width="8" height="80" rx="3" fill="#C0392B"/>'
            '<rect x="92" y="224" width="58" height="9" rx="3" fill="#E74C3C"/>'
            '<rect x="98" y="233" width="6" height="67" fill="#7F8C8D"/>'
            '<rect x="140" y="233" width="6" height="67" fill="#7F8C8D"/>')


def line(p, q, w, c):
    return (f'<line x1="{p[0]}" y1="{p[1]}" x2="{q[0]}" y2="{q[1]}" stroke="{c}" '
            f'stroke-width="{w}" stroke-linecap="round"/>')


def ban_nho(hip, shoulder, head, knee, foot, elbow, hand, lung_cong=None, mat_cui=False):
    """Bạn nhỏ nhìn nghiêng, quay mặt sang phải (về phía máy tính)."""
    b = [ghe()]
    # chân
    b.append(line(hip, knee, 20, QUAN))
    b.append(line(knee, foot, 15, QUAN))
    b.append(f'<ellipse cx="{foot[0]+7}" cy="{foot[1]+3}" rx="13" ry="6" fill="#333"/>')
    # thân
    if lung_cong:
        b.append(f'<path d="M{hip[0]} {hip[1]} Q{lung_cong[0]} {lung_cong[1]} {shoulder[0]} {shoulder[1]}" '
                 f'stroke="{AO}" stroke-width="26" fill="none" stroke-linecap="round"/>')
    else:
        b.append(line(hip, shoulder, 26, AO))
    # tay
    b.append(line(shoulder, elbow, 11, AO))
    b.append(line(elbow, hand, 9, DA))
    b.append(f'<circle cx="{hand[0]}" cy="{hand[1]}" r="5" fill="{DA}"/>')
    # cổ + đầu
    b.append(line(shoulder, head, 9, DA))
    hx, hy = head
    b.append(f'<circle cx="{hx}" cy="{hy}" r="18" fill="{DA}"/>')
    b.append(f'<path d="M{hx-18} {hy+4} Q{hx-20} {hy-22} {hx+2} {hy-19} Q{hx+16} {hy-18} {hx+18} {hy-6} '
             f'Q{hx+4} {hy-12} {hx-4} {hy-4} Q{hx-8} {hy+6} {hx-18} {hy+4} z" fill="{TOC}"/>')
    b.append(f'<circle cx="{hx-4}" cy="{hy+2}" r="4" fill="#E8B08A"/>')  # tai
    if mat_cui:
        b.append(f'<path d="M{hx+8} {hy+1} q3 2 6 0" stroke="#222" stroke-width="2" fill="none"/>')
    else:
        b.append(f'<circle cx="{hx+10}" cy="{hy-1}" r="2.6" fill="#222"/>')
    b.append(f'<path d="M{hx+9} {hy+9} q4 3 8 0" stroke="#B5523B" stroke-width="2" fill="none" stroke-linecap="round"/>')
    return svg(480, 360, "".join(b))


TU_THE = {
    "ngồi đúng": dict(hip=(118, 214), shoulder=(118, 162), head=(126, 136), knee=(170, 216),
                      foot=(170, 292), elbow=(132, 194), hand=(186, 192)),
    "gù lưng": dict(hip=(118, 214), shoulder=(140, 172), head=(158, 160), knee=(170, 216),
                    foot=(170, 292), elbow=(150, 196), hand=(190, 192), lung_cong=(104, 176), mat_cui=True),
    "ngồi gần": dict(hip=(126, 214), shoulder=(166, 166), head=(190, 142), knee=(178, 216),
                     foot=(178, 292), elbow=(172, 194), hand=(198, 192)),
    "co chân": dict(hip=(118, 214), shoulder=(118, 162), head=(126, 136), knee=(150, 172),
                    foot=(140, 214), elbow=(132, 194), hand=(186, 192)),
}

BUOC = [
    ("Lưng thẳng", ["Ngồi thẳng lưng,", "lưng tựa vào ghế,", "vai thả lỏng."], "#2E9E44"),
    ("Mắt nhìn thẳng", ["Mắt nhìn thẳng vào", "màn hình, cách màn", "hình 50 – 80 cm."], "#1C7ED6"),
    ("Đặt tay đúng", ["Tay đặt thoải mái,", "ngang bàn phím."], "#E8590C"),
    ("Chân chạm sàn", ["Hai chân đặt vuông góc,", "bàn chân chạm sàn nhà."], "#9C36B5"),
    ("Ánh sáng", ["Ánh sáng không chiếu", "thẳng vào màn hình", "và vào mắt."], "#F08C00"),
]


def the(so, tieu_de, dong, mau, y0=16):
    h = 70 + 24 * len(dong)
    b = [f'<rect x="282" y="{y0}" width="188" height="{h}" rx="16" fill="#fff" stroke="{mau}" stroke-width="4"/>',
         f'<circle cx="306" cy="{y0+30}" r="17" fill="{mau}"/>',
         text(306, y0 + 37, str(so), 20, "#fff", True, "middle"),
         text(330, y0 + 37, tieu_de, 17 if len(tieu_de) < 15 else 14, mau, True)]
    for i, d in enumerate(dong):
        b.append(text(294, y0 + 72 + 24 * i, d, 15, "#333"))
    return "".join(b)


def chi_dan(i):
    tieu_de, dong, mau = BUOC[i]
    o = []
    if i == 0:
        o.append('<line x1="98" y1="146" x2="98" y2="226" stroke="#2E9E44" stroke-width="4" stroke-dasharray="8 6"/>'
                 '<circle cx="98" cy="134" r="11" fill="#2E9E44"/>'
                 '<path d="M92 134 l4 4 l8 -8" stroke="#fff" stroke-width="3" fill="none"/>')
    elif i == 1:
        o.append('<circle cx="136" cy="135" r="9" fill="none" stroke="#1C7ED6" stroke-width="3"/>'
                 '<line x1="146" y1="135" x2="224" y2="135" stroke="#1C7ED6" stroke-width="3" stroke-dasharray="7 5"/>'
                 '<polygon points="230,135 220,129 220,141" fill="#1C7ED6"/>'
                 '<rect x="150" y="108" width="72" height="20" rx="8" fill="#1C7ED6"/>'
                 + text(186, 123, "50 – 80 cm", 13, "#fff", True, "middle"))
    elif i == 2:
        o.append('<circle cx="190" cy="194" r="22" fill="none" stroke="#E8590C" stroke-width="4" stroke-dasharray="7 5"/>')
    elif i == 3:
        o.append('<path d="M170 232 h12 v-16" stroke="#9C36B5" stroke-width="3" fill="none"/>'
                 '<circle cx="176" cy="292" r="20" fill="none" stroke="#9C36B5" stroke-width="4" stroke-dasharray="7 5"/>')
    elif i == 4:
        for k, y in enumerate((80, 105, 130, 155)):
            o.append(f'<line x1="80" y1="{y}" x2="{150 + 10*k}" y2="{y + 120}" stroke="#FFC107" '
                     f'stroke-width="5" stroke-linecap="round" opacity="0.75"/>')
        o.append('<rect x="8" y="176" width="86" height="34" rx="8" fill="#F08C00"/>'
                 + text(51, 190, "Ánh sáng chiếu", 11, "#fff", True, "middle")
                 + text(51, 204, "từ bên cạnh", 11, "#fff", True, "middle"))
    return svg(480, 360, "".join(o) + the(i + 1, tieu_de, dong, mau))


def the_do_vui():
    b = ('<rect x="282" y="16" width="188" height="104" rx="16" fill="#fff" stroke="#E64980" stroke-width="4"/>'
         + text(376, 46, "ĐỐ VUI", 20, "#E64980", True, "middle")
         + text(376, 74, "Bạn nhỏ ngồi", 15, "#333", False, "middle")
         + text(376, 96, "ĐÚNG hay SAI?", 16, "#333", True, "middle"))
    return svg(480, 360, b)


def nen_bia():
    b = ['<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6CC5F0"/>'
         '<stop offset="1" stop-color="#B9E8FF"/></linearGradient></defs>',
         '<rect width="480" height="360" fill="url(#g)"/>',
         '<ellipse cx="240" cy="392" rx="330" ry="80" fill="#5CB85C"/>',
         '<rect x="40" y="18" width="400" height="118" rx="20" fill="#fff" opacity="0.94" stroke="#F28C28" stroke-width="4"/>',
         text(240, 56, "TƯ THẾ NGỒI ĐÚNG", 30, "#E8590C", True, "middle"),
         text(240, 88, "khi làm việc với máy tính", 20, "#1C7ED6", True, "middle"),
         text(240, 120, "Tin học 3 – Bài 4 (Kết nối tri thức)", 14, "#868E96", True, "middle")]
    for x, y, r in ((40, 170, 6), (440, 160, 8), (400, 300, 5), (70, 290, 7), (460, 230, 5)):
        b.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity="0.4"/>')
    return svg(480, 360, "".join(b))


def nen_ghi_nho():
    b = ['<rect width="480" height="360" fill="#E7F5FF"/>',
         '<rect x="24" y="12" width="432" height="282" rx="20" fill="#fff" stroke="#1C7ED6" stroke-width="4"/>',
         text(240, 48, "GHI NHỚ: NGỒI ĐÚNG TƯ THẾ", 22, "#1C7ED6", True, "middle")]
    dong = [["Ngồi thẳng lưng, lưng tựa vào ghế."],
            ["Mắt nhìn thẳng màn hình, cách 50 – 80 cm."],
            ["Tay đặt thoải mái, ngang bàn phím."],
            ["Hai chân vuông góc, bàn chân chạm sàn."],
            ["Ánh sáng không chiếu thẳng vào màn hình", "và không chiếu thẳng vào mắt."]]
    for i, (d, (_, _, mau)) in enumerate(zip(dong, BUOC)):
        y = 86 + 42 * i
        b.append(f'<circle cx="54" cy="{y-6}" r="14" fill="{mau}"/>')
        b.append(text(54, y, str(i + 1), 16, "#fff", True, "middle"))
        for j, dd in enumerate(d):
            b.append(text(78, y + 22 * j, dd, 16, "#333"))
    b.append(text(30, 332, "Bấm Tiếp ▶ để chơi Đố vui!", 16, "#E64980", True))
    return svg(480, 360, "".join(b))


def nen_hoan_thanh():
    b = ['<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE066"/>'
         '<stop offset="1" stop-color="#FFF3BF"/></linearGradient></defs>',
         '<rect width="480" height="360" fill="url(#g)"/>',
         text(240, 70, "HOAN HÔ!", 40, "#E8590C", True, "middle"),
         text(240, 104, "Em đã học xong cách ngồi đúng tư thế", 17, "#5C3D00", True, "middle")]
    for x, y in ((60, 60), (420, 50), (90, 250), (400, 240), (240, 150)):
        b.append(f'<polygon points="{x},{y-16} {x+5},{y-5} {x+16},{y-4} {x+7},{y+4} {x+10},{y+16} '
                 f'{x},{y+9} {x-10},{y+16} {x-7},{y+4} {x-16},{y-4} {x-5},{y-5}" fill="#FAB005"/>')
    return svg(480, 360, "".join(b))


def nut(nhan, mau, vien, w=96):
    h = 38
    return svg(w, h + 4, f'<rect x="2" y="4" width="{w-4}" height="{h-4}" rx="17" fill="{vien}"/>'
               f'<rect x="2" y="1" width="{w-4}" height="{h-4}" rx="17" fill="{mau}"/>'
               + text(w / 2, 25, nhan, 17, "#fff", True, "middle"))


# ------------------------------------------------------------------ khối lệnh
class Ids:
    n = 0

    @classmethod
    def new(cls, p="k"):
        cls.n += 1
        return f"{p}{cls.n}"


VARS = {}   # tên -> id
LISTS = {}
MSGS = {}


def var(name):
    return ("var", name)


def lst_item(name, idx):
    return ("data_itemoflist", {"INDEX": ("int", idx)}, {"LIST": ("list", name)})


class Target:
    def __init__(self):
        self.blocks = {}
        self.y = 20

    def _rep(self, val, parent):
        if isinstance(val, tuple) and val[0] == "var":
            return [12, val[1], VARS[val[1]]]
        return self._block(val, parent)

    def _input(self, parent, key, val, kind="text"):
        """Trả về giá trị input JSON."""
        if isinstance(val, tuple) and val and val[0] == "var":
            vid = VARS[val[1]]
            shadow = [10, ""] if kind != "num" else [4, ""]
            return [3, [12, val[1], vid], shadow]
        if isinstance(val, tuple) and val and val[0] == "int":
            v = val[1]
            if isinstance(v, tuple):
                return [3, self._rep(v, parent), [7, "1"]]
            return [1, [7, str(v)]]
        if isinstance(val, tuple) and val and val[0] == "broadcast":
            return [1, [11, val[1], MSGS[val[1]]]]
        if isinstance(val, tuple) and val and val[0] == "menu":   # ("menu", opcode, field, value, reporter|None)
            _, op, field, value, rep = val
            sid = Ids.new("m")
            self.blocks[sid] = {"opcode": op, "next": None, "parent": parent, "inputs": {},
                                "fields": {field: [value, None]}, "shadow": True, "topLevel": False}
            if rep is not None:
                return [3, self._rep(rep, parent), sid]
            return [1, sid]
        if isinstance(val, tuple) and val and val[0] == "bool":
            return [2, self._block(val[1], parent)]
        if isinstance(val, tuple):
            bid = self._block(val, parent)
            return [3, bid, [10, ""] if kind != "num" else [4, ""]]
        if kind == "num":
            return [1, [4, str(val)]]
        if kind == "pos":
            return [1, [6, str(val)]]
        return [1, [10, str(val)]]

    def _fields(self, f):
        out = {}
        for k, v in f.items():
            if isinstance(v, tuple) and v[0] == "var":
                out[k] = [v[1], VARS[v[1]]]
            elif isinstance(v, tuple) and v[0] == "list":
                out[k] = [v[1], LISTS[v[1]]]
            elif isinstance(v, tuple) and v[0] == "msg":
                out[k] = [v[1], MSGS[v[1]]]
            else:
                out[k] = [v, None]
        return out

    NUM_KEYS = {"X", "Y", "SECS", "SIZE", "DX", "DY", "STEPS", "CHANGE"}
    POS_KEYS = {"TIMES"}

    def _block(self, spec, parent, top=False):
        op = spec[0]
        inputs = spec[1] if len(spec) > 1 else {}
        fields = spec[2] if len(spec) > 2 else {}
        bid = Ids.new()
        blk = {"opcode": op, "next": None, "parent": parent, "inputs": {}, "fields": {},
               "shadow": False, "topLevel": top}
        self.blocks[bid] = blk
        for k, v in inputs.items():
            if k.startswith("SUBSTACK"):
                first = self._stack(v, bid)
                if first:
                    blk["inputs"][k] = [2, first]
                continue
            kind = "num" if k in self.NUM_KEYS or (op == "data_changevariableby" and k == "VALUE") else \
                   "pos" if k in self.POS_KEYS else "text"
            blk["inputs"][k] = self._input(bid, k, v, kind)
        blk["fields"] = self._fields(fields)
        return bid

    def _stack(self, stmts, parent):
        first = prev = None
        for s in stmts:
            bid = self._block(s, prev if prev else parent)
            if prev:
                self.blocks[prev]["next"] = bid
            else:
                first = bid
            prev = bid
        return first

    def script(self, hat, stmts):
        hid = self._block(hat, None, top=True)
        self.blocks[hid].update({"x": 20, "y": self.y})
        first = self._stack(stmts, hid)
        if first:
            self.blocks[hid]["next"] = first
            self.blocks[first]["parent"] = hid
        self.y += 60 + 52 * self.count(stmts)

    def count(self, stmts):
        c = 0
        for s in stmts:
            c += 1
            if len(s) > 1:
                for k, v in s[1].items():
                    if k.startswith("SUBSTACK"):
                        c += self.count(v) + 1
        return c


# viết tắt
FLAG = ("event_whenflagclicked",)
CLICK = ("event_whenthisspriteclicked",)


def RECV(m):
    return ("event_whenbroadcastreceived", {}, {"BROADCAST_OPTION": ("msg", m)})


def BC(m):
    return ("event_broadcast", {"BROADCAST_INPUT": ("broadcast", m)})


def SAY(m):
    return ("looks_say", {"MESSAGE": m})


def SAYS(m, s):
    return ("looks_sayforsecs", {"MESSAGE": m, "SECS": s})


def SET(v, val):
    return ("data_setvariableto", {"VALUE": val}, {"VARIABLE": var(v)})


def CHANGE(v, val):
    return ("data_changevariableby", {"VALUE": val}, {"VARIABLE": var(v)})


def EQ(a, b):
    return ("operator_equals", {"OPERAND1": a, "OPERAND2": b})


def JOIN(*parts):
    if len(parts) == 1:
        return parts[0]
    return ("operator_join", {"STRING1": parts[0], "STRING2": JOIN(*parts[1:])})


def WAIT_UNTIL(cond):
    return ("control_wait_until", {"CONDITION": ("bool", cond)})


def GOTO(x, y):
    return ("motion_gotoxy", {"X": x, "Y": y})


def COSTUME(name=None, rep=None):
    return ("looks_switchcostumeto", {"COSTUME": ("menu", "looks_costume", "COSTUME", name or "", rep)})


def BACKDROP(name):
    return ("looks_switchbackdropto", {"BACKDROP": ("menu", "looks_backdrops", "BACKDROP", name, None)})


def SOUND(name, wait=False):
    return ("sound_playuntildone" if wait else "sound_play",
            {"SOUND_MENU": ("menu", "sound_sounds_menu", "SOUND_MENU", name, None)})


SHOW, HIDE = ("looks_show",), ("looks_hide",)


def SIZE(n):
    return ("looks_setsizeto", {"SIZE": n})


def WAIT(s):
    return ("control_wait", {"DURATION": s})


# ------------------------------------------------------------------ dựng dự án
def main():
    for v in ["Bước", "Tiếp", "Câu", "Chọn", "Sao", "Đang đố"]:
        VARS[v] = Ids.new("bien-")
    for l in ["Tư thế", "Đáp án", "Lời giải"]:
        LISTS[l] = Ids.new("ds-")
    for m in ["học bài", "chỉ dẫn", "ghi nhớ", "đố vui", "đổi tư thế", "kết thúc"]:
        MSGS[m] = Ids.new("tn-")

    z = zipfile.ZipFile(MAU)
    mau = json.loads(z.read("project.json"))
    am = {}
    for t in mau["targets"]:
        for s in t["sounds"]:
            if s["name"] in ("Pop", "Đúng", "Sai") and s["name"] not in am:
                am[s["name"]] = dict(s)
                assets[s["md5ext"]] = z.read(s["md5ext"])
    bit_svg = None
    for t in mau["targets"]:
        if t["name"] == "Linh vật":
            c = t["costumes"][0]
            bit_svg = (z.read(c["md5ext"]).decode("utf-8"), c["rotationCenterX"], c["rotationCenterY"])

    def snd(*names):
        return [am[n] for n in names]

    targets = []

    # ---- Sân khấu
    st = Target()
    st.script(FLAG, [BACKDROP("Bìa")])
    st.script(RECV("học bài"), [BACKDROP("Phòng máy")])
    st.script(RECV("ghi nhớ"), [BACKDROP("Ghi nhớ")])
    st.script(RECV("đố vui"), [BACKDROP("Phòng máy")])
    st.script(RECV("kết thúc"), [BACKDROP("Hoàn thành")])
    targets.append({
        "isStage": True, "name": "Stage",
        "variables": {VARS[v]: [v, 0] for v in VARS},
        "lists": {
            LISTS["Tư thế"]: ["Tư thế", ["gù lưng", "ngồi đúng", "ngồi gần", "co chân"]],
            LISTS["Đáp án"]: ["Đáp án", ["Sai", "Đúng", "Sai", "Sai"]],
            LISTS["Lời giải"]: ["Lời giải", [
                "Bạn nhỏ ngồi SAI vì lưng bị gù. Phải ngồi thẳng lưng nhé!",
                "Bạn nhỏ ngồi ĐÚNG: lưng thẳng, mắt nhìn thẳng màn hình, chân chạm sàn.",
                "Bạn nhỏ ngồi SAI vì quá gần màn hình. Mắt cách màn hình 50 – 80 cm.",
                "Bạn nhỏ ngồi SAI vì co chân lên ghế. Hai bàn chân phải chạm sàn.",
            ]],
        },
        "broadcasts": {MSGS[m]: m for m in MSGS},
        "blocks": st.blocks, "comments": {}, "currentCostume": 0,
        "costumes": [costume("Bìa", nen_bia()), costume("Phòng máy", svg(480, 360, phong())),
                     costume("Ghi nhớ", nen_ghi_nho()), costume("Hoàn thành", nen_hoan_thanh())],
        "sounds": [], "volume": 100, "layerOrder": 0, "tempo": 60,
        "videoTransparency": 50, "videoState": "on", "textToSpeechLanguage": None})

    def sprite(name, t, costumes, sounds, x, y, size, layer, visible=True):
        targets.append({
            "isStage": False, "name": name, "variables": {}, "lists": {}, "broadcasts": {},
            "blocks": t.blocks, "comments": {}, "currentCostume": 0, "costumes": costumes,
            "sounds": sounds, "volume": 100, "layerOrder": layer, "visible": visible,
            "x": x, "y": y, "size": size, "direction": 90, "draggable": False, "rotationStyle": "all around"})

    # ---- Bạn nhỏ (cả ghế), đặt đúng chỗ bàn ghế của nền
    bn = Target()
    bn.script(FLAG, [GOTO(0, 0), HIDE])
    bn.script(RECV("học bài"), [COSTUME("ngồi đúng"), SHOW])
    bn.script(RECV("ghi nhớ"), [HIDE])
    bn.script(RECV("đố vui"), [SHOW])
    bn.script(RECV("đổi tư thế"), [COSTUME(rep=lst_item("Tư thế", var("Câu")))])
    bn.script(RECV("kết thúc"), [HIDE])
    sprite("Bạn nhỏ", bn, [costume(k, ban_nho(**v)) for k, v in TU_THE.items()], [], 0, 0, 100, 1, False)

    # ---- Chỉ dẫn (vòng đánh dấu + thẻ chữ)
    cd = Target()
    cd.script(FLAG, [GOTO(0, 0), HIDE])
    cd.script(RECV("học bài"), [HIDE])
    cd.script(RECV("chỉ dẫn"), [COSTUME(rep=var("Bước")), SHOW])
    cd.script(RECV("ghi nhớ"), [HIDE])
    cd.script(RECV("đố vui"), [COSTUME("Đố vui"), SHOW])
    cd.script(RECV("kết thúc"), [HIDE])
    sprite("Chỉ dẫn", cd, [costume(f"Điều {i+1}", chi_dan(i)) for i in range(5)] +
           [costume("Đố vui", the_do_vui())], [], 0, 0, 100, 2, False)

    # ---- Bít dẫn bài
    bit = Target()
    bit.script(FLAG, [
        ("data_hidevariable", {}, {"VARIABLE": var("Sao")}),
        SET("Đang đố", 0), GOTO(-160, -108), SIZE(75), SHOW,
        SAY("Xin chào! Mình là Bít. Bấm Bắt đầu để học ngồi đúng tư thế nhé!"),
    ])
    bit.script(RECV("học bài"), [
        ("data_hidevariable", {}, {"VARIABLE": var("Sao")}),
        SET("Đang đố", 0), SIZE(60),
        ("motion_glidesecstoxy", {"SECS": 0.5, "X": 190, "Y": -118}),
        SET("Tiếp", 0),
        SAY("Đây là bạn nhỏ đang ngồi ĐÚNG tư thế. Bấm Tiếp để xem nhé!"),
        WAIT_UNTIL(EQ(var("Tiếp"), 1)),
        SET("Bước", 0),
        ("control_repeat", {"TIMES": 5, "SUBSTACK": [
            CHANGE("Bước", 1),
            SET("Tiếp", 0),
            BC("chỉ dẫn"),
            SAY(JOIN("Điều số ", var("Bước"), ". Đọc xong bấm Tiếp nhé!")),
            WAIT_UNTIL(EQ(var("Tiếp"), 1)),
        ]}),
        SET("Tiếp", 0),
        BC("ghi nhớ"),
        SAY(""),
        WAIT_UNTIL(EQ(var("Tiếp"), 1)),
        BC("đố vui"),
    ])
    bit.script(RECV("đố vui"), [
        SET("Sao", 0), ("data_showvariable", {}, {"VARIABLE": var("Sao")}),
        SET("Câu", 0), SET("Đang đố", 1),
        ("control_repeat", {"TIMES": 4, "SUBSTACK": [
            CHANGE("Câu", 1),
            BC("đổi tư thế"),
            SET("Chọn", ""),
            SAY(JOIN("Câu ", var("Câu"), ": Bạn nhỏ ngồi ĐÚNG hay SAI?")),
            WAIT_UNTIL(("operator_not", {"OPERAND": ("bool", EQ(var("Chọn"), ""))})),
            ("control_if_else", {
                "CONDITION": ("bool", EQ(var("Chọn"), lst_item("Đáp án", var("Câu")))),
                "SUBSTACK": [CHANGE("Sao", 1), SOUND("Đúng"),
                             SAYS(JOIN("Giỏi quá! ", lst_item("Lời giải", var("Câu"))), 4)],
                "SUBSTACK2": [SOUND("Sai"),
                              SAYS(JOIN("Chưa đúng rồi! ", lst_item("Lời giải", var("Câu"))), 5)],
            }),
        ]}),
        SET("Đang đố", 0),
        BC("kết thúc"),
        GOTO(-150, -95), SIZE(90),
        SAY(JOIN("Em được ", var("Sao"), " / 4 sao! Nhớ ngồi đúng tư thế khi dùng máy tính nhé!")),
    ])
    bc, bx, by = bit_svg
    sprite("Bít", bit, [costume("Bít", bc, bx, by)], [], -150, -95, 80, 7)

    # ---- Nút bấm
    def nut_sprite(name, nhan, mau, vien, x, y, layer, scripts, w=96):
        t = Target()
        for hat, body in scripts:
            t.script(hat, body)
        sprite(name, t, [costume(nhan, nut(nhan, mau, vien, w), w // 2, 21)], snd("Pop"), x, y, 100, layer, False)

    nut_sprite("Nút Bắt đầu", "Bắt đầu ▶", "#F28C28", "#B85F0E", 0, -150, 3, [
        (FLAG, [GOTO(0, -150), SHOW]),
        (CLICK, [SOUND("Pop"), HIDE, BC("học bài")]),
        (RECV("học bài"), [HIDE]),
    ], w=130)
    nut_sprite("Nút Tiếp", "Tiếp ▶", "#1C7ED6", "#0B4F8F", 70, -150, 4, [
        (FLAG, [GOTO(70, -150), HIDE]),
        (RECV("học bài"), [SHOW]),
        (CLICK, [SOUND("Pop"), SET("Tiếp", 1)]),
        (RECV("đố vui"), [HIDE]),
    ])
    for name, nhan, mau, vien, x, layer in (("Nút Đúng", "Đúng ✔", "#2E9E44", "#1B6B2B", 10, 5),
                                           ("Nút Sai", "Sai ✘", "#E03131", "#9B1C1C", 110, 6)):
        nut_sprite(name, nhan, mau, vien, x, -150, layer, [
            (FLAG, [GOTO(x, -150), HIDE]),
            (RECV("đố vui"), [SHOW]),
            (RECV("kết thúc"), [HIDE]),
            (RECV("học bài"), [HIDE]),
            (CLICK, [("control_if", {
                "CONDITION": ("bool", ("operator_and", {
                    "OPERAND1": ("bool", EQ(var("Đang đố"), 1)),
                    "OPERAND2": ("bool", EQ(var("Chọn"), ""))})),
                "SUBSTACK": [SOUND("Pop"), SET("Chọn", nhan.split()[0])]})]),
        ])
    nut_sprite("Nút Học lại", "Học lại ↺", "#7048E8", "#4527A0", 0, -150, 8, [
        (FLAG, [GOTO(0, -150), HIDE]),
        (RECV("kết thúc"), [SHOW]),
        (CLICK, [SOUND("Pop"), HIDE, BC("học bài")]),
    ], w=120)

    proj = {"targets": targets,
            "monitors": [{"id": VARS["Sao"], "mode": "large", "opcode": "data_variable",
                          "params": {"VARIABLE": "Sao"}, "spriteName": None, "value": 0,
                          "width": 0, "height": 0, "x": 300, "y": 132, "visible": False,
                          "sliderMin": 0, "sliderMax": 100, "isDiscrete": True}],
            "extensions": [], "meta": {"semver": "3.0.0", "vm": "0.2.0", "agent": "Mozilla/5.0"}}

    os.makedirs(os.path.dirname(RA), exist_ok=True)
    with zipfile.ZipFile(RA, "w", zipfile.ZIP_DEFLATED) as out:
        out.writestr("project.json", json.dumps(proj, ensure_ascii=False))
        for k, v in assets.items():
            out.writestr(k, v)
    print("Đã ghi", RA, os.path.getsize(RA), "byte")


if __name__ == "__main__":
    main()
