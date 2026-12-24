#!/usr/bin/env bash
# svob_nagrev (test_svob_nagrev): лёгкая игра — в бою нет частых таймеров, на долгой паузе работа ноль (поле не рисуется, мигания шторки стоят), поле не больше ×2 точек, потолок кадров держит, зарево сторон считает фон (листов зарева в кадре нет, кадр как при листах), ореолы планет — круг, а не квадрат (кадр как при квадратах), мягкий свет идёт в малый слой в половину точек, прибавляет его фон (кадр как при листах, и когда игрок целится); на главном экране и итоге вечные мигания — только opacity/transform (не тень); звук спит через muz.son_s секунд тишины и просыпается на нужный звук; самопроверки: галочки zarevo_v_fone, oreol_krug и myagkij_otdelno false, тесный многоугольник, слой в 20 раз мельче, пульс 4 мс, страница без правила покоя, потолок 0, тень в мигании, son_s 0.
# test_svob_pachka: журналы партий уходят пачкой — на 6 партий робота связь открыта не больше ceil(6/pachka)+1 раз, все письма ушли, без сети лежат в запасе до следующего запуска; самопроверка: pachka 1.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — нагрев проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — нагрев проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
mkdir -p out
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 400 node proby/neon/svobodno/test_svob_nagrev.mjs "http://127.0.0.1:$port/neon/svobodno/" \
  && PW=$PW CHROME=${CHROME:-} timeout 90 node proby/neon/svobodno/test_svob_karta.mjs "http://127.0.0.1:$port/neon/svobodno/" \
  && PW=$PW CHROME=${CHROME:-} timeout 240 node proby/neon/svobodno/test_svob_pachka.mjs "http://127.0.0.1:$port/neon/svobodno/"
