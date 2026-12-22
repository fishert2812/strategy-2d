#!/usr/bin/env bash
# Какие участки main.js правили коммиты с даты $1 (по умолчанию 2026-12-13). Границы участков — по якорям на версии ДО коммита.
S=${1:-2026-12-13}; R=/home/user/strategy-2d; F=proby/neon/svobodno/main.js; T=/tmp/rezka/chast; mkdir -p $T
cd $R
for h in $(git log --since=$S --format=%h --no-merges -- $F); do
  git show $h^:$F > $T/do.js 2>/dev/null || continue
  node /tmp/rezka/analiz.mjs $T/do.js | awk -F'\t' 'NR>1 && $2 ~ /–/ {split($2,a,"–"); print $1, a[1], a[2]}' > $T/gr.txt
  git diff -U0 $h^ $h -- $F | grep "^@@" | sed -E 's/^@@ -([0-9]+)(,([0-9]+))? .*/\1 \3/' | while read s c; do c=${c:-1}; [ "$c" = 0 ] && c=1; e=$((s + c - 1));
    awk -v s=$s -v e=$e '$2<=e && $3>=s {print $1}' $T/gr.txt; done | sort -u | sed "s/^/$h /"
done
