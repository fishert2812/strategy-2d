#!/usr/bin/env bash
# stanok_boj (test_stanok_boj): изюминка системы «Неона» срабатывает в бою — на полях станка (proby/neon/urovni_r.json) событие-признак
# из recepty.json случается за первые 20 с у робота. С самопроверкой: признак, которого на поле нет, обязан дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить станок нечем"; exit 1; }
timeout 120 node proby/neon/test_stanok_boj.mjs
