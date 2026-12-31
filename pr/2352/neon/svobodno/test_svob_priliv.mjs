// test_svob_priliv: «Прилив» (priliv.js, design/neon_svobodno/ariz_priliv_2312.md; Роман 22.12 19:21: «на экране … ничего не понятно»).
// Сердцевина цвета нападающего горит ровно у тех планет, которые сменят хозяина. Залпы выпускает sim.js, партия доигрывается сама.
//  1. удар, которого хватает: доля 1 сразу и в полёте, планета потеряна;  2. мало: доля между 0 и 1, планета устояла;
//  3. моя подмога гасит сердцевину;  4. мой залп в чужую;  5. сторона угрозы смотрит на стрелка;  6. ничего не летит — угроз нет;
//  7. пока залп бьёт, доля не тает вместе с числом;  8. галочка снята — вид ровно тот, что у игры без этой галочки (числа прочих галочек, «Ясного вида» и «Правил 17 декабря», на месте); стоит — свои цифры попаданий и кольцо Пушки;  9. main.js зовёт модуль.
// Самопроверка: прогноз, который не видит подмоги, обязан разойтись с игрой в случае 3.
import { kodMain } from './kod_main.mjs';
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, pricel } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { ugrozy, vkl, vidna, vyderzhka } from './priliv.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), MAIN = kodMain(), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const nabor = r => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, r, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; return P; };
const P = nabor({ sv_priliv: 'vkl' });
// поле то же, что в test_svob_ishod: 0 моё Ядро внизу, 1 Ядро соперника вверху, 2 розовая на прямой Ядро — моя 3; 4 моя, 5 розовая, 6 ничья, 7 розовая
const POLE = { doma: [[0, 2.6, 'korzina', 10, 0, 0], [0, -2.6, 'korzina', 6, 0, 0], [-2.6, -1.6, 'korzina', 14, 0, 0], [2.6, 1.6, 'korzina', 8, 0, 0], [2.9, -3.6, 'korzina', 3, 0, 0], [-2.9, 3.6, 'korzina', 3, 0, 0]] };
const CH = { 0: [1, 24], 1: [2, 30], 2: [2, 10], 3: [1, 6], 4: [1, 14], 5: [2, 8], 6: [0, 3], 7: [2, 3] };
const pole = () => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.kamni = []; S.portaly = []; S.zerkala = []; S.botT = 1e9; for (const d of S.doma) { d.vlad = CH[d.id][0]; d.n = CH[d.id][1]; d.ochered.length = 0; } return S; };
const zalp = (S, iz, v) => poslat(S, P, iz, v, false, { ...pricel(S, P, S.doma[iz], S.doma[v]), rb: 0.05 }), letit = S => S.voiny.length || S.doma.some(d => d.ochered.length);
const sluchaj = zalpy => { const S = pole(), ref = {}, doli = {}; for (const [a, b] of zalpy) zalp(S, a, b); const srazu = ugrozy(S, P, ref); for (let i = 0; i < 60; i++) shag(S, P, 1 / 60); const vPolete = ugrozy(S, P, ref);
  for (let i = 0; i < 900 && letit(S); i++) { shag(S, P, 1 / 60); if (i % 6 === 0) { const u = ugrozy(S, P, ref); for (const k in u) (doli[k] || (doli[k] = [])).push(u[k].f); } } return { srazu, vPolete, doli, pravda: S.doma.map(d => d.vlad) }; };
