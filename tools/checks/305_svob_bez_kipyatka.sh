#!/usr/bin/env bash
# вес: 20
# svob_bez_kipyatka (test_svob_bez_kipyatka): в походе «Свободного выстрела» нет закона «Кипяток».
# Роман 22.12: «что за шары огненные это ? … работают сами по себе почему ? Зачем непонятно как они работают!»
# Без браузера: 85 полей похода в обоих файлах уровней не поднимают P.kipyatok, полные планеты сами не стреляют, слова боёв о кипятке молчат.
# Паспорт «заказано — вышло» одной строкой. Самопроверка внутри теста: возвращённый dop и закон сектора обязаны дать красное.
# АРИЗ: design/neon_svobodno/ariz_bez_kipyatka_2212.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — поход проверить нечем"; exit 1; }
timeout 60 node proby/neon/svobodno/test_svob_bez_kipyatka.mjs
