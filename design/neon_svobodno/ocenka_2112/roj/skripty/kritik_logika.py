# Критик логики: проверка 6 кандидатов оценки на 49 партиях 21.12. python3 -I /tmp/kritik_l/k.py
import json,statistics as st,collections
P=json.load(open('/mnt/project-files/design/ocenka_2112/partii_2112.json'))
U=json.load(open('/home/user/strategy-2d/proby/neon/svobodno/urovni.json'))
def korr(a,b):
    ma,mb=st.mean(a),st.mean(b); sa=sum((x-ma)**2 for x in a)**.5; sb=sum((y-mb)**2 for y in b)**.5
    return round(sum((x-ma)*(y-mb) for x,y in zip(a,b))/(sa*sb),2) if sa and sb else 0
def norma(m):
    ub=m['ub']
    if ub.get('boss'):
        s=U['strazhi'][ub['boss']-1]; return (s.get('norma2_s') or s.get('norma_s')) if m.get('faza') else s.get('norma_s')
    try: return U['bloki'][ub['blok']-1]['urovni'][ub['uroven']]['norma_s']
    except Exception: return None
R=[]
def build(p):
    raw=json.load(open(p['fajl']))['log']; m=raw['meta']; pole=raw['pole']; hody=raw['hody']
    sob=p['sob']; s=p['sily']; T=p['itog_log']['dlit']
    zah=[(e[0],e[2],e[3],(e[4] if len(e)>4 and isinstance(e[4],dict) else {}).get('byl')) for e in sob if e[1]=='zahvat']
    hq={x[0] for x in pole if x[3]=='hq'}
    tc=min([t for t,i,c,b in zah if i in hq]+[1e9])
    own={x[0]:x[4] for x in pole}
    # ряд событий -> функции V(t)
    def ryad(fn):  # fn(t) значение «если бы бой кончился сейчас»
        return fn
    # 1 Яма в планетах (по захватам до Ядра) и «вёл на»
    def yama_pl(t):
        v=dict(own); hud=0; pik=0
        for tz,i,c,b in zah:
            if tz>t or tz>=tc: break
            v[i]=c; r=sum(q==1 for q in v.values())-sum(q==2 for q in v.values()); hud=min(hud,r); pik=max(pik,r)
        return (-hud,pik)
    # 1b Яма в силах (замер 2 с, без последнего замера), шаг k — прореживание
    def yama_sil(t,k=1,f=0):
        ss=[x for x in s[:-1] if x[0]<=t][f::k]; r=[x[1]-x[2] for x in ss] or [0]
        return (max(0,-min(r)),max(0,max(r)))
    # 2 Шов: вернул отнятую (держал >=1 с)
    def shov(t):
        vzyal={}; n=0; bystr=0
        for tz,i,c,b in zah:
            if tz>t: break
            if c==2 and b==1: vzyal[i]=tz
            elif c==1 and b==2 and i in vzyal:
                if tz-vzyal[i]>=1: n+=1
                else: bystr+=1
                vzyal.pop(i)
        return n
    def shov_bystr():
        vzyal={}; q=[]
        for tz,i,c,b in zah:
            if c==2 and b==1: vzyal[i]=tz
            elif c==1 and b==2 and i in vzyal: q.append(tz-vzyal.pop(i))
        return q
    # 3 Росчерк (по скрипту автора Г)
    g={}
    for h in hody:
        if h[1]==1 and h[4]>=3 and h[3]>=0: g.setdefault((round(h[0],1),h[3]),set()).add(h[2])
    ros_ev=[]
    for (tg,cel),src in g.items():
        z=[x for x in zah if x[1]==cel and tg<x[0]<=tg+4]
        if z and z[0][2]==1: ros_ev.append((z[0][0],len(src)))
    def ros(t): return max([n for tz,n in ros_ev if tz<=t]+[0])
    # 4 Свет звезды: видимые в бою приёмы (события), счёт schet только в конце
    pri=[(e[0],e[1]) for e in sob if e[1] in('proshil','kleshchi','otskok') and len(e)>3 and e[3]==1]
    sc=p['schet'] or {}
    def svet(t): return len({k for tz,k in pri if tz<=t})
    svet_kon=svet(T)+(1 if sc.get('p_zashchita.1',0)>=1 else 0)+(1 if sc.get('p_udar.1',0)>=3 else 0)
    # 5 Накал (по скрипту автора Д; Ядро тоже горит)
    priem=[e[0] for e in sob if e[1] in('kleshchi','proshil') and len(e)>3 and e[3]==1]
    def nakal(t,bez_hq=False):
        gor={}; v=dict(own)
        for tz,i,c,b in zah:
            if tz>t: break
            v[i]=c
            if c==1: gor[i]=tz+8*(2 if any(abs(x-tz)<=1.5 for x in priem) else 1)
            else: gor.pop(i,None)
        return sum(1 for i,do in gor.items() if do>=t and v.get(i)==1 and not(bez_hq and i in hq))
    # 0 Звёзды
    N=norma(m)
    def pot(t): return sum(1 for tz,i,c,b in zah if tz<=t and c==2 and b==1)
    def zv(t): return 1+(pot(t)==0)+(N is not None and t<=N)
    def zv3(t): return 1+(pot(t)<=3)+(N is not None and t<=N)
    return (dict(ur=p['ur'],it=p['itog'],T=T,N=N,mkx=m['mk']['x'],proigr=m.get('proigr'),pot=p['itog_log']['poteryano'],
      F={'yama_pl':lambda t:yama_pl(t)[0],'vel_pl':lambda t:yama_pl(t)[1],'yama_sil':lambda t:yama_sil(t)[0],'vel_sil':lambda t:yama_sil(t)[1],
         'shov':shov,'ros':ros,'svet':svet,'nakal':nakal,'zv':zv,'zv3':zv3},
      ys4=[yama_sil(T,2,0)[0],yama_sil(T,2,1)[0]],vs4=[yama_sil(T,2,0)[1],yama_sil(T,2,1)[1]],
      svet_kon=svet_kon,shq=shov_bystr(),nak_max=max(nakal(x/10) for x in range(0,int(T*10)+1)),nak_bez=nakal(T,True),
      ys_pl=None))

