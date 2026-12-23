#!/usr/bin/env bash
# svob_ponyatno (урок L170, test_L170): новое правило, режим или финал выходит только с паспортом: лента трёх кадров горячей секунды
# и двое чужих без подсказки сказали, что происходит и что делать. Повод: Роман 22–23.12 «не понял я», «Не понятно как стратегия - работает».
# вес: 2
# Самопроверка идёт каждый раз: настоящий «Заговор» до огня хода обязан дать красное, обычный бой — зелёное. Порядок: tools/ponyatno/README.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
python3 tools/ponyatno/ponyatno.py samoproverka design/storozh_pravil/ponyatno || exit 1
# Коммит в main уже прошёл сторожа в своём PR.
if [ "${CI:-}" = true ] && [ -z "${GITHUB_BASE_REF:-}" ] && [ -z "${BASE_REF:-}" ]; then echo "  ок test_L170: коммит в main, сторож отработал в PR"; exit 0; fi
base=origin/${BASE_REF:-${GITHUB_BASE_REF:-main}}
tochka=$(git merge-base "$base" HEAD) || { echo "  ПРОВАЛ test_L170: нет базы $base — сравнить не с чем"; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
S=proby/neon/svobodno
for v in "$tochka" HEAD; do # берём закоммиченное, а не рабочую папку: то же увидит CI
  mkdir "$T/$v"; git archive "$v" $S/neon.json $S/final_pohoda.js $S/rezhimy design | tar x -C "$T/$v" || { echo "  ПРОВАЛ test_L170: не достать $v"; exit 1; }
done
python3 tools/ponyatno/ponyatno.py storozh "$T/$tochka/$S" "$T/HEAD/$S" "$T/HEAD/design"
