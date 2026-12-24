#!/usr/bin/env bash
# вес: 67
# svob_sila_pere (test_svob_sila_pere): сила соперника в партии вне похода — переигровка звезды и ссылка «Побей моё время»
# (Роман 22.12: «побеждаю компьютер легко я !»; АРИЗ design/neon_svobodno/ariz_sila_pereigrovki_2212.md).
# Живая страница: в партии по ссылке и в переигровке есть «Мерка» с трудностью именно этого поля, «Дирижёр» и «Зеркало»;
# мера похода, точность «Зеркала» и место в походе после них прежние; новый телефон ведёт меру гостя; партия похода считает силу по прежней формуле; урок как был.
# Паспорт «заказано — вышло» у каждой проверки; самопроверки внутри теста: main.js с прежним условием «!tren» и main.js, где партия по ссылке пишет меру похода, обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — силу партии вне похода проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — силу партии вне похода проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 300 node proby/neon/svobodno/test_svob_sila_pere.mjs "http://127.0.0.1:$port/neon/svobodno/"
