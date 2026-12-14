#!/usr/bin/env bash
# areny (test_areny): арены игры вдвоём в «Неоне» (areny.js, neon.json → areny, правило «Нить» в sim.js; design/neon_vdvoem/areny_po_ariz.md).
# Без экрана: поля честные и не тесные, серия без повторов, «Нить» не течёт в обычную игру, партия арены переживает откат, замер роботами держит пороги.
# В двух окнах: хозяин с ?areny=1 зовёт друга — у обоих одна арена, нить и ветер у друга повёрнуты, поле совпадает такт в такт, реванш на другой арене,
# обычный «Вдвоём» прежний. Самопроверки внутри теста: кривое поле, щит без правила, обычный «Вдвоём» против порога руки.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — арены проверить нечем"; exit 1; }
timeout 120 node proby/neon/test_areny.mjs || exit 1
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — арены в двух окнах проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
mkdir -p out
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 420 node proby/neon/test_areny.mjs "http://127.0.0.1:$port/neon/"
