#!/usr/bin/env bash
# вес: 3
# svob_ponyatno (test_svob_ponyatno): законы вечера понятны без слов (АРИЗ design/neon_svobodno/ponyatno_2212/ariz_ponyatno.md).
# «Клещи»: сжатие цели и «×N» под прицелом сходятся с настоящим боем. «Месть»: камень выходит из Ядра хозяина и летит к месту касания.
# Самопроверка внутри теста: прогноз, слепой к углу и времени, обязан дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — понятность законов проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_ponyatno.mjs
