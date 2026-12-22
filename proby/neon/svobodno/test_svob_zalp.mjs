// Сторож «Залп с нескольких планет: каждая планета целит в точку пальца» в пробе «Свободный выстрел» (zalp.js, участок «палец» в main.js, neon.json → svob).
// Роман 22.12: «Управление стало автоматически наводится что ли ? Это не правильно ! Авто наводка не должно быть- должен быть интуитивные но не авто. Пропадает тогда скил!»
// Причина и задание: design/neon_svobodno/bez_avtonavodki_2212/ariz_bez_avtonavodki.md. Правило игры (svob.zalp_palec): точка прицела каждой планеты жеста — точка пальца.
//  П1. На 5 полях, с ветром в обе стороны и без ветра: палец в центре чужой планеты, мимо на 0,3 клетки, не довёл 1,5 клетки — точка каждой планеты жеста (первой, другой, третьей) есть точка пальца, тот же объект.
//  П2. Планета C, в которую садится залп первой («пустота»), и другие планеты жеста целят в палец; null (планета не стреляет) не бывает.
//  П3. Пополнение своей планеты как прежде: палец на своей C — каждая другая планета жеста целит в C со своей поправкой на ветер (sim.js → pricel) и приходит в C; ответ один при zalp_palec true и false.
//  П4. Без ветра палец в центре цели собирает залп: расходятся ≤ 1 % пар. С ветром расходятся — это и есть промах руки; число идёт в паспорт без порога.
//  П5. Самопроверка: с zalp_palec false (автонаводка 21.12) проверки П1 и П2 обязаны дать красное.
// Ниже — прежний сторож (21.12). Проверки 3, 3а, 4, 5а, стоп-условие и хвост 5п — про автонаводку: в игре её нет, они идут явно с zalp_palec false и стерегут запасной путь за ключом.
// Роман 21.12: «При выборе нескольких - и выборе дальнейшей цели сбиваются прицелы… Чтобы и игровой момент был - но чтобы работало корректно и предсказуемо.»
// Причина и задание: design/neon_svobodno/pricel_2112/ariz_zalp_neskolkih_2112.md, раздел 10, шаг 3. Поля — 5 боёв с ветром из писем Романа (test_svob_zalp_polya.json).
// Пара — первая планета жеста A, другая B, цель X. Расхождение — искры B придут не туда, куда искры A.
//  Каждое поле меряем при ветре в обе стороны (в игре ветер меняет сторону): пар «палец в центр» не меньше 20 на поле.
//  3. Ветер, палец в центр цели: расходятся ≤ 5 % пар; палец мимо центра на 0,3 клетки — ≤ 20 %. 3а. Доля веера B в цели ≥ 70 %. 4. Без ветра ≤ 1 %.
//  5. Касание края другой своей планеты при живом выборе начинает жест с тронутой планеты. 5а. Первая села в свою C — другие приходят в C, сама C не стреляет.
//  5б. Касание без сдвига в зоне своей планеты выбирает её. 5в. Первая мимо всех — раскол у каждой другой, что попадёт; ус раскола тусклый.
//  5г. Тычок в выбранную — выбор пуст, хода нет; край своей B у края не своей планеты — жест из B. 5д. Точка и rb первой планеты — как до починки.
//  5ж. Замок: палец стоял на X и дёрнулся на край своей C жеста — C стреляет. 5з. Жест из выбранной A даёт залп. 5и. «N✦» = сумма искр × доля веера.
//  5к. Быстрый жест с поворотом: кривая пути пальца берёт планету на повороте, прямые отрезки — нет.
//  5л. Изогнутый жест (2 000 кривых на 5 полях, редкие события без точек браузера): в жесте ноль планет, мимо которых палец прошёл (правда — густая выборка пути).
//  5м. Палец в зоне запаса своей планеты, чужая ближе magnit — цель своя (пополнение). 5н. Раскол по вееру: меньше raskol_dolya веера в цели первой — знак раскола.
//  5о. Кадр прицела на настоящих строках main.js: цель залпа, знак раскола (drag.zn), яркость уса, число над целью, дуга ведущей, тон раскола — против прямого счёта лучей.
//  5п. Цель ведущей (zalp.js → celVed) — планета с наибольшей долей лучей её веера (не меньше svob.zalp_veer_dolya), иначе — куда придёт средняя линия.
//  6. Самопроверка: прежняя точка встречи (копия в тесте) обязана дать не меньше 0,8 × «было»; прежняя зона касания — провалить проверку 5, прежний порядок замка — 5ж,
//     прежняя сборка пути (отрезок от пальца к началу кривой) — 5л, цель только по кругу своей планеты — 5м.
// Проверки 5, 5б, 5г, 5ж, 5з, 5о исполняют настоящие строки main.js (участок «палец» и кадр прицела) без браузера: экран заменён тождеством, звук и вид — заглушки.
// 5е задания (кадр 390 × 844 с усом раскола) нужен браузер — здесь вместо него мерка «свет уса» (pricel.js → svetUsa) на тех же числах.
// node proby/neon/svobodno/test_svob_zalp.mjs — без браузера, секунды.
import { readFileSync } from 'node:fs';
import * as SIM from './sim.js';
import * as ZL from './zalp.js';
import * as PV from './pricel.js';
import { vybrat, primenit } from './opyty.js';
const J = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')), RAW = J('./neon.json'), POLYA = J('./test_svob_zalp_polya.json').polya, MAIN = readFileSync(new URL('./main.js', import.meta.url), 'utf8').split('\n');
// «Было» на этих 5 полях (main 31c4261, прежняя точка встречи, ветер, палец в центр цели): перемерено копией zamer_zalp.mjs при сборке сторожа 21.12.
const BYLO = { par: 311, razosh: 182 }; // круг 3: поле 7.1 — другой снимок, каждое поле при ветре в обе стороны (было 94 из 146 на прежнем наборе)
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } }, pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + ' %';

const cfg = (veter, f) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, veter ? 'veter' : null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.svob.shlang.vkl = false; P.svob.brosok.vkl = false; if (f) f(P); return P; };
function pole(F, P, napr = 1) { const S = SIM.novayaPartiya(P, 1, 0), tipy = {}; for (const d of S.doma) tipy[d.tip] = d;
  S.doma = F.doma.map(p => ({ ...(tipy[p[3]] || S.doma[0]), id: p[0], x: p[1], y: p[2], tip: p[3], vlad: p[4], n: Math.max(p[5], 10), ochered: [], plan: null, vystT: null, zar: 0, kor: null }));
  const A = SIM.svAvtor(F.sv, P); S.kamni = A.kamni; S.portaly = A.portaly; S.zerkala = A.zerkala; S.t = 1; S.veter = napr; S.itog = 0; return S; } // napr — сторона ветра: в игре ветер меняет сторону (veter.smena_s), поле меряем при обеих
