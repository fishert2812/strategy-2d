#!/usr/bin/env bash
# svob_osada_kolco (test_svob_osada_kolco): кольцо осады у Ядра честное — мера знака (sim.js → osadaMera) меньше 1
# тогда и только тогда, когда правило осады идёт; мера не меняет партию; правило выключено — знака нет
# (design/skrytye_pravila_2512/ariz_osada_kolco.md). Партии роботов на sim.js, без экрана.
# Самопроверка внутри теста: мера с летящими искрами обязана разойтись с правилом.
# вес: 12
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — кольцо осады проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_osada_kolco.mjs
