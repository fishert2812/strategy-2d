// test_svob_zhivoj: «Живой соперник» (zhivoj.js) ходит рукой человека из журнала, а не метрономом.
// Без браузера: 40 партий на полях для двоих, сторона 1 — рука Романа, сторона 2 — рука Давида (zhivye.json). По жестам роботов считаем
// пять чисел почерка и сверяем с почерком из журнала: медиана паузы, доля серий (пауза < 0,7 с), повтор цели, ответ в отнятую планету, жестов в минуту.
// Ещё: галочки sv_zhiv_david и sv_zhiv_roman есть и выключены; без галочек соперник прежний (kto → null); обе галочки — почерки по очереди.
// Самопроверка: метроном (все паузы 5 с, без упрямства и мести) обязан дать красное по тем же правилам.
// Запуск: node proby/neon/svobodno/test_svob_zhivoj.mjs
import fs from 'node:fs';
import { novayaPartiya, shag } from './sim.js';
import { primenit, galki } from './opyty.js';
import * as ZH from './zhivoj.js';
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')), D = J('neon.json'), Zh = J('zhivye.json'), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
function chisla(Zhv, partij = 40) { const P = primenit(D, { ...Object.fromEntries(D.onlajn.vkl.map(k => [k, true])), svob: true, sv_tetiva: true, um: true }), Z = P.svob.zhivoj;
  const st = { 1: { pauzy: [], povt: 0, celej: 0, poter: 0, otv: 0, zh: 0 }, 2: { pauzy: [], povt: 0, celej: 0, poter: 0, otv: 0, zh: 0 } }; let T = 0, ruk = 0;
  for (let n = 0; n < partij; n++) { const S = novayaPartiya(P, 1000 + n * 7919, 0); S.botT = 1e12; const ruka = { 1: ZH.nachalo(Z, Zhv.roman, S, 1), 2: ZH.nachalo(Z, Zhv.david, S, 2) }, videl = new WeakSet(), posl = { 1: null, 2: null }, zhdet = { 1: [], 2: [] };
    for (let i = 0; !S.itog && S.t < 240; i++) { shag(S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'zahvat' && e.byl) zhdet[e.byl].push({ t: S.t, dom: e.dom }); S.sob.length = 0; ruk += ZH.shag(ruka[1], S, P, 1 / 30) + ZH.shag(ruka[2], S, P, 1 / 30); S.sob.length = 0;
      const nov = { 1: null, 2: null }; for (const d of S.doma) for (const o of d.ochered) if (!videl.has(o) && o.tx != null) { videl.add(o); nov[d.vlad] = o.cel >= 0 ? o.cel : o.v; }
      for (const k of [1, 2]) { if (nov[k] == null) continue; const q = st[k], p = posl[k]; if (p && S.t - p.t < 0.05) continue; q.zh++; if (p) { q.pauzy.push(S.t - p.t); if (nov[k] >= 0) { q.celej++; if (nov[k] === p.cel) q.povt++; } }
        for (const z of zhdet[k]) { q.poter++; if (S.t - z.t <= 4 && z.dom === nov[k]) q.otv++; } zhdet[k] = []; posl[k] = { t: S.t, cel: nov[k] }; } }
    T += S.t; }
  const itog = q => { const a = q.pauzy.sort((x, y) => x - y); return { v_min: q.zh / (T / 60), med: a[a.length >> 1], serii: a.filter(x => x < 0.7).length / a.length, povtor: q.povt / q.celej, otvet: q.otv / q.poter, n: q.zh }; };
  return { roman: itog(st[1]), david: itog(st[2]), ruk }; }
// Правила сверки: одни для почерка и для самопроверки.
function sverit(r, p, im) { const med = p.kvantili[10], serii = p.kvantili.filter(x => x < 0.7).length / p.kvantili.length, out = [];
  const pr = (ok, t) => { out.push(ok); return [ok, `${im}: ${t}`]; }, f = x => (+x).toFixed(2);
  const stroki = [pr(Math.abs(r.med - med) <= 0.25 * med, `медиана паузы ${f(r.med)} с, в журнале ${f(med)} (±25 %)`), pr(Math.abs(r.serii - serii) <= 0.08, `серии (пауза < 0,7 с) ${f(r.serii)}, в журнале около ${f(serii)} (±0,08)`),
    pr(Math.abs(r.povtor - p.povtor) <= 0.12, `снова в ту же цель ${f(r.povtor)}, в журнале ${f(p.povtor)} (±0,12)`), pr(Math.abs(r.otvet - p.otvet) <= 0.2, `ответ в отнятую планету ${f(r.otvet)}, в журнале ${f(p.otvet)} (±0,2)`), pr(r.n >= 200, `жестов в замере ${r.n} (не меньше 200)`)];
  return { ok: out.every(Boolean), stroki }; }
