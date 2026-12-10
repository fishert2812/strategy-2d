#!/usr/bin/env bash
# krivaya (test_krivaya): кривая силы «Неона» (neon.json → krivaya, tehdok.md 4.4) — Ядро соперника не убывает внутри блока,
# страж сильнее любого уровня своего сектора, мера игрока не двигает видимое число. С самопроверками на сломанных числах.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить кривую силы нечем"; exit 1; }
timeout 60 node proby/neon/test_krivaya.mjs
