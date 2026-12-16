#!/bin/bash
# bash zamer.sh N "парыA:B парыC:D" "мод1|мод2|..." — каждая пара × каждый мод, параллельно по ядрам; пустой мод = исходные числа. GEST — темп жеста (по умолчанию 0.35, как duel.mjs).
export S0=${S0:-5000}; N=$1; PARY=$2; MODY=${3:-}; cd "$(dirname "$0")"; t=$(mktemp -d)
IFS='|' read -ra MS <<< "$MODY"; [ ${#MS[@]} -eq 0 ] && MS=("")
i=0; for m in "${MS[@]}"; do for p in $PARY; do echo "${p%%:*} ${p##*:} $N '$m' $i"; i=$((i+1)); done; done | \
  xargs -P "${JOBS:-4}" -L1 bash -c 'node para.mjs "$0" "$1" "$2" "$3" '"${S0:-5000}"' > '"$t"'/$(printf %04d $4).json'
cat $t/*.json | node svod.cjs; [ -n "$SAVE" ] && cat $t/*.json >> "$SAVE"; rm -rf $t
