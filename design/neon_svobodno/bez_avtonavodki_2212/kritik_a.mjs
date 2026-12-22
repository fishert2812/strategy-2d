import fs from 'node:fs';const B='/home/user/strategy-2d/proby/neon/svobodno/';
const SIM=await import(B+'sim.js'),ZL=await import(B+'zalp.js'),PV=await import(B+'pricel.js'),{vybrat,primenit}=await import(B+'opyty.js');
const RAW=JSON.parse(fs.readFileSync(B+'neon.json')),POLYA=JSON.parse(fs.readFileSync(B+'test_svob_zalp_polya.json')).polya;
const cfg=v=>{const P=primenit(structuredClone(RAW),vybrat(RAW.opyty,{},v?'veter':null));if(P.rezh)P.rezh.vkl=false;delete P.rozhd;delete P.chervo;return P};
{const P=cfg(true);console.log('defaults shlang',P.svob.shlang.vkl,'brosok',P.svob.brosok.vkl,'ryad',P.svob.ryad.vkl,'pushka',JSON.stringify(P.doma.korobok&&P.doma.katushka),'sshibka',JSON.stringify(P.sshibka)?.slice(0,200),'veter',P.veter.sila,'bot razbros',P.svob.bot.razbros,'svoya',P.svob.svoya.veer_k,P.svob.svoya.pustota,'takt',!!P.takt);}
function pole(doma,P,n=1){const S=SIM.novayaPartiya(P,1,0),t={};for(const d of S.doma)t[d.tip]=d;S.doma=doma.map(p=>({...(t[p[3]]||S.doma[0]),id:p[0],x:p[1],y:p[2],tip:p[3],vlad:p[4],n:Math.max(p[5],10),ochered:[],plan:null,vystT:null,zar:0,kor:null}));S.kamni=[];S.portaly=[];S.zerkala=[];S.t=1;S.veter=n;S.itog=0;S.botT=1e9;return S}
const tip=Object.keys(RAW.doma).find(k=>k!=='hq');console.log('tip',tip);
// 1. real flight: straight + wind?
const D3=[[0,-2.5,-4,tip,1,20],[1,0,-4.5,tip,1,20],[2,2.5,-3.5,tip,1,20],[3,0.3,2,tip,2,60]];
const slot={centr:[0,0],'mimo .6':[.6,0],'mimo .9':[.9,0],'za cel 1.5':[0,1.5],'za cel 3':[0,3],'nedovel 1.5':[0,-1.5],'pusto (-3,1)':null};
for(const v of [0,1])for(const k in slot){const P=cfg(v),S=pole(D3,P);const f=slot[k]?{x:.3+slot[k][0],y:2+slot[k][1]}:{x:-3,y:1};const tk={...f,cel:-1,dom:null,rb:.05};
 const pred=[0,1,2].map(i=>{const q=ZL.tochka(S,P,[0,1,2],i,tk,.05);return [q===tk,ZL.kuda(S,P,S.doma[i],q).dom]});
 for(const i of [0,1,2])SIM.poslat(S,P,i,-1,false,ZL.tochka(S,P,[0,1,2],i,tk,.05));
 let maxd=0,maxu=0,N=0;const st=new Map();for(let s=0;s<400;s++){SIM.shag(S,P,1/60);for(const w of S.voiny){if(!w.sv||w.vlad!==1)continue;let q=st.get(w);if(!q){st.set(w,q={ux:w.ux,uy:w.uy,x:w.x,y:w.y,t:S.t});N++;continue}const dt=S.t-q.t,wx=(w.vet||0)*dt;maxu=Math.max(maxu,Math.hypot(w.ux-q.ux,w.uy-q.uy));maxd=Math.max(maxd,Math.abs((w.x-q.x-wx)*q.uy-(w.y-q.y)*q.ux))}}
 console.log(v?'wind':'calm',k.padEnd(13),'same',pred.every(p=>p[0]),'dom',pred.map(p=>p[1]).join(),'sparks',N,'dir change',maxu.toExponential(1),'off-line',maxd.toFixed(4))}
