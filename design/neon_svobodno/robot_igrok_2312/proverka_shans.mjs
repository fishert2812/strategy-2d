// Доказательство ступени 2: угадывает ли модель исход живого боя по первым секундам лучше, чем простой счёт сил.
// Партия человека идёт по журналу до T с, дальше её много раз доигрывают роботы с руками ДРУГИХ людей. «Рука узнана» — доигрывания взвешены тем, насколько первые жесты похожи на каждую руку.
// node proverka_shans.mjs <partii.json> [доигрываний на руку=4] [секунды=10,18]. Сдачи и бои короче T не считаем.
import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import * as O from './obuchit.mjs';
import * as Z from './zhurnal.mjs';
import { igra } from './igra.mjs';
import { partiya, sluchaj } from './robot.mjs';
const sr = a => a.reduce((s, x) => s + x, 0) / a.length, mul = (w, x) => w.reduce((s, q, i) => s + q * x[i], 0);

// Поле и «Дирижёр» к секунде T: ходы обоих из журнала; то, что соперник надумал сам, снимаем.
export async function doT(p, T) { const G = await igra(p.j.papka), M = p.j.log.meta; let q = null; const L = p.j.log, f = a => a.filter(e => e[0] <= T);
  const j = { ...p.j, sob: p.j.sob, log: { ...L, hody: f(L.hody), sob: f(L.sob), snimki: f(L.snimki), itog: { ...L.itog, dlit: T } } };
  const shag = (S, P, dt) => { const znal = new Set(S.doma.flatMap(d => d.ochered)); G.shag(q, dt); for (const d of S.doma) { if (d.vlad === 2) d.ochered = d.ochered.filter(o => znal.has(o) || o.pr || o.ry); d.plan = null; } };
  const G2 = { ...G, SIM: { ...G.SIM, shag }, sobrat: (b, t, o) => { if (p.j.ist.p) { t.merka = { ...t.merka, temp: p.j.ist.p.temp }; if (M.mk.zerk) { t.pocherk = p.j.ist.p; t.zerkalo = { acc: M.mk.zerk }; } } return q = G.sobrat(b, t, o); } };
  const j2 = { ...j, sob: (j.sob || []).filter(e => { const m = String(e[2]).match(/партия ([\d.]+)/); return !m || +m[1] <= T; }) };
  if (!Z.vosstanovit(G2, j2, () => {})) return null; while (q.S.t < T - 1e-6) shag(q.S, q.P, Math.min(1 / 30, T - q.S.t)); q.S.itog = 0; q.S.sob.length = 0; return { G, q }; }

if (!isMainThread) { const o = []; for (const { i, p, ruki, T, povt } of workerData.rab) { let dolya = null; const pob = []; for (let h = 0; h < ruki.length; h++) { let w = 0; for (let k = 0; k < povt; k++) { const x = await doT(p, T); if (!x) break; const { S } = x.q; if (dolya == null) { let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; if (d.vlad === 2) b += d.n; } for (const v of S.voiny) if (!v.ubit) { if (v.vlad === 1) a++; if (v.vlad === 2) b++; } dolya = a / (a + b || 1); }
    const r = partiya(x.G, x.q, { ...ruki[h], perv: T + 1 }, k * 991 + h * 37 + p.j.t % 99733); if (r.itog === 1) w++; } pob.push(w / povt); } o.push({ i, dolya, pob }); } parentPort.postMessage(o); }
