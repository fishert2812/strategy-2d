#!/usr/bin/env bash
# svob_pravila17 (test_svob_pravila17): «Правила 17 декабря» — одинаковые команды в копии /neon/svobodno_1712/ и в нынешней игре дают один и тот же бой
# (АРИЗ design/neon_svobodno/ariz_pravila17_2312.md). Без браузера. Самопроверка внутри: сломанная броня обязана разойтись.
# вес: 12
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — правила боя проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_pravila17.mjs
