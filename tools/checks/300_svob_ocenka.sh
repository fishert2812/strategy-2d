#!/usr/bin/env bash
# svob_ocenka (test_svob_ocenka, test_svob_venec): своя оценка партии — проба «Свободный выстрел» (ocenka.js, neon.json → svob.ocenka).
# Роман 21.12: «разбор как ставится рейтинг… чтобы было понятно - точно логично - и предсказуемо… эти 3 звезды уже всех заебали нужно что то свое крутое».
# Ступень 1 «Качание», без браузера: 4 партии Романа 21.12 из журналов дают записанный итог (7.2 и 7.5 — строка «Отыгрался», 7.3 — нет, 4.2 — уголь 42);
# яма без своего гребня не считается (игрок, который стоит на настоящей партии sim.js, строки не получает); один ход сил на шести
# частотах кадров даёт один итог; крючки main.js. Самопроверка: шесть чисел ломаются по одному, каждое обязано дать красное.
# Ступень 2 «Затмение», браузер 390×844: звезду уровня, взятую победой из ямы, на карте закрывает тёмный диск; три фазы (частное, глубокое, полное)
# различимы по точкам холста; диск тёмный и на итоге партии; яма ниже порога и выключенная галочка затмения не дают (самопроверки). Паспорт одной строкой.
# АРИЗ: design/neon_svobodno/ocenka_2112/ariz_kachanie.md, ariz_venec.md
# вес: 100
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast svob || exit 0
command -v node >/dev/null || { echo "  нет node — оценку партии проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_ocenka.mjs || exit 1
timeout 60 node proby/neon/svobodno/test_svob_tochka_zhurnal.mjs || exit 1 # точка пальца в журнале партии
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — затмение на карте проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 170 node proby/neon/svobodno/test_svob_venec.mjs "http://127.0.0.1:$port/neon/svobodno/"
