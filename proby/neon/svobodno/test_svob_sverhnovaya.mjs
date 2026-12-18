// Сторож режима «Сверхновая» (neon.json → svob.sverhnovaya, галочка sv_sverhnovaya; АРИЗ design/neon_svobodno/ariz_sverhnovaya_1812.md).
// node proby/neon/svobodno/test_svob_sverhnovaya.mjs — без браузера, секунды. Самопроверка: нарочно сломанное правило обязано дать красное.
// Проверяет: галочка выключена — бой шаг в шаг как без режима; Звезду взрывает только залп, нацеленный в уже дрожащую Звезду, при своём заряде;
// залп в тихую Звезду и залп в «чужую» Звезду только кормят её; взрыв идёт по прямой залпа искрами стрелка; одно семя — один итог.
// Вид (sverhnovaya_vid.js): тело Звезды — рой её искр (сколько массы — столько искр, |заряд| свежих — цвета стороны), рой растёт с массой, орбиты неровные,
// рой больше самой большой планеты, ядро гуще, искры — пятна, не чёрточки; взрыв цвета стрелка; листов-«кнопки» нет, новых картинок нет, при взрыве те же искры летят по прямой. Вдвоём: галочка едет другу, два телефона после снимка считают одну Звезду, друг видит её повёрнутой.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, sn } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as UM from './um.js';
import * as THREE from '../../zaplyv/three.module.min.js';
import { sozdat as sozdatVid } from './sverhnovaya_vid.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const cfg = (vkl, pravka = null) => { const P = primenit(RAW, vybrat(RAW.opyty, vkl ? { sv_sverhnovaya: 'vkl' } : {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (pravka) pravka(P); return P; };
// Ядра (0, −5.6) и (0, 5.6); 2 — ничья в середине (станет Звездой); 3 — своя планета под Звездой; 4 — ничья сбоку.
const POLE = { doma: [[0, 0, 'korzina', 10, 0, 0], [0, -3, 'korzina', 40, 0, 1], [-2.5, 2, 'korzina', 5, 0, 0]] };
const pole = P => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; return S; };
const idti = (S, P, t, sch = {}) => { for (let i = 0; i < Math.round(t * 30); i++) { shag(S, P, 1 / 30); for (const e of S.sob) { sch[e.tip] = (sch[e.tip] || 0) + 1; if (e.tip === 'sverhnovaya') sch.vz = e; } S.sob.length = 0; } return sch; };
const zv = S => S.doma.find(d => d.tip === 'zvezda');
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
// Залп иглой со своей планеты (id 3) через Звезду в Ядро соперника. m, q — масса и заряд Звезды до залпа; posle — масса сразу после выхода залпа.
function zalp(P, m, q, posle = null) { const S = pole(P), c = zv(S), d = S.doma.find(x => x.vlad === 1 && x.tip !== 'hq'); c.m = m; c.q = q;
  const n = poslat(S, P, d.id, -1, false, { x: 0, y: 5.6, cel: -1, rb: P.svob.fokus.igla }); if (posle != null) { idti(S, P, 0.25); c.m = posle; } const s = idti(S, P, 2.5); return { n, s, c, S }; }