for p in P: R.append(build(p))
W=[r for r in R if r['it']==1]; L=[r for r in R if r['it']==2]
print('побед',len(W),'поражений',len(L))
def izm(r,k,a,b):  # сколько раз значение меняется на сетке 0,1 с в (a,b]
    f=r['F'][k]; v=f(a); n=0; t=a
    while t<b-1e-9:
        t=round(t+0.1,1); x=f(t)
        if x!=v: n+=1; v=x
    return n
for k in ['yama_pl','yama_sil','shov','ros','svet','nakal','zv','zv3']:
    fin=[r['F'][k](r['T']) for r in W]
    ch=[izm(r,k,max(0,r['T']-5),r['T']) for r in W]
    same=sum(1 for r,f in zip(W,fin) if r['F'][k](max(0,r['T']-5))==f)
    tot=[izm(r,k,0,r['T']) for r in W]
    c=collections.Counter(fin)
    print(f"{k:8} победы: знач {sorted(fin)}")
    print(f"   разных {len(c)}, самая частая {c.most_common(1)}, за 5с до конца уже итог {same}/{len(W)}, смен в посл.5с всего {sum(ch)} (боёв со сменой {sum(1 for x in ch if x)}), смен за бой медиана {st.median(tot)}")
    print(f"   корр с длиной {korr(fin,[r['T'] for r in W])}, с потерями {korr(fin,[r['pot'] for r in W])}, с силой соперника mk.x {korr(fin,[r['mkx'] for r in W])}")
