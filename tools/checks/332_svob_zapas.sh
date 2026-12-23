#!/usr/bin/env bash
# svob_zapas (test_svob_zapas, test_L173): сразу после выкладки телефон не смешивает новые файлы игры со старыми из запаса.
# вес: 45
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
PW=$PW CHROME=${CHROME:-} timeout 240 node proby/neon/svobodno/test_svob_zapas.mjs "$T"
