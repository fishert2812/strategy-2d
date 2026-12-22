#!/usr/bin/env bash
# svob_ocenka (test_svob_ocenka): своя оценка партии, ступень 1 «Качание» — проба «Свободный выстрел» (ocenka.js, neon.json → svob.ocenka).
# Роман 21.12: «разбор как ставится рейтинг… чтобы было понятно - точно логично - и предсказуемо».
# Без браузера: 4 партии Романа 21.12 из журналов дают записанный итог (7.2 и 7.5 — венец, 7.3 — нет, 4.2 — уголь 42);
# яма без своего гребня не считается (игрок, который стоит на настоящей партии sim.js, венца не получает); крючки main.js. Паспорт одной строкой.
# Самопроверка внутри теста: при пороге 0 (яма без гребня) проверки обязаны дать красное.
# АРИЗ: design/neon_svobodno/ocenka_2112/ariz_kachanie.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — оценку партии проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_ocenka.mjs
