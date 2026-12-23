#!/usr/bin/env bash
# вес: 12
# svob_miganie (test_svob_miganie): прицел не мигает — перемены уса между соседними кадрами плавные, а ширина веера честная (pricel.js → plavno).
# Роман 23.12: «Когда прицеливаешься у тебя мигает что то в виде прицела я так понимаю какой то слой.»
# Без браузера: 4 жеста на 8 полях по кадрам подряд. Самопроверка внутри: три сломанных варианта обязаны дать красное.
# АРИЗ: design/neon_svobodno/miganie_pricela_2312/ariz_miganie_pricela.md
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — мигание прицела проверить нечем"; exit 1; }
timeout 90 node proby/neon/svobodno/test_svob_miganie.mjs
