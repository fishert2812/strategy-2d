#!/usr/bin/env bash
# svob_para (test_svob_para): у червоточины в каждом бою похода целы оба конца, Пушка соперника на них не встаёт.
# Самопроверка внутри теста: конец, ставший Пушкой, обязан дать красное.
# вес: 3
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — поле похода проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_para.mjs
