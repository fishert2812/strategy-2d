#!/usr/bin/env bash
# вес: 45
# svob_palec (test_svob_palec): палец ведёт карту — игра перерисовывает её не меньше чем в 0,8 кадров, которые даёт браузер (Роман 23.12 14:25: «нейросеть издалека лагает»).
# Экраны: карта-галактика (дом → «вся сеть») и сеть издали (?set=1); пока файла dom_karta.js нет, второй печатает «нет сети издали, пропуск».
# Счёт — обёртки над вызовами рисования WebGL и 2D, коду игры не верит. Закраска заглушена: шаг мерит ритм, заданный кодом, а не плавность на iPhone.
# Паспорт: кадры браузера и карты в секунду в покое и под пальцем. Самопроверка: палец снова не считается движением (подмена файла) — обязано быть красное на каждом экране.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — ритм карты под пальцем проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — ритм карты под пальцем проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 150 node proby/neon/svobodno/test_svob_palec.mjs "http://127.0.0.1:$port/neon/svobodno/"