// Прежняя точка встречи — копия main.js → svTochka до починки (ветка «цель — точка поля»).
function staraya(S, P, ist, id, tk) { const a = S.doma[[...ist][0]]; if (id === a.id) return tk; const L = SIM.luch(S, P, a, tk.x, tk.y, tk.cel), T = L.tochki; if (!T || T.length < 2) return tk; const e = T[T.length - 1], p = T[T.length - 2], l = Math.hypot(e.x - p.x, e.y - p.y) || 1, g = L.konec === 'dom' ? P.svob.vglub || 0.35 : 0; return { x: e.x + (e.x - p.x) / l * g, y: e.y + (e.y - p.y) / l * g, cel: tk.cel, dom: null, rb: tk.rb }; }
const kuda = (S, P, d, tq) => ZL.kuda(S, P, d, tq).dom;
// Замер пар на поле: veter — с ветром, sdvig — палец мимо центра цели (клетки вбок), fn — чья точка прицела.
function zamer(F, veter, sdvig, fn, napr = 1) { const P = cfg(veter), S = pole(F, P, napr), P0 = cfg(false), S0 = pole(F, P0), moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1), r = { par: 0, razosh: 0, dol: 0, dolN: 0, nul: 0, pervaya: 0, pervayaTa: 0, chislo: 0, chisloOk: 0 };
  for (const a of moi) for (const b of moi) if (a !== b) for (const c of celi) for (const s of sdvig ? [-1, 1] : [1]) { const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, tk = { x: c.x + s * sdvig * -(c.y - a.y) / L, y: c.y + s * sdvig * (c.x - a.x) / L, cel: -1, dom: null, rb: 0.14 }, da = kuda(S, P, a, tk);
    if (!sdvig && da !== c.id) continue; if (SIM.luch(S0, P0, b, c.x, c.y, -1).dom !== c.id) continue; /* B не видит X по прямой — расхождение честное (заслон) */
    const ist = [a.id, b.id], ta = fn(S, P, ist, a.id, tk), tb = fn(S, P, ist, b.id, tk); r.pervaya++; if (ta === tk && ta.rb === 0.14) r.pervayaTa++;
    r.par++; if (tb === null) continue; /* первая села в саму B — B не стреляет, раскола нет */ if (da >= 0 && S.doma[da].vlad !== 1 && !SIM.pricel(S, P, b, S.doma[da])) r.nul++;
    const db = kuda(S, P, b, tb); if (db !== da) r.razosh++;
    if (!sdvig) { const pa = ZL.dolya(S, P, a, ta, 0.14, da), pb = ZL.dolya(S, P, b, tb, 0.14, da); r.dol += pb; r.dolN++; /* 5и: число над целью — искры × доля веера каждой планеты; сверка с прямым счётом лучей sim.js → veer */
      const pryamo = d => { const q0 = d === a ? ta : tb, q = SIM.svoyaVPustote(S, P, d, q0) || q0, sv = q.cel >= 0 ? S.doma[q.cel] : null, Sv = P.svob.svoya, rb = Sv && Sv.veer_k && sv && sv.vlad === d.vlad && sv !== d ? Math.min(0.14, Sv.veer_k * SIM.rPop(P, sv) / (Math.hypot(sv.x - d.x, sv.y - d.y) || 1)) : 0.14; /* как sim.js → poslat: путь в пустоту сквозь свою планету садится в неё, веер пополнения не шире самой планеты (svob.svoya.veer_k) */ return SIM.veer(S, P, d, q.x, q.y, q.cel == null ? -1 : q.cel, rb, 7).luchi.filter(l => l.dom === da).length / 7; }; r.chislo++;
      if (Math.round(SIM.zalpS(S, P, a) * pa) + Math.round(SIM.zalpS(S, P, b) * pb) === Math.round(SIM.zalpS(S, P, a) * pryamo(a)) + Math.round(SIM.zalpS(S, P, b) * pryamo(b)) && pa > 0) r.chisloOk++; } }
  return r; }
const summa = (veter, sdvig, fn) => { const o = { polya: POLYA.map(() => 0) }; POLYA.forEach((F, i) => { for (const napr of veter ? [1, -1] : [1]) { const r = zamer(F, veter, sdvig, fn, napr); for (const k in r) o[k] = (o[k] || 0) + r[k]; o.polya[i] += r.par; } }); return o; };

// ---------- 2–4, 5д, 5и, 6: точка прицела
ok(POLYA.length === 5 && POLYA.every(F => F.zakon === 'veter' && F.doma.filter(d => d[4] === 1).length >= 2), 'полей сторожа не 5 или на поле меньше двух своих планет');
{ const P = cfg(true); ok(Math.abs(P.veter.sila - RAW.veter.sila * RAW.svob.veter_k) < 1e-9, `сила ветра в стороже ${P.veter.sila} — не как в игре (${RAW.veter.sila} × svob.veter_k)`); ok(RAW.svob.zalp_palec === true && RAW.svob.zalp_vstrecha === true && RAW.svob.avtopricel === false && RAW.svob.fokus_dva_kasaniya === false, 'ключи: zalp_palec должен быть true (автонаводки нет — Роман 22.12), zalp_vstrecha — true (запасной путь при zalp_palec false), avtopricel и fokus_dva_kasaniya — false (их включает только слово Романа)'); }
// Прежняя автонаводка (21.12): zalp.js → tochka при zalp_palec false. В игре её нет; здесь она — самопроверка правила «все в палец» и запасной путь за ключом.
const bezP = P => ({ ...P, svob: { ...P.svob, zalp_palec: false } }), avto = (S, P, ist, id, tk, w) => ZL.tochka(S, bezP(P), ist, id, tk, w);
// П1–П3: точка каждой планеты жеста — точка пальца (тот же объект: x, y, cel, dom, rb); пополнение своей планеты — со своей поправкой на ветер.
function palecVse(fn) { const r = { n: 0, ok: 0, nul: 0, polya: POLYA.map(() => 0), c: 0, cOk: 0, pop: 0, popOk: 0, popRavno: 0, popSama: 0, popSamaOk: 0, popSlep: 0 };
  POLYA.forEach((F, i) => { for (const [veter, napr] of [[true, 1], [true, -1], [false, 1]]) { const P = cfg(veter), S = pole(F, P, napr), moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1);
    const mer = (ist, tk) => { for (const id of ist) { let tq; try { tq = fn(S, P, ist, id, tk, 0.14); if (tq) ZL.kuda(S, P, S.doma[id], tq); } catch (e) { tq = undefined; } r.n++; r.polya[i]++; if (tq === null) r.nul++; if (tq === tk) r.ok++; } };
    for (const a of moi) for (const b of moi) if (a !== b) { const tretya = moi.find(d => d !== a && d !== b), ist = tretya ? [a.id, b.id, tretya.id] : [a.id, b.id];
      for (const c of celi) { const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, ux = (c.x - a.x) / L, uy = (c.y - a.y) / L; for (const [vb, nd] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 1.5]]) mer(ist, { x: c.x - uy * vb - ux * nd, y: c.y + ux * vb - uy * nd, cel: -1, dom: null, rb: 0.14 }); }
      { const c = b, L = Math.hypot(c.x - a.x, c.y - a.y) || 1, tk = { x: c.x + (c.x - a.x) / L * 0.2, y: c.y + (c.y - a.y) / L * 0.2, cel: -1, dom: null, rb: 0.05 }; /* П2: палец чуть за центром своей C — путь первой идёт сквозь C в пустоту и садится в C (svob.svoya.pustota) */
        if (kuda(S, P, a, tk) === c.id) for (const id of ist) { r.c++; if (fn(S, P, ist, id, tk, 0.05) === tk) r.cOk++; } }
      { const c = b, tk = { x: c.x, y: c.y, cel: c.id, dom: c, rb: 0.14 }; /* П3: палец на своей C — пополнение */ r.popSama++; if (fn(S, P, ist, c.id, tk, 0.14) === tk && fn(S, P, ist, a.id, tk, 0.14) !== null) r.popSamaOk++;
        for (const d of moi) if (d !== c) { const q = SIM.pricel(S, P, d, c), tq = fn(S, P, [...new Set([...ist, d.id])], d.id, tk, 0.14), ta = avto(S, P, [...new Set([...ist, d.id])], d.id, tk, 0.14); if (!q) { r.popSlep++; if (tq !== tk) r.popSama = -1e9; continue; } /* пути нет (заслон) — точка пальца, как прежде */
          r.pop++; if (tq && tq !== tk && tq.x === q.x && tq.y === q.y && tq.cel === c.id && tq.dom === c && kuda(S, P, d, tq) === c.id) r.popOk++; if (tq && ta && tq.x === ta.x && tq.y === ta.y && tq.cel === ta.cel && tq.dom === ta.dom) r.popRavno++; } } } } });
  return r; }
