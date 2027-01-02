// test_rezhisser: Режиссёр тихо выбирает вариант поля под игрока (tehdok.md 4.6, задание К4; Роман 10.12: «алгоритм умный который усложняет уровни под тебя»).
// Чистая проверка правил 1–5 и записи истории. Запуск: node proby/neon/test_rezhisser.mjs. Самопроверки: без правила 2 и без правила 3 замеры обязаны покраснеть.
import { readFileSync } from 'node:fs';
import * as RZ from './rezhisser.js';
import * as UR from './urovni.js';
import { primenit } from './opyty.js';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), D = J('neon.json'), R = D.rezhisser, FK = J('urovni_k.json'), DJ = J('dirizher.json');
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const G = { rezhisser: 1, konstr: 1 }, legko = { pob: 1, minDol: 0.8, t: 30, norma: 45 }, obych = { pob: 1, minDol: 0.5, t: 50, norma: 45 }, gran = { pob: 1, minDol: 0.2, t: 50, norma: 45 }, proigr = { pob: 0, minDol: 0.1, t: 60, norma: 45 };
const blk = (b, u, p = 0) => ({ blok: b, uroven: u, proigr: p, vBloke: p, boss: 0 });
console.log('П1–П4: правила выбора');
nado(RZ.vybrat(R, blk(3, 1, 2), [legko, legko, legko, legko, legko], 'pohod', G) === 'myagkij', 'П1: 2 поражения подряд на 3.2 — мягкий, даже после пяти лёгких побед');
nado(RZ.vybrat(R, blk(3, 1), [legko, legko, legko, legko, legko], 'pobej', G) === 'rovnyj' && RZ.vybrat(R, blk(3, 1), [legko, legko, legko, legko, legko], 'kometa', G) === 'rovnyj' && RZ.vybrat(R, blk(3, 1), [legko, legko, legko, legko, legko], 'drug', G) === 'rovnyj', 'П2: «Побей моё время», комета и вызов друга при истории «5 лёгких побед» — ровный');
{ const sm = RZ.summa(R, [legko, legko, legko, obych, obych]); nado(Math.abs(sm - (3 * R.ochki[0] + 2 * R.ochki[1])) < 1e-9 && sm >= R.tuzhe && RZ.vybrat(R, blk(3, 1), [legko, legko, legko, obych, obych], 'pohod', G) === 'tugoj', `П3: 3 лёгкие победы и 2 обычные (сумма ${sm.toFixed(1)}, порог ${R.tuzhe}) — тугой`); }
nado(RZ.vybrat(R, blk(3, 1, 2), [], 'pohod', { rezhisser: 0, konstr: 1 }) === 'rovnyj' && RZ.vybrat(R, blk(3, 1, 2), [], 'pohod', { rezhisser: 1, konstr: 0 }) === 'rovnyj' && RZ.zapisat(R, [], { k: '3.2', v: 'rovnyj', ...legko }, 'pohod', { rezhisser: 0, konstr: 1 }).length === 0 && RZ.zapisat(R, [], { k: '3.2', v: 'rovnyj', ...legko }, 'pohod', { rezhisser: 1, konstr: 0 }).length === 0, 'П4: галочка rezhisser или konstr выключена — ровный, запись не идёт');
nado(RZ.vybrat(R, blk(3, 1), [proigr, proigr, gran, proigr, obych], 'pohod', G) === 'myagkij' && RZ.vybrat(R, blk(3, 1), [obych, gran, proigr, legko, obych], 'pohod', G) === 'rovnyj' && RZ.vybrat(R, blk(3, 1), [], 'pohod', G) === 'rovnyj', 'три поражения из пяти — мягкий; смешанная история и пустая — ровный');
nado(RZ.ochki(R, legko) === R.ochki[0] && RZ.ochki(R, { ...legko, t: 60 }) === R.ochki[1] && RZ.ochki(R, gran) === R.ochki[2] && RZ.ochki(R, proigr) === R.ochki[3], 'очки: лёгкая победа (доля сил ≥ legko_dol и время ≤ нормы), обычная, на грани, поражение');
console.log('Запись и поля');
{ let ist = []; for (let i = 0; i < 25; i++) ist = RZ.zapisat(R, ist, { k: '4.2', v: 'tugoj', pob: 1, minDol: 0.3, t: 41.4, norma: 45 }, 'pohod', G); const z = ist[ist.length - 1];
  nado(ist.length === 20 && z.k === '4.2' && z.v === 'tugoj' && z.pob === 1 && z.minDol === 0.3 && z.t === 41 && RZ.zapisat(R, ist, { k: '4.2', v: 'rovnyj', ...legko }, 'pobej', G).length === 20, 'история хранит последние 20 записей { k, v, pob, minDol, t }; партия по ссылке в историю не пишется'); }
{ const U = UR.razvernut(FK), b = blk(7, 2), m = UR.uroven(U, b, 'myagkij'), r = UR.uroven(U, b, 'rovnyj'), t = UR.uroven(U, b, 'tugoj'), s = u => u.doma.filter(d => !d[5]).reduce((a, d) => a + d[3] * (d[4] ? 2 : 1), 0);
  nado(m.imya === r.imya && r.imya === t.imya && s(m) < s(r) && s(r) < s(t) && JSON.stringify(m.doma.map(d => [d[0], d[1]])) === JSON.stringify(t.doma.map(d => [d[0], d[1]])), `7.3 «${r.imya}»: у трёх вариантов одно имя и одни места, ничьих искр ${s(m)} < ${s(r)} < ${s(t)}`); }
