#!/bin/bash
# Замер дуэлей робот против робота: пары стратегий (N посевов × 2 стороны). bash zamer.sh [N=25] [моды через run.mjs, напр. svob.perezaryad_igla=3]
N=${1:-25}; M=$2; cd "$(dirname "$0")"
for p in "igla veer" "adapt veer" "adapt igla" "adapt adapt" "bot adapt" "adapt adapt_nokor"; do node run.mjs $p $N $M > /tmp/duel_$$_${p// /_}.txt & done; wait
for p in "igla veer" "adapt veer" "adapt igla" "adapt adapt" "bot adapt" "adapt adapt_nokor"; do head -1 /tmp/duel_$$_${p// /_}.txt; rm -f /tmp/duel_$$_${p// /_}.txt; done