const Pv = palecVse(ZL.tochka), PvA = palecVse(avto);
ok(Math.min(...Pv.polya) >= 100 && Pv.ok === Pv.n && Pv.nul === 0, `точка каждой планеты жеста — не точка пальца: ${Pv.ok} из ${Pv.n} (null — ${Pv.nul}; по полям ${Pv.polya}); автонаводки быть не должно (Роман 22.12)`);
ok(Pv.c >= 30 && Pv.cOk === Pv.c, `залп первой садится в свою C: C и другие планеты жеста целят не в палец — ${Pv.cOk} из ${Pv.c}`);
ok(Pv.pop >= 30 && Pv.popOk === Pv.pop && Pv.popRavno === Pv.pop, `пополнение своей планеты: другая планета жеста целит в неё со своей поправкой на ветер и приходит в неё — ${Pv.popOk} из ${Pv.pop}; как при zalp_palec false — ${Pv.popRavno} из ${Pv.pop}`);
ok(Pv.popSama >= 10 && Pv.popSamaOk === Pv.popSama, `пополнение своей планеты: её собственная точка — точка пальца ${Pv.popSamaOk} из ${Pv.popSama} (или при заслоне точка другой планеты — не точка пальца)`);
ok(PvA.ok < 0.9 * PvA.n && PvA.cOk < PvA.c, `самопроверка: с автонаводкой (zalp_palec false) точка планеты — точка пальца ${PvA.ok} из ${PvA.n}, у своей C ${PvA.cOk} из ${PvA.c} — проверка «все в палец» не краснеет`);
ok(PvA.popOk === PvA.pop && PvA.pop === Pv.pop, `пополнение своей планеты при zalp_palec false считает иначе: ${PvA.popOk} из ${PvA.pop} (при true пар ${Pv.pop})`);
// П4 и «N✦» по правилу игры; N0, N3, NB — прежняя автонаводка (zalp_palec false).
const G0 = summa(true, 0, ZL.tochka), GB = summa(false, 0, ZL.tochka);
ok(GB.par >= 100 && GB.razosh <= 0.01 * GB.par, `все в палец, без ветра, палец в центре цели: расходятся ${GB.razosh} из ${GB.par} = ${pc(GB.razosh, GB.par)}, больше 1 % — палец на цели обязан собрать залп`);
ok(G0.chisloOk === G0.chislo && G0.chislo >= 100, `все в палец: «N✦» не равно сумме искр × доля веера: ${G0.chisloOk} из ${G0.chislo}`);
ok(G0.pervayaTa === G0.pervaya && GB.pervayaTa === GB.pervaya, `точка и rb первой планеты изменились: ${G0.pervayaTa} из ${G0.pervaya}, ${GB.pervayaTa} из ${GB.pervaya}`);
const N0 = summa(true, 0, avto), N3 = summa(true, 0.3, avto), NB = summa(false, 0, avto), ST = summa(true, 0, staraya);
const PAR = POLYA.map((F, i) => N0.polya[i] + N3.polya[i]); /* пар на поле: палец в центр и мимо на 0,3 вместе */
ok(Math.min(...N0.polya) >= 20, `на поле мало пар «палец в центр»: ${N0.polya} (надо не меньше 20 на каждом поле; шаг 3.2 задания, критик круга 2, НК5)`);
ok(N0.razosh <= 0.05 * N0.par, `автонаводка (zalp_palec false): ветер, палец в центр: расходятся ${N0.razosh} из ${N0.par} = ${pc(N0.razosh, N0.par)}, больше 5 %`);
ok(N3.razosh <= 0.20 * N3.par, `автонаводка (zalp_palec false): ветер, палец мимо на 0,3: расходятся ${N3.razosh} из ${N3.par} = ${pc(N3.razosh, N3.par)}, больше 20 %`);
ok(NB.razosh <= 0.01 * NB.par, `автонаводка (zalp_palec false): без ветра: расходятся ${NB.razosh} из ${NB.par} = ${pc(NB.razosh, NB.par)}, больше 1 %`);
ok(N0.dol / N0.dolN >= 0.70, `автонаводка (zalp_palec false): доля веера другой планеты в цели ${pc(N0.dol, N0.dolN)}, меньше 70 %`);
ok(N0.pervayaTa === N0.pervaya && N3.pervayaTa === N3.pervaya, `точка и rb первой планеты изменились: ${N0.pervayaTa} из ${N0.pervaya}, ${N3.pervayaTa} из ${N3.pervaya} (первую ведёт только палец)`);
ok(N0.chisloOk === N0.chislo, `«N✦» не равно сумме искр × доля веера: ${N0.chisloOk} из ${N0.chislo}`);
ok(N0.nul <= 0.1 * N0.par, `стоп-условие задания: pricel вернул null там, где другая планета видит цель, — ${N0.nul} из ${N0.par}, чаще 1 из 10`);
ok(ST.par === BYLO.par && ST.razosh === BYLO.razosh, `«было» на полях сторожа перемерено иначе: ${ST.razosh} из ${ST.par}, вписано ${BYLO.razosh} из ${BYLO.par}`);
ok(ST.razosh >= 0.8 * BYLO.razosh && ST.razosh > 0.05 * ST.par, `самопроверка: прежняя точка встречи дала ${ST.razosh} из ${ST.par} — проверка 3 не краснеет на старой логике`);
{ const vykl = (S, P, ist, id, tk) => ZL.tochka(S, { ...P, svob: { ...P.svob, zalp_palec: false, zalp_vstrecha: false } }, ist, id, tk), V = summa(true, 0, vykl); ok(V.razosh === ST.razosh, `ключи zalp_palec false и zalp_vstrecha false не вернули прежнее поведение: ${V.razosh} против ${ST.razosh}`); }

// ---------- 5а: первая села в свою планету C — прежняя автонаводка (zalp_palec false). По правилу игры C и другие целят в палец: проверка П2 выше.
const K1 = { n: 0, vC: 0, slep: 0, sama: 0, samaNull: 0 };
for (const F of POLYA) { const P = cfg(true), S = pole(F, P), moi = S.doma.filter(d => d.vlad === 1);
  for (const a of moi) for (const c of moi) if (a !== c) { const L = Math.hypot(c.x - a.x, c.y - a.y), tk = { x: c.x + (c.x - a.x) / L * 0.2, y: c.y + (c.y - a.y) / L * 0.2, cel: -1, dom: null, rb: 0.05 }; if (kuda(S, P, a, tk) !== c.id) continue; /* палец чуть за центром C: путь идёт сквозь C в пустоту и садится в C (svob.svoya.pustota) */
    K1.sama++; if (avto(S, P, [a.id, c.id], c.id, tk) === null) K1.samaNull++;
    for (const b of moi) if (b !== a && b !== c) { if (!SIM.pricel(S, P, b, c)) { K1.slep++; continue; } K1.n++; const tb = avto(S, P, [a.id, b.id, c.id], b.id, tk); if (tb && tb.cel === c.id && kuda(S, P, b, tb) === c.id) K1.vC++; } } }
ok(K1.sama >= 10 && K1.samaNull === K1.sama, `автонаводка (zalp_palec false), К1: планета C, в которую села первая, стреляет: null ${K1.samaNull} из ${K1.sama}`);
ok(K1.n >= 10 && K1.vC === K1.n, `автонаводка (zalp_palec false), К1: другие планеты пришли в C ${K1.vC} из ${K1.n}`);

// ---------- 5в и 5е: раскол
ok(ZL.raskol(-1, 3) && ZL.raskol(4, 3) && ZL.raskol(4, -1) && !ZL.raskol(4, 4) && !ZL.raskol(-1, -1), 'raskol: первая мимо — раскол у каждой, что попадёт; первая в X — у каждой, что придёт не в X');
{ const K = RAW.svob.vid.us, T = [{ x: 0, y: 0 }, { x: 0, y: 8 }], obych = PV.svetUsa(PV.us(T, 0.8, 0.05, 0.5, K)), rs = PV.svetUsa(PV.us(T, 0.8, 0.05, 0.5, { ...K, yarko: [K.yarko[0] * K.raskol, K.yarko[1] * K.raskol] }));
  ok(K.raskol > 0 && K.raskol <= 0.25 && rs <= 0.4 * obych, `ус раскола не тусклый: svob.vid.us.raskol ${K.raskol}, свет ${rs.toFixed(4)} против ${obych.toFixed(4)}`);
  ok(RAW.svob.vid.vybor >= 0.6 && RAW.svob.vid.vedushchaya >= 0.5, `знаки тусклые: vid.vybor ${RAW.svob.vid.vybor} (надо ≥ 0,6), vid.vedushchaya ${RAW.svob.vid.vedushchaya} (надо ≥ 0,5)`);
  const D = ZL.duga({ x: 0, y: 0 }, 1, { x: 0, y: 5 }, RAW.svob.vid.vedushchaya, RAW.svob.vid.vedushchaya_vid, K.ryadov), ug = D.map(q => Math.atan2(q.y, q.x));
  ok(D.length === K.ryadov + 1 && Math.max(...ug) - Math.min(...ug) < Math.PI / 2 && D.every(q => q.y > 0) && D[0].a < 0.01 && D[D.length - 1].a < 0.01 && Math.abs(Math.max(...D.map(q => q.a)) - RAW.svob.vid.vedushchaya) < 0.02, 'знак ведущей — не короткая дуга со стороны пальца (должен отличаться от кольца выбора формой)');
}

