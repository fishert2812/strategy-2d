#!/usr/bin/env bash
# вес: 40
# svob_obmen_viden (test_svob_obmen_viden): отсчёт «Великого обмена» в «Свободном выстреле» показывают сами планеты.
# Проверяющий 22.12 поставил понятности 4 из 10: «Обмен не читается… Когда он будет и кто с кем поменяется, не видно»; Ядра в виде не участвовали.
# На живой странице (страж 3, оба поля, и бой 8.2): до отсчёта листов вида нет; в отсчёт свет богатого Ядра уходит, тем же цветом прибывает
# в бедное, прочие пары повторяют слабее; к нулю вид полный и на пустеющее Ядро соперника ложится кольцо цели; число на планете до обмена
# прежнее; после обмена, при обрыве отсчёта и в новой партии следов нет; подпись мига не закрывает чисел. Паспорт «заказано — вышло».
# Самопроверки внутри теста: снимок посреди отсчёта, вид без Ядер, вид без пар, изменённое число и подпись поверх числа обязаны дать красное.
# АРИЗ: design/neon_svobodno/ariz_obmen_viden_2212.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — вид обмена проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — вид обмена проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/svobodno/test_svob_obmen_viden.mjs "http://127.0.0.1:$port/neon/svobodno/"
