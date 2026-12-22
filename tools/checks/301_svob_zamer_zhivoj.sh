#!/usr/bin/env bash
# svob_zamer_zhivoj (test_svob_zamer_zhivoj): замер роботами играет против того же соперника, что и игрок — проба «Свободный выстрел»
# (design/neon_svobodno/zamer_zhivoj/zhivoj.mjs). До 22.12 робот мерил против новичкового соперника: 91–93 % побед вместо 54–57 %.
# Без браузера: «Дирижёр» считает натяг в каждой партии, мера растёт, зеркало включается; блок 1 легче позднего блока на постоянных семенах;
# main.js зовёт соперника теми же словами, что замер. Паспорт одной строкой.
# Самопроверка внутри теста: новичковый соперник и main.js без «Дирижёра» обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — соперника замера проверить нечем"; exit 1; }
timeout 90 node proby/neon/svobodno/test_svob_zamer_zhivoj.mjs
