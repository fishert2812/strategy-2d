#!/usr/bin/env bash
# strategiya_kopiya: копия «Неона» для пробы режима «Стратегия» (proby/neon/strategiya/, адрес /neon/strategiya/).
# Правила «Нить» со щитом и «Этажи» живут за галочками; без галочек партия копии идёт шаг в шаг с основной игрой;
# ум компьютера знает оба правила. Самопроверка внутри теста: на сломанных числах он обязан дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — копию проверить нечем"; exit 1; }
timeout 60 node proby/neon/strategiya/test_strategiya.mjs
