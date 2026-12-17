#!/bin/bash
# bash svod_chasy.sh N папка поля… — партии полей по 4 процесса (машина слабая), каждый прогон не дольше 30 мин; строки партий — в <папка>/<поле>.jsonl. Таблица: node itog_chasy.mjs <папка>/*.jsonl
N=${1:-400}; D=$2; shift 2; cd "$(dirname "$0")"; export GEST=${GEST:-1}; mkdir -p $D
for f in "$@"; do rm -f $D/$f.jsonl; for q in 0 1 2 3; do SEED0=$((q*1000)) timeout 1800 node zamer_chasy.mjs $f $((N/8)) $D/$f.jsonl & done; wait; done
