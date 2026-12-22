#!/usr/bin/env bash
# Прогон тестов копии «Свободного выстрела» в пробной папке: bash testy.sh <корень пробы> -> строки «тест код»
D=$1/proby/neon/svobodno
for t in "$D"/test_svobodno.mjs "$D"/test_svob_*.mjs; do
  s=$(date +%s); timeout 300 node "$t" > "/tmp/rezka/log_$(basename $1)_$(basename $t).txt" 2>&1; k=$?
  echo "$(basename $t) $k $(( $(date +%s) - s ))s $(grep -c 'ПРОВАЛ' /tmp/rezka/log_$(basename $1)_$(basename $t).txt)"
done
