#!/usr/bin/env bash
# svob_sverhnovaya (test_svob_sverhnovaya): режим «Сверхновая» пробы «Свободный выстрел» (sverhnovaya.js, галочка sv_sverhnovaya, выключена).
# Без браузера: залпы на поле-образце, бои без режима и с ним, ум против ума. Звезду взрывает только залп, нацеленный в дрожащую Звезду, при своём заряде;
# взрыв идёт по прямой залпа; галочка выключена — бой шаг в шаг как без режима; одно семя — один итог. Паспорт одной строкой.
# Самопроверка внутри теста: сломанное правило (взрыв от залпа в тихую Звезду; Звезда, что не дрожит) обязано дать красное.
# АРИЗ: design/neon_svobodno/ariz_sverhnovaya_1812.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — режим «Сверхновая» проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svob_sverhnovaya.mjs