function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, K = P.svob.sverhnovaya, Pr = K.predel;
  // 1. Тихая Звезда: залп только кормит — масса растёт, заряд идёт к стрелку, взрыва нет
  { const r = zalp(P, 5, 0); nado(r.n > 0 && !r.s.sverhnovaya && r.c.m > 5 + r.n * 0.8 && r.c.q > 0, `залп в тихую Звезду: взрывов ${r.s.sverhnovaya || 0}, масса ${r.c.m.toFixed(1)}, заряд ${r.c.q}`); }
  // 2. Дрожащая Звезда, заряд к стрелку — взрыв его цветом по прямой залпа (вверх, к Ядру соперника)
  { const r = zalp(P, Pr, 0), e = r.s.vz; nado(!!e && e.vlad === 1 && e.uy > 0.95 && e.n >= Math.floor(Pr * K.dolya), `залп в дрожащую Звезду: взрыв ${e ? `стороны ${e.vlad}, искр ${e.n}, направление (${e.ux.toFixed(2)}, ${e.uy.toFixed(2)})` : 'нет'}`);
    nado(!!e && zv(r.S).gaz >= 0, 'после взрыва Звезда не ушла в газ'); }
  // 3. Дрожащая Звезда, заряд соперника глубже залпа — залп только кормит
  { const r = zalp(P, Pr, -K.zaryad_max), S0 = pole(P), k = Math.ceil(Math.floor(S0.doma.find(x => x.vlad === 1 && x.tip !== 'hq').n) * P.posyl.dolya); if (k < K.zaryad_max) nado(!r.s.sverhnovaya, `залп при чужом заряде −${K.zaryad_max} взорвал Звезду (искр в залпе ${k})`); }
  // 4. Залп ушёл в тихую Звезду, а пока летел, она стала спелой — взрыва нет: решает миг выстрела
  { const r = zalp(P, 5, 0, Pr); nado(!r.s.sverhnovaya, `залп, пущенный в тихую Звезду, взорвал её (взрывов ${r.s.sverhnovaya})`); }
  return bed; }

// А. Правило на настоящих числах
const P = cfg(true); ok(P.svob.sverhnovaya.vkl, 'галочка sv_sverhnovaya не включила режим');
{ const S = pole(P), c = zv(S); ok(!!c && c.x === 0 && c.y === 0 && c.vlad === 0, 'Звезда не встала в середину'); }
const bed = pravilo(P); for (const b of bed) ok(false, b); ok(!bed.length, 'правило Звезды');
// Б. Галочка выключена — бой как без режима (соперник ходит сам, 40 с, все планеты совпадают)
const boj = (P, seed, t = 40, ruka = false) => { const S = novayaPartiya(P, seed); let tt = 1; for (let i = 0; i < t * 30 && !S.itog; i++) { shag(S, P, 1 / 30); if (ruka && (tt -= 1 / 30) <= 0) { tt = 1; const h = UM.hod(S, P, 1); if (h) UM.sdelat(S, P, h); } S.sob.length = 0; } return JSON.stringify({ t: +S.t.toFixed(2), itog: S.itog, d: S.doma.map(d => [d.tip, d.vlad, Math.round(d.n * 10)]) }); };
{ const Pv = cfg(false), Pb = cfg(false, P => { delete P.svob.sverhnovaya; }); let raz = 0; for (const s of [3, 5, 8]) if (boj(Pv, s) !== boj(Pb, s)) raz++; ok(!raz, `галочка выключена, а бой разошёлся с боем без режима в ${raz} из 3`); }
// В. Одно семя — один итог (обе руки — ум, режим включён)
let vzryvov = 0; { let raz = 0; for (const s of [3, 5, 8]) { const a = boj(P, s, 90, true), b = boj(P, s, 90, true); if (a !== b) raz++; } ok(!raz, `режим включён: одно семя дало разный итог в ${raz} из 3`);
  for (const s of [3, 5, 8, 13]) { const S = novayaPartiya(P, s); let tt = 1; for (let i = 0; i < 90 * 30 && !S.itog; i++) { shag(S, P, 1 / 30); if ((tt -= 1 / 30) <= 0) { tt = 1; const h = UM.hod(S, P, 1); if (h) UM.sdelat(S, P, h); } for (const e of S.sob) if (e.tip === 'sverhnovaya') vzryvov++; S.sob.length = 0; } }
  ok(vzryvov > 0, 'за 4 боя ума против ума Звезда не взорвалась ни разу: ум режима не играет'); }