const f = (r, id) => [r.srazu[id], r.vPolete[id]].map(q => q ? +q.f.toFixed(2) : 0), polno = (r, id) => f(r, id).every(x => x === 1), chast = (r, id) => f(r, id).every(x => x > 0 && x < 1);
const r1 = sluchaj([[1, 3]]), r2 = sluchaj([[5, 4]]), r3 = sluchaj([[1, 3], [0, 3]]), r4 = sluchaj([[4, 7]]);
nado(polno(r1, 3) && r1.srazu[3].kto === 2 && r1.pravda[3] === 2 && !r1.srazu[2], `1. хватает: доля ${f(r1, 3)}, планета потеряна; у планеты на пути угрозы нет`);
nado(chast(r2, 4) && r2.pravda[4] === 1, `2. мало: доля ${f(r2, 4)}, планета устояла`);
nado(chast(r3, 3) && r3.pravda[3] === 1, `3. удар из случая 1 и моя подмога: доля ${f(r3, 3)}, планета устояла`);
nado(polno(r4, 7) && r4.srazu[7].kto === 1 && r4.pravda[7] === 1, `4. мой залп в чужую: доля ${f(r4, 7)}, взята`);
{ const u = r1.srazu[3].u, v = r4.srazu[7].u, S = pole(), k = Math.atan2(S.doma[4].y - S.doma[7].y, S.doma[4].x - S.doma[7].x); nado(Math.abs(u - Math.PI / 2) < 0.1 && Math.abs(Math.atan2(Math.sin(v - k), Math.cos(v - k))) < 0.1, `5. угроза смотрит на стрелка: удар сверху ${(u * 57.3).toFixed(0)}°, второй ${(v * 57.3).toFixed(0)}° при направлении ${(k * 57.3).toFixed(0)}°`); }
nado(!Object.keys(ugrozy(pole(), P)).length, '6. ничего не летит — угроз нет');
{ const d = r2.doli[4] || [], min = Math.min(...d), max = Math.max(...d); nado(d.length > 3 && min > 0 && max - min < 0.35, `7. пока залп бьёт, доля держится: от ${min.toFixed(2)} до ${max.toFixed(2)} за ${d.length} замеров`); }
{ const chisla = Q => { const { opyty, ...q } = Q; return JSON.stringify(q); }, bezNee = galki => { const R = structuredClone(RAW); R.opyty = R.opyty.filter(o => o.k !== 'sv_priliv'); const Q = primenit(R, vybrat(R.opyty, galki, null)); if (Q.rezh) Q.rezh.vkl = false; delete Q.rozhd; delete Q.chervo; return Q; }, STAR = { sv_pravila17: 'vykl', sv_yasno_vid: 'vykl', sv_znaki: 'vykl' };
  const P0 = nabor({}), Ps = nabor(STAR), Pr = RAW.opyty.find(o => o.k === 'sv_priliv').pravka; // P0 — как в сборке, Ps — как до «Ясного вида»
  nado(!vkl(P0) && vkl(P) && chisla(P0) === chisla(bezNee({})) && chisla(P) !== chisla(P0), '8. галочка снята — раздела нет, все числа партии те же, что в игре без неё');
  nado(!vkl(Ps) && Ps.svob.otklik.popal.shrift[0] === RAW.svob.otklik.popal.shrift[0] && Ps.zona_pushki.kolco === RAW.zona_pushki.kolco && chisla(Ps) === chisla(bezNee(STAR)), '8. и без «Правил 17 декабря» с «Ясным видом»: цифры попаданий и кольцо Пушки прежние');
  nado([P, nabor({ ...STAR, sv_priliv: 'vkl' })].every(Q => JSON.stringify(Q.svob.otklik.popal.shrift) === JSON.stringify(Pr.svob.otklik.popal.shrift) && Q.zona_pushki.kolco === Pr.zona_pushki.kolco && Q.zona_pushki.iskr === Pr.zona_pushki.iskr), '8. галочка стоит — цифры попаданий и кольцо Пушки свои, «Ясный вид» их не перебивает');
  const slom = structuredClone(P0); slom.zona_pushki.iskr++; const krasno = chisla(slom) !== chisla(bezNee({})); console.log((krasno ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: одно чужое число в партии без галочки сверка видит'); if (!krasno) plokho.push('самопроверка чисел молчит'); }
nado(/PRL\.kadr\(S, P, dt, !!drag, chas\)/.test(MAIN) && /PRL\.fon\(P\)/.test(MAIN) && /PRLV\.vidna\(P, radius\(d\)\) \? null/.test(MAIN), '9. main.js рисует сердцевину, приглушает порталы, число оставляет белым');
nado(vidna(P, 0.74) && !vidna(P, 0.45) && !vidna(nabor({}), 0.74), '10. сердцевина есть у обычной планеты (0,74), на крошке «Попкорна» (0,45) её нет: там цветное число');
{ const V = P.svob.vid.priliv, z = {}, hod = (est, s, vz) => { let r; for (let t = 0; t < s; t += 1 / 60) r = vyderzhka(z, est, vz, 1 / 60, V); return r; }, a = hod(true, 0.2), b = hod(false, 0.2), c = hod(true, 0.1), d = hod(false, 0.5), e = hod(true, 0.2), g = hod(true, 1 / 60, true);
  nado(a && b && c && !d && e && !g, '11. прогноз пропал на 0,2 с — сердцевина не мигнула; на 0,5 с — погасла; планету взяли — погасла сразу'); }
{ const S = pole(); zalp(S, 1, 3); const ok = ugrozy(S, P)[3].f === 1 && r3.pravda[3] === 1; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: без моей подмоги в случае 3 сердцевина горит, а планета устояла — расхождение видно'); if (!ok) plokho.push('самопроверка молчит'); }
console.log(`ПАСПОРТ svob_priliv: заказано — 4 залпа против доигранной партии, сразу и в полёте; вышло — расхождений ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_priliv — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_priliv: ок');
