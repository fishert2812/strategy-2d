#!/usr/bin/env bash
# blok: блоки по 5 уровней и подстройка «Мерка» (proby/neon/blok.js, merka.js) без экрана через node: 80 побед на поход, узлы
# карты по порядку, поражение не откатывает, натяг растёт по уровням, бот не быстрее игрока, серия из 5 побед не уносит меру
# (самопроверка: старая подстройка этим сторожем ловится), робот на 1-м уровне выигрывает чаще, чем на 5-м.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить блоки нечем"; exit 1; }
timeout 180 node proby/neon/test_blok.mjs
