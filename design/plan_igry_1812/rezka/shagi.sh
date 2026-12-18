#!/usr/bin/env bash
# Шаги проверки копии в пробной папке: bash shagi.sh <корень пробы> -> «шаг код секунд»
cd "$1" || exit 1
for s in 290_kod_main 275_svobodno_kopiya 283_svob_slova 284_svob_zhivoj 285_svob_nagrev 286_svob_ten 287_web_pr 276_sobrat; do
  t=$(date +%s); timeout 600 bash tools/checks/$s.sh > /tmp/rezka/shag_$(basename $1)_$s.txt 2>&1; k=$?
  echo "$s $k $(( $(date +%s) - t ))s"
done
