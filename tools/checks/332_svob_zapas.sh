#!/usr/bin/env bash
# svob_zapas (test_svob_zapas, test_L173): сразу после выкладки телефон не смешивает новые файлы игры со старыми из запаса.
# вес: 130
# Проверка 25.12 (Б1–Б3, АРИЗ design/vypusk_2612/ariz_zagruzka.md): второй запуск берёт игру из запаса, сжатие не ломает игру и не роняет выкладку без esbuild,
# общая картина меню и боя едет один раз, правило стиля не смотрит на style. У каждой — своя самопроверка.
# Приёмка 26.12 (находки 1 и 2): старый сосед, которого новый файл ЗОВЁТ при запуске, лечится свежими файлами со второй попытки; вопрос о номере версии
# не кладёт новый neon.json в запас воркера к старым файлам. У обеих — самопроверка с прежней строкой.
# Самопроверка внутри теста: без tools/web/svob_zapas.py та же выкладка обязана дать смесь.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — запас файлов проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — запас файлов проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
grep -q 'svob_zapas.py out/site/neon/svobodno' .github/workflows/web.yml && grep -q 'svob_zapas.py' tools/web/pr_sborka.sh || { echo "svob_zapas ПРОВАЛ: выкладка не ставит печати"; exit 1; }
grep -q 'svob_legche.py out/site/neon/svobodno' .github/workflows/web.yml && grep -q 'svob_legche.py' tools/web/pr_sborka.sh || { echo "svob_zapas ПРОВАЛ: выкладка не сжимает игру"; exit 1; }
python3 - <<'P' || exit 1
import re, sys
plokho = lambda t: bool(re.search(r':has\([^{]*\[style', t))  # условие на style внутри :has — пересчёт стиля всей страницы в каждом кадре боя (Б3)
s = open('proby/neon/svobodno/index.html', encoding='utf-8').read(); m = open('proby/neon/svobodno/main.js', encoding='utf-8').read()
if plokho(s) or '#slovo.vidno' not in s or "'vidno v'" not in m: sys.exit('svob_zapas ПРОВАЛ: правило стиля подписи планеты снова смотрит на style (Б3)')
if not plokho('body:has(#slovo[style*="block"]) #podskazka { visibility: hidden; }'): sys.exit('svob_zapas ПРОВАЛ: самопроверка — прежнее правило стиля не поймано')
print('  ок правило стиля подписи: класс .vidno; прежнее правило красное')
P
PW=$PW CHROME=${CHROME:-} timeout 400 node proby/neon/svobodno/test_svob_zapas.mjs "$T"
