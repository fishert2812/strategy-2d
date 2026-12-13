#!/usr/bin/env bash
# put (test_put): путь похода «Неона» без рисования (proby/neon/put.js) через node: 75 уровней и 5 стражей,
# что пройдено, своё место, что родилось победой, счёт звёзд; с самопроверкой.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить путь нечем"; exit 1; }
timeout 60 node proby/neon/test_put.mjs