nado(RZ.bVar(R, 'myagkij') < 0 && RZ.bVar(R, 'rovnyj') === 0 && RZ.bVar(R, 'tugoj') > 0 && DJ.mera.var_k > 0, `поправка меры после партии: мягкий ${RZ.bVar(R, 'myagkij')}, ровный 0, тугой ${RZ.bVar(R, 'tugoj')}; dirizher.json → mera.var_k ${DJ.mera.var_k}`);
{ const vkl = Object.fromEntries(D.opyty.map(o => [o.k, !o.vykl])), P1 = primenit(D, vkl), P2 = primenit(D, { ...vkl, konstr: false }), P3 = primenit(D, { ...vkl, rezhisser: false });
  nado(!!P1.rezhisser && !P2.rezhisser && !P2.konstruktor && !P3.rezhisser && !!P3.konstruktor, 'галочки: rezhisser включена по умолчанию; без konstr Режиссёр не действует (primenit убирает P.rezhisser)'); }
{ const sl = JSON.stringify(D.tekst) + JSON.stringify(J('en.json')); nado(!/"rezhisser"/.test(sl), 'в neon.json → tekst и en.json нет ключа rezhisser'); }
// test_novichok_pustoe_yadro (журнал 14.12: новичок тычет из пустого Ядра раз в полсекунды, 1.2 три поражения подряд и ушёл).
// П5: на 1.2–1.3 мягкий вариант новичку труднее ровного — Режиссёр даёт ровный; на 1.4 мягкий остаётся.
nado(RZ.vybrat(R, blk(1, 1, 2), [proigr, proigr], 'pohod', G) === 'rovnyj' && RZ.vybrat(R, blk(1, 2), [proigr, proigr, proigr, proigr, proigr], 'pohod', G) === 'rovnyj' && RZ.vybrat(R, blk(1, 3, 2), [], 'pohod', G) === 'myagkij', 'П5: 2 поражения на 1.2 и серия поражений на 1.3 — ровный (мягкий там труднее), на 1.4 — мягкий');
nado(RZ.vybrat({ ...R, bez_myagkogo: [] }, blk(1, 1, 2), [], 'pohod', G) === 'myagkij', 'самопроверка П5: без списка bez_myagkogo на 1.2 мягкий');
// Капли: робот-новичок как в журнале (тянет из Ядра раз в 0,45–0,75 с, чаще всего каплю в 1 искру) на 1.2. Капля темпом не считается — соперник не разгоняется.
{ const PU = await import('./progon_urovni.mjs'), DZ = await import('./dirizher.js'), { poslat } = await import('./sim.js'), N = 80;
  const sliv = seed => { let k = seed; const r = () => ((k = (k * 1103515245 + 12345) % 2147483648) / 2147483648); return (S, P) => {
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (hq) { const c = S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - hq.x, a.y - hq.y) - Math.hypot(b.x - hq.x, b.y - hq.y)), t = c[r() < 0.7 ? 0 : Math.min(c.length - 1, 1 + Math.floor(r() * 2))];
      if (t) { if (r() < 0.25) for (const d of S.doma.filter(d => d.vlad === 1)) poslat(S, P, d.id, t.id); else poslat(S, P, hq.id, t.id); } } return 0.45 + r() * 0.3; }; };
  const dola = (dj, robot) => { let w = 0; for (let i = 0; i < N; i++) { const seed = 7919 * i + 13; w += PU.partiya({ blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, robot === 'sliv' ? 0 : 0.5, robot === 'sliv' ? 2.3 : 1.2, robot === 'sliv' ? sliv(seed) : [1.5, 0.15], seed, true, { DZ, DJ: dj }, 'rovnyj').win; } return Math.round(100 * w / N); };
  const bez = { ...DJ, temp: { ...DJ.temp, min_iskr: 1 } }, s1 = dola(DJ, 'sliv'), s0 = dola(bez, 'sliv'), b1 = dola(DJ, 'b'), b0 = dola(bez, 'b');
  nado(DJ.temp.min_iskr >= 2 && s1 >= 15 && Math.abs(b1 - b0) <= 5, `капли: новичок, что тычет из пустого Ядра, берёт 1.2 в ${s1} % (нужно ≥ 15); быстрый робот ${b1} % (без правила ${b0} %, разница ≤ 5)`);
  nado(s0 <= 8, `самопроверка капель: без правила (min_iskr 1) новичок берёт 1.2 в ${s0} % — соперник разгоняется от тычков`);
  console.log(`ПАСПОРТ капель: заказано 1.2, ${N} партий на робота; вышло новичок ${s0} → ${s1} %, быстрый ${b0} → ${b1} %`); }
console.log('Самопроверки');
{ const bez2 = (R, blk, ist, ist2, g) => RZ.vybrat(R, blk, ist, 'pohod', g); nado(bez2(R, blk(3, 1), [legko, legko, legko, legko, legko], 'pobej', G) !== 'rovnyj', 'без правила 2 (ссылка считается походом) — П2 красное: вышел не ровный');
  nado(RZ.vybrat({ ...R, proigr_myagkij: 99 }, blk(3, 1, 2), [legko, legko, legko, legko, legko], 'pohod', G) !== 'myagkij', 'без правила 3 (порог поражений 99) — П1 красное: вышел не мягкий'); }
console.log(`ПАСПОРТ test_rezhisser: заказано П1–П4, запись, поля, галочки и 2 самопроверки; вышло замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length ? 1 : 0);
