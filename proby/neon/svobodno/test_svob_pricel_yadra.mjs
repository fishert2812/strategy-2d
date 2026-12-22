// Сторож прицела в чужое Ядро (pricel_yadra.js, neon.json → svob.vid.bronya.pricel, design/neon_svobodno/ariz_chislo_u_yadra_2212.md).
// node proby/neon/svobodno/test_svob_pricel_yadra.mjs — без браузера, ≈ 45 с.
// 1. Честность заливки на sim.js: роботы играют партии (разные пары, законы поля, семена), в случайный миг партия замирает, и сторона 1
//    даёт по чужому Ядру настоящий залп (1–3 планеты, ширина веера от иглы до веера — как жест в main.js: zalp.js → tochka, celVed, dolya).
//    Дальше никто не ходит: прогноз обещает «если соперник не ответит». Полная заливка — Ядро взято не реже POLN; неполная — не взято не реже NEPOLN.
//    Рядом те же доли для старого правила «N ≥ M» (искры залпа против гарнизон × броня + 1 сейчас).
// 2. Прогноз на полях руками: рост за время полёта, потолок, вес обхода, подмога в полёте, «−N» меньше числа Ядра (при полной заливке — «−» и всё число Ядра).
// 3. Вид без экрана: заливка только на Ядре соперника и только от своего прицела; без ключа модуль молчит; фронт по доле площади.
// 4. Крючки main.js (не больше 15 строк), числа и пояснение в neon.json, строка pole.iz_yadra на месте.
// 5. Число под пальцем (design/neon_svobodno/ariz_pricel_yadra_palec_2212.md) на подставном слое: число на поле одно (копий нет), всплывает только под пальцем,
//    на границе не дрожит, после выстрела возвращается, сторона одна за прицел, «−N» с другой стороны; без nakryl число стоит.
// Самопроверка: испорченный прогноз (без времени полёта и роста, без веса искры) обязан дать красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, rng, luch, pricel, svoyaVPustote, zalpS, zalp, poslat, bronya } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as ZL from './zalp.js';
import { kodMain } from './kod_main.mjs';
import { sozdat, prognoz, zalpPo, front } from './pricel_yadra.js';
import { ROB } from '../../../design/neon_svobodno/zamer/rob.mjs';
const T0 = Date.now(), RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), EN = JSON.parse(readFileSync(new URL('./en.json', import.meta.url)));
const cfg = (zakon = null, pravka = null) => { const P = primenit(RAW, vybrat(RAW.opyty, {}, zakon)); if (P.rezh) P.rezh.vkl = false; delete P.sshibka; if (pravka) pravka(P); return P; };
const POLN = 0.95, NEPOLN = 0.9, PARTIJ = +(process.env.PARTIJ || 240);
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
const svap = S => { for (const d of S.doma) if (d.vlad) d.vlad = 3 - d.vlad; for (const w of S.voiny) w.vlad = 3 - w.vlad; };
const kopiya = (S, seed) => { const r = S.r; S.r = null; const K = structuredClone(S); S.r = r; K.r = rng(seed); return K; }; // поле мига: тот же бой, своя случайность разброса

// Жест стороны 1 в чужое Ядро — как main.js: первую планету ведёт точка tk, остальные идут за её целью; в счёт идут только те, чей путь приходит в Ядро.
const strelki = (S, P) => { const h = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); return h ? S.doma.filter(d => d.vlad === 1 && Math.floor(d.n) >= 2 && zalp(P, d) >= 1 && pricel(S, P, d, h)).map(d => d.id) : []; }; // с каких моих планет Ядро видно
function zhest(S, P, r, kto, silnyj) { const h = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), F = P.svob.fokus, moi = kto.map(id => S.doma[id]); if (!h || !moi.length) return null;
  for (let i = moi.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [moi[i], moi[j]] = [moi[j], moi[i]]; }
  const ist = new Set(moi.slice(0, silnyj ? 4 : 1 + Math.floor(r() * Math.min(4, moi.length))).map(d => d.id)), d0 = S.doma[[...ist][0]], q0 = pricel(S, P, d0, h), w = F.igla + (F.veer - F.igla) * (silnyj ? 0.2 : 1) * r() * r(), tk = { x: q0.x, y: q0.y, cel: -1, dom: null, rb: w };
  if (ZL.celVed(S, P, d0, tk, w) !== h.id) return null; // число и заливка стоят у цели первой планеты
  const zalpy = [], hody = []; let N = 0;
  for (const id of ist) { const d = S.doma[id], tq0 = ZL.tochka(S, P, ist, id, tk, w); if (!tq0) continue; const tq = svoyaVPustote(S, P, d, tq0) || tq0, L = luch(S, P, d, tq.x, tq.y, tq.cel), k = Math.round(zalpS(S, P, d) * ZL.dolya(S, P, d, tq, w, h.id, P.svob.vid.veer_luchej || 7));
    hody.push([id, tq0]); if (L.konec === 'dom' && L.dom === h.id && k > 0) { zalpy.push({ z: zalpPo(S, P, d, h, L, k, w, P.svob.vid.bronya.pricel), d, L, k }); N += k; } }
  return zalpy.length ? { h, zalpy, hody, N, M: Math.floor(Math.max(0, h.n) * bronya(S, P, h)) + 1 } : null; }
