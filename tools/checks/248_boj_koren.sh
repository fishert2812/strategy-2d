#!/usr/bin/env bash
# boj_koren (test_boj_koren): режим боя «Дальний корень» «Неона» (галочка koren, design/neon_rezhimy/rezhimy.md А3.4) — без галочки
# 50 партий «Попкорна» совпадают с эталоном до режима; вес корня, оторванная планета, рост Ядра, пауза планировщика; в походе режима нет.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить «Дальний корень» нечем"; exit 1; }
timeout 120 node proby/neon/test_boj_koren.mjs
