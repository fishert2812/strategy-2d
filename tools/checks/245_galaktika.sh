#!/usr/bin/env bash
# galaktika: карта-галактика в отдельной копии «Неона» (proby/neon/galaktika/, адрес /neon/galaktika/, Роман 11.12):
# 15 систем и 5 стражей на рукавах не слипаются, состояние похода (текущий уровень, страж, среднее ★), звёзды разных классов.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить карту нечем"; exit 1; }
timeout 60 node proby/neon/galaktika/test_galaktika.mjs
