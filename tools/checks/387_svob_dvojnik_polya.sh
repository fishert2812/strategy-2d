#!/usr/bin/env bash
# вес: 25
# svob_dvojnik_polya (test_svob_dvojnik_polya): кнопка «другое поле» не даёт двойника — поле с порталами и обычное поле, из которого оно сделано, не идут друг за другом.
# Без браузера: 1500 выборов подряд кодом игры. Самопроверка внутри: без строк двойника повторы обязаны быть.
# АРИЗ: design/pochinki_2612/ariz_dvojnik_polya.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — выбор полей проверить нечем"; exit 1; }
timeout 90 node proby/neon/svobodno/test_svob_dvojnik_polya.mjs
