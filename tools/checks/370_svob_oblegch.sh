#!/usr/bin/env bash
# svob_oblegch (test_svob_oblegch): после поражений подряд искры соперника растут медленнее на k, победа возвращает прежний рост
# (АРИЗ design/neon_svobodno/ariz_oblegch_2412.md). Без браузера. Самопроверка внутри: k = 0 обязано дать красное.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — облегчение проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_oblegch.mjs
