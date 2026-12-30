#!/usr/bin/env bash
# svob_perenos (test_svob_perenos): прогресс переезжает на другой телефон внутри ссылки, имён и друзей в ней нет, в сеть он не уходит, подделка не берётся.
# Самопроверка внутри теста: без сверки границ подделка обязана записаться. АРИЗ design/obertka/ariz_perenos_2312.md
# test_svob_perenos_nastr: вход из «Настроек» нового меню касанием (строка, окно, пустой и непустой телефон, плохая ссылка, полная память);
# три самопроверки с прежней строкой обязаны покраснеть. АРИЗ design/vypusk_2612/ariz_progress.md
# Приёмка 26.12 (находки 3 и 5): начатый бой и перенос (14 случаев без браузера и касанием из «Настроек»), ссылка с «%23», ссылка будущей версии,
# окно вопроса в виде экрана «Настройки»; у каждой самопроверка.
# вес: 330
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — перенос проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — перенос проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 280 node proby/neon/svobodno/test_svob_perenos.mjs "http://127.0.0.1:$port/neon/svobodno/" || exit 1
PW=$PW CHROME=${CHROME:-} timeout 500 node proby/neon/svobodno/test_svob_perenos_nastr.mjs "http://127.0.0.1:$port/neon/svobodno/"
