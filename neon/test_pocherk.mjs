// Проверка «Почерка» игрока (pocherk.js; design/neon_zerkalo.md): node proby/neon/test_pocherk.mjs. Её же зовёт test_natyag.mjs (шаг 212_natyag).
// Каждый вид жеста — своё маленькое поле с самопроверкой; уровень проверяется делом: роботы разной силы получают уровни в том же порядке.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as PC from './pocherk.js';
import * as PU from './progon_urovni.mjs';
import * as DZ from './dirizher.js';
import { palec, roman } from './roboty.mjs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), RAW = J('neon.json');
export function proverit() { let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } return u; };
  const pole = pl => { const P = primenit(RAW, vybrat(RAW.opyty, {}, '')); delete P.rozhd; delete P.urok; delete P.ur; if (P.rezh) P.rezh.vkl = false; const S = novayaPartiya(P, 1, 0); S.botT = 1e9; S.doma.length = 2; S.doma[0].n = 30; S.doma[1].n = 2;
    for (const [x, y, tip, vlad, n] of pl) S.doma.push({ id: S.doma.length, x, y, tip, vlad, n, ochered: [], strel: 0, udar: 0 }); return [S, P, PC.novyj()]; };
  const zhit = (S, P, Z, s) => { const vidy = []; for (let i = 0; i < s * 30 && !S.itog; i++) { shag(S, P, 1 / 30); const v = PC.shag(Z, S, P); if (v) vidy.push(v); S.sob.length = 0; } return vidy; };
  const K = RAW.pocherk;
  // 1. Защита и перелив: бот бьёт 16 искрами по планете игрока с 6 искрами. Подмога ей — «защита»; та же подмога без удара — «перелив».
  const podmoga = udar => { const [S, P, Z] = pole([[0, -2.5, 'korobok', 1, 6], [2.4, -3.6, 'korzina', 1, 24], [0, 2.5, 'korzina', 2, 32]]); if (udar) poslat(S, P, 4, 2); zhit(S, P, Z, 0.6); poslat(S, P, 3, 2); return [zhit(S, P, Z, 6)[0], Z.zevkov, S.doma[2].vlad]; };
  const z1 = podmoga(true), z0 = podmoga(false); ok(z1[0] === 'zashchita' && z1[1] === 0, `защита: подмога атакованной планете записана как «${z1[0]}», зевков ${z1[1]}`); ok(z0[0] === 'pereliv', `самопроверка: та же подмога без удара записана как «${z0[0]}», нужно «pereliv»`);
  // 2. Зевок: тот же удар, игрок не отвечает — планета потеряна, зевок 1. С подмогой (п. 1) зевков 0.
  const zev = (() => { const [S, P, Z] = pole([[0, -2.5, 'korobok', 1, 6], [2.4, -3.6, 'korzina', 1, 24], [0, 2.5, 'korzina', 2, 32]]); poslat(S, P, 4, 2); zhit(S, P, Z, 6); return [Z.zevkov, S.doma[2].vlad]; })();
  ok(zev[0] === 1 && zev[1] === 2, `зевок: планету отняли без ответа — зевков ${zev[0]}, хозяин ${zev[1]}`);
  // 3. Удар в ослабшую и расчёт: бот услал половину с планеты (24 → 12); удар игрока 16 искрами — «удар», искр хватило. По целой планете — «захват», не хватило.
  const ataka = uslal => { const [S, P, Z] = pole([[0, 1.2, 'korobok', 2, 24], [3, 3.5, 'korobok', 0, 40], [0, -1.6, 'korobok', 1, 32]]); if (uslal) poslat(S, P, 2, 3); zhit(S, P, Z, 0.1); poslat(S, P, 4, 2); return [zhit(S, P, Z, 6)[0], Z.hvatilo, Z.atak]; };
  const a1 = ataka(true), a0 = ataka(false); ok(a1[0] === 'udar' && a1[1] === 1, `удар в ослабшую: записано «${a1[0]}», хватило ${a1[1]} из ${a1[2]}`); ok(a0[0] === 'zahvat' && a0[1] === 0, `самопроверка: по целой планете записано «${a0[0]}», хватило ${a0[1]} (нужно «zahvat», 0)`);
  // 4. Потихоньку: одна необычная партия сдвигает накопленный почерк не больше чем на долю novoe.
  const rov = { temp: 2, ruki: 1, zashchita: 0.5, pereliv: 0.1, udar: 0.1, raschet: 0.6, zevki: 2, zhestov: 20 }; let s = null; for (let i = 0; i < 10; i++) s = PC.nakopit(s, rov, K); const s2 = PC.nakopit(s, { ...rov, temp: 12 }, K);
  ok(Math.abs(s.temp - 2) < 1e-9 && Math.abs(s2.temp - (2 + K.novoe * 10)) < 1e-9, `потихоньку: темп 2 → партия с темпом 12 → стало ${s2.temp.toFixed(2)}, нужно ${(2 + K.novoe * 10).toFixed(2)}`); ok(PC.itog(PC.novyj(), K) === null, 'самопроверка: партия без жестов не должна давать почерк');
  // 5. Галочка: без неё раздела pocherk в партии нет.
  ok(primenit(RAW, vybrat(RAW.opyty, { pocherk: 'vykl' }, '')).pocherk === undefined && !!primenit(RAW, vybrat(RAW.opyty, {}, '')).pocherk, 'галочка pocherk не выключает почерк');
  // 6. Уровень делом: роботы разной силы получают уровни в том же порядке, темп измерен верно.
  const DJ = J('dirizher.json'), UMJ = RAW.um, R = [['как Роман', s => roman(1.6, 3, 0.8, s, UMJ), 3, 1.6], ['средний пальцем', s => palec(2.5, 0.08, 0.04, s), 0, 2.5], ['новичок пальцем', s => palec(5, 0.3, 0.12, s), -1.5, 5]], ur = [], pasp = [];
  for (const [imya, mk, th, tp] of R) { let sost = null, n = 0; for (let b = 1; b <= 13; b += 4) for (let u = 1; u < 5; u++) { const seed = 13 + b * 31 + u, Z = PC.novyj(); PU.partiya({ blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }, th, tp, mk(seed), seed, true, { DZ, DJ, sob: (S, nt, P) => PC.shag(Z, S, P) }); const p = PC.itog(Z, K); if (p) { sost = PC.nakopit(sost, p, K); n++; } }
    const u = PC.uroven(sost, K); ur.push(u); pasp.push(`${imya}: уровень ${u}, темп ${sost.temp.toFixed(1)} с (робот ${tp}), партий ${n}`); ok(n >= 12 && sost.temp > tp * 0.8 && sost.temp < tp * 1.4, `${imya}: темп измерен ${sost.temp.toFixed(2)} с, у робота ${tp} с; партий ${n}`); }
  ok(ur[0] > ur[1] + 10 && ur[1] > ur[2], `уровни роботов не по силе: ${ur.join(' / ')} (нужно: «как Роман» > средний > новичок)`);
  // 7. «Зеркало» (dirizher.js): включается только с накопленным почерком и уровнем не ниже порога; бот берёт темп, руки и ум из почерка × точность; форы на старте нет.
  const KZ = DJ.zerk, silnyj = { n: 5, temp: 1.6, ruki: 1.5, zashchita: 0.5, pereliv: 0.2, udar: 0.25, raschet: 0.85, zevki: 3 }, urS = PC.uroven(silnyj, K), slabyj = { n: 5, temp: 6, ruki: 1, zashchita: 0.1, pereliv: 0.03, udar: 0.02, raschet: 0.5, zevki: 4 }, urSl = PC.uroven(slabyj, K);
  ok(DZ.zerkVkl(DJ, { p: silnyj, acc: 0.8, ur: urS }) && !DZ.zerkVkl(DJ, { p: { ...silnyj, n: KZ.min_partij - 1 }, acc: 0.8, ur: urS }) && !DZ.zerkVkl(DJ, { p: slabyj, acc: 0.8, ur: urSl }) && !DZ.zerkVkl(DJ, null), `зеркало включается не тогда: уровень сильного ${urS}, слабого ${urSl}, порог ${KZ.uroven_ot}`);
  const odna = zerk => { let iskr = 0, nt0 = null; const q = PU.partiya({ blok: 5, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, 5, 1.6, roman(1.6, 3, 0.8, 5, UMJ), 5, true, { DZ, DJ, zerk, sob: (S, nt) => { if (!nt0 && S.t > 5) nt0 = { p: nt.b.dumaet_s, um: nt.um, ruki: nt.ruki }; if (!iskr) iskr = S.doma.filter(d => d.vlad === 2).reduce((a, d) => a + d.n, 0); } }); return { zk: !!q.nt.dz.zk, iskr, ...nt0 }; };
  const m1 = odna({ p: silnyj, acc: 0.8, ur: urS }), m0 = odna(null), umNado = DZ.umPocherka(KZ, silnyj) * 0.8;
  ok(m1.zk && Math.abs(m1.um - umNado) <= KZ.strah.shir + 1e-9 && m1.p >= 1.6 / (0.8 + KZ.strah.shir) - 1e-9 && m1.p <= 1.6 / (0.8 - KZ.strah.shir) + 1e-9 && m1.ruki === 2, `зеркало: пауза бота ${m1.p && m1.p.toFixed(2)} с (темп игрока 1,6 с, точность 0,8), ум ${m1.um && m1.um.toFixed(2)} (нужно ${umNado.toFixed(2)} ± ${KZ.strah.shir}), руки ${m1.ruki} (нужно 2)`);
  const fora = zerk => { const P = PU.sobrat({ blok: 7, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, 5, 1.6, 5, true, { DZ, DJ, zerk }).P.sop; return [P.start, +P.hq_rost.toFixed(2)]; }, f1 = fora({ p: silnyj, acc: 0.8, ur: urS }), f0 = fora(null);
  ok(!m0.zk && (f0[0] > f1[0] || f0[1] > f1[1]) && f1[1] === 1, `фора подстройки: без зеркала Ядро бота +${f0[0]} искр и рост ×${f0[1]}, с зеркалом +${f1[0]} и ×${f1[1]} (нужно меньше и рост ×1)`);
  // 8. Точность после партии: победа игрока — растёт, поражение — падает; ползунок лаборатории её держит.
  const zp = DZ.zerkPosle(DJ, { acc: 0.8 }, true), zm = DZ.zerkPosle(DJ, { acc: 0.8 }, false), zr = DZ.zerkPosle(DJ, { acc: 0.8, ruch: 0.6 }, true);
  ok(Math.abs(zp.acc - 0.8 - KZ.vverh) < 1e-9 && Math.abs(zm.acc - 0.8 + KZ.vniz) < 1e-9 && zr.acc === 0.8 && zr.ruch === 0.6 && Math.abs(DZ.zerkPosle(DJ, null, true).acc - KZ.acc0 - KZ.vverh) < 1e-9, `точность после партии: победа ${zp.acc}, поражение ${zm.acc}, ручная ${zr.acc}`);
  // 9. Ручка работает: против точной копии «как Роман» побеждает реже, чем против неточной.
  const seriya = acc => { let w = 0, n = 0; for (let b = 1; b <= 15; b += 2) for (let u = 1; u < 5; u++) { const seed = 13 + b * 31 + u; w += PU.partiya({ blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }, 3, 1.6, roman(1.6, 3, 0.8, seed, UMJ), seed, true, { DZ, DJ, zerk: { p: silnyj, acc, ur: urS } }).win; n++; } return Math.round(100 * w / n); };
  const wT = seriya(1.15), wN = seriya(0.55); ok(wN >= wT + 10, `ручка точности не работает: побед «как Роман» при точности 0,55 — ${wN} %, при 1,15 — ${wT} % (нужна разница от 10)`);
  console.log(`ПАСПОРТ: зеркало — заказано: порог включения, числа бота из почерка, старт без форы подстройки, точность после партии, ручка на 32 партиях; вышло: уровни ${urS} / ${urSl} (порог ${KZ.uroven_ot}), пауза ${m1.p.toFixed(2)} с, ум ${m1.um.toFixed(2)}, руки ${m1.ruki}, фора подстройки (искры Ядра, рост) с зеркалом +${f1[0]} и ×${f1[1]}, без него +${f0[0]} и ×${f0[1]}, побед игрока ${wN} % при точности 0,55 и ${wT} % при 1,15`);
  console.log(`ПАСПОРТ: почерк — заказано: защита, перелив, зевок, удар в ослабшую, расчёт, накопление, галочка, уровень на 3 роботах по 16 партий; вышло: ${z1[0]} / ${z0[0]} / зевков ${zev[0]} / ${a1[0]} (хватило ${a1[1]}) / ${a0[0]}; ${pasp.join('; ')}`);
  return ploho; }
if (process.argv[1] && process.argv[1].endsWith('test_pocherk.mjs')) process.exit(proverit() ? 1 : 0);
