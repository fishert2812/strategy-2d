#!/usr/bin/env bash
# вес: 155
# svob_ssylki_set: ссылки другу и требования Apple в «Свободном выстреле» (proby/neon/svobodno/ — эту игру собирает приложение; доска, строка 23;
# АРИЗ design/obertka/ariz_ssylki_set.md). test_svob_ssylki_set:
# 1) без браузера: ssylki.js → osnova — в приложении (window.Capacitor или адрес не http) основа ссылки из neon.json → ssylki.veb, в браузере и на пробе /pr/N/
#    адрес страницы; ссылка «Побей моё время» несёт число имени; храповик: location.origin в копии живёт только в ssylki.js и sw.js;
# 2) в браузере с поддельным Capacitor и подменой neon.json: ссылки «Позвать», «Добавить друга», «Побей моё время» начинаются с адреса из данных;
#    чужой текст из ссылки ?pobej= в приложении на экран не выходит; «Вдвоём» без сети — плашка «Нет связи»; строка «Настройки рекламы» (Google UMP)
#    есть только в приложении и только с памятью sv_neon_rekl_nastr, касание открывает окно Google, отказ — плашка.
# Самопроверки внутри теста: старая osnova, osnova «всегда сайт», исходник с location.origin, чужой текст, плашка с сетью, строка в браузере — красное.
# Кадры: out/svob_net_svyazi.png, out/svob_rekl_nastr.png (402×874, ×2).
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — ссылки проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — экран проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
mkdir -p out
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/svobodno/test_svob_ssylki_set.mjs "http://127.0.0.1:$port/neon/svobodno/"
