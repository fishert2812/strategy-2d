// Сторож копии «Свободный выстрел (проба)» (/neon/svobodno/): искра летит по прямой в точку пальца и входит в первую планету на пути;
// свои планеты её пропускают; боковой край отражает один раз; камень гасит; портал переносит; ветер сносит мимо. Без галочки svob партия идёт как в основной игре.
// node proby/neon/svobodno/test_svobodno.mjs — без браузера, секунды. Самопроверка: на нарочно сломанных числах проверки обязаны дать красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, botHod, luch, pricel, veer, dogon } from './sim.js';
import * as OSN from '../sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
import * as NT from './natyag.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), OSNJ = JSON.parse(readFileSync(new URL('../neon.json', import.meta.url)));
const cfg = (r, J = RAW, zakon = null) => { const P = primenit(J, vybrat(J.opyty, r, zakon)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; return P; };
// id: 0 своё Ядро (0, −5.6), 1 Ядро соперника (0, 5.6), 2 ничья на пути между Ядрами, 3 своя левее, 4 ничья слева вверху
const POLE = { doma: [[0, 0, 'korzina', 10, 0, 0], [-2, -3, 'korzina', 20, 0, 1], [-2, 2, 'korzina', 5, 0, 0]] };
const pole = (P, kamni = [], portaly = []) => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = kamni; S.portaly = portaly; return S; };
const idti = (S, P, t, sch = {}) => { for (let i = 0; i < Math.round(t * 30); i++) { shag(S, P, 1 / 30); for (const e of S.sob) sch[e.tip] = (sch[e.tip] || 0) + 1; S.sob.length = 0; } return sch; };
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };

// 1. Без галочки: правила нет, партия роботов идёт шаг в шаг с основной игрой
{ const P = cfg({ svob: 'vykl' }), PO = cfg({}, OSNJ); ok(!P.svob, 'без галочки в партии есть раздел svob'); ok(P.doma.hq.bronya === PO.doma.hq.bronya, 'без галочки броня Ядра не как в основной игре');
  const A = novayaPartiya(P, 7), B = OSN.novayaPartiya(PO, 7); let t = 0; while (!A.itog && t < 40) { shag(A, P, 1 / 30); OSN.shag(B, PO, 1 / 30); t += 1 / 30; if (Math.round(t * 30) % 45 === 0) { botHod(A, P, 1, 0); OSN.botHod(B, PO, 1, 0); } A.sob.length = B.sob.length = 0; }
  ok(!A.kamni && A.doma.length === B.doma.length && A.doma.every((d, i) => d.vlad === B.doma[i].vlad && Math.abs(d.n - B.doma[i].n) < 1e-9) && A.itog === B.itog, 'без галочки партия копии разошлась с основной игрой'); }

