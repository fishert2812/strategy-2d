// Проверка блоков по 5 уровней и «Мерки»: node proby/neon/test_blok.mjs. Разбор — design/neon_podstroika_dofamin.md.
import { readFileSync } from 'node:fs';
import * as BL from './blok.js';
import * as MK from './merka.js';
import * as NT from './natyag.js';
import { novayaPartiya, shag, botHod, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { sopernik, nastroit } from './lestnica.js';
const json = p => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const M = json('./merka.json'), NJ = json('./natyag.json'), RAW = json('./neon.json');
let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } };

// 1. Поход: 15 блоков по 5 уровней и 5 боссов на двух полях каждый = 85 побед; узлы карты идут 1…30 без пропусков и назад не падают.
{ let s = BL.izStupeni(1), uzly = [], n = 0; while (!BL.konec(s) && n < 200) { uzly.push(BL.stupen(s)); s = BL.posle(s, true).sost; n++; }
  ok(n === 85, `побед на поход ${n}, а должно 85`); ok(new Set(uzly).size === 30 && uzly.every((u, i) => i === 0 || u >= uzly[i - 1]), 'узлы карты идут не по порядку');
  ok(BL.posle(BL.izStupeni(13), false).chto === 'povtor' && BL.stupen(BL.posle(BL.izStupeni(13), false).sost) === 13, 'поражение откатывает по карте');
  ok(BL.semya && [...Array(15)].every((_, i) => [0, 1, 2, 3, 4].every(u => BL.uzel({ blok: i + 1, uroven: u, boss: 0 }) % 6 !== 0)), 'обычный уровень блока стоит на узле стража (Роман 05.12, кадр «Узел 12 · В бой»)');
  const k = BL.kartaBlokov(BL.izStupeni(13)); ok(k.length === 20 && k.filter(x => x.tut).length === 1 && k.filter(x => x.zazhzhen).length === 8, 'карта блоков: 20 остановок, 8 зажжено на узле 13'); }

// 2. Кривая блока: натяг соперника растёт от уровня 1 к 5, босс не мягче 4-го; поражение на уровне смягчает.
{ const x = [0, 1, 2, 3, 4].map(u => MK.natyag(M, 0, u, 0)); ok(x.every((v, i) => i === 0 || v > x[i - 1]), 'натяг не растёт по уровням: ' + x.map(v => v.toFixed(2)));
  ok(MK.natyag(M, 0, 'boss', 0) > x[3], 'босс мягче 4-го уровня'); ok(MK.natyag(M, 0, 4, 0, 2) < x[4], 'поражение не смягчает уровень'); }

// 2а. Без блоков (узел = одна партия) кривая берёт уровень bez_bloka: натяг и рычаги — числа, а не NaN (было: пустое число в json — соперник без Ядра).
{ const x = MK.natyag(M, 0, M.bez_bloka, MK.trudnost(M, 4, 'p')), r = MK.rychagi(M, NJ, x, 3); ok([x, r.dumaet_s, r.zapas, r.oshibka].every(Number.isFinite), `без блоков натяг ${x}, рычаги ${JSON.stringify(r)}`); ok(!Number.isFinite(MK.natyag({ ...M, cel: [] }, 0, M.bez_bloka, 0)), 'самопроверка: пустая кривая должна давать не число'); }

// 3. Бот не быстрее игрока (слово Романа 05.12): пауза бота не короче темпа при любом натяге.
for (const x of [-6, -2, 0, 2, 4]) { const r = MK.rychagi(M, NJ, x, 2); ok(r.dumaet_s >= 2 * M.rMin - 1e-9, `натяг ${x}: бот ходит раз в ${r.dumaet_s.toFixed(2)} с при темпе игрока 2 с`); }

