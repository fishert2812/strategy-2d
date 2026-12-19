// Проверка карты из звёзд (zvezdy.js, галочка sozv): node proby/neon/test_zvezdy.mjs. Замысел — design/neon_plan_fable/obertka.md.
// 1) на карте 75 звёзд в 15 созвездиях, 5 стражей и Сердце, звёзды не налезают и не уходят за край, в них можно попасть пальцем;
// 2) что горит, считается из блока и звёзд уровней: пройденное горит, твоя точка одна, страж после трёх блоков;
// 3) победа рождает ровно ту звезду, которую выиграли, вспышек столько, сколько звёзд;
// 4) у каждого уровня со звездой есть поле в urovni.json (точка показывает его планеты). Самопроверка: сломанная расстановка даёт красное.
import { readFileSync } from 'node:fs';
import * as ZV from './zvezdy.js';
import * as BL from './blok.js';
const json = p => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const D = json('./neon.json'), U = json('./urovni.json'), Z = D.sozv;
let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } };
// 1
const tesno = M => { let mn = 1e9; const v = [...M.zv, ...M.str]; for (let i = 0; i < v.length; i++) for (let j = 0; j < i; j++) mn = Math.min(mn, Math.hypot(v[i].x - v[j].x, v[i].y - v[j].y)); return mn; };
const M = ZV.model(Z), kray = M.zv.every(s => s.x >= 24 && s.x <= Z.shir - 24 && s.y > 0 && s.y < M.H);
ok(M.zv.length === 75 && M.str.length === 5 && new Set(M.zv.map(s => s.blok)).size === 15 && Z.figury.length === 15, `не 75 звёзд в 15 созвездиях и 5 стражей: ${M.zv.length}, ${M.str.length}`);
ok(kray, 'звезда за краем карты'); ok(tesno(M) >= 44, `звёзды ближе 44 точек (кнопка 44 pt): ${tesno(M).toFixed(0)}`);
ok(M.zv.every((s, i) => i === 0 || s.blok === M.zv[i - 1].blok || s.y < M.zv[i - 1].y + 60), 'созвездия идут не снизу вверх');
ok(M.str.every((s, q) => s.y < Math.min(...M.zv.filter(z => z.sek === q + 1).map(z => z.y)) && (q === 4 || s.y > Math.max(...M.zv.filter(z => z.sek === q + 2).map(z => z.y)))), 'страж не между своим сектором и следующим');
ok(new Set(Z.figury.map(f => JSON.stringify(f.t))).size === 15, 'созвездия повторяются');
{ const Zs = JSON.parse(JSON.stringify(Z)); Zs.blok_h = 60; ok(tesno(ZV.model(Zs)) < 44, 'самопроверка: сжатая карта не дала красное'); }
// 2
const s0 = ZV.sost({ blok: 1, uroven: 0, boss: 0 }, {}), s1 = ZV.sost({ blok: 2, uroven: 2, boss: 0 }, { '1.1': 3, '2.1': 2 }), s2 = ZV.sost({ blok: 4, uroven: 0, boss: 1 }, {}), s3 = ZV.sost({ blok: 4, uroven: 0, boss: 0 }, { 'с1': 3 }), s4 = ZV.sost({ blok: 16, uroven: 0, boss: 0 }, {});
ok(Object.keys(s0.gorit).length === 0 && s0.tek === '1.1', 'новичок: что-то горит или точка не на 1.1');
ok(Object.keys(s1.gorit).length === 7 && s1.tek === '2.3' && s1.gorit['1.1'] === 3 && s1.gorit['2.1'] === 2 && s1.gorit['1.4'] === 1, 'блок 2 уровень 3: горит не 7 звёзд или яркость не из звёзд уровня');
ok(Object.keys(s2.gorit).length === 15 && s2.tek === 'с1' && s2.strazhi === 0, 'страж 1: горит не 15 или точка не на страже');
ok(Object.keys(s3.gorit).length === 16 && s3.tek === '4.1' && s3.strazhi === 1 && s3.gorit['с1'] === 3, 'после стража 1: страж не горит');
ok(Object.keys(s4.gorit).length === 80 && s4.tek === null && s4.konec, 'конец похода: горит не всё');
ok(ZV.vsegoZvezd({ '1.1': 3, '2.4': 2, 'с1': 1, 'мусор': 9 }) === 6, 'счёт звёзд неверный');
// 3: идём по blok.js победами от начала до конца, каждая победа рождает звезду, которая только что загорелась
{ let b = { blok: 1, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, n = 0, plohih = 0, faz = 0; while (!BL.konec(b) && n < 200) { const bylo = ZV.sost(b, {}), r = BL.posle(b, true); b = r.sost; if (r.chto === 'faza') { faz++; if (ZV.rodilas(b, r.chto) !== null || ZV.sost(b, {}).tek !== bylo.tek) plohih++; continue; } n++; const k = ZV.rodilas(b, r.chto), stalo = ZV.sost(b, {}); if (k !== bylo.tek || !stalo.gorit[k] || bylo.gorit[k] || !M.po(k)) plohih++; }
  ok(n === 80 && faz === 5 && plohih === 0, `поход: побед со звездой ${n} (ждали 80), отступлений стража ${faz} (ждали 5, звезда при них не рождается, точка стоит на страже), не так ${plohih} раз`); }
{ const r = (ts, n) => ZV.rozhdenie(Z, ts, n, 'uroven'), A = Z.anim, vsp = n => { let c = 0, byl = 0; for (let t = 0; t < 4; t += 0.01) { const v = r(t, n).vsp; if (v > 0 && (byl === 0 || v < byl)) c++; byl = v; } return c; };
  ok(vsp(1) === 1 && vsp(2) === 2 && vsp(3) === 3, `вспышек не столько, сколько звёзд: ${vsp(1)} ${vsp(2)} ${vsp(3)}`);
  ok(r(A.zhdat, 3).sila === 0 && r(A.zhdat + A.poyavl, 3).sila === 1 && r(9, 3).rost === 1 && r(9, 3).konec <= 3, 'рождение звезды дольше 3 с или не доходит до конца');
  const bl = ZV.rozhdenie(Z, 99, 3, 'blok'); ok(bl.zamok === 1 && bl.perelet === 1 && bl.raskr === 1 && bl.konec <= 4.5, `конец блока дольше 4,5 с: ${bl.konec}`); }
// 4
ok(M.zv.every(s => { const u = U.bloki[s.blok - 1].urovni[s.ur]; return u && (u.doma || u.urok); }), 'у звезды нет уровня в urovni.json');
console.log(`ПАСПОРТ карты из звёзд: заказано 75 звёзд, 15 созвездий, 5 стражей; вышло ${M.zv.length} звёзд, ${new Set(M.zv.map(s => s.blok)).size} созвездий, ${M.str.length} стражей, высота карты ${M.H}, ближайшие звёзды ${tesno(M).toFixed(0)} точек, поход 80 побед`);
if (ploho) { console.log(`test_zvezdy: провалов ${ploho}`); process.exit(1); } console.log('test_zvezdy: ок');
