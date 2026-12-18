#!/bin/bash
# Круг замера: bash krug.sh <файл кандидатов|bylo> [партий=200] — 4 боя × 4 робота, по 2 процесса, итог в krug_<имя>.txt
F=$1; N=${2:-200}; cd "$(dirname "$0")"; O=krug_$(basename "$F" .json).txt; : > $O
for b in 1 2 3 4; do timeout 900 node zamer.mjs "$F" $b $N blizh,slab,bezhq,uchitsya >> $O.$b 2>/dev/null & if [ $b = 2 ]; then wait; fi; done; wait
for b in 1 2 3 4; do cat $O.$b >> $O; rm $O.$b; done; cat $O
