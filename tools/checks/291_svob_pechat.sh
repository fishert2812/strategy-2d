#!/usr/bin/env bash
# svob_pechat (test_svob_pechat): «Решающая зовёт», шаг 3 — печать первого залпа (АРИЗ design/neon_svobodno/reshayushchaya_2212/ariz_reshayushchaya_2212.md).
# Две вкладки: партия, оба кладут печать на поле последней партии, «Поделиться» получает «1:0. Решающая запечатана.»; новая встреча — то же поле, залпы обоих летят сами.
# «Закон вечера» в решающей: закон и карта те же, что в сохранённой партии, у обоих, второй закон не добавлен (самопроверка: хозяин тянет новую карту — красное).
# Паспорт одной строкой; самопроверка внутри теста: друг молчит про печать — залп хозяина лететь не должен, проверка «залпы обоих» красная.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — печать залпа в двух вкладках проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — печать залпа в двух вкладках проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 400 node proby/neon/svobodno/test_svob_pechat.mjs "http://127.0.0.1:$port/neon/svobodno/"
