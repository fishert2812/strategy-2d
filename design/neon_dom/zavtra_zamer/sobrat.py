# sobrat.py — таблица годных пар: tabl.jsonl (считает node tabl.mjs, около получаса) → proby/neon/svobodno/zavtra.json
import json,os
D=os.path.dirname(os.path.abspath(__file__))
V=[f'{b}.{u}' for b in range(1,16) for u in range(1,6)];N=len(V);t=['0']*(N*(N-1)//2);c={'1':0,'2':0,'0':0};n=0
for l in open(D+'/tabl.jsonl'):
    q=json.loads(l);n+=1
    if not q['g']: continue
    pl,zak=(q['a'],q['b']) if q['g']==1 else (q['b'],q['a']); i,j=V.index(pl),V.index(zak); g='1' if i<j else '2'; i,j=min(i,j),max(i,j)
    t[i*N-i*(i+1)//2+j-i-1]=g
s=''.join(t); print(n,'годных',sum(x!='0' for x in s))
p=D+'/../../../proby/neon/svobodno/zavtra.json'
json.dump({"_":"Годные пары «Завтрашней звезды» (zavtra.js, АРИЗ design/neon_dom/ariz_zavtra_2312.md). Строка идёт по парам боёв 1.1…15.5, i < j: 1 — планеты от первого, камни и закон от второго; 2 — наоборот; 0 — пара не годится. Считает design/neon_dom/zavtra_zamer/tabl.mjs: робот с памятью прошедшего поход, по 10 партий; годится, если он берёт 30–80 % боёв и бой идёт 20–100 с","pary":s},open(p,'w'),ensure_ascii=False,indent=1)