const g = galki(D.opyty, {}), Z0 = D.svob.zhivoj;
nado(D.opyty.some(o => o.k === 'sv_zhiv_david' && o.vykl) && D.opyty.some(o => o.k === 'sv_zhiv_roman' && o.vykl) && !g.sv_zhiv_david && !g.sv_zhiv_roman && !Z0.david.vkl && !Z0.roman.vkl, 'галочки «Живой соперник: Давид / Роман» есть и выключены');
nado(ZH.kto(primenit(D, { ...g, svob: true }).svob.zhivoj, Zh, 3) === null, 'без галочек соперник прежний');
{ const Z = primenit(D, { ...g, svob: true, sv_zhiv_david: true }).svob.zhivoj, Z2 = primenit(D, { ...g, svob: true, sv_zhiv_david: true, sv_zhiv_roman: true }).svob.zhivoj;
  nado(ZH.kto(Z, Zh, 0) === 'david' && ZH.kto(Z, Zh, 1) === 'david', 'галочка Давида — рука Давида в каждой партии'); nado(ZH.kto(Z2, Zh, 0) !== ZH.kto(Z2, Zh, 1), 'обе галочки — почерки по очереди'); }
{ const Z = D.svob.zhivoj, sh = ZH.pocherk(Z, Zh, 'david'), rm = ZH.pocherk(Z, Zh, 'roman'); // шарж: Давид ещё больше Давид, Роман ещё больше Роман
  nado(Z.sharzh > 1 && sh.kvantili[2] < Zh.david.kvantili[2] && sh.kvantili[18] > Zh.david.kvantili[18] && sh.iz_yadra > Zh.david.iz_yadra && rm.iz_yadra < Zh.roman.iz_yadra && sh.kvantili.every((x, i) => !i || x >= sh.kvantili[i - 1]), `шарж ×${Z.sharzh}: короткие паузы Давида короче (${sh.kvantili[2].toFixed(2)} с против ${Zh.david.kvantili[2]}), долгие дольше, из Ядра чаще; Роман из Ядра реже`);
  const P = primenit(D, { ...Object.fromEntries(D.onlajn.vkl.map(k => [k, true])), svob: true }), S = novayaPartiya(P, 77, 0), T = ZH.nachalo(P.svob.zhivoj, sh, S, 2), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), n0 = hq.n; T.hodT = 99; ZH.shag(T, S, P, 1); const bez = hq.n - n0; T.fora = true; ZH.shag(T, S, P, 1);
  nado(bez === 0 && Math.abs(hq.n - n0 - Z.fora.v_sek) < 1e-9, `запас в Ядре: без форы модуль искр не добавляет, с форой — ${Z.fora.v_sek} в секунду`); }
{ // «Поля того вечера» (круг 1, design/neon_svobodno/ariz_revansh_1712.md): галочка выключена; поле — расклад партии, где хозяин почерка победил; победа сдвигает номер
  const Z = D.svob.zhivoj, V = Zh.vecher, gd = { svob: true, sv_zhiv_david: true, sv_zhiv_vecher: true }, g2 = { ...gd, sv_zhiv_roman: true };
  nado(D.opyty.some(o => o.k === 'sv_zhiv_vecher' && o.vykl) && !g.sv_zhiv_vecher && Z.vecher && !Z.vecher.vkl, 'галочка «Живой соперник: поля того вечера» есть и выключена');
  nado(ZH.vecher(Z, Zh, g, null) === null && ZH.vecher(Z, Zh, { svob: true, sv_zhiv_vecher: true }, null) === null && ZH.vecher(Z, Zh, { svob: true, sv_zhiv_david: true }, null) === null && ZH.vecher(Z, Zh, { ...gd, svob: false }, null) === null, 'без галочки поля, без живого соперника или без «Свободного выстрела» расклад обычный');
  const v0 = ZH.vecher(Z, Zh, gd, null), p1 = ZH.pobeda(null, v0), v1 = ZH.vecher(Z, Zh, gd, p1), vk = ZH.vecher(Z, Zh, gd, { david: V.david.length }), vr = ZH.vecher(Z, Zh, { svob: true, sv_zhiv_roman: true, sv_zhiv_vecher: true }, null);
  nado(V.david.length === 15 && V.roman.length === 10 && new Set([...V.david, ...V.roman]).size === 25, `полей вечера: Давид победил на ${V.david.length}, Роман на ${V.roman.length}, повторов нет`);
  nado(v0.im === 'david' && v0.semya === V.david[0] && v1.semya === V.david[1] && vk.semya === V.david[0] && vr.im === 'roman' && vr.semya === V.roman[0], 'рука Давида — поля побед Давида по порядку и по кругу; рука Романа — поля побед Романа');
  { const a = ZH.vecher(Z, Zh, g2, null), a2 = ZH.vecher(Z, Zh, g2, null), pb = ZH.pobeda(null, a), b = ZH.vecher(Z, Zh, g2, pb), pc = ZH.pobeda(pb, b), c = ZH.vecher(Z, Zh, g2, pc); // обе руки: критик нашёл, что поражение меняло руку и поле
    nado(a.im === a2.im && a.semya === a2.semya && b.im !== a.im && b.n === 0 && c.im === a.im && c.n === 1 && c.semya === V[a.im][1], `обе руки: поражение оставляет руку и поле, победа меняет руку, у каждой руки свой счёт полей (${a.im} → ${b.im} → ${c.im}, поле ${c.n + 1})`); }
  const vk2 = ZH.galkiVechera(D, { ...gd, sv_promah: true, blok5: true, merka: true, itog1: true, nemoe: true, sohr: true }), P2 = primenit(D, vk2), S2 = novayaPartiya(P2, v0.semya, 0);
  nado(D.onlajn.vkl.every(k => vk2[k]) && vk2.svob && vk2.sv_zhiv_david && vk2.sv_promah && vk2.itog1 && vk2.nemoe && !vk2.sohr && !vk2.blok5 && !vk2.merka && !P2.lestnica && P2.svob.zhivoj.david.vkl, 'числа партии — как вдвоём: без лестницы, мерки и сохранения; законы и вид экранов игрока остаются');
  nado(S2.doma.filter(d => d.tip === 'hq').length === 2 && S2.doma.length >= 6 && S2.doma.length <= 10, `поле первой партии строится по раскладу ${v0.semya}: планет ${S2.doma.length}`);
  nado(Z.vecher.fora_k > 0 && Z.vecher.fora_k < 1, `фора Ядра на поле вечера меньше обычной: ×${Z.vecher.fora_k}`);
  { const Pv = primenit(D, ZH.galkiVechera(D, gd)), pz = Z.vecher.prizrak, plohie = [...V.david.map(s => [s, 2]), ...V.roman.map(s => [s, 1])].filter(([s, w]) => { const k = V.konec[s], S = novayaPartiya(Pv, s, 0); return !k || k.length !== S.doma.length || !/^[012]+$/.test(k) || S.doma.some((d, i) => d.tip === 'hq' && +k[i] !== w); }); // призрак: конец той партии для каждого поля
    nado(pz && pz.s >= 1 && pz.s <= 3 && pz.blesk > 0 && Object.keys(V.konec).length === 25 && !plohie.length, `призрак: у всех 25 полей записан конец той партии, оба Ядра в цвете победителя, показ ${pz.s} с (негодных полей ${plohie.length})`); }
  nado(ZH.vecher(Z, { ...Zh, vecher: undefined }, gd, null) === null, 'самопроверка: без списка полей в zhivye.json расклад обычный'); }