// ---------- стенд: настоящие строки main.js (участок «палец» и прицел) без браузера
const stroka = nach => { const k = MAIN.filter(l => l.startsWith(nach)); if (k.length !== 1) throw new Error(`main.js: строк с началом «${nach}» ${k.length}, жду одну`); return k[0]; };
const iA = MAIN.findIndex(l => l.startsWith('// ---------- палец')), iB = MAIN.findIndex(l => l.startsWith("cv.addEventListener('pointerup'")); if (iA < 0 || iB < iA) throw new Error('main.js: участок «палец» не найден');
const iP = MAIN.findIndex(l => l.startsWith('function svPricel('));
const KOD = [stroka('const radius = d =>'), stroka('function svCel('), stroka('const svT = () =>'), MAIN[iP], MAIN[iP + 1], stroka('function svChto('), stroka('function svTochka('), stroka('const svSbor ='), stroka('const svMestMoya'), stroka('function svStrel('), ...MAIN.slice(iA, iB + 1)].join('\n');
// Кадр прицела: настоящие строки main.js от «let zahv» до конца блока жеста — знак раскола (drag.zn), ус, число над целью, знак ведущей.
const iK = MAIN.findIndex(l => l.startsWith('  let zahv = -1, usil = 1; const svDo = {};')), iK2 = MAIN.findIndex((l, i) => i >= iK && l.startsWith('      const L2 = Ch.L2;')); if (iK < 0 || iK2 < iK) throw new Error('main.js: участок «кадр прицела» не найден');
const KADR = `function kadrZn() { svSt = { us: [], ved: null }; svOtz = {};\n${MAIN.slice(iK, iK2 + 1).join('\n')}\n  return { zahv, usil, svDo, us: svSt.us, ved: svSt.ved, otz: svOtz }; }`;
const fq = (P, w) => { const F = P.svob.fokus; return Math.max(0, Math.min(1, (F.veer - w) / (F.veer - F.igla))); }; // как main.js → svFq
function stend(S, P, podmena) { let kod = KOD + '\n' + KADR; if (podmena) { if (!kod.includes(podmena[0])) throw new Error('подмена: нет строки ' + podmena[0]); kod = kod.replace(podmena[0], podmena[1]); }
  const ruchki = {}, cv = { addEventListener: (t, f) => { ruchki[t] = f; }, setPointerCapture() {} }, zap = { hody: [], posly: [], zvuk: [], dol: 0 }, chasy = { t: 0 }, nop = () => {};
  const poslat = (S_, P_, id, v, takt, tochka) => { zap.posly.push({ id, tochka: tochka && { ...tochka } }); return SIM.zalp(P_, S_.doma[id]) || 1; };
  const env = { S, P, D: RAW, PV, ZL: { ...ZL, dolya: (...a) => { zap.dol++; return ZL.dolya(...a); } }, svFq: w => fq(P, w), ryadKto: SIM.ryadKto, svPut: nop, svBlik: nop, svHex: () => 0, svStruyaTik: nop, luch: SIM.luch, pricel: SIM.pricel, svoyaVPustote: SIM.svoyaVPustote, zalp: SIM.zalp, zalpS: SIM.zalpS, prodolzh: SIM.prodolzh, porVzyat: () => null, svVspyshka: nop, stV: v => v, luchi: [],
    $: () => cv, vMir: (x, y) => [x, y], performance: { now: () => chasy.t * 1000 }, window: undefined, hran: () => null, zvuk: (...a) => zap.zvuk.push(a[0]), zvukiN: nop, kolco: () => ({}), kasanie: nop, mk: false, MK: {}, muz: { vTakt: () => false, zvon: nop }, AC: null, zapisZaranee: nop, zvukBudi: nop,
    RU: { vystrel: () => ({ verh: 1 }), raspustil: () => [], budit: nop }, ON: { idet: () => false, poslat }, poslat, OT: { z: (...a) => zap.hody.push(a) }, PS: { hod1: nop }, nomerPartii: 1, probaImya: '', nvPodsk: () => false, vid: new Proxy({}, { get: (t, k) => (t[k] ||= {}) }),
    CV: [0, 1, 2], BELYJ: 0, ZOLOTO: 0, vsplyv: nop, vzryv: nop, zvukZap: () => true, otklik: nop, pauza: false, Q: new Map(), smesC: nop, PRY: { zalp: nop } };
  const im = Object.keys(env), api = new Function(...im, `let svIgl = null, chas = 0, svSt = { us: [], ved: null }, svOtz = {}; const svUs = R => { svSt.us.push(R); }, svOt = (id, a) => { svOtz[id] = Math.max(svOtz[id] || 0, a); };\n${kod}\nreturn { get drag() { return drag; }, vybran, radius, svHvost, svFok, kadrZn, set chas(v) { chas = v; } };`)(...im.map(k => env[k])); let pid = 1, id = 0;
  const ev = (x, y, type) => ({ clientX: x, clientY: y, pointerId: id, isPrimary: true, type });
  return { api, zap, down(x, y) { id = pid++; ruchki.pointerdown(ev(x, y, 'pointerdown')); }, move(x, y, koal) { const e = ev(x, y, 'pointermove'); if (koal) e.getCoalescedEvents = () => koal.map(q => ev(q[0], q[1], 'pointermove')); ruchki.pointermove(e); }, up(x, y) { ruchki.pointerup(ev(x, y, 'pointerup')); }, zhdat(s) { chasy.t += s; },
    tyk(x, y) { this.down(x, y); this.zhdat(0.08); this.up(x, y); this.zhdat(0.3); }, vedi(x0, y0, x1, y1, shag = 0.25) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / shag)); for (let j = 1; j <= n; j++) { this.move(x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n); this.zhdat(0.016); } } }; }
