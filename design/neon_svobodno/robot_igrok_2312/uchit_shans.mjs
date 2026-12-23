// Шанс победы из положения: учится на партиях роботов-новичков (сегодняшняя версия), проверяется на живых боях из журнала, которых не видел.
// node uchit_shans.mjs <partii.json> [серий=120]. Ансамбль — по одной модели на каждую руку: разброс между ними и есть «насколько уверен».
import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { igra } from './igra.mjs';
import { partiya } from './robot.mjs';
import { ruki } from './seriya.mjs';
import { polozhenie, PRIZ } from './uznaj.js';
import * as Z from './zhurnal.mjs';
import { uchDobor } from './obuchit.mjs';
if (!isMainThread) { const G = await igra(), R = ruki('novichki'), o = []; for (const n of workerData) { let tel = G.telefon(), b = { blok: 1 + n % 5, uroven: 0, proigr: 0, vBloke: 0, boss: 0, faza: 0 }; tel.pristrel = n % 2; const bl = b.blok;
    while (!b.boss && b.blok === bl) { const q = G.sobrat(b, tel), X = []; let sl = 6; const r = partiya({ ...G, shag: (q, dt) => { G.shag(q, dt); if (q.S.t >= sl) { sl += 4; X.push(polozhenie(q.S, q.P)); } } }, q, R[n % R.length], n * 7717 + b.uroven); for (const x of X) o.push([n % R.length, r.itog === 1 ? 1 : 0, x]); tel = G.posle(tel, q); b = G.BL.posle(b, true).sost; } } parentPort.postMessage(o); }
else { const [f, N = 120] = process.argv.slice(2), d = (await Promise.all([0, 1, 2, 3].map(w => new Promise((ok, net) => { const W = new Worker(new URL(import.meta.url), { workerData: Array.from({ length: +N }, (_, i) => i).filter(i => i % 4 === w) }); W.on('message', ok); W.on('error', net); })))).flat();
  const uch = o => uchDobor(o.map(([, y, x]) => ({ x, y })), Array(PRIZ.length).fill(0), 1), ans = [...new Set(d.map(q => q[0]))].map(k => uch(d.filter(q => q[0] !== k))); // у каждой модели одна рука скрыта: разброс — насколько ответ зависит от того, чья рука
  writeFileSync(new URL('shans.json', import.meta.url), JSON.stringify({ _: 'Шанс победы из положения (uchit_shans.mjs): веса по порядку uznaj.js → PRIZ, по модели на руку', ansambl: ans.map(w => w.map(x => +x.toFixed(3))) }) + '\n'); console.log(PRIZ.map((n, i) => n + ' ' + (ans.reduce((s, w) => s + w[i], 0) / ans.length).toFixed(2)).join('; '));
  const sg = x => 1 / (1 + Math.exp(-x)), P = w => x => sg(w.reduce((s, q, i) => s + q * x[i], 0)), pr = x => ans.reduce((s, w) => s + P(w)(x), 0) / ans.length, zh = []; // живые бои: положение раз в 4 с
  for (const j of JSON.parse(readFileSync(f)).filter(j => j.log.itog && !j.log.itog.brosil)) { const G = await igra(j.papka), T = j.log.itog.dlit; let sl = 6; const X = [], shag = G.SIM.shag, S2 = { ...G.SIM, shag: (S, D, dt) => { shag(S, D, dt); if (S.t >= sl && S.t < T - 0.5) { sl += 4; X.push([S.t / T, polozhenie(S, D)]); } } }; Z.vosstanovit({ ...G, SIM: S2 }, j, () => {}); for (const [tau, x] of X) zh.push({ kto: j.kto, y: j.itog === 1 ? 1 : 0, tau, p: pr(x), dol: sg(x[1]) }); }
  const auc = (z, k) => { let s = 0, n = 0; for (const a of z) if (a.y) for (const b of z) if (!b.y) { n++; s += a[k] > b[k] ? 1 : a[k] === b[k] ? 0.5 : 0; } return n ? (s / n).toFixed(2) : '—'; };
  for (const kto of ['novichok', 'roman']) for (const [a, b] of [[0, 0.4], [0.4, 0.7], [0.7, 1]]) { const z = zh.filter(q => q.kto === kto && q.tau >= a && q.tau < b), sr = k => z.reduce((s, q) => s + q[k], 0) / z.length; console.log(`${kto}, часть боя ${a}–${b}: точек ${z.length}, отличает будущую победу ${auc(z, 'p')} (только по доле искр ${auc(z, 'dol')}); обещал ${(100 * sr('p')).toFixed(0)} %, вышло ${(100 * sr('y')).toFixed(0)} %`); }
  console.log(`паспорт: точек роботов ${d.length}, их побед ${(100 * d.reduce((s, q) => s + q[1], 0) / d.length).toFixed(0)} %, живых точек ${zh.length}`); }
