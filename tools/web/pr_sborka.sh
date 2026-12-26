#!/usr/bin/env bash
# Адрес на телефоне для PR до слияния: bash tools/web/pr_sborka.sh <номер PR> <sha> <корень сайта>.
# Кладёт «Свободный выстрел» из рабочей копии в <корень>/pr/<N>/neon/svobodno/ (план design/plan_igry_1812/plan.md, раздел 7; доска, строка 1).
# Путь именно такой: игра берёт ../../version.txt и ../../zaplyv/three.module.min.js.
# У каждого адреса своя приставка сохранений (sv_prN_) и своя метка пробы в журнале: проба не портит прогресс игрока и не мешается с его партиями.
set -eu
cd "$(dirname "$0")/../.."
N=$1; SHA=$2; ROOT=$3
case "$N" in ''|*[!0-9]*) echo "номер PR не число: $N"; exit 1;; esac
D="$ROOT/pr/$N"
rm -rf "$D"; mkdir -p "$D/neon" "$D/zaplyv"
cp -r proby/neon/svobodno "$D/neon/svobodno"
cp proby/zaplyv/three.module.min.js proby/zaplyv/LICENSE-three.txt "$D/zaplyv/"
echo "${SHA:0:7}" > "$D/version.txt"
P="$D/neon/svobodno/proba.js"
sed -i "s/var P = 'sv_'/var P = 'sv_pr${N}_'/; s/imya: 'svobodno'/imya: 'svobodno_pr${N}'/" "$P"
grep -q "var P = 'sv_pr${N}_'" "$P" || { echo "приставка сохранений не заменена в proba.js"; exit 1; }
grep -q "imya: 'svobodno_pr${N}'" "$P" || { echo "метка пробы не заменена в proba.js"; exit 1; }
python3 tools/web/svob_zapas.py "$D/neon/svobodno" "${SHA:0:7}"
python3 tools/web/svob_legche.py "$D/neon/svobodno"
echo "PR $N ${SHA:0:7} -> $D/neon/svobodno/"
