#!/usr/bin/env bash
# evo: режим «Эволюция» «Заплыва» (proby/zaplyv/evo.js, числа evo.json; план design/zaplyv_rezhim_evolyuciya.md) —
# рост «Роста» без предела и выбор новой способности на каждом росте; умения семьи одной клетке не предлагают.
# Самопроверка: те же заплывы в «Росте» (EVO_OFF=1) — доказательства test_evo_vybor, test_evo_glotat, test_evo_igla и test_evo_hudeet обязаны покраснеть.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
command -v node >/dev/null || { echo "  нет node — режим «Эволюция» проверить нечем"; exit 1; }
timeout 300 node proby/zaplyv/test_evo.mjs || exit 1
off=$(EVO_OFF=1 timeout 300 node proby/zaplyv/test_evo.mjs 2>&1)
if grep -q "ПРОВАЛ test_evo_vybor" <<<"$off" && grep -q "ПРОВАЛ test_evo_glotat:" <<<"$off" && grep -q "ПРОВАЛ test_evo_igla:" <<<"$off" && grep -q "ПРОВАЛ test_evo_hudeet:" <<<"$off"; then
  echo "  самопроверка: в «Росте» выбора на росте нет и никто не глотает, не колет и не худеет — test_evo_vybor, test_evo_glotat, test_evo_igla и test_evo_hudeet красные (так и должно быть)"
else
  echo "  САМОПРОВЕРКА: режим выключен, а test_evo_vybor зелёный — проверка ничего не доказывает"; exit 1
fi
t=$(ROST_SYTOST=0.06 timeout 300 node proby/zaplyv/test_evo.mjs 2>&1)
grep -q 'ПРОВАЛ test_evo_minuta' <<<"$t" || { echo "  САМОПРОВЕРКА: при сытости 0.84 (0.06) test_evo_minuta зелёный — сторож первой минуты не видит, что клетка не растёт"; exit 1; }
echo "  самопроверка: при прежней сытости 0.84 test_evo_minuta красный (так и должно быть)"
