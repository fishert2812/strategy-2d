// Одна пара стратегий: N посевов × 2 стороны, итог JSON строкой (для cel.sh). node para.mjs A B N [моды svob.x=1,...]
import { play, cfg } from './strat.mjs';
const [a,b,N=30,mod]=process.argv.slice(2); const P=cfg(Q=>{ if(mod){ for(const kv of mod.split(';')){ const [k,v]=kv.split('='); const p=k.split('.'); let o=Q; for(let i=0;i<p.length-1;i++)o=o[p[i]]??=({}); o[p.at(-1)]=JSON.parse(v);} } });
const out={a,b,wa:0,wb:0,dr:0,T:[],lead20:0,otyg20:0};
for(let i=0;i<+N;i++) for(const sw of [0,1]){ const r=sw?play(3000+i,b,a,P):play(3000+i,a,b,P); const wa=r.itog===0?0:((r.itog===1)!==!!sw?1:2);
  if(wa===1)out.wa++; else if(wa===2)out.wb++; else out.dr++; out.T.push(r.itog?+r.t.toFixed(1):999);
  const s=r.snap&&r.snap[20]; if(r.itog&&s&&r.t>=21){ const lead=s[0]>s[1]*1.15?1:s[1]>s[0]*1.15?2:0; if(lead){ out.lead20++; if(lead!==r.itog)out.otyg20++; } } }
console.log(JSON.stringify(out));
