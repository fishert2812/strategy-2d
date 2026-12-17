// Робот-новичок для «Свободного выстрела» (17.12). Повторяет партию из журнала wf69j6v6: касание раз в PAUZA с (в журнале 1,8–3,7),
// залп из Ядра с долей IZ_YADRA, иначе из самой полной своей планеты; цель — ближняя не своя планета; дрожь прицела DROZH клетки.
// node novichok.mjs [партий=200] [уроков=5]. PRAVKA='{"путь.в.svob":число}' — проба чисел без правки neon.json. Печатает паспорт.
import { shag, poslat } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import { J, NJ, MJ, MESTA, klyuch, sobrat } from '../polya/pole_ur.mjs';
const [N = 200, UR = 5] = process.argv.slice(2).map(Number), UJ = J('urovni.json'), PAUZA = +(process.env.PAUZA || 1.9), IZ = +(process.env.IZ_YADRA || 0.8), DR = +(process.env.DROZH || 0.25), UM = +(process.env.UM || 1); // UM — из скольких ближних не своих берёт самую слабую (1 — просто ближняя)
const PRAVKA = JSON.parse(process.env.PRAVKA || '{}');
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
function partiya(blk, seed) { const { S, P, nt } = sobrat(UJ, blk, seed), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true;
  for (const [k, v] of Object.entries(PRAVKA)) { const p = k.split('.'); let o = P.svob; while (p.length > 1) { const q = p.shift(); o = o[q] = o[q] ?? {}; } o[p[0]] = v; }
  let t = 1 + r(), minHq = 1e9; while (!S.itog && S.t < 240) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0; if (S.itog) break;
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (hq) minHq = Math.min(minHq, hq.n);
    t -= 1 / 30; if (t <= 0) { t = PAUZA * (0.6 + 0.8 * r()); const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!moi.length) continue;
      const iz = hq && hq.n >= 2 && r() < IZ ? hq : moi.sort((a, b) => b.n - a.n)[0], bl = S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y)).slice(0, UM), ch = bl.sort((a, b) => a.n - b.n)[0]; if (!ch) continue;
      poslat(S, P, iz.id, -1, false, { x: ch.x + (r() - 0.5) * 2 * DR, y: ch.y + (r() - 0.5) * 2 * DR }); S.sob.length = 0; MK.kas(MJ, S); } }
  return { win: S.itog === 1, t: S.t, minHq }; }
const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0; let vsego = 0;
for (const blk of MESTA.slice(0, UR)) { const z = []; for (let s = 1; s <= N; s++) z.push(partiya(blk, s)); vsego += z.length; const p = z.filter(q => !q.win);
  console.log(`${klyuch(blk)}  побед ${(z.filter(q => q.win).length / N * 100).toFixed(0).padStart(3)} %  поражений до 10 с ${(p.filter(q => q.t < 10).length / N * 100).toFixed(1).padStart(5)} %  до 20 с ${(p.filter(q => q.t < 20).length / N * 100).toFixed(1).padStart(5)} %  медиана поражения ${med(p.map(q => q.t)).toFixed(0)} с  медиана победы ${med(z.filter(q => q.win).map(q => q.t)).toFixed(0)} с`); }
console.log(`паспорт: заказано ${N} партий на урок, уроков ${UR}; сыграно ${vsego}; пауза ${PAUZA} с, из Ядра ${IZ}, дрожь ${DR}${Object.keys(PRAVKA).length ? ', правка ' + JSON.stringify(PRAVKA) : ''}`);
