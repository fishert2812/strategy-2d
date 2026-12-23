#!/usr/bin/env bash
# svob_serdce (test_svob_serdce): без брони искра снимает единицу у любого Ядра
# (АРИЗ design/neon_svobodno/ariz_serdce_2312.md). Без браузера. Самопроверка внутри: удар по часам, а не по числу, обязан разойтись.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — жар Ядра проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_serdce.mjs
