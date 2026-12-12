from PIL import Image, ImageDraw, ImageFont
import sys
S1=(-2.6,-3.5);S2=(2.6,-3.5);S3=(0,-1.4);S4=(-3.2,-1.2);S5=(3.2,-1.2)
L=[("1",[(S1,'F',4,0),(S2,'C',2,0)]),
   ("2",[(S1,'F',4,0),(S2,'C',6,0),(S5,'F',8,1)]),
   ("3",[(S1,'F',5,0),(S2,'C',6,0),(S5,'F',8,0),(S3,'T',7,1)]),
   ("4",[(S1,'F',5,0),(S2,'C',8,0),(S5,'F',8,0),(S3,'T',7,0),(S4,'F',10,1)]),
   ("5",[(S1,'F',10,2),(S2,'C',10,2),(S5,'F',8,0),(S3,'T',7,0),(S4,'F',10,0)])]
W,H=300,520;img=Image.new('RGB',(W*5+40,H+95),(8,8,22));d=ImageDraw.Draw(img)
try:
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18);fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
except: f=fs=ImageFont.load_default()
def xy(i,x,y): return (20+i*W+W/2+x*38, 20+H/2-y*40)
def pl(i,x,y,t,n,col,new):
    cx,cy=xy(i,x,y);r=22 if t!='H' else 28
    if new: d.ellipse([cx-r-9,cy-r-9,cx+r+9,cy+r+9],outline=(255,215,90),width=3)
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=col,outline=(230,230,255),width=2)
    s=str(n);w=d.textlength(s,font=f);d.text((cx-w/2,cy-10),s,font=f,fill=(255,255,255))
    m={'F':'+','T':'»','C':'@','H':'★'}[t];d.text((cx-5,cy-r-18),m,font=fs,fill=(200,200,230))
cur=[13,14,16,17,20]
for i,(nm,ps) in enumerate(L):
    d.rectangle([20+i*W+4,20,20+i*W+W-4,20+H],outline=(40,40,80))
    cs=[]
    for (p,t,n,new) in ps:
        for sgn in (1,-1):
            x,y=p[0]*sgn,p[1]*sgn
            if t=='C': cs.append(xy(i,x,y))
    if len(cs)==2: d.line([cs[0],cs[1]],fill=(120,90,200),width=2)
    pl(i,0,-5.6,'H',15,(20,170,200),0);pl(i,0,5.6,'H',cur[i],(210,40,110),0)
    for (p,t,n,new) in ps:
        for sgn in (1,-1):
            pl(i,p[0]*sgn,p[1]*sgn,t,n,(70,70,100) if t!='C' else (90,60,150),new)
    d.text((20+i*W+12,H+30),"3."+nm,font=f,fill=(255,255,255))
d.text((32,H+62),"жёлтое кольцо: новое на этом уровне",font=fs,fill=(255,215,90))
img.save(sys.argv[1],quality=85)
