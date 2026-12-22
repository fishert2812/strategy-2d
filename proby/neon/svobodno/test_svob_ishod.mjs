// test_svob_ishod: «Число знает исход» (ishod.js, design/neon_svobodno/ariz_kto_v_kogo_2312.md; Роман 22.12 19:21: «на экране … ничего не понятно»).
// Цвет числа планеты — цвет того, чьей она станет, когда долетит всё, что уже в пути. Тест сверяет прогноз с самой игрой:
// залпы выпускает sim.js → poslat, прогноз берётся сразу (искры ещё в очереди) и через секунду (искры в полёте), потом партия доигрывается без новых залпов.
//  1. розовое Ядро бьёт сквозь свою планету в мою — хватает: прогноз «розовая», и она стала розовой; планета на пути и стрелок цвета не меняют;
//  2. розовый залп в мою планету — мало: прогноз «моя», и она устояла;
//  3. тот же удар, что в 1, но я шлю подмогу: прогноз «моя», и она устояла;
//  4. мой залп в розовую планету — хватает: прогноз «моя»;   5. розовый залп в ничью: прогноз «розовая»;
//  6. ничего не летит — прогноз равен нынешним хозяевам;   7. числа раздела svob.vid.ishod на месте, main.js зовёт модуль.
// Самопроверка: сломанный прогноз (не видит очередь и полёт; не видит свою подмогу) обязан разойтись с игрой в случаях 1 и 3.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, pricel } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { ishod, potoki, vkl } from './ishod.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), MAIN = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), plokho = [];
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
nado(/ISH\.dlyaVida\(S, P\)/.test(MAIN) && /ISH\.chislo\(v, d, ishB && ishB\[i\], CV, P, dtR\)/.test(MAIN) && /ISH\.pod\(voinI, P\)/.test(MAIN) && /!ISH\.vkl\(P\)/.test(MAIN), '7а. main.js зовёт ishod.js: прогноз, цвет числа, слой искр; ореол цели в полёте молчит');
{ const P0 = structuredClone(P); delete P0.svob.vid.ishod; nado(!vkl(P0), '7б. без раздела svob.vid.ishod модуль выключен (полный возврат)'); }
// 7в. Круг 2, вариант Б: моя планета, которую возьмёт розовый, — тело розовое, обод плотный (хозяина красит main.js), число белое; исход прежний — всё вернулось
{ const ISHm = await import('./ishod.js'), c = { v: 0, setHex(h) { this.v = h; return this; }, multiplyScalar() { return this; } }, v = { metka: { style: { color: '' } }, disk: { material: { color: c } }, obod: { material: { blending: 2, opacity: 0.3 } } }, CVt = [1, 2, 3], d = { vlad: 1 };
  ISHm.chislo(v, d, 2, CVt, P, 1); ISHm.chislo(v, d, 2, CVt, P, 1); const b1 = c.v === 3 && v.obod.material.blending === 1 && v.obod.material.opacity === I.obod && v.metka.style.color === ''; ISHm.chislo(v, d, 1, CVt, P, 1);
  nado(I.nutro > 0 && I.obod > 0.8 && b1 && v.obod.material.blending === 2 && ISHm.pushka(P) && I.pushka.pokoj < 0.5 && I.pushka.luch_a < 1 && I.shchit.skor === 0 && ISHm.shchit(P, { skor: 4, max: 5 }).skor === 0 && ISHm.shchit(P, { skor: 4, max: 5 }).max === 5, '7в. вариант Б: тело — цвет будущего хозяина, обод плотный, число белое, после возврата обод снова светом; круг Пушки в покое тише, луч выстрела тише, огни щита стоят'); }
// Самопроверка: сломанные прогнозы обязаны разойтись с игрой
{ const slep = sluchaj([[1, 3]], () => ({})), bezSvoih = sluchaj([[1, 3], [0, 3]], (S, D) => { const p = potoki(S, D); for (const k in p) p[k] = p[k].filter(e => e.vlad !== S.doma[k].vlad); return p; });
  const ok = slep.srazu[3] !== slep.pravda[3] && bezSvoih.srazu[3] !== bezSvoih.pravda[3]; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: прогноз, который не видит искр, в случае 1 говорит «${IM[slep.srazu[3]]}» при игре «${IM[slep.pravda[3]]}»; прогноз без своей подмоги в случае 3 говорит «${IM[bezSvoih.srazu[3]]}» при игре «${IM[bezSvoih.pravda[3]]}» — оба обязаны разойтись`); if (!ok) plokho.push('самопроверка не краснеет'); }
console.log(`ПАСПОРТ svob_ishod: заказано — 5 случаев по одному залпу или с подмогой и 4 залпа сразу, прогноз сразу и через секунду против доигранной партии; вышло — расхождений ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_ishod — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_ishod: ок');