// 4. Серии не уносят: 5 лёгких побед подряд поднимают меру не больше чем на 5 × D; сторож ловит старую подстройку (самопроверка).
const seriya = posle => { let s0 = posle.start(), s = s0; for (let i = 0; i < 5; i++) s = posle.shag(s); return posle.val(s) - posle.val(s0); };
const merka = { start: () => MK.novoe(M), shag: s => MK.posle(M, s, { pobeda: true, minDol: 0.7, maxDol: 0.9, x: 0, b: 0 }), val: s => s.th };
const staraya = { start: () => NT.novoe(NJ, true), shag: s => NT.posle(NJ, s, true, 0.6, { maxDol: 0.9, t: 50, umno: true }), val: s => s.s };
const storozh = d => d <= 5 * M.D + 1e-9;
ok(storozh(seriya(merka)), `5 побед подряд подняли меру на ${seriya(merka).toFixed(2)}`);
ok(!storozh(seriya(staraya)), 'самопроверка: сторож не видит разгона старой подстройки'); // старая: +1,86 силы за 5 побед

// 5. Робот (ход раз в 3 с) на узле 8: на 1-м уровне выигрывает чаще, чем на 5-м.
{ const dolya = u => { let w = 0; for (let i = 0; i < 48; i++) { const P = primenit(RAW, vybrat(RAW.opyty, {})); for (const o of RAW.opyty) if (o.zakon) delete P[o.k]; if (P.rezh) P.rezh.vkl = false; /* 48 партий: на 24 разброс ±9 п. давал ложный провал */
    const sop = sopernik(P.lestnica, RAW.soperniki.spisok, 8); sop.boss = false; const ur = nastroit(P, sop); delete P.cel; delete P.urok;
    const x = MK.natyag(M, 0, u, MK.trudnost(M, 8, 'p')), r = MK.rychagi(M, NJ, x, 3); P.sop.start += r.zapas;
    const S = novayaPartiya(P, 100 + i * 13, ur), T = NT.nachalo({ ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } }, S, P, 0, true); T.b = { dumaet_s: r.dumaet_s, oshibka: r.oshibka };
    let t = 2; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); NT.shag({ ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } }, T, S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3; botHod(S, P, 1, 0.15); } }
    w += S.itog === 1; } return w / 48; };
  const d1 = dolya(0), d5 = dolya(4); console.log(`  робот на узле 8: уровень 1 — ${Math.round(d1 * 100)} % побед, уровень 5 — ${Math.round(d5 * 100)} %`);
  ok(d1 > d5 + 0.15, 'разгона в блоке нет'); }

