#!/usr/bin/env bash
# Выкладка проб ждёт, пока сайт свободен: bash tools/web/zhdat_vykladku.sh. Нужен gh с правом читать Actions (GH_TOKEN) и GITHUB_REPOSITORY.
# Зачем: каждый push в ветку Pages отменяет публикацию, которая уже идёт. 22.12 пробы так отменили 6 публикаций подряд, и починка из main шла к игроку 9 минут.
# Занято: идёт публикация GitHub Pages или main собирает сайт и ещё не выложил (задание web в web.yml). Сборка main перед пушем не ждёт никого, а после пуша ждёт конца своей публикации.
# 22.12 публикация ждала свободную машину GitHub 8 минут, поэтому срок большой.
# Дольше ZHDAT_S (900 с) не ждём: выход 3, решает тот, кто звал. Не смогли спросить GitHub — не ждём.
set -u
R="repos/$GITHUB_REPOSITORY/actions"; PREDEL=${ZHDAT_S:-900}; SHAG=${ZHDAT_SHAG_S:-12}; t=0
zanyato() { # печатает, чем занят сайт; пусто — свободен
  local n id
  n=$(gh api "$R/runs?per_page=40" --jq '[.workflow_runs[] | select(.path == "dynamic/pages/pages-build-deployment" and .status != "completed")] | length') || return 0
  [ "${n:-0}" -gt 0 ] && { echo "идёт публикация"; return 0; }
  [ "${TOLKO_PUBLIKACIYA:-0}" = 1 ] && return 0 # так спрашивает сама выкладка main: себя ей ждать нельзя
  for id in $(gh api "$R/workflows/web.yml/runs?branch=main&per_page=3" --jq '.workflow_runs[] | select(.status != "completed") | .id'); do
    n=$(gh api "$R/runs/$id/jobs" --jq '[.jobs[] | select(.name == "web" and .status == "completed")] | length') || return 0
    [ "${n:-0}" -eq 0 ] && { echo "main собирает сайт"; return 0; }
  done
  return 0
}
while z=$(zanyato); [ -n "$z" ]; do
  [ "$t" -ge "$PREDEL" ] && { echo "сайт занят дольше $PREDEL с ($z) — дальше не жду"; exit 3; }
  echo "жду: $z ($t с)"; sleep "$SHAG"; t=$((t + SHAG))
done
echo "сайт свободен, ждал $t с"
