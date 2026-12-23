#!/usr/bin/env bash
# svob_dvojnik (test_svob_dvojnik): закон поля «Двойник» — пара живёт как одна планета, выключенный закон боя не касается.
# вес: 6
# Самопроверка внутри теста: сломанная пара обязана дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — закон «Двойник» проверить нечем"; exit 1; }
timeout 90 node proby/neon/svobodno/test_svob_dvojnik.mjs
