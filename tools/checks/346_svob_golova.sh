#!/usr/bin/env bash
# вес: 2
# svob_golova (test_svob_golova): у залпа яркая голова и тихий хвост, встречные залпы на разных полосах.
# АРИЗ design/neon_svobodno/ariz_skreshchennye_zalpy_2312.md. Без браузера, самопроверка внутри теста.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — голову залпа проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_golova.mjs
