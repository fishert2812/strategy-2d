// Сторож глубины дуэли в пробе «Свободный выстрел» (числа — neon.json → svob.perezaryad_veer/igla, svob.koridor.v_strelka, svob.bot.igla_k, svob.kamni.ot_osi, um.dobivanie).
// 1. Точность стоит времени: после широкого залпа планета заряжается perezaryad_veer, после иглы — perezaryad_igla, между — по ширине; приказ до конца ждёт.
// 2. Компьютер платит за иглу удержанием, как человек: к дальней цели его залп уходит не сразу, а через столько, сколько палец сужал бы веер (fokus.s).
// 3. Коридор — решение: вес ves только у ответа, что ударил в саму стрелявшую планету.
// 4. Ум видит, что броня Ядра тает (svob.bronya_spad): прогноз на 100-й секунде слабее брони, чем на 10-й.
// 5. Случайное поле не ставит стоящий камень на прямую между Ядрами (одинокое Ядро не прячется вечно).
// 6. Ответ в тени (svob.koridor.otvet_bez_sleda): залп назад по чужому открытому коридору сам коридора не открывает; залп мимо следа — открывает.
// 7. Ядро догоняет (svob.dogon): у кого меньше планет, у того Ядро растёт быстрее; поровну — как обычно.
// 8. Осада (svob.osada): у кого искр меньше dolya искр соперника, у того за s секунд Ядро гаснет — броня до 1, рост почти стоп; в равной партии Ядро как было.
// node proby/neon/svobodno/test_svob_duel.mjs — без браузера, секунды. Самопроверка: на сломанных числах (игла = веер, igla_k 0, v_strelka false, ot_osi нет) проверки обязаны дать красное.
// Замер дуэлей (пары стратегий робот против робота): design/neon_svobodno/duel/zamer.sh.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, gotova, zaryad, vesVoina, dogon, bronya } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg = (f) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (f) f(P); return P; };
const POLE = { doma: [[0, 0, 'korzina', 10, 0, 0], [-2, -3, 'korzina', 20, 0, 1], [-2, 2, 'korzina', 5, 0, 0]] }; // 0 своё Ядро, 1 Ядро соперника, 3 своя (−2, −3), 4 — соперника (−2, 2)
const pole = P => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.kamni = []; S.portaly = []; S.zerkala = []; S.doma[4].vlad = 2; S.doma[4].n = 30; S.doma[3].n = 30; return S; };
const doGotova = (S, P, d) => { const t0 = S.t; for (let i = 0; i < 300 && !gotova(S, P, d); i++) shag(S, P, 1 / 30); return S.t - t0; };

