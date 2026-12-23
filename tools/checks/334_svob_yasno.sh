#!/usr/bin/env bash
# svob_yasno (test_svob_yasno): «Ясное поле» — не больше одной пары порталов или зеркала, ноль берёт планету, число прицела честное
# (АРИЗ design/neon_svobodno/ariz_yasno_2312.md). Без браузера. Самопроверка внутри: без галочки на нуле планета чужая.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — ясное поле проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_yasno.mjs
