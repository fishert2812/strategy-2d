// test_svob_ishod: «Число знает исход» (ishod.js, design/neon_svobodno/ariz_kto_v_kogo_2312.md; Роман 22.12 19:21: «на экране … ничего не понятно»).
// Цвет числа планеты — цвет того, чьей она станет, когда долетит всё, что уже в пути. Тест сверяет прогноз с самой игрой:
// залпы выпускает sim.js → poslat, прогноз берётся сразу (искры ещё в очереди) и через секунду (искры в полёте), потом партия доигрывается без новых залпов.
//  1. розовое Ядро бьёт сквозь свою планету в мою — хватает: прогноз «розовая», и она стала розовой; планета на пути и стрелок цвета не меняют;
//  2. розовый залп в мою планету — мало: прогноз «моя», и она устояла;
//  3. тот же удар, что в 1, но я шлю подмогу: прогноз «моя», и она устояла;
//  4. мой залп в розовую планету — хватает: прогноз «моя»;   5. розовый залп в ничью: прогноз «розовая»;
//  6. ничего не летит — прогноз равен нынешним хозяевам;   7. числа раздела svob.vid.ishod на месте, main.js зовёт модуль.
// Самопроверка: сломанный прогноз (не видит очередь и полёт; не видит свою подмогу) обязан разойтись с игрой в случаях 1 и 3.
import { kodMain } from './kod_main.mjs';
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, pricel } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { ishod, potoki, vkl } from './ishod.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), MAIN = kodMain(), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo;
// 0 моё Ядро (0, −5.6), 1 Ядро соперника (0, 5.6); дальше: 2 розовая на прямой Ядро — моя 3; 4 моя, 5 розовая, 6 ничья, 7 розовая
const POLE = { doma: [[0, 2.6, 'korzina', 10, 0, 0], [0, -2.6, 'korzina', 6, 0, 0], [-2.6, -1.6, 'korzina', 14, 0, 0], [2.6, 1.6, 'korzina', 8, 0, 0], [2.9, -3.6, 'korzina', 3, 0, 0], [-2.9, 3.6, 'korzina', 3, 0, 0]] };
const CH = { 0: [1, 24], 1: [2, 30], 2: [2, 10], 3: [1, 6], 4: [1, 14], 5: [2, 8], 6: [0, 3], 7: [2, 3] }, IM = ['ничья', 'моя', 'розовая'];
const pole = () => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.kamni = []; S.portaly = []; S.zerkala = []; S.botT = 1e9; for (const d of S.doma) { d.vlad = CH[d.id][0]; d.n = CH[d.id][1]; d.ochered.length = 0; } return S; };
const zalp = (S, iz, v) => poslat(S, P, iz, v, false, { ...pricel(S, P, S.doma[iz], S.doma[v]), rb: 0.05 });
const doigrat = S => { for (let i = 0; i < 60 * 15 && (S.voiny.length || S.doma.some(d => d.ochered.length)); i++) shag(S, P, 1 / 60); return S.doma.map(d => d.vlad); };
// случай: залпы → прогноз сразу и через секунду → игра сама. Вернёт { srazu, vPolete, pravda } по планетам.
const sluchaj = (zalpy, pt) => { const S = pole(); for (const [iz, v] of zalpy) zalp(S, iz, v); const srazu = ishod(S, P, pt); for (let i = 0; i < 60; i++) shag(S, P, 1 / 60); const vPolete = ishod(S, P, pt), letit = S.voiny.length; return { srazu, vPolete, letit, pravda: doigrat(S) }; };
const sver = (imya, r, id, zhdu) => nado(r.srazu[id] === zhdu && r.vPolete[id] === zhdu && r.pravda[id] === zhdu && r.letit > 0, `${imya}: планета ${id} — прогноз сразу «${IM[r.srazu[id]]}», в полёте «${IM[r.vPolete[id]]}», игра «${IM[r.pravda[id]]}» (ждали «${IM[zhdu]}»)`);
const r1 = sluchaj([[1, 3]]); sver('1. розовое Ядро сквозь свою планету в мою, хватает', r1, 3, 2);
nado(r1.srazu[2] === 2 && r1.vPolete[2] === 2 && r1.srazu[1] === 2 && r1.pravda[2] === 2, '1а. планета на пути залпа и стрелок цвета не меняют');
const r2 = sluchaj([[5, 4]]); sver('2. розовый залп в мою, мало', r2, 4, 1);
const r3 = sluchaj([[1, 3], [0, 3]]); sver('3. удар из случая 1 и моя подмога', r3, 3, 1);
const r4 = sluchaj([[4, 7]]); sver('4. мой залп в розовую, хватает', r4, 7, 1);
const r5 = sluchaj([[2, 6]]); sver('5. розовый залп в ничью', r5, 6, 2);
{ const S = pole(), o = ishod(S, P); nado(o.every((v, i) => v === S.doma[i].vlad) && Object.keys(potoki(S, P)).length === 0, '6. ничего не летит — прогноз равен нынешним хозяевам'); }
{ const r = sluchaj([[1, 3], [5, 4], [4, 7], [2, 6]]), ne = r.pravda.map((v, i) => v === r.srazu[i] && v === r.vPolete[i] ? -1 : i).filter(i => i >= 0); nado(ne.length === 0 && r.pravda[3] === 2 && r.pravda[7] === 1 && r.pravda[6] === 2 && r.pravda[4] === 1, `6а. четыре залпа сразу: прогноз всех ${r.pravda.length} планет совпал с игрой (не совпали: ${ne.join(', ') || 'нет'})`); }
const I = RAW.svob.vid.ishod;
nado(vkl(P) && I && I.poryadok < 4 && I.bel >= 0 && I.bel < 0.5 && I.rost >= 1 && I.rost <= 1.5 && I.zaderzhka_s >= 0 && I.zaderzhka_s <= 0.3 && I.kazhd_s <= 0.2, `7. числа svob.vid.ishod: слой искр ${I && I.poryadok} ниже тела планеты (4), белого ${I && I.bel} меньше половины (цвет хозяина цел), число крупнее в ${I && I.rost}, задержка ${I && I.zaderzhka_s} с`);
nado(/ISH\.dlyaVida\(S, P\)/.test(MAIN) && /ISH\.chislo\(v, d, PRLV\.vidna\(P, radius\(d\)\) \? null : ishB && ishB\[i\], CV, P, dtR\)/.test(MAIN) && /ISH\.pod\(voinI, P\)/.test(MAIN) && /!ISH\.vkl\(P\)/.test(MAIN), '7а. main.js зовёт ishod.js: прогноз, цвет числа, слой искр; ореол цели в полёте молчит');
{ const P0 = structuredClone(P); delete P0.svob.vid.ishod; nado(!vkl(P0), '7б. без раздела svob.vid.ishod модуль выключен (полный возврат)'); }
// 7в. Число моей планеты, которую возьмёт розовый, — розовое; исход прежний — число снова белое. Пушка и щит в покое тише.
// «Ясный вид» (sv_yasno_vid) держит число белым нарочно (d36ea2337, design/neon_svobodno/ariz_yasno_2312.md: «числа чужого цвета» мешали всем пяти новичкам). Его правило: число белое, не крупнее и без свечения, хотя прогноз прежний.
// Оба вида проверяются в любой сборке: вид выбран здесь, а не взят из галочек по умолчанию.
{ const ISHm = await import('./ishod.js'), CVt = [0x888888, 0x00ffff, 0xff0080], d = { vlad: 1 }, vidom = k => { const Q = primenit(structuredClone(RAW), vybrat(RAW.opyty, { sv_yasno_vid: k }, null)), v = { metka: { style: { color: '', fontSize: '', textShadow: '' } } }; return { Q, v, C: (b, dt) => { ISHm.chislo(v, d, b, CVt, Q, dt); return v.metka.style.color; } }; };
  const { C } = vidom('vykl'), rano = C(2, 0), cvet = C(2, 1), r = parseInt(cvet.slice(1, 3), 16), g = parseInt(cvet.slice(3, 5), 16), belo = C(1, 1);
  nado(rano === '' && r === 255 && g < 128 && belo === '', `7в. число: сразу «${rano}», через задержку ${cvet} (розовое), исход прежний — «${belo}»`);
  const Y = vidom('vkl'), tiho = y => { const c = [y.C(2, 0), y.C(2, 1)], s = y.v.metka.style, p = y.v.ishP, o = y.C(1, 1); return { ok: c.every(q => q === '' || q === '#ffffff') && p === 2 && !s.fontSize && !/[1-9]\d*(\.\d+)?px #ff0080/.test(s.textShadow) && o === '', c: c.join(' → ') }; }, ya = tiho(Y);
  nado(ya.ok, `7в. ясный вид: планету возьмёт розовый, число остаётся белым («${ya.c}»), не растёт и не светится, исход прежний — прежнее`);
  const L = vidom('vkl'); L.Q.svob.vid.ishod.bel = RAW.svob.vid.ishod.bel; const lom = tiho(L); nado(!lom.ok, `самопроверка: ясный вид с прежней долей белого красит число (${lom.c}) — красное`);
  nado(ISHm.pushka(P) && I.pushka.pokoj < 0.5 && I.pushka.luch_a < 1 && ISHm.shchit(P, { skor: 4, max: 5 }).skor === 0 && ISHm.shchit(P, { skor: 4, max: 5 }).max === 5, '7г. круг Пушки в покое тише, луч выстрела тише, огни щита стоят'); }
{ const ISHm = await import('./ishod.js'), Q = P.svob.vid.ishod.pushka, v = {}, d = { vlad: 0, x: 0, y: 0, strel: 0 }, S1 = { t: 5, voiny: [] }, mig = s => { let k = 0; for (let i = 0; i < s * 60; i++) { S1.t += 1 / 60; k = ISHm.zona(v, d, S1, P, 2, false, 1 / 60); } return k; };
  const do_ = mig(1); d.vlad = 2; const srazu = mig(1), potom = mig(Q.smena_s + 2); S1.t = 0; const novaya = mig(1);
  nado(do_ <= Q.pokoj + 0.01 && srazu > 0.9 && potom < Q.pokoj + 0.05 && novaya < Q.pokoj + 0.05, `7д. круг Пушки вспыхивает на захват и гаснет: до ${do_.toFixed(2)}, после захвата ${srazu.toFixed(2)}, потом ${potom.toFixed(2)}`); }
// Самопроверка: сломанные прогнозы обязаны разойтись с игрой
{ const slep = sluchaj([[1, 3]], () => ({})), bezSvoih = sluchaj([[1, 3], [0, 3]], (S, D) => { const p = potoki(S, D); for (const k in p) p[k] = p[k].filter(e => e.vlad !== S.doma[k].vlad); return p; });
  const ok = slep.srazu[3] !== slep.pravda[3] && bezSvoih.srazu[3] !== bezSvoih.pravda[3]; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: прогноз, который не видит искр, в случае 1 говорит «${IM[slep.srazu[3]]}» при игре «${IM[slep.pravda[3]]}»; прогноз без своей подмоги в случае 3 говорит «${IM[bezSvoih.srazu[3]]}» при игре «${IM[bezSvoih.pravda[3]]}» — оба обязаны разойтись`); if (!ok) plokho.push('самопроверка не краснеет'); }
console.log(`ПАСПОРТ svob_ishod: заказано — 5 случаев по одному залпу или с подмогой и 4 залпа сразу, прогноз сразу и через секунду против доигранной партии; вышло — расхождений ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_ishod — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_ishod: ок');
