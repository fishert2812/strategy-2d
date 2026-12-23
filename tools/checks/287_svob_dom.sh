#!/usr/bin/env bash
# вес: 396 (медиана 14 зелёных прогонов GitHub 22–23.12; в check_ves.txt стояло 118)
# svob_dom: «Дом-галактика» и всё, что на нём: колода и почта (без браузера), жест от моей звезды, лаборатория, лучи дня.
# Вынесено из svob_dvoe 22.12: шаг в 438 с держал всю проверку (пачка 9 шла 14 минут, остальные 5).
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — дуэль в двух вкладках проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — дуэль в двух вкладках проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
node proby/neon/svobodno/test_svob_koloda.mjs || exit 1 # «Колода законов дуэли»: модуль без браузера, два телефона
node proby/neon/svobodno/test_svob_pochta.mjs || exit 1 # почта у моей звезды: правила писем без браузера (доска, строка 20)
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/svobodno/test_svob_dom.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # «Дом-галактика»: жест от моей звезды запускает бой и зов друга
PW=$PW CHROME=${CHROME:-} timeout 280 node proby/neon/svobodno/test_svob_nebo.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # дом «Взял — твоё»: касание до боя, победа и след поражения на доме, карта и назад, друг, кнопки, нагрев
PW=$PW CHROME=${CHROME:-} timeout 120 node proby/neon/svobodno/test_svob_ostalos.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # сколько боёв до конца похода и верный счёт финала
PW=$PW CHROME=${CHROME:-} timeout 200 node proby/neon/svobodno/test_svob_zavtra.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # «Завтрашняя звезда»: правило дня, таблица пар, двойная звезда на доме, бой, орбита
PW=$PW CHROME=${CHROME:-} timeout 200 node proby/neon/svobodno/test_svob_final.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # новый финал похода: путь разгорается в кадре, слова, бой по кнопке, показ один раз
PW=$PW CHROME=${CHROME:-} timeout 200 node proby/neon/svobodno/test_svob_lab.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # лаборатория только включившему: новый телефон без переключателя режима (доска, строка 14)
PW=$PW CHROME=${CHROME:-} timeout 200 node proby/neon/svobodno/test_svob_den.mjs "http://127.0.0.1:$port/neon/svobodno/" # лучи дня: правило суток на часах-подделке и лучи моей звезды на доме (доска, строка 22)
