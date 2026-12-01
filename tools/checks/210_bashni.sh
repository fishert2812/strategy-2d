#!/usr/bin/env bash
# bashni: «Башни на столе» (proby/bashni, Three.js) — правила без экрана через node: расклады разные и зеркальные,
# посыл и захват, стоя проигрываешь, активный игрок побеждает, длина партии.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить «Башни» нечем"; exit 1; }
timeout 120 node proby/bashni/test_bashni.mjs
