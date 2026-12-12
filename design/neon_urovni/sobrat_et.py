#!/usr/bin/env python3
# Поля пробы «поле растёт» (design/kniga_dovodki/01_put_po_bloku.md, раздел 3): пишет proby/neon/urovni_et.json.
# Блок 3 «Прыжок»: уровень N+1 = уровень N плюс одна пара планет; на 5-м уровне планет столько же, главные вещи жирнее.
# Уровень 1 — прежний урок спирали (neon.json uroki.uzly.5): Ферма (-2, -3) и твой конец спирали (2.2, -3.2) стоят там же на всех уровнях.
# Механику игры поля не меняют. Запуск из корня: python3 design/neon_urovni/sobrat_et.py
import json
F, TU = 'korzina', 'korobok'
def para(x, y, tip, n): return [x, y, tip, n, True, 0]
F1, C, B, A, Dd = (-2, -3), (2.2, -3.2), (3.3, -1.2), (0, -1.2), (-3.3, -1.0)
G = json.load(open('design/neon_urovni/et_garnizony.json'))  # гарнизоны подгоняет замер роботами (progon_et.mjs)
def L(i, imya, imya_en, prikol, mesta, nov):
    g = G[str(i)]
    return {'imya': imya, 'imya_en': imya_en, 'prikol': prikol, 'cel': None, 'norma_s': g['norma_s'],
            'doma': [para(*m, t, g[k]) for k, m, t in mesta], 'chervo': [*C, g['c']], 'nov': [list(n) for n in nov]}
f1, b, a, d = ('f1', F1, F), ('b', B, F), ('a', A, TU), ('d', Dd, F)
ET = {'_': 'Проба «поле растёт» (галочка etalon; design/kniga_dovodki/01_put_po_bloku.md). bloki: номер блока → уровни 1–5 (null — уровень прежний). Уровень как в urovni.json; nov — [x, y] планет, которые родились на этом уровне (у соперника зеркало). Собирает design/neon_urovni/sobrat_et.py, руками не править.',
  'bloki': {'3': [None,
    L(2, 'Короткий путь', 'Shortcut', 'у выхода твоей спирали стоит его Ферма: прыжок берёт её у самых ворот', [f1, b], [B]),
    L(3, 'Прямая дорога', 'Straight road', 'посередине появилось Турбо: теперь есть путь в лоб — прыгать или идти прямо', [f1, b, a], [A]),
    L(4, 'Чужой порог', 'Enemy doorstep', 'жирная Ферма далеко от выхода спирали: до неё два хода', [f1, b, a, d], [Dd]),
    L(5, 'Прыжок в тыл', 'Jump behind', 'поле то же, но спираль и Ферма у Ядра дорогие: кто первым купит спираль, тот и прыгает', [f1, b, a, d], [C, F1]),
  ]}}
json.dump(ET, open('proby/neon/urovni_et.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('urovni_et.json:', {k: len([u for u in v if u]) for k, v in ET['bloki'].items()})
