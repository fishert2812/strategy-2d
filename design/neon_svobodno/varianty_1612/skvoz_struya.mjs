import { readFileSync } from 'node:fs';
// Ошибка «Шланга»: струя в свою планету летит по прямой сквозь чужую планету на пути и бьёт её без перезарядки (main.js svTochka при отсутствии пути pricel берёт прямую точку пальца).
// node skvoz_struya.mjs — Ядро (0,−5.6) льёт в свою (0,2.4), между ними чужая (0,−3.4) с 8 искрами.
const B=new URL('../../../proby/neon/svobodno/', import.meta.url).pathname;
const { novayaPartiya, shag, poslat, gotova } = await import(B+'sim.js'); const { vybrat, primenit } = await import(B+'opyty.js');
const RAW = JSON.parse(readFileSync(B+'neon.json'));
const cfg = r => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, r, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; delete P.cep; delete P.kombo; delete P.veter; return P; };
const POLE = { doma: [[0, -3.4, 'korzina', 3, 0, 0], [0, 2.4, 'korzina', 14, 0, 0]] };
for (const r of [{}, {sv_shlang:'vkl'}]) { const P = cfg(r); const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = [];
 S.doma[2].x=0; S.doma[2].vlad=2; S.doma[2].n=8; S.doma[3].x=0; S.doma[3].vlad=1; S.doma[3].n=5; S.doma[0].n=40;
 let ush=0, ud=0; const t0=S.doma[0].vystT;
 for (let i=0;i<5*30;i++){ if(i<3*30 && i%4===0) ush+=poslat(S,P,0,-1,false,{x:0,y:2.4,cel:3,struya:true}); shag(S,P,1/30); for(const e of S.sob) if(e.dom===2 && e.vlad===1 && ['udar','zahvat'].includes(e.tip)) ud++; S.sob.length=0; }
 console.log(JSON.stringify(r), 'ушло', ush, 'ударов в чужую на пути', ud, 'чужая теперь', S.doma[2].vlad, S.doma[2].n.toFixed(1), 'перезарядка Ядра тронута', S.doma[0].vystT!==t0); }
