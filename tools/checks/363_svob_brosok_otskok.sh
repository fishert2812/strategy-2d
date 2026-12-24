#!/usr/bin/env bash
# svob_brosok_otskok (test_svob_brosok_otskok): «Бросок» — от стены сильнее прямого, перелив сквозь свои планеты, поля открывают дорогу к Ядру взятой планетой. Самопроверка внутри теста. АРИЗ: design/rezhimy_2212/ariz_brosok_otskok_2412.md
# вес: 5
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — «Бросок» проверить нечем"; exit 1; }
timeout 90 node proby/neon/svobodno/test_svob_brosok_otskok.mjs
