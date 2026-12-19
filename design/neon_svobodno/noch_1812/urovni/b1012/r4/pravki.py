# Правки по третьей проверке кадров (proverka_kadrov_3.md): своя форма поля каждому бою блока 10, без камней в 11.2 и 11.5,
# круги Пушек 12.1 и 12.5 от края. Берёт r3/b10.json, b11.json, b12.json, пишет r4/ те же имена. python3 pravki.py
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R3 = os.path.join(H, '../r3')
V = {n: json.load(open(os.path.join(R3, n))) for n in ('b10.json', 'b11.json', 'b12.json')}
def pr(n, k, pole, i, novoe, pochemu):
    c = V[n][k]; old = c[pole][i] if i is not None else None
    if novoe is None: c[pole].pop(i)
    elif i is None: c[pole].append(novoe)
    else: c[pole][i] = novoe
    V[n].setdefault('_pravki4', {}).setdefault(k, []).append(f'{pole}[{i}] {old} → {novoe}: {pochemu}')
B, F = 'b10.json', 'пять одинаковых расстановок (проверка кадров 3): бою своя форма'
pr(B, '10.1', 'urok_doma', 1, [-2.2, -1.3, 'korzina', 8, False, 0], F + ' — «одна мишень»: большая Ферма слева одна, правая половина пустая, игле некуда целиться, кроме неё')
pr(B, '10.2', 'doma', 1, [0, -1.5, 'katushka', 6, False, 0], F + ' — «зонтик»: одна Пушка на оси над моими воротами вместо пары по бокам')
# 10.3 без правки: без ящиков выпускник 62 %, ранних 28 %; ящики к краям (−2,6; −1,9) — выпускник 78 %, ранних 13 %
pr(B, '10.4', 'doma', 3, [-2.3, 2.6, 'korzina', 5, False, 0], F + ' — «коридор»: ничья 5 ушла на левый берег к приманке, справа открыт путь моей Турбо в его Ядро')
# 10.5 без правки: Пушки к краям (−2,2; 0,3) и (−1,8; 0,0) — выпускник 78 % оба раза
B = 'b11.json'
V[B]['11.2']['sv']['kamni'] = []; V[B]['11.2']['doma'].append([-0.6, 2.05, 'katushka', 6, False, 0]); V[B].setdefault('_pravki4', {})['11.2'] = ['sv.kamni → []: серый диск без света (проверка кадров 3); на месте камня ничья Пушка 6 — его залпы по оси гаснут в её круге (без неё ранних 23 %, с Фермой 6 — 20 %); гнездо почки за серединой свободно']
V[B]['11.5']['sv']['kamni'] = []; V[B]['_pravki4']['11.5'] = ['sv.kamni → []: серый диск без света (проверка кадров 3)']
B = 'b12.json'
pr(B, '12.1', 'doma', 4, [2.0, -1.3, 'korobok', 7, True, 0], 'круг его Пушки (sop.pushka, зеркало (−2,0; 1,3)) резал левый край')
pr(B, '12.5', 'doma', 4, [-1.95, 3.3, 'korzina', 9, False, 0], 'круг его Пушки (sop.pushka) резал левый край')
for n, v in V.items():
    json.dump(v, open(os.path.join(H, n), 'w'), ensure_ascii=False, indent=1); print(n, list(v.get('_pravki4', {})))
