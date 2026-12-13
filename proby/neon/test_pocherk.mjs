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
  console.log(`ПАСПОРТ: почерк — заказано: защита, перелив, зевок, удар в ослабшую, расчёт, накопление, галочка, уровень на 3 роботах по 16 партий; вышло: ${z1[0]} / ${z0[0]} / зевков ${zev[0]} / ${a1[0]} (хватило ${a1[1]}) / ${a0[0]}; ${pasp.join('; ')}`);
  return ploho; }
if (process.argv[1] && process.argv[1].endsWith('test_pocherk.mjs')) process.exit(proverit() ? 1 : 0);
