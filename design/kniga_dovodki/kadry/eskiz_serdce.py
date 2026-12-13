# Набросок к блоку 3 книги: Сердце — второе поле стража Жара, финал, «Эхо Сердца». python3 eskiz_serdce.py out.jpg
from PIL import Image, ImageDraw, ImageFont
import sys, random, math
random.seed(7)
W,H=300,520;N=3;img=Image.new('RGB',(W*N+40,H+40),(8,8,22));d=ImageDraw.Draw(img,'RGBA')
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
except Exception: f=ImageFont.load_default()
BL=(20,170,200);GR=(72,72,104);LN=(60,60,110);ZL=(255,200,110)
def o(i): return 20+i*W
def c(i,x,y,r,fill,out=(230,230,255),w=2): d.ellipse([o(i)+x-r,20+y-r,o(i)+x+r,20+y+r],fill=fill,outline=out,width=w)
def t(i,x,y,s,fill=(255,255,255)): w=d.textlength(s,font=f); d.text((o(i)+x-w/2,20+y-10),s,font=f,fill=fill)
def serdce(i,x,y,r,kolec=0):
    for k in range(kolec): rr=r+14+k*13; d.ellipse([o(i)+x-rr,20+y-rr,o(i)+x+rr,20+y+rr],outline=(120,230,255,170-k*40),width=2)
    d.ellipse([o(i)+x-r*2.3,20+y-r*0.28,o(i)+x+r*2.3,20+y+r*0.28],fill=(255,190,110,150))
    c(i,x,y,r,(0,0,0),out=ZL,w=5)
for i in range(N): d.rectangle([o(i)+4,20,o(i)+W-4,20+H],outline=(40,40,80))
# 1: второе поле стража Жара — это Сердце: вместо розового Ядра тёмное Сердце, пять мест ответа тяжелее
P=[(80,400,12),(220,400,12),(150,330,16),(70,260,23),(230,250,29),(150,190,32),(80,130,10),(220,130,10)]
for a,b in [(0,2),(1,2),(2,3),(2,4),(3,5),(4,5),(5,6),(5,7)]: d.line([o(0)+P[a][0],20+P[a][1],o(0)+P[b][0],20+P[b][1]],fill=LN,width=2)
for k,(x,y,n) in enumerate(P):
    if k in (0,2,3,5,6):
        d.ellipse([o(0)+x-33,20+y-33,o(0)+x+33,20+y+33],outline=(255,200,110,170),width=3); c(0,x,y,25,GR,out=ZL,w=3); t(0,x,y,str(n*2+6))
    else: c(0,x,y,22,GR); t(0,x,y,str(n))
serdce(0,150,58,30); t(0,150,58,'29'); c(0,150,470,30,BL); t(0,150,470,'15')
# 2: финал — Сердце твоё, волна света идёт по галактике, пять узлов стражей загораются твоим цветом
for k in range(140):
    a=random.random()*6.28; r=random.random()**0.6*130; x=150+r*math.cos(a+r/45); y=250+r*0.8*math.sin(a+r/45); g=int(120+135*(1-r/130))
    d.ellipse([o(1)+x-2,20+y-2,o(1)+x+2,20+y+2],fill=(g,g,255,220))
for rr in (150,): d.ellipse([o(1)+150-rr,20+250-rr*0.8,o(1)+150+rr,20+250+rr*0.8],outline=(120,230,255,110),width=3)
for a in range(5):
    x=150+112*math.cos(a*1.257+0.4); y=250+90*math.sin(a*1.257+0.4); c(1,x,y,9,BL,out=(200,245,255))
serdce(1,150,250,24)
# 3: дом после финала — Сердце бьётся; кольца вокруг него — сколько раз ты победил свою копию
for k in range(90):
    a=random.random()*6.28; r=random.random()**0.6*130; x=150+r*math.cos(a+r/45); y=215+r*0.8*math.sin(a+r/45)
    d.ellipse([o(2)+x-2,20+y-2,o(2)+x+2,20+y+2],fill=(150,170,255,200))
serdce(2,150,215,34,kolec=3)
d.rounded_rectangle([o(2)+95,20+440,o(2)+205,20+490],radius=25,fill=BL); d.polygon([o(2)+140,20+452,o(2)+140,20+478,o(2)+166,20+465],fill=(8,8,22))
img.save(sys.argv[1] if len(sys.argv)>1 else 'eskiz_serdce.jpg',quality=88)
