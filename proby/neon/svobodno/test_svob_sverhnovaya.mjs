// Сторож режима «Сверхновая» (neon.json → svob.sverhnovaya, галочка sv_sverhnovaya; АРИЗ design/neon_svobodno/ariz_sverhnovaya_1812.md).
// node proby/neon/svobodno/test_svob_sverhnovaya.mjs — без браузера, секунды. Самопроверка: нарочно сломанное правило обязано дать красное.
// Проверяет: галочка выключена — бой шаг в шаг как без режима; Звезду взрывает только залп, нацеленный в уже дрожащую Звезду, при своём заряде;
// залп в тихую Звезду и залп в «чужую» Звезду только кормят её; взрыв идёт по прямой залпа искрами стрелка; одно семя — один итог.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg = (vkl, pravka = null) => { const P = primenit(RAW, vybrat(RAW.opyty, vkl ? { sv_sverhnovaya: 'vkl' } : {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (pravka) pravka(P); return P; };
// Ядра (0, −5.6) и (0, 5.6); 2 — ничья в середине (станет Звездой); 3 — своя планета под Звездой; 4 — ничья сбоку.
const POLE = { doma: [[0, 0, 'korzina', 10, 0, 0], [0, -3, 'korzina', 40, 0, 1], [-2.5, 2, 'korzina', 5, 0, 0]] };
const pole = P => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; return S; };
const idti = (S, P, t, sch = {}) => { for (let i = 0; i < Math.round(t * 30); i++) { shag(S, P, 1 / 30); for (const e of S.sob) { sch[e.tip] = (sch[e.tip] || 0) + 1; if (e.tip === 'sverhnovaya') sch.vz = e; } S.sob.length = 0; } return sch; };
const zv = S => S.doma.find(d => d.tip === 'zvezda');
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
// Залп иглой со своей планеты (id 3) через Звезду в Ядро соперника. m, q — масса и заряд Звезды до залпа; posle — масса сразу после выхода залпа.
function zalp(P, m, q, posle = null) { const S = pole(P), c = zv(S), d = S.doma.find(x => x.vlad === 1 && x.tip !== 'hq'); c.m = m; c.q = q;
  const n = poslat(S, P, d.id, -1, false, { x: 0, y: 5.6, cel: -1, rb: P.svob.fokus.igla }); if (posle != null) { idti(S, P, 0.25); c.m = posle; } const s = idti(S, P, 2.5); return { n, s, c, S }; }

function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, K = P.svob.sverhnovaya, Pr = K.predel;
  // 1. Тихая Звезда: залп только кормит — масса растёт, заряд идёт к стрелку, взрыва нет
  { const r = zalp(P, 5, 0); nado(r.n > 0 && !r.s.sverhnovaya && r.c.m > 5 + r.n * 0.8 && r.c.q > 0, `залп в тихую Звезду: взрывов ${r.s.sverhnovaya || 0}, масса ${r.c.m.toFixed(1)}, заряд ${r.c.q}`); }
  // 2. Дрожащая Звезда, заряд к стрелку — взрыв его цветом по прямой залпа (вверх, к Ядру соперника)
  { const r = zalp(P, Pr, 0), e = r.s.vz; nado(!!e && e.vlad === 1 && e.uy > 0.95 && e.n >= Math.floor(Pr * K.dolya), `залп в дрожащую Звезду: взрыв ${e ? `стороны ${e.vlad}, искр ${e.n}, направление (${e.ux.toFixed(2)}, ${e.uy.toFixed(2)})` : 'нет'}`);
    nado(!!e && zv(r.S).gaz >= 0, 'после взрыва Звезда не ушла в газ'); }
  // 3. Дрожащая Звезда, заряд соперника глубже залпа — залп только кормит
  { const r = zalp(P, Pr, -K.zaryad_max), S0 = pole(P), k = Math.ceil(Math.floor(S0.doma.find(x => x.vlad === 1 && x.tip !== 'hq').n) * P.posyl.dolya); if (k < K.zaryad_max) nado(!r.s.sverhnovaya, `залп при чужом заряде −${K.zaryad_max} взорвал Звезду (искр в залпе ${k})`); }
  // 4. Залп ушёл в тихую Звезду, а пока летел, она стала спелой — взрыва нет: решает миг выстрела
  { const r = zalp(P, 5, 0, Pr); nado(!r.s.sverhnovaya, `залп, пущенный в тихую Звезду, взорвал её (взрывов ${r.s.sverhnovaya})`); }
  return bed; }

