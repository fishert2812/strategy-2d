#!/usr/bin/env bash
# svob_zamysel (test_svob_zamysel): на случайном поле с замыслом важно место, стороны равны, список сходится со сборщиком.
# вес: 25
# Самопроверка внутри теста: поле без стен и чужие числа обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — поля с замыслом проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_zamysel.mjs
