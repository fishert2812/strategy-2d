# Кладёт бои из kandidaty.json (или файла аргументом) в игру: proby/neon/svobodno/urovni.json (bloki, strazhi) и поля уроков 1.1, 2.1, 3.1, 4.1, 5.1 в neon.json → uroki.uzly["1"], ["3"], ["5"], ["7"], ["9"].
# python3 design/neon_svobodno/urovni_1812/polozhit.py [kandidaty.json]
import json, sys, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); K = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kandidaty.json')
pu, pn = R + '/proby/neon/svobodno/urovni.json', R + '/proby/neon/svobodno/neon.json'
U = json.load(open(pu)); D = json.load(open(pn)); C = json.load(open(K))
UROK = {'1.1': '1', '2.1': '3', '3.1': '5', '4.1': '7', '5.1': '9', '7.1': '13', '10.1': '19'}  # 6.1 — не урок (ступень 11 без узла-урока), бой берёт свои doma
for k, c in C.items():
    if k.startswith('_'): continue
    if k.startswith('с'): U['strazhi'][int(k[1:]) - 1] = {kk: vv for kk, vv in c.items() if kk not in ('trudnost',)}; continue  # страж: оба поля (doma/doma2, sv/sv2) кладём как есть
    b, u = map(int, k.split('.')); old = U['bloki'][b - 1]['urovni'][u - 1]
    new = {kk: vv for kk, vv in c.items() if not kk.startswith('urok_') and kk not in ('trudnost',)}
    if k in UROK:
        new['urok'] = True; uz = D['uroki']['uzly'][UROK[k]]; uz['doma'] = c['urok_doma']
        if 'urok_slovo' in c: uz['slovo'] = c['urok_slovo']
        for x in ('chervo',):
            if x in c: uz[x] = c[x]
            elif x in uz: del uz[x]
    new.setdefault('cel', None); U['bloki'][b - 1]['urovni'][u - 1] = new
open(pu, 'w').write(json.dumps(U, ensure_ascii=False))
open(pn, 'w').write(json.dumps(D, ensure_ascii=False, separators=(',', ':')) + '\n')
print('положено', ', '.join(k for k in C if not k.startswith('_')))
# urovni_k.json (галочка «Конструктор уровней», выключена): строка уровня = компактный JSON; бои блоков 1–2 кладём те же, без вариантов конструктора
pk = R + '/proby/neon/svobodno/urovni_k.json'; s = open(pk).read(); KJ = json.loads(s); c = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
for k in C:
    if k.startswith('_'): continue
    if k.startswith('с'): i = int(k[1:]) - 1; old = c(KJ['strazhi'][i]); assert s.count(old) == 1, k; s = s.replace(old, c(U['strazhi'][i])); continue
    b, u = map(int, k.split('.')); old = c(KJ['bloki'][b - 1]['urovni'][u - 1]); assert s.count(old) == 1, k
    s = s.replace(old, c(U['bloki'][b - 1]['urovni'][u - 1]))
json.loads(s); open(pk, 'w').write(s)
