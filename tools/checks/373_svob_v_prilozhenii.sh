#!/usr/bin/env bash
# вес: 110
# svob_v_prilozhenii (test_svob_v_prilozhenii): каждый файл, который игра просит при запуске, в бою, на паузе, на итоге и в других играх, лежит в сборке приложения.
# Собираем app/sobrat.sh во временную папку и играем в неё саму: чего нет, то 404 и красное. Самопроверка внутри теста: два нарочно убранных файла.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — сборку приложения проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — сборку приложения проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
WWW=$T/www bash app/sobrat.sh >"$T/log" 2>&1 || { cat "$T/log"; echo "ПРОВАЛ: sobrat.sh упал"; exit 1; }
PW=$PW CHROME=${CHROME:-} timeout 420 node proby/neon/svobodno/test_svob_v_prilozhenii.mjs "$T/www"