function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, F = P.svob.fokus, r2 = x => Math.round(x * 100) / 100, pas = {};
  // 1. Перезарядка по ширине залпа
  const zar = rb => { const S = pole(P), S1 = S; S1.botT = 1e9; poslat(S, P, 3, -1, false, { x: -2, y: 2, cel: -1, rb }); return doGotova(S, P, S.doma[3]); };
  pas.veer = zar(F.veer); pas.igla = zar(F.igla); pas.sred = zar((F.veer + F.igla) / 2);
  nado(pas.igla > pas.veer * 1.5, `игла заряжается не дольше широкого: ${r2(pas.igla)} с против ${r2(pas.veer)} с`);
  nado(pas.sred > pas.veer && pas.sred < pas.igla, `средний залп не между: ${r2(pas.sred)} с`);
  nado(zaryad(P, undefined, true) <= zaryad(P, F.veer), 'посыл в свою планету заряжается дольше широкого залпа');
  { const S = pole(P); S.botT = 1e9; poslat(S, P, 3, -1, false, { x: -2, y: 2, cel: -1, rb: F.igla }); for (let i = 0; i < Math.ceil(pas.veer * 30) + 3; i++) shag(S, P, 1 / 30);
    const d3 = S.doma[3], polnyj = Math.ceil((Math.floor(d3.n) - d3.ochered.reduce((s, o) => s + o.ost, 0)) * P.posyl.dolya), n = poslat(S, P, 3, -1, false, { x: -2, y: 2, cel: -1, rb: F.veer }); /* «Приказ не ждёт» (svob.tetiva): в перезарядке иглы залп уходит сразу, но неполный — точность по-прежнему стоит силы; без правила приказ ждёт */ nado(P.svob.tetiva && P.svob.tetiva.vkl ? n > 0 && n < polnyj * 0.8 && !d3.plan : n === 0 && !!d3.plan, `после иглы приказ в её перезарядке ушёл полным залпом или не так: ${n} из ${polnyj}`); }
  // 2. Компьютер держит палец: залп к дальней цели уходит не сразу
  { const S = pole(P); S.botT = 50; S.doma[4].n = 30; /* бот игры (botT < 1e9), сам за 3 с не ходит */ const n0 = poslat(S, P, 4, 0); const pl = S.doma[4].plan; let t = 0; while (!S.doma[4].ochered.length && t < 3) { shag(S, P, 1 / 30); t += 1 / 30; }
    const q = S.doma[4].ochered[0]; pas.botDerzhit = t; pas.botRb = q && q.rb;
    nado(n0 === 0 && pl && pl.pora > 0, 'компьютер стреляет сразу, без удержания'); nado(q && q.rb != null && q.rb < F.veer && q.rb >= F.igla, `ширина залпа компьютера не от удержания: ${q && q.rb}`); nado(t > 0.2 && t <= F.s + 0.1, `удержание компьютера ${r2(t)} с (fokus.s ${F.s})`); }
  // 3. Вес коридора — только в стрелка
  { const w = { kor: 4, usil: 1, vlad: 1 }, S = pole(P); pas.vesV = vesVoina(P, w, S.doma[4]); pas.vesDrug = vesVoina(P, w, S.doma[2]);
    nado(pas.vesV > 1 && pas.vesDrug === 1, `вес коридора: в стрелка ${pas.vesV}, в другую планету ${pas.vesDrug}`); }
  // 4. Прогноз видит тающую броню Ядра
  { const S = pole(P), c = S.doma[1]; c.n = 20; const sob = Array.from({ length: 10 }, (_, i) => ({ t: 0.1 * i, vlad: 1, k: 1 }));
    S.t = 10; const a = UM.prognoz(P, c, sob, 2, 0, S); S.t = (P.svob.bronya_spad || [0, 0])[1]; const b = UM.prognoz(P, c, sob, 2, 0, S); pas.prRan = r2(a.n); pas.prPozd = r2(b.n);
    nado(b.n < a.n - 1, `прогноз не видит тающей брони: на 10-й с Ядро ${r2(a.n)}, к концу спада ${r2(b.n)}`); }
  // 5. Камень не на прямой между Ядрами
  { let blizko = 0, vsego = 0; const K = P.svob.kamni; for (let s = 1; s <= 150; s++) { const S = novayaPartiya(P, s), h = S.doma.filter(d => d.tip === 'hq'); if (h.length < 2) continue;
      for (const k of S.kamni || []) { if (k.R) continue; vsego++; const ax = h[1].x - h[0].x, ay = h[1].y - h[0].y, L2 = ax * ax + ay * ay, u = Math.max(0, Math.min(1, ((k.cx - h[0].x) * ax + (k.cy - h[0].y) * ay) / L2));
        if (Math.hypot(k.cx - h[0].x - ax * u, k.cy - h[0].y - ay * u) < k.r + (K.ot_osi ?? 0.6) - 1e-9) blizko++; } }
    pas.kamnej = vsego; pas.naOsi = blizko; nado(vsego > 20 && blizko === 0, `камни на прямой между Ядрами: ${blizko} из ${vsego}`); }
  // 6. Ответ в тени: 4 бьёт в 3 — коридор открыт; 3 отвечает по следу — свой коридор не открывает; 3 бьёт мимо следа — открывает
  { const S = pole(P); S.botT = 1e9; poslat(S, P, 4, -1, false, { x: -2, y: -3, cel: -1, rb: F.igla }); const k4 = !!S.doma[4].kor; poslat(S, P, 3, -1, false, { x: -2, y: 2, cel: -1, rb: F.veer }); pas.tenOtvet = !!S.doma[3].kor;
    const S2 = pole(P); S2.botT = 1e9; poslat(S2, P, 4, -1, false, { x: -2, y: -3, cel: -1, rb: F.igla }); poslat(S2, P, 3, -1, false, { x: 2, y: -3, cel: -1, rb: F.veer }); pas.tenMimo = !!S2.doma[3].kor;
    nado(k4 && !pas.tenOtvet, `ответ по чужому коридору открыл свой коридор (коридор стрелка ${k4})`); nado(pas.tenMimo, 'залп мимо чужого следа не открыл коридор'); }
  // 7. Ядро догоняет: у игрока на одну планету меньше — его Ядро растёт быстрее, у соперника — как обычно
  { const S = pole(P); S.botT = 1e9; S.doma[2].vlad = 2; S.doma[2].n = 5; const a0 = S.doma[0].n = 10, b0 = S.doma[1].n = 10; for (let i = 0; i < 30; i++) shag(S, P, 1 / 30);
    pas.dogonIgrok = Math.round((S.doma[0].n - a0) * 100) / 100; pas.dogonSop = Math.round((S.doma[1].n - b0) * 100) / 100;
    nado(dogon(S, P, 1) > 1 && dogon(S, P, 2) === 1 && pas.dogonIgrok > pas.dogonSop * 1.2, `Ядро отстающего не растёт быстрее: ${pas.dogonIgrok} против ${pas.dogonSop} за 1 с`); }
  // 8. Осада: у соперника 11 искр против 70 — его Ядро за s секунд теряет броню и почти не растёт; поровну — броня как была
  { const O = P.svob.osada || { s: 6 }, sila = (my, on) => { const S = pole(P); S.botT = 1e9; S.doma[0].n = my; S.doma[3].n = 30; S.doma[1].n = on; S.doma[4].n = 1; const b0 = bronya(S, P, S.doma[1]); for (let i = 0; i < Math.ceil((O.s + 0.2) * 30); i++) shag(S, P, 1 / 30); const n0 = S.doma[1].n; for (let i = 0; i < 30; i++) shag(S, P, 1 / 30); return { b0, b: bronya(S, P, S.doma[1]), rost: S.doma[1].n - n0 }; };
    const a = sila(40, 10), r = sila(25, 25); pas.osB = r2(a.b); pas.osRost = r2(a.rost); pas.ravB = r2(r.b); pas.ravRost = r2(r.rost);
    nado(a.b0 > 1.2 && a.b <= 1.001, `Ядро в осаде не теряет броню: ${r2(a.b0)} → ${r2(a.b)}`); nado(a.rost < r.rost * 0.5, `Ядро в осаде растёт как обычно: +${r2(a.rost)} против +${r2(r.rost)} за 1 с`); nado(r.b > 1.2, `в равной партии Ядро без брони: ${r2(r.b)}`); }
  // 9. Засада: 5 своих искр пришли за 0,5 с до 10 чужих — планета теряет меньше, чем когда подмога пришла за 3 с; ум видит это в прогнозе
  { const Z = P.svob.zasada || { ves: 1, okno_s: 0 }, iskry = (S, vlad, k) => { const c = S.doma[3]; for (let i = 0; i < k; i++) S.voiny.push({ id: S.sled++, vlad, x: c.x, y: c.y, v: 3, sk: 1 }); };
    const boj = gap => { const S = pole(P); S.botT = 1e9; S.doma[3].n = 12; iskry(S, 1, 5); for (let i = 0; i < Math.round(gap * 30); i++) shag(S, P, 1 / 30); const n0 = S.doma[3].n; iskry(S, 2, 10); S.sob.length = 0; shag(S, P, 1 / 30); boj.sob = S.sob.filter(e => e.tip === 'zasada'); boj.pog = S.sob.filter(e => e.tip === 'udar' && e.pog); boj.celyh = S.sob.filter(e => (e.tip === 'udar' || e.tip === 'zahvat') && !e.pog).length; boj.ogni = (S.doma[3].zas || []).reduce((a, e) => a + Math.max(0, e.k), 0); return n0 - S.doma[3].n; };
    pas.zasBlizko = r2(boj(0.5)); const zs = boj.sob, pg = boj.pog, cl = boj.celyh; pas.zasDaleko = r2(boj(3)); nado(pg.length > 0 && pg.every(e => Math.abs(e.ur) < 1e-6) && pg.length + cl === 10 && !boj.pog.length, `погашенный удар не помечен: pog ${pg.length}, прошло ${cl} из 10, при старой подмоге pog ${boj.pog.length}`); pas.zasVidno = r2(zs.reduce((a, e) => a + e.k, 0)); nado(zs.length > 0 && zs.every(e => e.dom === 3 && e.vlad === 1) && Math.abs(pas.zasVidno - (10 - pas.zasBlizko)) < 0.2 && !boj.sob.length, `засада не видна: событий zasada ${zs.length}, погашено ${pas.zasVidno} из ${r2(10 - pas.zasBlizko)}, при старой подмоге событий ${boj.sob.length}`); nado(pas.zasDaleko - pas.zasBlizko >= Math.max(2, 0.8 * 5 * (Z.ves - 1)) && pas.zasDaleko > 9, `засада не держит: потеря при подмоге за 0,5 с ${pas.zasBlizko}, за 3 с ${pas.zasDaleko}`);
    const S = pole(P), c = S.doma[3]; c.n = 12; const sob = [...Array.from({ length: 5 }, () => ({ t: 0.1, vlad: 1, k: 1 })), ...Array.from({ length: 10 }, () => ({ t: 0.6, vlad: 2, k: 1 }))];
    pas.zasPrognoz = r2(UM.prognoz(P, c, sob, 1, 0, S).n); nado(pas.zasPrognoz > 12 + 5 - 10 + Math.max(2, 0.8 * 5 * (Z.ves - 1)), `прогноз ума не видит засаду: ${pas.zasPrognoz}`); }
  // 10. Сжатие: после s секунд Ядро не растёт, броня за za_s тает ниже 1
  { const Z = P.svob.szhatie || { s: 1e9, za_s: 1 }, S = pole(P); S.botT = 1e9; S.doma[0].n = 20; S.t = Z.s + Z.za_s; const n0 = S.doma[0].n; for (let i = 0; i < 30; i++) shag(S, P, 1 / 30);
    pas.szRost = r2(S.doma[0].n - n0); pas.szBr = r2(bronya(S, P, S.doma[0])); nado(pas.szRost <= 0.001 && pas.szBr < 1, `сжатие: Ядро на ${Math.round(S.t)}-й с растёт +${pas.szRost}, броня ${pas.szBr}`); }
  // 11. Перекос сторон (svob.chered): обе стороны разом бьют одну ничью планету по 11 искр — ничья в такт достаётся то одной, то другой стороне
  { let w1 = 0; for (let k = 0; k < 10; k++) { const S = pole(P); S.botT = 1e9; const c = S.doma[2]; c.vlad = 0; c.n = 10; for (let i = 0; i < k; i++) shag(S, P, 1 / 30); for (const v of [1, 2]) for (let i = 0; i < 11; i++) S.voiny.push({ id: S.sled++, vlad: v, x: c.x, y: c.y, v: 2, sk: 1 }); shag(S, P, 1 / 30); if (c.vlad === 1) w1++; }
    pas.seat1 = w1; nado(w1 >= 3 && w1 <= 7, `ничья в такт всегда одной стороне: сторона 1 взяла ${w1} из 10`); }
  // 12. Финт: сильный ум держит прицел и отпускает без залпа — искр нет, прицел погас; слабый ум не финтит
  { const P2 = structuredClone(P); if (P2.um.fint) P2.um.fint.shans = 1; const fint = sila => { const S = pole(P2); S.botT = 50; S.doma[4].n = 30; const n = UM.sdelat(S, P2, { c: S.doma[0], ist: [S.doma[4]], vid: 'zahvat' }, sila); const f = !!(S.doma[4].plan && S.doma[4].plan.fint), tg = !!UM.botTeleg(S, P2, 2);
      for (let i = 0; i < 60; i++) shag(S, P2, 1 / 30); return { n, f, tg, posle: !!UM.botTeleg(S, P2, 2), iskr: S.voiny.length + S.doma[4].ochered.length, n4: S.doma[4].n }; };
    const a = fint(1), b = fint(0); pas.fint = a; pas.fintSlab = b.f;
    nado(a.f && a.tg && !a.posle && a.iskr === 0, `финт сильного ума: план ${a.f}, прицел виден ${a.tg}, после ${a.posle}, искр ${a.iskr}`); nado(!b.f && b.iskr > 0, `слабый ум финтит: план ${b.f}, искр ${b.iskr}`); }
  return { bed, pas }; }

