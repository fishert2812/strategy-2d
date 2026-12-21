import json,statistics as st
P=json.load(open('/mnt/project-files/design/ocenka_2112/partii_2112.json'))
def korr(a,b):
    ma,mb=st.mean(a),st.mean(b); sa=sum((x-ma)**2 for x in a)**.5; sb=sum((y-mb)**2 for y in b)**.5
    return sum((x-ma)*(y-mb) for x,y in zip(a,b))/(sa*sb)
out=[]
for p in P:
    L=json.load(open(p['fajl']))['log']; own={x[0]:x[4] for x in L['pole']}
    zah=[(e[0],e[2],e[3],(e[4] if len(e)>4 else {}).get('byl')) for e in L['sob'] if e[1]=='zahvat']
    # группы жестов игрока: одно t = один жест
    g={}
    for h in L['hody']:
        if h[1]==1 and h[4]>=3: g.setdefault((round(h[0],1),h[3]),[]).append(h)
    best=0; best_t=None; vse=[]
    for (t,cel),hh in g.items():
        if cel<0: continue
        # жест взял цель: цель стала моей в течение 4 с, и раньше никто её не брал
        z=[x for x in zah if x[1]==cel and t<x[0]<=t+4]
        if z and z[0][2]==1:
            n=len(set(h[2] for h in hh)); vse.append(n)
            if n>best: best=n; best_t=t
    # яма: когда худший момент и откуда он
    v=dict(own); hud=0; t_hud=0; pl=0
    for t,i,c,b in zah:
        v[i]=c; r=sum(1 for q in v.values() if q==1)-sum(1 for q in v.values() if q==2)
        if r<hud: hud=r; t_hud=t
    # пленные: моих бывших планет у него сразу
    bylo=set(i for i,c in own.items() if c==1); v=dict(own); plen=0
    for t,i,c,b in zah:
        if c==1: bylo.add(i)
        v[i]=c; plen=max(plen,sum(1 for q in bylo if v.get(q)==2))
    out.append(dict(ur=p['ur'],itog=p['itog'],dlit=p['itog_log']['dlit'],kas=p['itog_log']['kasaniy'],ros=best,n2=sum(1 for n in vse if n>=2),yama=-hud,t_hud=t_hud,plen=plen))
for o in out: print(o)
W=[o for o in out if o['itog']==1]; Lz=[o for o in out if o['itog']==2]
print('росчерк (макс. планет в жесте, взявшем планету) победы',sorted(o['ros'] for o in W))
print('то же поражения',sorted(o['ros'] for o in Lz))
print('корр росчерк~длит победы %.2f; все сыгранные %.2f'%(korr([o['ros'] for o in W],[o['dlit'] for o in W]),korr([o['ros'] for o in W+Lz],[o['dlit'] for o in W+Lz])))
print('корр росчерк~касаний (суета) %.2f'%korr([o['ros'] for o in W+Lz],[o['kas'] for o in W+Lz]))
print('яма: худший момент раньше 10 с в победах:',sum(1 for o in W if o['yama']>0 and o['t_hud']<10),'из',sum(1 for o in W if o['yama']>0))
print('3 самые долгие победы:',[(o['ur'],o['dlit'],o['yama'],o['ros']) for o in sorted(W,key=lambda o:-o['dlit'])[:3]])
