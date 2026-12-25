#!/usr/bin/env bash
# вес: 177
# svob_imena_tablica: требования Apple в «Свободном выстреле» (proby/neon/svobodno/ — эту игру собирает приложение; доска, строка 23;
# АРИЗ design/obertka/ariz_imena_tablica.md). Перенос сторожей старой игры 277_imena и 280_gamecenter на копию.
# 1) test_svob_imena (без браузера): в приложении (window.Capacitor или ?imena=nabor) имя игрока из набора слов, ввода нет; списки слов
#    равны спискам старой игры в том же порядке; чужой текст из сети (зов, доска) и из памяти (звезда друга на доме) на экран не выходит;
#    в браузере имена прежние.
# 2) test_svob_gamecenter (поддельный плагин GameCenter): тихий вход, в таблицу идёт число «★ N» один раз и снова только при росте,
#    память под ключом sv_neon_gc_zvezdy; отказы плагина игру не ломают; gamecenter.vkl: false — плагин не зван; кнопка имени в окне «Вдвоём».
# Самопроверки внутри тестов: сломанные списки, druzya.js и dom.js без ветки приложения, двойная отправка, строка без входа — красное.
# Кадры: out/svob_imena_druzya.png, out/svob_gamecenter_nastr.png (402×874, ×2).
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — имена и таблицу проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_imena.mjs || exit 1
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — таблицу проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
mkdir -p out
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/svobodno/test_svob_gamecenter.mjs "http://127.0.0.1:$port/neon/svobodno/"