// А. Правило на настоящих числах
const P = cfg(true); ok(P.svob.sverhnovaya.vkl, 'галочка sv_sverhnovaya не включила режим');
{ const S = pole(P), c = zv(S); ok(!!c && c.x === 0 && c.y === 0 && c.vlad === 0, 'Звезда не встала в середину'); }
const bed = pravilo(P); for (const b of bed) ok(false, b); ok(!bed.length, 'правило Звезды');
// Б. Галочка выключена — бой как без режима (соперник ходит сам, 40 с, все планеты совпадают)
const boj = (P, seed, t = 40, ruka = false) => { const S = novayaPartiya(P, seed); let tt = 1; for (let i = 0; i < t * 30 && !S.itog; i++) { shag(S, P, 1 / 30); if (ruka && (tt -= 1 / 30) <= 0) { tt = 1; const h = UM.hod(S, P, 1); if (h) UM.sdelat(S, P, h); } S.sob.length = 0; } return JSON.stringify({ t: +S.t.toFixed(2), itog: S.itog, d: S.doma.map(d => [d.tip, d.vlad, Math.round(d.n * 10)]) }); };
{ const Pv = cfg(false), Pb = cfg(false, P => { delete P.svob.sverhnovaya; }); let raz = 0; for (const s of [3, 5, 8]) if (boj(Pv, s) !== boj(Pb, s)) raz++; ok(!raz, `галочка выключена, а бой разошёлся с боем без режима в ${raz} из 3`); }
// В. Одно семя — один итог (обе руки — ум, режим включён)
let vzryvov = 0; { let raz = 0; for (const s of [3, 5, 8]) { const a = boj(P, s, 90, true), b = boj(P, s, 90, true); if (a !== b) raz++; } ok(!raz, `режим включён: одно семя дало разный итог в ${raz} из 3`);
  for (const s of [3, 5, 8, 13]) { const S = novayaPartiya(P, s); let tt = 1; for (let i = 0; i < 90 * 30 && !S.itog; i++) { shag(S, P, 1 / 30); if ((tt -= 1 / 30) <= 0) { tt = 1; const h = UM.hod(S, P, 1); if (h) UM.sdelat(S, P, h); } for (const e of S.sob) if (e.tip === 'sverhnovaya') vzryvov++; S.sob.length = 0; } }
  ok(vzryvov > 0, 'за 4 боя ума против ума Звезда не взорвалась ни разу: ум режима не играет'); }
// Самопроверка: правило «взрыв от любой искры спелой Звезды» (zapal 0) и «взрыв без заряда» обязаны покраснеть
const sl1 = pravilo(cfg(true, P => { P.svob.sverhnovaya = { ...P.svob.sverhnovaya, zapal: 0 }; })), sl2 = pravilo(cfg(true, P => { P.svob.sverhnovaya = { ...P.svob.sverhnovaya, zapal: 2 }; }));
ok(sl1.length > 0, 'самопроверка: сломанное правило (взрыв от залпа в тихую Звезду) не дало красного'); ok(sl2.length > 0, 'самопроверка: Звезда, что не дрожит никогда (zapal 2), не дала красного');
console.log(`ПАСПОРТ: заказано 4 залпа на поле-образце, 3 боя без режима × 2, 3 боя с режимом × 2 (до 90 с), 4 боя ума против ума; вышло: взрывов в боях ${vzryvov}, самопроверка красных ${sl1.length} и ${sl2.length}`);
if (oshibok) { console.log(`svob_sverhnovaya: ПРОВАЛ, ${oshibok} из ${shagov}`); process.exit(1); }
console.log(`svob_sverhnovaya: ок, проверок ${shagov}`);
