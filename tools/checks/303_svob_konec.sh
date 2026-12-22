#!/usr/bin/env bash
# svob_konec (test_svob_konec): «Партия кончается» — ведущий соперник добивает с svob.bot.dobit_s-й секунды
# (АРИЗ design/neon_svobodno/ariz_konec_2212.md). Без браузера: партии идут замером с соперником как в игре.
# Бездельник в боях 1.2–1.5 проигрывает, но не раньше защиты новичка; слабая рука в 1.3 не висит; умелой руке до срока ничего не меняется.
# Паспорт одной строкой. Самопроверка внутри теста: без числа dobit_s бездельник не проигрывает — норма обязана быть красной.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — конец партии проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_konec.mjs
