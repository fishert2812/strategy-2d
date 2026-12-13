# Набросок к блоку 3 книги: «страж помнит» — поле 1, отступление, поле 2. python3 eskiz_strazh_pomnit.py out.jpg
from PIL import Image, ImageDraw, ImageFont
import sys, random
random.seed(4)
W,H=300,520;N=3;img=Image.new('RGB',(W*N+40,H+40),(8,8,22));d=ImageDraw.Draw(img,'RGBA')
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
except Exception: f=ImageFont.load_default()
BL=(20,170,200);PK=(210,40,110);GR=(72,72,104);LN=(60,60,110)
def o(i): return 20+i*W
def c(i,x,y,r,fill,out=(230,230,255),w=2): d.ellipse([o(i)+x-r,20+y-r,o(i)+x+r,20+y+r],fill=fill,outline=out,width=w)
def t(i,x,y,s,fill=(255,255,255)): w=d.textlength(s,font=f); d.text((o(i)+x-w/2,20+y-10),s,font=f,fill=fill)
def ln(i,a,b,col=LN,w=2): d.line([o(i)+a[0],20+a[1],o(i)+b[0],20+b[1]],fill=col,width=w)
# планеты поля 1: (x, y, гарнизон); на поле 2 то же зеркалом по x
P=[(80,400,6),(220,400,6),(150,330,9),(70,270,8),(230,250,10),(150,190,12),(80,130,10),(220,130,10)]
HQ1=(150,470);HQ2=(150,55);perv=[0,2,3]  # три первых захвата игрока
def pole(i,zerk=False,moi=(),otv=(),hq2n='23',hq2r=30,hq2col=PK):
    pts=[((W-x) if zerk else x,y,n) for x,y,n in P]
    for a,b in [(0,2),(1,2),(2,3),(2,4),(3,5),(4,5),(5,6),(5,7)]: ln(i,pts[a][:2],pts[b][:2])
    ln(i,HQ1,pts[0][:2]);ln(i,HQ1,pts[1][:2]);ln(i,HQ2,pts[6][:2]);ln(i,HQ2,pts[7][:2])
    for k,(x,y,n) in enumerate(pts):
        if k in otv:
            d.ellipse([o(i)+x-34,20+y-34,o(i)+x+34,20+y+34],outline=(255,90,160,170),width=3)
            c(i,x,y,26,GR,out=(255,120,180),w=3); t(i,x,y,str(n*2+6))
        elif k in moi: c(i,x,y,22,BL); t(i,x,y,str(max(2,n-3)))
        else: c(i,x,y,22,GR); t(i,x,y,str(n))
    c(i,HQ2[0],HQ2[1],hq2r,hq2col); t(i,HQ2[0],HQ2[1],hq2n)
    c(i,HQ1[0],HQ1[1],30,BL); t(i,HQ1[0],HQ1[1],'15')
    return pts
for i in range(N): d.rectangle([o(i)+4,20,o(i)+W-4,20+H],outline=(40,40,80))
# 1: поле 1 — игрок взял три планеты привычным ходом, цифры 1-2-3 показывают порядок
p=pole(0,moi=perv)
for n,k in enumerate(perv): d.text((o(0)+p[k][0]+26,20+p[k][1]-30),str(n+1),font=f,fill=(120,230,255))
# 2: страж отступает — он сжался, его искры летят в зеркальные места
p=pole(1,zerk=True,hq2n='',hq2r=16,hq2col=(120,30,70))
d.rectangle([o(1)+4,20,o(1)+W-4,20+H],fill=(0,0,0,90))
for k in perv:
    x,y,_=p[k]
    for s in range(9):
        q=(s+1)/10; px=HQ2[0]+(x-HQ2[0])*q+random.randint(-4,4); py=HQ2[1]+(y-HQ2[1])*q+random.randint(-4,4)
        d.ellipse([o(1)+px-3,20+py-3,o(1)+px+3,20+py+3],fill=(255,110,170,120+int(120*q)))
    d.ellipse([o(1)+x-30,20+y-30,o(1)+x+30,20+y+30],outline=(255,90,160,200),width=3)
# 3: поле 2 — те же три места тяжелее, остальное как было
pole(2,zerk=True,otv=perv)
img.save(sys.argv[1] if len(sys.argv)>1 else 'eskiz_strazh_pomnit.jpg',quality=88)
