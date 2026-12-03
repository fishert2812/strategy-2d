#!/usr/bin/env bash
# natyag: «Натяжение» — подстройка соперника «Башен» (proby/neon/natyag.js) без экрана через node: сила монотонна,
# доля побед сходится к цели, удар в лоб не берёт башню, «вытащил» с подстройкой чаще, соперник бьёт не реже первой версии.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить «Натяжение» нечем"; exit 1; }
timeout 120 node proby/neon/test_natyag.mjs
