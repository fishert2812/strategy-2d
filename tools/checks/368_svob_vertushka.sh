#!/usr/bin/env bash
# svob_vertushka (test_svob_vertushka): «Портал-пушка» — прицел сквозь портал и исход залпа сходятся, стороны равны,
# заряд копится и тратится, первым залпом бой не взять, без галочки портал прежний. АРИЗ: design/neon_svobodno/ariz_portal_pushka_2412.md
# вес: 5
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — портал проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_vertushka.mjs
