#!/bin/bash
# go.sh out.jsonl N — полный замер: как сейчас и свободный выстрел, без закона и с Ветром; 4 задачи разом
out=$1; N=$2
run() { while [ "$(jobs -rp | wc -l)" -ge 4 ]; do sleep 0.2; done; node zamer.mjs "$@" & }
run bez Z12-Z12,Z06-Z18 "$N" "$out"; run bez R-R,D18-H06 "$N" "$out"
run svob Z12-Z12,Z06-Z18 "$N" "$out"; run svob R-R,D18-H06 "$N" "$out"
run svob Z12-N12,R-RN "$N" "$out"; run svob B12-Z12,RB-R "$N" "$out"
run bez_veter Z12-Z12,R-R "$N" "$out" '{}' veter; run svob_veter Z12-Z12,R-R "$N" "$out" '{}' veter
run svob_veter Z12-N12,R-RN "$N" "$out" '{}' veter
wait
