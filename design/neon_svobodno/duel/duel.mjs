import { readFileSync } from 'node:fs';
const B=new URL('../../../proby/neon/svobodno/', import.meta.url).pathname;
export const SIM = await import(B+'sim.js'); const { novayaPartiya, shag, poslat, pricel, luch, rPop, kamenXY, vidno, gotova, botFokus } = await import(B+'sim.js');
const { vybrat, primenit } = await import(B+'opyty.js');
const UM = await import(B+'um.js');
const RAW = JSON.parse(readFileSync(B+'neon.json'));
export function cfg(f){ const P=primenit(structuredClone(RAW), vybrat(RAW.opyty,JSON.parse(process.env.GALKI||'{}'),null)); if(P.rezh)P.rezh.vkl=false; delete P.rozhd; delete P.chervo; if(f)f(P); return P; }
const hyp=Math.hypot;
// rng for jitter independent per side
function rg(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
// strategy options: rb: 'veer'|'igla'|'adapt'|'bot'; kor: bool (aware); shajba: bool; prosh: bool; ruk: sources per gesture; jit: hand jitter
export const STRAT = {
  veer:    { rb:'veer', kor:true },
  igla:    { rb:'igla', kor:true },
  adapt:   { rb:'adapt', kor:true },
  igla_nokor: { rb:'igla', kor:false },
  adapt_nokor:{ rb:'adapt', kor:false },
  shajba:  { rb:'adapt', kor:true, shajba:true },
  prosh:   { rb:'adapt', kor:true, prosh:true },
  vse:     { rb:'adapt', kor:true, shajba:true, prosh:true },
  bot:     { rb:'bot', kor:true, gest:0 },
  passiv:  { rb:'adapt', kor:true, tolkoSvoi:true },
};
// телеграф (um.js → chitat): пока сторона держит палец, её прицел виден другой — S.teleg[кто] как на экране; читают только стратегии с chit
function teleg(S,P){ const F=P.svob.fokus, T={}; for(const o of OTL){ if(o.S!==S||!o.d.vlad||T[o.d.vlad])continue; const s=S.t-o.t0; T[o.d.vlad]={ist:OTL.filter(q=>q.S===S&&q.t0===o.t0&&q.d.vlad===o.d.vlad).map(q=>q.d.id),cel:o.q.cel,x:o.q.x,y:o.q.y,rb:Math.max(o.q.rb,F.veer-(F.veer-F.igla)*Math.min(1,s/F.s)),s}; } return T; }
STRAT.chit={rb:'adapt',kor:true,chit:true}; STRAT.skryt={rb:'veer',kor:true,chit:true};
const GEST=+(process.env.GEST||0.35), JIT=0.02;
function rbFor(P,st,d,tx,ty){ const F=P.svob.fokus; if(st.rb==='veer')return [F.veer,0]; if(st.rb==='igla')return [F.igla,F.s]; if(st.rb==='bot'){ const f=botFokus(P,d,{x:tx,y:ty}); return [f.rb??0,f.derzhat]; }
  const L=hyp(tx-d.x,ty-d.y)||1, need=Math.max(F.igla,Math.min(F.veer,0.55/L)); return [need, F.s*(F.veer-need)/(F.veer-F.igla)]; }
const ready=(S,P,d)=>gotova(S,P,d)&&!d.plan;
const OTL=[]; // удержание перед выстрелом: залп уходит, когда палец отпущен (rb сужается hold секунд)
function fire(S,P,st,r,d,tx,ty,cel,stats,kind){ const [rb,hold]=rbFor(P,st,d,tx,ty); const L=hyp(tx-d.x,ty-d.y)||1, j=(r()*2-1)*JIT*(st.rb==='bot'?0:1);
  const x=tx-(ty-d.y)/L*j*L*0.0+(-(ty-d.y))*j, y=ty+(tx-d.x)*j; if(hold>0){ OTL.push({S,at:S.t+hold,t0:S.t,d,q:{x,y,cel,rb},stats,kind}); return hold; } PEND.push(()=>{ if(!d.vlad||S.itog)return; const n=poslat(S,P,d.id,-1,false,{x,y,cel,rb}); if(n||d.plan){stats[kind]=(stats[kind]||0)+1;} }); return hold; }
const PEND=[]; // ходы обеих сторон такта решаются по одному и тому же состоянию, исполняются после (иначе вторая сторона видит свежий залп первой — перекос сторон, критик круга 4)
function shajbaMove(S,P,kto,moi){ const H=P.svob.shajba; let best=null; for(const d of moi){ if(!ready(S,P,d))continue; const k=UM.polovina(P,d); if(k<4)continue;
  for(const ka of S.kamni||[]){ if(ka.R)continue; const L=hyp(ka.cx-d.x,ka.cy-d.y),ux=(ka.cx-d.x)/L,uy=(ka.cy-d.y)/L; const q=luch(S,P,d,ka.cx,ka.cy,-1); if(q.konec!=='kamen')continue;
    const v0=k*H.imp; const dist=(v0-H.v_stop)/H.trenie;
    for(const c of S.doma){ if(c.vlad===kto||c.tip==='hq')continue; const px=c.x-ka.cx,py=c.y-ka.cy,s=px*ux+py*uy; if(s<=0)continue; const perp=Math.abs(px*uy-py*ux); if(perp>rPop(P,c)+ka.r)continue; const reach=s-rPop(P,c)-ka.r; if(reach>dist)continue;
      const vI=v0-H.trenie*reach, dmg=Math.min(c.n,H.taran_max,Math.ceil(vI*H.taran_k)); const val=dmg/k*(c.vlad?1.3:1); if(val>0.6&&(!best||val>best.val))best={d,ka,c,val,dmg}; } } }
  return best; }
function proshMove(S,P,kto,moi){ let best=null; const G=P.svob.proshivka.garnizon;
  for(const d of moi){ if(!ready(S,P,d))continue; const k=UM.polovina(P,d); if(k<6)continue;
    for(const c of S.doma){ if(c.vlad===kto||c.tip==='hq')continue; const L=hyp(c.x-d.x,c.y-d.y); const q=luch(S,P,d,c.x,c.y,-1); if(q.dom!==c.id)continue;
      for(const e of S.doma){ if(e===c||e.vlad===kto||e===d)continue; // line d->e passing through c?
        const ex=e.x-d.x,ey=e.y-d.y,Le=hyp(ex,ey); if(Le<=L)continue; const ux=ex/Le,uy=ey/Le, perp=Math.abs((c.x-d.x)*uy-(c.y-d.y)*ux); if(perp>rPop(P,c)*0.9)continue;
        const q2=luch(S,P,d,e.x,e.y,-1); if(q2.dom!==c.id)continue; const br=e.tip==='hq'?P.doma.hq.bronya:1;
        const ost=k-(c.n+1)-G; if(ost<=0)continue; const take2=ost>e.n*br+1; const val=(take2?(e.tip==='hq'?100:2):1+ost/(e.n*br+1)*0.5);
        if(!best||val>best.val)best={d,c,e,val,take2}; } } }
  return best&&best.val>=+(process.env.PV||1.6)?best:null; }
export function play(seed,s1,s2,P,Tmax=+(process.env.TMAX||240)){ const S=novayaPartiya(P,seed); S.botT=1e9; const st={1:STRAT[s1],2:STRAT[s2]}, busy={1:0.3,2:0.3}, r={1:rg(seed*7+1),2:rg(seed*13+2)};
  const Pnk=cfg(Q=>{Q.svob.koridor.vkl=false;}); const stats={1:{},2:{}}; const ev={1:{},2:{}}; const posl=new Map(); const korHit={1:0,2:0}, hits={1:0,2:0};
  const dt=1/30; OTL.length=0; PEND.length=0; while(!S.itog&&S.t<Tmax){ shag(S,P,dt); if(P.__nabl)P.__nabl(S); if(!S.snap)S.snap={}; for(const tt of [10,20,30]) if(S.snap[tt]==null&&S.t>=tt) S.snap[tt]=[1,2].map(k=>S.doma.filter(d=>d.vlad===k).reduce((a,d)=>a+d.n,0)+S.voiny.filter(w=>w.vlad===k).length); const fr=Math.round(S.t*30)&1; OTL.sort((a,b)=>(a.d.vlad===1)!==(b.d.vlad===1)?((a.d.vlad===1)!==!fr?-1:1):0); for(let i=OTL.length-1;i>=0;i--){ const o=OTL[i]; if(o.S!==S||o.at>S.t)continue; OTL.splice(i,1); if(o.d.vlad&&!S.itog){ const n=poslat(S,P,o.d.id,-1,false,o.q); if(n||o.d.plan)o.stats[o.kind]=(o.stats[o.kind]||0)+1; } }
    S.teleg=teleg(S,P); for(const e of S.sob){ const v=e.vlad; if(v&&ev[v]){ev[v][e.tip]=(ev[v][e.tip]||0)+1;} } S.sob.length=0;
    // track corridor-boosted sparks
    const zh=new Set(); for(const w of S.voiny){ zh.add(w.id); posl.set(w.id,[w.kor,w.vlad]); } for(const [id,[k,v]] of posl) if(!zh.has(id)){ if(k>=0)korHit[v]++; posl.delete(id);} 
    for(const kto of (process.env.KORD==="21"?[2,1]:[1,2])){ busy[kto]-=dt; if(busy[kto]>0||S.itog)continue; const s=st[kto]; const moi=S.doma.filter(d=>d.vlad===kto); let hold=null;
      if(s.prosh){ const m=proshMove(S,P,kto,moi); if(m){ hold=fire(S,P,s,r[kto],m.d,m.e.x,m.e.y,-1,stats[kto],'prosh'); } }
      if(hold==null&&s.custom){ const m=s.custom(S,P,kto,moi,ready,UM); if(m&&m.length){ let mh=0; for(const [d,c,kind] of m){ if(!ready(S,P,d))continue; const t=pricel(S,P,d,c); if(!t)continue; mh=Math.max(mh,fire(S,P,s,r[kto],d,t.x,t.y,t.cel,stats[kto],kind||'custom')); } hold=mh; } else if(s.only) hold=-0.0001; } if(hold===-0.0001){ busy[kto]=0.2; continue; }
      if(hold==null&&s.shajba){ const m=shajbaMove(S,P,kto,moi); if(m){ hold=fire(S,P,s,r[kto],m.d,m.ka.cx,m.ka.cy,-1,stats[kto],'shajba'); } }
      if(hold==null){ const Dv=s.kor?P:Pnk; let h=UM.hod(S,Dv,kto,s.ruk||8,false,!!s.tolkoSvoi,!!s.chit); if(!h&&!s.tolkoSvoi){ const hq=S.doma.find(d=>d.tip==='hq'&&d.vlad&&d.vlad!==kto); const ist=moi.filter(d=>ready(S,P,d)&&d.n>=12&&vidno(S,P,d,hq)); const sum=ist.reduce((a,d)=>a+UM.polovina(P,d),0); if(ist.length&&sum>hq.n*1.2) h={c:hq,ist,vid:'dobiv'}; } if(h){ let mh=0; for(const d of h.ist){ if(!ready(S,P,d))continue; const t=pricel(S,P,d,h.c); if(!t)continue; mh=Math.max(mh,fire(S,P,s,r[kto],d,t.x,t.y,t.cel,stats[kto],'um_'+h.vid)); } hold=mh; } }
      busy[kto]=hold==null?0.2:(s.gest??GEST)+hold; }
    const pd=PEND.splice(0); for(const f of pd)f();
  }
  if(process.env.DBG){ const kto=S.doma.filter(d=>d.vlad===1).length>2?1:2; console.log("t",S.t.toFixed(0),"doma",JSON.stringify(S.doma.map(d=>[d.id,d.tip[0],d.vlad,Math.round(d.n),+d.x.toFixed(1),+d.y.toFixed(1)]))); console.log("kamni",JSON.stringify(S.kamni.map(k=>[+k.cx.toFixed(1),+k.cy.toFixed(1),k.R?+k.R.toFixed(1):0,+k.r.toFixed(2)]))); console.log("hod",JSON.stringify((h=>h&&{c:h.c.id,vid:h.vid,ist:h.ist.map(d=>d.id)})(UM.hod(S,P,kto,3)))); console.log("ev", JSON.stringify(ev)); }
  return { snap:S.snap, itog:S.itog, t:S.t, stats, ev, korHit, sila:[1,2].map(k=>S.doma.filter(d=>d.vlad===k).reduce((a,d)=>a+d.n,0)), pl:[1,2].map(k=>S.doma.filter(d=>d.vlad===k).length) };
}
