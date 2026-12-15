#!/bin/bash
# Цели дуэли (задание сборщика 16.12): counter против adapt, партии < 8 с, ни одна чистая стратегия не выше 60 %, отыгрыш к 20 с, медиана при людском темпе.
# bash cel.sh [N=30] [моды через para.mjs, через ;]. Темп жеста — GEST (по умолчанию 1 с).
N=${1:-30}; M=$2; cd "$(dirname "$0")"; export GEST=${GEST:-1}; t=$(mktemp -d)
S="${STRATS:-igla veer adapt rush rushveer counter chit skryt}"; for a in $S; do for b in $S; do [[ "$a" < "$b" ]] || continue; node para.mjs $a $b $N $M > $t/$a.$b & done; done; wait
cat $t/* | node -e '
const R=require("fs").readFileSync(0,"utf8").trim().split("\n").map(JSON.parse), sc={}, n={}; let T=[],lead=0,ot=0;
for(const r of R){ for(const [s,w] of [[r.a,r.wa],[r.b,r.wb]]){ sc[s]=(sc[s]||0)+w+r.dr/2; n[s]=(n[s]||0)+r.wa+r.wb+r.dr; } T.push(...r.T); lead+=r.lead20; ot+=r.otyg20; }
const ca=R.find(r=>r.a==="adapt"&&r.b==="counter"); T.sort((x,y)=>x-y); const p=x=>Math.round(100*x);
console.log("counter против adapt:",p((ca.wb+ca.dr/2)/(ca.wa+ca.wb+ca.dr))+"%  (цель ≥50)");
const ch=R.find(r=>r.a==="adapt"&&r.b==="chit"); if(ch) console.log("chit (читает телеграф) против adapt:",p((ch.wb+ch.dr/2)/(ch.wa+ch.wb+ch.dr))+"%  (цель ≥50)");
console.log("партий < 8 с:",p(T.filter(x=>x<8).length/T.length)+"%  (цель ≤3)");
console.log("доля побед против остальных:",Object.keys(sc).map(s=>s+" "+p(sc[s]/n[s])+"%").join(", "),"(цель ≤60)");
console.log("отыгрыш после отставания 15% к 20 с:",p(ot/lead)+"% из",lead," (цель 30–45)");
console.log("медиана партии:",T[T.length>>1],"с, ничьих (240 с):",T.filter(x=>x>=999).length,"из",T.length,"(цель 30–70)");'
[ -n "$PARY" ] && for f in $t/*; do cat $f | node -e 'const r=JSON.parse(require("fs").readFileSync(0,"utf8"));console.log(r.a,r.wa,":",r.wb,r.b,"ничьих",r.dr)'; done
rm -rf $t