else { const [f, povt = 4, sek = '10,18'] = process.argv.slice(2), pr = await O.primery(JSON.parse(readFileSync(f)), j => j.papka), ids = [...new Set(pr.filter(p => p.j.kto === 'novichok').map(p => p.id))];
  const uchit = nabor => { const lyudi = [...new Set(nabor.map(p => p.id))], g = O.gruppa(nabor); return lyudi.map(id => { const z = nabor.filter(p => p.id === id), [m, n] = O.mimoLoga(z), c = O.chelovek(z, g); return { sym: c, mimo: (m + 2) / (n + 45), ruka: O.ruka(c, O.sigmaPoMimo(m, n)) }; }); };
  const nov = pr.filter(p => p.j.kto === 'novichok'), rom = pr.filter(p => p.j.kto === 'roman'), pol = rom.length >> 1, bez = Object.fromEntries(ids.map(id => [id, uchit(nov.filter(p => p.id !== id))])), R1 = [...uchit(nov), ...uchit(rom.slice(pol))], R2 = [...uchit(nov), ...uchit(rom.slice(0, pol))]; // Роману — рука с другой половины его боёв
  const zad = []; for (const T of sek.split(',').map(Number)) for (const p of pr) { const L = p.j.log; if (!L.itog || L.itog.brosil || L.itog.dlit < T + 2) continue; const H = p.j.kto === 'novichok' ? bez[p.id] : rom.indexOf(p) < pol ? R1 : R2; zad.push({ i: zad.length, p, H, T }); }
  const res = Array(zad.length), rab = zad.map(z => ({ i: z.i, p: { j: z.p.j }, ruki: z.H.map(h => h.ruka), T: z.T, povt: +povt })); await Promise.all([0, 1, 2, 3].map(w => new Promise((ok, net) => { const W = new Worker(new URL(import.meta.url), { workerData: { rab: rab.filter((_, i) => i % 4 === w) } }); W.on('message', o => { for (const r of o) res[r.i] = r; ok(); }); W.on('error', net); })));
  const o = zad.flatMap((z, i) => { const r = res[i]; if (!r || r.dolya == null || r.pob.some(Number.isNaN)) return []; const v = z.p.vyb.filter(q => q.t <= z.T), pz = z.p.pauzy.filter(q => q[2] <= z.T), hz = z.p.j.log.hody.filter(h => h[1] === 1 && h[0] <= z.T), m = hz.filter(h => h[3] < 0).length;
    const ll = z.H.map(({ sym, mimo }) => v.reduce((s, q) => s + Math.log(O.ver(sym.vyb, q.X)[q.y] + 1e-6), 0) + pz.reduce((s, [y, x]) => s - Math.log(sym.temp.s) - (y - sym.temp.a - sym.temp.b * x) ** 2 / (2 * sym.temp.s ** 2), 0) + m * Math.log(mimo) + (hz.length - m) * Math.log(1 - mimo)), mx = Math.max(...ll), w = ll.map(x => Math.exp((x - mx) / 2)), W = w.reduce((a, b) => a + b, 0); // /2: жесты одного боя похожи друг на друга
    return [{ kto: z.p.j.kto, id: z.p.id, ur: z.p.j.ur, t: z.p.j.t, T: z.T, y: z.p.j.itog === 1 ? 1 : 0, dolya: r.dolya, polozh: sr(r.pob), ruka: r.pob.reduce((s, x, k) => s + x * w[k], 0) / W }]; });
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(o.map(({ id, ...q }) => ({ ...q, chel: ids.indexOf(id) }))));
  const auc = (z, k) => { let s = 0, n = 0; for (const a of z) if (a.y) for (const b of z) if (!b.y) { n++; s += a[k] > b[k] ? 1 : a[k] === b[k] ? 0.5 : 0; } return n ? s / n : NaN; }, brier = (z, k) => sr(z.map(q => (q[k] - q.y) ** 2));
  const rnd = sluchaj(11), razbros = (z, fn) => { const a = []; for (let b = 0; b < 1000; b++) { const v = fn(z.map(() => z[Math.floor(rnd() * z.length)])); if (!Number.isNaN(v)) a.push(v); } a.sort((x, y) => x - y); return `${a[Math.floor(a.length * 0.025)].toFixed(2)}…${a[Math.floor(a.length * 0.975)].toFixed(2)}`; };
  for (const T of sek.split(',').map(Number)) for (const [n, z] of [['новички', o.filter(q => q.T === T && q.kto === 'novichok')], ['Роман', o.filter(q => q.T === T && q.kto === 'roman')], ['все', o.filter(q => q.T === T)]]) { const c = (k, x) => `${auc(z, x).toFixed(2)} (${razbros(z, q => auc(q, x))})`;
    console.log(`${T} с, ${n}: боёв ${z.length}, поражений ${z.filter(q => !q.y).length}. Угадывает исход: счёт сил ${c(0, 'dolya')}; положение ${c(0, 'polozh')}; рука узнана ${c(0, 'ruka')}. Прибавка к счёту сил: ${(auc(z, 'ruka') - auc(z, 'dolya')).toFixed(2)} (${razbros(z, q => auc(q, 'ruka') - auc(q, 'dolya'))}); узнавание сверх положения ${(auc(z, 'ruka') - auc(z, 'polozh')).toFixed(2)} (${razbros(z, q => auc(q, 'ruka') - auc(q, 'polozh'))}). Обещал ${(100 * sr(z.map(q => q.ruka))).toFixed(0)} %, вышло ${(100 * sr(z.map(q => q.y))).toFixed(0)} %; ошибка шанса ${brier(z, 'ruka').toFixed(3)}, у среднего ${(sr(z.map(q => q.y)) * (1 - sr(z.map(q => q.y)))).toFixed(3)}`); }
  console.log(`паспорт: точек заказано ${zad.length}, получено ${o.length}, доигрываний на руку ${povt}`); }
