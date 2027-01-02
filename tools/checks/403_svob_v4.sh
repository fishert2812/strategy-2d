#!/usr/bin/env bash
# svob_v4 (test_svob_v4): «Продержись» не побеждает без рук, соперник не замирает, поля после 80 боёв едут переносом, запас и память телефона целы.
# вес: 15
# Самопроверка внутри теста: без правил нормы красные. АРИЗ: design/versiya_4/ariz_krug1.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — починки 4.0 проверить нечем"; exit 1; }
node proby/neon/svobodno/test_svob_v4.mjs
