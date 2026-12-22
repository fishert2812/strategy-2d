// Сторож «Прошивки» в пробе «Свободный выстрел» (neon.json → svob.proshivka; замысел — design/neon_svobodno/roj_1612/idei_arkada.md, раздел 1):
// залп взял планету — garnizon искр остаются в ней, остальные летят дальше по той же прямой и входят в следующую планету на пути.
// Игла через два центра берёт ряд; при vkl: false — только первую. Правило одно для обеих сторон. Ядро — конец пути.
// node proby/neon/svobodno/test_svob_proshivka.mjs — без браузера, секунды. Самопроверка: на сломанных числах проверки обязаны покраснеть.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, luch, prodolzh, zalp } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg = (pr = {}) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; delete P.cep; delete P.kombo; P.svob.proshivka = { ...P.svob.proshivka, ...pr }; return P; };
// id: 0 своё Ядро (0, −5.6), 1 Ядро соперника (0, 5.6), 2 ничья (0, −3.4), 3 ничья (0, 2.4), 4 и 5 — их зеркало по x (в стороне)
const POLE = { doma: [[0, -3.4, 'korzina', 3, 0, 0], [0, 2.4, 'korzina', 14, 0, 0]] };
const pole = (P, kto = 1) => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; S.doma[3].x = 0.01; S.doma[2].x = 0; if (kto === 2) { for (const d of S.doma) { d.x = -d.x; d.y = -d.y; } [S.doma[0].vlad, S.doma[1].vlad] = [2, 1]; } S.doma[0].n = 60; return S; };
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
// Залп с Ядра 0 в точку за второй планетой; rb — ширина веера. Вернёт, кто чей стал и сколько раз сработала прошивка.
const vystrel = (P, rb, kto = 1) => { const S = pole(P, kto), m = kto === 1 ? 1 : -1, n = poslat(S, P, 0, -1, false, { x: 0.01 * m, y: 3 * m, cel: -1, rb }); let pod = 0, prosh = 0, vb = 0;
  for (let i = 0; i < 240; i++) { shag(S, P, 1 / 30); for (const e of S.sob) { if (e.tip === 'podmoga' && e.dom === 2) pod++; if (e.tip === 'proshil') prosh++; if (e.dom === 3 && ['udar', 'zahvat', 'podmoga'].includes(e.tip)) vb++; } S.sob.length = 0; }
  return { n, pod, prosh, a: S.doma[2].vlad, b: S.doma[3].vlad, vb }; };
// Прогноз прицела (sim.js → prodolzh): тот же залп до выстрела — продолжится ли луч за первую планету и куда. Должен совпасть с тем, что сделает правило.
const prognoz = (P, rb, kto = 1) => { const S = pole(P, kto), m = kto === 1 ? 1 : -1, d = S.doma[0], L = luch(S, P, d, 0.01 * m, 3 * m, -1), q = prodolzh(S, P, d, L, zalp(P, d)); return { pervaya: L.dom, dalshe: q ? q.dom : null }; };
function pravilo(P, Pv) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, F = P.svob.fokus, igla = F ? F.igla : 0, shir = F ? F.veer * 2 : 0.3 /* ширина веера с запасом: при garnizon 2 полный веер veer ещё почти весь входит во вторую планету в 2,4 клетки за первой, разница с иглой — одна искра */;
  const r = vystrel(P, igla); nado(r.n > 0 && r.a === 1 && r.b === 1 && r.prosh >= 1, `игла через два центра не взяла ряд: первая ${r.a}, вторая ${r.b}, прошивок ${r.prosh}`);
  nado(r.a !== 1 || r.pod === P.svob.proshivka.garnizon, `в первую планету после захвата вошло ${r.pod} искр, а не garnizon`);
  const r2 = vystrel(P, igla, 2); nado(r2.a === 2 && r2.b === 2, `соперник иглой не прошил ряд: ${r2.a}, ${r2.b} — правило не одно для обеих сторон`);
  const v = vystrel(Pv, igla); nado(v.a === 1 && v.b === 0 && v.prosh === 0, `при vkl: false залп взял не одну планету: ${v.a}, ${v.b}, прошивок ${v.prosh}`);
  const w = vystrel(P, shir); nado(w.a === 1 && w.vb < r.vb, `широкий залп за первой целью не разлетелся: во вторую вошло ${w.vb} искр, иглой ${r.vb}`);
  for (const [Px, rx, kto, imya] of [[P, r, 1, 'игла'], [P, r2, 2, 'игла соперника'], [Pv, v, 1, 'vkl:false']]) { const g = prognoz(Px, igla, kto), proshla = rx.prosh > 0 && rx.vb > 0;
    nado(g.pervaya === 2 && (g.dalshe === 3) === proshla && (g.dalshe === null) === !proshla, `${imya}: прицел обещал ${g.dalshe === null ? 'конец луча на первой планете' : 'продолжение в планету ' + g.dalshe}, а правило ${proshla ? 'прошило в планету 3' : 'не прошило'}`); }
  return { bed, r, v, w }; }
