#!/usr/bin/env bash
# logi_cep: сборщик логов партий работает без расписания GitHub (Роман 12.12: «логи игры!! Чтобы каждую Партию»; 12.12 cron
# logi.yml за 3 часа не сработал ни разу — GitHub задерживает расписания этого репозитория на часы).
# 1) Устройство: .github/workflows/logi.yml стартует от слияния в main, может запускать действия и в конце сам запускает следующий сбор.
# 2) Пульс: в ветке logi файл _sbor.txt (пишет сборщик раз в час) не старше 6 часов; пока файла нет — возраст последнего коммита ветки.
# Самопроверка: файл без шага «следующий сбор» и пульс недельной давности обязаны дать красное.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
F=${LOGI_YML:-.github/workflows/logi.yml}; MAX_CH=6
ustrojstvo() { # $1 — файл; печатает, чего не хватает
  local f=$1 net=""
  grep -Eq '^  push:' "$f" && grep -A1 -E '^  push:' "$f" | grep -q 'branches: \[main\]' || net="$net старт от слияния в main;"
  grep -Eq '^  workflow_dispatch:' "$f" || net="$net запуск кнопкой;"
  grep -Eq '^  actions: write' "$f" || net="$net право actions: write;"
  grep -Eq 'gh workflow run logi\.yml .*--ref main' "$f" || net="$net шаг «запустить следующий сбор»;"
  grep -Eq '_sbor\.txt' "$f" || net="$net пульс _sbor.txt;"
  echo "$net"
}
pulsOk() { # $1 — время пульса (с), $2 — сейчас (с)
  [ "$1" -gt 0 ] && [ $(( $2 - $1 )) -le $(( MAX_CH * 3600 )) ]
}
plokho=0
net=$(ustrojstvo "$F")
if [ -z "$net" ]; then echo "  ok  logi.yml: старт от слияния в main, кнопка, право запускать действия, цепочка, пульс"; else echo "  ПРОВАЛ  logi.yml: нет —$net"; plokho=1; fi
tmp=$(mktemp); grep -v 'gh workflow run' "$F" > "$tmp"
if [ -n "$(ustrojstvo "$tmp")" ]; then echo "  ok  самопроверка: файл без шага «следующий сбор» ловится"; else echo "  ПРОВАЛ  самопроверка: файл без шага «следующий сбор» не пойман"; plokho=1; fi
rm -f "$tmp"
seychas=$(date -u +%s)
if pulsOk $(( seychas - 7 * 86400 )) "$seychas"; then echo "  ПРОВАЛ  самопроверка: пульс недельной давности не пойман"; plokho=1; else echo "  ok  самопроверка: пульс недельной давности ловится"; fi
puls=0; otkuda="нет"
if timeout 60 git fetch -q origin logi 2>/dev/null; then
  p=$(git show FETCH_HEAD:_sbor.txt 2>/dev/null | head -1)
  if [[ "$p" =~ ^[0-9]+$ ]]; then puls=$p; otkuda="_sbor.txt"; else puls=$(git log -1 --format=%ct FETCH_HEAD); otkuda="последний коммит ветки (файла пульса ещё нет)"; fi
  vozrast=$(( (seychas - puls) / 60 ))
  if pulsOk "$puls" "$seychas"; then echo "  ok  сборщик жив: пульс $vozrast мин назад ($otkuda)"; else echo "  ПРОВАЛ  сборщик молчит: пульс $vozrast мин назад ($otkuda), допуск $MAX_CH ч. Запусти: gh api -X POST repos/<репозиторий>/actions/workflows/logi.yml/dispatches -f ref=main"; plokho=1; fi
else
  vozrast=-1; echo "  ветка logi недоступна (нет сети) — пульс не проверен, устройство проверено"
fi
echo "ПАСПОРТ logi_cep: заказано — устройство logi.yml и пульс сборщика не старше $MAX_CH ч; вышло — недостаёт: ${net:-ничего}; пульс: $otkuda, возраст $vozrast мин; провалов $plokho"
exit $plokho
