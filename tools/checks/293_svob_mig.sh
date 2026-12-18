#!/usr/bin/env bash
# svob_mig (test_svob_mig): «Миг» пробы «Свободный выстрел» — перелом у Ядра слышно и видно (mig.js, svob.mig, design/neon_svobodno/ariz_mig_1812.md).
# Поля руками: «Вдох» (залп по весу берёт Ядро), тон по остатку к октаве, «Выдох» (спасла моя подмога), «Щит треснул» (одно начало Осады).
# Роботы: частоты в коридорах, партии с «Мигом» и без совпадают. Самопроверка внутри теста: сломанные числа обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — «Миг» проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_mig.mjs
