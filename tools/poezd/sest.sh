#!/usr/bin/env bash
# Поезд в основную игру: посадить правку одним коммитом. bash sest.sh <номер PR> или bash sest.sh <файл.bundle> <ветка> [заголовок] — из корня ветки поезда, рабочая копия чистая.
# Коммит несёт заголовок PR, номер, sha головы и строку АРИЗ: git revert <коммит> высаживает одну правку.
set -eu
N=$1; R=fishert2812/strategy-2d; Z=$(cd "$(dirname "$0")" && pwd)
[ -z "$(git status --porcelain)" ] || { echo "рабочая копия не чистая"; exit 1; }
if [ -f "$N" ]; then git fetch -q "$N" "$2:refs/poezd/$2" -f; H=$(git rev-parse "refs/poezd/$2"); T=${3:-$(git log -1 --format=%s "$H")}; N="ветка $2"
else git fetch -q origin "pull/$N/head:refs/poezd/$N" -f; H=$(git rev-parse "refs/poezd/$N"); T=$(gh api "repos/$R/pulls/$N" --jq .title); fi
O=$(git merge-base HEAD "$H")
A=$( { git log --format=%B "$O..$H" | grep -E '^(АРИЗ: |Включено по слову Романа)' || true; git diff --name-only --diff-filter=A "$O" "$H" | grep -E '^design/.*ariz_[^/]*\.md$' | sed 's/^/АРИЗ: /' || true; } | sort -u | head -8)
git merge --squash "$H" >/tmp/poezd.log 2>&1 || true
for f in $(git diff --name-only --diff-filter=U); do case $f in
  lessons.md) python3 - <<'P'
import re
s=open('lessons.md',encoding='utf-8').read(); s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',lambda m:m[1]+m[2],s,flags=re.S)
L=s.split('\n'); i=[k for k,l in enumerate(L) if re.match(r'\| L\d+ ',l)]; ids=[re.match(r'\| (L\d+)',L[k])[1] for k in i]
if len(ids)!=len(set(ids)): raise SystemExit('в lessons.md повторился номер урока: '+' '.join(sorted({x for x in ids if ids.count(x)>1})))
open('lessons.md','w',encoding='utf-8').write(s)
P
    git add lessons.md;;
  proby/neon/svobodno/index.html) python3 "$Z/slit_spisok.py"; grep -q '^<<<<<<< ' "$f" || git add "$f";;
  proby/*|design/doska.md) python3 "$Z/slit_slova.py" "$f" && git add "$f" || true;;
esac; done
S=$(git diff --name-only --diff-filter=U); case $N in [0-9]*) M="PR $N";; *) M=$N;; esac
printf '%s\n' "$T ($M)" "" "Голова $H" "$A" "" "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" "Claude-Session: https://claude.ai/code/session_019VbyzK4tnKH7gc5ez6osa6" > /tmp/poezd_msg
[ -z "$S" ] || { echo "$M: СТОЛКНУЛСЯ в: $S"; exit 2; }
git diff --cached --quiet && { echo "$M: уже внутри, пусто"; exit 0; }
git commit -qF /tmp/poezd_msg; echo "$M: сел, $(git rev-parse --short HEAD), $(git show --shortstat --format= HEAD)"
