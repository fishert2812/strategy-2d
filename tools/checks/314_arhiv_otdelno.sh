#!/usr/bin/env bash
# вес: 1
# arhiv_otdelno: проверка архивного «Заплыва» в Safari живёт в zaplyv.yml и не красит выкладку главной игры;
# в web.yml остаются все проверки сайта и «Неона». Самопроверка: возврат шага и пропажа проверки обязаны быть пойманы.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
python3 - <<'P' || exit 1
import re, sys
web = open('.github/workflows/web.yml', encoding='utf-8').read()
zap = open('.github/workflows/zaplyv.yml', encoding='utf-8').read()
def shagi(s): return re.sub(r'(^|\s)#.*', '', s, flags=re.M)
GLAVNYE = ['test_L002.sh', 'check_site.sh', 'check_proby.sh', 'check_neon.sh', 'sajt_dohodit.sh']
FAJLY = ['proby/zaplyv/**', 'tools/web/check_zaplyv.sh', 'tools/web/zaplyv_tap.mjs']
def beda(web, zap):
    w, z = shagi(web), shagi(zap)
    if 'check_zaplyv' in w: return 'web.yml снова проверяет «Заплыв» на каждой выкладке'
    for g in GLAVNYE:
        if 'bash tools/web/' + g not in w: return f'из web.yml пропала проверка {g}'
    if 'bash tools/web/check_zaplyv.sh' not in z: return 'zaplyv.yml не проверяет «Заплыв»'
    for f in FAJLY:
        if f"- '{f}'" not in z: return f'zaplyv.yml не запускается при правке {f}'
b = beda(web, zap)
if b: sys.exit('ПРОВАЛ: arhiv_otdelno — ' + b)
plohie = [(web + '\n      - run: bash tools/web/check_zaplyv.sh out/site\n', zap), (web, zap.replace("- 'proby/zaplyv/**'", '')),
          (web, zap.replace('bash tools/web/check_zaplyv.sh', 'true'))] + [(web.replace('bash tools/web/' + g, 'true'), zap) for g in GLAVNYE]
if not all(beda(*p) for p in plohie): sys.exit('ПРОВАЛ: arhiv_otdelno — самопроверка не поймала поломку')
print(f'arhiv_otdelno: ок, в web.yml {len(GLAVNYE)} проверок главной игры и сайта, «Заплыв» отдельно; поймано поломок {len(plohie)}')
P
