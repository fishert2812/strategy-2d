import { play, cfg, STRAT } from './strat.mjs';
const [a,b,N=20,mod]=process.argv.slice(2); const P=cfg(Q=>{ if(mod){ for(const kv of mod.split(',')){ const [k,v]=kv.split('='); const p=k.split('.'); let o=Q; for(let i=0;i<p.length-1;i++)o=o[p[i]]; o[p.at(-1)]=JSON.parse(v);} } });
let w={0:0,1:0,2:0},T=[],side={1:0,2:0},agg={}; const n=+N;
for(let i=0;i<n;i++) for(const sw of [0,1]){ const r=sw?play(1000+i,b,a,P):play(1000+i,a,b,P); if(r.itog)side[r.itog]++; const wa=r.itog===0?0:((r.itog===1)!==!!sw?1:2); w[wa]++; T.push(r.itog?r.t:999);
  for(const [sd,lab] of [[sw?2:1,'A'],[sw?1:2,'B']]) for(const [k,v] of Object.entries(r.stats[sd])) agg[lab+'.'+k]=(agg[lab+'.'+k]||0)+v; }
T.sort((x,y)=>x-y); const q=p=>T[Math.floor(p*(T.length-1))];
console.log(`${a} vs ${b} ${mod||''}: A ${w[1]} B ${w[2]} draw ${w[0]} /${2*n} | t p10 ${q(.1).toFixed(0)} med ${q(.5).toFixed(0)} p90 ${q(.9).toFixed(0)} | side1 ${side[1]} side2 ${side[2]}`);
console.log('   ',JSON.stringify(Object.fromEntries(Object.entries(agg).map(([k,v])=>[k,+(v/2/n).toFixed(1)]))));
