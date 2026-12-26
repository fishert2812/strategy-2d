#!/usr/bin/env bash
# svob_versiya: выкладка ставит «Свободному выстрелу» растущий номер версии в neon.json и в meta страницы (доска, строка 2).
set -uo pipefail; cd "$(dirname "$0")/../.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/a" "$T/b"; cp proby/neon/svobodno/{neon.json,index.html} "$T/a/"
SVOB_N=777 bash tools/web/svob_versiya.sh "$T/a" >/dev/null || { echo "svob_versiya ПРОВАЛ: сценарий упал"; exit 1; }
python3 -c "import json,sys,re; d=sys.argv[1]; a=json.load(open(d+'/neon.json'))['versiya']; b=int(re.search(r'neon-versiya\" content=\"(\d+)',open(d+'/index.html').read()).group(1)); c=int(open(d+'/versiya.txt').read()); sys.exit(0 if a==b==c==777 else 1)" "$T/a" || { echo "svob_versiya ПРОВАЛ: номер в neon.json, в meta и в versiya.txt не 777"; exit 1; }
grep -q "fetch('versiya.txt?t=' + Date.now(), { cache: 'no-store' })" proby/neon/svobodno/main.js || { echo "svob_versiya ПРОВАЛ: игра не спрашивает номер версии маленьким файлом мимо запаса (versiya.txt, no-store)"; exit 1; }
# В исходниках файл тоже лежит и совпадает с neon.json: на стенде и в пробе PR вопрос о номере не даёт 404 в журнале и не зовёт обновляться.
python3 -c "import json,sys; d='proby/neon/svobodno/'; sys.exit(0 if int(open(d+'versiya.txt').read())==json.load(open(d+'neon.json'))['versiya'] else 1)" || { echo "svob_versiya ПРОВАЛ: proby/neon/svobodno/versiya.txt нет или номер в нём не тот, что в neon.json"; exit 1; }
# Самопроверка: на странице без номера сценарий обязан дать красное.
cp "$T/a/neon.json" "$T/b/"; echo '<p>нет номера</p>' > "$T/b/index.html"
SVOB_N=778 bash tools/web/svob_versiya.sh "$T/b" >/dev/null 2>&1 && { echo "svob_versiya ПРОВАЛ: самопроверка не дала красное"; exit 1; }
grep -q 'svob_versiya.sh out/site/neon/svobodno' .github/workflows/web.yml && grep -q 'fetch-depth: 0' .github/workflows/web.yml || { echo "svob_versiya ПРОВАЛ: web.yml не ставит номер"; exit 1; }
N=$(bash tools/web/svob_versiya.sh "$T/a" | grep -o 'версия [0-9]*'); echo "  ок svob_versiya: заказали 777 в трёх файлах (neon.json, meta, versiya.txt), получили 777; по истории сейчас $N; сломанный пример красный"