for k in ['vel_pl','vel_sil','ros','shov','nakal']:
    fin=[r['F'][k](r['T']) for r in L]; print(f"{k:8} поражения: {sorted(fin)}  корр с длиной {korr(fin,[r['T'] for r in L])}")
print('Свет с schet в конце (щит, добивание):',sorted(r['svet_kon'] for r in W),'корр длина',korr([r['svet_kon'] for r in W],[r['T'] for r in W]))
# шум: Яма в силах при замере 4 с (две фазы) против 2 с
d=[abs(r['F']['yama_sil'](r['T'])-x) for r in W for x in r['ys4']]
print('Яма-силы: замер 4с vs 2с, средн.|разн|',round(st.mean(d),1),'макс',max(d),'; нулевых при 2с',sum(1 for r in W if r['F']['yama_sil'](r['T'])==0))
d2=[abs(r['F']['vel_sil'](r['T'])-x) for r in L for x in r['vs4']]; print('Вёл-силы 4с vs 2с средн',round(st.mean(d2),1),'макс',max(d2))
# Шов: доля быстрых возвратов (<=3 c) — пинг-понг сшибки
q=[x for r in W for x in r['shq']]; print('возвратов',len(q),'из них <1с',sum(x<1 for x in q),'<=3с',sum(x<=3 for x in q))
# Накал: выбор мига Ядра
print('Накал: в конце',[r['F']['nakal'](r['T']) for r in W]); print('Накал: макс за бой',[r['nak_max'] for r in W]); print('Накал без Ядра',sorted(r['nak_bez'] for r in W))
# звёзды: норма
print('звёзды',[(r['ur'],r['T'],r['N'],r['pot'],r['F']['zv'](r['T'])) for r in W])
# подстройка: внутри уровня, после поражений соперник слабее (mk.x падает)
print('mk.x побед vs поражений',round(st.mean(r['mkx'] for r in W),2),round(st.mean(r['mkx'] for r in L),2))
print('проигр подряд перед победой -> длина/яма',[(r['ur'],r['proigr'],r['T'],r['F']['yama_pl'](r['T'])) for r in W if r['proigr']])
print('--- пары')
ks=['yama_pl','yama_sil','shov','ros','svet','nakal','zv']
V={k:[r['F'][k](r['T']) for r in W] for k in ks}
for i,a in enumerate(ks):
    print(a,[ (b,korr(V[a],V[b])) for b in ks[i+1:]])
for a,b in [('yama_pl','ros'),('yama_sil','ros'),('yama_pl','nakal'),('yama_sil','nakal'),('ros','nakal'),('yama_sil','zv')]:
    pr=list(zip(V[a],V[b])); c=collections.Counter(pr)
    print(a,b,'разных пар',len(c),'самая частая',c.most_common(1))
print('Росчерк у побед с Ямой 0:',sorted(r['F']['ros'](r['T']) for r in W if r['F']['yama_pl'](r['T'])==0))
print('Накал у побед с Ямой 0:',sorted(r['F']['nakal'](r['T']) for r in W if r['F']['yama_pl'](r['T'])==0))
print('Яма-силы с порогом 10 искр и t>=10:',sorted((lambda r:(lambda v:v if v>=10 else 0)(r['F']['yama_sil'](r['T'])))(r) for r in W))
print('корр mk.x с длиной побед',korr([r['mkx'] for r in W],[r['T'] for r in W]))
print('=== по партиям')
for r in R:
    T=r['T']
    if r['it']==1: print('W',r['ur'],T,'pot',r['pot'],'zv',r['F']['zv'](T),'yama',r['F']['yama_sil'](T),'yama10',r['F']['yama_sil'](T) if r['F']['yama_sil'](T)>=10 else 0,'ros',r['F']['ros'](T))
    else: print('L',r['ur'],T,'vel',r['F']['vel_sil'](T),'ros',r['F']['ros'](T))
