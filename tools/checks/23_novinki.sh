#!/usr/bin/env bash
# novinki (урок L167, test_L167): PR не включает новую механику «Неона» сразу. Новый "vkl": true в json proby/neon/**
# без строки «Включено по слову Романа: «…» дд.мм» в коммите — красное. Правило 02.12: незаказанная новинка выключена.
# Самопроверка идёт каждый раз. Устройство: tools/novinki_storozh.py.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
python3 tools/novinki_storozh.py --samoproverka || exit 1
if [ "${CI:-}" = true ] && [ -z "${GITHUB_BASE_REF:-}" ] && [ -z "${BASE_REF:-}" ]; then
  echo "  ок test_L167: коммит в main, сторож отработал в PR"; exit 0
fi
base=origin/${BASE_REF:-${GITHUB_BASE_REF:-main}}
git rev-parse -q --verify "$base" >/dev/null || { echo "  ПРОВАЛ test_L167: нет базы $base — сравнить не с чем"; exit 1; }
python3 tools/novinki_storozh.py "$base"
