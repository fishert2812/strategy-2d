#!/usr/bin/env bash
# svob_strazhi (test_svob_strazhi): стражи «Свободного выстрела» — своё правило у каждого, первая смерть Ядра — взрыв, вторая — победа
# (АРИЗ design/neon_svobodno/ariz_strazhi_2212.md). Без браузера. Самопроверка внутри: без ключа strazh первая смерть кончает бой.
# вес: 5
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — стражей проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_strazhi.mjs
