// test_svob_ten: «Тень друга» (ten.js) — телефон сам снимает почерк друга в партиях вдвоём.
// Без браузера: 60 партий на полях для двоих, сторона 1 — рука Романа, сторона 2 — рука Давида (zhivoj.js, zhivye.json).
// ten.js смотрит на поле, как в игре (каждый кадр, только жесты и потери стороны друга), и собирает почерк.
// Сверка: тень Давида похожа на руку, которая играла (медиана паузы, серии, повтор цели, из Ядра), и тени двух рук разные.
// Ещё: галочка sv_zhiv_ten есть и выключена; мало жестов — тени нет и соперник прежний; память не растёт сверх pamyat;
// рука-тень годится «Живому сопернику» (kto и pocherk её берут). Самопроверка: слепая тень (не видит жестов) даёт красное.
// Запуск: node proby/neon/svobodno/test_svob_ten.mjs
import fs from 'node:fs';
import { novayaPartiya, shag } from './sim.js';
import { primenit, galki } from './opyty.js';
import * as ZH from './zhivoj.js';
import * as TEN from './ten.js';
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')), D = J('neon.json'), Zh = J('zhivye.json'), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const P = primenit(D, { ...Object.fromEntries(D.onlajn.vkl.map(k => [k, true])), svob: true, sv_tetiva: true, um: true }), Z = P.svob.zhivoj, Zt = Z.ten;
// Вечер вдвоём: partij партий; смотрим на сторону drug глазами ten.js. slepoj — самопроверка: поле без приказов.
function vecher(drug, partij, pam = null, slepoj = false) { let zhestov = 0;
  for (let n = 0; n < partij; n++) { const S = novayaPartiya(P, 5000 + n * 7919, 0); S.botT = 1e12; const ruka = { 1: ZH.nachalo(Z, Zh.roman, S, 1), 2: ZH.nachalo(Z, Zh.david, S, 2) }, T = TEN.nachat(S);
    for (let i = 0; !S.itog && S.t < 240; i++) { shag(S, P, 1 / 30); S.sob.length = 0; ZH.shag(ruka[1], S, P, 1 / 30); ZH.shag(ruka[2], S, P, 1 / 30); S.sob.length = 0; TEN.smotret(T, slepoj ? { ...S, doma: S.doma.map(d => ({ ...d, ochered: [] })) } : S, drug, Zt); }
    zhestov += T.zh.length; pam = TEN.konec(T, pam, Zt); }
  return { pam, zhestov }; }
const f = x => (+x).toFixed(2), serii = p => p.kvantili.filter(x => x < 0.7).length / p.kvantili.length;
const g = galki(D.opyty, {});
nado(D.opyty.some(o => o.k === 'sv_zhiv_ten' && o.vykl) && !g.sv_zhiv_ten && Z.ten && !D.svob.zhivoj.ten.vkl && Z.imena.includes('ten'), 'галочка «Живой соперник: тень друга» есть и выключена');
nado(TEN.pocherk(null, Zt, Zh.roman) === null && TEN.pocherk({ zh: [] }, Zt, Zh.roman) === null, 'нет партий вдвоём — тени нет');
{ const malo = vecher(2, 2); nado(malo.pam.zh.length > 0 && malo.pam.zh.length < Zt.zhestov_min && TEN.pocherk(malo.pam, Zt, Zh.roman) === null, `две партии (${malo.pam.zh.length} жестов, порог ${Zt.zhestov_min}) — тени ещё нет`);
  const Zg = primenit(D, { ...g, svob: true, sv_zhiv_ten: true }).svob.zhivoj; nado(ZH.kto(Zg, Zh, 0) === null, 'галочка стоит, тени нет — соперник прежний'); }
