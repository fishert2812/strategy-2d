// Сторож авторских полей похода «Свободный выстрел» (urovni.json и urovni_k.json → sv; собирает design/neon_svobodno/polya/sobrat_sv.mjs).
// node proby/neon/svobodno/test_svob_polya.mjs — без браузера, секунды. Партия уровня собирается как в main.js: закон сектора, узел-урок, vUroven, novayaPartiya.
// Проверки: у всех 80 уровней есть sv (блок 1 — можно явное sv: null); камни и порталы в партии — те, что задал автор; не задевают планеты (зазоры recepty_sv.json от видимого края) и друг друга;
// поле зеркально (x, y) → (−x, −y); реванш даёт то же поле; первая планета берётся прямо; свободная игра — по-прежнему случай. Ни один камень (и круг камня) не ближе ot_yadra (recepty_sv.json) к центру Ядра. Самопроверка: камень на планете, камень в 1 клетке от Ядра и сломанное зеркало дают красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, svAvtor, rPop, vidno, luch } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as BL from './blok.js';
import * as UR from './urovni.js';
import { vkl } from './test_pom_galki.mjs';
import { sopernik, nastroit, sektor, rostSektora, chervoUzla, urokUzla, hozyain, stol } from './lestnica.js';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), RAW = J('neon.json'), PR = RAW.svob.portal.r;
// Зазоры от видимого края планеты (rPop) до края камня и портала — те же числа, что у генератора (recepty_sv.json → obshchee). Ноль и меньше — красное: камень не прячется под планетой и не касается её края.
const OB = JSON.parse(readFileSync(new URL('../../../design/neon_svobodno/polya/recepty_sv.json', import.meta.url))).obshchee, ZK = OB.zazor_kamen_planeta, ZP = OB.zazor_portal_planeta, ZAZOR = OB.zazor_kamni, OY = OB.ot_yadra;
if (!(ZK > 0 && ZP > 0 && ZAZOR > 0 && OY >= 2)) { console.log('svob_polya: ПРОВАЛ — в recepty_sv.json нет положительных зазоров (zazor_kamen_planeta, zazor_portal_planeta, zazor_kamni) или ot_yadra < 2'); process.exit(1); }
const MESTA = [...Array.from({ length: 75 }, (_, i) => ({ blok: Math.floor(i / 5) + 1, uroven: i % 5, proigr: 0, vBloke: 0, boss: 0 })), ...[1, 2, 3, 4, 5].map(b => ({ blok: 3 * b + 1, uroven: 0, proigr: 0, vBloke: 0, boss: b }))];
const kl = b => b.boss ? 'с' + b.boss : b.blok + '.' + (b.uroven + 1);
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; if (oshibok < 25) console.log('  ПРОВАЛ: ' + chto); } return usl; };
// Партия уровня как в main.js (без «Мерки»: она меняет только числа, не места).
function partiya(U, blk, v, seed = BL.semya(blk)) { const st = BL.stupen(blk), sop = { ...sopernik(RAW.lestnica, RAW.soperniki.spisok, st), boss: !!blk.boss }, zk = stol(RAW, { stol: 1, put: 1, lestnica: 1, sektora: 1 }, {}, sop, {});
  const P = primenit(RAW, vybrat(RAW.opyty, {}, zk)); if (P.rezh) P.rezh.vkl = false; const ur = nastroit(P, sop); rostSektora(P, sektor(P.sektora, st)); chervoUzla(P, st);
  if (!(blk.boss || blk.uroven > 0)) urokUzla(P, st); if (zk && !P.urok) hozyain(P, zk); UR.vUroven(P, RAW, U, UR.uroven(U, blk, v), blk, 0); return { S: novayaPartiya(P, seed, ur), P }; }
