// test_svob_konec: «Партия кончается» (design/neon_svobodno/ariz_konec_2212.md). Ведущий соперник добивает: через svob.bot.dobit.s секунд
// от первого залпа игрока, если у игрока меньше dobit.dolya всех искр, помощь слабому кончается. Без браузера: партии идут тем же замером, что соперник в игре (design/neon_svobodno/zamer_zhivoj).
// Нормы: 1) игрок, который сделал один залп и бросил, в боях 1.1–1.5 проигрывает, и не позже PREDEL_S секунды (было: партия не кончалась вовсе);
// кто не стрелял вовсе, того правило не трогает;
// 2) защита новичка цела: раньше svob.bot.uchenik.zhdet_s его Ядро не берут; 3) слабая рука (дрожь 40) в бою 1.3 не висит дольше PREDEL_S (из 32 партий можно одну, до DOPUSK_S);
// 4) обычной руке до срока ничего не меняется: партии короче dobit.s совпадают с партиями без правила число в число.
// Самопроверка: без правила dobit бросивший не проигрывает — норма 1 обязана быть красной.
import { readFileSync } from 'node:fs';
import { molchit, yavno } from './natyag.js';
import { partiya, telefon, NASTR } from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), B = D.svob.bot, DB = B.dobit, PREDEL_S = 270, MOLCHUN_S = 120, plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const boj = (u, semya, nastr) => partiya({ blok: 1, uroven: u, proigr: 0, vBloke: 0, boss: 0 }, semya, telefon(semya), { predel_s: 400, ...nastr }).r, BEZ = { pravka: { svob: { bot: { dobit: { s: 1e9, molchit_s: 0 } } } } };
nado(DB && DB.s > B.uchenik.zhdet_s && DB.s <= 200 && DB.dolya > 0 && DB.dolya < 0.5, `числа в neon.json: dobit.s ${DB && DB.s} — позже защиты новичка (${B.uchenik.zhdet_s} с) и не позже 200 с; dobit.dolya ${DB && DB.dolya} — только когда соперник ведёт`);
// 1 и 2. Один залп и бросил. 23.12 (ariz_molchit_2312.md): замолчал на molchit_s секунд — соперник не ждёт срока s
const bezd = [], bezdBez = []; for (const u of [0, 1, 2, 3, 4]) { bezd.push(boj(u, 0, { robot: 'Raz' })); bezdBez.push(boj(u, 0, { robot: 'Raz', ...BEZ })); }
const dolyaK = r => { const x = r.sily.at(-1); return x[1] / (x[1] + x[2] || 1); }, otst = bezd.filter(r => r.itog === 2), ravn = bezd.filter(r => r.itog !== 2), dolgo = Math.max(...otst.map(r => r.t)), rano = Math.min(...otst.map(r => r.t));
nado(otst.length >= 3 && dolgo <= PREDEL_S && ravn.every(r => dolyaK(r) >= DB.dolya), `кто сделал один залп и бросил: отстал — проиграл (${otst.length} боёв из 5, самая долгая партия ${dolgo} с, предел ${PREDEL_S}); не проиграл только тот, кто не отстал (${ravn.map(r => r.kl + ': доля искр ' + dolyaK(r).toFixed(2)).join(', ')})`);
nado(rano >= B.uchenik.zhdet_s, `защита новичка цела: самое раннее поражение бросившего на ${rano} с (не раньше ${B.uchenik.zhdet_s})`);
{ const M = DB.molchit_s, bylo = [0, 1, 2, 3, 4].map(u => boj(u, 0, { robot: 'Raz', pravka: { svob: { bot: { dobit: { molchit_s: 0 } } } } })).filter(r => r.itog === 2), sr = a => a.reduce((q, r) => q + r.t, 0) / (a.length || 1);
  nado(M >= 20 && M <= 40 && dolgo <= MOLCHUN_S, `замолчал на ${M} с (живые, кто доигрывает, молчат дольше 25 с в 3 партиях из 608) — проигранный бой кончается: самый долгий ${dolgo} с, предел ${MOLCHUN_S}`); nado(!(Math.max(...bylo.map(r => r.t)) <= MOLCHUN_S), `самопроверка: без molchit_s тот же бой тянется до ${Math.max(...bylo.map(r => r.t))} с, в среднем ${sr(bylo).toFixed(0)} вместо ${sr(otst).toFixed(0)} — норма красная`); }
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
console.log(`ПАСПОРТ svob_konec: заказано — один залп и бросил в боях 1.1–1.5 (5 партий), слабая рука в 1.3 (${slab.length}), умелая рука (30); вышло — бросивший проиграл ${otst.length}, между ${rano} и ${dolgo} с; висящих партий слабой руки ${vis(slab)} (было ${vis(slabBez)}); провалов ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_konec — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_konec: ок');
