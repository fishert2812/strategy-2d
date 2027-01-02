#!/usr/bin/env bash
# вес: 75
# svob_pole_kartinka (test_svob_pole_kartinka): картинка поля до боя вдвоём показывает то же, что встанет в бою (проверка всей игры 02.01.2027:
# «выбрал поле с планетами, получил поле с двумя зеркалами»). Три поля из запаса — с камнями, зеркалами, порталами; по два окна; вещи картинки сличены с полем боя у обоих.
# Самопроверка внутри теста: картинка без камней — красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — картинку поля проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — картинку поля проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
PW=$PW CHROME=${CHROME:-} timeout 400 node proby/neon/svobodno/test_svob_pole_kartinka.mjs
