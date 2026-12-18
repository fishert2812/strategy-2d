// Правка полей по закону «Первый залп берёт»: в бою-нарушителе самой дешёвой видимой из Ядра ничьей планете ставит гарнизон, который первый залп Ядра берёт. Печатает список правок (JSON) для urovni.json.
import { fileURLToPath } from 'node:url';
const K = fileURLToPath(new URL('../../..', import.meta.url)), { zalp, bronya, vidno } = await import(K + '/proby/neon/svobodno/sim.js'), { J, MESTA, klyuch, sobrat } = await import(K + '/design/neon_svobodno/polya/pole_ur.mjs'), { pervyj } = await import('./pervyj.mjs');
const UJ = J('urovni.json'), out = [];
for (let M = 0; M < 75; M++) { if (pervyj(M).ok) continue; const blk = MESTA[M], U = UJ.bloki[blk.blok - 1].urovni[blk.uroven]; if (!U.doma) { out.push({ k: klyuch(blk), net: 1 }); continue; }
  const { S, P } = sobrat(UJ, { ...blk }, 1, { th: 1.5 }), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), z = zalp(P, hq);
  const kand = S.doma.filter(d => !d.vlad && d.tip !== 'hq' && vidno(S, P, hq, d)).map(d => ({ d, i: U.doma.findIndex(e => Math.abs(e[0] - d.x) < 0.01 && Math.abs(e[1] - d.y) < 0.01 && e[5] === 0) })).filter(q => q.i >= 0).sort((a, b) => a.d.n - b.d.n || Math.hypot(a.d.x - hq.x, a.d.y - hq.y) - Math.hypot(b.d.x - hq.x, b.d.y - hq.y))[0];
  if (!kand) { out.push({ k: klyuch(blk), net: 2 }); continue; } let n = kand.d.n; const br = bronya(S, P, kand.d); while (n > 1 && Math.floor(n * br) + 1 > z) n--;
  out.push({ k: klyuch(blk), blok: blk.blok - 1, ur: blk.uroven, i: kand.i, bylo: U.doma[kand.i][3], stalo: n, xy: [kand.d.x, kand.d.y], zalp: z }); }
console.log(JSON.stringify(out));
