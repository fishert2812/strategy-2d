import { play, cfg, STRAT } from './strat.mjs';
const [a,b,N=20,mod]=process.argv.slice(2); const P=cfg(Q=>{ if(mod){ for(const kv of mod.split(',')){ const [k,v]=kv.split('='); const p=k.split('.'); let o=Q; for(let i=0;i<p.length-1;i++)o=o[p[i]]; o[p.at(-1)]=JSON.parse(v);} } });
let w={0:0,1:0,2:0}, T=0, agg={}, kh=[0,0]; const n=+N;
for(let i=0;i<n;i++){ for(const sw of [0,1]){ const r=sw?play(1000+i,b,a,P):play(1000+i,a,b,P); const wa=r.itog===0?0:((r.itog===1)!==!!sw?1:2); w[wa]++; T+=r.t; kh[0]+=r.korHit[sw?2:1]; kh[1]+=r.korHit[sw?1:2];
  for(const [side,lab] of [[sw?2:1,'A'],[sw?1:2,'B']]) for(const [k,v] of Object.entries({...r.stats[side],...Object.fromEntries(Object.entries(r.ev[side]).filter(([k])=>['proshil','taran','zahvat','obhod','kamen','mimo'].includes(k)))})) agg[lab+'.'+k]=(agg[lab+'.'+k]||0)+v; } }
console.log(`${a} vs ${b} ${mod||''}: A ${w[1]} B ${w[2]} draw ${w[0]} / ${2*n}, avg t ${(T/2/n).toFixed(0)}s, korHit A ${kh[0]} B ${kh[1]}`); console.log('  ',JSON.stringify(Object.fromEntries(Object.entries(agg).map(([k,v])=>[k,+(v/2/n).toFixed(1)]))));