const r = chisla(Zh, 160); console.log(`  паспорт: 160 партий, рука Романа ${r.roman.n} жестов, ${r.roman.v_min.toFixed(1)} в минуту (журнал 17,9); рука Давида ${r.david.n} жестов, ${r.david.v_min.toFixed(1)} в минуту (журнал 15,4); приказов планетам ${r.ruk}`);
for (const im of ['roman', 'david']) for (const [ok, t] of sverit(r[im], Zh[im], im === 'roman' ? 'Роман' : 'Давид').stroki) nado(ok, t);
nado(r.david.serii - r.roman.serii >= 0.04, `почерки разные: серий у Давида ${r.david.serii.toFixed(2)}, у Романа ${r.roman.serii.toFixed(2)} (разница не меньше 0,04)`);
{ const metr = p => ({ ...p, kvantili: p.kvantili.map(() => 5), svyaz_pauz: 0, povtor: 0, otvet: 0 }), m = chisla({ roman: metr(Zh.roman), david: metr(Zh.david) }, 12); // самопроверка: метроном
  const kr = ['roman', 'david'].every(im => !sverit({ ...m[im], n: 999 }, Zh[im], im).ok); nado(kr, `самопроверка: метроном (пауза 5 с, без упрямства и мести; медиана ${m.david.med.toFixed(2)} с, повтор ${m.david.povtor.toFixed(2)}) даёт красное`); }
console.log(plokho.length ? `test_svob_zhivoj: ПРОВАЛ (${plokho.length})` : 'test_svob_zhivoj: ok'); process.exit(plokho.length ? 1 : 0);
