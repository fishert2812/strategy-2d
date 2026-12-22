// drama.mjs имя=файл ... : мерила боя. ± 2σ бутстреп по сериям
import {readFileSync} from 'fs';
const but=(ks,f)=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const o=[];for(let i=0;i<200;i++)o.push(f(ks.flatMap(()=>ks[Math.floor(r()*ks.length)])));const m=o.reduce((a,b)=>a+b)/o.length;return 2*Math.sqrt(o.reduce((a,x)=>a+(x-m)**2,0)/o.length)};
export function prim(g){let sm=0,pr=null,mn=1,mxPosle=0,psm=0,pp=null,dno=1,vz=0;for(const r of g.sily){const q=r[1]/(r[1]+r[2]||1);if(r[0]>=6)mn=Math.min(mn,q);
 // смена лидера с порогом 3 % — не дрожание
 const w=q>.53?1:q<.47?2:0;if(w){if(pr&&w!==pr)sm++;pr=w}const v=r[3]>r[4]?1:r[3]<r[4]?2:0;if(v){if(pp&&v!==pp)psm++;pp=v}}
 const pob=g.itog===1;return{...g,pob:+pob,sm:+(sm>0),smn:sm,psm:+(psm>0),op:+(mn<=.40),razgr:+(pob&&sm===0&&mn>.45),bezn:+(!pob&&Math.max(...g.sily.filter(r=>r[0]>=6).map(r=>r[1]/(r[1]+r[2]||1)),0)<.5),nap:+(pob&&mn<=.42&&sm>0),dl:+(g.t>90),ne:+(g.itog===0)}}
const K=[['побед','pob'],['смена лидера','sm'],['смена по планетам','psm'],['опасный миг (доля<=.40)','op'],['победа из опасности','nap'],['разгром в пользу игрока','razgr'],['поражение без шанса','bezn'],['дольше 90с','dl'],['не кончилась','ne'],['испуг, % партий','isp'],['побед после испуга','_a'],['побед без испуга','_b']];
const N=process.argv.slice(2).map(a=>{const[i,f]=a.split('=');const z=f.split('+').flatMap(f=>readFileSync(f,'utf8').trim().split('\n').map(l=>prim(JSON.parse(l))));const m=new Map();for(const g of z)(m.get(g.s)||m.set(g.s,[]).get(g.s)).push(g);return{i,z,ks:[...m.values()]}});
const P=(s,n)=>String(s).padEnd(n);console.log(P('',28)+N.map(n=>P(n.i,14)).join(''));console.log(P('партий',28)+N.map(n=>P(n.z.length,14)).join(''));
const sr=k=>k==='_a'?z=>sr('pob')(z.filter(g=>g.isp)):k==='_b'?z=>sr('pob')(z.filter(g=>!g.isp)):z=>100*z.reduce((a,g)=>a+g[k],0)/z.length;
for(const[t,k]of K)console.log(P(t,28)+N.map(n=>P(sr(k)(n.z).toFixed(1)+'±'+but(n.ks,sr(k)).toFixed(1),14)).join(''));
const per=z=>{const a=z.filter(g=>!g.pop);return 100*a.filter(g=>g.pob).length/a.length},zast=z=>{const p=z.filter(g=>g.pop===3&&!g.pob).length,a=z.filter(g=>!g.pop).length;return 100*p/a},med=z=>{const a=z.map(g=>g.t).sort((a,b)=>a-b);return a[a.length>>1]},tri=z=>{const p=z.filter(g=>g.pop===2&&!g.pob).length,a=z.filter(g=>!g.pop).length;return 100*p/a};
for(const[t,f]of[['с первой попытки',per],['3 поражения подряд, % боёв',tri],['4 поражения подряд, % боёв',zast],['медиана с',med],['мера',z=>z.reduce((a,g)=>a+g.th,0)/z.length],['зеркало %',z=>100*z.filter(g=>g.zerk).length/z.length]])console.log(P(t,28)+N.map(n=>P(f(n.z).toFixed(1)+'±'+but(n.ks,f).toFixed(1),14)).join(''));