// 6. «Дирижёр» (dirizher.js, design/neon_dirizher.md): робот «Соня пальцем» (один посыл раз в 7 с, половина ходов не считая) в первых партиях похода.
// Заказано: с дирижёром она выигрывает не меньше 70 % и два поражения подряд — редкость; бот ни разу не ходит быстрее её живого темпа; кто не играет — не выигрывает.
// Самопроверка: без дирижёра (как Неон 110, когда Соня проиграла дважды) тот же сторож обязан быть красным.
{ const { partiya } = await import('./progon_urovni.mjs'), { palec } = await import('./roboty.mjs'), DZ = await import('./dirizher.js'), DJ0 = json('./dirizher.json'), DJ = DJ0;
  const serii = (dir, robot, SER = 14, N = 6, DJ = DJ0) => { let w = 0, n = 0, dva = 0, vyt = 0, bystree = 0, ryv = 0, t = 0;
    for (let k = 0; k < SER; k++) { let blk = { blok: 1, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, ms = MK.novoe(M), pred = true, bylo = false;
      for (let i = 0; i < N; i++) { const seed = 1000 * k + 11 + i * 7, r = partiya(blk, ms.th, ms.temp, robot(seed), seed, true, dir && { DZ, DJ }); n++; w += r.win; t += r.t; vyt += r.win && r.minDol <= 0.35; if (!r.win && !pred) bylo = true; pred = r.win;
        if (r.nt.dz) { bystree += r.nt.dz.bystree; ryv += r.nt.dz.vol; } ms = dir ? DZ.posle(DJ, M, ms, { pobeda: r.win, minDol: r.minDol, maxDol: r.maxDol, x: r.x, b: r.b }, r.S, r.nt) : MK.posle(M, ms, { pobeda: r.win, minDol: r.minDol, maxDol: r.maxDol, x: r.x, b: r.b }, r.S); blk = BL.posle(blk, r.win).sost; }
      dva += bylo; } return { pobed: w / n, dva: dva / SER, vyt: vyt / (w || 1), bystree, ryv: ryv / n, t: t / n, n }; };
  const sonya = s => palec(7, 0.5, 0.2, s), storozh = q => q.pobed >= 0.7 && q.dva <= 0.45, a = serii(true, sonya), b = serii(false, sonya), spit = serii(true, () => () => 5, 3, 3);
  console.log(`  ПАСПОРТ «Дирижёр»: заказано 14 серий по 6 партий робота «Соня», сыграно ${a.n}; побед ${Math.round(a.pobed * 100)} % (без дирижёра ${Math.round(b.pobed * 100)} %), два поражения подряд в ${Math.round(a.dva * 100)} % серий (без — ${Math.round(b.dva * 100)} %), «вытащил» ${Math.round(a.vyt * 100)} % побед, рывков на Ядро за партию ${a.ryv.toFixed(1)}, партия ${Math.round(a.t)} с, ходов бота быстрее игрока ${a.bystree}`);
  ok(storozh(a), `«Соня» с дирижёром: побед ${Math.round(a.pobed * 100)} %, два поражения подряд в ${Math.round(a.dva * 100)} % серий`); ok(!storozh(b), 'самопроверка: без дирижёра сторож «Сони» должен быть красным');
  ok(a.bystree === 0, `бот ходил быстрее игрока ${a.bystree} раз`); ok(serii(true, sonya, 3, 3, { ...DJ0, pauza: { ...DJ0.pauza, strogo: false } }).bystree > 0, 'самопроверка: без правила strogo сторож темпа должен быть красным'); ok(a.ryv > 0.3, 'рывков на Ядро нет'); ok(spit.pobed === 0, 'кто не играет — выиграл');
  // Рывок не добивает: Ядру игрока 30 искр, у бота четыре планеты по 40 — после рывка и 20 с без единого хода игрока Ядро живо; самопроверка: рывок «с перебором» Ядро берёт.
  const proba = (ost, ushel) => { const P = primenit(RAW, vybrat(RAW.opyty, {})); for (const o of RAW.opyty) if (o.zakon) delete P[o.k]; if (P.rezh) P.rezh.vkl = false; const S = novayaPartiya(P, 5, 0); S.botT = Infinity;
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); hq.n = 30; let k = 0; for (const d of S.doma) if (d.vlad === 0 && k < 4) { d.vlad = 2; d.n = 40; k++; }
    const n = DZ.ryvok({ ...DJ, vol: { ...DJ.vol, ...(ost == null ? {} : { minUdar: 0, dolya: 9 }) } }, S, P, ost ?? DJ.vol.ostatok); if (ushel) poslat(S, P, hq.id, S.doma.find(d => d.vlad === 0).id); for (let i = 0; i < 30 * 20 && !S.itog; i++) { shag(S, P, 1 / 30); S.sob.length = 0; } return { n, zhivo: hq.vlad === 1 && !S.itog, ost: hq.n }; };
  const r1 = proba(), r3 = proba(null, true), r2 = proba(-40); ok(r3.n > 0 && r3.zhivo, 'игрок услал половину Ядра сразу после рывка — Ядро взято'); ok(r1.n > 0 && r1.zhivo, `рывок ${r1.n} искр: Ядро игрока ${r1.zhivo ? 'живо' : 'взято'}`); ok(!r2.zhivo, 'самопроверка: рывок с перебором должен брать Ядро'); }

