#!/usr/bin/env bash
# вес: 5
# svob_rezhimy_tkan (test_svob_rezhimy_tkan): фон «Заговора», «Грозди», «Броска» и «Сверхновой» из картины сети — у каждой своё место, под боем темно.
# АРИЗ design/rezhimy_2212/ariz_rezhimy_tkan_2312.md. Без браузера, самопроверка внутри теста.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — фон игр проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_rezhimy_tkan.mjs
