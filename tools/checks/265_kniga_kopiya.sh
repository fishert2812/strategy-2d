#!/usr/bin/env bash
# kniga_kopiya: копия «Неона» для сборки по книге (proby/neon/kniga/, адрес /neon/kniga/; книга, глава 16, Г16.0).
# Всегда: пути копии, общий кэш воркера, номер версии (test_kopiya) и правила партии копии (test_neon, test_blok).
# Если PR трогает копию — быстрые браузерные тесты из kniga/testy.txt; в режиме full — все.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — копию проверить нечем"; exit 1; }
K=proby/neon/kniga; rc=0
timeout 30 node $K/test_kopiya.mjs || rc=1
timeout 120 node $K/test_neon.mjs >/dev/null || { echo "  $K/test_neon.mjs красный"; rc=1; }
timeout 60 node $K/test_blok.mjs >/dev/null || { echo "  $K/test_blok.mjs красный"; rc=1; }
rezhim=$(check_mode); base=origin/${GITHUB_BASE_REF:-main}
trogaet=0; git diff --name-only "$base"...HEAD 2>/dev/null | grep -q "^$K/" && trogaet=1
if [ "$rezhim" != full ] && [ $trogaet = 0 ]; then echo "  ПАСПОРТ kniga_kopiya: копию PR не трогает — браузерные тесты копии не заказаны"; exit $rc; fi
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — копию в браузере проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/kniga/" && break; sleep 0.1; done
zakaz=0; proshlo=0
while read -r t metka; do
  case "$t" in ''|'#'*) continue ;; esac
  [ "$rezhim" != full ] && [ "$metka" != bystro ] && continue
  zakaz=$((zakaz + 1))
  if PW=$PW CHROME=${CHROME:-} timeout 420 node "$K/$t.mjs" "http://127.0.0.1:$port/neon/kniga/" >"/tmp/kniga_$t.log" 2>&1; then proshlo=$((proshlo + 1)); else echo "  $K/$t.mjs красный:"; tail -5 "/tmp/kniga_$t.log" | sed 's/^/    /'; rc=1; fi
done < $K/testy.txt
echo "  ПАСПОРТ kniga_kopiya: режим $rezhim, браузерных тестов копии заказано $zakaz, прошло $proshlo"
[ $zakaz -gt 0 ] || { echo "  в testy.txt нет ни одного теста для этого режима"; rc=1; }
exit $rc
