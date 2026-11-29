#!/usr/bin/env bash
# kaplya_ameba_plavno: у амёбы ничего не прыгает — «Свобода!», втягивание в пузырь, камера при пробуждении копией; в тихой воде хватка отпускает
# (урок L166; proby/zaplyv/kaplya/test_ameba_plavno.cjs). Самопроверки (старые флаги) краснеют.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить нечем"; exit 1; }
. tools/web/kaplya_pw.sh; [ -f "$PW" ] || { echo "  нет playwright — проверить нечем"; exit 1; }
timeout 900 node proby/zaplyv/kaplya/test_ameba_plavno.cjs || exit 1