const vPole = (P, x, y) => Math.abs(x) < P.pole.shir / 2 - 0.1 && Math.abs(y) < P.pole.vys / 2 - 0.1;
const UG = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * Math.PI / 4);
// Точки зоны края своей планеты b: от края на ot клеток, вне кругов всех планет, ближайшая своя по краю — b.
function kraj(S, P, R, b, ot) { const o = []; for (const u of UG) { const x = b.x + Math.cos(u) * (R(b) + ot), y = b.y + Math.sin(u) * (R(b) + ot); if (!vPole(P, x, y) || S.doma.some(d => Math.hypot(d.x - x, d.y - y) < R(d))) continue; if (S.doma.some(d => d !== b && d.vlad === 1 && Math.hypot(d.x - x, d.y - y) - R(d) <= ot)) continue; o.push([x, y]); } return o; }
function palec(podmena) { const r = { kraj: 0, krajOk: 0, tyk: 0, tykOk: 0, snyat: 0, snyatOk: 0, sosed: 0, sosedOk: 0, izV: 0, izVOk: 0, zamok: 0, zamokOk: 0, dva: 0, dvaOk: 0 };
  for (const F of POLYA) { const P = cfg(true), S = pole(F, P), novyj = () => stend(S, P, podmena), R = novyj().api.radius, moi = S.doma.filter(d => d.vlad === 1), kas = P.svob.palec_kas;
    for (const a of moi) { const daleko = [a.x > 0 ? a.x - 3 : a.x + 3, a.y + 4];
      for (const b of moi) if (a !== b) for (const [x, y] of kraj(S, P, R, b, 0.25)) { const T = novyj(); T.tyk(a.x, a.y); if (!T.api.vybran.has(a.id)) continue; r.kraj++; T.down(x, y); const g = T.api.drag; if (g && [...g.ist][0] === b.id && !g.izV && !T.api.vybran.size && !T.zap.posly.length) r.krajOk++; } // 5
      for (const ot of [-0.4, 0.1, 0.3, 0.45]) for (const [x, y] of ot < 0 ? UG.map(u => [a.x + Math.cos(u) * R(a) * 0.5, a.y + Math.sin(u) * R(a) * 0.5]) : kraj(S, P, R, a, ot)) { const T = novyj(); r.tyk++; T.down(x, y); T.zhdat(0.03); T.move(x + 0.03, y - 0.02); T.zhdat(0.05); T.up(x + 0.02, y); if (T.api.vybran.size === 1 && T.api.vybran.has(a.id) && !T.zap.posly.length) r.tykOk++; // 5б
        r.snyat++; T.zhdat(0.3); T.tyk(x, y); if (!T.api.vybran.size && !T.zap.posly.length && !T.api.drag) r.snyatOk++; } // 5г, К5-1
      { const T = novyj(); T.tyk(a.x, a.y); r.izV++; T.down(a.x, a.y); T.zhdat(0.016); T.vedi(a.x, a.y, daleko[0], daleko[1]); T.zhdat(0.2); T.up(daleko[0], daleko[1]); if (T.zap.posly.some(p => p.id === a.id) && !T.zap.hody.some(h => h.includes(RAW.otlov.metki.iz_vybora))) r.izVOk++; } // 5з
      { const T = novyj(); T.tyk(a.x, a.y); const cel = S.doma.find(d => d.vlad !== 1 && Math.hypot(d.x - a.x, d.y - a.y) > 2); if (cel) { r.dva++; T.down(cel.x, cel.y); T.zhdat(0.3); T.up(cel.x, cel.y); if (T.zap.posly.length === 1 && T.zap.posly[0].id === a.id && T.zap.hody.some(h => h.includes(RAW.otlov.metki.iz_vybora))) r.dvaOk++; } } // шаг 2.3 и 2.4: выстрел двумя касаниями цел и помечен в чёрном ящике
      for (const c of moi) if (c !== a) for (const u of UG) { const X = [c.x + Math.cos(u) * (R(c) + 0.65), c.y + Math.sin(u) * (R(c) + 0.65)], Kr = [c.x + Math.cos(u) * (R(c) + 0.3), c.y + Math.sin(u) * (R(c) + 0.3)]; if (!vPole(P, X[0], X[1]) || S.doma.some(d => d !== c && Math.hypot(d.x - X[0], d.y - X[1]) < R(d) + 0.9)) continue;
        const T = novyj(); T.down(a.x, a.y); T.zhdat(0.016); T.vedi(a.x, a.y, c.x, c.y); T.vedi(c.x, c.y, X[0], X[1]); const g = T.api.drag; if (!g || !g.ist.has(c.id) || [...g.ist].some(i => i !== a.id && i !== c.id)) continue; /* залп первой сам сядет в C — C всё равно стрелок: она целит в палец (zalp_palec) */ r.zamok++;
        T.zhdat(0.3); T.move(Kr[0], Kr[1]); T.zhdat(0.05); T.up(Kr[0], Kr[1]); if (T.zap.posly.some(p => p.id === c.id)) r.zamokOk++; } } // 5ж
    for (const b of moi) for (const n of S.doma) if (n.vlad !== 1) for (let k = 0.05; k < kas; k += 0.1) { const L = Math.hypot(n.x - b.x, n.y - b.y), x = b.x + (n.x - b.x) / L * (R(b) + k), y = b.y + (n.y - b.y) / L * (R(b) + k), on = Math.hypot(n.x - x, n.y - y) - R(n); if (on <= 0 || on >= k || S.doma.some(d => d !== b && d !== n && Math.hypot(d.x - x, d.y - y) - R(d) < kas)) continue;
      const T = novyj(); r.sosed++; T.down(x, y); const g = T.api.drag; if (g && [...g.ist][0] === b.id) r.sosedOk++; } } // 5г, К5-2: край не своей планеты ближе, чем край своей B
  return r; }
const Pl = palec();
ok(Pl.kraj >= 20 && Pl.krajOk === Pl.kraj, `касание края другой своей планеты при живом выборе: жест с тронутой ${Pl.krajOk} из ${Pl.kraj}`);
ok(Pl.tyk >= 40 && Pl.tykOk === Pl.tyk, `касание без сдвига в зоне своей планеты выбирает её: ${Pl.tykOk} из ${Pl.tyk}`);
ok(Pl.snyatOk === Pl.snyat, `тычок в выбранную планету снимает выбор без хода: ${Pl.snyatOk} из ${Pl.snyat}`);
ok(Pl.izV >= 10 && Pl.izVOk === Pl.izV, `жест из выбранной планеты даёт залп: ${Pl.izVOk} из ${Pl.izV}`);
ok(Pl.dva >= 10 && Pl.dvaOk === Pl.dva, `выстрел двумя касаниями в чужую планету — один залп с пометкой «из выбора»: ${Pl.dvaOk} из ${Pl.dva}`);
ok(Pl.zamok >= 10 && Pl.zamokOk === Pl.zamok, `замок: палец стоял на X и дёрнулся на край своей C — C стреляет: ${Pl.zamokOk} из ${Pl.zamok}`);
// К5-2 на искусственном поле (на полях писем таких мест может не быть): своя B и ничья N стоят так, что между их кругами 0,3 клетки.
{ const P = cfg(false), S = pole({ doma: [[0, 0, -5.6, 'hq', 1, 15], [1, 0, 5.6, 'hq', 2, 15], [2, -1, 0, 'korzina', 1, 10], [3, 0.95, 0, 'korzina', 0, 5]], sv: null }, P), T0 = stend(S, P), R = T0.api.radius, b = S.doma[2], n = S.doma[3], zazor = n.x - R(n) - (b.x + R(b)); let vs = 0, da = 0;
  for (const k of [0.6, 0.7, 0.8, 0.9]) { const T = stend(S, P), x = b.x + R(b) + zazor * k; vs++; T.down(x, 0); const g = T.api.drag; if (g && [...g.ist][0] === b.id) da++; }
  ok(zazor > 0.1 && zazor < 0.5 && da === vs, `край своей B у края ничьей (зазор ${zazor.toFixed(2)}): жест из B ${da} из ${vs}; на полях писем ${Pl.sosedOk} из ${Pl.sosed}`); ok(Pl.sosedOk === Pl.sosed, `край своей B у края не своей планеты на полях писем: жест из B ${Pl.sosedOk} из ${Pl.sosed}`); }