// Залп ушёл, дальше никто не ходит: взято ли Ядро к концу прилёта (и 0,4 с после: скорость искр гуляет на 3 %). null — партию раньше кончили искры соперника, что уже летели в моё Ядро.
function ishod(S, P, g, tK) { for (const [id, tq] of g.hody) poslat(S, P, id, -1, false, tq); const do_ = S.t + tK + 0.4; while (!S.itog && S.t < do_) { shag(S, P, 1 / 30); S.sob.length = 0; } return S.itog === 2 ? null : S.itog === 1 || g.h.vlad === 1; }

const PARY = [['Z12', 'Z12'], ['RN', 'RN'], ['N06', 'N18'], ['RN', 'N12']], ZAKONY = [null, null, null, 'kom', 'veter', 'popkorn', 'razgon', 'kipyatok'], PK = {};
const nast = (S, P, g, G) => prognoz(S, P, g.h, g.zalpy.map(q => q.z), G);
const VIDY = { nast, // настоящий прогноз и два испорченных (самопроверка) — на одних и тех же залпах
  bez_rosta: (S, P, g, G) => prognoz(S, P, g.h, g.zalpy.map(q => ({ ...q.z, t: 0, shag: 0 })), G), // без времени полёта: Ядро не растёт, броня — на сейчас
  bez_vesa: (S, P, g, G) => prognoz(S, P, g.h, g.zalpy.map(q => ({ ...q.z, k: q.k, ves: 1, pushki: [] })), G) }; // без веса искры, без Пушек и планет у пути
// Замер: счёт [полных, из них взято, неполных, из них не взято] для каждого вида прогноза, для старого «N ≥ M» (star) и по законам поля.
function zamer(partij = PARTIJ) { const sch = { star: [0, 0, 0, 0] }, poZak = {}, v = (m, da, vz) => { if (da) { m[0]++; if (vz) m[1]++; } else { m[2]++; if (!vz) m[3]++; } }; let zalpov = 0, doli = 0, migov = 0, konec = 0; for (const k in VIDY) sch[k] = [0, 0, 0, 0];
  for (let i = 0; i < partij; i++) { const zk = ZAKONY[i % ZAKONY.length], P = PK[zk] || (PK[zk] = cfg(zk)), G = P.svob.vid.bronya.pricel, seed = 9100 + i, S = novayaPartiya(P, seed), r = rng(seed * 11 + 5), R0 = Math.random; S.botT = 1e12; Math.random = rng(seed * 13 + 1);
    try { const [ra, rb] = PARY[i % PARY.length], rob = { 1: ROB[ra](seed * 3 + 1), 2: ROB[rb](seed * 3 + 2) }, t = { 1: 0.4 + r(), 2: 0.4 + r() }, migi = [5 + r() * 12, 18 + r() * 12, 31 + r() * 12, 44 + r() * 14, 60 + r() * 25]; let mi = 0;
      while (!S.itog && mi < migi.length) { shag(S, P, 1 / 30); S.sob.length = 0; if (S.itog) break;
        for (const s of r() < 0.5 ? [1, 2] : [2, 1]) { t[s] -= 1 / 30; if (t[s] <= 0) { if (s === 2) svap(S); t[s] = rob[s](S, P); if (s === 2) svap(S); S.sob.length = 0; } }
        if (S.t < migi[mi]) continue; mi++; const kto = strelki(S, P); if (!kto.length) continue; migov++;
        for (let j = 0; j < 5; j++) { const K = kopiya(S, seed * 31 + mi * 7 + j), g = zhest(K, P, r, kto, j < 2); /* два жеста из пяти — сильные: до 4 планет, почти игла */ if (!g) continue; const pr = {}; for (const k in VIDY) pr[k] = VIDY[k](K, P, g, G); const vzyato = ishod(K, P, g, pr.nast.t); if (vzyato == null) { konec++; continue; }
          zalpov++; doli += pr.nast.dolya; for (const k in VIDY) v(sch[k], pr[k].hvatit, vzyato); v(sch.star, g.N >= g.M, vzyato); v(poZak[zk] || (poZak[zk] = [0, 0, 0, 0]), pr.nast.hvatit, vzyato); } }
    } finally { Math.random = R0; } }
  return { sch, zalpov, migov, konec, dolya: doli / Math.max(1, zalpov), poZak }; }