// Г. Вид: Звезда рисуется роем искр. vidBedy — список бед вида на числах K (самопроверка — на сломанных числах).
const CV = [0xffffff, 0x2ee6ff, 0xff3d8b], BELYJ = 0xffffff, list = () => ({ position: { set() {} }, scale: { setScalar() {} }, material: { color: new THREE.Color(), opacity: 1 }, visible: true });
const vidV = () => ({ metka: { style: { display: '' } }, znak: list(), zona: list(), takt: list(), luch: list(), obod: list(), disk: list(), oreol: list(), kolco: list(), tolchok: 0 });
const PL = 0.74 + 60 * 0.0045, PL_HQ = 0.98 + 60 * 0.0045, PL20 = 0.74 + 20 * 0.0045; let rvPasp = ''; // радиус самой большой планеты и Ядра (60 искр) — main.js → radius()
function vidBedy(K) { const bed = [], nado = (u, t) => { if (!u) bed.push(t); }, blesk = [], G = sozdatVid({ THREE, CV, BELYJ, ZOLOTO: 0xffd34d, kolco() {}, vzryv() {}, zvuk() {}, tryaska() {}, iskra() {}, blesk: c => blesk.push(c) }, K), R = G.roj, S = { t: 10 }, k = K.vid.roj.na_massu;
  const kadr = (m, q, chas = 1, v = vidV()) => { G.telo(S, { x: 0, y: 0, m, q, gaz: -1 }, v, chas, 1 / 60, false); return v; };
  const tochki = () => R.t.slice(0, R.n), dal = o => Math.hypot(o.x, o.y), Rv = m => { const a = []; for (let c = 0; c < 6; c += 0.37) { kadr(m, 0, c); const d = tochki().map(dal).sort((p, q) => p - q); a.push(d[Math.floor(d.length * 0.8)]); } return a.reduce((p, q) => p + q, 0) / a.length; }, blizhe = (c, hex) => { const a = new THREE.Color(hex); return Math.hypot(c.r / (c.r + c.g + c.b) - a.r / (a.r + a.g + a.b), c.g / (c.r + c.g + c.b) - a.g / (a.r + a.g + a.b)); };
  const cvetnyh = s => tochki().filter(o => { const c = o.c, mx = Math.max(c.r, c.g, c.b); return (mx - Math.min(c.r, c.g, c.b)) / mx > 0.4 && blizhe(c, CV[s]) < blizhe(c, CV[3 - s]); }).length; // цветная — насыщенная (белые искры узла лишь чуть тонированы зарядом)
  { const v = kadr(20, 4); nado(R.n === 20 * k, `масса 20 — искр в рое ${R.n} (нужно ${20 * k})`); nado(cvetnyh(1) === 4 * k && cvetnyh(2) === 0, `заряд +4 — цвета стороны 1 искр ${cvetnyh(1)}, стороны 2 ${cvetnyh(2)} (нужно ${4 * k} и 0)`);
    nado(v.disk.material.opacity === 0 && v.obod.material.opacity === 0 && !v.luch.visible && !v.znak.visible, 'у Звезды видны листы планеты (диск, обод, луч, знак): это кнопка, а не звезда'); nado(v.oreol.material.opacity >= 0.5, 'нет сияния вокруг ядра роя'); const ya = tochki().filter(o => dal(o) < Rv(20) * 0.3).length; nado(ya >= R.n * 0.3, `ядро не гуще: в середине (0,3 радиуса роя) ${ya} искр из ${R.n}`); nado(tochki().every(o => o.f >= 0.6), 'искры роя — чёрточки (forma < 0,6): по кругу они складываются в пунктир'); }
  kadr(10, -2); nado(cvetnyh(2) === 2 * k && cvetnyh(1) === 0, `заряд −2 — цвета стороны 2 искр ${cvetnyh(2)}`); kadr(10, 0); nado(!cvetnyh(1) && !cvetnyh(2), 'ничья Звезда (заряд 0) — в рое есть цветные искры');
  const sred = m => { let s = 0, k = 0; for (let c = 0; c < 6; c += 0.37) { kadr(m, 0, c); for (const o of tochki()) { s += dal(o); k++; } } return s / k; }; const r3 = sred(3), r29 = sred(29); nado(r29 > r3 * 1.25, `рой не растёт с массой: средний радиус ${r3.toFixed(2)} → ${r29.toFixed(2)}`);
  // Рой — главное тело поля (проверка кадров 2, 18.12: «размером с планету»): видимый радиус роя (80 % искр ближе) с первых искр не меньше 1,5 планеты с 60 искрами, дрожащий — больше Ядра с 60,
  // спелый — не меньше 2,2 ничьей планеты середины (20 искр). И рой не ложится на планеты: 95 % искр спелой дрожащей Звезды (на гребне пульса тоже) ближе края планеты, что отошла на svobodno
  for (const m of [K.predel / 6, K.predel / 3, K.zapal * K.predel, K.predel]) { const rv = Rv(m), pl = m >= K.zapal * K.predel ? PL_HQ : 1.5 * PL; nado(rv >= pl, `масса ${m}: рой ${rv.toFixed(2)} клетки меньше ${m >= K.zapal * K.predel ? 'Ядра' : '1,5 планеты'} ${pl.toFixed(2)}`); }
  { const rv = Rv(K.predel); nado(rv >= 2.2 * PL20, `спелая Звезда: рой ${rv.toFixed(2)} клетки меньше 2,2 планеты середины ${(2.2 * PL20).toFixed(2)}`); let p95 = 0; for (let c = 0; c < 6; c += 0.05) { kadr(K.predel, 0, c); const d = tochki().map(dal).sort((p, q) => p - q); p95 = Math.max(p95, d[Math.floor(d.length * 0.95)]); } nado(p95 <= K.svobodno - PL20, `рой ложится на планеты: 95 % искр до ${p95.toFixed(2)} клетки, край ближней планеты ${(K.svobodno - PL20).toFixed(2)}`); }
  if (!rvPasp) rvPasp = [K.predel / 3, K.predel].map(m => Rv(m).toFixed(2)).join('→');
  { const sl = []; for (let c = 0; c < 6; c += 0.1) { kadr(25, 0, c); sl.push(tochki().map(dal)); } const kol = i => { const a = sl.map(x => x[i]), m = a.reduce((p, q) => p + q, 0) / a.length; return Math.sqrt(a.reduce((p, q) => p + (q - m) ** 2, 0) / a.length) / m; }; let rovnyh = 0; for (let i = 0; i < 25; i++) if (kol(i) < 0.05) rovnyh++; nado(rovnyh <= 2, `ровных орбит (радиус искры почти не меняется) ${rovnyh} из 25 — это «спутники»`); }
  kadr(K.predel, 6); const n = R.n, v0 = vidV(); G.sobytie({ tip: 'sverhnovaya', vlad: 1, x: 0, y: 1, ux: 0, uy: 1 }, null, v0); const do0 = tochki().map(o => ({ x: o.x, y: o.y }));
  const gaz = t => G.telo({ t }, { x: 0, y: 0, m: 0, q: 0, gaz: K.pauza_s }, v0, 1, 1 / 60, false); gaz(0.15); const sd = tochki().map((o, i) => ({ dx: o.x - do0[i].x, dy: o.y - do0[i].y }));
  nado(sd.length === n && sd.every(w => w.dy > 0.9 * Math.hypot(w.dx, w.dy) && w.dy > 0.3), `взрыв: летит искр роя ${sd.length} из ${n}, не все по прямой залпа`); nado(blesk[0] === CV[1] && tochki().every(o => blizhe(o.c, CV[1]) < blizhe(o.c, CV[2])), 'взрыв не цвета стрелка (вспышка экрана и искры роя)'); nado(v0.oreol.material.opacity > 0.9, 'нет вспышки ядра в миг взрыва');
  G.telo({ t: 3 }, { x: 0, y: 0, m: 0, q: 0, gaz: 6 }, vidV(), 1, 1 / 60, false); nado(R.n === 0, `в газе (3 с до новой Звезды) в рое ${R.n} искр`);
  return bed; }
