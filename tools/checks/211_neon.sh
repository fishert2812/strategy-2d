#!/usr/bin/env bash
# neon: «Башни · неон» (proby/neon, форк «Башен» с режиссёром радости и сериями) — правила без экрана через node: расклады разные и зеркальные,
# посыл и захват, стоя проигрываешь, активный игрок побеждает, длина партии.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить «Неон» нечем"; exit 1; }
timeout 120 node proby/neon/test_neon.mjs
