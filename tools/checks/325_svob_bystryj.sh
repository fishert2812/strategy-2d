#!/usr/bin/env bash
# вес: 400
# svob_bystryj (test_svob_bystryj): быстрый канал прямой связи игры вдвоём (Роман 23.12: «минимизировать задержки»).
# Два окна, настоящая прямая связь через посредника с потерей 5 % писем: ходы доходят одним быстрым каналом, поле у двоих одно; без него игра идёт надёжным.
# Затор прямого канала: письмо запасной дорогой не подтверждает такт раньше его хода (01.01). Красное само печатает разошедшиеся такты и строки «РАСХОЖДЕНИЕ».
# Самопроверки внутри теста: ходы вынуты из обоих каналов — красное; игра до починки затора — красное.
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
PW=$PW CHROME=${CHROME:-} timeout 720 node proby/neon/svobodno/test_svob_bystryj.mjs
