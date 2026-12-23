// Сторож режима «Ставка» (neon.json → svob.stavka, галочка sv_stavka, stavka.js; АРИЗ design/neon_svobodno/ariz_stavka_1812.md).
// node proby/neon/svobodno/test_svob_stavka.mjs — без браузера, секунды. Самопроверка: нарочно сломанное правило обязано дать красное.
// Проверяет: веер Ядро не берёт; игла берёт; игла в Ядро, что устояло, отдаёт стрелка хозяину Ядра; из своего Ядра — не отдаёт;
// снимок поля через JSON посреди полёта (вдвоём так поле едет другу) даёт тот же исход; галочка выключена — бой шаг в шаг как без режима;
// с галочкой прицел компьютера виден (рука); ум бьёт веером, когда иглой не взять, и ставит иглу, когда берёт с запасом.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
import * as ST from './stavka.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg = (vkl, pravka = null) => { const P = primenit(RAW, vybrat(RAW.opyty, vkl ? { sv_stavka: 'vkl' } : {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (pravka) pravka(P); return P; };
// Ядра (0, −5.6) и (0, 5.6); 2 — своя планета прямо под Ядром соперника, 40 искр.
const POLE = { doma: [[0, -3, 'korzina', 40, 0, 1]] };
// Счётчик случая в S (как onlajn.js → rng): снимок через JSON его не теряет
const rngS = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return S; };
const pole = P => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; S.rs = 7; return rngS(S); };
const idti = (S, P, t, sch = {}) => { for (let i = 0; i < Math.round(t * 30) && !S.itog; i++) { shag(S, P, 1 / 30); for (const e of S.sob) sch[e.tip] = (sch[e.tip] || 0) + 1; S.sob.length = 0; } return sch; };
const otp = S => S.itog + '|' + S.doma.map(d => d.vlad + ':' + Math.floor(d.n * 100)).join(' ');
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
// Залп из iz в Ядро соперника шириной rb; hq — искр в Ядре соперника до залпа
function zalp(P, rb, hq, iz = 2) { const S = pole(P); S.doma[1].n = hq; S.doma[0].n = 40; const n = poslat(S, P, iz, -1, false, { x: 0, y: 5.6, cel: -1, rb }); const s = idti(S, P, 6); return { n, s, S }; }

function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, F = P.svob.fokus, K = P.svob.stavka;
  // 1. Веер в слабое Ядро: ранит до min, не берёт; планета остаётся у стрелка
  { const r = zalp(P, F.veer, 3); nado(r.n > 0 && !r.S.itog && r.S.doma[1].vlad === 2 && r.S.doma[1].n >= K.min - 1e-9 && r.S.doma[2].vlad === 1 && !r.s.stavka, `веер в Ядро из 3 искр: итог ${r.S.itog}, Ядро ${r.S.doma[1].n.toFixed(1)}, стрелок у стороны ${r.S.doma[2].vlad}`); }
  // 2. Игла в то же Ядро — берёт
  { const r = zalp(P, F.igla, 3); nado(r.S.itog === 1, `игла в Ядро из 3 искр не взяла его (итог ${r.S.itog})`); }
  // 3. Игла в крепкое Ядро — устояло: стрелок уходит хозяину Ядра со своими искрами
  { const r = zalp(P, F.igla, 50), a = r.S.doma[2]; nado(!r.S.itog && r.s.stavka_on === 1 && r.s.stavka === 1 && a.vlad === 2 && a.n >= 10 && !(r.S.stavki || []).length, `игла в Ядро из 50: ставок ${r.s.stavka_on || 0}, проиграно ${r.s.stavka || 0}, стрелок у стороны ${a.vlad} с ${a.n.toFixed(1)} искрами`); }
  // 4. Игла из своего Ядра — без ставки: Ядро стрелка остаётся его
  { const r = zalp(P, F.igla, 50, 0); nado(r.n > 0 && !r.s.stavka_on && r.S.doma[0].vlad === 1, `игла из своего Ядра: ставок ${r.s.stavka_on || 0}, Ядро у стороны ${r.S.doma[0].vlad}`); }
  // 5. Снимок через JSON посреди полёта (так поле едет другу) — тот же исход, что без снимка
  { const A = pole(P); A.doma[1].n = 50; poslat(A, P, 2, -1, false, { x: 0, y: 5.6, cel: -1, rb: F.igla }); idti(A, P, 0.5); const B = rngS(JSON.parse(JSON.stringify({ ...A, sob: [] }))); idti(A, P, 6); idti(B, P, 6);
    nado(otp(A) === otp(B) && A.doma[2].vlad === 2, `снимок через JSON разошёлся: ${otp(A)} против ${otp(B)}`); }
  return bed; }