let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
const R = pravilo(cfg()); for (const b of R.bed) ok(false, b); ok(R.bed.length === 0, 'правило дуэли');
// Самопроверка: каждая порча обязана дать красное
const porchi = { 'игла = веер': P => { P.svob.perezaryad_igla = P.svob.perezaryad_veer; }, 'igla_k 0': P => { P.svob.bot.igla_k = 0; }, 'v_strelka false': P => { P.svob.koridor.v_strelka = false; }, 'ot_osi нет': P => { delete P.svob.kamni.ot_osi; }, 'ответ в тени выключен': P => { P.svob.koridor.otvet_bez_sleda = false; }, 'догон выключен': P => { P.svob.dogon.vkl = false; }, 'осада выключена': P => { P.svob.osada.vkl = false; }, 'осада для всех': P => { P.svob.osada.dolya = 9; }, 'засада выключена': P => { P.svob.zasada.vkl = false; }, 'засада без веса': P => { P.svob.zasada.ves = 1; }, 'сжатие выключено': P => { P.svob.szhatie.vkl = false; }, 'очередь выключена': P => { P.svob.chered = false; }, 'финт выключен': P => { P.um.fint.vkl = false; } };
const sp = Object.entries(porchi).map(([im, f]) => [im, pravilo(cfg(f)).bed.length]); for (const [im, n] of sp) ok(n > 0, `самопроверка: порча «${im}» не дала красного`);
const p = R.pas;
console.log(`ПАСПОРТ++: засада — потеря при подмоге за 0,5 с ${p.zasBlizko}, за 3 с ${p.zasDaleko}, прогноз ${p.zasPrognoz}; сжатие — рост Ядра +${p.szRost}/с, броня ${p.szBr}; ничья в такт стороне 1 — ${p.seat1} из 10; финт — ${JSON.stringify(p.fint)}, слабый финтит ${p.fintSlab}`);
console.log(`ПАСПОРТ+: ответ в тени — коридор у отвечающего ${p.tenOtvet}, мимо следа ${p.tenMimo}; Ядро за 1 с: отстающее +${p.dogonIgrok}, ведущее +${p.dogonSop}; осада — броня Ядра ${p.osB}, рост +${p.osRost}/с (поровну: броня ${p.ravB}, рост +${p.ravRost}/с)`);
console.log(`ПАСПОРТ: заказано: перезарядка широкого / среднего / иглы, удержание компьютера, вес коридора в стрелка и мимо, прогноз брони Ядра на 10-й и в конце спада, камни 150 случайных полей; вышло: перезарядка ${p.veer.toFixed(2)} / ${p.sred.toFixed(2)} / ${p.igla.toFixed(2)} с, компьютер держит ${(p.botDerzhit || 0).toFixed(2)} с (ширина ${(p.botRb || 0).toFixed(3)}), вес коридора ${p.vesV} в стрелка и ${p.vesDrug} мимо, Ядро в прогнозе ${p.prRan} → ${p.prPozd}, камней ${p.kamnej}, на оси ${p.naOsi}; самопроверка ${sp.map(([im, n]) => im + ' ' + n).join(', ')}`);
console.log(oshibok ? `svob_duel: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_duel: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
