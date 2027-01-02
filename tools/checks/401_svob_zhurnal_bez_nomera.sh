#!/usr/bin/env bash
# вес: 1
# svob_zhurnal_bez_nomera (test_svob_zhurnal_bez_nomera): номер приглашения «Вдвоём» не попадает в журнал игры — письма о боях лежат в открытой ветке,
# номеру там не место (02.01.2027). Без браузера. Самопроверка внутри теста: прежняя строка «партия … код» — красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — журнал проверить нечем"; exit 1; }
node proby/neon/svobodno/test_svob_zhurnal_bez_nomera.mjs
