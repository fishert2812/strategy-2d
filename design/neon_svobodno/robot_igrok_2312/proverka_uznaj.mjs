// Верно ли uznaj.js видит руку: живые бои идут заново, раз в 5 с его оценка сверяется с тем, что записал журнал за те же 15 с. node proverka_uznaj.mjs <partii.json>
import { readFileSync } from 'node:fs';
import { igra } from './igra.mjs';
import * as Z from './zhurnal.mjs';
import { partiya } from './robot.mjs';
import { RUKI } from './seriya.mjs';
import { sozdat, shag, ocenka, OKNO } from './uznaj.js';
const V = JSON.parse(readFileSync(new URL('shans.json', import.meta.url))), T = [], B = [], sr = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length), K = ['mimo', 'pauza', 'trend', 'hvatilo', 'bezPomoshchi', 'shans'];
for (const j of JSON.parse(readFileSync(process.argv[2])).filter(j => j.log.itog)) { const G = await igra(j.papka), U = sozdat(), zh = Z.zhesty(j), H = j.log.hody.filter(h => h[1] === 1), konec = j.log.itog.dlit; let sl = 5;
  const S2 = { ...G.SIM, shag: (S, P, dt) => { const t0 = S.t; G.SIM.shag(S, P, dt); const m = H.filter(h => h[3] < 0 && h[0] > t0 - 1e-6 && h[0] <= S.t - 1e-6 && S.doma[h[2]]?.vlad === 1); // повтор снимает искры промаха, но залпа не ставит: показываем его узнаванию на один кадр
    for (const h of m) S.doma[h[2]].ochered.push({ v: -1, ost: h[4] }); shag(U, S, P); for (const h of m) S.doma[h[2]].ochered.pop(); if (S.t < sl || S.t > konec) return; sl += 5; const o = ocenka(U, S, P, V), v = q => q >= S.t - OKNO && q <= S.t, h = H.filter(q => v(q[0])), z = zh.filter(q => v(q.t)), p = z.slice(1).map((q, i) => q.t - z[i].t); T.push({ kto: j.kto, t: S.t, o, mimo: h.filter(q => q[3] < 0).length / Math.max(1, h.length), pauza: sr(p) }); } }; Z.vosstanovit({ ...G, SIM: S2 }, j, () => {}); B.push({ kto: j.kto, pob: j.itog === 1, u: U.udary }); }
for (const kto of ['novichok', 'roman']) { const z = T.filter(q => q.kto === kto); console.log(`${kto}: взглядов ${z.length}. Отвечает (а не «не знаю»): ${K.map(k => `${k} ${(100 * z.filter(q => q.o[k] != null).length / z.length).toFixed(0)} %`).join(', ')}`);
  for (const k of ['mimo', 'pauza']) { const q = z.filter(r => r.o[k] != null); console.log(`  ${k}: увидел ${sr(q.map(r => r.o[k])).toFixed(3)}, в журнале ${sr(q.map(r => r[k])).toFixed(3)}, средняя ошибка ${sr(q.map(r => Math.abs(r.o[k] - r[k]))).toFixed(3)}`); }
  console.log(`  хватило искр ${sr(z.map(r => r.o.hvatilo).filter(x => x != null)).toFixed(2)}, потери без помощи ${sr(z.map(r => r.o.bezPomoshchi).filter(x => x != null)).toFixed(2)}`); }
// Удары в своё Ядро: говорит ли ответ на первый удар, чем кончится бой?
for (const kto of ['novichok', 'roman']) { const z = B.filter(b => b.kto === kto), pr = q => `${q.length} боёв, побед ${q.length ? (100 * q.filter(b => b.pob).length / q.length).toFixed(0) : '—'} %`, otv = z.flatMap(b => b.u.map(q => q.otvet).filter(x => x != null)).sort((a, b) => a - b), us = z.flatMap(b => b.u);
  console.log(`${kto}, удары в Ядро: всего ${us.length}, устоял ${us.filter(q => q.ustoyal).length}, ответил ${otv.length} (медиана ${otv.length ? otv[otv.length >> 1].toFixed(1) : '—'} с). Без ударов: ${pr(z.filter(b => !b.u.length))}. Первый удар с ответом: ${pr(z.filter(b => b.u.length && b.u[0].otvet != null))}; без ответа: ${pr(z.filter(b => b.u.length && b.u[0].otvet == null))}. Ударов два и больше: ${pr(z.filter(b => b.u.length > 1))}`); }
// Настоящий движок: промахи робота известны точно.
{ const G = await igra(), a = [0, 0, 0, 0]; for (let n = 0; n < 40; n++) { const U = sozdat(), q = G.sobrat({ blok: 1 + n % 3, uroven: n % 5, proigr: 0, vBloke: 0, boss: 0, faza: 0 }, G.telefon()), r = partiya({ ...G, shag: (q, dt) => { G.shag(q, dt); shag(U, q.S, q.P); } }, q, { ...RUKI.novichki[n % 10], sigma: 0.6 }, n * 31 + 7);
  a[0] += U.zh.reduce((s, z) => s + z.mimo, 0); a[1] += U.zh.reduce((s, z) => s + z.zalpov, 0); a[2] += r.mimo; a[3] += r.zalpov; } console.log(`робот, 40 партий: узнавание насчитало ${a[0]} промахов из ${a[1]} залпов, сам робот ${a[2]} из ${a[3]}`); }
