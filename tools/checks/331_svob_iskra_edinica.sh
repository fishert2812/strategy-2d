#!/usr/bin/env bash
# svob_iskra_edinica (test_svob_iskra_edinica): без брони искра снимает единицу у любого Ядра; без «Догона» оба Ядра растут одинаково
# (АРИЗ design/neon_svobodno/ariz_iskra_edinica_2312.md). Без браузера. Самопроверка внутри: прежняя броня обязана не сойтись.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — счёт искр проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_iskra_edinica.mjs