// test_lestnica_urovnej (Роман 08.12: «Уровни как будто ранжомные ! Не продуманные !… должны усложняться чуть чуть с продвижением»):
// у каждого из 80 уровней своя замеренная трудность (merka.json → trudnost_ur), её берёт подстройка; цель доли побед того же уровня блока
// ниже от блока к блоку (лестница), у «Дирижёра» тоже. Самопроверка: без trudnost_ur уровни одного узла (второй и третий уровень блока) получают соперника как узел.
{ const DJ = json('./dirizher.json'), kl = []; for (let b = 1; b <= 15; b++) for (let u = 1; u <= 5; u++) kl.push(b + '.' + u); for (let q = 1; q <= 5; q++) kl.push('с' + q);
  const net = kl.filter(k => typeof (M.trudnost_ur || {})[k] !== 'number'); ok(!net.length, `трудность замерена не у всех уровней: нет у ${net.join(', ')}`);
  const lg = p => Math.log(p / (1 - p)), x = (bk, u, M2 = M) => MK.natyag(M2, 0, u, MK.trudnost(M2, BL.stupen(bk), 'p', `${bk.blok}.${u + 1}`), 0, MK.blokNomer(bk));
  const ras = [1, 4, 7, 10, 13, 15].map(b => MK.vLestnice(M.lestnica, M.cel[2], b)), rasD = [1, 7, 15].map(b => MK.vLestnice(DJ.lestnica, DJ.cel[2], b));
  ok(ras.every((v, i) => !i || v < ras[i - 1]) && rasD.every((v, i) => !i || v < rasD[i - 1]) && ras[ras.length - 1] >= M.lestnica.min - 1e-9, `лестница: цель 3-го уровня по блокам 1,4,7,10,13,15 — ${ras.map(v => v.toFixed(2))}, у «Дирижёра» 1,7,15 — ${rasD.map(v => v.toFixed(2))}`);
  const TU = M.trudnost_ur || {}, bp = [...Array(15)].map((_, i) => i + 1).sort((p, q) => (TU[q + '.3'] - TU[q + '.2']) - (TU[p + '.3'] - TU[p + '.2']))[0]; // блок, где по замеру роботов третий уровень труднее второго сильнее всего (пару выбирают числа trudnost_ur: их пересчитывают после правки полей и кривой силы)
  const tr = x({ blok: bp, uroven: 2 }, 2), le = x({ blok: bp, uroven: 1 }, 1), bez = { ...M, trudnost_ur: null };
  ok(tr < le - 0.3, `трудный уровень ${bp}.3 должен получить соперника слабее лёгкого ${bp}.2: натяг ${tr.toFixed(2)} против ${le.toFixed(2)}`);
  ok(!(x({ blok: bp, uroven: 2 }, 2, bez) < x({ blok: bp, uroven: 1 }, 1, bez) - 0.3), `самопроверка: без trudnost_ur узел один — ${bp}.3 не должен получить соперника слабее`);
  console.log(`ПАСПОРТ лестницы: уровней с замером ${kl.length - net.length}/${kl.length}; цель 3-го уровня блоки 1→15: ${ras[0].toFixed(2)} → ${ras[ras.length - 1].toFixed(2)}; натяг ${bp}.3 ${tr.toFixed(2)}, ${bp}.2 ${le.toFixed(2)}`); }

