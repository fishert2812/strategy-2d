#!/usr/bin/env bash
# вес: 5
# svob_dom_polya (test_svob_dom_polya): режимы на доме — места той же сети, у каждого свой рисунок, края картинки не видно.
# АРИЗ design/neon_dom/ariz_rezhimy_kletki_2312.md. Без браузера, самопроверка внутри теста.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — места режимов проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_dom_polya.mjs