const pc = (x, y) => y ? (100 * x / y).toFixed(1) + ' %' : '—';
const chestno = m => m[0] >= 60 && m[2] >= 60 && m[1] / m[0] >= POLN && m[3] / m[2] >= NEPOLN;

// 1. Честность
const Z = zamer(), A = Z.sch.nast, St = Z.sch.star;
ok(A[0] >= 60 && A[2] >= 60, `мало залпов для замера: полных ${A[0]}, неполных ${A[2]} (нужно по 60)`);
ok(A[1] / A[0] >= POLN, `полная заливка врёт: Ядро взято в ${pc(A[1], A[0])} из ${A[0]} (нужно ≥ ${POLN * 100} %)`);
ok(A[3] / A[2] >= NEPOLN, `неполная заливка врёт: Ядро не взято в ${pc(A[3], A[2])} из ${A[2]} (нужно ≥ ${NEPOLN * 100} %)`);
console.log(`  паспорт: залпов ${Z.zalpov} (партий ${PARTIJ}, мигов ${Z.migov}, средняя заливка ${(100 * Z.dolya).toFixed(0)} %; не в счёт ${Z.konec}: партию раньше кончили искры соперника в полёте)`);
console.log(`  заливка: полная ${A[0]} → взято ${pc(A[1], A[0])}; неполная ${A[2]} → не взято ${pc(A[3], A[2])} | старое «N ≥ M»: хватает ${St[0]} → взято ${pc(St[1], St[0])}; не хватает ${St[2]} → не взято ${pc(St[3], St[2])}`);
console.log(`  из ${A[1] + A[2] - A[3]} взятых Ядер заливка была полной в ${pc(A[1], A[1] + A[2] - A[3])} (старое правило: ${pc(St[1], St[1] + St[2] - St[3])})`);
console.log('  по законам (полная → взято / неполная → не взято): ' + Object.entries(Z.poZak).map(([k, m]) => `${k === 'null' ? 'без закона' : k} ${pc(m[1], m[0])} из ${m[0]} / ${pc(m[3], m[2])} из ${m[2]}`).join('; '));

