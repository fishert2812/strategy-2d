#!/usr/bin/env bash
# svob_zagovor_svod (test_svob_zagovor_svod): правила «Заговора» — взятая планета не пустеет, захват нужен, Ядро платит жизнью, стороны равны, тупиков нет. Без браузера, самопроверка внутри теста. АРИЗ: design/rezhimy_2212/ariz_zagovor_pravila_2312.md
# вес: 20
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — свод «Заговора» проверить нечем"; exit 1; }
timeout 90 node proby/neon/svobodno/test_svob_zagovor_svod.mjs
