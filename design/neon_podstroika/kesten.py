import random, math
def run(kesten, n=200000, k=3.0, sstar=0.6, seed=1):
    random.seed(seed); s=-0.3; m=1; posl=None; S=[]; P=[]; part=0; edge=0
    for i in range(n):
        p=1/(1+math.exp(-k*(sstar-s))); w=random.random()<p; P.append(p)
        h=0.12*(2.5 if part<8 else 1); part+=1
        if kesten:
            if posl is not None: m=min(5,m*1.7) if posl==w else max(0.5,m*0.5)
            posl=w; s+=(0.4 if w else -0.6)*h*m
        else: s+=(0.4 if w else -0.6)*h
        s=max(-1.4,min(2.0,s)); S.append(s); edge+= s in(-1.4,2.0)
    mu=sum(S)/n; sd=(sum((x-mu)**2 for x in S)/n)**.5
    lo=sum(1 for p in P if p<0.3)/n; hi=sum(1 for p in P if p>0.85)/n
    # max jump over 5 games
    j=max(abs(S[i+5]-S[i]) for i in range(n-5))
    return mu,sd,lo,hi,edge/n,j
for kz in (True,False): print('Kesten' if kz else 'RM', ['%.2f'%x for x in run(kz)])
