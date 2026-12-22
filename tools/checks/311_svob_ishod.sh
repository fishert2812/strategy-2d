#!/usr/bin/env bash
# svob_ishod (test_svob_ishod): «Число знает исход» — цвет числа планеты есть цвет того, чьей она станет, когда долетит всё, что уже в пути
# (АРИЗ design/neon_svobodno/ariz_kto_v_kogo_2312.md; proby/neon/svobodno/ishod.js). Без браузера: залпы выпускает sim.js, прогноз сверяется
# с доигранной партией сразу после выстрела и в полёте. Паспорт одной строкой.
# Самопроверка внутри теста: прогноз, который не видит искр или своей подмоги, обязан разойтись с игрой.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — исход планеты проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_ishod.mjs