// Красное, если камень или портал задевает планету или другой камень / портал. Вернёт список бед.
export function bedy(S, P) { const out = [], do_ = (k, x, y) => k.R ? Math.abs(Math.hypot(x - k.cx, y - k.cy) - k.R) : Math.hypot(x - k.cx, y - k.cy), K = S.kamni || [], T = S.portaly || [];
  for (const k of K) for (const d of S.doma) if (do_(k, d.x, d.y) < rPop(P, d) + k.r + ZK - 1e-6) out.push(`камень у планеты ${d.tip} (${d.x}, ${d.y})`);
  for (const k of K) for (const d of S.doma) if (d.tip === 'hq' && do_(k, d.x, d.y) < OY - 1e-6) out.push(`камень перед Ядром (${d.x}, ${d.y}): ближе ${OY} клетки`); // ot_yadra: камень (и его круг) перед своим Ядром гасит первые залпы
  for (const p of T) for (const d of S.doma) if (Math.hypot(p.x - d.x, p.y - d.y) < rPop(P, d) + PR + ZP - 1e-6) out.push(`портал у планеты ${d.tip} (${d.x}, ${d.y})`);
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j]; if (!a.R && !b.R ? Math.hypot(a.cx - b.cx, a.cy - b.cy) < a.r + b.r + ZAZOR : !a.R || !b.R ? do_(a.R ? a : b, (a.R ? b : a).cx, (a.R ? b : a).cy) < a.r + b.r + ZAZOR : false) out.push('камни задевают друг друга'); }
  for (let t = 0; t < 30; t += 0.25) for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j]; if (!a.R || !b.R) continue; const pa = [a.cx + a.R * Math.cos(a.f + a.w * t), a.cy + a.R * Math.sin(a.f + a.w * t)], pb = [b.cx + b.R * Math.cos(b.f + b.w * t), b.cy + b.R * Math.sin(b.f + b.w * t)]; if (Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) < a.r + b.r) { out.push('камни на кругах сталкиваются'); t = 99; break; } }
  if (T.length > 2 * P.svob.vid.portal.length) out.push('пар порталов больше, чем цветов');
  for (let i = 0; i < T.length; i++) { for (let j = i + 1; j < T.length; j++) if (Math.hypot(T[i].x - T[j].x, T[i].y - T[j].y) < 2 * PR) out.push('порталы налезают'); for (const k of K) if (do_(k, T[i].x, T[i].y) < k.r + PR) out.push('камень на портале'); }
  return out; }
// Ворота стража: камни ходят только вокруг Ядра соперника и не задевают ни одной планеты.
let vorot = 0; export function vorotaBedy(S, P, VR) { const h = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), out = []; if (VR.some(k => !h || k.cx !== h.x || k.cy !== h.y)) out.push('ворота стоят не вокруг Ядра соперника');
  for (const k of VR) for (const d of S.doma) if (Math.abs(Math.hypot(d.x - k.cx, d.y - k.cy) - k.R) < rPop(P, d) + k.r) out.push(`ворота задевают планету ${d.tip} (${d.x}, ${d.y})`); return out; }
// Зеркало: каждому камню и порталу есть пара в (−x, −y); пара портала переходит в пару.
export function zerkalno(S) { const K = S.kamni || [], T = S.portaly || [], blizko = (a, b) => Math.abs(a - b) < 1e-6, ug = (a, b) => blizko(Math.cos(a), Math.cos(b)) && blizko(Math.sin(a), Math.sin(b));
  const kz = k => K.some(m => blizko(m.cx, -k.cx) && blizko(m.cy, -k.cy) && blizko(m.r, k.r) && (!k.R ? !m.R : blizko(m.R, k.R) && blizko(m.w, k.w) && ug(m.f, k.f + Math.PI)));
  const iz = p => T.findIndex(q => blizko(q.x, -p.x) && blizko(q.y, -p.y));
  return K.every(kz) && T.every(p => { const i = iz(p); return i >= 0 && iz(T[p.para]) === T[i].para; }); }