const d = vecher(2, 60), r = vecher(1, 60), td = TEN.pocherk(d.pam, Zt, Zh.roman), tr = TEN.pocherk(r.pam, Zt, Zh.roman);
console.log(`  паспорт: 60 партий; жестов друга-Давида ${d.zhestov}, в памяти ${d.pam.zh.length}; жестов друга-Романа ${r.zhestov}, в памяти ${r.pam.zh.length}; потерь у Давида ${d.pam.otv[0]}, ответов ${d.pam.otv[1]}`);
nado(td && tr, 'после вечера тень есть у обеих сторон');
if (td && tr) { const md = Zh.david.kvantili[10];
  nado(Math.abs(td.kvantili[10] - md) <= 0.3 * md, `тень Давида: медиана паузы ${f(td.kvantili[10])} с, у руки ${f(md)} (±30 %)`);
  nado(Math.abs(serii(td) - serii(Zh.david)) <= 0.1, `тень Давида: серии ${f(serii(td))}, у руки ${f(serii(Zh.david))} (±0,1)`);
  nado(Math.abs(td.iz_yadra - Zh.david.iz_yadra) <= 0.2, `тень Давида: жестов из Ядра ${f(td.iz_yadra)}, у руки ${f(Zh.david.iz_yadra)} (±0,2)`);
  nado(td.otvet > 0.3 && td.otvet <= 1 && td.otvet_s > 0 && td.otvet_s <= Zt.mest_s, `тень Давида: месть ${f(td.otvet)} через ${f(td.otvet_s)} с (у руки ${f(Zh.david.otvet)})`);
  nado(serii(td) - serii(tr) >= 0.04 && td.iz_yadra > tr.iz_yadra, `тени разные: серий ${f(serii(td))} против ${f(serii(tr))}, из Ядра ${f(td.iz_yadra)} против ${f(tr.iz_yadra)}`);
  nado(Math.abs(td.ruki.reduce((s, x) => s + x, 0) - 1) < 0.01 && Math.abs(Object.values(td.vid).reduce((s, x) => s + x, 0) - 1) < 0.01 && td.kvantili.length === 21 && td.kvantili.every((x, i) => !i || x >= td.kvantili[i - 1]), 'почерк тени цел: доли рук и целей дают 1, 21 квантиль по возрастанию');
  nado(d.pam.zh.length <= Zt.pamyat && d.zhestov > Zt.pamyat, `память не растёт: жестов было ${d.zhestov}, помним ${d.pam.zh.length} (предел ${Zt.pamyat})`);
  const Zg = primenit(D, { ...g, svob: true, sv_zhiv_ten: true }).svob.zhivoj, ZhT = { ...Zh, ten: td }, S = novayaPartiya(P, 77, 0), T = ZH.nachalo(Zg, ZH.pocherk(Zg, ZhT, 'ten'), S, 2); S.botT = 1e12; let hodov = 0; for (let i = 0; i < 600; i++) { shag(S, P, 1 / 30); S.sob.length = 0; hodov += ZH.shag(T, S, P, 1 / 30) || 0; }
  const Zd = primenit(D, { ...g, svob: true, sv_zhiv_david: true }).svob.zhivoj; nado(JSON.stringify(ZH.pocherk(Zd, ZhT, 'david')) === JSON.stringify(ZH.pocherk(Zd, Zh, 'david')) && ZH.pocherk(Zg, ZhT, 'ten') === td, 'тень не меняет руку Давида и сама идёт без шаржа');
  const gv = { svob: true, sv_zhiv_vecher: true, sv_zhiv_david: true, sv_zhiv_ten: true }, v1 = ZH.vecher(Zg, ZhT, gv, { david: 1 }), v2 = ZH.vecher(Zg, ZhT, { ...gv, sv_zhiv_david: false }, null); nado(v1 && v1.im === 'david' && v1.n === 1 && v2 === null, '«Поля того вечера» с тенью не застревают: после победы идёт второе поле Давида; у одной тени полей нет');
  { const S2 = novayaPartiya(P, 31, 0), T2 = TEN.nachat(), y = S2.doma.find(q => q.vlad === 2), c = S2.doma.find(q => q.vlad === 0); y.ochered.push({ v: c.id, ost: 1, t: 0, tx: c.x, ty: c.y, cel: -1 }); TEN.prikaz(T2, S2, y.id, 2, Zt); y.ochered.length = 0; TEN.smotret(T2, S2, 2, Zt); y.ochered.push({ v: c.id, ost: 1, t: 0, tx: c.x, ty: c.y, cel: -1 }); TEN.prikaz(T2, S2, y.id, 2, Zt); TEN.prikaz(T2, S2, S2.doma.find(q => q.vlad === 1).id, 2, Zt);
    nado(T2.zh.length === 1 && T2.zh[0].vid === 1, `короткий приказ пойман в миг приказа, повтор того же такта и чужая планета не считаются: жестов ${T2.zh.length}`); }
  nado(ZH.kto(Zg, ZhT, 0) === 'ten' && T.zhestov >= 3, `с галочкой и тенью соперник ходит рукой тени: за 20 с жестов ${T.zhestov}`); }
{ const s = vecher(2, 10, null, true); nado(TEN.pocherk(s.pam, Zt, Zh.roman) === null && s.zhestov === 0, 'самопроверка: слепая тень (поле без приказов) жестов не видит и почерка не даёт'); }
// «Вечер возвращается»: поле, где друг победил, ложится в память; тень на нём открывает партию приказами друга.
{ const igra = (semya, drug, silnyj = drug) => { const S = novayaPartiya(P, semya, 0); S.botT = 1e12; const ruka = { 1: ZH.nachalo(Z, Zh.roman, S, 1), 2: ZH.nachalo(Z, Zh.david, S, 2) }, T = TEN.nachat(); ruka[silnyj].fora = 3; // фора решает, кто победит
    for (let i = 0; !S.itog && S.t < 240; i++) { shag(S, P, 1 / 30); S.sob.length = 0; ZH.shag(ruka[1], S, P, 1 / 30); ZH.shag(ruka[2], S, P, 1 / 30); S.sob.length = 0; TEN.smotret(T, S, drug, Zt); }
    const deb = T.deb.map(q => q.slice()), pam = TEN.konec(T, null, Zt, { semya, g: ['svob'], drug, pobedil: S.itog === drug, S }); return { S, deb, pam, pob: S.itog === drug }; };
  let h = null, g = null; for (let s = 9001; s < 9040 && !(h && g); s++) { if (!h) { const q = igra(s, 2); if (q.pob) h = { ...q, s }; } if (!g) { const q = igra(s + 500, 1); if (q.pob) g = { ...q, s: s + 500 }; } }
  nado(h && g && h.pam.polya.length === 1 && g.pam.polya.length === 1, 'победа друга кладёт поле в память (у хозяина и у гостя)');
  const ph = h.pam.polya[0], pg = g.pam.polya[0], S0 = novayaPartiya(P, pg.s, 0), zer = i => S0.doma.findIndex(b => Math.abs(b.x + S0.doma[i].x) < 1e-6 && Math.abs(b.y + S0.doma[i].y) < 1e-6);
  nado(ph.h.length === Zt.debyut_n && ph.h.every((q, i) => q[1] === h.deb[i][1] && Math.abs(q[2] - h.deb[i][2]) < 0.01) && ph.k === h.S.doma.map(d => d.vlad).join(''), `хозяин: дебют друга записан как есть (${ph.h.length} приказов), конец ${ph.k}`);
  nado(pg.h.every((q, i) => q[1] === zer(g.deb[i][1]) && Math.abs(q[2] + g.deb[i][2]) < 0.01 && Math.abs(q[3] + g.deb[i][3]) < 0.01) && pg.h.every(q => S0.doma[q[1]].y > 0 || S0.doma[q[1]].vlad !== 1) && pg.k === S0.doma.map((_, i) => { const v = g.S.doma[zer(i)].vlad; return v ? 3 - v : 0; }).join('') && S0.doma[pg.h[0][1]].vlad === 2, `гость: поле повёрнуто через центр, друг стал стороной 2 (первый приказ из планеты ${pg.h[0][1]}, конец ${pg.k})`);
  const pl = TEN.polya({ polya: [ph, pg] }), ZhT = { ...Zh, ten: { tochno: true }, vecher: { ...Zh.vecher, ten: pl.spisok, konec: { ...Zh.vecher.konec, ...pl.konec }, dop: pl.dop } }, v = ZH.vecher(Z, ZhT, { svob: true, sv_zhiv_vecher: true, sv_zhiv_ten: true }, null);
  nado(pl.spisok[0] === pg.s && v && v.im === 'ten' && v.semya === pg.s, 'с двумя галочками партия идёт на последнем поле, где друг победил');
  for (const [imya, q, ish] of [['хозяин', ph, h.deb], ['гость', pg, g.deb]]) { const S = novayaPartiya(P, q.s, 0); S.botT = 1e12; const T = ZH.nachalo(Z, Zh.david, S, 2); T.deb = q.h.map(x => x.slice()); const vid = TEN.nachat(); for (let i = 0; i < 30 * (q.h[q.h.length - 1][0] + 0.5); i++) { shag(S, P, 1 / 30); S.sob.length = 0; ZH.shag(T, S, P, 1 / 30); TEN.smotret(vid, S, 2, Zt); }
    nado(vid.deb.length >= q.h.length - 1 && vid.deb.slice(0, 3).every((x, i) => x[1] === q.h[i][1] && Math.abs(x[2] - q.h[i][2]) < 0.01 && Math.abs(x[0] - q.h[i][0]) < 0.11), `${imya}: тень открывает партию приказами друга (первые: ${vid.deb.slice(0, 3).map(x => x[0] + ' с из ' + x[1]).join('; ')})`); }
  nado(S0.doma[g.deb[0][1]].vlad === 1 && S0.doma[pg.h[0][1]].vlad === 2, 'самопроверка: без поворота первый приказ гостя шёл бы из планеты игрока — поворот нужен и сделан');
  const pr = igra(h.s, 1, 2); nado(pr.pob === false && pr.pam.polya.length === 0, 'друг проиграл — поле не пишется');
  let pam = h.pam; for (let i = 0; i < Zt.polej + 3; i++) pam = TEN.konec({ zh: [{ t: 1, ruk: 1, vid: 1, cel: 2, izYadra: true }], otv: [0, 0], otvT: [], deb: [], kadry: [] }, pam, Zt, { semya: 100 + i, g: [], drug: 2, pobedil: true, S: h.S }); nado(pam.polya.length === Zt.polej && pam.polya[Zt.polej - 1].s === 102 + Zt.polej, `полей в памяти не больше ${Zt.polej}, старые уходят`);
  nado(ph.r.length >= 3 && ph.r.every(x => x.length === ph.k.length) && pg.z === 1 && ph.z === 0 && pg.r[0] === S0.doma.map(d => d.vlad).join(''), `кадры партии для перемотки записаны (${ph.r.length}); у гостя первый кадр — начало поля глазами игрока`);
  const pl3 = TEN.polya({ polya: [{ ...ph, s: 1 }, { ...ph, s: 2 }, { ...ph, s: 3 }] }), Z3 = { ...Zh, ten: { tochno: true }, vecher: { ...Zh.vecher, ten: pl3.spisok } }, g3 = { svob: true, sv_zhiv_vecher: true, sv_zhiv_ten: true }, p1 = ZH.pobeda(null, ZH.vecher(Z, Z3, g3, null)), v3 = ZH.vecher(Z, Z3, g3, p1), Z4 = { ...Z3, vecher: { ...Zh.vecher, ten: [4, ...pl3.spisok] } };
  nado(p1.ten_bity[0] === 3 && v3.semya === 2 && ZH.vecher(Z, Z4, g3, p1).semya === 4, 'после победы идёт следующее поле; новое поле друга идёт первым, побеждённое не повторяется'); }
