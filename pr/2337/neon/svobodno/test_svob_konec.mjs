// test_svob_konec: «Партия кончается» (design/neon_svobodno/ariz_konec_2212.md). Ведущий соперник добивает: через svob.bot.dobit.s секунд
// от первого залпа игрока, если у игрока меньше dobit.dolya всех искр, помощь слабому кончается. Без браузера: партии идут тем же замером, что соперник в игре (design/neon_svobodno/zamer_zhivoj).
// Нормы: 1) игрок, который сделал один залп и бросил, в боях 1.1–1.5 проигрывает, и не позже PREDEL_S секунды (было: партия не кончалась вовсе);
// кто не стрелял вовсе, того правило не трогает;
// 2) защита новичка цела: раньше svob.bot.uchenik.zhdet_s его Ядро не берут; 3) слабая рука (дрожь 40) в бою 1.3 не висит дольше PREDEL_S (из 32 партий можно одну, до DOPUSK_S);
// 4) обычной руке до срока ничего не меняется: партии короче dobit.s совпадают с партиями без правила число в число.
// 23.12, «Правила 17 декабря» (sv_pravila17): правила «Партия кончается» и защиты новичка в них нет нарочно (коммит 60a36f437, neon.json → sv_pravila17 → bot.dobit null, uchenik.blok_do 0).
// Поэтому частей две, обе идут при любых галочках сборки. Часть 1 — нормы 1–4 с правилами без sv_pravila17. Часть 2 — соперник с sv_pravila17 ведёт брошенную партию и слабую руку как в копии 17 декабря
// (../svobodno_1712), число в число: исход, секунда конца и силы сторон по секундам. Пустой набор партий — красное, а не «−Infinity с, зелёное».
// Самопроверка: без правила dobit бросивший не проигрывает — норма 1 обязана быть красной.
import { readFileSync, mkdtempSync, mkdirSync, cpSync, symlinkSync, rmSync } from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { galki, vybrat, primenit } from './opyty.js';
import { nalozhit17 } from './urovni.js';
import { molchit, yavno } from './natyag.js';
import * as ZH from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
const { partiya, telefon } = ZH;
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), B = D.svob.bot, DB = B.dobit, PREDEL_S = 270, MOLCHUN_S = 120, plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const boj = (u, semya, nastr) => partiya({ blok: 1, uroven: u, proigr: 0, vBloke: 0, boss: 0 }, semya, telefon(semya), { predel_s: 400, galki: { sv_pravila17: 'vykl' }, ...nastr }).r, BEZ = { pravka: { svob: { bot: { dobit: { s: 1e9, molchit_s: 0 } } } } };
nado(DB && DB.s > B.uchenik.zhdet_s && DB.s <= 200 && DB.dolya > 0 && DB.dolya < 0.5, `числа в neon.json: dobit.s ${DB && DB.s} — позже защиты новичка (${B.uchenik.zhdet_s} с) и не позже 200 с; dobit.dolya ${DB && DB.dolya} — только когда соперник ведёт`);
console.log(`Часть 1. Без sv_pravila17 (в сборке эта галочка ${galki(D.opyty, {}).sv_pravila17 ? 'включена, игра идёт по части 2' : 'выключена, игра идёт по этой части'})`);
// 1 и 2. Один залп и бросил. 23.12 (ariz_molchit_2312.md): замолчал на molchit_s секунд — соперник не ждёт срока s
const bezd = [], bezdBez = []; for (const u of [0, 1, 2, 3, 4]) { bezd.push(boj(u, 0, { robot: 'Raz' })); bezdBez.push(boj(u, 0, { robot: 'Raz', ...BEZ })); }
const dolyaK = r => { const x = r.sily.at(-1); return x[1] / (x[1] + x[2] || 1); }, otst = bezd.filter(r => r.itog === 2), ravn = bezd.filter(r => r.itog !== 2), dolgo = Math.max(...otst.map(r => r.t)), rano = Math.min(...otst.map(r => r.t));
nado(otst.length >= 3 && dolgo <= PREDEL_S && ravn.every(r => dolyaK(r) >= DB.dolya), `кто сделал один залп и бросил: отстал — проиграл (${otst.length} боёв из 5, самая долгая партия ${dolgo} с, предел ${PREDEL_S}); не проиграл только тот, кто не отстал (${ravn.map(r => r.kl + ': доля искр ' + dolyaK(r).toFixed(2)).join(', ')})`);
nado(otst.length > 0 && rano >= B.uchenik.zhdet_s, `защита новичка цела: самое раннее поражение бросившего на ${rano} с (не раньше ${B.uchenik.zhdet_s})`);
{ const M = DB.molchit_s, bylo = [0, 1, 2, 3, 4].map(u => boj(u, 0, { robot: 'Raz', pravka: { svob: { bot: { dobit: { molchit_s: 0 } } } } })).filter(r => r.itog === 2), sr = a => a.reduce((q, r) => q + r.t, 0) / (a.length || 1);
  nado(otst.length > 0 && M >= 20 && M <= 40 && dolgo <= MOLCHUN_S, `замолчал на ${M} с (живые, кто доигрывает, молчат дольше 25 с в 3 партиях из 608) — проигранный бой кончается: самый долгий ${dolgo} с, предел ${MOLCHUN_S}`); nado(!(Math.max(...bylo.map(r => r.t)) <= MOLCHUN_S), `самопроверка: без molchit_s тот же бой тянется до ${Math.max(...bylo.map(r => r.t))} с, в среднем ${sr(bylo).toFixed(0)} вместо ${sr(otst).toFixed(0)} — норма красная`); }
{ // Что считать молчанием: каждая строка — [состояние, доля сил игрока, начало отсчёта, ждём]
  const V = { t: 100, poslano: 3, poslT: 60 }, kto = (S, d = 0.3, nachT = 0, dop = {}) => molchit(S, { nachT }, { svob: D.svob, ...dop }, d), sluchai = [
    ['молчит 40 с и отстаёт — брошен', kto(V), true], ['только что коснулся поля', kto({ ...V, kasPosl: 95 }), false], ['палец ведёт прицел', kto({ ...V, teleg: { 1: { cel: 2 } } }), false],
    ['впереди и копит искры', kto(V, 0.6), false], ['Ядро стража взорвалось 10 с назад', kto({ ...V, strazhT: 90 }), false], ['вернулся в отложенную партию 5 с назад', kto(V, 0.3, 95), false],
    ['ни разу не стрелял, 30 с', kto({ t: 30, poslano: 0, poslT: -99 }), false], ['ни разу не стрелял, 100 с', kto({ t: 100, poslano: 0, poslT: -99 }), true], ['урок, ни разу не стрелял', kto({ t: 100, poslano: 0, poslT: -99 }, 0.3, 0, { uchenik: 40 }), false]];
  const mimo = sluchai.filter(q => q[1] !== q[2]).map(q => q[0]); nado(!mimo.length, `молчание узнаётся верно: ${sluchai.length - mimo.length} случаев из ${sluchai.length}${mimo.length ? ' — мимо: ' + mimo.join('; ') : ''}`); }
{ // Явный перевес: ведём долю сил игрока по секундам, ждём, на какой секунде соперник начнёт добивать (-1 — не начнёт)
  const kogda = (doli, b = 150, dop = {}, db = DB) => { const T = {}, Q = { svob: { bot: { dobit: db } }, ...dop }; for (let i = 0; i < doli.length * 10; i++) if (yavno({}, T, Q, b, doli[Math.floor(i / 10)], 0.1)) return +(i / 10).toFixed(1); return -1; }, m = (d, n) => Array(n).fill(d);
  const t = kogda(m(0.1, 12)), sl = [['сразу не добивает', t >= DB.yav_s - 0.2 && t <= DB.yav_s + 0.2], ['у игрока треть сил — не добивает', kogda(m(0.33, 30)) === -1], ['искр у соперника мало — начало боя', kogda(m(0.1, 30), 60) === -1], ['урок блока 1', kogda(m(0.1, 30), 150, { uchenik: 40 }) === -1], ['игрок вырвался — отсчёт сначала', kogda([...m(0.1, 3), ...m(0.3, 1), ...m(0.1, 3), ...m(0.3, 9)]) === -1], ['самопроверка: без yav_s правила нет', kogda(m(0.1, 30), 150, {}, { ...DB, yav_s: 0 }) === -1]], mimo = sl.filter(q => !q[1]).map(q => q[0]);
  nado(!mimo.length, `явный перевес: соперник добивает на ${t} с; случаев верно ${sl.length - mimo.length} из ${sl.length}${mimo.length ? ' — мимо: ' + mimo.join('; ') : ''}`); }
