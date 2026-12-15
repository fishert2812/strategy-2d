import { STRAT, play, cfg, SIM } from './duel.mjs';
const hy=Math.hypot;
const pol=(P,d)=>Math.ceil((Math.floor(d.n)-d.ochered.reduce((s,o)=>s+o.ost,0))*P.posyl.dolya);
const enemyHQ=(S,kto)=>S.doma.find(d=>d.tip==='hq'&&d.vlad&&d.vlad!==kto);
// rush: every ready planet with >=4 to spend fires at enemy HQ if visible
const rush=(S,P,kto,moi,ready)=>{ const h=enemyHQ(S,kto); if(!h)return null; return moi.filter(d=>ready(S,P,d)&&pol(P,d)>=4&&SIM.vidno(S,P,d,h)).map(d=>[d,h,'rush']); };
STRAT.rush={rb:'adapt',kor:true,custom:rush,only:true};
STRAT.rushveer={rb:'veer',kor:true,custom:rush,only:true};
// delayed rush: adapt for first T seconds, then rush
const later=T=>(S,P,kto,moi,ready)=>S.t<T?null:rush(S,P,kto,moi,ready);
STRAT.adapt_rush20={rb:'adapt',kor:true,custom:later(20)};
// waiter: never fire first except neutrals; vs enemy planets only via corridor answer or defense
const korAns=(S,P,kto,moi,ready)=>{ const out=[]; for(const c of S.doma){ if(!c.vlad||c.vlad===kto||!SIM.korOtkryt(P,c,S.t))continue; for(const d of moi){ if(!ready(S,P,d)||pol(P,d)<3)continue; const L=hy(c.x-d.x,c.y-d.y),ux=(c.x-d.x)/L,uy=(c.y-d.y)/L; const K=P.svob.koridor; if([0,Math.max(0,L-K.vhod-0.2)].some(a=>SIM.vKoridore(P,c,d.x+ux*a,d.y+uy*a,ux,uy)>=K.vhod)&&SIM.vidno(S,P,d,c)) out.push([d,c,'kor']); } } return out; };
STRAT.waiter={rb:'adapt',kor:true,custom:(S,P,kto,moi,ready,UM)=>{ const a=korAns(S,P,kto,moi,ready); if(a.length)return a; const h=UM.hod(S,P,kto,8,true,false); if(h&&(h.c.vlad===0||h.c.vlad===kto)) return h.ist.map(d=>[d,h.c,'w_'+h.vid]); return null; },only:true};
// counter: adapt plus always prefer corridor answers
STRAT.counter={rb:'adapt',kor:true,custom:korAns};
// greedy: neutrals only (no aggression) then rush after all neutrals gone
STRAT.greedy={rb:'adapt',kor:true,custom:(S,P,kto,moi,ready,UM)=>{ if(S.doma.some(d=>d.vlad===0)){ const h=UM.hod(S,P,kto,8,true,false); if(h&&h.c.vlad!==3-kto) return h.ist.map(d=>[d,h.c,'g']); return null;} return rush(S,P,kto,moi,ready); },only:true};
// hoarder: do nothing until t>T then rush all-in
STRAT.hoard30={rb:'igla',kor:true,custom:(S,P,kto,moi,ready)=>S.t<30?[]:rush(S,P,kto,moi,ready),only:true};
export { play, cfg, STRAT };
STRAT.slow={rb:'adapt',kor:true,gest:1.0};
STRAT.slow2={rb:'adapt',kor:true,gest:2.0};
STRAT.ruk1={rb:'adapt',kor:true,ruk:1};
STRAT.ruk2={rb:'adapt',kor:true,ruk:2};
