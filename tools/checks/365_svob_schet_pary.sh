#!/usr/bin/env bash
# вес: 2
# svob_schet_pary (test_svob_schet_pary): память пары (schet.js) — счёт за сегодня и за всё время, один бой засчитан один раз, встреча двух телефонов, победу забрали оба, новый вечер через 12 часов.
# Без браузера. Самопроверка внутри теста: встреча без снятия спорного боя — красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — счёт пары проверить нечем"; exit 1; }
node proby/neon/svobodno/test_svob_schet_pary.mjs
