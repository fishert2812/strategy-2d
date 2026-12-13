# Набросок к блоку 2 книги: первый запуск — «сначала палец, потом галактика». python3 eskiz_pervyj_zapusk.py out.jpg
from PIL import Image, ImageDraw, ImageFont
import sys, math, random
random.seed(3)
W,H=300,520;N=5;img=Image.new('RGB',(W*N+40,H+110),(8,8,22));d=ImageDraw.Draw(img,'RGBA')
try:
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18);fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
except Exception: f=fs=ImageFont.load_default()
def o(i): return 20+i*W
def c(i,x,y,r,fill,out=(230,230,255),w=2): d.ellipse([o(i)+x-r,20+y-r,o(i)+x+r,20+y+r],fill=fill,outline=out,width=w)
def t(i,x,y,s,font=f,fill=(255,255,255)): w=d.textlength(s,font=font); d.text((o(i)+x-w/2,20+y),s,font=font,fill=fill)
BL=(20,170,200);PK=(210,40,110);GR=(70,70,100);PKs=(90,40,70)
def pole(i,spit=True,vzyal=0):
    d.line([o(i)+150,20+60,o(i)+150,20+460],fill=(60,60,110),width=2)
    c(i,150,60,28,PKs if spit else PK); t(i,150,50,'14')
    for k,(y,n) in enumerate([(180,7),(270,5),(360,3)]):
        mine = k>=3-vzyal
        c(i,150,y,22,BL if mine else GR); t(i,150,y-10,str(n))
    c(i,150,460,28,BL); t(i,150,450,'15' if not vzyal else '9')
for i in range(N): d.rectangle([o(i)+4,20,o(i)+W-4,20+H],outline=(40,40,80))
# 1: сразу поле, искры тянутся к серой
pole(0)
for k in range(5): c(0,150+random.randint(-3,3),440-k*14,3,(120,230,255),out=None,w=0)
# 2: первый захват, Ядро соперника проснулось
pole(1,spit=False,vzyal=1)
for r in (38,48): d.ellipse([o(1)+150-r,80-r,o(1)+150+r,80+r],outline=(255,120,180,160),width=2)
for r in (30,40): d.ellipse([o(1)+150-r,380-r,o(1)+150+r,380+r],outline=(120,230,255,170),width=2)
# 3: победа — поле сжалось в звезду
for k in range(40): c(2,random.randint(20,280),random.randint(20,500),1,(160,160,200),out=None,w=0)
for r,a in ((60,40),(40,80),(24,160)): d.ellipse([o(2)+150-r,20+250-r,o(2)+150+r,20+250+r],fill=(255,230,150,a))
c(2,150,250,12,(255,245,210),out=None,w=0)
# 4: камера отходит — звезда в рукаве галактики, вдали тёмный клубок
for k in range(260):
    a=k/260*5.5; r=14+k*0.42; x=150+math.cos(a)*r; y=270+math.sin(a)*r*0.9
    if 10<x<290 and 10<y<510: c(3,x+random.randint(-6,6),y+random.randint(-6,6),1,(150,150,210),out=None,w=0)
c(3,120,330,9,(255,240,190),out=None,w=0)
for r in (16,22): d.ellipse([o(3)+120-r,350-r,o(3)+120+r,350+r],outline=(120,230,255,170),width=2)
pts=[(120,330),(150,270),(185,215),(205,160)]
d.line([(o(3)+x,20+y) for x,y in pts],fill=(110,110,170),width=2)
for x,y in pts[1:3]: c(3,x,y,5,(90,90,130))
c(3,215,130,20,(40,10,30),out=(210,40,110),w=3)
# 5: дом — одна кнопка
for k in range(40): c(4,random.randint(20,280),random.randint(20,380),1,(160,160,200),out=None,w=0)
c(4,150,200,14,(255,240,190),out=None,w=0)
for r in (22,30): d.ellipse([o(4)+150-r,220-r,o(4)+150+r,220+r],outline=(120,230,255,170),width=2)
d.rounded_rectangle([o(4)+60,20+420,o(4)+240,20+475],radius=27,fill=(25,225,255)); t(4,150,436,'▶',fill=(8,8,22))
t(4,150,28,'★ 3',fill=(255,215,90))
for i,(a,b) in enumerate([("1. Сразу поле","Искры сами тянутся к серой"),("2. Первый посыл","Розовое Ядро проснулось"),("3. Победа","Поле сжалось в звезду"),("4. Камера отходит","Твоя звезда. Вдали страж"),("5. Дом","Теперь есть что продолжать")]):
    d.text((o(i)+12,H+30),a,font=f,fill=(255,255,255)); d.text((o(i)+12,H+56),b,font=fs,fill=(200,200,230))
d.text((32,H+84),"набросок замысла, а не вид игры",font=fs,fill=(255,215,90))
img.save(sys.argv[1],quality=85)
