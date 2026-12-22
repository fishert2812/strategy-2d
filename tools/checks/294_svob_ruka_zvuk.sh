#!/usr/bin/env bash
# svob_ruka_zvuk (test_svob_ruka_zvuk): «Рука» пробы «Свободный выстрел» (ruka.js, otklik.js, neon.json → svob.zhest) — каждый шаг жеста
# (ступень фокуса, игла готова и пропала, выстрел, портал) звучит за ≤ 0,15 с; отдача против выстрела; своя Пушка звучит иначе чужой;
# вибрация в вебе (navigator.vibrate, на iPhone без ошибки); звук не копится, пока игра свёрнута. Без браузера, секунды.
# Самопроверка внутри теста: сломанные числа и zvuk() без проверки движка обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — руку проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_ruka_zvuk.mjs
