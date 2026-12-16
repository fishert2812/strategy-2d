#!/bin/bash
# ravno.sh <имя> <SILA json> <DROZH|0> — 6 строк дуэли по 480 партий, 4 ядра
cd /home/user/strategy-2d/design/neon_svobodno/zakony23_1612; N=$1; export SILA="$2"; [ "$3" != 0 ] && export DROZH=$3
mkdir -p /tmp/rv/$N; rm -f /tmp/rv/$N/*
for r in dz00 dz01 dz10 dz11 dz20 dz21 baza; do echo $r; done | xargs -P 4 -I{} node roboty23.mjs partii {} 0 80 6 /tmp/rv/$N/{}.jsonl
python3 - $N <<'P'
import json,sys,glob
N=sys.argv[1]; R={}
for f in sorted(glob.glob(f'/tmp/rv/{N}/*.jsonl')):
    z=[json.loads(l) for l in open(f)]; k=f.split('/')[-1][:-6]; R[k]=(sum(g['itog']==1 for g in z)/len(z)*100, len(z), z[0].get('para'))
for k,v in R.items(): print(k, v[2], v[1], '%.1f'%v[0])
P
