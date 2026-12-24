# tăng độ rực, cắt sát, lưu webp cao 360 như bộ nhân vật sẵn có
import sys
from PIL import Image,ImageEnhance
for n in 'huongduong hoahong hoasen hoamai hoadao hoaphuong hoasu cuchoami hoatulip camtucau hoalan boconganh hoatuyet'.split():
    o=n
    im=Image.open(f'./{n}.png').convert('RGBA');al=im.getchannel('A');rgb=im.convert('RGB')
    lut=[round(255*(lambda x:x+.75*x*(1-x)*(2*x-1)*2*.6+.05*x*(1-x)*4)(i/255)) for i in range(256)]
    if o in ('hoasu','cuchoami','boconganh','hoatuyet'):   # hoa trắng: giữ khối sáng tối và thêm viền xanh nhạt cho rõ trên nền sáng
        from PIL import ImageFilter, ImageChops
        g={'cuchoami':1.15,'hoasu':1.02,'hoatuyet':1.05}.get(o,.95); k=[round(255*(i/255)**g) for i in range(256)]; rgb=rgb.point(k*3)
        lo=al.filter(ImageFilter.GaussianBlur(im.width/150)); vien=ImageChops.multiply(al,ImageChops.invert(lo)).point(lambda v:min(255,int(v*1.9)))
        rgb.paste((120,150,205),(0,0),vien); lut=list(range(256))
    rgb=ImageEnhance.Color(rgb.point([min(255,max(0,v)) for v in lut]*3)).enhance(1.12);rgb.putalpha(al)
    b=al.point(lambda v:255*(v>12)).getbbox();rgb=rgb.crop(b);h=360;rgb=rgb.resize((round(rgb.width*h/rgb.height),h),Image.LANCZOS)
    rgb.save(f'./{o}.webp',quality=88,method=6);print(o,rgb.size)
