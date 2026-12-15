import { play, cfg } from './strat.mjs';
const [a,b,N=20,mod]=process.argv.slice(2); const P=cfg(Q=>{ if(mod){ for(const kv of mod.split(',')){ const [k,v]=kv.split('='); const p=k.split('.'); let o=Q; for(let i=0;i<p.length-1;i++)o=o[p[i]]; o[p.at(-1)]=JSON.parse(v);} } });
const res={10:[0,0],20:[0,0],30:[0,0]}; let T=[],dr=0,n=0;
for(let i=0;i<+N;i++) for(const sw of [0,1]){ const r=sw?play(2000+i,b,a,P):play(2000+i,a,b,P); n++; T.push(r.itog?r.t:999); if(!r.itog){dr++;continue;}
 for(const tt of [10,20,30]){ const s=r.snap[tt]; if(!s||r.t<tt+1)continue; const lead=s[0]>s[1]*1.15?1:s[1]>s[0]*1.15?2:0; if(!lead)continue; res[tt][1]++; if(lead===r.itog)res[tt][0]++; } }
T.sort((x,y)=>x-y); const q=p=>T[Math.floor(p*(T.length-1))];
console.log(`${a} vs ${b} ${mod||''} GEST ${process.env.GEST||0.35}: draws ${dr}/${n}, t p10 ${q(.1).toFixed(0)} med ${q(.5).toFixed(0)} p90 ${q(.9).toFixed(0)}; leader(>15%) wins: @10 ${res[10]} @20 ${res[20]} @30 ${res[30]}`);
