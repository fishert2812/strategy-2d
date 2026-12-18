#!/usr/bin/env bash
# neon_stroki: neon.json «Свободного выстрела» лежит в строках (ключ на строку), а не одной строкой в 252 КБ —
# иначе любые две правки чисел сталкиваются при слиянии (доска design/doska.md, строка 4; design/plan_igry_1812/ariz_rezka_1812.md).
# Самопроверка: на нарочно сжатой в одну строку копии та же проверка обязана дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
F=proby/neon/svobodno/neon.json
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# Пока файл в main одной строкой (раскладка идёт отдельным маленьким PR, чтобы не сталкиваться с правками чисел), сторож держит только сценарий.
cp "$F" "$T/stroki.json"; python3 -I tools/neon_stroki.py "$T/stroki.json" >/dev/null || { echo "ПРОВАЛ: neon_stroki не разложил файл"; exit 1; }
if [ "$(wc -l < "$F")" -gt 3 ]; then python3 -I tools/neon_stroki.py --check "$F" || { echo "ПРОВАЛ: neon_stroki"; exit 1; }; else echo "  neon.json пока одной строкой: раскладка отдельным PR"; fi
python3 -I -c "import json,sys; d=json.load(open(sys.argv[1],encoding='utf-8')); open(sys.argv[2],'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))" "$F" "$T/odna.json"
python3 -I tools/neon_stroki.py --check "$T/odna.json" >/dev/null && { echo "ПРОВАЛ: самопроверка — файл одной строкой не пойман"; exit 1; }
python3 -I tools/neon_stroki.py "$T/odna.json" >/dev/null && cmp -s "$T/odna.json" "$T/stroki.json" || { echo "ПРОВАЛ: сжатый и снова разложенный файл не равен исходному"; exit 1; }
echo "neon_stroki: ок"
