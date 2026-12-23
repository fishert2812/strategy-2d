#!/usr/bin/env bash
# вес: 8
# svob_ishod_zalpa (test_svob_ishod_zalpa): «Бросок» и «Сверхновая» — числа под пальцем сходятся с тем, что вышло. Соседи, которые съедят искры по дороге, показаны; лишнего не обещано.
# Роман 23.12: «есть какие то скрытые правила - они не ясны вообще»
# Самопроверка внутри теста: прежний прицел (весь залп в первую планету на линии) обязан дать красное.
# АРИЗ: design/rezhimy_2212/ariz_ishod_zalpa_2312.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — прогноз проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_ishod_zalpa.mjs
