#!/usr/bin/env bash
# ariz (урок L166, test_L166): PR, который меняет код или числа «Неона» (proby/neon/**, не тесты), несёт документ АРИЗ —
# design/**/ariz*.md в этом PR или строку «АРИЗ: путь» в коммите на документ из main. Правило Романа 11.12 22:30;
# 16.12 он нашёл, что «Свободный выстрел» собирали без документа. Разделы и самопроверка: tools/ariz_storozh.py.
# Самопроверка идёт каждый раз: испорченные документы обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast kniga || exit 0
python3 tools/ariz_storozh.py --samoproverka || exit 1
# Коммит в main уже прошёл сторожа в своём PR: после слияния одним коммитом сравнивать не с чем.
if [ "${CI:-}" = true ] && [ -z "${GITHUB_BASE_REF:-}" ] && [ -z "${BASE_REF:-}" ]; then
  echo "  ок test_L166: коммит в main, сторож отработал в PR"; exit 0
fi
base=origin/${BASE_REF:-${GITHUB_BASE_REF:-main}}
git rev-parse -q --verify "$base" >/dev/null || { echo "  ПРОВАЛ test_L166: нет базы $base — сравнить не с чем"; exit 1; }
python3 tools/ariz_storozh.py "$base"
