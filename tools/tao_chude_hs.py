#!/usr/bin/env python3
"""Tạo ảnh nhỏ cho máy học sinh từ ảnh nền chủ đề ClassLive (classlive/img/chude/<id>-nen.webp, 1672 × 941):
  <id>-mo.webp    nền mờ phía sau câu hỏi (rất nhẹ)
  <id>-day.webp   phần chân cảnh, chỗ bạn đồng hành đi lại
  <id>-dich.webp  cảnh đích cho màn làm xong
Tên trạm trên các biển gỗ lấy từ classlive/js/chude.js rồi vẽ vào ảnh (phông Inter đậm; máy khác thì sửa đường dẫn PHONG).
Chạy lại khi thêm hoặc thay ảnh nền: python3 tools/tao_chude_hs.py"""
from pathlib import Path
import re
from PIL import Image, ImageDraw, ImageFilter, ImageFont

GOC = Path(__file__).resolve().parent.parent / 'classlive/img/chude'
PHONG = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
MA = (GOC.parent.parent / 'js/chude.js').read_text(encoding='utf-8')


def bien(ma):
    """[(x, y, cỡ chữ, tên trạm)] của bốn biển trong ảnh nền"""
    tram = re.findall(r"'([^']+)'", re.search(rf"id: '{ma}'.*?tram: \[(.*?)\]", MA, re.S).group(1))
    if ma == 'duaxe':
        return [(x, 427, 23, t) for x, t in zip((590, 793, 997, 1200), tram[1:5])]
    so = re.search(rf"\n  {ma}: \{{.*?bien: \[\[(.*?)\]\]", MA, re.S).group(1)
    return [(*map(float, b.split(',')), t) for b, t in zip(so.split('], ['), tram[1:5])]


# góc trên trái của khung cảnh đích (736 × 313)
DICH = {'leonui': (530, 0), 'daokhobau': (445, 0), 'bangrung': (470, 0), 'vutru': (520, 0), 'duaxe': (905, 195), 'lanbien': (364, 0), 'keongot': (476, 0)}

for ma, (x, y) in DICH.items():
    nen = Image.open(GOC / f'{ma}-nen.webp').convert('RGB')
    but = ImageDraw.Draw(nen)
    for bx, by, co, ten in bien(ma):
        but.text((bx, by), ten, font=ImageFont.truetype(PHONG, co), fill='#5A3312', anchor='mm')
    nen.resize((640, 360), Image.LANCZOS).filter(ImageFilter.GaussianBlur(4)).save(GOC / f'{ma}-mo.webp', quality=70, method=6)
    nen.crop((0, 561, 1672, 941)).resize((1408, 320), Image.LANCZOS).save(GOC / f'{ma}-day.webp', quality=80, method=6)
    nen.crop((x, y, x + 736, y + 313)).save(GOC / f'{ma}-dich.webp', quality=82, method=6)
