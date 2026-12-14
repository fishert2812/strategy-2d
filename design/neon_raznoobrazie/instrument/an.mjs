import fs from 'fs';
const dir=process.argv[2];
const L=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(dir+'/'+f))).sort((a,b)=>a.t-b.t);
const pct=(a,b)=>b?Math.round(100*a/b)+' %':'-';
const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[a.length>>1]:0};
console.log('всего',L.length,'с логом',L.filter(x=>x.log).length);
const ist={};L.forEach(x=>{const k=x.log?.meta?.ist||'нет лога';ist[k]=(ist[k]||0)+1});console.log('источник',ist);
const D=L.filter(x=>x.log);
const P=D.filter(x=>x.log.meta.ist==='pohod');
console.log('поход с логом',P.length);
const z={};P.forEach(x=>{const k=x.log.meta.zakon||'нет';z[k]=(z[k]||0)+1});console.log('закон в походе',z);
const c={};P.forEach(x=>{const k=x.log.meta.cel?JSON.stringify(x.log.meta.cel).slice(0,40):'нет';c[k]=(c[k]||0)+1});console.log('цель',c);
const v={};P.forEach(x=>{const k=x.log.meta.variant;v[k]=(v[k]||0)+1});console.log('вариант',v);
const W=P.filter(x=>x.itog===1);
console.log('побед',W.length,'пораж',P.filter(x=>x.itog===0&&!x.brosil).length,'бросил',P.filter(x=>x.brosil).length,'itog vals',[...new Set(P.map(x=>x.itog+'/'+x.brosil))]);
const dl=W.map(x=>x.dlit);
console.log('длина побед: медиана',med(dl),' <20с',pct(dl.filter(d=>d<20).length,dl.length),' <30с',pct(dl.filter(d=>d<30).length,dl.length),' <45',pct(dl.filter(d=>d<45).length,dl.length),' >60',pct(dl.filter(d=>d>60).length,dl.length));
console.log('победы, где ни разу не отстал (dolMin>=0.45):',pct(W.filter(x=>x.log.itog.dolMin>=0.45).length,W.length));
console.log('победы без потери планеты:',pct(W.filter(x=>x.log.itog.poteryano===0).length,W.length));
console.log('касаний в победе медиана',med(W.map(x=>x.kasaniy)),'захватов медиана',med(W.map(x=>x.log.itog.zahvatov)),'пауза ср медиана',med(W.map(x=>x.log.itog.pauzaSr)));
// брошенные
const B=D.filter(x=>x.brosil);
console.log('брошено: длина медиана',med(B.map(x=>x.dlit)),' <10с',pct(B.filter(x=>x.dlit<10).length,B.length),'доля сил мин медиана',med(B.map(x=>x.log.itog.dolMin)), 'ur',B.map(x=>x.ur+':'+x.dlit).join(' '));
// виды планет на поле
const vid={};let n=0;P.forEach(x=>{const p=x.log.pole;if(!Array.isArray(p))return;n++;const s=new Set(p.map(q=>Array.isArray(q)?q[3]??q[4]:q.vid));s.forEach(k=>vid[k]=(vid[k]||0)+1)});
console.log('pole sample',JSON.stringify(P[5].log.pole).slice(0,400));
console.log('hody sample',JSON.stringify(P[5].log.hody).slice(0,300));
console.log('sob sample',JSON.stringify(P[5].log.sob).slice(0,400));
console.log('meta sample',JSON.stringify(P[5].log.meta).slice(0,900));
// сессии
let ses=[],cur=[L[0]];for(let i=1;i<L.length;i++){if(L[i].t-L[i-1].t>20*60e3){ses.push(cur);cur=[]}cur.push(L[i])}ses.push(cur);
console.log('сессий',ses.length,ses.map(s=>new Date(s[0].t+8*3600e3).toISOString().slice(5,16)+' '+s.length+'п '+Math.round((s.at(-1).t-s[0].t)/60e3)+'мин '+s[0].ur+'→'+s.at(-1).ur).join(' | '));
