#!/usr/bin/env bash
# вес: 47 (медиана 14 зелёных прогонов GitHub 22–23.12; в check_ves.txt стояло пусто, то есть 20)
# svob_vecher (test_svob_vecher): «Закон вечера» пробы «Свободный выстрел» — доска, строка 11; АРИЗ design/neon_svobodno/ariz_vecher_1812.md.
# Модуль vecher.js без браузера (5 боёв один закон, смена проигравшим, карта дуэли у друга) и бой с компьютером в браузере:
# знак закона (в миг срабатывания загорелся на своём месте), имя на итоге, «Сменить закон»;
# уровень со своим законом, узел-урок и продолженная партия — без закона вечера. Ждёт событий, не сроков. Дуэль в двух вкладках — шаг 287 (проверки vecher, vecher_smena), решающая — шаг 291.
# Самопроверка внутри теста: vecher.js со сломанной сменой обязан дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — закон вечера проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — закон вечера проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/svobodno/test_svob_vecher.mjs "http://127.0.0.1:$port/neon/svobodno/"