// Проверки правила на числах P: вернут список провалов (пустой — всё верно). На сломанных числах список обязан быть не пуст.
function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); };
  // 2. Первая планета на пути принимает искры: из Ядра прямо в Ядро соперника — всё входит в ничью посередине
  { const S = pole(P), n = poslat(S, P, 0, -1, false, { x: 0, y: 5.6 }), bylo = S.doma[1].n; const s = idti(S, P, 6); nado(n > 0 && (s.udar || 0) + (s.zahvat || 0) > 0 && S.doma[2].n < 10 + 0.01 && Math.abs(S.doma[1].n - bylo - 6 * P.doma.hq.rost * dogon(S, P, S.doma[1].vlad)) < 0.5, 'искры прошли сквозь планету на пути'); }
  // 3. Мимо: выстрел в пустой угол вверх — искры уходят за край, ни одна планета их не получила
  { const S = pole(P), n = poslat(S, P, 0, -1, false, { x: 2.2, y: 7 }); const s = idti(S, P, 8); nado(n > 0 && (s.mimo || 0) === n && !(s.udar || s.podmoga || s.zahvat), 'выстрел в пустоту не ушёл за край: мимо ' + (s.mimo || 0) + ' из ' + n); }
  // 4. Свои пропускают: из Ядра сквозь свою планету 3 в ничью 4 — приходит в 4; целишь в свою — она принимает
  { const S = pole(P); S.doma[3].x = -1; S.doma[3].y = -1.8; S.doma[4].x = -2; S.doma[4].y = 2; const L = luch(S, P, S.doma[0], -2, 2); nado(L.dom === 4, 'своя планета на пути не пропустила луч: пришёл в ' + L.dom);
    const L2 = luch(S, P, S.doma[0], -1, -1.8, 3); nado(L2.dom === 3, 'своя планета под пальцем не приняла искры'); }
  // 5. Отскок: боковой край отражает один раз, верх поля — нет
  { const S = pole(P); S.zerkala = []; nado(luch(S, P, S.doma[0], -4.5, -0.5).konec === 'mimo', 'край без зеркала отразил луч'); S.zerkala = [{ s: -1, y0: -9, y1: 9 }, { s: 1, y0: -9, y1: 9 }]; const a = luch(S, P, S.doma[0], -4.5, -0.5), b = luch(S, P, S.doma[0], 2.2, 7.75); const ugol = a.tochki.findIndex(p => Math.abs(Math.abs(p.x) - P.pole.shir / 2) < 0.2); nado(ugol > 0 && ugol < a.tochki.length - 1 && a.tochki[a.tochki.length - 1].x > a.tochki[ugol].x + 1, 'луч не отразился от бокового края'); nado(b.konec === 'mimo', 'верхний край не выпустил луч'); }
  // 6. Камень гасит, портал переносит в парный с тем же направлением
  { const S = pole(P, [{ cx: 3, cy: -3, r: 0.5 }]), a = luch(S, P, S.doma[0], 3, -3); nado(a.konec === 'kamen', 'камень не погасил луч');
    const S2 = pole(P, [], [{ x: 3, y: -3, para: 1 }, { x: -2 - 1.5, y: 2 - 1.3, para: 0 }]); S2.doma[3].x = -3.5; S2.doma[3].y = -5; const c = luch(S2, P, S2.doma[0], 3, -3); nado(c.dom === 4 && c.tochki.some(p => p.razryv), 'портал не перенёс луч в планету за парным порталом: ' + c.dom + ' ' + c.konec); }
  // 7. Прогноз честен: куда показал луч, туда и пришли искры
  { const S = pole(P), L = luch(S, P, S.doma[0], -2.4, 2.9); const n = poslat(S, P, 0, -1, false, { x: -2.4, y: 2.9 }), bylo = S.doma[4].n; idti(S, P, 7); nado(L.dom === 4 && n > 0 && (S.doma[4].vlad === 1 || S.doma[4].n < bylo), 'луч показал планету ' + L.dom + ', а искры в неё не пришли'); }
    // 2а. Фокус и честный веер (ночь 15–16.12): дальний выстрел веером теряет искры, иглой — нет; веер прицела предсказывает долю пришедших искр
  { const F = P.svob.fokus; if (F) { const prishlo = rb => { const S = pole(P); S.doma[2].x = 2.6; S.doma[2].y = 4; const pred = veer(S, P, S.doma[0], 2.6, 4, -1, rb, 41), n = poslat(S, P, 0, -1, false, { x: 2.6, y: 4, rb }), b = S.doma[2].n; const s = idti(S, P, 6); return { n, dolya: ((s.udar || 0) + (s.zahvat || 0) + (s.podmoga || 0)) / Math.max(1, n), pred }; };
    const sh = prishlo(F.veer), ig = prishlo(F.igla);
    nado(sh.dolya < ig.dolya - 0.15, `фокус не решает: веером пришло ${Math.round(sh.dolya * 100)} %, иглой ${Math.round(ig.dolya * 100)} %`);
    nado(ig.dolya > 0.9, `игла мажет по неподвижной цели: ${Math.round(ig.dolya * 100)} %`);
    nado(sh.dolya > 0.05, 'веер вообще не попадает: промах не наказание, а запрет');
    nado(Math.abs(sh.pred.pop - sh.dolya) < 0.2 && Math.abs(ig.pred.pop - ig.dolya) < 0.1, `веер прицела врёт: обещал ${Math.round(sh.pred.pop * 100)} и ${Math.round(ig.pred.pop * 100)} %, пришло ${Math.round(sh.dolya * 100)} и ${Math.round(ig.dolya * 100)} %`);
    console.log(`  фокус: дальний выстрел 9,9 клетки — веером пришло ${Math.round(sh.dolya * 100)} % (веер прицела обещал ${Math.round(sh.pred.pop * 100)} %), иглой ${Math.round(ig.dolya * 100)} % (обещал ${Math.round(ig.pred.pop * 100)} %)`); } }
  return bed; }
{ const P = cfg({}); ok(!!P.svob && P.doma.hq.bronya === P.svob.bronya_hq, 'с галочкой нет раздела svob или броня Ядра не из него'); for (const b of pravilo(P)) ok(false, b);
  // самопроверка: радиус попадания 0 и без отскока — проверки обязаны покраснеть
  const Slom = cfg({}); Slom.svob.r_pop = 0; Slom.svob.r_hq = 0; Slom.svob.otskok = 0; const bed = pravilo(Slom); ok(bed.length >= 3, 'самопроверка: на сломанных числах проверки зелёные (' + bed.length + ')'); }

