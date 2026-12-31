// test_svob_tri_mesta: три места «Правил 17 декабря», исправленные по слову Романа 01.01 («Поправить все три»). АРИЗ design/tri_mesta_0101/ariz_tri_mesta.md
// 1) остался с одним Ядром и молчишь — соперник добивает; есть хоть одна планета, прицел или свежий залп — не торопит; 2) планета не рождается на портале; 3) планеты боя 1.4 не касаются.
// Остальное «число в число» с 17 декабря держат svob_chasy, svob_konec, svob_pravila17. Самопроверка: каждая правка снята — своя норма красная.
import { readFileSync } from 'node:fs';
import * as ZH from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
import * as SIM from './sim.js'; import * as DZ from './dirizher.js'; import * as NT from './natyag.js';
import { polozhit17, staroe14, F17 } from './test_pom_c_17.mjs'; import { nalozhit17 } from './urovni.js';
let n = 0, plohih = 0; const nado = (da, t) => { n++; if (!da) plohih++; console.log(`  ${da ? 'ok ' : 'ПРОВАЛ'}  ${t}`); };
const NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url))), NJm = { ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } }, O = { ...ZH.NASTR, galki: { sv_pravila17: 'vkl' } }, PREDEL_S = 120;
polozhit17({ UJ: ZH.UJ, D: ZH.D0, MJ: ZH.MJ, DJ: ZH.DIRIZHER }); const bot17 = ZH.D0.opyty.find(o => o.k === 'sv_pravila17').pravka.svob.bot;
const pole = (blok, uroven, semya = 1) => ZH.sobrat({ blok, uroven, proigr: 0, vBloke: 0, boss: 0 }, semya, ZH.telefon(1), O), vse = [...Array(75).keys()].map(i => [1 + Math.floor(i / 5), i % 5]);
// 1. Игрок выстрелил, потерял планеты, осталось Ядро с восемью искрами; больше не ходит.
const odno = () => { const visit = [], t = []; for (const [b, u] of vse) { const { S, P, nt } = pole(b, u); let k = 0; for (const d of S.doma) { if (d.vlad === 1 && d.tip !== 'hq') { d.vlad = 2; d.n = 20; } else if (d.vlad === 1) d.n = 8; else if (!d.vlad && k++ < 2) { d.vlad = 2; d.n = 50; } } S.poslano = 1; S.poslT = 0;
  while (!S.itog && S.t < PREDEL_S) { SIM.shag(S, P, 1 / 30); DZ.shag(ZH.DIRIZHER, ZH.MJ, NJm, nt, S, P, 1 / 30); S.sob.length = 0; } S.itog === 2 ? t.push(S.t) : visit.push(`${b}.${u + 1}`); } return { visit, dolgij: Math.round(Math.max(...t)) }; };
const est = odno(), moj = bot17.dobit; bot17.dobit = null; const net = odno(); bot17.dobit = moj;
nado(!est.visit.length, `одно Ядро и тишина: поражение приходит в ${75 - est.visit.length} боях из 75, самый долгий ${est.dolgij} с${est.visit.length ? '; висят ' + est.visit : ''}`); nado(net.visit.length > 10, `самопроверка: без правки висят ${net.visit.length} боёв из 75`);
{ const D = pole(7, 2).P, m = (doma, q = {}) => NT.molchit({ t: 100, poslano: 3, poslT: 40, doma, ...q }, { nachT: 0 }, D, 0.1), Y = { tip: 'hq', vlad: 1, n: 8 }, V = { tip: 'hq', vlad: 2, n: 40 }, F = { tip: 'korzina', vlad: 1, n: 1 };
  nado(m([Y, V]) && !m([Y, V, F]) && !m([Y, V], { poslT: 90 }) && !m([Y, V], { teleg: [0, { cel: 1 }] }) && !m([Y, V], { kasPosl: 95 }) && m([{ ...Y, n: 1 }, V], { kasPosl: 95 }), 'добивает только одно молчащее Ядро: планета, свежий залп, прицел и касание его удерживают; пустому Ядру касание не помогает');
  nado(!m([Y, V], { poslano: 0, poslT: undefined }), 'кто ещё ни разу не выстрелил, того не торопит: многие бои начинаются с одного Ядра');
  const T = {}, q = (t, doma) => NT.molchit({ t, poslano: 3, poslT: 40, doma }, T, D, 0.1); q(100, [Y, V, F]); nado(!q(120, [Y, V]) && q(126, [Y, V]), 'потерял последнюю планету — есть полные 25 с, даже если молчал и раньше'); T.nachT = 200; nado(!q(224, [Y, V]) && q(226, [Y, V]), 'после паузы (main.js ставит nachT) есть полные 25 с'); }
{ const m = readFileSync(new URL('./main.js', import.meta.url), 'utf8'); nado(m.includes('if (pauza && nt) nt.nachT = S.t;'), 'на паузе отсчёт тишины стоит (main.js)'); }
// 2. Рождение: все поля похода с порталами, планеты просим родиться прямо на портале.
const naPortale = ot => { let rod = 0, na = 0, blizko = 9; for (const [b, u] of vse) { const { S, P } = pole(b, u); if (!S.portaly?.length || !P.rozhd) continue; for (const q of S.portaly) { const d = SIM.rodit({ ...S, doma: S.doma.slice(), sob: [], rozhdT: -99, rozhdeno: 0, zhar: 0 }, { ...P, rozhd: { ...P.rozhd, planet_max: 99, ...(ot == null ? {} : { ot_portala: ot }) } }, q.x, q.y, 1e6); if (!d) continue; rod++; const l = Math.min(...S.portaly.map(p => Math.hypot(p.x - d.x, p.y - d.y))); blizko = Math.min(blizko, l); if (l < 1.5) na++; } } return { rod, na, blizko }; };
{ const a = naPortale(), z = naPortale(-99); nado(a.rod > 10 && !a.na, `на портале не родилась ни одна из ${a.rod} планет, ближайшая в ${a.blizko.toFixed(2)} клетки от его середины`); nado(z.na > 5, `самопроверка: без правки на портал легли ${z.na} из ${z.rod}`); }
// 3. Поле 1.4: расстояние не меньше двух радиусов планеты в 50 искр.
const tesno = () => { const { S } = pole(1, 3), R = 2 * (0.74 + 50 * 0.0045); let m = 9; for (const a of S.doma) for (const c of S.doma) if (a.id < c.id && a.tip !== 'hq' && c.tip !== 'hq') m = Math.min(m, Math.hypot(a.x - c.x, a.y - c.y)); return [m, m >= R]; };
{ const [m, da] = tesno(); nado(da, `бой 1.4: ближайшие планеты в ${m.toFixed(2)} клетки, не касаются и с 50 искрами`); nalozhit17(ZH.UJ, ZH.D0, staroe14(F17)); const [z, dz] = tesno(); nado(!dz, `самопроверка: на прежнем поле ${z.toFixed(2)} — касаются`); }
console.log(`ПАСПОРТ svob_tri_mesta: заказано — 75 боёв с одним Ядром, рождения у порталов, поле 1.4; проверок ${n}, плохо ${plohih}`); process.exit(plohih ? 1 : 0);
