#!/usr/bin/env bash
# boj_cena (test_boj_cena): режим боя «Цена и Осада» «Неона» (галочка cena, neon.json → cena_osada, design/neon_rezhimy/rezhimy.md А3.1) —
# без галочки 50 партий с ботами совпадают с эталоном до режима; цена жеста 1/2/3/1, вес 0,67, броня 1,8; компьютер не замирает. С самопроверками.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить «Цену и Осаду» нечем"; exit 1; }
timeout 120 node proby/neon/test_boj_cena.mjs