const sled = S => JSON.stringify({ k: S.kamni || [], p: (S.portaly || []).map(({ hod, ...q }) => q) /* hod считает сама партия (vertushka.js), автор его не пишет */, z: S.zerkala || [] });
// Зеркала краёв (neon.json → svob.zerkala): внутри поля по y, y0 < y1, длина не меньше 1,5 клетки; у каждого есть пара (s, y) → (−s, −y). Вернёт список бед.
const OTSKOK = ['valun', 'rikoshet', 'zerkalo']; // мотивы, чей путь идёт отскоком от зеркала
export function zerkalaBedy(Z, V) { const out = [], bl = (a, b) => Math.abs(a - b) < 1e-6;
  for (const z of Z) { if (!(Math.abs(z.y0) <= V + 1e-6 && Math.abs(z.y1) <= V + 1e-6)) out.push(`зеркало вне поля (${z.y0}; ${z.y1})`); if (!(z.y0 < z.y1)) out.push(`зеркало: y0 не меньше y1 (${z.y0}; ${z.y1})`); else if (z.y1 - z.y0 < 1.5) out.push(`зеркало короче 1,5 клетки (${z.y0}; ${z.y1})`);
    if (!(z.s === 1 || z.s === -1)) out.push('зеркало: s не ±1'); if (!Z.some(q => q.s === -z.s && bl(q.y0, -z.y1) && bl(q.y1, -z.y0))) out.push(`у зеркала (${z.s}; ${z.y0}; ${z.y1}) нет пары по симметрии`); }
  return out; }
// Задуманный путь зеркала (sv.zerkala[].put: откуда, куда, режим владения как у генератора): луч в отражённую точку приходит в цель отскоком, с усилением.
function putZerkala(S, P, z) { const H1 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), H2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), m = z.put.m;
  const doma = S.doma.map(d => ({ ...d, ochered: [], vlad: d === H2 ? 2 : d === H1 ? 1 : m === 'start' ? d.vlad : m === 'svoi' ? 1 : d.y <= 0 ? 1 : 0 })), S2 = { ...S, doma, t: 0 }, naj = xy => doma.find(d => Math.hypot(d.x - xy[0], d.y - xy[1]) < 1e-6);
  const src = naj(z.put.iz), T = naj(z.put.v); if (!src || !T) return false; const q = luch(S2, P, src, ...(z.put.cel || [z.s * P.pole.shir - T.x, T.y])); return /* put.cel — точка прицела, если путь идёт ещё и порталом (бой 2.4 «Выход в спину») */ q.dom === T.id && q.usil > 1; }