// 2. Прогноз на полях руками: 0 моё Ядро (0, −5.6), 1 Ядро соперника (0, 5.6), 2 моя планета (0, 0) n 20: сил поровну, Осады нет
const POLE = { doma: [[0, 0, 'korzina', 20, 0, 1]] };
const pole = (P, n = 18, t = 0) => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e12; S.kamni = []; S.portaly = []; S.zerkala = []; S.t = t; S.doma[1].n = n; return S; };
function pravilo(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, G = P.svob.vid.bronya.pricel;
  const S = pole(P), h = S.doma[1], d = S.doma[2], b = bronya(S, P, h), z = (k, t, ves = 1) => ({ k, vsego: k, t, shag: 0.01, ves, x: 0, y: h.y - 1 });
  { const N = Math.ceil((18 * b + 1) / (1 - G.zapas)) + 1, a = prognoz(S, P, h, [z(N, 0)], G), m = prognoz(S, P, h, [z(Math.floor(18 * b) - 2, 0)], G);
    nado(a.hvatit && a.dolya === 1, `залп ${N} искр без полёта не берёт Ядро на 18 (броня ${b})`); nado(!m.hvatit && m.dolya < 1 && m.dolya > 0.8, `залп на 2 искры меньше нужного: заливка ${m.dolya.toFixed(2)} (ждали 0,8…1)`);
    nado(m.minus >= 1 && m.minus < 18, `«−N» при нехватке: ${m.minus} (ждали меньше 18)`);
    const dol = prognoz(S, P, h, [z(N, 3)], G); nado(!dol.hvatit, 'тот же залп через 3 с полёта берёт Ядро: рост за время полёта не учтён');
    const pol = prognoz(S, P, h, [z(Math.ceil(N / 2) + 1, 0, 2.25)], G); nado(pol.hvatit, 'искры весом 2,25 (обход) не берут Ядро половиной числа: вес не учтён');
    const poln = pole(P, P.doma.hq.potolok), q1 = prognoz(poln, P, poln.doma[1], [z(10, 0)], G), q2 = prognoz(poln, P, poln.doma[1], [z(10, 3)], G); nado(Math.abs(q1.dolya - q2.dolya) < 0.02, `Ядро на потолке растёт в прогнозе: ${q1.dolya.toFixed(3)} и ${q2.dolya.toFixed(3)}`); }
  { const S2 = pole(P), h2 = S2.doma[1], N = Math.ceil((18 * b + 1) / (1 - G.zapas)) + 1; for (let k = 0; k < 6; k++) S2.voiny.push({ id: S2.sled++, vlad: 2, x: h2.x, y: h2.y - 1.2, ux: 0, uy: 1, sk: 2.4, cel: h2.id, v: h2.id, sv: true });
    nado(!prognoz(S2, P, h2, [z(N, 1)], G).hvatit, 'шесть искр подмоги уже летят в Ядро, а заливка полная'); }
  { const L = luch(S, P, d, h.x, h.y, -1), q = zalpPo(S, P, d, h, L, 5, 0.05, G); nado(L.dom === h.id && q.t > 1 && q.t < 4 && q.ves === 1 && q.k === 5 && q.pushki.length === 0 && q.vsego === zalpS(S, P, d), `залп планеты по лучу: t ${q.t.toFixed(2)}, вес ${q.ves}, искр ${q.k} из ${q.vsego}`); }
  // 3. Вид без экрана
  nado(front(0) === 0 && front(1) === 2 && front(0.5) > 1 && front(0.5) < 1.3 && front(0.2) < front(0.8), 'фронт заливки не растёт от точки входа (доля 0) до дальнего края (доля 1; половина площади — радиус чуть больше 1)');
  { class Cv { setHex() { return this; } lerp() { return this; } } class Vk { set(...a) { this.v = a; } } const scena = [], THREE = { Mesh: class { constructor(g, m) { this.material = m; this.position = { set() {} }; this.scale = { setScalar() {} }; } }, ShaderMaterial: class { constructor(o) { Object.assign(this, o); } }, Color: Cv, Vector4: Vk, Vector3: Vk };
    const vid = (Pv, c, dk, kto = 1) => { const Sv = pole(Pv), M = sozdat({ THREE, scene: { add: m => scena.push(m) }, geom: {}, sloj: null }, { S: () => Sv, P: () => Pv, radius: () => 1, CV: [0, 1, 2], mesto: () => ({ x: 0, y: 0 }) }), src = Sv.doma[dk], cl = Sv.doma[c]; if (kto !== 1) src.vlad = kto; const L = luch(Sv, Pv, src, cl.x, cl.y, -1); M.zalp(src, { ...L, dom: c }, 10); const r = M.kadr(c, 0.1); return { r, ...M.vid() }; };
    const a = vid(P, 1, 2); nado(a.r === true && a.vidna && a.f > 0 && a.f < 1 && !a.hvatit, `прицел 10 искрами в чужое Ядро: заливки нет или она полная (${JSON.stringify(a)})`);
    nado(!vid(P, 0, 2).vidna, 'заливка на своём Ядре'); nado(!vid(P, 2, 0).vidna, 'заливка на планете, а не на Ядре'); nado(!vid(P, 1, 2, 2).vidna, 'заливка от чужого прицела');
    { const Sv = pole(P), hv = Sv.doma[1], src = Sv.doma[2], dok = globalThis.document, G2 = P.svob.vid.bronya.pricel, podp = k => { globalThis.document = { createElement: () => ({ style: {}, isConnected: true }) }; // рядом всегда мой урон: подпись «−N» на подставном слое
        try { const M = sozdat({ THREE, scene: { add() {} }, geom: {}, sloj: { appendChild() {}, querySelectorAll: () => [] } }, { S: () => Sv, P: () => P, radius: () => 1, CV: [0, 1, 2], mesto: () => ({ x: 0, y: 0 }) }), L = luch(Sv, P, src, hv.x, hv.y, -1); let e = null; globalThis.document.createElement = () => (e = { style: {}, isConnected: true }); M.zalp(src, { ...L, dom: 1 }, k); M.kadr(1, 0.1); return { ...M.vid(), kegl: e && e.style.fontSize, cvet: e && e.style.color }; } finally { globalThis.document = dok; } };
      const mal = podp(10), pol = podp(400); nado(!mal.hvatit && /^−\d+$/.test(mal.minus) && +mal.minus.slice(1) >= 1 && +mal.minus.slice(1) < 18 && mal.kegl === G2.kegl + 'px' && mal.cvet === G2.cvet, `неполная заливка: подпись «${mal.minus}» (ждали «−N», N от 1 до 17, кегль и цвет неполной)`);
      nado(pol.hvatit && pol.minus === '−18' && pol.kegl === G2.kegl_poln + 'px' && pol.cvet === G2.cvet_poln, `полная заливка Ядра на 18: подпись «${pol.minus}», кегль ${pol.kegl} (ждали «−18» — всё число Ядра, кегль и цвет полной)`); }
    const bez = cfg(null, Q => { delete Q.svob.vid.bronya.pricel; }), q = vid(bez, 1, 2); nado(q.r === false && !q.vidna, 'без ключа svob.vid.bronya.pricel модуль не молчит (прежний путь «M✦» закрыт)'); }
  return bed; }
