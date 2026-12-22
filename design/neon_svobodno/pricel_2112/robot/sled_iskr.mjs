// Самопроверка замера искр: след каждой искры игрока по кадрам (откуда вышла, где была в последнем кадре, к какой планете ближе).
// node sled_iskr.mjs <поле> <A> <B> <e> — жест A → B → за край B на e клеток (пополнение B), печать следов.
import * as G from './garnes.mjs';
const [kl, A_, B_, e_, X_] = process.argv.slice(2), Z = await G.zapusk(), o = await G.otkryt(Z, kl);
await G.zanovo(o); const P0 = await G.pole(o), A = P0.doma[+A_], B = P0.doma[+B_], e = +e_;
await o.p.evaluate(() => { const R = window.__rob; R.sled = new Map(); const f = () => { for (const w of window.__neon.S.voiny) if (w.vlad === 1 && w.sv) { if (!R.sled.has(w.id)) R.sled.set(w.id, { iz: w.izId, cel: w.cel, v: w.v, T: [] }); R.sled.get(w.id).T.push([+w.x.toFixed(2), +w.y.toFixed(2), w.ubit ? 1 : 0]); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
let tochki; if (X_ != null) { const X = P0.doma[+X_]; tochki = [[A.x, A.y], [B.x, B.y], [X.x, X.y]]; } else { const L = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / L, uy = (B.y - A.y) / L; tochki = [[A.x, A.y], [B.x, B.y], [B.x + ux * (B.r + e), B.y + uy * (B.r + e)]]; }
await G.zhest(o, tochki, { ms: 400, derzhi: 150 });
const pr = await G.zhdatIskry(o, 1400); const sl = await o.p.evaluate(() => [...window.__rob.sled.entries()]);
console.log('ход', (await G.hody(o)).slice(-1)); console.log('пришли', JSON.stringify(G.svod(pr)));
for (const [id, s] of sl) console.log('искра', id, 'из', s.iz, 'цель', s.cel, 'v', s.v, 'кадров', s.T.length, 'первый', JSON.stringify(s.T[0]), 'последний', JSON.stringify(s.T[s.T.length - 1]));
console.log('планеты', P0.doma.map(d => `${d.id}(${d.x.toFixed(2)},${d.y.toFixed(2)} r${d.r.toFixed(2)} v${d.vlad})`).join(' '));
await Z.stop();
