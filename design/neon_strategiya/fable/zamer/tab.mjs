import { readFileSync } from 'node:fs';
const G={};for(const f of process.argv.slice(2))for(const l of readFileSync(f,"utf8").split("\n")){if(!l)continue;const o=JSON.parse(l);const k=o.cfg;G[k]=G[k]||{};(G[k][o.a+"-"+o.b]=G[k][o.a+"-"+o.b]||[]).push(o)}
const pc=g=>g?(100*g.reduce((s,o)=>s+(o.pob==="a"?1:o.pob===0?.5:0),0)/g.length).toFixed(0):"-";const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
const pary=[...new Set(Object.values(G).flatMap(g=>Object.keys(g)))];
console.log("cfg".padEnd(26),pary.map(p=>p.padStart(8)).join(""),"  длина смен >180 жест/мин n");
for(const k of Object.keys(G).sort()){const g=G[k],z=g["Z12-Z12"]||g["U12-U12"]||Object.values(g)[0];console.log(k.padEnd(26),pary.map(p=>pc(g[p]).padStart(8)).join(""),String(med(z.map(o=>o.t)).toFixed(0)).padStart(6),(z.reduce((s,o)=>s+o.smen,0)/z.length).toFixed(2).padStart(5),(100*z.filter(o=>o.t>180).length/z.length).toFixed(0).padStart(3),(60*z.reduce((s,o)=>s+o.zhA/o.t,0)/z.length).toFixed(0).padStart(6),z.length)}
