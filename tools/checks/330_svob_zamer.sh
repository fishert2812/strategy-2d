#!/usr/bin/env bash
# вес: 45
# svob_zamer (test_svob_zamer): игра сама считает плавность на каждом своём экране и кладёт счёт в письмо партии и в запись «выход».
# Без браузера: своя строка у каждого экрана и у входа на него, рывок 120 мс виден на своём экране, свёрнутая игра кадром не считается,
# зависание на виду — свой счёт, порция не длиннее zamer.znakov, память не растёт на миллионе кадров, разбор не считает одну порцию дважды, не теряет порцию после
# перезагрузки, делит пробы и версии, судит кадры «30 в секунду» внутри одной загрузки; исключение в замере игру не роняет; счёт перерисовок (ris) и палец на холсте; занятость потока по минутам и причина «30»;
# экран из одних зависаний, сон, битые письма. В браузере: дом, бой, рывок, сворачивание, письмо партии и «выход» с полем zamer, палец на холсте дома, перезагрузка в том же заходе. Паспорт: что заказали, что получили, цена кадра в микросекундах.
# Самопроверка внутри теста: выключенный замер (zamer.vkl = false) обязан дать красное.
# АРИЗ: design/neon_nagrev/ariz_zamer_iphone_2312.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — замер экранов проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — замер экранов проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 240 node proby/neon/svobodno/test_svob_zamer.mjs "http://127.0.0.1:$port/neon/svobodno/"