let zerkal = 0, sZerk = 0;
const UJ = J('urovni.json');
const V17 = vkl('sv_pravila17'), F17 = J('urovni_17.json'), iz17 = (U, b) => V17 && U === UJ && !!(b.boss ? F17.strazhi[b.boss] : (F17.bloki[b.blok] || {})[b.uroven + 1]) /* причина пустых мест этого файла — в его шапке */; if (V17) UR.nalozhit17(UJ, RAW, F17); // поля похода — те, что видит игрок (main.js при загрузке): с галочкой sv_pravila17 сверху лежат поля 17 декабря
const UK = UR.razvernut(J('urovni_k.json'), 'rovnyj'); let sSv = 0, sNull = 0, pustyh = 0, kamnej = 0, portalov = 0, polej = 0;
// Первая цель поля: от Ядра видна ничья планета; ничьих нет — своя планета или Ядро видят Ядро соперника.
const pervCel = (S, P) => { const H1 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), H2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), nich = S.doma.some(d => d.vlad === 0), t0 = S.t; const da = [0, 2, 4, 6].some(t => { S.t = t; return nich ? S.doma.some(d => d.vlad === 0 && vidno(S, P, H1, d)) : S.doma.some(a => a.vlad === 1 && vidno(S, P, a, H2)); }); S.t = t0; return da; };
for (const [imya, U, vary] of [['urovni.json', UJ, [null]], ['urovni_k.json', UK, ['myagkij', 'rovnyj', 'tugoj']]]) for (const blk of MESTA) {
  const u = UR.uroven(U, blk), k = `${imya} ${kl(blk)}`; if (!ok(u && 'sv' in u, `${k}: нет sv`)) continue; if (!ok(u.sv !== null || blk.blok === 1 && !blk.boss, `${k}: sv: null вне блока 1`)) continue;
  if (U === UJ) { if (u.sv) { sSv++; const F = svAvtor(u.sv); kamnej += F.kamni.length; portalov += F.portaly.length; if (!F.kamni.length && !F.portaly.length) pustyh++; } else sNull++; }
  if (blk.boss) ok('sv2' in u, `${k}: у второго поля стража нет sv2`);
  if (u.sv && !u.sv.kamni.length && !u.sv.portaly.length) ok(!!u.sv.pochemu || iz17(U, blk), `${k}: пустое sv без причины`);
  for (const v of vary) for (const faza of blk.boss ? [0, 1] : [0]) { const b = { ...blk, faza }, { S, P } = partiya(U, b, v), m = `${k}${v ? ' ' + v : ''}${faza ? ' поле 2' : ''}`, uf = UR.uroven(U, b, v); polej++;
    const VR = (S.kamni || []).filter(q => q.strazh), S0 = { ...S, kamni: (S.kamni || []).filter(q => !q.strazh) }; if (VR.length) { vorot++; const VB = vorotaBedy(S, P, VR); ok(blk.boss && !VB.length, `${m}: ${VB[0]}`); } // ворота стража (strazhi.js) — не камни поля: правила поля им не годятся, у них своё
    ok(sled(S0) === sled(svAvtor(uf.sv, P)), `${m}: в партии не поле автора`);
    const ZB = zerkalaBedy(S.zerkala || [], P.pole.vys / 2); ok(!ZB.length, `${m}: ${ZB[0]}`); const mot = uf.sv ? uf.sv.motivy || [] : [];
    if (uf.sv) ok(Array.isArray(uf.sv.zerkala), `${m}: нет явного sv.zerkala (заглушка «оба края целиком»)`);
    ok(mot.some(q => OTSKOK.includes(q)) || !(S.zerkala || []).length, `${m}: зеркала без мотива отскока`);
    if (U === UJ && mot.some(q => OTSKOK.includes(q))) { ok((uf.sv.zerkala || []).length > 0, `${m}: мотив отскока без зеркала`); if (!faza) { sZerk++; zerkal += S.zerkala.length; }
      for (const z of uf.sv.zerkala || []) ok(z.put && putZerkala(S, P, z), `${m}: задуманный путь через зеркало (${z.s}; ${z.y0}; ${z.y1}) не приходит в цель`); }
    const B = bedy(S0, P); ok(!B.length, `${m}: ${B[0]}`);
    ok(zerkalno(S0), `${m}: поле не зеркально`);
    ok(sled(partiya(U, b, v).S) === sled(S) && sled(partiya(U, b, v, 12345).S) === sled(S), `${m}: реванш даёт другое поле`);
    ok(pervCel(S, P), `${m}: от Ядра не видно ни одной ничьей планеты` + (S.doma.some(d => d.vlad === 0) ? '' : ' (ничьих нет — тогда своя планета или Ядро обязаны видеть Ядро соперника)')); } }
// Поле без ничьих планет (бой 1.1 «Последний удар», 18.12): первая цель — Ядро соперника, его обязана видеть своя планета или Ядро. Самопроверка: глыба между ними — красное.
if (V17) ok(vorot === 0, `по правилам 17 декабря ворот у стражей нет, а на полях их ${vorot}`); else { const { S, P } = partiya(UJ, MESTA[75], null), VR = S.kamni.filter(q => q.strazh), D1 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), D0 = S.doma.find(d => d.tip !== 'hq'); ok(vorot >= 8 && VR.length > 0, `ворот у стража 1 нет (полей с воротами ${vorot})`);
  ok(vorotaBedy(S, P, VR.map(k => ({ ...k, cx: D1.x, cy: D1.y }))).length > 0, 'самопроверка: ворота вокруг Ядра игрока не дали красного'); ok(vorotaBedy(S, P, VR.map(k => ({ ...k, R: Math.hypot(D0.x - k.cx, D0.y - k.cy) }))).length > 0, 'самопроверка: ворота сквозь планету не дали красного'); }
