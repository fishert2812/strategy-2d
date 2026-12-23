#!/usr/bin/env bash
# svob_yasno (test_svob_yasno): «Ясный вид» не меняет бой — партии с галочкой и без неё совпадают число в число
# (АРИЗ design/neon_svobodno/ariz_yasno_2312.md). Без браузера. Самопроверка внутри: подменённый рост планет обязан разойтись.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — ясный вид проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_yasno.mjs
