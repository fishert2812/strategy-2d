#!/usr/bin/env bash
# вес: 120
# svob_otkat (test_svob_otkat): игра вдвоём при опоздании сети (Роман 18.12: «некоторые выстрелы не регистрируются»).
# Две вкладки, письма с опозданием 700 мс, руки-роботы с подмогой: исходы, которые изменил ход друга, видны (строки «пересчёт» в чёрном ящике).
# Самопроверка внутри теста: onlajn.js без сверки пересчёта обязан дать 0 строк — красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — игру вдвоём с опозданием проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — игру вдвоём с опозданием проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
node proby/neon/svobodno/test_svob_sverka.mjs || exit 1
# test_L178: поздний захват построен нарочно (письма хозяина стоят, пока он берёт планету), сверка обязана показать его другу; самопроверка — без сверки красное.
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/svobodno/test_L178.mjs || exit 1
PW=$PW CHROME=${CHROME:-} timeout 480 node proby/neon/svobodno/test_svob_otkat.mjs