const P = cfg(), Pv = cfg({ vkl: false }); ok(P.svob.proshivka && P.svob.proshivka.vkl === true && P.svob.proshivka.garnizon >= 1, 'в neon.json нет svob.proshivka { vkl: true, garnizon }');
const { bed, r, v, w } = pravilo(P, Pv); for (const b of bed) ok(false, b);
// Хвост в пустоту не летит (svob.proshivka.v_pustotu: false; Роман 16.12: «пополнение промахивается»): за взятой планетой на прямой никого — весь залп остаётся в ней.
const pusto = Px => { const S = pole(Px); S.doma[2].x = -2.5; S.doma[2].y = -3.4; const n = poslat(S, Px, 0, -1, false, { x: -2.5, y: -3.4, cel: -1, rb: Px.svob.fokus.igla }); let mimo = 0, prosh = 0;
  for (let i = 0; i < 300; i++) { shag(S, Px, 1 / 30); for (const e of S.sob) { if (e.tip === 'mimo' && e.vlad === 1) mimo++; if (e.tip === 'proshil') prosh++; } S.sob.length = 0; }
  return { n, mimo, prosh, vlad: S.doma[2].vlad, ost: Math.floor(S.doma[2].n) }; };
const pu = pusto(P); ok(pu.n > 8 && pu.vlad === 1 && pu.mimo === 0 && pu.prosh === 0 && pu.ost >= pu.n - 3 - 2, `за взятой планетой пусто, а хвост улетел: залп ${pu.n}, мимо ${pu.mimo}, прошивок ${pu.prosh}, в планете ${pu.ost}`);
const puS = pusto(cfg({ v_pustotu: true })); ok(puS.mimo > 0, `самопроверка: при v_pustotu: true хвост обязан улететь (мимо ${puS.mimo})`);
// самопроверка: гарнизон 99 — прошивки нет, ряд не берётся; vkl:false «под видом» включённой — тоже красное
const Slom = cfg({ garnizon: 99 }); ok(pravilo(Slom, Pv).bed.length >= 1, 'самопроверка: при garnizon 99 проверки зелёные');
const Slom2 = cfg({ vkl: false }); ok(pravilo(Slom2, Pv).bed.length >= 1, 'самопроверка: при vkl:false проверки зелёные');
console.log(`ПАСПОРТ: заказано: игла через 2 планеты в ряд берёт обе, при vkl:false — одну, за взятой планетой пусто — хвост остаётся; вышло: пусто за целью — залп ${pu.n}, мимо ${pu.mimo}, в планете ${pu.ost} (прежнее правило: мимо ${puS.mimo}), игла ${(r.a === 1) + (r.b === 1)} из 2 (прошивок ${r.prosh}), vkl:false ${(v.a === 1) + (v.b === 1)} из 2, веер ${(w.a === 1) + (w.b === 1)} из 2 (во вторую вошло ${w.vb} искр, иглой ${r.vb})`);
console.log(oshibok ? `svob_proshivka: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_proshivka: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
