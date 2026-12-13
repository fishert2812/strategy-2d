import fs from 'fs';
const R='/home/user/strategy-2d/proby/neon/';
const {stol,sopernik}=await import(R+'lestnica.js');const {galki}=await import(R+'opyty.js');
const D=JSON.parse(fs.readFileSync(R+'neon.json'));
for(const ruch of [{}, {lestnica:'vykl'}]){const g=galki(D.opyty,ruch);console.log(JSON.stringify(ruch),[1,7,9,13,19,22,25,30].map(st=>st+':'+stol(D,g,{},sopernik(D.lestnica,D.soperniki.spisok,st),{})).join(' '))}