// 5к: быстрый жест с поворотом у планеты. Три редкие точки пальца: прямые отрезки идут мимо круга планеты B, кривая через них — по кругу.
{ const P = cfg(false), S = pole({ doma: [[0, -3, -5, 'hq', 1, 15], [1, 0, 5.6, 'hq', 2, 15], [2, 0, 0, 'korzina', 1, 10]], sv: null }, P), b = S.doma[2], T0 = stend(S, P), rb = T0.api.radius(b), Rk = 3.2 * rb, na = u => [Rk * Math.sin(u), -Rk + Rk * Math.cos(u)], U = [-165, -55, 55, 165].map(g => g * Math.PI / 180), put = [[-3, -5], ...U.map(na), [1.5, -5]]; /* палец обходит дугой радиуса 3,2 r, дуга идёт через центр планеты; события редкие — через 110° дуги */
  const hod = koal => { const T = stend(S, P); T.down(put[0][0], put[0][1]); for (let i = 1; i < put.length; i++) { T.zhdat(0.03); T.move(put[i][0], put[i][1], koal && koal(put[i - 1], put[i])); } const v = T.api.drag.ist.has(b.id); T.up(put[5][0], put[5][1]); return v; };
  const pryamye = ZL.sbor(S.doma, put, () => rb, new Set([0])).includes(b.id), duga = (p, q) => { const i = put.indexOf(q), o = []; for (let j = 1; j <= 6; j++) { const t = j / 6; o.push(i >= 2 && i <= 4 ? na(U[i - 2] + (U[i - 1] - U[i - 2]) * t) : [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } return o; };
  ok(!pryamye, 'проба 5к негодна: прямые отрезки пути и так идут по кругу планеты'); ok(hod(null), 'быстрый жест с поворотом: кривая пути пальца не взяла планету на повороте (браузер не дал точек между событиями)'); ok(hod(duga), 'быстрый жест с поворотом: точки браузера между событиями (getCoalescedEvents) не взяли планету');
  ok(Math.abs(P.svob.palec_sbor - 1) < 1e-9 && ZL.sbor(S.doma, [[-2, rb * 0.85], [2, rb * 0.85]], q => rb * P.svob.palec_sbor, new Set()).includes(b.id) && !ZL.sbor(S.doma, [[-2, rb * 1.1], [2, rb * 1.1]], q => rb * P.svob.palec_sbor, new Set()).includes(b.id), 'граница сбора — не видимый круг планеты (svob.palec_sbor)'); }
// 5л (критик 21.12, О1): изогнутый жест. Путь пальца — кривая от своей планеты (квадратичная Безье), 4–15 событий через 16 мс, точек браузера между событиями нет.
// Правда — густая выборка пути: планета в жесте, только если палец прошёл по её кругу. Лишняя — планета жеста не из правды. Потерянная — из правды, но не в жесте до отрыва (палец встал на palec_sbor_zhdet).
const STARYJ_PUT = ['svSbor(drag, drag.kr ? [[x, y], [x, y]] :', 'svSbor(drag, drag.kr ? [[px_, py_], [x, y]].concat(n_ > 2 ? ZL.splajn(G[n_ - 4] || G[n_ - 3], G[n_ - 3], G[n_ - 2], G[n_ - 1], P.svob.palec_sbor_shag || 0.25) : []) :'];
function izgib(podmena) { let rnd = 12345; const sl = () => ((rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), r = { zh: 0, lish: 0, zhLish: 0, pravda: 0, poter: 0 };
  for (const F of POLYA) { const P = cfg(false), S = pole(F, P), R = stend(S, P).api.radius, moi = S.doma.filter(d => d.vlad === 1);
    for (let k = 0; k < 400; k++) { const a = moi[Math.floor(sl() * moi.length)], ex = (sl() - 0.5) * 8, ey = (sl() - 0.5) * 14, cx = (sl() - 0.5) * 8, cy = (sl() - 0.5) * 14, nEv = 4 + Math.floor(sl() * 12);
      const B = t => [(1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * ex, (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * ey], pravda = new Set();
      for (let j = 0; j <= 2000; j++) { const [x, y] = B(j / 2000); for (const d of moi) if (d !== a && Math.hypot(d.x - x, d.y - y) < R(d) * P.svob.palec_sbor) pravda.add(d.id); }
      const T = stend(S, P, podmena); T.down(a.x, a.y); for (let j = 1; j <= nEv; j++) { T.zhdat(0.016); const [x, y] = B(j / nEv); T.move(x, y); } const g = T.api.drag; if (!g) continue; T.zhdat(P.svob.palec_sbor_zhdet + 0.01); T.api.svHvost(g); /* кадр игры: палец встал */
      r.zh++; r.pravda += pravda.size; let z = 0; for (const i of g.ist) if (i !== a.id && !pravda.has(i)) { r.lish++; z = 1; } r.zhLish += z; for (const i of pravda) if (!g.ist.has(i)) r.poter++; } }
  return r; }
const Iz = izgib(), IzSt = izgib(STARYJ_PUT);
ok(Iz.zh >= 1900 && Iz.pravda >= 300 && Iz.lish === 0, `изогнутый жест: лишних планет ${Iz.lish} в ${Iz.zhLish} жестах из ${Iz.zh} (надо 0; планет по правде ${Iz.pravda})`);
ok(Iz.poter <= 2, `изогнутый жест: потеряно планет ${Iz.poter} из ${Iz.pravda} (палец прошёл по кругу, планета не в жесте до отрыва; надо не больше 2)`);
ok(IzSt.zhLish >= 10, `самопроверка: прежняя сборка пути (отрезок от пальца к началу кривой) дала лишние планеты в ${IzSt.zhLish} жестах из ${IzSt.zh} — проверка 5л не краснеет`);
// 5м, 2б.7 (Н9, критик О2): одно правило — палец в круге своей планеты или в её зоне запаса (край + palec_zapas) — цель она, даже если чужая ближе magnit.
{ const R = d => d.r, S_ = RAW.svob, doma = [{ id: 0, x: 0, y: 0, vlad: 1, r: 1.2 }, { id: 1, x: 1.6, y: 0, vlad: 2, r: 0.7 }], m = PV.celPalca(doma, 1.0, 0, S_.magnit, S_.magnit_svoj, R, S_.palec_zapas); ok(m.cel === 0, `палец в круге своей планеты, чужая ближе magnit: цель ${m.cel}, а не своя`);
  const dm = [{ id: 0, x: 0, y: 0, vlad: 1, r: 0.8 }, { id: 1, x: 1.7, y: 0, vlad: 2, r: 0.4 }], Z = { n: 0, svoya: 0, krug: 0, dalshe: 0, nD: 0 };
  for (const f of [0.05, 0.15, 0.25, S_.palec_zapas - 0.01]) for (let u = -0.5; u <= 0.5; u += 0.1) { const x = Math.cos(u) * (0.8 + f), y = Math.sin(u) * (0.8 + f); if (Math.hypot(1.7 - x, y) >= S_.magnit) continue; Z.n++; if (PV.celPalca(dm, x, y, S_.magnit, S_.magnit_svoj, R, S_.palec_zapas).dom === dm[0]) Z.svoya++; if (PV.celPalca(dm, x, y, S_.magnit, S_.magnit_svoj, R, 0).dom === dm[0]) Z.krug++; }
  for (let u = -0.6; u <= 0.6; u += 0.1) { Z.nD++; if (PV.celPalca(dm, Math.cos(u) * (0.8 + S_.palec_zapas + 0.02), Math.sin(u) * (0.8 + S_.palec_zapas + 0.02), S_.magnit, S_.magnit_svoj, R, S_.palec_zapas).dom !== dm[0]) Z.dalshe++; }
  ok(Z.n >= 20 && Z.svoya === Z.n, `палец в зоне запаса своей планеты, чужая ближе magnit: цель своя ${Z.svoya} из ${Z.n}`); ok(Z.dalshe === Z.nD, `палец за зоной запаса своей планеты: цель не она ${Z.dalshe} из ${Z.nD} (рядом со своей можно целить мимо неё)`);
  ok(Z.krug < Z.n, `самопроверка: с целью только по кругу своей планеты (запас 0) проверка 5м не краснеет (${Z.krug} из ${Z.n})`); }
// 5н (робот 21.12, Н2): раскол по вееру. Правда — лучи sim.js → veer: меньше половины лучей планеты пришло в цель первой. Знак — ZL.raskolV от доли веера (она же в «N✦»).
const Rv = { n: 0, raskol: 0, znak: 0, lozhn: 0 };
for (const F of POLYA) for (const veter of [false, true]) { const P = cfg(veter), S = pole(F, P), w = P.svob.fokus.veer, Pr = RAW.svob.vid.us.raskol_dolya, N = RAW.svob.vid.veer_luchej;
  for (const a of S.doma) if (a.vlad === 1) for (const c of S.doma) if (c.vlad !== 1) { const tk = { x: c.x, y: c.y, cel: -1, dom: null, rb: w }, c0 = kuda(S, P, a, tk), q = SIM.svoyaVPustote(S, P, a, tk) || tk; if (c0 < 0 || q.cel >= 0) continue; /* залп сел в свою планету — веер пополнения уже, это не этот случай */ Rv.n++;
    const vr = SIM.veer(S, P, a, q.x, q.y, -1, w, N).luchi.filter(l => l.dom === c0).length / N, zn = ZL.raskolV(c0, ZL.dolya(S, P, a, tk, w, c0, N), Pr); if (vr < Pr) { Rv.raskol++; if (zn) Rv.znak++; } else if (zn) Rv.lozhn++; } }
ok(RAW.svob.vid.us.raskol_dolya > 0 && RAW.svob.vid.us.raskol_dolya <= 0.5 && Rv.n >= 50 && Rv.raskol >= 3 && Rv.znak === Rv.raskol && Rv.lozhn === 0, `раскол по вееру: знак ${Rv.znak} из ${Rv.raskol} расколов (положений ${Rv.n}), ложных знаков ${Rv.lozhn}`);
ok(!ZL.raskolV(-1, 0, 0.5) && ZL.raskolV(3, 0.43, 0.5) && !ZL.raskolV(3, 0.57, 0.5), 'raskolV: знак раскола по доле веера считает не так');
// 5о (критик круга 2, НК5: проверка поведения вместо поиска строки в main.js). Жест A → B → точка у чужой планеты (в центр и мимо на 0,3), ветер в обе стороны,
// палец держит 0,15 с — и один кадр прицела на настоящих строках main.js. Правда считается отдельно, прямым счётом лучей sim.js → veer:
// цель залпа (drag.zn.cel) — zalp.js → celVed; знак раскола (drag.zn.rsk) — ведомая придёт не в цель, или в цели меньше raskol_dolya её веера, или меньше raskol_dolya_ved веера ведущей;
// ус планеты со знаком тусклый (× us.raskol), без знака — по её собственному пути (Н6); число над целью — сумма искр × доля веера; ведущая отмечена дугой; раскол звучит тоном otkaz.
function kadry(podmena) { const r = { n: 0, cel: 0, rsk: 0, rskN: 0, rskVed: 0, us: 0, usN: 0, usRs: 0, chislo: 0, chisloN: 0, ved: 0, zvuk: 0, zvukN: 0 }, N = RAW.svob.vid.veer_luchej;
  for (const F of POLYA) for (const napr of [1, -1]) { const P = cfg(true), S = pole(F, P, napr), R = stend(S, P).api.radius, moi = S.doma.filter(d => d.vlad === 1), Vu = P.svob.vid.us;
    const vr = (d, tq, w, c0) => { const q = SIM.svoyaVPustote(S, P, d, tq) || tq; return SIM.veer(S, P, d, q.x, q.y, q.cel == null ? -1 : q.cel, w, N).luchi.filter(l => l.konec === 'dom' && l.dom === c0).length / N; };
    for (const a of moi) for (const b of moi) if (a !== b) for (const c of S.doma) if (c.vlad !== 1) for (const sd of [0, 0.3]) { const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, tx = c.x + sd * -(c.y - a.y) / L, ty = c.y + sd * (c.x - a.x) / L;
      const T = stend(S, P, podmena); T.down(a.x, a.y); T.zhdat(0.016); T.vedi(a.x, a.y, b.x, b.y); T.vedi(b.x, b.y, tx, ty); T.zhdat(0.15); const g = T.api.drag; if (!g || !g.tk || g.tk.dom || g.ist.size !== 2 || !g.ist.has(b.id)) continue; /* путь пальца взял третью планету или палец в зоне своей — другой случай */
      const K = T.api.kadrZn(), zn = g.zn, w = T.api.svFok(g), c0 = ZL.celVed(S, P, a, g.tk, w), prav = [], strel = []; let chislo = 0, est = false, pust = false;
      for (const d of [a, b]) { const tq = ZL.tochka(S, P, g.ist, d.id, g.tk, w); if (!tq) continue; const k = ZL.kuda(S, P, d, tq); if (k.q.cel != null && k.q.cel >= 0) pust = true; const dl = c0 >= 0 ? vr(d, tq, w, c0) : 0, rs = d === a ? c0 >= 0 && dl < Vu.raskol_dolya_ved : (c0 >= 0 ? k.dom !== c0 || dl < Vu.raskol_dolya : k.dom >= 0);
        if (rs) prav.push(d.id); if (k.dom === c0 && c0 >= 0) { est = true; chislo += Math.round(SIM.zalpS(S, P, d) * dl); } strel.push({ d, k, rs, dl }); }
      if (pust || strel.length !== 2) continue; /* залп сел в свою планету («пустота») — веер пополнения уже, это меряет 5а */ r.n++; if (zn && zn.cel === c0) r.cel++;
      if (zn && zn.rsk.length === prav.length && prav.every(id => zn.rsk.includes(id))) r.rsk++; if (prav.length) { r.rskN++; r.zvukN++; if (T.zap.zvuk.includes('otkaz')) r.zvuk++; } if (prav.includes(a.id) && strel[0].dl >= Vu.raskol_dolya) r.rskVed++;
      strel.forEach((q, i) => { const Vk = q.rs ? { ...Vu, yarko: [Vu.yarko[0] * Vu.raskol, Vu.yarko[1] * Vu.raskol] } : q.k.dom >= 0 ? Vu : { ...Vu, dlina: Vu.dlina * Vu.mimo[0], yarko: [Vu.yarko[0] * Vu.mimo[1], Vu.yarko[1] * Vu.mimo[1]] }, mx = U => Math.max(0, ...U.map(z => z.a)), zhdu = mx(PV.us(q.k.L.tochki, R(q.d), w, fq(P, w), Vk)), vyshlo = mx(K.us[2 * i] || []);
        r.usN++; if (q.rs) r.usRs++; if (Math.abs(zhdu - vyshlo) < 1e-9) r.us++; });
      r.chisloN++; if (est ? K.zahv === c0 && K.svDo[c0] === chislo : K.zahv === -1) r.chislo++; if (zn && zn.ved === a.id && K.ved && K.ved.length > 2 && K.us.length === 4) r.ved++; } }
  return r; }
const Kd = kadry();
ok(Kd.n >= 300 && Kd.cel === Kd.n, `кадр прицела: цель залпа (drag.zn.cel) — планета, куда придёт залп ведущей: ${Kd.cel} из ${Kd.n} жестов`);
ok(Kd.rskN >= 30 && Kd.rskVed >= 5 && Kd.rsk === Kd.n, `кадр прицела: знак раскола (drag.zn.rsk) как по прямому счёту лучей: ${Kd.rsk} из ${Kd.n} жестов (жестов с расколом ${Kd.rskN}, из них у ведущей при доле веера от raskol_dolya до raskol_dolya_ved — ${Kd.rskVed})`);
ok(Kd.usRs >= 30 && Kd.us === Kd.usN, `кадр прицела: яркость уса по собственному пути планеты, со знаком раскола — тусклый: ${Kd.us} из ${Kd.usN} усов (со знаком ${Kd.usRs})`);
ok(Kd.chislo === Kd.chisloN, `кадр прицела: число над целью залпа — сумма искр × доля веера, первая мимо — числа нет: ${Kd.chislo} из ${Kd.chisloN}`);
ok(Kd.ved === Kd.n, `кадр прицела: ведущая отмечена дугой, у каждой планеты жеста свой ус: ${Kd.ved} из ${Kd.n}`);
ok(Kd.zvuk === Kd.zvukN, `раскол звучит низким тоном (otkaz) до отрыва: ${Kd.zvuk} из ${Kd.zvukN}`);
{ const KdV = kadry(['ZL.porogRaskola(Vu, id === id0 && !drag.tk.dom && drag.ist.size > 1)', 'Vu.raskol_dolya']), KdU = kadry(['const Vk = rs ? {', 'const Vk = !popal && drag.pop > 0 ? {']);
  ok(KdV.rsk < KdV.n, `самопроверка: с одним порогом raskol_dolya для ведущей проверка знака не краснеет (${KdV.rsk} из ${KdV.n})`); ok(KdU.us < KdU.usN, `самопроверка: ус без гашения по расколу — проверка яркости не краснеет (${KdU.us} из ${KdU.usN})`); }
// Доля веера в кадре пересчитывается не чаще svob.vid.dolya_v_s раз в секунду на планету (число из neon.json): второй кадр того же мига её не считает, кадр через 1 / dolya_v_s секунды — считает.
{ const F = POLYA[1], P = cfg(true), S = pole(F, P), moi = S.doma.filter(d => d.vlad === 1), c = S.doma.find(d => d.vlad !== 1), T = stend(S, P), a = moi[0]; T.down(a.x, a.y); T.zhdat(0.016); T.vedi(a.x, a.y, c.x, c.y); T.zhdat(0.15);
  T.api.kadrZn(); const k1 = T.zap.dol; T.api.kadrZn(); const k2 = T.zap.dol; T.api.chas = 1 / RAW.svob.vid.dolya_v_s + 0.001; T.api.kadrZn(); const k3 = T.zap.dol;
  ok(RAW.svob.vid.dolya_v_s > 0 && k1 >= 1 && k2 === k1 && k3 > k2, `доля веера в кадре: счётов ${k1}, во втором кадре того же мига ${k2 - k1} (надо 0), через 1 / dolya_v_s секунды ${k3 - k2} (надо больше 0)`); }
// 5п (критик круга 2, НК1): цель ведущей — планета, куда придёт наибольшая доля лучей её веера (не меньше svob.zalp_veer_dolya), иначе — куда придёт средняя линия.
const Cv = { n: 0, ok: 0, inaya: 0, nol: 0, bezW: 0 };
for (const F of POLYA) for (const napr of [1, -1]) { const P = cfg(true), S = pole(F, P, napr), Pn = { ...P, svob: { ...P.svob, zalp_veer_dolya: 0 } }, por = RAW.svob.zalp_veer_dolya, N = RAW.svob.vid.veer_luchej;
  for (const a of S.doma) if (a.vlad === 1) for (const c of S.doma) if (c.vlad !== 1) for (const sd of [-0.3, 0, 0.3]) for (const w of [0.14, 0.08]) { const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, tk = { x: c.x + sd * -(c.y - a.y) / L, y: c.y + sd * (c.x - a.x) / L, cel: -1, dom: null }, os = ZL.kuda(S, P, a, tk); if (os.q.cel != null && os.q.cel >= 0) continue;
    const sch = {}; for (const l of SIM.veer(S, P, a, tk.x, tk.y, -1, w, N).luchi) if (l.konec === 'dom') sch[l.dom] = (sch[l.dom] || 0) + 1; let b = os.dom, bk = sch[os.dom] || 0; for (const id in sch) if (sch[id] > bk) { bk = sch[id]; b = +id; }
    const zhdu = bk / N >= por ? b : os.dom; Cv.n++; if (ZL.celVed(S, P, a, tk, w) === zhdu) Cv.ok++; if (zhdu !== os.dom) Cv.inaya++; if (ZL.celVed(S, Pn, a, tk, w) === os.dom) Cv.nol++; if (ZL.celVed(S, P, a, tk) === os.dom) Cv.bezW++; } }
ok(RAW.svob.zalp_veer_dolya > 0 && RAW.svob.zalp_veer_dolya <= 1 && Cv.n >= 300 && Cv.ok === Cv.n, `цель ведущей (celVed) — не планета с наибольшей долей веера: ${Cv.ok} из ${Cv.n}`);
ok(Cv.nol === Cv.n && Cv.bezW === Cv.n, `celVed: при zalp_veer_dolya 0 или без ширины веера цель — куда придёт средняя линия: ${Cv.nol} и ${Cv.bezW} из ${Cv.n}`);
// Искусственное поле: малый камень стоит на средней линии ведущей перед большой чужой планетой X. Средний луч веера гаснет в камне, остальные приходят в X.
// Цель ведущей — X, ведомая целит в X; при zalp_veer_dolya 0 (прежнее правило: первая «в камень» — цели нет) ведомая шла в прежнюю точку встречи у камня.
{ const P = cfg(false), w = 0.08; let nash = null;
  for (let y = 0; y <= 3 && !nash; y += 0.25) { const S = pole({ doma: [[0, 0, -5.6, 'hq', 1, 15], [1, 0, 5.6, 'hq', 2, 15], [2, -2.5, -4.5, 'korzina', 1, 10]], sv: null }, P), tk = { x: 0, y: 5.6, cel: -1, dom: null }; S.kamni = [{ cx: 0, cy: y, r: 0.12 }];
    const V = SIM.veer(S, P, S.doma[0], 0, 5.6, -1, w, 7).luchi; if (ZL.kuda(S, P, S.doma[0], tk).konec === 'kamen' && V.filter(l => l.dom === 1).length >= 4 && SIM.pricel(S, P, S.doma[2], S.doma[1])) nash = { S, tk, vX: V.filter(l => l.dom === 1).length }; }
  ok(!!nash, 'проба 5п негодна: нет места камня, где в нём гаснет один средний луч веера, а большая часть веера приходит в планету за ним');
  if (nash) { const { S, tk } = nash, Pn = { ...P, svob: { ...P.svob, zalp_veer_dolya: 0 } }, tb = avto(S, P, [0, 2], 2, tk, w), tn = avto(S, Pn, [0, 2], 2, tk, w), tp = ZL.tochka(S, P, [0, 2], 2, tk, w); ok(tp === tk, 'все в палец: планета жеста у камня целит не в точку пальца');
    ok(ZL.celVed(S, P, S.doma[0], tk, w) === 1 && ZL.celVed(S, P, S.doma[0], tk, 0.012) === -1, `цель ведущей при веере ${nash.vX} лучей из 7 в планете — не она, или при игле в камень — не «мимо»`);
    ok(tb && kuda(S, P, S.doma[2], tb) === 1, 'автонаводка (zalp_palec false): ведомая не пришла в планету, куда придёт большая часть веера ведущей'); ok(tn && kuda(S, Pn, S.doma[2], tn) !== 1, 'самопроверка: с прежним правилом (средняя линия) проверка 5п не краснеет'); } }
// 6. Самопроверка стенда: прежняя зона касания (только круг своей планеты) обязана провалить проверку 5.
{ const St = palec(['ZL.svoyaPod(S.doma, x, y, radius, P.svob.palec_kas || 0.5)', '(d && d.vlad === 1 && Math.hypot(d.x - x, d.y - y) < radius(d) ? d : null)']); ok(St.krajOk < St.kraj, `самопроверка: с прежней зоной касания проверка 5 не краснеет (${St.krajOk} из ${St.kraj})`);
  const Zm = palec(['if (P.svob && g.tk) { const Z = P.svob.zamok', 'if (P.svob && g.tk && g.tk.dom && g.tk.dom.vlad === 1) g.ist.delete(g.tk.dom.id); if (P.svob && g.tk) { const Z = P.svob.zamok']); ok(Zm.zamokOk < Zm.zamok, `самопроверка: с прежним порядком «своя цель раньше замка» проверка 5ж не краснеет (${Zm.zamokOk} из ${Zm.zamok})`); }

console.log(`ПАСПОРТ: заказано — 5 полей с ветром из писем Романа (${POLYA.map(F => F.boj).join(', ')}), пары первая/другая/цель, жесты на настоящих строках main.js. Вышло — все в палец (zalp_palec): точка планеты = точка пальца ${Pv.ok} из ${Pv.n} (по полям ${Pv.polya.join('/')}), у своей C на пути первой ${Pv.cOk} из ${Pv.c}, пополнение своей со своей поправкой ${Pv.popOk} из ${Pv.pop} (пути нет: ${Pv.popSlep}); расходятся без ветра, палец в центре ${GB.razosh} из ${GB.par}, с ветром без поправки руки ${G0.razosh} из ${G0.par} = ${pc(G0.razosh, G0.par)} (промах руки, порога нет); «N✦» ${G0.chisloOk} из ${G0.chislo}; самопроверка: с автонаводкой точка = палец ${PvA.ok} из ${PvA.n} — красное. Прежняя автонаводка за ключом zalp_palec false: пар ${N0.par} (по полям в центр ${N0.polya.join('/')}, вместе с пальцем мимо ${PAR.join('/')}); расходятся: ветер, центр ${N0.razosh} из ${N0.par} = ${pc(N0.razosh, N0.par)} (было ${BYLO.razosh} из ${BYLO.par} = ${pc(BYLO.razosh, BYLO.par)}); ветер, мимо на 0,3 — ${N3.razosh} из ${N3.par} = ${pc(N3.razosh, N3.par)}; без ветра ${NB.razosh} из ${NB.par}; доля веера другой планеты ${pc(N0.dol, N0.dolN)}; pricel null при видимой цели ${N0.nul}; первая планета как прежде ${N0.pervayaTa + N3.pervayaTa} из ${N0.pervaya + N3.pervaya}; «N✦» ${N0.chisloOk} из ${N0.chislo}; К1: C молчит ${K1.samaNull} из ${K1.sama}, другие в C ${K1.vC} из ${K1.n} (не видят C: ${K1.slep}); жесты: край при выборе ${Pl.krajOk} из ${Pl.kraj}, тычок-выбор ${Pl.tykOk} из ${Pl.tyk}, тычок снимает выбор ${Pl.snyatOk} из ${Pl.snyat}, жест из выбранной ${Pl.izVOk} из ${Pl.izV}, два касания ${Pl.dvaOk} из ${Pl.dva}, замок ${Pl.zamokOk} из ${Pl.zamok}, край у чужого края ${Pl.sosedOk} из ${Pl.sosed}; самопроверка: прежняя точка встречи ${ST.razosh} из ${ST.par} = ${pc(ST.razosh, ST.par)} — красное, прежняя зона касания — красное, прежний порядок замка — красное; изогнутый жест: лишних планет ${Iz.lish} в ${Iz.zh} жестах (прежняя сборка пути — в ${IzSt.zhLish} жестах, красное), потеряно ${Iz.poter} из ${Iz.pravda}; раскол по вееру со знаком ${Rv.znak} из ${Rv.raskol}; кадр прицела на строках main.js: жестов ${Kd.n}, цель залпа ${Kd.cel}, знак раскола ${Kd.rsk} (с расколом ${Kd.rskN}, у ведущей по порогу raskol_dolya_ved ${Kd.rskVed}), яркость уса ${Kd.us} из ${Kd.usN}, число над целью ${Kd.chislo} из ${Kd.chisloN}, тон раскола ${Kd.zvuk} из ${Kd.zvukN}; цель ведущей по вееру ${Cv.ok} из ${Cv.n} (не средняя линия — ${Cv.inaya}).`);
console.log(oshibok ? `svob_zalp: ПРОВАЛ, ошибок ${oshibok} из ${shagov}` : `svob_zalp: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
