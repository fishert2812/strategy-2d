#!/usr/bin/env bash
# вес: 1
# svob_znaki (test_svob_znaki): значок фермы — искра зреет между двумя дугами, вспыхивает только на рождение, на крошечной планете не заходит на число.
# АРИЗ design/neon_svobodno/ariz_znachok_fermy_2312.md. Без браузера, самопроверка внутри теста.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — значки планет проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_znaki.mjs
