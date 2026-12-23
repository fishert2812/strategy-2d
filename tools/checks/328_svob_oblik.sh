#!/usr/bin/env bash
# Шаг 328: своя оценка, версия 3.0 — облик боя для клетки сети (oblik.js): пять чисел от 0 до 1 из записи следа боя.
# Без браузера (test_svob_oblik): пять разных боёв дают пять разных обликов; старая победа без следа — null, а не нули.
# Самопроверка: сломанное число полной ямы обязано быть поймано. Паспорт одной строкой.
# АРИЗ: design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md
# вес: 2
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast svob || exit 0
command -v node >/dev/null || { echo "  нет node — облик боя проверить нечем"; exit 1; }
timeout 30 node proby/neon/svobodno/test_svob_oblik.mjs || exit 1
