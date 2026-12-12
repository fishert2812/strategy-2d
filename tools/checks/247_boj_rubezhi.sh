#!/usr/bin/env bash
# boj_rubezhi (test_boj_rubezhi): режим боя «Рубежи» «Неона» (design/neon_rezhimy/rezhimy.md А3.3) — без галочки 50 партий ботов
# как до режима; с галочкой долгая сшибка, застава и компьютер со своей заставой. С самопроверками на сломанных числах.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить «Рубежи» нечем"; exit 1; }
timeout 60 node proby/neon/test_boj_rubezhi.mjs