// 8. Ветер: прямой выстрел в дальнюю планету сносит мимо, прицел с поправкой попадает; смена ветра после выстрела — промах
{ const P = cfg({}, RAW, 'veter'); ok(!!P.veter, 'закон Ветер не включился'); const S = pole(P); S.veter = 1; S.doma[2].x = 3.5; S.doma[2].y = -1; const c = S.doma[4], d = S.doma[0];
  ok(luch(S, P, d, c.x, c.y).dom !== c.id, 'ветер не снёс прямой выстрел'); const pr = pricel(S, P, d, c); ok(pr && luch(S, P, d, pr.x, pr.y).dom === c.id, 'прицел с поправкой на ветер не попал');
  if (pr) { S.veter = -1; ok(luch(S, P, d, pr.x, pr.y).dom !== c.id, 'ветер сменился, а луч всё равно попал'); } }

// 9. Компьютер играет: шлёт только туда, куда есть путь; партии роботов кончаются
{ const P = cfg({}); let konec = 0, mimo = 0, vyh = 0, slep = 0; for (let i = 0; i < 12; i++) { const S = novayaPartiya(P, 300 + i); S.botT = 1e9; let t = 0;
    while (!S.itog && S.t < 240) { shag(S, P, 1 / 30); for (const e of S.sob) { if (e.tip === 'mimo') mimo++; if (e.tip === 'vyhod') vyh++; } S.sob.length = 0; t += 1 / 30; if (t > 1) { t = 0; for (const kto of [1, 2]) { const h = UM.hod(S, P, kto, 2); if (h) { if (!h.ist.every(d => pricel(S, P, d, h.c))) slep++; UM.sdelat(S, P, h); } else botHod(S, P, kto, 0); } S.sob.length = 0; } }
    if (S.itog) konec++; }
  ok(konec >= 9, 'партии компьютеров не кончаются: ' + konec + ' из 12'); ok(slep === 0, 'ум шлёт туда, куда пути нет: ' + slep); ok(vyh > 0 && mimo / vyh < 0.05, 'компьютер без ветра мажет: ' + mimo + ' из ' + vyh);
  console.log(`ПАСПОРТ: заказано 12 партий компьютеров со свободным выстрелом; вышло: кончилось ${konec}, искр ${vyh}, мимо ${mimo}`); }

