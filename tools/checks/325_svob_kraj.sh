#!/usr/bin/env bash
# вес: 1
# svob_kraj (test_svob_kraj): край чужой планеты лучами — только у чужой, лучи неровные, заметные и не срезаны листом.
# АРИЗ design/neon_svobodno/ariz_kraj_chuzhogo_2312.md. Без браузера, самопроверка внутри теста.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — край планеты проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_kraj.mjs
