#!/usr/bin/env bash
# svob_povedenie (test_svob_povedenie): после поражений подряд соперник ходит реже и целит хуже, после побед чаще; рост и запас всегда прежние
# (АРИЗ design/neon_svobodno/ariz_povedenie_2412.md). Без браузера. Самопроверка внутри: нулевые ручки обязаны дать красное.
# вес: 5
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — поведение соперника проверить нечем"; exit 1; }
timeout 90 node proby/neon/svobodno/test_svob_povedenie.mjs
