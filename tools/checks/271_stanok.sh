#!/usr/bin/env bash
# stanok (test_stanok): станок уровней «Неона» (proby/neon/recepty.json → urovni_r.json; книга доводки, блок 7) — у каждой из 15 систем своя фигура,
# поле растёт внутри системы, сито лица не пускает похожие силуэты. С самопроверками: две одинаковые системы подряд обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить станок нечем"; exit 1; }
timeout 60 node proby/neon/test_stanok.mjs
