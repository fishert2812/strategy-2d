#!/usr/bin/env bash
# Шаг 346: один ясный итог боя (itog_yasnyj.js) для похода, игр и случайного боя: один заголовок, по одной строке
# «что я сделал» и «что выросло», ровно одна главная кнопка, «Домой» всегда, вызов другу малой ссылкой после кнопок.
# Без браузера (test_svob_itog_yasnyj): 120 состояний на двух языках. Самопроверка: две главные кнопки, итог без «Домой»
# и длинная строка обязаны быть пойманы. Паспорт одной строкой.
# АРИЗ: design/neon_svobodno/itog_2312/ariz_itog_yasnyj.md
# вес: 2
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast svob || exit 0
command -v node >/dev/null || { echo "  нет node — ясный итог проверить нечем"; exit 1; }
timeout 30 node proby/neon/svobodno/test_svob_itog_yasnyj.mjs || exit 1
