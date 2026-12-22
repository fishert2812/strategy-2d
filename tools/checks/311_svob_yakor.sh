#!/usr/bin/env bash
# вес: 5
# svob_yakor (test_svob_yakor): закон поля «С якоря» (yakor.js, галочка sv_yakor, выключена; адрес ?zakon_novyj=1).
# Без браузера: выключен — партия та же; сама планета не летит; летит только полная и только в пустое место; прицел не врёт; стороны равны; копия поля сходится.
# АРИЗ: design/neon_svobodno/ariz_yakor_2212.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — закон проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_yakor.mjs
