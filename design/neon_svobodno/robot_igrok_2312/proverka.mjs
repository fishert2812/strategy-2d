// Экзамен сходства. Робот играет те же бои, что играл человек, на той же версии игры и с той же силой соперника, но этого человека (или этих боёв) не видел.
// node proverka.mjs <partii.json> [повторов=4]. Новички: рука учится на остальных девяти. Роман: рука учится на первых 70 боях, экзамен — следующие.
// Рядом — прежние роботы (zamer/rob.mjs) на тех же боях, если рядом с версией лежит их копия (sobrat_partii.mjs кладёт).
import { readFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import * as O from './obuchit.mjs';
import * as Z from './zhurnal.mjs';
import { igra } from './igra.mjs';
import { partiya, sluchaj } from './robot.mjs';

async function boj(p, R, sem) { const G = await igra(p.j.papka), M = p.j.log.meta, t = Z.telIzLoga(G, M, p.j.ist.p && p.j.ist.p.temp); if (M.mk.zerk && p.j.ist.p) { t.pocherk = p.j.ist.p; t.zerkalo = { acc: M.mk.zerk }; }
  const q = G.sobrat(Z.mesto(M), t, { semya: M.semya, variant: M.variant }); if (!R.star) return partiya(G, q, R, sem);
  const { ROB, RUKA } = await import('file://' + p.j.papka + '/../../../design/neon_svobodno/zamer/rob.mjs'), mr = Math.random, { S, P } = q, g = { zhestov: 0, zalpov: 0, mimo: 0, vyshlo: 0, doshlo: 0 }, vid = new WeakSet(); Math.random = sluchaj(sem); Object.assign(RUKA, { on: true, um: false, drozh: R.drozh });
  try { const rb = ROB[R.star](sem * 3 + 1); let zh = 1; while (!S.itog && S.t < 200) { G.shag(q, 1 / 30); for (const e of S.sob) if (e.vlad === 1) { if (e.tip === 'vyhod') g.vyshlo++; if (e.tip === 'udar' || e.tip === 'podmoga') g.doshlo++; } S.sob.length = 0; if (S.itog) break; if ((zh -= 1 / 30) <= 0) { zh = rb(S, P); S.sob.length = 0; g.zhestov++; G.MK.kas(G.MJ, S); for (const d of S.doma) if (d.vlad === 1) for (const o of d.ochered) if (!vid.has(o)) { vid.add(o); g.zalpov++; if (o.v < 0) g.mimo++; } } } } finally { Math.random = mr; }
  return { itog: S.itog, t: S.t, ...g }; }
if (!isMainThread) { const { rab } = workerData; const o = []; for (const [i, p, R, sem] of rab) o.push([i, await boj(p, R, sem)]); parentPort.postMessage(o); }
else {
  const [f, povt = 4] = process.argv.slice(2), pr = await O.primery(JSON.parse(readFileSync(f)), j => j.papka), nov = pr.filter(p => p.j.kto === 'novichok'), rom = pr.filter(p => p.j.kto === 'roman');
  const ids = [...new Set(nov.map(p => p.id))], bez = Object.fromEntries(ids.map(id => [id, O.ruka(O.gruppa(nov.filter(p => p.id !== id)))])), r1 = rom.slice(0, 70), RR = r1.length && O.ruka(O.gruppa(r1), O.sigmaPoMimo(...O.mimoLoga(r1)));
  const N18 = { star: 'N18', drozh: 40 }, Z12 = { star: 'Z12', drozh: 12 }, Rom = { star: 'Rom', drozh: 8 };
  const nabory = [['Новички', nov, [['новый робот', p => bez[p.id]], ['прежний N18, дрожь 40', () => N18], ['прежний Z12, дрожь 12', () => Z12]]], ['Роман, бои после первых 70', rom.slice(70), [['новый робот', () => RR], ['прежний Rom, дрожь 8', () => Rom]]]];
  if (process.env.BEZ_STARYH) for (const n of nabory) n[2].length = 1;
  const zad = [], kuda = []; nabory.forEach(([, P, rob], a) => rob.forEach(([, ruk], b) => P.forEach((p, c) => { for (let k = 0; k < +povt; k++) { zad.push([zad.length, { j: p.j }, ruk(p), k * 991 + p.j.t % 99733]); kuda.push([a, b, c]); } })));
  const res = Array(zad.length); await Promise.all([0, 1, 2, 3].map(w => new Promise((ok, net) => { const W = new Worker(new URL(import.meta.url), { workerData: { rab: zad.filter((_, i) => i % 4 === w) } }); W.on('message', o => { for (const [i, r] of o) res[i] = r; ok(); }); W.on('error', net); })));
  const sr = a => a.reduce((s, x) => s + x, 0) / a.length, pc = x => (100 * x).toFixed(0), kv = (a, q) => a.slice().sort((x, y) => x - y)[Math.floor(q * (a.length - 1))], r2 = rng2(7); function rng2(s) { return sluchaj(s); }
  nabory.forEach(([imya, P, rob], a) => { if (!P.length) return; const do_ = P.filter(p => !p.j.log.itog.brosil), win = p => p.j.itog === 1 ? 1 : 0; console.log(`\n${imya}: боёв ${P.length}, людей ${new Set(P.map(p => p.id)).size}, сдач и выходов ${P.length - do_.length}`);
    const shum = 2 * Math.sqrt(sr(do_.map(win)) * (1 - sr(do_.map(win))) / do_.length), L = P.map(p => p.j.log), hz = L.flatMap(l => l.hody.filter(h => h[1] === 1)), sch = k => L.reduce((s, l) => s + (l.schet[k] || 0), 0), str = (n, pob, pobD, T, zh, mimo, dosh) => console.log(`${n.padEnd(24)}побед ${pob} %, без сдач ${pobD} %; секунд 25/50/75 %: ${[0.25, 0.5, 0.75].map(q => kv(T, q).toFixed(0)).join('/')}; жестов в минуту ${zh}; залпов мимо ${mimo} %; искр дошло ${dosh} %`);
    str('ЛЮДИ', pc(sr(P.map(win))), `${pc(sr(do_.map(win)))}±${pc(shum)}`, do_.map(p => p.j.log.itog.dlit), (60 * P.reduce((s, p) => s + p.zhestov, 0) / P.reduce((s, p) => s + p.j.log.itog.dlit, 0)).toFixed(0), (100 * hz.filter(h => h[3] < 0).length / hz.length).toFixed(1), pc((sch('udar.1') + sch('podmoga.1')) / sch('vyhod.1')));
    rob.forEach(([n], b) => { const V = P.map(() => []); kuda.forEach(([x, y, c], i) => { if (x === a && y === b) V[c].push(res[i]); }); const vse = V.flat(), s = k => vse.reduce((q, r) => q + r[k], 0), dV = V.filter((_, i) => do_.includes(P[i])); str(n, pc(sr(vse.map(r => r.itog === 1 ? 1 : 0))), pc(sr(dV.flat().map(r => r.itog === 1 ? 1 : 0))), dV.flat().map(r => r.t), (60 * s('zhestov') / s('t')).toFixed(0), (100 * s('mimo') / s('zalpov')).toFixed(1), pc(s('doshlo') / s('vyshlo')));
      const pw = dV.map(v => (v.filter(r => r.itog === 1).length + 0.5) / (v.length + 1)), y = do_.map(win), sil = pw.map((p, i) => [p, y[i]]).filter(q => q[1]), sl = pw.map((p, i) => [p, y[i]]).filter(q => !q[1]); let auc = 0; for (const [u] of sil) for (const [v] of sl) auc += u > v ? 1 : u === v ? 0.5 : 0; const br = sr(pw.map((p, i) => (p - y[i]) ** 2)), b0 = sr(y) * (1 - sr(y));
      console.log(`${''.padEnd(24)}какой бой человек проиграет: угадывает ${(auc / (sil.length * sl.length)).toFixed(2)} (0,5 — монетка, 1 — всегда); ошибка шанса ${br.toFixed(3)} против ${b0.toFixed(3)} у простого среднего`); });
    if (a === 0) { const V = {}; kuda.forEach(([x, y, c], i) => { if (x === 0 && y === 0) (V[c] ||= []).push(res[i].itog === 1 ? 1 : 0); }); for (const [n, f] of [['первая попытка', p => !p.j.log.meta.proigr], ['повтор', p => p.j.log.meta.proigr > 0], ['самая первая партия', p => p.j.ist.n === 0]]) { const q = P.map((p, i) => [p, i]).filter(([p]) => f(p)); console.log(`  ${n}: люди ${pc(sr(q.map(([p]) => win(p))))} % из ${q.length}, новый робот ${pc(sr(q.flatMap(([, i]) => V[i])))} %`); } }
  });
  console.log(`\nпаспорт: партий прочитано ${pr.length}, сыграно роботами ${res.filter(Boolean).length} из ${zad.length}`); }
