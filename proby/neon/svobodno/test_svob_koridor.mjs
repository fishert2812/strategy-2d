// Сторож «Открытого коридора» в пробе «Свободный выстрел» (design/neon_svobodno/roj_1612/idei_duel.md, раздел 2; числа — neon.json → svob.koridor).
// Пока планета перезаряжается после залпа, след залпа — коридор к ней шириной в её веер. Ответ, что летит по коридору назад к стрелку,
// приходит быстрее и бьёт сильнее, чем такой же ответ вне коридора. После иглы коридор узкий: неточный ответ (веером) в него почти не входит.
// Коридор не наводит: искры, что идут мимо, так и идут мимо. При vkl:false разницы нет. Компьютер видит открытый коридор и отвечает в него (приём otvet).
// node proby/neon/svobodno/test_svob_koridor.mjs — без браузера, секунды. Самопроверка: на сломанных числах (skor 1, ves 1) проверки обязаны дать красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, vKoridore } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg = (pr = {}) => { const P = primenit(RAW, vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; Object.assign(P.svob.koridor, pr); return P; };
// id: 0 своё Ядро (0, −5.6), 1 Ядро соперника (0, 5.6), 2 ничья (0, 0), 3 своя (−2, −3), 4 — стрелок соперника (−2, 2)
const POLE = { doma: [[0, 0, 'korzina', 10, 0, 0], [-2, -3, 'korzina', 20, 0, 1], [-2, 2, 'korzina', 5, 0, 0]] };
const pole = (P, nV = 30, zerno = 1) => { const S = novayaPartiya({ ...P, ur: POLE }, zerno); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; S.doma[4].vlad = 2; S.doma[4].n = nV; S.doma[3].n = 30; return S; };
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };

// Соперник с планеты 4 даёт залп шириной rbV в точку kuda; через 0,3 с я отвечаю с планеты 3 в его планету залпом шириной rbO.
// Вернёт: через сколько секунд пришла первая искра ответа, сколько искр стрелок потерял за 4 с, сколько искр дошли ускоренными (не вышли из коридора до удара).
function otvet(P, rbV, kuda, rbO, zerno = 1) { const S = pole(P, 60, zerno), V = S.doma[4]; // у стрелка 60 искр: залп уносит половину, ответ его не берёт — считаем урон
  poslat(S, P, 4, -1, false, { x: kuda.x, y: kuda.y, cel: -1, rb: rbV }); for (let i = 0; i < 9; i++) shag(S, P, 1 / 30); S.sob.length = 0;
  const t0 = S.t, n = poslat(S, P, 3, -1, false, { x: V.x, y: V.y, cel: 4, rb: rbO }), uskor = new Set(), posl = new Map(); let pervaya = -1, bylo = V.n, poteryal = 0;
  for (let i = 0; i < 120; i++) { shag(S, P, 1 / 30); const zhivy = new Set(); for (const w of S.voiny) if (w.vlad === 1 && !w.ubit) { zhivy.add(w.id); posl.set(w.id, w.kor); } for (const [id, k] of posl) if (!zhivy.has(id)) { if (k >= 0) uskor.add(id); posl.delete(id); } if (pervaya < 0 && S.sob.some(e => (e.tip === 'udar' || e.tip === 'zahvat') && e.vlad === 1)) pervaya = S.t - t0; S.sob.length = 0;
    if (V.vlad === 2) { poteryal += Math.max(0, bylo - V.n); bylo = V.n; } }
  return { n, pervaya, poteryal, uskor: uskor.size }; }

