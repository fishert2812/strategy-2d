#!/usr/bin/env bash
# svob_zhivoj (test_svob_zhivoj): «Живой соперник» пробы «Свободный выстрел» ходит рукой человека из журнала (zhivoj.js, zhivye.json).
# 40 партий без браузера: рука Романа против руки Давида. Темп, серии, повтор цели и ответ в отнятую планету сверяются с почерком.
# Галочки sv_zhiv_david и sv_zhiv_roman выключены; без них соперник прежний. Паспорт одной строкой.
# Самопроверка внутри теста: метроном вместо почерка обязан дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — живого соперника проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_zhivoj.mjs
