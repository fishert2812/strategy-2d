#!/usr/bin/env bash
# kaplya_ryvok: кнопка «Рывок» «Капли» (pravki_po_blokam.md Н.3, Н.7 п. 3); proby/zaplyv/kaplya/test_ryvok.cjs.
# Нажал — бросок в 1,6 раза и больше; копится; не лежит на «Яде»; клетку пальцем не ведёт. Самопроверка (kaplyaBezRyvka) краснеет.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить нечем"; exit 1; }
. tools/web/kaplya_pw.sh; [ -f "$PW" ] || { echo "  нет playwright — проверить нечем"; exit 1; }
timeout 300 node proby/zaplyv/kaplya/test_ryvok.cjs || exit 1
