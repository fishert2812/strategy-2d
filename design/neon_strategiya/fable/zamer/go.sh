#!/bin/bash
# go.sh out.jsonl N пары  затем строки "метка|json" из stdin; 4 задачи разом
out=$1; N=$2; pary=$3
while IFS='|' read -r m j; do [ -z "$m" ] && continue
  while [ "$(jobs -rp | wc -l)" -ge 4 ]; do sleep 0.1; done
  node zamer.mjs "$m" "$pary" "$N" "$out" "${j:-{\}}" &
done; wait