// 10. Урок 1.1 (критик-новичок 15.12): соперник ждёт первого залпа игрока, потом ходит через zhdat_zalpa секунд; без числа — ходит сам (самопроверка). С 18.12 на поле урока («Последний удар») соперник сам не ходит вовсе — ожидание проверяем на прежнем поле урока (STAR1: три ничьи планеты), а на поле урока — что до залпа игрока он стоит
{ const NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url))), U = RAW.uroki.uzly['1'];
  const STAR1 = [[-2.4, -3.2, 'korzina', 3, false], [2.5, -2.0, 'korobok', 5, false], [-0.9, -0.6, 'korzina', 4, false]];
  const urok = (zh, zalp, doma = STAR1) => { const P = cfg({}); P.urok = { ...U, doma }; if (zh == null) delete P.urok.zhdat_zalpa; const S = novayaPartiya(P, 5), T = NT.nachalo(NJ, S, P, NT.novoe(NJ));
    let pervyj = -1; const hod = () => { if (pervyj < 0 && S.voiny.some(v => v.vlad === 2)) pervyj = S.t; };
    for (let i = 0; i < 30 * 20; i++) { if (zalp != null && !S.poslano && S.t >= zalp) poslat(S, P, 0, -1, false, { x: doma[0][0], y: doma[0][1] }); shag(S, P, 1 / 30); NT.shag(NJ, T, S, P, 1 / 30); S.sob.length = 0; hod(); }
    return pervyj; };
  ok(U.zhdat_zalpa > 0 && U.ruka, 'урок 1.1: нет чисел zhdat_zalpa / ruka');
  const zhdal = Math.max(urok(U.zhdat_zalpa, null), urok(U.zhdat_zalpa, null, U.doma)), posle = urok(U.zhdat_zalpa, 12), sam = urok(null, null);
  ok(zhdal < 0, 'урок 1.1: соперник пошёл до первого залпа игрока (на ' + zhdal.toFixed(1) + ' с)');
  ok(posle >= 12 + U.zhdat_zalpa - 0.1 && posle < 12 + U.zhdat_zalpa + 3, 'урок 1.1: после залпа на 12 с соперник пошёл на ' + posle.toFixed(1) + ' с, ждали ~' + (12 + U.zhdat_zalpa));
  ok(sam >= 0 && sam < 12, 'самопроверка: без zhdat_zalpa соперник урока не пошёл сам (' + sam + ')'); }

// 11. Поле урока 1.1 разнесено (критик-новичок круга 2: колонка в 70 точек, палец закрывал соседей): от Ядра до каждой цели прямая не задевает другую (зазор ≥ 2 радиусов планеты). С 18.12 цели урока — Ядро соперника и своя планета, поэтому Ядро соперника идёт в счёт, а ширину поля меряем по всем целям (≥ 1,5 клетки: планета не под пальцем, ведущим к Ядру). Самопроверка: прежняя колонка — красная
{ const pr = (doma0, hy) => { const r = RAW.svob.r_pop, doma = [...doma0, [0, hy]]; let min = 9; for (const a of doma) for (const b of doma) if (a !== b) { const dx = a[0], dy = a[1] + hy, L2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, (b[0] * dx + (b[1] + hy) * dy) / L2)); min = Math.min(min, Math.hypot(b[0] - t * dx, b[1] + hy - t * dy)); } const xs = doma.map(d => d[0]); return min >= 2 * r && Math.max(...xs) - Math.min(...xs) >= 1.5; };
  ok(pr(RAW.uroki.uzly['1'].doma, RAW.pole.hq_y), 'урок 1.1: цели на одной прямой от Ядра или поле узкое');
  ok(!pr([[0, -3.4], [0, -1.2], [0, 1.0]], RAW.pole.hq_y), 'самопроверка: колонка урока 1.1 прошла проверку разнесённости'); }

console.log(oshibok ? `svobodno: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svobodno: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
