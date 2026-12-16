#!/bin/bash
# bash svod.sh [N=100] [поля…] — замер полей параллельно, таблица. Темп жеста людской: GEST=1.
N=${1:-100}; shift; F="${@:-sluchaj stena karusel spina kreposti snajpery}"; cd "$(dirname "$0")"; export GEST=${GEST:-1}; t=$(mktemp -d)
for f in $F; do for q in 0 1 2 3; do SEED0=$((q*1000)) node zamer.mjs $f $((N/4)) > $t/$f.$q & done; done; wait
cat $t/* | node -e '
const R=require("fs").readFileSync(0,"utf8").trim().split("\n").map(JSON.parse), M={};
for(const r of R){ const m=M[r.k]||(M[r.k]={n:0,w1:0,w2:0,dr:0,T:[],iskr:0,otsk:0,port:0,zalp:0,zOtsk:0,zPort:0,obhod:0,obhodHq:0}); for(const x in m) if(x==="T") m.T.push(...r.T); else m[x]+=r[x]; }
const p=x=>(100*x).toFixed(0)+"%";
console.log("поле | партий | сторона 1 | медиана, с | <15 с | ничьи | залпов с отскоком | через портал | искр-обходов в Ядро на партию");
for(const k in M){ const m=M[k]; m.T.sort((a,b)=>a-b); console.log([k,m.n,p((m.w1+m.dr/2)/m.n),m.T[m.n>>1],p(m.T.filter(x=>x<15).length/m.n),p(m.dr/m.n),p(m.zOtsk/m.zalp),p(m.zPort/m.zalp),(m.obhodHq/m.n).toFixed(1)].join(" | ")); }'
rm -rf $t
