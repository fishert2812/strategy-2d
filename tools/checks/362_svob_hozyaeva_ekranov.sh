#!/usr/bin/env bash
# svob_hozyaeva_ekranov (test_svob_hozyaeva_ekranov): счёт хозяев «Настроек» и «Пройденных боёв» — сутки возврата сброса, место боя в секторе, запись времени.
# вес: 2
# Самопроверка внутри теста: вечная копия сброса обязана дать красное. АРИЗ: design/neon_dom/ariz_ekran_dvoih_2312.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — хозяев экранов проверить нечем"; exit 1; }
node proby/neon/svobodno/test_svob_hozyaeva_ekranov.mjs
