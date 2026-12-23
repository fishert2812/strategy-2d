#!/usr/bin/env bash
# arhiv_bez_seti (test_arhiv_bez_seti): старые копии игры на сайте открываются и играют, но в сеть не ходят и приглашений из адреса не берут; живая игра не тронута.
# Как это сделано: tools/web/arhiv_bez_seti.sh. Самопроверка внутри теста: копии без обработки обязаны дать красное.
# вес: 60
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — архив проверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — архив проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
grep -q 'arhiv_bez_seti.sh out/site/neon' .github/workflows/web.yml || { echo "  ПРОВАЛ: сборка сайта не зовёт arhiv_bez_seti.sh"; exit 1; }
S=$(mktemp -d); mkdir "$S/bylo" "$S/stalo"; for d in bylo stalo; do cp -r proby/neon "$S/$d/neon"; cp -r proby/zaplyv "$S/$d/zaplyv"; done
bash tools/web/arhiv_bez_seti.sh "$S/stalo/neon" || exit 1
diff -rq "$S/bylo/neon/svobodno" "$S/stalo/neon/svobodno" || { echo "  ПРОВАЛ: тронута живая игра"; exit 1; }
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$S" >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null; rm -rf "$S"' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/stalo/neon/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 400 node tools/web/test_arhiv_bez_seti.mjs "http://127.0.0.1:$port/"
