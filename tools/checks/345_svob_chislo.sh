#!/usr/bin/env bash
# вес: 12
# svob_chislo (test_svob_chislo): число «N✦» у прицела не обещает лишнего. Настоящий полёт искр на всех 80 местах похода: ветер, камни, порталы, зеркала, чужие Пушки.
# Роман 23.12: «есть какие то скрытые правила - они не ясны вообще»
# Самопроверка внутри теста: прежний счёт (доля семи лучей, без Пушек) обязан дать красное.
# АРИЗ: design/neon_svobodno/ariz_chislo_dojdet_2312.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — число у прицела проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_chislo.mjs
