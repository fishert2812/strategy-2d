#!/usr/bin/env bash
# вес: 100
# svob_chas_progress (test_svob_chas_progress): часовой круг 26.12, прогресс и готовность к показу «Свободного выстрела» (proby/neon/svobodno).
# Часы назад не стирают «Вернуть прогресс»; возврат сводит прежние звёзды с новыми; другая вкладка сдвинула поход — кнопка зовёт в новый бой,
# бой с прежнего места не поднимается; служебные ключи адреса на сайте убраны, на стенде и в пробе PR целы, каждый ключ кода есть в списке;
# плашка обновления под пальцем; авторы значков в настройках. Самопроверка внутри теста: прежние строки — красное.
# АРИЗ: design/vypusk_2612/ariz_chasovoj_krug.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — прогресс и ключи адреса проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — прогресс и ключи адреса проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 240 node proby/neon/svobodno/test_svob_chas_progress.mjs "http://127.0.0.1:$port/neon/svobodno/"
