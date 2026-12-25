#!/usr/bin/env bash
# Общая часть шагов 330_svob_slozhnost_* (урок L172): правка, которая заметно меняет трудность боёв «Свободного выстрела», красная,
# пока в коммите нет строки «Сложность: 1.5 легче — почему». Меряет design/neon_svobodno/robot_igrok_2312/storozh.mjs.
# bash tools/slozhnost.sh <novichki|roman|strazhi|samoproverka>. Правка не трогает бой — шаг проходит сразу.
set -u
R=design/neon_svobodno/robot_igrok_2312
command -v node >/dev/null || { echo "  нет node — сложность мерить нечем"; exit 1; }
# Коммит в main уже прошёл сторожа в своём PR: сравнивать не с чем.
if [ "${CI:-}" = true ] && [ -z "${GITHUB_BASE_REF:-}" ] && [ -z "${BASE_REF:-}" ]; then [ "$1" = nuzhen ] && exit 1; echo "  ок test_L172: коммит в main, сторож отработал в PR"; exit 0; fi
base=origin/${BASE_REF:-${GITHUB_BASE_REF:-main}}
tochka=$(git merge-base "$base" HEAD) || { echo "  ПРОВАЛ test_L172: нет базы $base — сравнить не с чем"; exit 1; }
boj=$(git diff --name-only "$tochka" | grep -E "^proby/neon/svobodno/[^/]+\.(js|json)$|^$R/(storozh|seriya|igra|robot)\.mjs$|^$R/ruki\.json$|^tools/slozhnost\.sh$" | grep -v '/test_')
[ "$1" = nuzhen ] && { [ -n "$boj" ]; exit; } # спрашивает tools/check_shard.sh: 0 — шаги будут мерить, 1 — пройдут сразу и ничего не весят
[ -n "$boj" ] || { echo "  ок test_L172: правка не трогает бой"; exit 0; }
[ "$1" = samoproverka ] && { timeout 900 node $R/storozh.mjs --samoproverka; exit $?; }
slova=$(mktemp); trap 'rm -f "$slova"' EXIT
git log --format=%B "$tochka"..HEAD > "$slova"
timeout 1200 node $R/storozh.mjs "$tochka" "$1" "$slova"