const P0 = cfg(); for (const b of pravilo(P0)) ok(false, b);

// 5. Число под пальцем. Экран подставной: клетка 40 точек, центр (195, 400); подпись Ядра — один объект chE, модуль обязан двигать его, а не заводить второй.
function palec(P) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); }, G = P.svob.vid.bronya.pricel, dok = globalThis.document, DT = 1 / 60;
  class Cv { setHex() { return this; } lerp() { return this; } } class Vk { set(...a) { this.v = a; } } const THREE = { Mesh: class { constructor(g, m) { this.material = m; this.position = { set() {} }; this.scale = { setScalar() {} }; } }, ShaderMaterial: class { constructor(o) { Object.assign(this, o); } }, Color: Cv, Vector4: Vk, Vector3: Vk };
  const S = pole(P), h = S.doma[1], src = S.doma[2], px = (x, y) => [195 + x * 40, 400 - y * 40], R = 40, c = px(h.x, h.y), sozdano = [], mesta = [], zan = []; let pal = null, palF = null; const stav = p => { palF = typeof p === 'function' ? p : null; if (!palF) pal = p; };
  const chE = { style: {}, isConnected: true, textContent: '18', classList: { contains: k => k === 'v2' } }; globalThis.document = { createElement: () => { const e = { style: {}, isConnected: true }; sozdano.push(e); return e; } };
  try { const M = sozdat({ THREE, scene: { add() {} }, geom: {}, sloj: { appendChild() {}, querySelectorAll: () => [chE] } }, { S: () => S, P: () => P, radius: () => 1, CV: [0, 1, 2], px, palec: () => pal, zanyato: r => zan.push(r),
      mesto: (q, e, zaz, por) => { mesta.push({ e, por }); return { x: c[0] + por[0][0] * (R + 20), y: c[1] + por[0][1] * (R + 20) }; } });
    const kadry = (n, k = 10, strel = true) => { let v = null, skachok = 0, p0 = null; for (let i = 0; i < n; i++) { if (palF) pal = palF(i); if (strel) { const L = luch(S, P, src, h.x, h.y, -1); M.zalp(src, { ...L, dom: 1 }, k); } M.kadr(strel ? 1 : -1, DT); v = M.vid(); if (p0) skachok = Math.max(skachok, Math.hypot(v.chislo.sdvig[0] - p0[0], v.chislo.sdvig[1] - p0[1])); p0 = v.chislo.sdvig; } return { ...v, skachok }; };
    const na = (dx, dy) => ({ x: h.x + dx, y: h.y + dy }), sdvig = () => (chE.style.translate || '0px 0px').split(' ').map(parseFloat);
    src.x = -3; src.y = h.y; /* вход залпа слева: число обязано уйти вправо и вверх, «−N» — встать слева */
    stav({ x: src.x, y: src.y }); let v = kadry(40); nado(!v.chislo.nakryto && v.chislo.vsplylo === 0 && !chE.style.translate && /^−\d+$/.test(v.minus), `палец на своей планете, издалека: число Ядра сдвинуто (${chE.style.translate}) или нет «−N» (${v.minus})`);
    stav(na(0, 0)); v = kadry(40); const s1 = sdvig(), mid = [c[0] + s1[0], c[1] + 0.3 * R + s1[1]], F = px(pal.x, pal.y), bok1 = v.chislo.bok && [...v.chislo.bok];
    nado(v.chislo.nakryto && v.chislo.vsplylo === 1 && s1[1] < 0, `палец на Ядре: число не всплыло (${JSON.stringify(v.chislo)})`); nado(v.skachok < 0.25 * Math.hypot(...s1), `число всплывает рывком: ${v.skachok.toFixed(1)} точек за кадр из ${Math.hypot(...s1).toFixed(0)}`);
    nado(mid[1] < F[1] && Math.hypot(mid[0] - F[0], mid[1] - F[1]) > G.ch_palec_px, `всплывшее число под пальцем или ниже него: ${mid.map(Math.round)} при пальце ${F.map(Math.round)}`);
    nado(bok1 && bok1[0] > 0 && bok1[1] < 0, `вход слева, а число ушло не вправо-вверх: ${bok1}`); { const q = mesta.filter(m => m.e === sozdano[0]).pop(); nado(q && q.por[0][0] < 0, '«−N» встаёт с той же стороны, что и число, а не со стороны входа'); }
    nado(sozdano.length === 1 && sozdano[0].className === 'kormetka', `модуль завёл подписей: ${sozdano.length} (можно одну — «−N»; число Ядра — живая подпись, копий нет)`); nado(zan.length > 0, 'место всплывшего числа не отдано раскладке подписей (K.zanyato): «−N» может лечь на него');
    if (!G.nakryl) return bed; const g0 = G.nakryl[0] + 0.04, g1 = G.nakryl[1] - 0.04; stav(i => na(0, i % 2 ? g0 : g1)); v = kadry(90); nado(v.chislo.nakryto && v.chislo.vsplylo === 1 && v.skachok < 1.5, `палец дрожит между порогами: число дрожит (скачок ${v.skachok.toFixed(2)} точек, накрыто ${v.chislo.nakryto})`);
    stav(i => na(0, i % 2 ? G.nakryl[1] + 0.1 : g0)); v = kadry(60); nado(v.chislo.nakryto && v.chislo.vsplylo === 1, 'палец на миг выходит за второй порог — число уже ушло (нет задержки)');
    src.x = 3; stav(na(0.3, 0.2)); v = kadry(40); nado(v.chislo.bok && Math.abs(v.chislo.bok[0] - bok1[0]) < 1e-9 && Math.abs(v.chislo.bok[1] - bok1[1]) < 1e-9, `сторона числа сменилась за один прицел: ${bok1} → ${v.chislo.bok}`); src.x = -3;
    stav(na(0, 0)); v = kadry(30, 10); const dMalo = Math.hypot(...sdvig()), fMalo = v.f; v = kadry(60, 400); const dPoln = Math.hypot(...sdvig()); nado(v.hvatit && fMalo < 0.9 && dPoln > dMalo + 3, `полная заливка не выталкивает число дальше неполной: ${dMalo.toFixed(1)} → ${dPoln.toFixed(1)} точек`); nado(chE.style.color === G.ch_cvet, `залито целиком, а число не цвета ch_cvet: ${chE.style.color}`);
    stav(null); v = kadry(1, 0, false); nado(v.minus === '', `выстрел: «−N» не погасло (${v.minus})`); v = kadry(Math.ceil((G.ch_vystrel_s + 0.05) / DT), 0, false); nado(v.chislo.vsplylo === 0 && !chE.style.translate && !chE.style.color, `после выстрела число не вернулось в Ядро за ${G.ch_vystrel_s} с: ${JSON.stringify(v.chislo)}, цвет ${chE.style.color}`);
    stav(na(0, 2.5)); v = kadry(40); nado(!v.chislo.nakryto && !chE.style.translate, 'палец в 2,5 радиуса от Ядра, а число всплыло');
    stav(na(0, 0)); kadry(40); stav(na(0, 2.5)); v = kadry(Math.ceil((G.ch_zaderzhka_s + G.ch_vozvrat_s + 0.1) / DT)); nado(!v.chislo.nakryto && v.chislo.vsplylo === 0 && !chE.style.translate, 'палец ушёл с Ядра, а число не вернулось');
  } finally { globalThis.document = dok; }
  return bed; }
