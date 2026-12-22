#!/usr/bin/env bash
# svob_pricel_yadra (test_svob_pricel_yadra): прицел в чужое Ядро пробы «Свободный выстрел» (proby/neon/svobodno/pricel_yadra.js,
# neon.json → svob.vid.bronya.pricel, design/neon_svobodno/ariz_chislo_u_yadra_2212.md). У чужого Ядра нет «M✦» и «N✦ из M»:
# под прицелом цвет стрелка заливает Ядро на долю «залп / нужно на миг прилёта»; залито целиком — залпа хватает.
# Честность на sim.js: роботы играют партии, в случайный миг сторона 1 даёт настоящий залп по чужому Ядру, дальше никто не ходит.
# Полная заливка — Ядро взято не реже 95 %, неполная — не взято не реже 90 %. Паспорт: сколько залпов, доли, рядом доли старого «N ≥ M».
# Самопроверка внутри теста: прогноз без времени полёта и роста и прогноз без веса искры обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — прицел в Ядро проверить нечем"; exit 1; }
timeout 150 node proby/neon/svobodno/test_svob_pricel_yadra.mjs
