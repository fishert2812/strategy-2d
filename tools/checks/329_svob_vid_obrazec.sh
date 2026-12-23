#!/usr/bin/env bash
# svob_vid_obrazec (урок L168, test_L168): дом или карта заметно изменились — нужен паспорт вида: кадр этого экрана, эскиз, картинка Романа
# и два чужих вердикта «не хуже». Повод: меню 3.0 вышло хуже эскиза (Роман 23.12 12:25). Устройство и порядок: tools/vid/README.md
# вес: 45
# Самопроверка идёт каждый раз: само забракованное меню 3.0 обязано дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — вид сверить нечем"; exit 1; }
PW=${PW:-}
g=$(npm root -g 2>/dev/null)/playwright/index.mjs; [ -z "$PW" ] && [ -f "$g" ] && PW=$g
if [ -z "$PW" ]; then
  W=~/.webcheck; mkdir -p "$W"
  [ -d "$W/node_modules/playwright" ] || (cd "$W" && timeout 300 npm i --no-audit --no-fund playwright@1.56.1 >/dev/null 2>&1)
  PW=$W/node_modules/playwright/index.mjs
fi
[ -f "$PW" ] || { echo "  нет playwright — вид сверить нечем"; exit 1; }
if [ -z "${CHROME:-}" ] && ! ls -d /opt/pw-browsers/chromium* ~/.cache/ms-playwright/chromium* >/dev/null 2>&1; then
  for c in /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser; do [ -x "$c" ] && CHROME=$c && break; done
fi
export PW CHROME=${CHROME:-}
timeout 60 node tools/vid/vid.mjs samoproverka design/storozh_pravil/vid || exit 1
# Коммит в main уже прошёл сторожа в своём PR.
if [ "${CI:-}" = true ] && [ -z "${GITHUB_BASE_REF:-}" ] && [ -z "${BASE_REF:-}" ]; then echo "  ок test_L168: коммит в main, сторож отработал в PR"; exit 0; fi
base=origin/${BASE_REF:-${GITHUB_BASE_REF:-main}}
tochka=$(git merge-base "$base" HEAD) || { echo "  ПРОВАЛ test_L168: нет базы $base — сравнить не с чем"; exit 1; }
git diff --name-only "$tochka" HEAD -- proby/neon/svobodno | grep -v '/test_' | grep -q . || { echo "  ок test_L168: игру PR не меняет"; exit 0; }
T=$(mktemp -d); srv=
trap '[ -n "$srv" ] && kill $srv 2>/dev/null; rm -rf "$T"' EXIT
git archive "$tochka" proby/neon/svobodno proby/zaplyv/three.module.min.js | tar x -C "$T" && mv "$T/proby" "$T/bylo" && ln -s "$PWD/proby" "$T/stalo"
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$T" >/dev/null 2>&1 & srv=$!
for _ in $(seq 50); do curl -s -o /dev/null "http://127.0.0.1:$port/bylo/neon/svobodno/" && break; sleep 0.1; done
timeout 180 node tools/vid/vid.mjs storozh "http://127.0.0.1:$port/bylo/neon/svobodno/" "http://127.0.0.1:$port/stalo/neon/svobodno/" design out/vid
