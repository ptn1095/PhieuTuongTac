# tăng độ rực, cắt sát, lưu webp cao 360 như bộ nhân vật sẵn có
import sys
from PIL import Image,ImageEnhance
for n,o in(('huongduong','huongduong'),('hong','hoahong')):
    im=Image.open(f'./{n}.png').convert('RGBA');al=im.getchannel('A');rgb=im.convert('RGB')
    lut=[round(255*(lambda x:x+.75*x*(1-x)*(2*x-1)*2*.6+.05*x*(1-x)*4)(i/255)) for i in range(256)]
    rgb=ImageEnhance.Color(rgb.point([min(255,max(0,v)) for v in lut]*3)).enhance(1.12);rgb.putalpha(al)
    b=al.point(lambda v:255*(v>12)).getbbox();rgb=rgb.crop(b);h=360;rgb=rgb.resize((round(rgb.width*h/rgb.height),h),Image.LANCZOS)
    rgb.save(f'./{o}.webp',quality=88,method=6);print(o,rgb.size)
