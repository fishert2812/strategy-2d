#!/usr/bin/env bash
# вес: 370
# svob_stojkost (test_svob_stojkost): поломки раздела А проверки 25.12 не возвращаются — память сайта полна и запрещена, размер окна на итоге,
# прерванный финал, шестерёнка без сети, телефон без WebGL, вид меню не пришёл, метки ссылки, поворот в финале, итог на боку, брошенный урок, ноты меню.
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
KROME=n1,n2,n3,n4 PW=$PW CHROME=${CHROME:-} timeout 900 node proby/neon/svobodno/test_svob_stojkost.mjs "http://127.0.0.1:$port/neon/svobodno/"  # n1–n4 идут шагом 383_svob_stojkost_dodelki
