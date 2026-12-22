#!/usr/bin/env bash
# svobodno_kopiya: копия «Неона» для пробы «Свободный выстрел» (proby/neon/svobodno/, адрес /neon/svobodno/).
# Искра летит по прямой в точку пальца и входит в первую планету на пути; камни, порталы, отскок от бокового края, ветер сносит мимо.
# Без галочки svob партия копии идёт шаг в шаг с основной игрой. Самопроверка внутри теста: на сломанных числах он обязан дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — копию проверить нечем"; exit 1; }
timeout 120 node proby/neon/svobodno/test_svobodno.mjs && timeout 60 node proby/neon/svobodno/test_svob_set.mjs && timeout 120 node proby/neon/svobodno/test_svob_polya.mjs && timeout 60 node proby/neon/svobodno/test_svob_proshivka.mjs && timeout 60 node proby/neon/svobodno/test_svob_shajba.mjs && timeout 60 node proby/neon/svobodno/test_svob_koridor.mjs && timeout 60 node proby/neon/svobodno/test_svob_duel.mjs && timeout 150 node proby/neon/svobodno/test_svob_teleg.mjs && timeout 30 node proby/neon/svobodno/test_svob_mesto.mjs && timeout 30 node proby/neon/svobodno/test_svob_styki.mjs
