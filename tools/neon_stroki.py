#!/usr/bin/env python3
"""neon.json «Свободного выстрела» в строки: python3 tools/neon_stroki.py [--check] [файл].

Файл был одной строкой в 252 КБ: любые две правки чисел сталкивались при слиянии (доска design/doska.md, строка 4;
АРИЗ: design/plan_igry_1812/ariz_rezka_1812.md). Теперь ключ на строку; раздел длиннее PREDEL знаков раскрывается
ещё на уровень (до GLUB уровней). Внутри строки вид сжатый ("k":v) — тесты ищут в файле именно его.
Числа и порядок ключей не меняются. --check: код 1, если файл не в этом виде (шаг 289_neon_stroki).
"""
import json
import sys

PREDEL, GLUB = 1500, 3
FAIL = 'proby/neon/svobodno/neon.json'


def szhato(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':'))


def vid(v, glub=0):
    s = szhato(v)
    if glub >= GLUB or len(s) <= PREDEL or not isinstance(v, (dict, list)) or not v:
        return s
    otst = ' ' * (glub + 1)
    if isinstance(v, dict):
        chasti = [otst + szhato(k) + ':' + vid(x, glub + 1) for k, x in v.items()]
        return '{\n' + ',\n'.join(chasti) + '\n' + ' ' * glub + '}'
    return '[\n' + ',\n'.join(otst + vid(x, glub + 1) for x in v) + '\n' + ' ' * glub + ']'


def stroki(tekst):
    d = json.loads(tekst)
    return '{\n' + ',\n'.join(szhato(k) + ':' + vid(x, 0) for k, x in d.items()) + '\n}\n'


def main(argv):
    check = '--check' in argv
    put = ([a for a in argv if not a.startswith('--')] or [FAIL])[0]
    bylo = open(put, encoding='utf-8').read()
    stalo = stroki(bylo)
    assert json.loads(stalo) == json.loads(bylo) and list(json.loads(stalo)) == list(json.loads(bylo))
    if check:
        if stalo != bylo:
            print(f'  {put}: не в строках ({bylo.count(chr(10))} строк, должно быть {stalo.count(chr(10))}); лечит: python3 tools/neon_stroki.py {put}')
            return 1
        print(f'  {put}: {stalo.count(chr(10))} строк, самая длинная {max(map(len, stalo.splitlines()))} знаков')
        return 0
    open(put, 'w', encoding='utf-8').write(stalo)
    print(f'{put}: {bylo.count(chr(10))} -> {stalo.count(chr(10))} строк')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
