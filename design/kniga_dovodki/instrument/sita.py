#!/usr/bin/env python3
# Два сита по файлам отпечатка (otpechatok.mjs). Печатает по каждому файлу: сито лица (похожи ли поля систем) и сито азарта (как идёт бой).
# Запуск: python3 sita.py sejchas.json [proba.json …]
import json, sys, math, collections
GX, GY = 5, 8  # сетка силуэта: 5 × 8 клеток на поле 9 × 15,5
def siluet(doma):
    v = [0.0] * (GX * GY)
    for x, y, t, n, vl in doma:
        if t == 'hq': continue
        i = min(GX - 1, max(0, int((x + 4.5) / 9 * GX))); j = min(GY - 1, max(0, int((y + 7.75) / 15.5 * GY))); v[j * GX + i] += 1
    return v
def cos(a, b):
    s = sum(x * y for x, y in zip(a, b)); na = math.sqrt(sum(x * x for x in a)); nb = math.sqrt(sum(x * x for x in b)); return s / (na * nb) if na and nb else 0
def lico(u):  # признаки, которые игрок видит в первую секунду
    d = [q for q in u['doma'] if q[2] != 'hq']; n = len(d)
    return (('мало' if n <= 4 else 'средне' if n <= 12 else 'много'), 'середина' if any(abs(q[0]) < .4 and abs(q[1]) < .4 for q in d) else '-', 'Пушка' if any(q[2] == 'katushka' for q in d) else '-', 'Червоточина' if any(q[2] == 'chervo' for q in d) else '-', u['cel'] or 'Ядро', '+'.join(u['zakony']) or '-')
for f in sys.argv[1:]:
    U = [u for u in json.load(open(f)) if u and not u['kl'].startswith('С')]; S = [U[i * 5:i * 5 + 5] for i in range(15)]
    sil = [[sum(c) for c in zip(*[siluet(u['doma']) for u in s[1:]])] for s in S]  # силуэт системы — сумма её уровней 2–5
    par = [cos(sil[i], sil[j]) for i in range(15) for j in range(i + 1, 15)]; sos = [cos(sil[i], sil[i + 1]) for i in range(14)]
    L = collections.Counter(lico(u) for u in U); cel = collections.Counter(u['cel'] or 'Ядро' for u in U)
    n = [len([q for q in u['doma'] if q[2] != 'hq']) for u in U]; B = [u['boj'] for u in U]
    plohie = [u['kl'] for u in U if not (25 <= u['boj']['dlina'] <= 90) or u['boj']['pobed'] < 30]
    cs = [sum(u['boj']['centr'] for u in s) / 5 for s in S]; m = sum(cs) / 15
    print(f'== {f}')
    print(f'СИТО ЛИЦА: сходство силуэтов систем: среднее {sum(par) / len(par) * 100:.0f} %, у соседних систем {sum(sos) / len(sos) * 100:.0f} %, пар систем похожих больше чем на 70 % — {sum(p > .7 for p in par)} из {len(par)}')
    print(f'  разных «лиц» уровня (число планет, середина, Пушка, Червоточина, цель, законы): {len(L)} на {len(U)} уровней; самое частое лицо — у {L.most_common(1)[0][1]} уровней {L.most_common(1)[0][0]}')
    print(f'  цель «возьми Ядро» — {cel["Ядро"]} из {len(U)}; планет на поле от 5 до 12 — у {sum(5 <= x <= 12 for x in n)} уровней')
    print(f'СИТО АЗАРТА (робот «средний пальцем»): лидер меняется реже 1 раза за партию — на {sum(b["smen"] < 1 for b in B)} уровнях из {len(U)}; средняя длина {sum(b["dlina"] for b in B) / len(B):.0f} с; длина вне 25–90 с или побед меньше 30 % — {len(plohie)} уровней: {" ".join(plohie)}')
    print(f'  где идёт бой: доля захватов в средней полосе по системам от {min(cs):.0f} до {max(cs):.0f} %, разброс {math.sqrt(sum((c - m) ** 2 for c in cs) / 15):.0f} п.')
