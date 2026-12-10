#!/usr/bin/env bash
# rezhisser (test_rezhisser): Режиссёр «Неона» (rezhisser.js, neon.json → rezhisser, tehdok.md 4.6) — тихо выбирает вариант поля
# конструктора по истории игрока: после поражений мягкий, после лёгких побед тугой, по ссылке друга всегда ровный. С самопроверками.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить Режиссёра нечем"; exit 1; }
timeout 60 node proby/neon/test_rezhisser.mjs
