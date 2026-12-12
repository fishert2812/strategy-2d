// Проверка уровней блоков (urovni.json, urovni.js): node proby/neon/test_urovni.mjs. Разбор — design/neon_urovni.md.
// 1) 15 блоков по 5 уровней и 5 стражей, у каждого имя и прикол; 2) планеты не налезают и не за краем; 3) поле уровня постоянное
// (два разных семени — одна расстановка), уровни блока различаются; 4) в каждом секторе 2–5 есть и «Успей», и «Продержись»
// (тред документации 05.12: цели стояли на местах 3/5, а 5-й уровень играет 2/4/6 — «Продержись» не выпадал) — с самопроверкой;
// 5) средний робот проходит блоки 1–3 и уровень у него длится не меньше 30 с в середине.
import { readFileSync } from 'node:fs';
import * as UR from './urovni.js';
import { novayaPartiya } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const json = p => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const U = json('./urovni.json'), RAW = json('./neon.json');
let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } };
const vse = [...U.bloki.flatMap((b, i) => b.urovni.map((u, j) => ({ u, k: `${i + 1}.${j + 1}`, blk: { blok: i + 1, uroven: j, boss: 0 } }))), ...U.strazhi.map((u, q) => ({ u, k: 'страж ' + (q + 1), blk: { blok: 3 * q + 4, uroven: 0, boss: q + 1 } }))];
// 1
ok(U.bloki.length === 15 && U.bloki.every(b => b.urovni.length === 5) && U.strazhi.length === 5, 'не 15 блоков по 5 уровней и 5 стражей');
for (const { u, k } of vse) ok(u.imya && u.prikol && (u.urok || u.doma && u.doma.length), `${k}: нет имени, прикола или поля`);
ok(new Set(vse.map(x => x.u.imya)).size === vse.length, 'имена уровней повторяются');
// 2
const popkorn = k => /^(4|6)\./.test(k) || /^5\.[123]$/.test(k) || k === 'страж 2';
for (const { u, k } of vse) { if (!u.doma) continue; const t = [[0, -5.6], [0, 5.6]]; for (const d of u.doma) { t.push([d[0], d[1]]); if (d[4]) t.push([-d[0], -d[1]]); } if (u.chervo) t.push(u.chervo.slice(0, 2), [-u.chervo[0], -u.chervo[1]]);
  const mn = popkorn(k) ? 1.2 : 2.0; for (let i = 0; i < t.length; i++) { ok(Math.abs(t[i][0]) <= 3.8 && Math.abs(t[i][1]) <= 5.6, `${k}: планета за краем`); for (let j = 0; j < i; j++) ok(Math.hypot(t[i][0] - t[j][0], t[i][1] - t[j][1]) >= mn - 1e-6, `${k}: планеты ближе ${mn}`); } }
