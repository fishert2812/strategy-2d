#!/usr/bin/env bash
# вес: 187
# svob_zov_zhdet (test_svob_zov_zhdet): «Решающая зовёт», шаг 2 — зов друга ждёт итога одиночного боя (АРИЗ design/neon_svobodno/reshayushchaya_2212/ariz_reshayushchaya_2212.md).
# Две вкладки: друг идёт свой бой, хозяин зовёт с экрана «Вдвоём» — плашки зова нет, бой идёт; бой кончился — плашка на итоге, «Играть» ведёт в дуэль.
# То же, когда друг играет «Гроздь» из «Других игр»: зов ждёт итога, плашка видна поверх, «Играть» закрывает игру.
# Паспорт одной строкой; самопроверка внутри теста: dvoih.js без ожидания зова обязан дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — зов в бою в двух вкладках проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — зов в бою в двух вкладках проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 400 node proby/neon/svobodno/test_svob_zov_zhdet.mjs "http://127.0.0.1:$port/neon/svobodno/"
