// Толпа роботов-новичков идёт по походу на сегодняшней версии игры: память телефона идёт от боя к бою, проиграл — играет тот же бой снова.
// node seriya.mjs [--bloki 1-1] [--serij 200] [--popytok 3] [--kto novichki|obshaya|roman] [--papka <svobodno другой версии>] [--sdvig 0] [--out файл.jsonl] [--huzhe '{"sigma":0.55,"ostro":0.5,"pauza":1.5}'] [--dirizher '{"volny":null}'] [--strazhi 1]
// Каждая серия — рука одного из живых новичков (ruki.json), по кругу. Печатает паспорт и таблицу: доля побед по попыткам, секунда и причина поражения.
import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { parseArgs } from 'node:util';
import { igra } from './igra.mjs';
import { partiya } from './robot.mjs';
export const RUKI = JSON.parse(readFileSync(new URL('ruki.json', import.meta.url)));
export const ruki = kto => kto === 'novichki' ? RUKI.novichki : [RUKI[kto]];

// Нарочно неловкая рука: проверить, насколько плохим должен быть игрок, чтобы вывод сломался. sigma — промах не меньше стольких клеток, ostro — во сколько раз ровнее выбор, pauza — во сколько раз дольше думает.
export const isporchennaya = (r, h) => !h ? r : { ...r, sigma: Math.max(r.sigma, h.sigma || 0), vyb: r.vyb.map(w => w * (h.ostro || 1)), temp: { ...r.temp, a: r.temp.a + Math.log(h.pauza || 1) } };

// Отчего погиб: смотрим последние секунды своего Ядра.
export function sledYadra() { let ist = [], posyl = -99, ugroza = 0, pomog = -99; return {
  shag(S, P, G, dt) { const d = S.doma.find(q => q.id === 0); if (!d || d.vlad !== 1) return; let letit = 0; for (const w of S.voiny) if (w.vlad === 2 && w.v === 0 && !w.ubit) letit++; ugroza = letit >= d.n * G.SIM.bronya(S, P, d) * 0.7 ? ugroza + dt : 0; if (Math.floor(S.t * 5) !== Math.floor((S.t - dt) * 5)) { ist.push([S.t, d.n]); if (ist.length > 40) ist.shift(); } },
  zhest(z, S) { if (z.ist.includes(0) && z.cel !== 0) posyl = S.t; if (z.cel === 0) pomog = S.t; },
  prichina(S, planet) { if (S.neUspel) return 'вышло время'; const do4 = ist.find(q => q[0] >= S.t - 4); if (S.t - posyl < 4 && do4 && do4[1] < 12) return 'сам разрядил Ядро'; if (planet <= 1) return 'не осталось планет'; if (ugroza > 0.8 && S.t - pomog > 4) return 'не ответил на удар в Ядро'; return 'удар сильнее защиты'; } }; }

// strazhi: идти и через стражей (бой с двумя жизнями; взрыв помнится — проиграл после него, начинаешь со второй жизни, как main.js), у стража попыток до восьми.
// strazh — только бой с этим стражем; proigr — сколько раз на первом бою уже проиграли; odin — только бой с этим номером в блоке bloki[0], одна попытка. Их зовёт storozh.mjs.
export async function serii({ s, bloki, popytok, kto, papka, sdvig, huzhe, dirizher, strazhi, strazh = 0, proigr = 0, odin = 0 }) { const G = await igra(papka); Object.assign(G.DJ, dirizher); const R = ruki(kto).map(r => isporchennaya(r, huzhe)), o = []; for (const n of s) { const ruka = R[n % R.length]; let tel = G.telefon(); tel.pristrel = n % 2; let b = { blok: strazh ? 3 * strazh + 1 : bloki[0], uroven: odin ? odin - 1 : 0, proigr, vBloke: 0, boss: strazh, faza: 0 }, k = 0;
  while (strazh ? b.boss === strazh : b.boss ? strazhi && b.blok <= bloki[1] + 1 : b.blok <= bloki[1]) { const dve = strazhi && b.boss; let vzr = null; const q = G.sobrat(b, tel), sl = sledYadra(), sh = G.shag, G2 = { ...G, shag: (q, dt) => { sh(q, dt); if (dve && vzr == null && q.S.sob.some(e => e.tip === 'strazh_vzryv' || e.tip === 'strazh_obmen')) vzr = q.S.t; sl.shag(q.S, q.P, G, dt); } }, r = partiya(G2, q, ruka, sdvig + n * 1009 + b.blok * 131 + b.uroven * 17 + k * 7919, { kazhdyj: (z, S) => sl.zhest(z, S) }), pob = r.itog === 1;
    o.push({ s: n, kl: G.UR.klyuch(b), pop: k, itog: r.itog, t: +r.t.toFixed(1), zh: r.zhestov, mimo: r.mimo, zalpov: r.zalpov, ...(dve ? { zhizn: b.faza ? 2 : 1, vzr: vzr && +vzr.toFixed(1) } : {}), th: +tel.merka.th.toFixed(2), ...(pob ? {} : { ot: r.itog ? sl.prichina(q.S, r.planet1) : 'не кончил за 200 с' }) }); tel = G.posle(tel, q); k++; const dal = pob || k >= (dve ? 8 : popytok); if (dve && G.dveZhizni(b) && (vzr != null || dal)) b = { ...b, faza: 1 }; b = G.BL.posle(b, dal).sost; if (dal) k = 0; if (odin) break; } } return o; }

