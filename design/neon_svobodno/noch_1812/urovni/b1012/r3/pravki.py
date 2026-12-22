# Правки сборщика к выбору k1012 (r2/v*.json) по кадрам начала боя (0 с): пишет r3/b10.json, b11.json, b12.json.
# Каждая правка — место планеты, причина рядом. python3 pravki.py
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R2 = os.path.join(H, '../r2')
def mesto(V, k, pole, i, x, y, pochemu):
    d = V[k][pole][i]; V.setdefault('_pravki', {}).setdefault(k, []).append(f'{pole}[{i}] ({d[0]}; {d[1]}) → ({x}; {y}): {pochemu}'); d[0], d[1] = x, y
V10 = json.load(open(os.path.join(R2, 'v10.json')))  # блок 10 — кадры чистые, без правок
V11 = json.load(open(os.path.join(R2, 'v11.json')))
O = 'налитая планета на ободе Ядра (между центрами 2,3 клетки, у 24+ радиус большой)'
mesto(V11, '11.1', 'doma', 0, 0, -3.0, O); mesto(V11, '11.1', 'doma', 1, 0, 3.0, O)
mesto(V11, '11.3', 'doma', 0, 1.6, 3.6, O + '; (1,5; 3,3) роняло выпускника до 75 %'); mesto(V11, '11.3', 'doma', 1, 0.1, -3.15, O + '; −3,0 — выпускник 75 %')
# 11.4: Ферма 12 (0; −3,2) → (0; −3,0) дала новичку 23 % ранних поражений — оставлена на месте (12 искр, радиус мал)
mesto(V11, '11.5', 'doma', 1, -1.5, 3.3, O); mesto(V11, '11.5', 'doma', 2, -0.3, -3.15, O + '; (−0,6; −3,0) — у камня (−1,7; −2,0), сторож test_svob_polya')
V12 = json.load(open(os.path.join(R2, 'v12.json')))
K = 'круг Пушки обрезан краем экрана (|x| > 1,8)'
mesto(V12, '12.1', 'doma', 4, 2.3, -1.0, K + ': пара Турбо, его половину sop.pushka делает Пушкой 6; x 1,8 — выпускник 78 %, взято 2,3')
mesto(V12, '12.3', 'doma', 0, 1.8, 3.4, K)
V12['12.4'] = {kk: vv for kk, vv in json.load(open(os.path.join(H, '../r1/b12_tyazh_b.json')))['12.4'].items()}; V12['_istochnik']['12.4'] = 'b12_tyazh_b 12.4'
V12.setdefault('_pravki', {})['12.4'] = ['«Разворот» c12a → «Котёл у ворот» c12b: в походе с живой «Меркой» (мера ≈ 4) «Разворот» брали с первой 4 %, за три 4 %; замер TH=4 — выпускник 5 %, у c12b 73 %. Та же мысль: мой котёл у его ворот, его кипящее Ядро бьёт в громоотвод 20']
mesto(V12, '12.5', 'doma', 4, -2.15, 3.5, K + ': Ферма 9 → его Пушка (sop.pushka); x −1,8 — выпускник 72 %, взято −2,15')
mesto(V12, 'с4', 'doma', 2, -1.75, 3.36, K); mesto(V12, 'с4', 'doma2', 2, 1.75, 3.45, K)
for n, V in (('b10.json', V10), ('b11.json', V11), ('b12.json', V12)):
    json.dump(V, open(os.path.join(H, n), 'w'), ensure_ascii=False, indent=1); print(n, json.dumps(V.get('_pravki', {}), ensure_ascii=False)[:300])
