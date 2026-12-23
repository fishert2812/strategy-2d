#!/usr/bin/env bash
# tema (урок L169, test_L169): ошибку одного вида Роман нашёл дважды, а защиты нет дольше срока — PR с новинкой по той же теме красный.
# Починки, PR с меткой fix и другие темы проходят. Метку stop-tema вешает и снимает tools/metrics.py. Самопроверка — шаг povtory.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
[ -z "${GITHUB_BASE_REF:-}" ] && { echo "  не PR — темы не сверяю"; exit 0; }
[[ ",${PR_LABELS:-}," == *",fix,"* ]] && { echo "  PR с меткой fix — проходит"; exit 0; }
t=${STOP_TEMA-$(curl -sf "https://api.github.com/repos/${GITHUB_REPOSITORY:-fishert2812/strategy-2d}/issues?labels=stop-tema&state=open")} || {
  echo "  GitHub не ответил — темы не сверяю"; exit 0; }
printf '%s' "$t" | python3 -I tools/povtory.py --tema "origin/$GITHUB_BASE_REF"
