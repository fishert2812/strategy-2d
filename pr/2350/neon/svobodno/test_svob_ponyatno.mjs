// Сторож «законы понятны без слов» (design/neon_svobodno/ponyatno_2212/ariz_ponyatno.md). Без браузера, секунды.
// 1. «Клещи» до выстрела не врут: обещанное «во сколько раз тяжелее» (pricel_yadra.js → kleshchi) сходится с настоящим боем (sim.js) при разных углах и опозданиях; нет пар в бою — нет и обещания.
// 2. Цель под прицелом сжата по оси ударов, отпустили — ровно круглая. 3. Камень «Мести» выходит из Ядра хозяина, летит к месту касания, от искры раздувается и встаёт в свой размер.
// Самопроверка: прогноз, который не смотрит на угол и на время, обязан дать красное. node proby/neon/svobodno/test_svob_ponyatno.mjs
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, luch, zalpS } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { zalpPo, kleshchi } from './pricel_yadra.js';
import { sozdat } from './vecher.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), G = RAW.svob.vid.bronya.pricel, IGLA = RAW.svob.fokus.igla, C = RAW.svob.vecher.vid;
let oshibok = 0, shagov = 0; const ok = (u, t) => { shagov++; if (!u) { oshibok++; console.log('  ПРОВАЛ: ' + t); } };
const cfg = vkl => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, { sv_tetiva: 'vykl', sv_kleshchi: vkl ? 'vkl' : 'vykl' }, null)); if (P.rezh) P.rezh.vkl = false; for (const k of ['rozhd', 'chervo', 'cep', 'kombo', 'veter']) delete P[k]; return P; };
const UR = { doma: [[0, -3.4, 'korzina', 3, 0, 0], [0, 2.4, 'korzina', 14, 0, 0]] };
// Цель посередине, моя А слева, моя Б под углом ug вокруг цели; Б стреляет на zad секунд позже. Обещание снимаем в миг жеста Б; урон — по бою с законом и без него.
function boj(P, ug, zad, obman) { const S = novayaPartiya({ ...P, ur: UR }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; const [A, , B, T] = S.doma, u = ug * Math.PI / 180, tk = { x: 0, y: 0, cel: -1, rb: IGLA };
  for (const d of S.doma) if (d !== T && d !== A && d !== B) { d.x = 4.2; d.y = 7; } Object.assign(T, { x: 0, y: 0, vlad: 0, n: 200 }); Object.assign(A, { x: -3, y: 0, n: 30 }); Object.assign(B, { x: -3 * Math.cos(u), y: 3 * Math.sin(u), n: 30, vlad: 1 });
  const z = d => zalpPo(S, P, d, T, luch(S, P, d, 0, 0, -1), zalpS(S, P, d), IGLA, G), idti = s => { for (let i = 0; i < Math.round(s * 30); i++) { shag(S, P, 1 / 30); S.sob.length = 0; } }; let ob, n;
  if (zad) { poslat(S, P, A.id, -1, false, tk); idti(zad); ob = kleshchi(S, P, T, [z(B)]); n = zalpS(S, P, B); } else { ob = kleshchi(S, P, T, [z(A), z(B)]); n = zalpS(S, P, A) + zalpS(S, P, B); poslat(S, P, A.id, -1, false, tk); }
  if (obman) ob = { g: 1, a: 0, k: 2 }; poslat(S, P, B.id, -1, false, tk); idti(6); return { ob, n, uron: 200 - T.n }; }
const sverka = obman => { const Pk = cfg(true), P0 = cfg(false), r = []; for (const [ug, zad] of [[180, 0], [120, 0], [80, 0], [25, 0], [180, 0.35], [180, 2.5]]) { const a = boj(Pk, ug, zad, obman), b = boj(P0, ug, zad), prib = (a.uron - b.uron) / a.n, ob = a.ob ? a.ob.k - 1 : 0; r.push({ ug, zad, ob, prib, a: a.ob && a.ob.a }); } return r; }, plohie = r => r.filter(q => Math.abs(q.ob - q.prib) > 0.3 || q.ob > 0 !== q.prib > 0.02);
const R = sverka(); console.log('  угол/опоздание: обещано → вышло на искру: ' + R.map(q => `${q.ug}°/${q.zad} с: +${q.ob.toFixed(2)} → +${q.prib.toFixed(2)}`).join('; '));
ok(!plohie(R).length, 'обещание «Клещей» под прицелом разошлось с боем: ' + JSON.stringify(plohie(R))); ok(R[0].ob > R[1].ob && R[1].ob > R[2].ob && R[2].ob > 0 && R[3].ob === 0 && R[5].ob === 0, 'шире угол — сильнее; малый угол и опоздание не обещают ничего');
ok(Math.abs(Math.sin(R[0].a)) < 1e-6, `ось сжатия — линия ударов (${R[0].a})`); ok(kleshchi({ doma: [], voiny: [] }, cfg(false), { id: 0 }, []) === null, 'без закона обещания нет');
ok(plohie(sverka(true)).length >= 2, 'самопроверка: прогноз, слепой к углу и времени, не пойман');
// вид: часы подаёт проверка
const list = () => ({ scale: { x: 2, y: 2, setScalar(v) { this.x = this.y = v; } }, position: { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } }, rotation: { z: 0 }, visible: true });
const T3 = { BufferGeometry: class { setAttribute() {} dispose() {} }, Float32BufferAttribute: class {}, MeshBasicMaterial: class { constructor() { this.color = { setHex() {} }; } dispose() {} }, Mesh: class { constructor() { Object.assign(this, list()); } } };
const hq = { id: 0, x: 0, y: -5, vlad: 1 }, sosed = { id: 1, x: 0, y: -3.2, vlad: 0 }, V = sozdat({ V: () => RAW.svob.vecher, yadro: v => v === 1 ? hq : { x: 0, y: 5 } }, { THREE: T3, mem: { getItem: () => null, setItem() {} }, prof: '', chas: () => 0 });
{ const v = { oreol: list(), disk: list(), obod: list() }, d = { id: 4, vlad: 2 }, kadr = t => { for (const m of [v.oreol, v.disk, v.obod]) m.scale.x = m.scale.y = 2; V.forma(v, d, t, t); }; let mn = 9; for (let t = 1; t < 2; t += 1 / 60) { V.pricel(4, { g: 1, a: 0.5, k: 2 }); kadr(t); mn = Math.min(mn, v.obod.scale.x); } const os = v.obod.rotation.z;
  for (let t = 2; t < 2.6; t += 1 / 60) kadr(t); ok(mn < 1.6 && mn > 1.1 && os === 0.5 && v.obod.scale.x === 2 && v.obod.scale.y === 2 && v.obod.rotation.z === 0, `цель под прицелом сжата (${mn.toFixed(2)} из 2, ось ${os}), отпустили — круглая (${v.obod.scale.x})`); }
{ const scena = new Set(), o = { scene: { add: m => scena.add(m), remove: m => scena.delete(m) }, hq, doma: [hq, sosed], rad: () => 0.7, hex: 1, r: 0.5, s: RAW.svob.mest.s }, ot = m => Math.hypot(m.position.x - hq.x, m.position.y - hq.y); const m0 = V.vRuke({ ...o, t: 0 }), d0 = ot(m0), m1 = V.vRuke({ ...o, t: 2 }), d1 = ot(m1), k1 = Math.hypot(m1.position.x - sosed.x, m1.position.y - sosed.y), gde = { ...m1.position };
  ok(d0 < 0.05 && d1 > 1.2 && k1 > 0.7 + 0.5 && scena.size === 1, `камень вышел из Ядра (${d0.toFixed(2)} → ${d1.toFixed(2)}) и не лёг на соседа (${k1.toFixed(2)})`); ok(ot(V.vRuke({ ...o, t: o.s })) < 0.05, 'срок вышел — камень вернулся в Ядро'); V.vRuke({ ...o, t: 2 });
  const q = { k: { cx: 2, cy: 1, r: 0.5, mest: 1 }, m: [list(), list(), list()] }; V.kamen(q, 1); V.sob({ tip: 'mest', chto: 'kamen', x: 2, y: 1, vlad: 1 }); ok(!m1.visible, 'коснулся — камень ушёл из руки'); q.m[0].position.set(2, 1); V.kamenKadr(q, 10); const n = { ...q.m[0].position }; let bum = 0; for (let t = 10; t < 11.2; t += 0.02) { q.m[0].position.set(2, 1); if (V.kamenKadr(q, t)) bum++; }
  ok(Math.hypot(n.x - gde.x, n.y - gde.y) < 0.3 && bum === 1 && q.m[0].scale.x === 1, `камень летит из руки (${n.x.toFixed(1)};${n.y.toFixed(1)}), один удар о поле, свой размер ${q.m[0].scale.x}`);
  V.sob({ tip: 'kamen', x: 2, y: 1.5, vlad: 2 }); let mx = 0; for (let t = 12; t < 13; t += 0.02) { q.m[0].position.set(2, 1); V.kamenKadr(q, t); mx = Math.max(mx, q.m[0].scale.x); } ok(mx > 1.1 && q.m[0].scale.x === 1, `искра разбилась — камень раздулся (${mx.toFixed(2)}) и вернулся в размер`); V.nachalo(null); ok(scena.size === 0, 'новый бой — камня в руке нет'); }
console.log(`ПАСПОРТ: заказано 6 положений «Клещей» с законом и без, вид прицела и камня; вышло проверок ${shagov}`); console.log(oshibok ? `svob_ponyatno: ПРОВАЛОВ ${oshibok}` : 'svob_ponyatno: ок'); process.exit(oshibok ? 1 : 0);
