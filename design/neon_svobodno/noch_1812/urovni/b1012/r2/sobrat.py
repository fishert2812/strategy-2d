# Набор критика k1012 (ночь 18→19.12): блок 10 — b10_dal_b, блок 11 — b11_pochki_a, блок 12 и страж 4 — b12_tyazh_a.
# Пишет r2/v10.json, v11.json, v12.json (схема как b789/r2/v*.json; ключ glagol у c11a — в prikol не идёт, в urovni.json не кладём).
# python3 sobrat.py
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R1 = os.path.join(H, '../r1')
NABOR = {'v10.json': ('b10_dal_b', ['10.1', '10.2', '10.3', '10.4', '10.5']),
         'v11.json': ('b11_pochki_a', ['11.1', '11.2', '11.3', '11.4', '11.5']),
         'v12.json': ('b12_tyazh_a', ['12.1', '12.2', '12.3', '12.4', '12.5', 'с4'])}
for out, (src, keys) in NABOR.items():
    C = json.load(open(os.path.join(R1, src + '.json')))
    V = {'_': 'Выбор критика k1012 (r2/vybor.md): ' + src + ' целиком.', '_istochnik': {k: src + ' ' + k for k in keys}}
    for k in keys: V[k] = {kk: vv for kk, vv in C[k].items() if kk != 'glagol'}
    json.dump(V, open(os.path.join(H, out), 'w'), ensure_ascii=False, indent=1)
    print(out, ', '.join(keys))
