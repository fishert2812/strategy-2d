#!/usr/bin/env bash
# svob_dvoe (test_svob_dvoe): дуэль в двух вкладках пробы «Свободный выстрел» (/neon/svobodno/, связь вкладочная) — доска, строка 6.
# Хозяин зовёт, друг входит по коду; партия до итога у обоих; оба жмут «Реванш» — у обоих новая партия с начала, поля совпадают такт в такт.
# Паспорт одной строкой; самопроверка внутри теста: onlajn.js с нарочно сломанным реваншем обязан дать красное.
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
PW=$PW CHROME=${CHROME:-} timeout 200 node proby/neon/svobodno/test_svob_lab.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # лаборатория только включившему: новый телефон без переключателя режима (доска, строка 14)
PW=$PW CHROME=${CHROME:-} timeout 200 node proby/neon/svobodno/test_svob_den.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # лучи дня: правило суток на часах-подделке и лучи моей звезды на доме (доска, строка 22)
PW=$PW CHROME=${CHROME:-} timeout 330 node proby/neon/svobodno/test_svob_zov.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1 # звезда друга на доме: счёт за всё время, зов жестом ведёт в дуэль
PW=$PW CHROME=${CHROME:-} timeout 400 node proby/neon/svobodno/test_svob_dvoe.mjs "http://127.0.0.1:$port/neon/svobodno/"
