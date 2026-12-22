// Замер 22.12: залп двух планет на полях из писем Романа. «palec» — обе бьют в точку пальца, «seychas» — zalp.js → tochka. Запуск: node <этот файл> <папка писем (ветка logi)>
import fs from 'node:fs';
const B=new URL('../../../proby/neon/svobodno/',import.meta.url).pathname;const SIM=await import(B+'sim.js'),ZL=await import(B+'zalp.js'),{vybrat,primenit}=await import(B+'opyty.js');const RAW=JSON.parse(fs.readFileSync(B+'neon.json'));
function cfg(p,v){const P=primenit(structuredClone(RAW),vybrat(RAW.opyty,{},null));if(P.rezh)P.rezh.vkl=false;delete P.rozhd;delete P.chervo;P.svob.shlang.vkl=false;P.svob.brosok.vkl=false;if(v){P.veter=structuredClone(RAW.veter);P.veter.sila*=P.svob.veter_k??1}else delete P.veter;if(p.zakon==='popkorn')P.popkorn=structuredClone(RAW.popkorn);return P}
function pole(p,P){const S=SIM.novayaPartiya(P,1,0),t={};for(const d of S.doma)t[d.tip]=d;S.doma=p.log.pole.filter(q=>q.length<8).map(q=>({...(t[q[3]]||S.doma[0]),id:q[0],x:q[1],y:q[2],tip:q[3],vlad:q[4],n:q[5],ochered:[],plan:null,vystT:null,zar:0,kor:null}));S.t=1;S.veter=1;S.kamni=[];return S}
const kuda=(S,P,d,q)=>{q=SIM.svoyaVPustote(S,P,d,q)||q;return SIM.luch(S,P,d,q.x,q.y,q.cel??-1).dom};
const D=(process.argv[2]||'/tmp/logi2/av4q9etw')+'/';let n=0;const R={};
const add=(k,par,raz)=>{const r=R[k]||(R[k]=[0,0]);r[0]+=par;r[1]+=raz};
for(const f of fs.readdirSync(D).filter(f=>/^\d+\.json$/.test(f))){let p;try{p=JSON.parse(fs.readFileSync(D+f))}catch{continue}if(p.proba!=='svobodno'||!p.log||p.log.meta.vdvoem)continue;n++;
 for(const v of [0,1]){const P=cfg(p,v),S=pole(p,P),P0=cfg(p,0),S0=pole(p,P0);const moi=S.doma.filter(d=>d.vlad===1),ch=S.doma.filter(d=>d.vlad!==1);
 for(const a of moi)for(const b of moi)if(a!==b)for(const c of ch){if(SIM.luch(S0,P0,b,c.x,c.y,-1).dom!==c.id)continue;
  const pr=SIM.pricel(S,P,a,c),L=Math.hypot(c.x-a.x,c.y-a.y),ux=(c.x-a.x)/L,uy=(c.y-a.y)/L;
  const mid=pr&&SIM.pricel(S,P,b,c);
  const T={centr:{x:c.x,y:c.y},popravka:pr&&{x:pr.x,y:pr.y},srednyaya:mid&&{x:(pr.x+mid.x)/2,y:pr.y},bok03:{x:c.x-uy*.3,y:c.y+ux*.3},nedolet15:{x:c.x-ux*1.5,y:c.y-uy*1.5}};
  for(const k in T){if(!T[k])continue;const tk={...T[k],cel:-1,dom:null,rb:.14};const da=kuda(S,P,a,tk),db=kuda(S,P,b,tk);
   const key=(v?'veter ':'bez   ')+k;add(key+' | obe v cel',1,da===c.id&&db===c.id?1:0);
   if(da===c.id)add(key+' | palec: ved. popala, vtoraya mimo',1,db!==c.id?1:0);
   if(da===c.id){const tb=ZL.tochka(S,P,[a.id,b.id],b.id,tk);if(tb)add(key+' | seychas: to zhe',1,kuda(S,P,b,tb)!==c.id?1:0)}
  }}}}
console.log('pisem',n);for(const k of Object.keys(R).sort())console.log(k.padEnd(58),R[k][1]+'/'+R[k][0],(100*R[k][1]/R[k][0]).toFixed(1)+'%');