if (!V17) /* с галочкой sv_pravila17 бой 1.1 — «Первая нить» с уроком 17 декабря */ { const { S, P } = partiya(UJ, MESTA[0], null); ok(S.doma.filter(d => d.vlad === 0 && Math.abs(d.x) < 1e-6).length >= 2, 'бой 1.1 «Шашлык»: две ничьи планеты на прямой «Ядро — Ядро» (один залп прошивает обе)'); ok(!pervCel({ ...S, kamni: [{ cx: 0, cy: 0, r: 4 }] }, P), 'самопроверка: поле без ничьих планет с глыбой перед Ядром соперника прошло проверку первой цели'); }
// Свободная игра (без уровня): прежняя случайная расстановка — разные семена дают разные поля.
{ const P = primenit(RAW, vybrat(RAW.opyty, {}, null)); delete P.svUr; const a = new Set(); for (let s = 1; s <= 8; s++) a.add(sled(novayaPartiya(P, s))); ok(a.size > 3, 'свободная игра потеряла случайные камни и порталы'); }
// Самопроверка: камень на планете и сломанное зеркало обязаны дать красное.
{ const blk = MESTA.find(b => { const u = UR.uroven(UJ, b); return u && u.sv && u.sv.kamni.length && u.sv.portaly.length; }), u = UR.uroven(UJ, blk), { S, P } = partiya(UJ, blk, null), d = S.doma.find(q => q.tip !== 'hq');
  const S1 = { ...S, kamni: [...S.kamni, { cx: d.x, cy: d.y, r: 0.5 }, { cx: -d.x, cy: -d.y, r: 0.5 }] }; ok(bedy(S1, P).length > 0, 'самопроверка: камень на планете не дал красного');
  const dx = d.x >= 0 ? 1 : -1, S1b = { ...S, kamni: [...S.kamni, { cx: d.x + dx * (rPop(P, d) + 0.3 + ZK / 2), cy: d.y, r: 0.3 }] }; ok(bedy(S1b, P).some(b => b.startsWith('камень у планеты')), 'самопроверка: камень ближе зазора к краю планеты не дал красного');
  const H = S.doma.find(q => q.tip === 'hq' && q.vlad === 1), S1c = { ...S, kamni: [...S.kamni, { cx: H.x, cy: H.y + 1, r: 0.4 }] }; ok(bedy(S1c, P).some(b => b.startsWith('камень перед Ядром')), 'самопроверка: камень в 1 клетке от Ядра не дал красного');
  const S1d = { ...S, kamni: [...S.kamni, { cx: H.x, cy: H.y + 3, r: 0.3, R: 2, f: 0, w: 0.5 }] }; ok(bedy(S1d, P).some(b => b.startsWith('камень перед Ядром')), 'самопроверка: круг камня в 1 клетке от Ядра не дал красного');
  const V = P.pole.vys / 2; ok(zerkalaBedy([{ s: 1, y0: 2, y1: -1 }, { s: -1, y0: 1, y1: -2 }], V).length > 0, 'самопроверка: зеркало с y0 > y1 не дало красного');
  ok(zerkalaBedy([{ s: 1, y0: -1, y1: 1.5 }, { s: -1, y0: -1, y1: 1.5 }], V).length > 0, 'самопроверка: несимметричные зеркала не дали красного');
  ok(zerkalaBedy([{ s: 1, y0: 6.5, y1: 9 }, { s: -1, y0: -9, y1: -6.5 }], V).length > 0, 'самопроверка: зеркало за краем поля не дало красного');
  ok(!zerkalaBedy([{ s: 1, y0: -1, y1: 1.5 }, { s: -1, y0: -1.5, y1: 1 }], V).length, 'самопроверка: верные зеркала дали красное');
  const S2 = { ...S, kamni: S.kamni.map((k, i) => i ? k : { ...k, cx: k.cx + 0.3 }) };
  { const i14 = MESTA.findIndex(b => !b.boss && ((UR.uroven(UJ, b) || {}).sv || {}).zerkala && UR.uroven(UJ, b).sv.zerkala.length && !UR.uroven(UJ, b).sv.zerkala[0].put.cel), b14 = MESTA[i14], u14 = UR.uroven(UJ, b14), z = u14.sv && (u14.sv.zerkala || [])[0]; if (ok(!!z, 'самопроверка: в походе нет боя с зеркалом')) { const bI = b14.blok - 1, uI = b14.uroven; const sdv = { ...u14.sv, zerkala: [{ ...z, y0: z.y0 + 4, y1: z.y1 + 4 }] }, Q = partiya({ ...UJ, bloki: UJ.bloki.map((bl, i) => i !== bI ? bl : { ...bl, urovni: bl.urovni.map((x, j) => j === uI ? { ...x, sv: sdv } : x) }) }, b14, null);
    ok(putZerkala(partiya(UJ, b14, null).S, Q.P, z) && !putZerkala(Q.S, Q.P, sdv.zerkala[0]), 'самопроверка: зеркало боя ' + (b14.blok + '.' + (uI + 1)) + ' не на пути — путь не дал красного'); } } ok(S.kamni.length > 0 && !zerkalno(S2), 'самопроверка: сломанное зеркало не дало красного');
  const S3 = { ...S, portaly: [...S.portaly, { x: S.portaly.length ? S.portaly[0].x : 0, y: 0.01, para: 0, cv: 0 }] }; ok(!zerkalno(S3) || bedy(S3, P).length > 0, 'самопроверка: лишний портал не дал красного'); void u; }
