#!/usr/bin/env bash
# osnova (test_osnova): основа сети «Неона» (zvezdy.js → osnova, tehdok.md 4.2) — 75 звёзд, 5 стражей, ветви разной формы,
# несимметричные углы, зазор между ветвями, счёт совпадает с образцом. С самопроверками.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить основу сети нечем"; exit 1; }
timeout 60 node proby/neon/test_osnova.mjs
