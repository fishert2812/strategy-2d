# Набросок к блоку 2 книги: поле блока 1 игры «Первая искра» растёт от уровня к уровню. python3 eskiz_pervaya_iskra.py out.jpg
from PIL import Image, ImageDraw, ImageFont
import sys
A=(0,-3.4);B=(0,-1.2);C=(0,1.0);P1=(2.7,-2.3);P2=(-2.7,-2.3);P3=(3.4,0.0)  # как в таблице узла 5
# (точка, гарнизон, новое, зеркалить)
L=[("1.1",[(A,3,0,0),(B,5,0,0),(C,7,0,0)],13),
   ("1.2",[(A,3,0,0),(B,5,0,0),(C,7,0,0),(P1,6,1,1)],14),
   ("1.3",[(A,3,0,0),(B,5,0,0),(C,7,0,0),(P1,6,0,1),(P2,8,1,1)],16),
   ("1.4",[(A,3,0,0),(B,5,0,0),(C,7,0,0),(P1,6,0,1),(P2,8,0,1),(P3,12,1,1)],17),
   ("1.5",[(A,3,0,0),(B,12,2,0),(C,15,2,0),(P1,6,0,1),(P2,8,0,1),(P3,12,0,1)],20)]
W,H=300,520;img=Image.new('RGB',(W*5+40,H+95),(8,8,22));d=ImageDraw.Draw(img)
try:
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18);fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
except Exception: f=fs=ImageFont.load_default()
def xy(i,x,y): return (20+i*W+W/2+x*34, 20+H/2-y*40)
def pl(i,x,y,n,col,new,core=0):
    cx,cy=xy(i,x,y);r=28 if core else 22
    if new==1: d.ellipse([cx-r-9,cy-r-9,cx+r+9,cy+r+9],outline=(255,215,90),width=3)
    if new==2: d.ellipse([cx-r-6,cy-r-6,cx+r+6,cy+r+6],outline=(255,140,60),width=2)
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=col,outline=(230,230,255),width=2)
    s=str(n);w=d.textlength(s,font=f);d.text((cx-w/2,cy-10),s,font=f,fill=(255,255,255))
    if core: d.text((cx-6,cy-r-19),'★',font=fs,fill=(230,230,255))
for i,(nm,ps,sop) in enumerate(L):
    d.rectangle([20+i*W+4,20,20+i*W+W-4,20+H],outline=(40,40,80))
    d.line([xy(i,0,-5.6),xy(i,0,5.6)],fill=(60,60,110),width=2)
    pts=[]
    for (p,n,new,zer) in ps:
        pts.append((p[0],p[1],n,new))
        if zer: pts.append((-p[0],-p[1],n,new))
    for (x,y,n,new) in pts:
        if x: d.line([xy(i,x,y),xy(i,0,-5.6 if y<0 else 5.6)],fill=(45,45,85),width=1); d.line([xy(i,x,y),xy(i,0,-1.2 if y<0 else 1.0)],fill=(45,45,85),width=1)
    pl(i,0,-5.6,15,(20,170,200),0,1);pl(i,0,5.6,sop,(210,40,110),0,1)
    for (x,y,n,new) in pts: pl(i,x,y,n,(70,70,100),new)
    d.text((20+i*W+12,H+30),nm,font=f,fill=(255,255,255))
d.text((32,H+62),"жёлтое кольцо: родилось на этом уровне · рыжее кольцо: планета стала жирнее",font=fs,fill=(255,215,90))
img.save(sys.argv[1],quality=85)
