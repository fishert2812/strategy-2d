#!/bin/bash
# Все замеры первых боёв одной командой (≈3 мин на слабой машине, не больше 4 процессов): bash design/neon_svobodno/pervye_boi_1812/vse.sh
cd "$(dirname "$0")"
bash krug.sh bylo 200 > /dev/null; bash krug.sh kandidaty.json 200 > /dev/null
: > drozh.txt; for r in bylo stalo; do for s in 0.25 0.5; do for b in 1 2 3 4; do timeout 600 node zamer.mjs $r $b 200 blizh $s 2>/dev/null >> drozh.txt & done; wait; done; done
: > povtor.txt; for r in bylo stalo; do for b in 1 2 3 4; do PROIGR=1 TH=-0.3 timeout 600 node zamer.mjs $r $b 200 blizh 2>/dev/null >> povtor.txt & done; wait; done
node cep.mjs