// 3
const pole = (blk, seed) => { const P = primenit(RAW, vybrat(RAW.opyty, {}, null)); P.sop = { skorost: 1, hq_rost: 1, start: 0, pushka: 0 }; UR.vUroven(P, RAW, U, UR.uroven(U, blk), blk); return novayaPartiya(P, seed, 0).doma.map(d => `${d.tip}@${d.x.toFixed(2)},${d.y.toFixed(2)}/${Math.round(d.n)}`).join(' '); };
for (const { u, k, blk } of vse) if (u.doma) ok(pole(blk, 11) === pole(blk, 98765), `${k}: поле меняется от семени`);
for (let b = 1; b <= 15; b++) { const p = [0, 1, 2, 3, 4].filter(j => U.bloki[b - 1].urovni[j].doma).map(j => pole({ blok: b, uroven: j, boss: 0 }, 5)); ok(new Set(p).size === p.length, `блок ${b}: два уровня с одним полем`); }
ok(UR.srednyaya({ '2.1': 3, '2.2': 2, '2.3': 2, '2.4': 3, '2.5': 2 }, 2) === 2.4 && UR.srednyaya({ '2.1': 3 }, 2) === 0.6 && UR.klyuch({ blok: 4, uroven: 1, boss: 0 }) === '4.2', 'средняя звёзд блока: 3,2,2,3,2 — не 2,4');
// 4
const celiSektora = D => [1, 2, 3, 4, 5].map(q => new Set(D.bloki.slice(3 * (q - 1), 3 * q).flatMap(b => b.urovni.map(u => u.cel && u.cel.tip).filter(Boolean))));
const celi = U => celiSektora(U).slice(1).every(s => s.has('uspej') && s.has('derzhis'));
ok(celi(U), 'в секторе 2–5 нет «Успей» или «Продержись»: ' + celiSektora(U).map(s => [...s].join('+') || '—').join(' | '));
{ const slom = JSON.parse(JSON.stringify(U)); for (const b of slom.bloki) for (const u of b.urovni) if (u.cel && u.cel.tip === 'derzhis') u.cel = null; ok(!celi(slom), 'самопроверка: сторож целей не поймал данные без «Продержись»'); }
// 5
if (!process.env.BEZ_ROBOTOV) { const { pohod, ROBOTY } = await import('./progon_urovni.mjs'); const z = pohod(ROBOTY.srednij, 11, true, 60).zap.filter(q => !/^B/.test(q.kl) && +q.kl.split('.')[0] <= 3);
  ok(z.some(q => q.kl === '3.5' && q.win), `средний робот не прошёл блоки 1–3 за 60 партий (дошёл до ${z.length ? z[z.length - 1].kl : '—'})`);
  const t = z.map(q => q.t).sort((a, b) => a - b)[Math.floor(z.length / 2)]; ok(t >= 30, `середина длины уровня в блоках 1–3 у среднего робота ${Math.round(t)} с, нужно от 30`);
  // test_net_steny: новичок проходит весь поход и ни на одном уровне не застревает (тред подстройки 05.12: после переноса 3-го блока сектора на 5-й узел
  // новичок брал 12.4 в 6 %, 15.4 в 1 % партий и не проходил поход за 700 партий). Порог: поход за 400 партий, уровень — не больше 45 попыток, страж — не больше 100.
  const nv = pohod(ROBOTY.novichok, 101, true, 400), pop = {}; for (const q of nv.zap) pop[q.kl] = (pop[q.kl] || 0) + 1; const hud = Object.entries(pop).filter(([k]) => !/^B/.test(k)).sort((a, b) => b[1] - a[1])[0], hudB = Object.entries(pop).filter(([k]) => /^B/.test(k)).sort((a, b) => b[1] - a[1])[0];
  ok(nv.proshel && hud[1] <= 45 && hudB[1] <= 100, `стена: новичок ${nv.proshel ? 'прошёл' : 'не прошёл'} поход за ${nv.partij} партий, дольше всего уровень ${hud[0]} — ${hud[1]} попыток (нужно не больше 45), страж ${hudB[0]} — ${hudB[1]} (не больше 100)`);
  console.log(`  паспорт: новичок прошёл поход за ${nv.partij} партий, дольше всего уровень ${hud[0]} — ${hud[1]} попыток, страж ${hudB[0]} — ${hudB[1]}`);
  console.log(`  паспорт: уровней ${vse.length}, полей проверено ${vse.filter(x => x.u.doma).length}; средний робот: блоки 1–3 за ${z.length} партий, середина длины ${Math.round(t)} с`); }
