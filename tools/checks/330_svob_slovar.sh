#!/usr/bin/env bash
# svob_slovar (test_svob_slovar): одно имя — одна вещь на всю игру, по-русски и по-английски; забытое имя в текстах — красное.
# Самопроверка внутри теста: шесть нарочно испорченных текстов обязаны дать красное.
# вес: 2
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — имена проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_slovar.mjs
