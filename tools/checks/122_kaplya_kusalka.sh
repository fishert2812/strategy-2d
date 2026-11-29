#!/usr/bin/env bash
# kaplya_kusalka: сторож «Кусалки» по местам «Капли» (kolonia_eda_boy.md Ш38, 12.6; proby/zaplyv/kaplya/test_kusalka.mjs).
# Прижатую цель прокусывает за 3,5–9 с, вертящуюся дольше, но не дольше 16 с. Самопроверка (прежние правила) краснеет.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить нечем"; exit 1; }
timeout 60 node proby/zaplyv/kaplya/test_kusalka.mjs || exit 1