const samo = bezdBez.filter(r => r.itog === 2).length < bezdBez.length; console.log((samo ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: без правила бросивший проигрывает ${bezdBez.filter(r => r.itog === 2).length} из ${bezdBez.length} партий за 400 с — норма 1 красная`); if (!samo) plokho.push('самопроверка');
{ const a = boj(2, 0, { robot: 'Nic' }), b = boj(2, 0, { robot: 'Nic', ...BEZ }); nado(a.itog === b.itog && a.t === b.t, `кто не стрелял вовсе, того правило не трогает: партия та же (${a.t} с, итог ${a.itog})`); }
// 3. Слабая рука в 1.3
const slab = [], slabBez = []; for (let s = 0; s < 32; s++) { slab.push(boj(2, s, { robot: 'N18', drozh: 40 })); slabBez.push(boj(2, s, { robot: 'N18', drozh: 40, ...BEZ })); }
/* 22.12 (PR 2185): норма «0 из 16» зависела от зёрен. На 96 зёрнах дольше 270 с идёт 1 партия и до правки (зерно 69, 295,8 с), и после (зерно 3, 274,9 с). Партий вдвое больше, допуск — одна не дольше DOPUSK_S */
const DOPUSK_S = 300, dolgaya = a => Math.max(...a.map(r => r.t)), vis = a => a.filter(r => r.t > PREDEL_S).length;
nado(vis(slab) <= 1 && dolgaya(slab) <= DOPUSK_S, /* «Часы соперника» (ariz_chasy_2212.md) сами убрали висящие партии слабой руки, поэтому «без правила висит» больше не норма; что правило работает, держит самопроверка нормы 1 */ `слабая рука (дрожь 40), бой 1.3, ${slab.length} партий: дольше ${PREDEL_S} с — ${vis(slab)}, можно 1; самая долгая ${dolgaya(slab)} с, можно ${DOPUSK_S} (без правила ${vis(slabBez)})`);
// 4. Обычная рука
let te = 0, vsego = 0; for (const u of [0, 1, 2, 3, 4]) for (let s = 0; s < 6; s++) { const a = boj(u, s, { robot: 'Z12' }), b = boj(u, s, { robot: 'Z12', ...BEZ }); if (b.t < DB.s) { vsego++; if (a.itog === b.itog && a.t === b.t) te++; } }
nado(vsego >= 25 && te === vsego, `умелая рука: партии короче ${DB.s} с те же число в число — ${te} из ${vsego}`);
// Часть 2. С sv_pravila17: поля, уроки, трудность и «Дирижёр» 17 декабря ложатся, как их кладёт main.js (urovni_17.json), соперник сверяется с копией ../svobodno_1712.
// Нарочно новое на время сверки снято, как в test_svob_pravila17: svob.svoya (подмога не теряется) и rozhd.ot_kamnya (планета не рождается на камне).
console.log('Часть 2. С sv_pravila17: как 17 декабря'); let p17 = '';
{ const F = JSON.parse(readFileSync(new URL('./urovni_17.json', import.meta.url))), G = { sv_pravila17: 'vkl' }, SVERKA = { svob: { svoya: null }, rozhd: { ot_kamnya: -99 } };
  nalozhit17(ZH.UJ, ZH.D0, F); Object.assign(ZH.MJ.trudnost_ur, F.trudnost_ur); Object.assign(ZH.DIRIZHER, F.dirizher);
  // тот же замер поверх копии 17 декабря: временная папка, где proby/neon/svobodno — ссылка на копию
  const T = mkdtempSync(path.join(os.tmpdir(), 'svob_konec-')), Z = new URL('../../../design/neon_svobodno/', import.meta.url); let ET;
  try { mkdirSync(path.join(T, 'proby/neon'), { recursive: true }); symlinkSync(fileURLToPath(new URL('../svobodno_1712', import.meta.url)), path.join(T, 'proby/neon/svobodno')); for (const d of ['zamer', 'zamer_zhivoj']) cpSync(fileURLToPath(new URL(d, Z)), path.join(T, 'design/neon_svobodno', d), { recursive: true }); ET = await import(pathToFileURL(path.join(T, 'design/neon_svobodno/zamer_zhivoj/zhivoj.mjs'))); } finally { rmSync(T, { recursive: true, force: true }); }
  const mesto = u => ({ blok: 1, uroven: u, proigr: 0, vBloke: 0, boss: 0 }), et = (u, s, o) => ET.partiya(mesto(u), s, { ...telefon(s), pristrel: 0 }, { predel_s: 400, pravka: { svob: { bot: { uchenik: {} } } } /* раздела «Соперник учится» в копии нет, замер его спрашивает */, ...o }).r, nash = (u, s, o, pravka) => partiya(mesto(u), s, telefon(s), { predel_s: 400, galki: G, pravka, ...o }).r;
  const zakaz = [...[0, 1, 2, 3, 4].flatMap(u => [[u, 0, { robot: 'Raz' }], [u, 0, { robot: 'Nic' }]]), ...Array.from({ length: 32 }, (_, s) => [2, s, { robot: 'N18', drozh: 40 }])], klyuch = r => JSON.stringify([r.itog, r.t, r.sily]), etalon = zakaz.map(q => et(...q)), sverit = pravka => zakaz.map((q, i) => { const r = nash(...q, pravka); return { r, ta: klyuch(r) === klyuch(etalon[i]) }; });
  const chisla = primenit(ZH.D0, vybrat(ZH.D0.opyty, G)).svob.bot; nado(chisla.dobit === null && chisla.uchenik.blok_do === 0, `в числах боя «Партия кончается» снята (${JSON.stringify(chisla.dobit)}), «Соперник учится» молчит (blok_do ${chisla.uchenik.blok_do})`);
  const V = sverit(SVERKA), sovp = V.filter(q => q.ta).length, zhivyh = V.filter(q => q.r.t > 5 && q.r.dir > 5 && q.r.sily.length > 5).length; nado(zhivyh === zakaz.length && zakaz.length === 42, `партии сыграны на деле: ${zhivyh} из ${zakaz.length} дольше 5 с с ходящим соперником`);
  nado(sovp === zakaz.length, `брошенная партия, стоящий игрок (бои 1.1–1.5) и слабая рука (бой 1.3) как 17 декабря, число в число: ${sovp} из ${zakaz.length}${V.map((q, i) => q.ta ? '' : ` — ${q.r.kl} ${zakaz[i][2].robot} ${zakaz[i][1]}: ${q.r.t} с вместо ${etalon[i].t}`).filter(Boolean).slice(0, 4).join('')}`);
  const g17 = ZH.D0.opyty.find(o => o.k === 'sv_pravila17').pravka.svob.bot; delete g17.dobit; const L = sverit(structuredClone(SVERKA)).filter(q => q.ta).length; g17.dobit = null; nado(L < zakaz.length, `самопроверка: вернули «Партия кончается» — с 17 декабря совпало ${L} из ${zakaz.length}, обязано разойтись`);
  const igra = [0, 1, 2, 3, 4].map(u => nash(u, 0, { robot: 'Raz' }, null)); p17 = `; с правилами 17 декабря: сверено ${zakaz.length} партий, те же ${sovp}; брошенная партия в игре: ${igra.map(r => `${r.kl} ${r.itog ? 'проиграна на ' + r.t + ' с' : 'не кончилась за 400 с'}`).join(', ')}`; }
console.log(`ПАСПОРТ svob_konec: заказано — один залп и бросил в боях 1.1–1.5 (5 партий), слабая рука в 1.3 (${slab.length}), умелая рука (30); вышло — бросивший проиграл ${otst.length}, между ${rano} и ${dolgo} с; висящих партий слабой руки ${vis(slab)} (было ${vis(slabBez)})${p17}; провалов ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_konec — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_konec: ок');