// Камни середины: сдвинутые к краю Звезды, они висели на оси серыми «спутниками» (кадры 18.12) — Звезда их сжигает; дальние камни и кольца-орбиты целы.
{ const Dk = JSON.parse(JSON.stringify(P)), S = { doma: [], kamni: [{ cx: 0.07, cy: 1.9, r: 0.45 }, { cx: -0.07, cy: -1.9, r: 0.45 }, { cx: 3, cy: 3.5, r: 0.45 }, { cx: 0, cy: 0, R: 3, f: 0, w: 0.3, r: 0.4 }] }; sn(Dk).postavit(S, Dk); ok(S.kamni.length === 2 && !S.kamni.some(k => !k.R && Math.hypot(k.cx, k.cy) < Dk.svob.sverhnovaya.svobodno + k.r), `камни у Звезды остались «спутниками»: ${JSON.stringify(S.kamni)}`); }
// Поле режима: ничьи планеты середины отходят парой с зеркальной на свободное место — рой на них не ложится, соседей не давят, в поле, зеркало цело (40 семян)
let PL_OT = ''; { const Pb = cfg(false), Kz = P.svob.sverhnovaya, rad = d => (d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045; let kraj = 9, para = 9, x = 0, zerk = 0, sdv = 0;
  for (let s = 1; s <= 40; s++) { const S = novayaPartiya(P, s), B = novayaPartiya(Pb, s), D = S.doma.filter(d => d.tip !== 'zvezda'); sdv += D.filter((d, i) => d.x !== B.doma[d.id].x).length;
    for (const d of D) { if (d.tip !== 'hq') kraj = Math.min(kraj, Math.hypot(d.x, d.y) - rad(d)); x = Math.max(x, Math.abs(d.x) + rad(d)); if (!D.some(o => Math.abs(o.x + d.x) < 1e-6 && Math.abs(o.y + d.y) < 1e-6)) zerk++; for (const o of D) if (o !== d) para = Math.min(para, Math.hypot(o.x - d.x, o.y - d.y) - rad(o) - rad(d)); } }
  PL_OT = kraj.toFixed(2); ok(sdv > 0, 'самопроверка поля: ни одна планета не отошла'); ok(kraj >= Kz.svobodno - PL20 - 0.05, `ничья планета ближе к Звезде: край ${kraj.toFixed(2)} клетки`); ok(para > 0, `отошедшие планеты легли друг на друга (зазор ${para.toFixed(2)})`); ok(x <= P.pole.shir / 2, `планета за краем поля (${x.toFixed(2)})`); ok(!zerk, `зеркало поля разбито у ${zerk} планет`); }
const VID = readFileSync(new URL('./sverhnovaya_vid.js', import.meta.url), 'utf8'), MAIN = readFileSync(new URL('./main.js', import.meta.url), 'utf8');
{ const b = vidBedy(P.svob.sverhnovaya); for (const x of b) ok(false, 'вид: ' + x); ok(!b.length, 'вид Звезды роем');
  ok(!/holst\(|krug\(|getContext|new GS\.THREE\.(Mesh|Sprite|Texture|CanvasTexture)|list\(/.test(VID), 'sverhnovaya_vid.js рисует новые картинки (холст, лист, сетку): рой — только искры пачки');
  ok(/snR\.t\[i\][\s\S]{0,200}voinI\.setMatrixAt/.test(MAIN), 'main.js не кладёт искры роя в пачку искр (новый вызов рисования?)'); ok(MAIN.includes("((d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045)"), 'main.js → radius() планеты изменился: поправь PL в стороже');
  ok(/for \(const d of S\.doma\) \{ if \(d\.tip === 'zvezda'\) continue;/.test(readFileSync(new URL('./set.js', import.meta.url), 'utf8')), 'set.js растит отростки у Звезды: рой с шипами читается миной, не звездой'); }
// Д. Вдвоём: галочка с меткой vdvoem едет другу; друг получил снимок хозяина (JSON, как onlajn.js → snimok) и дальше считает сам — Звезда та же; у друга заряд и струя взрыва повёрнуты.
const ONL = readFileSync(new URL('./onlajn.js', import.meta.url), 'utf8'), rngS = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return S; };
const otp = S => S.doma.map(d => d.vlad + ':' + Math.floor(d.n) + (d.tip === 'zvezda' ? ':' + Math.floor(d.m) + ':' + d.q : '')).join(' ');
function dvoe(P, seed, snimok = S => JSON.parse(JSON.stringify(S, (k, v) => k === 'sob' ? undefined : v))) { const A = rngS(Object.assign(novayaPartiya(P, seed), { rs: seed })); let B = null, raz = 0, vz = [0, 0];
  for (let i = 0; i < 70 * 30 && !A.itog; i++) { for (const [S, j] of [[A, 0], [B, 1]]) { if (!S) continue; if (i % 30 === 0) for (const k of [1, 2]) { const h = UM.hod(S, P, k); if (h) UM.sdelat(S, P, h); } shag(S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'sverhnovaya') vz[j]++; S.sob.length = 0; }
    if (i === 20 * 30) { B = rngS(snimok(A)); B.sob = []; vz[1] = 0; vz[0] = 0; } if (B && i % 30 === 0 && otp(A) !== otp(B)) raz++; } return { raz, vz }; }
{ ok(RAW.opyty.some(o => o.k === 'sv_sverhnovaya' && o.vdvoem), 'у галочки sv_sverhnovaya нет метки vdvoem: другу она не едет (onlajn.js → zkProv), друг считает без Звезды');
  let raz = 0, vz = 0; for (const s of [3, 5, 8]) { const r = dvoe(P, s); raz += r.raz + (r.vz[0] !== r.vz[1]); vz += r.vz[0]; } ok(!raz, `два телефона после снимка разошлись в Звезде или поле ${raz} раз`);
  let sl = { raz: 0 }; for (const sd of [5, 3, 8, 13, 21]) if (!sl.raz) sl = dvoe(P, sd, S => { const k = JSON.parse(JSON.stringify(S, (k, v) => k === 'sob' ? undefined : v)); for (const d of k.doma) if (d.tip === 'zvezda') d.q = 0; return k; }); ok(sl.raz > 0, 'самопроверка: снимок без заряда Звезды не дал расхождения');
  ok(/d\.tip === 'zvezda' \? ':' \+ Math\.floor\(d\.m\) \+ ':' \+ d\.q/.test(ONL), 'onlajn.js → otp не сверяет массу и заряд Звезды');
  ok(/g && a\.tip === 'zvezda' \? \{ q: -a\.q \}/.test(ONL) && /q\.tip === 'sverhnovaya'\) \{ q\.ux = -q\.ux; q\.uy = -q\.uy;/.test(ONL), 'onlajn.js: у друга заряд Звезды или струя взрыва не повёрнуты');
  console.log(`  вдвоём: 3 боя по 70 с, снимок на 20 с, взрывов у хозяина ${vz}, расхождений ${raz}, самопроверка расхождений ${sl.raz}`); }
// Самопроверка: правило «взрыв от любой искры спелой Звезды» (zapal 0) и «взрыв без заряда» обязаны покраснеть
const sl1 = pravilo(cfg(true, P => { P.svob.sverhnovaya = { ...P.svob.sverhnovaya, zapal: 0 }; })), sl2 = pravilo(cfg(true, P => { P.svob.sverhnovaya = { ...P.svob.sverhnovaya, zapal: 2 }; }));
ok(sl1.length > 0, 'самопроверка: сломанное правило (взрыв от залпа в тихую Звезду) не дало красного'); { const Kn = P.svob.sverhnovaya, sl3 = vidBedy({ ...Kn, vid: { ...Kn.vid, roj: { ...Kn.vid.roj, r: [0.9, 0.9], vrash: 0, yadro: 1 } } }); ok(sl3.length > 0, 'самопроверка: рой, что не сжимается и стоит на ровных кругах, не дал красного'); } ok(sl2.length > 0, 'самопроверка: Звезда, что не дрожит никогда (zapal 2), не дала красного');
console.log(`ПАСПОРТ: заказано 4 залпа на поле-образце, вид роя (массы 3–30, заряд ±, взрыв, газ; рой ${rvPasp} клетки при планете ${PL.toFixed(2)}, ближняя планета от ${PL_OT}), 3 боя вдвоём со снимком, 3 боя без режима × 2, 3 боя с режимом × 2 (до 90 с), 4 боя ума против ума; вышло: взрывов в боях ${vzryvov}, самопроверка красных ${sl1.length} и ${sl2.length}`);
if (oshibok) { console.log(`svob_sverhnovaya: ПРОВАЛ, ${oshibok} из ${shagov}`); process.exit(1); }
console.log(`svob_sverhnovaya: ок, проверок ${shagov}`);
