#!/usr/bin/env bash
# вес: 45
# svob_chasy (test_svob_chasy): «Часы соперника» — соперник подстраивается во время боя: думает медленнее и растёт медленнее
# (АРИЗ design/neon_svobodno/ariz_chasy_2212.md). Без браузера: партии идут замером с соперником как в игре.
# Паспорт одной строкой. Самопроверка внутри теста: без ключа chasy норма часов обязана быть красной.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — часы соперника проверить нечем"; exit 1; }
timeout 180 node proby/neon/svobodno/test_svob_chasy.mjs
