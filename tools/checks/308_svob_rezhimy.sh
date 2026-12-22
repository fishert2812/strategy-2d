#!/usr/bin/env bash
# svob_rezhimy (test_svob_rezhimy): режимы proby/neon/svobodno/rezhimy без браузера: партии кончаются, стороны равны, волна «Заговора» считает верно.
# Самопроверка внутри теста: три сломанных правила обязаны дать красное. АРИЗ: design/rezhimy_2212/
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — режимы проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_rezhimy.mjs
