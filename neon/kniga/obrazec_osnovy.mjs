// Образец основы сети (tehdok.md 4.2), все шаги 1–9. Порядок вызовов генератора — часть спецификации.
// Копия образца /mnt/project-files/neon/tehdok1012/proba_osnovy.mjs без печати: test_osnova.mjs сверяет с ним zvezdy.js → osnova().
const O={semya:1012,R:900,r_straz:240,ugol:[90,148,231,295,27],dlina:[1,0.86,0.95,0.8,0.9],
 forma:[{tip:'most',a:0.05,sgustok:0,drozh:0},{tip:'most',a:0.1,sgustok:0.6,drozh:0},{tip:'duga',a:0.18,sgustok:0,drozh:0},{tip:'spiral',spiral_gr:40,a:0,sgustok:0,drozh:0},{tip:'zigzag',a:0.07,sgustok:0,drozh:0.25}],
 blok_zazor:1.6,vetka_p:[0.1,0.35,0.2,0.15,0.3],vetka_dl:0.6,r_razbros:[0.8,1.25],min_zazor:22};
export function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function osnova(O){
 const rnd=mulberry32(O.semya), rad=g=>g*Math.PI/180, vetvi=[];
 for(let q=0;q<5;q++){ // ветви по порядку секторов 1..5
  const f=O.forma[q], ra=O.R*O.dlina[q], A=[ra*Math.cos(rad(O.ugol[q])),ra*Math.sin(rad(O.ugol[q]))];
  const ub=O.ugol[q]+(f.tip==='spiral'?f.spiral_gr:0), B=[O.r_straz*Math.cos(rad(ub)),O.r_straz*Math.sin(rad(ub))];
  // шаг 3: 15 шагов между 16 точками; вызовы rnd() — 15 штук (сгусток), по одному на шаг перед точкой 2..16
  const sh=[]; for(let j=1;j<=15;j++){ const g=rnd(); let d=(j%5===0)?O.blok_zazor:1; if(j%5!==0 && j<15 && f.sgustok>0 && g<f.sgustok) d=0.5; sh.push(d);} 
  const tot=sh.reduce((a,b)=>a+b,0); const ts=[0]; let acc=0; for(const d of sh){acc+=d; ts.push(acc/tot);} 
  // шаг 5: 15 вызовов rnd() — шаги «most»; затем 16 вызовов — «zigzag» (вызываются у всех видов, чтобы порядок не зависел от вида)
  const w=[0]; for(let j=1;j<=15;j++) w.push(w[j-1]+rnd()*2-1);
  let fm=ts.map((t,i)=>w[i]-t*w[15]); const mx=Math.max(...fm.map(Math.abs))||1; fm=fm.map(x=>x/mx);
  const zz=ts.map((t,i)=>(i%2?1:-1)*(0.6+0.4*rnd()));
  const L=Math.hypot(B[0]-A[0],B[1]-A[1]), n=[-(B[1]-A[1])/L,(B[0]-A[0])/L];
  const pts=ts.map((t,i)=>{ if(f.tip==='spiral'){const rr=ra+(O.r_straz-ra)*t,u=rad(O.ugol[q]+f.spiral_gr*t);return{x:rr*Math.cos(u),y:rr*Math.sin(u)};}
   let ff=f.tip==='most'?fm[i]:f.tip==='duga'?Math.sin(Math.PI*t):zz[i]; if(i===0||i===15) ff=0; // шаг 6
   const d=f.a*L*ff; return {x:A[0]+(B[0]-A[0])*t+n[0]*d, y:A[1]+(B[1]-A[1])*t+n[1]*d}; });
  // шаг 7: 15 вызовов — размер звезды, затем 15 — дрожь (у всех видов)
  for(let i=0;i<15;i++){ pts[i].k=O.r_razbros[0]+(O.r_razbros[1]-O.r_razbros[0])*rnd(); }
  for(let i=0;i<15;i++){ const g=rnd(); if(f.drozh>0) pts[i].k*=1+f.drozh*(2*g-1); }
  // шаг 8: 15 вызовов — отросток; наружу = по нормали в сторону от Сердца
  for(let i=0;i<15;i++){ if(rnd()<O.vetka_p[q]) pts[i].otr=true; }
  pts[15].straz=true; vetvi.push(pts);
 }
 return vetvi;
}