// Сила тени: лестница форы приводит игрока к его доле побед над живым другом. Слабый и сильный робот — по 120 партий.
{ const C = Zt.sila, ten = { ...Zh.david, tochno: true }, seriya = (silaIgroka, cel, znak = 1) => { let pam = { zh: [], ps: 40, pob: Math.round(40 * (1 - cel)) }, pob = 0, n = 0, fs = 0;
    for (let i = 0; i < 120; i++) { const S = novayaPartiya(P, 300007 + i * 7919, 0); S.botT = 1e12; const a = ZH.nachalo(Z, Zh.roman, S, 1), b = ZH.nachalo(Z, ten, S, 2); a.fora = silaIgroka; b.fora = TEN.fora(pam, Zt); while (!S.itog && S.t < 240) { shag(S, P, 1 / 30); S.sob.length = 0; ZH.shag(a, S, P, 1 / 30); ZH.shag(b, S, P, 1 / 30); S.sob.length = 0; }
      const v = S.itog === 1; if (i >= 30) { n++; pob += v; fs += b.fora; } pam = { ...pam, fora: TEN.sila(pam, znak > 0 ? v : !v, Zt) }; } return { d: pob / n, f: fs / n }; };
  nado(TEN.dolya(null, Zt) === C.dolya && TEN.dolya({ ps: C.partij_min - 1, pob: 0 }, Zt) === C.dolya && TEN.dolya({ partij: 40 }, Zt) === C.dolya && TEN.dolya({ ps: 25, pob: 15 }, Zt) === 0.4 && TEN.dolya({ ps: 20, pob: 20 }, Zt) === C.dolya_ot && TEN.dolya({ ps: 20, pob: 0 }, Zt) === C.dolya_do, 'доля побед над другом: мало партий или старая память без счёта — 0,5; счёт 10 из 25 — 0,4; пределы держат');
  const m = { ps: 25, pob: 15 }; nado(Math.abs(TEN.sila(m, true, Zt) - (C.nachalo + C.shag * 0.6)) < 1e-9 && Math.abs(TEN.sila(m, false, Zt) - (C.nachalo - C.shag * 0.4)) < 1e-9 && TEN.sila({ ...m, fora: C.do }, true, Zt) === C.do && TEN.sila({ ...m, fora: C.ot }, false, Zt) === C.ot, 'шаг лестницы: победа игрока — тень сильнее, поражение — слабее; пределы держат');
  const kp = TEN.konec({ zh: [{ t: 1, ruk: 1, vid: 1, cel: 2, izYadra: true }], otv: [0, 0], otvT: [], deb: [], kadry: [] }, { zh: [], otv: [0, 0], otvT: [], partij: 9, ps: 3, pob: 1, fora: 1.7, foraV: 0.2 }, Zt, { pobedil: true, bezPolya: true }); nado(kp.fora === 1.7 && kp.foraV === 0.2 && kp.pob === 2 && kp.ps === 4 && kp.polya.length === 0 && TEN.sila(kp, true, Zt, 'foraV') > 0.2 && TEN.fora(kp, Zt) === 1.7, 'партия вдвоём считает победу друга и не теряет силу тени; у полей вечера лестница своя');
  const sl = seriya(0, 0.4), si = seriya(1.5, 0.4); nado(Math.abs(sl.d - 0.4) <= 0.1 && Math.abs(si.d - 0.4) <= 0.1 && si.f - sl.f > 0.5, `слабый и сильный игрок берут у тени свою долю 0,40: ${f(sl.d)} (фора ${f(sl.f)}) и ${f(si.d)} (фора ${f(si.f)})`);
  const lom = seriya(1.5, 0.4, -1); nado(Math.abs(lom.d - 0.4) > 0.1, `самопроверка: лестница наоборот уводит от цели (${f(lom.d)})`); }
console.log(`паспорт: заказано 60 партий вдвоём на сторону; жестов друга снято ${d.zhestov}, в памяти ${d.pam.zh.length}; провалов ${plokho.length}`); console.log(plokho.length ? `test_svob_ten: ПРОВАЛ (${plokho.length})` : 'test_svob_ten: ok'); process.exit(plokho.length ? 1 : 0);