// А. Правило на настоящих числах
const P = cfg(true); ok(P.svob.stavka.vkl, 'галочка sv_stavka не включила режим'); ok(P.svob.bot.ruka.vkl, 'с галочкой «Ставка» прицел компьютера не виден (рука выключена)');
ok(RAW.opyty.some(o => o.k === 'sv_stavka' && o.vdvoem && o.vykl), 'галочка sv_stavka: нет метки vdvoem (друг посчитает без правила) или она включена по умолчанию');
const bed = pravilo(P); for (const b of bed) ok(false, b); ok(!bed.length, 'правило Ставки');
// Б. Ум: Ядро без запаса — веером (без ставки), с запасом — иглой; подмога против иглы в Ядро ценнее
{ const S = pole(P), d = S.doma[2]; S.doma[1].n = 40; const t = ST.tochka(S, P, [d], S.doma[1]); ok(t && t.rb === P.svob.fokus.veer, 'ум: Ядро не взять — залп не веером');
  S.doma[1].n = 2; ok(ST.tochka(S, P, [d], S.doma[1]) === null, 'ум: Ядро берётся с запасом — а залп не иглой');
  S.doma[1].n = 40; poslat(S, P, 2, -1, false, { x: 0, y: 5.6, cel: -1, rb: P.svob.fokus.igla }); ok(ST.ves(S, P, 2, S.doma[1]) > 1, 'ум: игла летит в его Ядро, а подмога не ценнее'); }
// В. Галочка выключена — бой как без режима (ум против ума, 40 с)
const boj = (P, seed, t = 40) => { const S = novayaPartiya(P, seed), sch = {}; let tt = 1; for (let i = 0; i < t * 30 && !S.itog; i++) { shag(S, P, 1 / 30); if ((tt -= 1 / 30) <= 0) { tt = 0.8; for (const k of [1, 2]) { const h = UM.hod(S, P, k); if (h) UM.sdelat(S, P, h); } } for (const e of S.sob) sch[e.tip] = (sch[e.tip] || 0) + 1; S.sob.length = 0; } return { o: otp(S), sch, S }; };
{ const Pv = cfg(false), Pb = cfg(false, P => { delete P.svob.stavka; }); let raz = 0; for (const s of [3, 5, 8]) if (boj(Pv, s).o !== boj(Pb, s).o) raz++; ok(!raz, `галочка выключена, а бой разошёлся с боем без режима в ${raz} из 3`); }
// Г. Режим включён: одно семя — один итог; ум ставит и выигрывает ставки
let stavok = 0, proigr = 0, vzyato = 0; { let raz = 0; for (const s of [3, 5, 8, 13, 21, 34]) { const a = boj(P, s, 120), b = boj(P, s, 120); if (a.o !== b.o) raz++; stavok += a.sch.stavka_on || 0; proigr += a.sch.stavka || 0; if (a.S.itog === 2) vzyato++; /* сторона 1 тут бьёт без пальца (ширины нет — не игла), Ядро берёт только сторона 2: её залп сужает рука компьютера */ }
  ok(!raz, `режим включён: одно семя дало разный итог в ${raz} из 6`); ok(stavok > 0, 'за 6 боёв ума против ума ни одной ставки: ум режима не играет'); ok(proigr < stavok, `ум проиграл все ставки (${proigr} из ${stavok})`); ok(vzyato > 0, 'за 6 боёв по 120 с компьютер ни разу не взял Ядро: игла ума не добивает'); }
// Самопроверка: «Ядро берёт любой залп» (porog_rb 1) и «проигранная ставка ничего не отдаёт» (ostatok как есть, но порог иглы 0 — ставок нет) обязаны покраснеть
const sl1 = pravilo(cfg(true, P => { P.svob.stavka.porog_rb = 1; })), sl2 = pravilo(cfg(true, P => { P.svob.stavka.porog_rb = 0; }));
ok(sl1.length > 0, 'самопроверка: веер, берущий Ядро, не дал красного'); ok(sl2.length > 0, 'самопроверка: игла без ставки не дала красного');
console.log(`ПАСПОРТ: заказано 5 залпов на поле-образце, 3 боя без режима × 2, 6 боёв ума против ума × 2 (до 120 с); вышло: ставок ${stavok}, проиграно ${proigr}, компьютер взял Ядро в ${vzyato} из 6, самопроверка красных ${sl1.length} и ${sl2.length}`);
if (oshibok) { console.log(`svob_stavka: ПРОВАЛ, ${oshibok} из ${shagov}`); process.exit(1); }
console.log(`svob_stavka: ок, проверок ${shagov}`);
