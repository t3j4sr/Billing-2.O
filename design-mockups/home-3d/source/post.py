from PIL import Image,ImageFilter,ImageChops
import sys
for n in ['bill','pay','bills','stock','sales','gst']:
    im=Image.open(f'hi/{n}.png' if __import__('os').path.exists(f'hi/{n}.png') else f'{n}.png').convert('RGBA');a=im.getchannel('A');solid=a.point(lambda v:255 if v>235 else 0).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(5))
    k=im.width/1000;near=solid.resize((250,250)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(17)).resize(im.size).point(lambda v:min(255,int(v*1.5)))
    na=ImageChops.lighter(ImageChops.multiply(a,near),ImageChops.multiply(a,solid));im.putalpha(na)
    x0,y0,x1,y1=solid.getbbox();p=int(60*k);im=im.crop((max(0,x0-p),max(0,y0-p),min(im.width,x1+p),min(im.height,y1+p)));im.save(f'{n}-c.png');b=(max(0,x0-p),max(0,y0-p),min(a.width,x1+p),min(a.height,y1+p));o=im.copy();o.putalpha(ImageChops.multiply(a,solid.filter(ImageFilter.GaussianBlur(.8))).crop(b));o.save(f'{n}-s.png');im.save(f'{n}.webp',quality=88);print(n,im.size)