const pr = (a, b) => b ? (100 * a / b).toFixed(0) : '—', med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(0) : '—';
export function tablica(o) { const kl = [...new Set(o.map(r => r.kl))]; console.log('бой    1-я попытка   2-я          3-я          победа, с  гибель, с  отчего гибнет (из первых попыток)'); for (const k of kl) { const z = o.filter(r => r.kl === k), P = [0, 1, 2].map(i => { const q = z.filter(r => r.pop === i), w = q.filter(r => r.itog === 1).length; return `${pr(w, q.length)} % из ${q.length}`.padEnd(13); }), por = z.filter(r => r.itog !== 1 && !r.pop), c = {}; for (const r of por) c[r.ot] = (c[r.ot] || 0) + 1;
  console.log(k.padEnd(6), P.join(''), med(z.filter(r => r.itog === 1).map(r => r.t)).padEnd(10), med(por.map(r => r.t)).padEnd(10), Object.entries(c).sort((a, b) => b[1] - a[1]).map(([n, x]) => `${n} ${pr(x, por.length)} %`).join(', ')); } }

if (!isMainThread) { if (workerData.seriya) serii(workerData).then(o => parentPort.postMessage(o)); } else if (process.argv[1].endsWith('seriya.mjs')) {
  const { values: v } = parseArgs({ options: Object.fromEntries(['bloki', 'serij', 'popytok', 'kto', 'papka', 'sdvig', 'out', 'huzhe', 'dirizher', 'strazhi'].map(k => [k, { type: 'string' }])) }), [a, b] = (v.bloki || '1-1').split('-').map(Number), n = +(v.serij || 200), z = { bloki: [a, b || a], popytok: +(v.popytok || 3), kto: v.kto || 'novichki', papka: v.papka, sdvig: +(v.sdvig || 0), huzhe: v.huzhe && JSON.parse(v.huzhe), dirizher: v.dirizher && JSON.parse(v.dirizher), seriya: 1, strazhi: v.strazhi === '1' };
  const o = (await Promise.all([0, 1, 2, 3].map(w => new Promise((ok, net) => { const W = new Worker(new URL(import.meta.url), { workerData: { ...z, s: Array.from({ length: n }, (_, i) => i).filter(i => i % 4 === w) } }); W.on('message', ok); W.on('error', net); })))).flat().sort((x, y) => x.s - y.s);
  if (v.out) writeFileSync(v.out, o.map(r => JSON.stringify(r)).join('\n') + '\n'); tablica(o); if (a > 1) console.log('ВНИМАНИЕ: поход начат не с блока 1, телефон новый — соперник слабее, чем у дошедшего сюда человека'); console.log(`паспорт: заказано серий ${n}, сыграно ${new Set(o.map(r => r.s)).size}, партий ${o.length}, рука ${z.kto} (${ruki(z.kto).length}), блоки ${z.bloki.join('–')}, ${v.huzhe ? 'испорчена ' + v.huzhe + ', ' : ''}${v.dirizher ? 'Дирижёр ' + v.dirizher + ', ' : ''}версия ${v.papka || 'этот репозиторий'}, не кончились за 200 с: ${o.filter(r => !r.itog).length}`); }
