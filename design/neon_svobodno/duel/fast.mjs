import { play, cfg } from './strat.mjs';
const [a,b,N=20,mod]=process.argv.slice(2); const P=cfg(Q=>{ if(mod){ for(const kv of mod.split(',')){ const [k,v]=kv.split('='); const p=k.split('.'); let o=Q; for(let i=0;i<p.length-1;i++)o=o[p[i]]; o[p.at(-1)]=JSON.parse(v);} } });
let fast=0,fastA=0,n=0;
for(let i=0;i<+N;i++) for(const sw of [0,1]){ const r=sw?play(1000+i,b,a,P):play(1000+i,a,b,P); n++; if(r.itog&&r.t<8){fast++; const wa=(r.itog===1)!==!!sw; if(wa)fastA++; if(fast<4)console.log('seed',1000+i,'sw',sw,'t',r.t.toFixed(1),'winner',wa?a:b, JSON.stringify(r.stats)); } }
console.log(`${a} vs ${b} ${mod||''}: games<8s ${fast}/${n}, A won ${fastA}`);
