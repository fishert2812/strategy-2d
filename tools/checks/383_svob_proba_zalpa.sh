#!/usr/bin/env bash
# svob_proba_zalpa (test_svob_proba_zalpa): число «N✦ из M» у чужого Ядра считает сам бой на копии поля:
# N сходится с вошедшими искрами, приговор сбывается, одна проба не дороже 8 мс (design/skrytye_pravila_2512/ariz_proba_zalpa.md). Настоящее касание.
# Самопроверка внутри теста: проба без счёта обязана дать красное. Перед ним test_svob_proba_srok: срок пробы по целям, тоже с самопроверкой.
# вес: 330
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — пробу залпа проверить нечем"; exit 1; }
node proby/neon/svobodno/test_svob_proba_srok.mjs || exit 1 # срок пробы: ни одна цель не голодает, ответ прошлого жеста забыт (заглушка боя, настоящий файл пробы)
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — пробу залпа проверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory proby >/dev/null 2>&1 & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/neon/svobodno/" && break; sleep 0.1; done
PW=$PW CHROME=${CHROME:-} timeout 700 node proby/neon/svobodno/test_svob_proba_zalpa.mjs "http://127.0.0.1:$port/neon/svobodno/"
