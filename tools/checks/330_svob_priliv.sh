#!/usr/bin/env bash
# svob_priliv (test_svob_priliv): «Прилив» — сердцевина цвета нападающего горит ровно у планет, которые сменят хозяина
# (АРИЗ design/neon_svobodno/ariz_priliv_2312.md; proby/neon/svobodno/priliv.js). Без браузера, прогноз против доигранной партии.
# Самопроверка внутри теста: прогноз, который не видит подмоги, обязан разойтись с игрой.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — прилив проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_priliv.mjs
