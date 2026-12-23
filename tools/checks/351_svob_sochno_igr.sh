#!/usr/bin/env bash
# вес: 3
# svob_sochno_igr (test_svob_sochno_igr): сочность «Грозди», «Заговора», «Броска» и «Сверхновой» говорит правду о бое и не меняет его (rezhimy/sochno_igr.js).
# Самопроверка внутри: девять испорченных чисел обязаны дать красное. АРИЗ: design/rezhimy_2212/ariz_sochnost_igr_2312.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — сочность игр проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_sochno_igr.mjs
