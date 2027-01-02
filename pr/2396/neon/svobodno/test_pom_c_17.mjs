// Помощник тестов svob_chasy, svob_strazhi, svob_sila_pere: правила 17 декабря (галочка sv_pravila17) против самой копии 17 декабря, папка svobodno_1712 («Да это она ага»).
// Сам ничего не проверяет. Копия собирает партию модулями из своей папки (robot_igrok_2312/igra.mjs), сборка — как main.js (zamer_zhivoj/zhivoj.mjs); кадр у обеих один: sim → почерк → «Дирижёр».
import { readFileSync } from 'node:fs';
import { igra } from '../../../design/neon_svobodno/robot_igrok_2312/igra.mjs';
import * as ZH from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
import * as SIM from './sim.js'; import * as DZ from './dirizher.js'; import * as PC from './pocherk.js'; import * as RZ from './rezhisser.js'; import * as UR from './urovni.js';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url)));
export const vkl17 = (D = J('neon.json')) => { const o = D.opyty.find(o => o.k === 'sv_pravila17'); return !!o && !o.vykl; }; // галочка стоит в этой сборке
export const F17 = J('urovni_17.json'), KOPIYA = await igra(new URL('../svobodno_1712/', import.meta.url).href);
// main.js при загрузке: urovni_17.json ложится поверх полей и уроков, трудности и чисел «Дирижёра». Чего не дали, то не трогает.
export function polozhit17({ UJ = null, D = null, MJ = null, DJ = null }) { if (UJ && D) UR.nalozhit17(UJ, D, F17); if (MJ) Object.assign(MJ.trudnost_ur, F17.trudnost_ur); if (DJ) Object.assign(DJ, F17.dirizher); }
export const sborka17 = () => { ZH.NASTR.galki.sv_pravila17 = 'vkl'; ZH.NASTR.galki.sv_polet_bystryj = 'vkl'; /* полёт снарядов 01.01 сменил Роман («Номер 3 как будто комфортнее»): с копией сверяем прежний, быстрый */ ZH.NASTR.galki.sv_vertushka = 'vykl'; /* порталы Роман попросил изменить 24.12: сверяем без них, а что с ними другими стали только поля с порталами, держит test_svob_pravila17 */ polozhit17({ UJ: ZH.UJ, D: ZH.D0, MJ: ZH.MJ, DJ: ZH.DIRIZHER }); UR.nalozhit17(ZH.UJ, ZH.D0, staroe14(F17)); }; // то же для замера zhivoj.mjs, на котором стоит сверка
export const mesto = (blok, uroven, q = {}) => ({ blok, uroven, proigr: 0, vBloke: 0, boss: 0, faza: 0, ...q });
// Нарочно не те же, что 17 декабря: поля переделаны после снятия «Кипятка» (Роман 22.12) и починка 15.3 (PR 2195). Сам «Кипяток» снят у обеих сторон.
export const POLE_NOVOE = ['10.4', '12.4', '13.2', '13.5', '14.5', '15.2', '15.3', '15.5'];
// Нарочно новое и на время сверки снято (как в test_svob_pravila17): подмога не теряется, планета не рождается на камне. С 01.01 ещё три места по слову Романа («Поправить все три»; их держит test_svob_tri_mesta):
// планета не рождается на портале, соперник добивает молчащего с одним Ядром, планеты боя 1.4 раздвинуты (для сверки поле кладём прежним — staroe14).
const bezNovogo = P => { delete P.kipyatok; P.svob.svoya = undefined; if (P.svob.bot) P.svob.bot.dobit = null; if (P.rozhd) P.rozhd = { ...P.rozhd, ot_kamnya: -99, ot_portala: -99 }; };
export const staroe14 = F => { const G = structuredClone(F), d = G.bloki[1][4].doma; [[-3, -3.6], [3, 3.6], [-2.6, -2.2]].forEach(([x, y], i) => { d[i][0] = x; d[i][1] = y; }); return G; };
const sluch = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, NJm = { ...ZH.NJ, v_partii: { ...ZH.NJ.v_partii, sobran_k: 1 } };
// Один бой: рука игрока одна и та же (случайная, с семенем), соперник — «Дирижёр» своей версии. Запись — хозяева и числа планет дважды в секунду, итог, секунда и мера игрока после боя.
function boj(novaya, poslat, kadr, posle, b, tel, sek) { const q = novaya(b, tel), { S, P } = q, r = sluch(1000 * b.blok + b.uroven + 1), z = [];
  for (let i = 0; i < sek * 30 && !S.itog; i++) { if (i % 45 === 20) { const m = S.doma.filter(d => d.vlad === 1), x = r(), w = r(), a = r(), d = m[Math.floor(x * m.length)], c = S.doma[Math.floor(w * S.doma.length)]; if (d && c !== d) poslat(S, P, d.id, -1, false, { x: c.x + (a - 0.5) * 0.3, y: c.y, cel: c.vlad === 1 ? c.id : -1, rb: 0.05 }); }
    kadr(q); S.sob.length = 0; if (!S.itog && i % 15 === 0) z.push(`${S.t.toFixed(1)} с ` + S.doma.map(d => d.vlad + ':' + d.n.toFixed(3)).join()); }
  return z.concat(`итог ${S.itog} на ${S.t.toFixed(2)} с, мера ${posle(q, tel).th.toFixed(4)}`); }
