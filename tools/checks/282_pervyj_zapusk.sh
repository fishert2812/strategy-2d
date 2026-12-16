#!/usr/bin/env bash
# pervyj_zapusk: первый запуск приложения (план обёртки, п. 10): первый ход ≤ 20 с от начала загрузки, без входа и вопросов; согласие и оценка — не в первую минуту.
# Поддельный window.Capacitor (AdMob, NativePurchases, GameCenter, Haptics) пишет каждый вызов со временем. Чистый телефон 390×844 и 375×667, ru и en:
# время до первого экрана и от него до поля, касания до поля, первый жест даёт искры; первая минута (партия → победа → вторая партия) без consent, ATT,
# рекламы, покупки и таблицы; на первом экране и поле нет ввода, окна входа, окна покупки, плашки обновления; плагины молчат — поле и ход в тот же срок.
# Самопроверка: судья бракует consent на 5-й секунде, ход на 25-й секунде, input на экране. Кадр out/pervyj_zapusk.png.
# Тест — proby/neon/test_pervyj_zapusk.mjs.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — первый запуск проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — первый запуск проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
mkdir -p out
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/test_pervyj_zapusk.mjs "http://127.0.0.1:$port/neon/"