// test_zhar_bez_obryva (08.12, Роман: «должны усложняться чуть чуть с продвижением»): сектор «Жар» (блоки 13–15, стражи 4–5) не обрыв.
// Средний робот пальцем против «Дирижёра», как в игре: в среднем по сектору не меньше 55 % побед, ни один уровень не ниже 30 %.
// Самопроверка: без своих планет игрока (хозяин 1) на этих полях доля побед ниже — замер это видит.
{ const { partiya, UJ: UJp } = await import('./progon_urovni.mjs'), { LYUDI } = await import('./roboty.mjs'), DIR = { DZ: await import('./dirizher.js'), DJ: JSON.parse(readFileSync(new URL('./dirizher.json', import.meta.url))) };
  const rob = LYUDI['средний пальцем (2,5 с)'], ur = []; for (let b = 13; b <= 15; b++) for (let u = 1; u < 5; u++) ur.push({ blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }); ur.push({ blok: 13, uroven: 0, proigr: 0, vBloke: 0, boss: 4 }, { blok: 16, uroven: 0, proigr: 0, vBloke: 0, boss: 5 });
  const zamer = () => ur.map(s => { let w = 0; for (let i = 0; i < 12; i++) { const sd = 104729 * i + 77; w += partiya(s, 0, 3, rob(sd), sd, true, DIR).win; } return w / 12; });
  const a = zamer(), sr = a.reduce((x, y) => x + y, 0) / a.length, mn = Math.min(...a);
  const kopiya = JSON.stringify(UJp); for (const s of ur) { const u = s.boss ? UJp.strazhi[s.boss - 1] : UJp.bloki[s.blok - 1].urovni[s.uroven]; if (u && u.doma) u.doma = u.doma.filter(d => d[5] !== 1); }
  const b2 = zamer(), sr2 = b2.reduce((x, y) => x + y, 0) / b2.length; Object.assign(UJp, JSON.parse(kopiya));
  ok(sr >= 0.55 && mn >= 0.3, `«Жар» обрыв: средний робот в среднем ${Math.round(sr * 100)} % (нужно ≥ 55), худший уровень ${Math.round(mn * 100)} % (нужно ≥ 30): ${ur.map((s, i) => (s.boss ? "с" + s.boss : s.blok + "." + (s.uroven + 1)) + " " + Math.round(a[i] * 100)).join(", ")}`);
  ok(sr2 < sr - 0.05, `самопроверка: без своих планет игрока «Жар» должен стать труднее (${Math.round(sr2 * 100)} против ${Math.round(sr * 100)} %)`);
  console.log(`  паспорт «Жара»: уровней ${ur.length} × 12 партий; средний робот ${Math.round(sr * 100)} %, худший ${Math.round(mn * 100)} %; без своих планет ${Math.round(sr2 * 100)} %`); }
// test_strazhi_ne_darom (10.12, Роман: «Доделывайте», выбран вариант «стражи труднее, около 60–70 % побед, Сердце не трогать»): с «Дирижёром», как в игре,
// стражи 1–4 не даются даром: у роботов «пальцем» каждый ≤ 82 % побед и ≥ 45 %. Самопроверка: при прежней уступке стража (vnizBoss 2.5) стражи 1 и 3 снова лёгкие.
{ const { partiya } = await import('./progon_urovni.mjs'), { LYUDI } = await import('./roboty.mjs'), DZ = await import('./dirizher.js'), DJ = JSON.parse(readFileSync(new URL('./dirizher.json', import.meta.url)));
  const R = ['новичок пальцем (5 с)', 'средний пальцем (2,5 с)', 'быстрый пальцем (1,2 с)'].map(k => LYUDI[k]);
  const zamer = J => [1, 2, 3, 4].map(q => { let w = 0, n = 0; for (const r of R) for (let i = 0; i < 16; i++) { const sd = 7919 * i + 13; w += partiya({ blok: 3 * q + 1, uroven: 0, proigr: 0, vBloke: 0, boss: q }, 0, 3, r(sd), sd, true, { DZ, DJ: J }).win; n++; } return w / n; });
  const a = zamer(DJ), b = zamer({ ...DJ, vnizBoss: 2.5 }), pr = v => v.map((p, i) => 'с' + (i + 1) + ' ' + Math.round(p * 100) + ' %').join(', ');
  ok(a.every(p => p <= 0.82 && p >= 0.45), `стражи даром или стена: ${pr(a)} (нужно 45–82 %)`);
  ok(Math.max(b[0], b[2]) > 0.85, `самопроверка: при прежней уступке стражи 1 и 3 должны быть лёгкими (${pr(b)})`);
  console.log(`  паспорт стражей: 4 стража × 3 робота × 16 партий с «Дирижёром»: ${pr(a)}; по-старому ${pr(b)}`); }
if (ploho) { console.log(`уровни: ${ploho} провал(ов)`); process.exit(1); } else console.log('уровни: всё на месте');
