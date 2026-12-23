#!/usr/bin/env bash
# svob_obhvat (test_svob_obhvat): «Обхват» — дуга цвета нападающего замкнута ровно у планет, которые сменят хозяина
# (АРИЗ design/neon_svobodno/ariz_obhvat_2312.md; proby/neon/svobodno/obhvat.js). Без браузера, прогноз против доигранной партии.
# Самопроверка внутри теста: обхват, который не видит подмоги, обязан разойтись с игрой.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — обхват проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_obhvat.mjs
