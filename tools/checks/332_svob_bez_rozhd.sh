#!/usr/bin/env bash
# svob_bez_rozhd (test_svob_bez_rozhd): с галочкой «Без новых планет» на «Попкорне» посреди боя не рождается ни одной планеты
# (АРИЗ design/neon_svobodno/ariz_bez_rozhd_2312.md). Без браузера. Самопроверка внутри: без галочки обязаны родиться все.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — рождения проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_bez_rozhd.mjs