for (const b of palec(P0)) ok(false, b);
ok(palec(cfg(null, Q => { delete Q.svob.vid.bronya.pricel.nakryl; })).some(b => b.includes('не всплыло')), 'самопроверка: без ключа nakryl число всплыло (прежнее поведение потеряно) или сторож этого не видит');
ok(palec(cfg(null, Q => { const G = Q.svob.vid.bronya.pricel; G.nakryl = [1.3, 1.3]; G.ch_zaderzhka_s = 0; })).some(b => b.includes('дрожит') || b.includes('нет задержки')), 'самопроверка: одинаковые пороги без задержки не пойманы');

// 4. Крючки, числа, тексты
{ const MJ = kodMain(), G = RAW.svob.vid.bronya.pricel, stroki = MJ.split('\n').filter(s => s.includes('PRY')).length;
  for (const k of ["import('./pricel_yadra.js", 'px: vPx, palec: () => drag, zanyato: r => svZanyato.push(r)', 'PRY.zalp(d, L, kDo, w)', 'if (!PRY.kadr(zahv, dt)) ni = svBronyaHq(ni, zahv, svDo[zahv])']) ok(MJ.includes(k), 'в main.js нет крючка ' + k);
  ok(stroki >= 3 && stroki <= 15, `в main.js строк с PRY: ${stroki} (можно до 15)`);
  ok(G && typeof G._ === 'string' && /[а-я]/.test(G._) && G.zapas > 0 && G.zapas < 0.3 && G.pochti < 1 && G.malo > 0 && G.a < G.a_poln && G.a_poln < 0.8 && G.r_nep > 1 && G.r_nep < G.r && G.kegl_poln > G.kegl && G.cvet_poln !== G.cvet && G.ostatok.length === 5 && G.telo[4] < 1 && G.nakryl[0] < G.nakryl[1] && G.ch_zaderzhka_s > 0 && G.ch_vystrel_s < G.ch_vozvrat_s && G.ch_put[0] < G.ch_put[1] && G.ch_put[1] < 1 && G.ch_verh > 0 && G.ch_verh < 1 && G.yazyk[1] <= 0.5, 'neon.json → svob.vid.bronya.pricel: нет пояснения «_» или числа вне смысла (запас 0…0,3; «почти» < 1; заливка бледная; неполная — по телу, уже полной; «−N» полной крупнее и другого цвета; жар остатка — 5 чисел, голубой край неполной тусклее полной; пороги «накрыл» < «открыл», возврат после выстрела быстрее обычного, путь числа растёт с заливкой и до полной не доходит, язык не длиннее половины радиуса)');
  ok(RAW.tekst.pole.iz_yadra && EN.tekst.pole.iz_yadra, 'строка pole.iz_yadra пропала: она нужна прежнему пути без ключа');
  const kod = readFileSync(new URL('./pricel_yadra.js', import.meta.url), 'utf8'); ok(!kod.includes("'../") && !/from 'three'|three\.module/.test(kod), 'pricel_yadra.js тянет THREE или «../» сам, а не параметром'); }

// Самопроверка: испорченный прогноз обязан дать красное
{ const R = Z.sch.bez_rosta, W = Z.sch.bez_vesa;
  console.log(`  самопроверка: без времени полёта и роста — полная ${R[0]} → взято ${pc(R[1], R[0])}, неполная ${R[2]} → не взято ${pc(R[3], R[2])}; без веса искры и Пушек — полная ${W[0]} → взято ${pc(W[1], W[0])}, неполная ${W[2]} → не взято ${pc(W[3], W[2])}`);
  ok(!chestno(R), 'самопроверка: прогноз без времени полёта и роста Ядра прошёл замер честности'); ok(!chestno(W), 'самопроверка: прогноз без веса искры прошёл замер честности'); ok(!chestno(St), 'самопроверка: старое правило «N ≥ M» прошло замер честности');
  ok(pravilo(cfg(null, Q => { Q.svob.vid.bronya.pricel.zapas = 0.6; })).length > 0, 'самопроверка: запас 0,6 не пойман полями'); }
console.log((oshibok ? `svob_pricel_yadra: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_pricel_yadra: ок, проверок ${shagov}`) + `, ${((Date.now() - T0) / 1000).toFixed(1)} с`); process.exit(oshibok ? 1 : 0);
