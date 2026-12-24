#!/usr/bin/env bash
# svob_oboznacheniya (test_svob_oboznacheniya): у каждой планеты и предмета поля свой неподвижный знак, на число не заходит
# (АРИЗ design/neon_svobodno/ariz_oboznacheniya_2312.md). Без браузера. Самопроверка внутри: опущенный знак обязан залезть на число.
# вес: 1
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — обозначения проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_oboznacheniya.mjs