// 2. svoyaVPustote on real fields: finger offset by miss; how often a miss gets redirected to own planet and by how much angle
for(const v of [0,1]){const P=cfg(v);const c={};const A=(k,x)=>c[k]=(c[k]||0)+x;const ang=[];
 for(const F of POLYA)for(const n of v?[1,-1]:[1]){const S=pole(F.doma,P,n),Av=SIM.svAvtor(F.sv,P);Object.assign(S,Av);const my=S.doma.filter(d=>d.vlad===1),en=S.doma.filter(d=>d.vlad!==1);
 for(const a of my)for(const e of en)for(const s of [-1.2,-.9,0,.9,1.2]){const L=Math.hypot(e.x-a.x,e.y-a.y),x=e.x-(e.y-a.y)/L*s,y=e.y+(e.x-a.x)/L*s;const tk={x,y,cel:-1,dom:null};
  const m=PV.celPalca(S.doma,x,y,P.svob.magnit,P.svob.magnit_svoj,d=>SIM.rPop(P,d),P.svob.palec_zapas);A('n',1);if(m.dom&&m.dom.vlad===1){A('snapOwn',1);continue}
  const raw=SIM.luch(S,P,a,x,y,-1);if(raw.konec==='mimo')A('mimo',1);const q=SIM.svoyaVPustote(S,P,a,tk);if(q){A('redirOwn',1);let d=Math.abs(Math.atan2(q.y-a.y,q.x-a.x)-Math.atan2(y-a.y,x-a.x));if(d>Math.PI)d=2*Math.PI-d;ang.push(d*180/Math.PI)}}}
 ang.sort((p,q)=>p-q);console.log(v?'wind':'calm',JSON.stringify(c),'turn med',ang[ang.length>>1]?.toFixed(1),'max',ang.at(-1)?.toFixed(1))}
// 3. all own planets pointing at each finger position: fraction of volleys fully hitting target
for(const v of [0,1])for(const [nm,al,si] of [['centr',0,0],['mimo.3',0,.3],['mimo.6',0,.6],['za 1',1,0],['za 2',2,0],['nedo 1',-1,0]]){const P=cfg(v);let n=0,all=0,wn=0,wall=0,lead=0,sec=0;
 for(const F of POLYA)for(const w of v?[1,-1]:[1]){const S=pole(F.doma,P,w);const S0=pole(F.doma,cfg(0)),P0=cfg(0);for(const e of S.doma.filter(d=>d.vlad!==1)){const my=S.doma.filter(d=>d.vlad===1&&SIM.luch(S0,P0,d,e.x,e.y).dom===e.id);for(const a of my)for(const b of my){if(a===b)continue;const L=Math.hypot(e.x-a.x,e.y-a.y),ux=(e.x-a.x)/L,uy=(e.y-a.y)/L,tk={x:e.x+ux*al-uy*si,y:e.y+uy*al+ux*si,cel:-1,dom:null};const ka=ZL.kuda(S,P,a,tk).dom===e.id,kb=ZL.kuda(S,P,b,tk).dom===e.id;n++;if(ka){lead++;if(!kb)sec++}}}}
 console.log(v?'wind':'calm',nm,'pairs',n,'lead hit',(100*lead/n).toFixed(0)+'%','second misses | lead hit',(100*sec/lead).toFixed(1)+'%')}
// wind drift
{const P=cfg(1),S=pole(D3,P);for(const a of S.doma.slice(0,3)){const q=SIM.pricel(S,P,a,S.doma[3]);console.log('needed upwind shift',a.id,(q.x-.3).toFixed(2))}
 // best single finger window for all three, wind
 for(const v of [0,1]){const P=cfg(v),S=pole(D3,P);let w=[];for(let x=-3;x<=3;x+=.05){if([0,1,2].every(i=>ZL.kuda(S,P,S.doma[i],{x,y:2,cel:-1,dom:null}).dom===3))w.push(x)}console.log('window all three wind',v,w[0]?.toFixed(2),w.at(-1)?.toFixed(2))}}
// long distances shift
{const P=cfg(1);for(const d of [3,5,8,11]){const S=pole([[0,0,-6,tip,1,20],[1,0,-6+d,tip,2,20]],P);const q=SIM.pricel(S,P,S.doma[0],S.doma[1]);console.log('dist',d,'shift',(q.x).toFixed(2),'centre hits',SIM.luch(S,P,S.doma[0],0,-6+d).dom===1)}}
