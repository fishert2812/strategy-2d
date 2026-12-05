#!/usr/bin/env bash
# urovni: уровни блоков «Неона» (proby/neon/urovni.json, urovni.js) через node: 80 уровней с полем, именем и приколом, планеты не налезают,
# поле уровня не зависит от семени, в каждом секторе 2–5 есть «Успей» и «Продержись» (с самопроверкой), средний робот проходит
# блоки 1–3 и уровень длится от 30 с. Разбор — design/neon_urovni.md.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — проверить уровни нечем"; exit 1; }
timeout 240 node proby/neon/test_urovni.mjs
