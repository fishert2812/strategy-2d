#!/usr/bin/env bash
# svob_yadro_iskry (test_svob_yadro_iskry): сколько искр ударило в чужое Ядро, на столько упало число на нём
# (АРИЗ design/neon_svobodno/ariz_yadro_iskry_2312.md; proby/neon/svobodno/yadro_iskry.js). Без браузера, настоящие залпы sim.js.
# Самопроверка внутри теста: прежнее число обязано разойтись со счётом искр.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — число Ядра проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_yadro_iskry.mjs