// Закон боя (поле уровня zakon, design/neon_svobodno/ariz_urovni_metodika_1812.md): бой включает свой закон только у себя — у соседнего боя и в общих числах игры (вдвоём, свободная игра) он выключен. Самопроверка: бой без поля zakon закон не включает.
if (V17) { const U0 = J('urovni.json'), z = MESTA.filter(b => !b.boss && (UR.uroven(U0, b) || {}).zakon), P0 = JSON.stringify(RAW.svob); // законов в уровнях 17 декабря не было: и на нынешних полях с законом он молчит
  ok(z.length > 0, 'в urovni.json нет ни одного боя с законом — проверять нечем'); for (const b of z) for (const k of [].concat(UR.uroven(U0, b).zakon)) ok(!(partiya(U0, b, null).P.svob[k] || {}).vkl, `${kl(b)}: по правилам 17 декабря закон боя ${k} обязан молчать`); ok(!MESTA.some(b => (UR.uroven(UJ, b) || {}).zakon && iz17(UJ, b)), 'в полях 17 декабря нашёлся закон боя'); ok(JSON.stringify(RAW.svob) === P0, 'закон боя утёк в общие числа игры (RAW.svob)'); } else
{ const zak = [], P0 = JSON.stringify(RAW.svob); for (const b of MESTA.filter(b => !b.boss)) { const u = UR.uroven(UJ, b); if (!u || !u.zakon) continue; const { P } = partiya(UJ, b, null); for (const k of [].concat(u.zakon)) { zak.push(k); ok(P.svob[k] && P.svob[k].vkl === true, `${kl(b)}: закон боя ${k} не включился`); } }
  ok(zak.length > 0, 'в походе нет ни одного боя с законом (zakon)'); ok(JSON.stringify(RAW.svob) === P0, 'закон боя утёк в общие числа игры (RAW.svob)');
  for (const k of new Set(zak)) { const b = MESTA.find(b => !b.boss && !(UR.uroven(UJ, b) || {}).zakon); ok(!partiya(UJ, b, null).P.svob[k].vkl, `самопроверка: закон ${k} включён и в бою ${kl(b)} без поля zakon`); } }
console.log(`ПАСПОРТ: заказано 80 уровней × 2 файла (urovni.json; urovni_k.json — 3 варианта поля), у стражей оба поля; вышло: полей проверено ${polej}, уровней с sv ${sSv} (из них пустых — места нет: ${pustyh}), sv: null ${sNull}, камней ${kamnej}, порталов ${portalov}, уровней с зеркалами ${sZerk}, зеркал ${zerkal} (urovni.json)`);
if (oshibok) { console.log(`svob_polya: ПРОВАЛ ${oshibok} из ${shagov}`); process.exit(1); }
console.log(`svob_polya: ок, проверок ${shagov}`);
