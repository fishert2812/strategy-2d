#!/usr/bin/env bash
# вес: 3
# svob_sochno (test_svob_sochno): «Сочный залп» — ответ планеты говорит правду: искра в кадре отпускания, сила залпа, место удара, взятие, вошедший остаток (sochno.js).
# Самопроверка внутри: шесть испорченных чисел обязаны дать красное. АРИЗ: design/neon_svobodno/sochno_2312/ariz_sochno.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — «Сочный залп» проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_sochno.mjs
