#!/usr/bin/env bash
# Номер версии «Свободного выстрела» ставит выкладка, а не PR (доска, строка 2): bash tools/web/svob_versiya.sh <папка игры на сайте>
# Номер = SDVIG + число коммитов main, менявших игру: растёт сам, и два PR не спорят за одну строку. Нужна полная история (fetch-depth: 0).
set -euo pipefail
D=$1; SDVIG=160  # 18.12 в main 51 коммит игры: номер встаёт выше 204, последнего номера старой игры
N=${SVOB_N:-$((SDVIG + $(git rev-list --count HEAD -- proby/neon/svobodno)))}
python3 - "$D" "$N" <<'PY'
import re, sys
d, n = sys.argv[1], sys.argv[2]
for f, obr, stalo in (('neon.json', r'("versiya":\s*)\d+', r'\g<1>' + n), ('index.html', r'(<meta name="neon-versiya" content=")\d+', r'\g<1>' + n)):
    s = open(f'{d}/{f}', encoding='utf-8').read()
    s, k = re.subn(obr, stalo, s, count=1, flags=re.M)
    assert k == 1, f'svob_versiya: в {f} нет номера версии'
    open(f'{d}/{f}', 'w', encoding='utf-8').write(s)
PY
echo "$N" > "$D/versiya.txt"  # номер отдельным маленьким файлом: игра спрашивает его мимо запаса (main.js → proverkaVersii) и не кладёт новый neon.json к старым файлам
echo "svob_versiya: версия $N в $D"
