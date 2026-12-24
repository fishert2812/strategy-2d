// Сколько даёт портал-пушка: робот, который ловит миг дула, против такого же робота без порталов. Стороны меняются.
// node robot.mjs <sila> <oborot_s> [боёв на поле = 40] [промах по времени, с = 0.12] [заряд, с = 12] [поле]
import { readFileSync } from 'node:fs';
import { STRAT, play, cfg, SIM } from '../duel/duel.mjs';
const [sila, ob, igr = 40, err = 0.12, zar = 12, pole] = process.argv.slice(2).map(Number), J = JSON.parse(readFileSync(new URL('../../../proby/neon/svobodno/vertushka.json', import.meta.url))).spisok;
let zalpov = [0, 0], popal = [0, 0], vYadro = [0, 0];
const lovit = (S, P, kto, moi, ready) => { if (!P.svob.vertushka) return null; const hq = S.doma.find(d => d.tip === 'hq' && d.vlad && d.vlad !== kto);
  for (const d of moi) { const k = SIM.zalp(P, d); if (!ready(S, P, d) || k < 5) continue;
    for (const q of S.portaly) { if (S.t - (q.zt || 0) < zar * 0.7) continue; /* ждёт, пока портал разгорится */ const e = (Math.random() * 2 - 1) * err, L = SIM.luch(S, P, d, q.x, q.y, -1, null, e); if (!L.w || L.w.vert == null || L.dom < 0) continue; const c = S.doma[L.dom]; if (c.vlad === kto) continue; /* e — рука ошиблась во времени */
      if (c !== hq && k * (L.w.usil || 1) < c.n + 2) continue; if (c !== hq && !c.vlad && S.r() < 0.5) continue;
      const P0 = SIM.luch(S, P, d, q.x, q.y); zalpov[kto - 1]++; if (P0.dom === L.dom) { popal[kto - 1]++; if (c === hq) vYadro[kto - 1]++; } SIM.poslat(S, P, d.id, -1, false, { x: q.x, y: q.y, cel: -1, rb: P.svob.fokus.igla }); break; } }
  return null; };
STRAT.portal = { rb: 'adapt', kor: true, custom: lovit };
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const p of J) { if (pole && p.k !== pole) continue; const T = []; let w = 0, n = 0, bystro = 0; zalpov = [0, 0]; popal = [0, 0]; vYadro = [0, 0];
  for (let i = 0; i < igr; i++) { const P = cfg(); P.svob.vertushka = { vkl: true, oborot_s: ob, start: 0.25, sila, zaryad_s: zar }; P.ur = { doma: p.doma, chervo: null, yadro: p.yadro }; P.svUr = p.sv; const sw = i & 1, r = play(9000 + i, sw ? 'adapt' : 'portal', sw ? 'portal' : 'adapt', P, 120); n++; if (r.itog === (sw ? 2 : 1)) w++; T.push(r.t); if (r.t < 15) bystro++; }
  console.log(`поле ${p.k}: ловец мига берёт ${Math.round(100 * w / n)} %, бой ${med(T).toFixed(0)} с, короче 15 с: ${bystro} из ${n}, залпов в портал за бой ${((zalpov[0] + zalpov[1]) / n).toFixed(1)}, попал ${Math.round(100 * (popal[0] + popal[1]) / (zalpov[0] + zalpov[1] || 1))} %, в Ядро за бой ${((vYadro[0] + vYadro[1]) / n).toFixed(1)}`); }
