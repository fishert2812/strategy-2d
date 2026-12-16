#!/usr/bin/env bash
# set_reklama: строка «Настройки рекламы» для Европы (Google UMP; dengi.js → nastrZapomnit, nuzhnyNastrReklamy, nastrReklamy; main.js → строка rekl_nastr)
# и «Вдвоём» без сети (main.js → k === 'drug': плашка «Нет связи. Проверь интернет»). Поддельный window.Capacitor с AdMob: в браузере строки нет никогда;
# в приложении строка есть только с памятью neon_rekl_nastr (её пишет ответ Google REQUIRED перед рекламой за награду), касание открывает окно Google;
# окно падает или Google молчит — плашка, кнопка снова живая. Без сети «Вдвоём» говорит почему, окно открыто, одиночная партия идёт.
# Самопроверка: судья бракует строку в браузере и отсутствие плашки без сети. Кадр out/vdvoem_bez_seti.png.
# Тест — proby/neon/test_set_reklama.mjs.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — настройки рекламы проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — настройки рекламы проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
mkdir -p out
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/test_set_reklama.mjs "http://127.0.0.1:$port/neon/"
