#!/usr/bin/env python3
"""Установка неона на телефон: у каждой папки (/neon/, /neon1/) свой манифест, свои значки и сервис-воркер.
Без этого Chrome на Android не предлагает «Установить приложение» (03.12 Роман: «на андроде не устанавливается»).
python3 tools/web/ustanovka.py [папка…]  — проверить; --samoproverka — на нарочно сломанной копии обязано быть красное."""
import contextlib, io, json, os, re, shutil, struct, sys, tempfile

def png_size(p):
    with open(p, 'rb') as f:
        h = f.read(24)
    if h[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return struct.unpack('>II', h[16:24])

def proverit(d):
    bad = []
    mp = os.path.join(d, 'manifest.webmanifest')
    if not os.path.exists(mp):
        return [f'{d}: нет manifest.webmanifest']
    try:
        m = json.load(open(mp, encoding='utf-8'))
    except Exception as e:
        return [f'{d}: манифест не читается ({e})']
    for k in ('name', 'short_name'):
        if not m.get(k):
            bad.append(f'{d}: в манифесте нет {k}')
    if m.get('start_url') != './' or m.get('scope') != './':
        bad.append(f'{d}: start_url и scope должны быть "./" (своя папка), а не {m.get("start_url")!r}/{m.get("scope")!r}')
    if 'id' in m:
        bad.append(f'{d}: поле id не ставим — "./" сводится к корню сайта, и две версии станут одним приложением')
    if m.get('display') not in ('standalone', 'fullscreen'):
        bad.append(f'{d}: display {m.get("display")!r}, нужно standalone (без адресной строки)')
    if m.get('orientation') != 'portrait':
        bad.append(f'{d}: экран не вертикальный в манифесте')
    est = set()
    for i in m.get('icons', []):
        p = os.path.join(d, i.get('src', ''))
        if not os.path.exists(p):
            bad.append(f'{d}: значка {i.get("src")} нет'); continue
        s = png_size(p)
        if s is None or f'{s[0]}x{s[1]}' != i.get('sizes'):
            bad.append(f'{d}: значок {i.get("src")} на деле {s}, а в манифесте {i.get("sizes")}'); continue
        for pu in i.get('purpose', 'any').split():
            est.add((s[0], pu))
    for need in ((192, 'any'), (512, 'any'), (512, 'maskable')):
        if need not in est:
            bad.append(f'{d}: нет значка {need[0]}px ({need[1]})')
    html = open(os.path.join(d, 'index.html'), encoding='utf-8').read()
    if not re.search(r'<link rel="manifest" href="manifest\.webmanifest">', html):
        bad.append(f'{d}: index.html не ссылается на манифест')
    if 'apple-touch-icon' not in html:
        bad.append(f'{d}: нет значка для iPhone (apple-touch-icon)')
    if "serviceWorker.register('sw.js')" not in html:
        bad.append(f'{d}: index.html не ставит сервис-воркер')
    sp = os.path.join(d, 'sw.js')
    if not os.path.exists(sp):
        bad.append(f'{d}: нет sw.js')
    else:
        sw = open(sp, encoding='utf-8').read()
        if "addEventListener('fetch'" not in sw or 'respondWith(fetch(' not in sw:
            bad.append(f'{d}: сервис-воркер не берёт свежее из сети первым (иначе у Романа застрянет старая версия)')
    return bad, m.get('short_name')

def main(papki):
    bad, imena = [], []
    for d in papki:
        r = proverit(d)
        if isinstance(r, list):
            bad += r; continue
        b, sn = r; bad += b; imena.append(sn)
    if len(set(imena)) != len(imena):
        bad.append(f'имена ярлыков совпадают: {imena}')
    for b in bad:
        print('  УСТАНОВКА:', b)
    if not bad:
        print(f'ПАСПОРТ: установка на телефон — заказано {len(papki)} ярлыка, есть {len(imena)}: ' + ', '.join(f'«{x}»' for x in imena))
    return 1 if bad else 0

def samoproverka(papki):
    t = tempfile.mkdtemp()
    try:
        bad = 0
        lomki = [
            ('manifest.webmanifest', lambda s: s.replace('"standalone"', '"browser"')),
            ('manifest.webmanifest', lambda s: s.replace('"scope": "./"', '"scope": "/"')),
            ('index.html', lambda s: s.replace('<link rel="manifest" href="manifest.webmanifest">', '')),
            ('sw.js', lambda s: s.replace('respondWith(fetch(', 'respondWith(caches.match(')),
        ]
        for f, lom in lomki:
            k = os.path.join(t, 'k'); shutil.rmtree(k, ignore_errors=True); shutil.copytree(papki[0], k)
            p = os.path.join(k, f); s = open(p, encoding='utf-8').read(); s2 = lom(s)
            if s2 == s:
                print(f'  САМОПРОВЕРКА: поломка {f} не применилась'); bad = 1; continue
            open(p, 'w', encoding='utf-8').write(s2)
            r = proverit(k)
            if not (isinstance(r, list) or r[0]):
                print(f'  САМОПРОВЕРКА: сломанный {f} прошёл — сторож не держит'); bad = 1
        with contextlib.redirect_stdout(io.StringIO()):
            dvoe = main([papki[0], papki[0]])
        if dvoe == 0:
            print('  САМОПРОВЕРКА: два одинаковых ярлыка прошли'); bad = 1
        print('  самопроверка: ' + ('ПРОВАЛ' if bad else 'все поломки пойманы'))
        return bad
    finally:
        shutil.rmtree(t, ignore_errors=True)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--samoproverka':
        sys.exit(samoproverka(a[1:] or ['proby/neon', 'proby/neon1']))
    sys.exit(main(a or ['proby/neon', 'proby/neon1']))
