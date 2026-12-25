#!/usr/bin/env bash
# otkat (урок L177, test_L177): правка не возвращает файлы к старым версиям из main и не убирает тесты и шаги проверки молча.
# Устройство и слова для нарочного отката: tools/otkat.py. Самопроверка идёт каждый раз.
set -u
python3 -I tools/otkat.py --samoproverka || exit 1
# Коммит в main уже прошёл сторожа в своём PR.
if [ "${CI:-}" = true ] && [ -z "${GITHUB_BASE_REF:-}" ] && [ -z "${BASE_REF:-}" ]; then
  echo "  ок test_L177: коммит в main, сторож отработал в PR"; exit 0
fi
base=origin/${BASE_REF:-${GITHUB_BASE_REF:-main}}
git rev-parse -q --verify "$base" >/dev/null || { echo "  ПРОВАЛ test_L177: нет базы $base — сравнить не с чем"; exit 1; }
python3 -I tools/otkat.py "$base"