// З4 «страж на двух полях» (design/neon_asd/sborka_obertka.md): победа на первом поле — страж отступает (faza: 1), на втором — пал; поражение на втором назад не возвращает; старое сохранение без faza — первое поле.
{ const UR = await import('./urovni.js'), UJ = json('./urovni.json'), s0 = { blok: 4, uroven: 0, proigr: 0, vBloke: 0, boss: 1, faza: 0 };
  const strazh = posle => { const a = posle(s0, true), b = posle({ ...s0, faza: 1 }, false), c = posle({ ...s0, faza: 1 }, true), st = { blok: 4, uroven: 0, proigr: 0, vBloke: 0, boss: 1 }, d = posle(st, true);
    return a.chto === 'faza' && a.sost.boss === 1 && a.sost.faza === 1 && b.chto === 'povtor' && b.sost.faza === 1 && b.sost.boss === 1 && c.chto === 'boss' && c.sost.boss === 0 && !c.sost.faza && d.chto === 'faza' && d.sost.faza === 1; };
  ok(strazh(BL.posle), 'П1, П4, П6: победа на первом поле стража → faza: 1 и chto «faza»; поражение на втором → faza: 1, boss: 1; победа на втором → «boss»; сохранение без faza играет первое поле');
  ok(!strazh((s, p) => p && s.boss ? { sost: { ...s, boss: 0 }, chto: 'boss' } : BL.posle(s, p)), 'самопроверка: posle, который сразу отдаёт «boss», должен краснеть');
  let inache = 9; for (let q = 1; q <= 5; q++) { const a = UR.uroven(UJ, { boss: q }), b = UR.uroven(UJ, { boss: q, faza: 1 }), bez = UR.uroven(UJ, { boss: q, faza: 0 }); inache = Math.min(inache, b.doma.filter(d => !a.doma.some(e => e[0] === d[0] && e[1] === d[1])).length); ok(bez.doma === a.doma && JSON.stringify(a.dop || []) === JSON.stringify(b.dop || []), 'страж ' + q + ': без faza — первое поле, закон второго поля тот же'); }
  ok(inache >= 3 && BL.semya({ boss: 1, faza: 1 }) !== BL.semya({ boss: 1 }) && BL.semya({ boss: 1, faza: 0 }) === BL.semya({ boss: 1 }), 'П2: на втором поле каждого стража не меньше 3 планет стоят иначе, у него своё зерно');
  console.log(`ПАСПОРТ стража на двух полях: стражей 5, иначе стоят не меньше ${inache} планет на каждом втором поле`); }

// Две вкладки (игрок 08, 11.12): одна партия в двух вкладках; в B победа, в A (память: старое место) поражение — место в походе не уходит назад.
{ let s = BL.izStupeni(1), mesta = [], n = 0; while (!BL.konec(s) && n < 200) { mesta.push(BL.poryadok(s)); s = BL.posle(s, true).sost; n++; } mesta.push(BL.poryadok(s));
  ok(mesta.every((m, i) => i === 0 || m > mesta[i - 1]), 'порядок места не растёт на всём походе');
  const A = { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, B = BL.posle(A, true).sost, plan = [];
  for (const pobeda of [false, true]) { const r = BL.svesti(A, B, pobeda); plan.push(r.sost.uroven); ok(BL.poryadok(r.sost) >= BL.poryadok(B), `старая вкладка (${pobeda ? 'победа' : 'поражение'}) откатила место на ${r.sost.blok}.${r.sost.uroven + 1}`); }
  const vtor = BL.svesti(A, { ...A, proigr: 1, vBloke: 1 }, false).sost; ok(vtor.proigr === 2 && vtor.uroven === 1, `то же место: поражения двух вкладок не сложились (proigr ${vtor.proigr})`);
  const sb = BL.svesti(A, null, true).sost; ok(sb.uroven === 2, 'без сохранённого места итог не записан как раньше');
  const st = { blok: 4, uroven: 0, proigr: 0, vBloke: 0, boss: 1, faza: 1 }; ok(BL.poryadok(BL.svesti({ ...st, faza: 0 }, st, false).sost) === BL.poryadok(st), 'страж: старая вкладка вернула на первое поле');
  ok(BL.poryadok(BL.posle(A, false).sost) < BL.poryadok(B), 'самопроверка: старое posle от памяти вкладки должно откатывать место');
  console.log(`ПАСПОРТ двух вкладок: заказано B победа на 2.2 → место 2.3, затем A поражение и победа на 2.2; вышло место 2.${plan.map(u => u + 1).join(' и 2.')}, мест по походу проверено ${mesta.length}`); }

console.log(ploho ? `ПРОВАЛОВ: ${ploho}` : 'блоки и «Мерка»: всё в порядке'); process.exit(ploho ? 1 : 0);
