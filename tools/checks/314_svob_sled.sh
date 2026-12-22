#!/usr/bin/env bash
# Шаг 314: своя оценка, ступень 3, шаг 0 — данные для одной звезды с короной «след боя» (вида ещё нет).
# Без браузера (test_svob_sled): ход боя пишется раз в shag_s и сжимается до 12 частей; след не зависит от частоты кадров и длины боя;
# звезда помнит победу с самым глубоким затмением, иначе ту, где игрок вёл дольше; счёт взятых боёв не зависит от ★. Самопроверка на сломанном правиле.
# Браузер (test_svob_igry_klyuch): кнопку «Игры» открывает число из записи телефона, а не надпись «★ N» на экране.
# Самопроверка: vhod.js с чтением числа с экрана обязан открыть кнопку от надписи. Паспорт одной строкой.
# АРИЗ: design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md
# вес: 20
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast svob || exit 0
command -v node >/dev/null || { echo "  нет node — след боя проверить нечем"; exit 1; }
timeout 30 node proby/neon/svobodno/test_svob_sled.mjs || exit 1
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — ключ «Игр» проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 90 node proby/neon/svobodno/test_svob_igry_klyuch.mjs "http://127.0.0.1:$port/neon/svobodno/"
