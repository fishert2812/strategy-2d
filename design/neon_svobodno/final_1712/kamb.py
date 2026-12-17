import json,sys,glob
def st(f):
    z=[json.loads(l) for l in open(f)]; n=k=per=os1=0; pz=[]
    for q in z:
        s=q['sily']; T=q['t']
        if not s or q['itog'] not in (1,2): continue
        r=min(s,key=lambda r:abs(r[0]-T*2/3)); d=r[1]/max(1,r[1]+r[2]); n+=1
        if (d<0.45 and q['itog']==1) or (d>0.55 and q['itog']==2): k+=1
        # смены лидера в последней трети
        l=[(1 if a>b else 2) for t,a,b in s if t>=T*2/3]
        per+=sum(1 for i in range(1,len(l)) if l[i]!=l[i-1])
    return n,k,per
for f in sys.argv[1:]:
    n,k,per=st(f); print(f.split('/')[-1], 'партий',n,'побед отстававшего на 2/3',k, f'{100*k/n:.1f} %','смен лидера в последней трети на партию',f'{per/n:.2f}')
