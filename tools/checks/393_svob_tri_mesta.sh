#!/usr/bin/env bash
# вес: 15
# svob_tri_mesta (test_svob_tri_mesta): соперник добивает молчащее одно Ядро, планета не рождается на портале, планеты боя 1.4 не касаются. Самопроверка внутри теста.
# АРИЗ: design/tri_mesta_0101/ariz_tri_mesta.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — три места проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_tri_mesta.mjs
