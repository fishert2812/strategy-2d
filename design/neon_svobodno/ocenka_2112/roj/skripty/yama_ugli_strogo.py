import json
P=json.load(open('/mnt/project-files/design/ocenka_2112/partii_2112.json'))
ug={};W=[]
for p in P:
    s=p['sily'][:-1]; ss=[x for x in s if x[0]>=10]
    r=[x[1]-x[2] for x in ss] or [0]
    yama=max(0,-min(r)); greb=max(0,max(r)); T=p['itog_log']['dlit']
    if p['itog']==2:
        if greb>=10 and T>=30: ug[p['ur']]=ug.get(p['ur'],0)+1
    elif p['itog']==1:
        W.append((p['ur'],T,yama if yama>=10 else 0,ug.pop(p['ur'],0)))
for w in W: print(w)
print('ровных',sum(1 for w in W if w[2]==0),'ровных без углей',sum(1 for w in W if w[2]==0 and w[3]==0),'разных ям',len(set(w[2] for w in W)))
