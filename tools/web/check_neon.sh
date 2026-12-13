#!/usr/bin/env bash
# Карта «Неона» в движке Safari: bash tools/web/check_neon.sh <папка сайта> [webkit|chromium].
# Раздаёт собранный сайт и запускает proby/neon/safari_karta.mjs: главный экран в окне iPhone 13, три глубины карты
# касаниями, мерка картины, знак «ты здесь», начало партии. Кадры кладёт в out/neon_safari (workflow web отдаёт их файлом).
# Провал прогона, не дошедшего до игры, — провал проверки (урок L002).
set -eu
SITE=$(cd "$1" && pwd); B=${2:-webkit}; ROOT=$(pwd)
test -f "$SITE/neon/index.html" || { echo "ПАСПОРТ: в сборке нет neon/index.html"; exit 1; }
python3 -m http.server 8767 --directory "$SITE" >/dev/null 2>&1 & srv=$!
trap 'kill $srv' EXIT
W=~/.webcheck; mkdir -p "$W"
[ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1) || true
PW=${PW:-$W/node_modules/playwright/index.mjs}
[ -f "$PW" ] || { echo "ПАСПОРТ: нет playwright, до игры не дошёл"; exit 1; }
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:8767/neon/" && break; sleep 0.1; done
rc=0
PW=$PW timeout -k 10 240 node "$ROOT/proby/neon/safari_karta.mjs" "http://127.0.0.1:8767/neon/" "$B" "$ROOT/out/neon_safari" || rc=$?
[ $rc -ge 124 ] && echo "ПАСПОРТ: движок $B завис, до конца не дошёл"
exit $rc
