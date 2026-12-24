#!/usr/bin/env bash
# svob_slozhnost_novichki (урок L172, test_L172): новички, бои 1.1–3.5 — сложность «Свободного выстрела» (proby/neon/svobodno) не меняется молча.
# Роман 22.12: «побеждаю компьютер легко», 23.12: «он не подстраивается под меня я просто победить не могу». Как меряет: tools/slozhnost.sh.
# вес: 600
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
bash "$(dirname "${BASH_SOURCE[0]}")/../slozhnost.sh" novichki
