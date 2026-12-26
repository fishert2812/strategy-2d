#!/usr/bin/env bash
# вес: 290
# svob_stojkost_dodelki (тот же test_svob_stojkost, проверки n1–n4): огрехи, которые приёмка 26.12 нашла в починках раздела А, не возвращаются —
# Н1 язык и победы вкладки при полной и запрещённой памяти, Н2 страница ошибки сервера вместо neon.json — это связь, Н3 брошенный урок и упавшая вкладка,
# Н4 финал заполняет экран при малой смене высоты. Отдельный шаг, чтобы оба шли короче шести минут.
# Самопроверка внутри теста: каждая проверка идёт ещё раз с прежней строкой на месте починки и обязана покраснеть.
# АРИЗ: design/vypusk_2612/ariz_stojkost.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
TOLKO=n1,n2,n3,n4 PW=$PW CHROME=${CHROME:-} timeout 600 node proby/neon/svobodno/test_svob_stojkost.mjs "http://127.0.0.1:$port/neon/svobodno/"
