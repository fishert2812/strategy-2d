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
console.log(`паспорт: заказано 60 партий вдвоём на сторону; жестов друга снято ${d.zhestov}, в памяти ${d.pam.zh.length}; провалов ${plokho.length}`); console.log(plokho.length ? `test_svob_ten: ПРОВАЛ (${plokho.length})` : 'test_svob_ten: ok'); process.exit(plokho.length ? 1 : 0);