const kopiya = (b, tel, sek) => boj((b, t) => { const q = KOPIYA.sobrat(b, t); bezNovogo(q.P); return q; }, KOPIYA.SIM.poslat, q => KOPIYA.shag(q, 1 / 30), (q, t) => KOPIYA.posle(t, q).merka, b, tel, sek);
const sborka = (b, tel, sek) => boj((b, t) => { const q = ZH.sobrat(b, KOPIYA.BL.semya(b), t, ZH.NASTR); bezNovogo(q.P); q.pc = q.P.pocherk ? PC.novyj() : null; return q; }, SIM.poslat, q => { SIM.shag(q.S, q.P, 1 / 30); if (q.pc) PC.shag(q.pc, q.S, q.P); DZ.shag(ZH.DIRIZHER, ZH.MJ, NJm, q.nt, q.S, q.P, 1 / 30); },
  ({ S, P, nt, mk, rzV }, t) => { const bVar = RZ.bVar(P.rezhisser, rzV); return DZ.posle(ZH.DIRIZHER, ZH.MJ, t.merka, { pobeda: S.itog === 1, minDol: nt.minDol, maxDol: nt.maxDol, x: mk.x, b: mk.b + bVar, bVar }, S, nt); }, b, tel, sek);
// Новый телефон и телефон с походом: у второго соперник играет «Зеркалом» и помнит два поражения.
export const TELEFONY = { 'новый телефон': [{}, 0], 'телефон с походом': [{ merka: { th: 1.03, n: 86, temp: 1.55 }, zerkalo: { acc: 0.8 }, pocherk: { n: 30, temp: 1.5, ruki: 1.8, zashchita: 0.5, pereliv: 0.4, udar: 0.2, raschet: 0.7, zevki: 0.3 } }, 2] };
// Тот же бой без компьютера: обе стороны ходят рукой с семенем, видны одни правила поля. Вернёт [совпало, «где разошлось»].
function vdvoih(q, SIMq, sek) { const { S, P } = q, r = sluch(77), z = [JSON.stringify([S.doma.map(d => [d.x, d.y, d.tip, d.vlad]), S.kamni || []])]; S.botT = 1e9; bezNovogo(P);
  for (let i = 0; i < sek * 30 && !S.itog; i++) { if (i % 30 === 10) for (const v of [1, 2]) { const m = S.doma.filter(d => d.vlad === v), x = r(), w = r(), a = r(), d = m[Math.floor(x * m.length)], c = S.doma[Math.floor(w * S.doma.length)]; if (d && c !== d) SIMq.poslat(S, P, d.id, -1, false, { x: c.x + (a - 0.5) * 0.3, y: c.y, cel: c.vlad === v ? c.id : -1, rb: 0.05 }); }
    SIMq.shag(S, P, 1 / 30); S.sob.length = 0; if (!S.itog && i % 15 === 0) z.push(`${S.t.toFixed(1)} с ` + S.doma.map(d => d.vlad + ':' + d.n.toFixed(3)).join()); }
  return z.concat(`итог ${S.itog} на ${S.t.toFixed(2)} с`); }
export function sverkaPolya(b, sek = 60, slom = () => {}) { const q = ZH.sobrat(b, KOPIYA.BL.semya(b), KOPIYA.telefon(), ZH.NASTR); slom(q.P); const a = vdvoih(KOPIYA.sobrat(b, KOPIYA.telefon()), KOPIYA.SIM, sek), c = vdvoih(q, SIM, sek), i = a.findIndex((x, i) => x !== c[i]); return [i < 0, i < 0 ? a[a.length - 1] : `17 декабря ${a[i]}; сборка ${c[i]}`]; }
const bylo = new Map(); // бои копии не меняются: самопроверка берёт их готовыми
// Вернёт [сколько боёв, список разошедшихся: «4.2 на 37.5 с …»].
export function sverka(mesta, sek = 45, krome = () => false) { const raz = []; let n = 0; for (const [im, [t, proigr]] of Object.entries(TELEFONY)) for (const m of mesta.filter(m => !krome(im, m))) { const b = { ...m, proigr }, k = im + JSON.stringify(b) + sek, tel = { ...KOPIYA.telefon(), ...t }; if (!bylo.has(k)) bylo.set(k, kopiya(b, tel, sek)); const a = bylo.get(k), c = sborka(b, tel, sek), i = a.findIndex((x, i) => x !== c[i]); n++;
    if (i >= 0) raz.push(`${UR.klyuch(b)} (${im}): 17 декабря ${a[i]}; сборка ${c[i]}`); } return [n, raz]; }
