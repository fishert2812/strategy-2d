#!/usr/bin/env bash
# konstruktor (test_konstruktor): уровни конструктора «Неона» (proby/neon/urovni_k.json, tehdok.md 4.5) — 72 поля × 3 варианта,
# бюджет ничьих искр по формуле ±допуск, паспорт совпадает с полем, планеты внутри поля и не налезают. С самопроверками.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить конструктор нечем"; exit 1; }
timeout 60 node proby/neon/test_konstruktor.mjs
