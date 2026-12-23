#!/usr/bin/env bash
# вес: 5
# svob_tkan (test_svob_tkan): фон боя из ткани вселенной — видна у краёв, под боем темно, вдвоём одинаковая.
# АРИЗ design/neon_svobodno/ariz_tkan_polya_2312.md. Без браузера, самопроверка внутри теста.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — ткань поля проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_tkan.mjs
