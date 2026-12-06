#!/usr/bin/env bash
# zvezdy: карта из звёзд «Неона» (proby/neon/zvezdy.js, галочка sozv) через node: 75 звёзд в 15 созвездиях и 5 стражей,
# звёзды не налезают (с самопроверкой), горит пройденное, победа рождает ту звезду, которую выиграли, вспышек столько, сколько звёзд.
# Замысел — design/neon_plan_fable/obertka.md.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить карту из звёзд нечем"; exit 1; }
timeout 60 node proby/neon/test_zvezdy.mjs