function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, F = P.svob.fokus, r2 = x => Math.round(x * 100) / 100;
  // 1. После широкого залпа ответ по коридору приходит быстрее и сильнее, чем такой же ответ, когда соперник бил в другую сторону
  const v = otvet(P, F.veer, { x: -2, y: -3 }, F.igla), mimo = otvet(P, F.veer, { x: 3, y: -3 }, F.igla);
  nado(v.n > 0 && v.pervaya > 0 && mimo.pervaya > 0 && v.pervaya < mimo.pervaya * 0.8, `ответ по коридору не быстрее: ${r2(v.pervaya)} с, вне коридора ${r2(mimo.pervaya)} с`);
  nado(v.poteryal > mimo.poteryal * 1.25, `ответ по коридору не сильнее: стрелок потерял ${r2(v.poteryal)}, вне коридора ${r2(mimo.poteryal)}`);
  nado(mimo.uskor === 0, `коридор ускорил искры вне коридора: ${mimo.uskor}`);
  // 2. После иглы коридор узкий: точка в 0,6 клетки от оси посреди следа — в широком коридоре, не в узком; ответ веером в узкий коридор почти не входит
  const S = pole(P), V = S.doma[4]; poslat(S, P, 4, -1, false, { x: -2, y: -3, cel: -1, rb: F.veer }); const shir = vKoridore(P, V, -1.4, -0.5, 0, 1) >= 0;
  const S2 = pole(P); poslat(S2, P, 4, -1, false, { x: -2, y: -3, cel: -1, rb: F.igla }); const uzk = vKoridore(P, S2.doma[4], -1.4, -0.5, 0, 1) >= 0;
  nado(shir && !uzk, `ширина коридора не от ширины залпа: широкий ${shir}, игла ${uzk}`);
  // 01.01: сумма по 20 зёрнам — веер случаен, на одном зерне доля гуляла от 0,55 до 1 (40 зёрен: 0,74 на нынешнем полёте и 0,72 на прежнем быстром)
  const po20 = rb => { const r = { uskor: 0 }; for (let z = 1; z <= 20; z++) r.uskor += otvet(P, rb, { x: -2, y: -3 }, F.veer, z).uskor; return r; }, vS = po20(F.veer), vI = po20(F.igla);
  nado(vI.uskor < vS.uskor * 0.85, `игла не прикрывает стрелка: ответ веером дошёл ускоренным: ${vI.uskor} искр против ${vS.uskor} после широкого залпа`);
  // 3. Компьютер видит открытый коридор и отвечает в него
  { const S = pole(P, 14); poslat(S, P, 4, -1, false, { x: -2, y: -3, cel: -1, rb: F.veer }); for (let i = 0; i < 6; i++) shag(S, P, 1 / 30); const h = UM.hod(S, P, 1, 1); nado(h && h.vid === 'otvet' && h.c.id === 4, 'компьютер не отвечает в открытый коридор: ' + (h ? h.vid + ' в ' + h.c.id : 'нет хода')); }
  return { bed, v, mimo, vS, vI }; }

const P = cfg(), R = pravilo(P); for (const b of R.bed) ok(false, b);
console.log(`  коридор: ответ иглой по следу широкого залпа — первая искра через ${R.v.pervaya.toFixed(2)} с, стрелок потерял ${R.v.poteryal.toFixed(1)}; вне коридора — ${R.mimo.pervaya.toFixed(2)} с и ${R.mimo.poteryal.toFixed(1)}; ответ веером ускорен: после широкого ${R.vS.uskor}, после иглы ${R.vI.uskor} искр`);
// 4. vkl:false — правила нет: ответ по следу и вне следа одинаковы, компьютер не знает приёма otvet
{ const P0 = cfg({ vkl: false }), F = P0.svob.fokus, a = otvet(P0, F.veer, { x: -2, y: -3 }, F.igla), b = otvet(P0, F.veer, { x: 3, y: -3 }, F.igla);
  ok(a.uskor === 0 && Math.abs(a.pervaya - b.pervaya) < 0.04, `vkl:false, а ответ по следу быстрее: ${a.pervaya.toFixed(2)} против ${b.pervaya.toFixed(2)} с`);
  const S = pole(P0, 14); poslat(S, P0, 4, -1, false, { x: -2, y: -3, cel: -1, rb: F.veer }); ok(!S.doma[4].kor, 'vkl:false, а планета хранит коридор'); for (let i = 0; i < 6; i++) shag(S, P0, 1 / 30); const h = UM.hod(S, P0, 1, 1); ok(!h || h.vid !== 'otvet', 'vkl:false, а компьютер отвечает по коридору'); }
// Самопроверка: коридор без ускорения и без веса — проверки силы обязаны покраснеть
{ const bed = pravilo(cfg({ skor: 1, ves: 1 })).bed; ok(bed.length >= 2, 'самопроверка: на сломанных числах (skor 1, ves 1) проверки зелёные (' + bed.length + ')'); }
console.log(`ПАСПОРТ: заказано 9 залпов-ответов (по следу, вне следа, веером после широкого и после иглы, при vkl:false) и ход компьютера; вышло: по следу ${R.v.pervaya.toFixed(2)} с против ${R.mimo.pervaya.toFixed(2)} с, урон ${R.v.poteryal.toFixed(1)} против ${R.mimo.poteryal.toFixed(1)}, ускорено после широкого ${R.vS.uskor} и после иглы ${R.vI.uskor}`);
console.log(oshibok ? `svob_koridor: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_koridor: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
