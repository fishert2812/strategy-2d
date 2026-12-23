#!/usr/bin/env bash
# вес: 1
# svob_dom_otklik (test_svob_dom_otklik): отдача жеста на доме идёт от протяжки, успевает до нырка и сама затихает (dom_otklik.js).
# Самопроверка внутри: девять испорченных чисел обязаны дать красное. АРИЗ: design/neon_dom/ariz_otklik_zhesta_2312.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — отдачу жеста проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_dom_otklik.mjs
