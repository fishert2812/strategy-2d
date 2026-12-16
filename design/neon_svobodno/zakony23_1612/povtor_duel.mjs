// Повтор 16.12: «Дуэль законов» после правки — 6 партий подряд (konec), строка «законы сторон», счётчик neon_partij; кадр «Кома». node povtor_duel.mjs > vyhod
import fs from 'node:fs'; import path from 'node:path';
import { zapusk, KADRY } from './obsh.mjs';
const Z = await zapusk({ sv_duelz: 'vkl' }), { ev, zhdi, zhdatT, kadr, esche, tach, ekr, p } = Z;
const schet = () => ev(() => ({ sv: localStorage.getItem('sv_neon_partij'), bez: localStorage.getItem('neon_partij') }));
async function zhest(id, tx, ty) { const d = await ev(id => { const d = window.__neon.S.doma[id]; d.n = 45; d.vystT = -99; d.zar = 0; d.plan = null; d.ochered = []; return [d.x, d.y]; }, id); const [ax, ay] = await ekr(d[0], d[1]), [bx, by] = await ekr(tx, ty);
  await tach('touchStart', [[ax, ay]]); await zhdi(30); for (let i = 1; i <= 8; i++) { await tach('touchMove', [[ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8]]); await zhdi(12); } await zhdi(400); await tach('touchEnd', []); }
let kom = 0; const R = [];
for (let i = 0; i < 6; i++) {
  const s0 = await schet(); if (i) { await ev(k => window.__neon.konec(k), i % 2 ? 1 : 2); await esche(); }
  await zhdatT(1); const s1 = await schet();
  const q = await ev(() => { const N = window.__neon, P = N.P; const m = window.__otlov.spisok().filter(r => r[1] === 'законы сторон').map(r => r[2]); return { stroka: m[m.length - 1] || null, strok: m.length, kom: P.kom ? P.kom.tolko : null, kipyatok: P.kipyatok ? P.kipyatok.tolko : null, promah: P.svob.promah && P.svob.promah.vkl ? P.svob.promah.tolko : null, zakon_vid: !!P.zakon_vid }; });
  q.schet_do_konca = s0; q.schet_v_novoj = s1; R.push(q); console.log('partiya', i + 1, JSON.stringify(q));
  if (kom < 1 && q.kom) { // кадр «Кома»: длинные залпы обеих сторон, Ядро в Ядро
    kom++; const K = await ev(() => window.__neon.P.zakon_vid && window.__neon.P.zakon_vid.kom);
    await ev(() => { const S = window.__neon.S, h2 = S.doma.find(d => d.vlad === 2 && d.tip === 'hq'); h2.n = 59; });
    const hq1 = await ev(() => window.__neon.S.doma.find(d => d.vlad === 1 && d.tip === 'hq').id), cel = await ev(() => { const d = window.__neon.S.doma.find(d => d.vlad === 2 && d.tip === 'hq'); return [d.x, d.y]; });
    await zhest(hq1, cel[0], cel[1]);
    const zamery = [];
    for (let j = 0; j < 6; j++) { await zhdi(450); const im = 'duel_kom_' + j; const v = await ev(() => { const S = window.__neon.S; return S.voiny.map(w => { const [x, y] = window.__sv.vEkran(w.x, w.y); return [w.vlad, +(w.put || 0).toFixed(2), Math.round(x), Math.round(y)]; }); });
      await kadr(im); zamery.push({ im, t: await ev(() => +window.__neon.S.t.toFixed(2)), v }); }
    fs.writeFileSync('/tmp/pv/kom_zamery.json', JSON.stringify({ K, tolko: q.kom, zamery })); console.log('kom_kadry', JSON.stringify({ K, tolko: q.kom, n: zamery.map(z => [z.im, z.t, z.v.filter(w => w[0] === 1).length, z.v.filter(w => w[0] === 2).length]) }));
  }
}
console.log('schet_konec', JSON.stringify(await schet()));
console.log('oshibki', JSON.stringify(Z.osh)); console.log('konsol', JSON.stringify(Z.konsol.filter(s => !/GPU stall|GL Driver/.test(s))));
await Z.zakryt();
