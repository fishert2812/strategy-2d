// Прогон роботов «Цены и Осады» на настоящем sim.js игры (не на копии опыта). Роботы — из опыта 11
// (/mnt/project-files/neon/rezhimy1112/opyt11/zamer11.mjs): bP «умный бережливый палец», uS «умный сосед», рывок(0) «дальний удар»,
// компьютер — встроенный botHod ур. 5 (2 с ± 20 %). Строки — design/neon_rezhimy/rezhimy.md А4.1.
// node proby/neon/progon_boj_cena.mjs <bez|cena|rub> <строка> [полей]  → одна строка JSON. rub — галочки cena + rubezhi. Бот — бот: поле играется дважды (стороны меняются),
// партий = 2 × полей; против компьютера партий = полей. Сиды как в опыте: 9001 + s·7919, шаг 1/30 с, предел 300 с, пауза бота T × (0,6…1,4).
// Отличие от опыта (нарочно, по А3.1): игра снимает цену до расчёта отряда, опыт — после. Под rub «сосед» и uS ставят заставы и кормят сшибку
// так же, как компьютер (boj_rubezhi.js → bot внутри botHod); bP и рывок застав не ставят. Сшибки (А4.2): sshSr — за партию, dolyaSsh — % вылетевших искр, что погибли в сшибках.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, botHod, poslat, rng, sila } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { zhest, cenaZhesta, vesPuti } from './boj_cena.js';
const D0 = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const DT = 1 / 30, MAXT = 300;
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya);
const bronya = (P, c) => P.doma[c.tip].bronya || 1, vremyaPuti = (P, a, c) => mezhdu(a, c) / P.voin.skorost;
const pravila = konf => primenit(D0, vybrat(D0.opyty, konf === 'cena' ? { cena: 'vkl' } : konf === 'rub' ? { cena: 'vkl', rubezhi: 'vkl' } : {}, null));

// «Подмога в Ядро» (приставка опыта 11, vYadro): 3+ чужих искр летят в Ядро — половина самой крупной своей планеты, что успеет, идёт домой. Не чаще раза в 2 с.
function podmoga(S, P, kto, st) {
  const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === kto); if (!hq) return false;
  const V = P.voin, idut = S.voiny.filter(w => w.vlad !== kto && w.v === hq.id); if (idut.length < 3) return false;
  const ug = { x: idut.reduce((s, w) => s + w.x, 0) / idut.length, y: idut.reduce((s, w) => s + w.y, 0) / idut.length }, tUg = Math.max(0, mezhdu(ug, hq) - 2) / V.skorost;
  if (st.yadroT != null && S.t - st.yadroT < 2) return false; let luch = null;
  for (const d of S.doma) { if (d.vlad !== kto || d.tip === 'hq') continue; const k = pol(d, P); if (k < 3) continue; const t = mezhdu(d, hq) / (V.skorost * (P.doma[d.tip].skorost || 1)); if (t > tUg + 2 / V.skorost) continue; if (!luch || k > luch.k) luch = { d, k }; }
  if (!luch) return false;
  if (zhest(S, P, kto, () => poslat(S, P, luch.d.id, hq.id)) > 0) { st.yadroT = S.t; return true; } return false;
}
// «Палец»: одна планета → одна цель за жест, знает вес и броню.
function palecHod(S, P, kto) {
  const moi = S.doma.filter(d => d.vlad === kto && d.n >= 2 && pol(d, P) >= 1); if (!moi.length) return;
  const chuzh = S.doma.filter(d => d.vlad !== kto); let iz, v;
  const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 3 - kto), nadoHq = hq ? (hq.n + 3) * bronya(P, hq) : 1e9;
  if (hq && moi.reduce((a, d) => a + pol(d, P) * vesPuti(P, mezhdu(d, hq)), 0) >= nadoHq * 1.15) { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; v = hq; }
  else { let luch = null; for (const c of chuzh) for (const d of moi) { const put = vremyaPuti(P, d, c), nado = (c.n + (c.vlad ? P.doma[c.tip].rost * put : 0)) * bronya(P, c) / vesPuti(P, mezhdu(d, c)) + 1; if (pol(d, P) < nado) continue; const ves = (P.doma[c.tip].cena || 1) / (nado + put * 2); if (!luch || ves > luch.ves) luch = { iz: d, v: c, ves }; }
    if (luch) { iz = luch.iz; v = luch.v; } else { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; if (iz.n < 0.9 * P.doma[iz.tip].potolok) return; v = chuzh.slice().sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; } }
  if (iz && v) zhest(S, P, kto, () => poslat(S, P, iz.id, v.id));
}
// «Рывок(n)»: берёт n ничьих, потом бьёт всеми планетами в Ядро одним жестом.
const ryvok = (zahvat = 0) => () => (S, P, kto, st) => {
  const moi = S.doma.filter(d => d.vlad === kto), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 3 - kto); if (!hq || !moi.length) return;
  const vPuti = S.voiny.filter(w => w.vlad === kto && w.v === hq.id).reduce((s, w) => s + vesPuti(P, (w.put || 0) + mezhdu(w, hq)), 0)
    + moi.reduce((s, d) => s + d.ochered.filter(o => o.v === hq.id).reduce((a, o) => a + o.ost * vesPuti(P, mezhdu(d, hq)), 0), 0);
  const put = Math.min(...moi.map(d => vremyaPuti(P, d, hq))), nado = (hq.n + P.doma.hq.rost * put + 2) * bronya(P, hq) - vPuti;
  const est = moi.reduce((s, d) => s + pol(d, P) * vesPuti(P, mezhdu(d, hq)), 0);
  if (nado > 0 && est >= nado * 1.1) { zhest(S, P, kto, () => { let k = 0; for (const d of moi) if (pol(d, P) >= 1) k += poslat(S, P, d.id, hq.id); return k; }); return; }
  if ((st.vzyal || 0) < zahvat) {
    const c = S.doma.filter(d => d.vlad === 0).sort((a, b) => Math.min(...moi.map(m => mezhdu(m, a))) - Math.min(...moi.map(m => mezhdu(m, b))))[0];
    if (c) { const iz = moi.slice().sort((a, b) => mezhdu(a, c) - mezhdu(b, c))[0]; if (pol(iz, P) >= c.n + 2 && !S.voiny.some(w => w.vlad === kto && w.v === c.id)) { if (zhest(S, P, kto, () => poslat(S, P, iz.id, c.id)) > 0) st.vzyal = (st.vzyal || 0) + 1; } }
  }
};
const sosed = () => () => (S, P, kto) => { botHod(S, P, kto, 0); }; // botHod без ошибок, до 8 планет за жест (под ценой сам шлёт отряд ≥ bot_min и ждёт окно)
const umnyj = () => () => (S, P, kto, st) => { if (podmoga(S, P, kto, st)) return; palecHod(S, P, kto); };
// «Видит цену»: под ценой не платит из Ядра ниже запаса rez × старт и ждёт, пока цена жеста не станет базовой — кроме случая, когда своих искр хватает взять чужое Ядро (× 1,15).
const smert = (S, P, kto) => { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 3 - kto); if (!hq) return false; return S.doma.filter(d => d.vlad === kto).reduce((a, d) => a + pol(d, P) * vesPuti(P, mezhdu(d, hq)), 0) >= (hq.n + 3) * bronya(P, hq) * 1.15; };
const vidit = (b, rez) => T => { const f = b()(T); return (S, P, kto, st) => {
  if (P.cena_osada && !smert(S, P, kto)) { const c = cenaZhesta(S, P, kto), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === kto); if (hq && hq.n - c < rez * P.doma.hq.start) return; if (c > P.cena_osada.cena) return; }
  f(S, P, kto, st); }; };
const bP = vidit(umnyj, 0.6), uS = vidit(sosed, 0.4);

function partiya(P, A, TA, B, TB, seed, vstroen = -1) {
  const S = novayaPartiya(P, seed, Math.max(0, vstroen)), r = rng(seed * 31 + 7), stA = {}, stB = {}; let tA = 0.5 + r() * TA, tB = 0.5 + r() * TB; const cena = [0, 0, 0], o = { ssh: 0, unesli: 0, vyshlo: 0, zast: [0, 0, 0] };
  while (!S.itog && S.t < MAXT) {
    if (vstroen < 0) S.botT = 1e9;
    shag(S, P, DT); for (const e of S.sob) { if (e.tip === 'cena') cena[e.vlad]++; else if (e.tip === 'sshibka') { o.ssh++; o.unesli += e.a + e.b - e.proshlo; } else if (e.tip === 'vyhod') o.vyshlo++; else if (e.tip === 'zast_posyl') o.zast[e.vlad]++; } S.sob.length = 0;
    tA -= DT; tB -= DT;
    if (tA <= 0) { tA = TA * (0.6 + r() * 0.8); A(S, P, 1, stA); }
    if (vstroen < 0 && tB <= 0) { tB = TB * (0.6 + r() * 0.8); B(S, P, 2, stB); }
  }
  return { itog: S.itog, t: S.t, cena, ...o };
}
export const STROKI = { // имя: [робот X, пауза X, робот Y, пауза Y, ур. компьютера (Y — встроенный botHod)]
  B03_15: [bP, 0.3, bP, 1.5], U03_15: [uS, 0.3, uS, 1.5], r0_K: [ryvok(0), 1.0, null, 0, 5], B25_K: [bP, 2.5, null, 0, 5],
  r0_U: [ryvok(0), 1.0, uS, 1.0], r2_U: [ryvok(2), 1.0, uS, 1.0], U10_10: [uS, 1.0, uS, 1.0], S10_10: [sosed(), 1.0, sosed(), 1.0], r0_S: [ryvok(0), 1.0, sosed(), 1.0] }; // дальний и ближний удар — uS; А4.2 uS — uS и сосед — сосед

if (process.argv[1] && process.argv[1].endsWith('progon_boj_cena.mjs')) {
  const [konf, imya, nArg] = process.argv.slice(2), N = +(nArg || 300), [X, TX, Y, TY, vstroen = -1] = STROKI[imya] || [];
  if (!X || !['bez', 'cena', 'rub'].includes(konf)) { console.log('node proby/neon/progon_boj_cena.mjs <bez|cena|rub> <' + Object.keys(STROKI).join('|') + '> [полей]'); process.exit(1); }
  const P = pravila(konf); let wX = 0, nich = 0; const dl = [], cenaX = [], ssh = [], un = [], zY = [];
  for (let s = 1; s <= N; s++) { const seed = 9001 + s * 7919;
    const r1 = partiya(P, X(TX), TX, Y ? Y(TY) : null, TY, seed, vstroen), r2 = vstroen < 0 ? partiya(P, Y(TY), TY, X(TX), TX, seed) : null;
    for (const [r, xKto] of [[r1, 1], [r2, 2]]) { if (!r) continue; if (!r.itog) nich++; else if (r.itog === xKto) wX++; dl.push(r.t); cenaX.push(r.cena[xKto]); ssh.push(r.ssh); un.push(r.vyshlo ? r.unesli / r.vyshlo : 0); zY.push(r.zast[3 - xKto]); } }
  const M = dl.length, p = wX / M, med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  console.log(JSON.stringify({ konf, imya, partij: M, pobedX: +(p * 100).toFixed(1), pm: +(1.96 * Math.sqrt(p * (1 - p) / M) * 100).toFixed(1), nekonch: +(nich / M * 100).toFixed(1), dlMed: +med(dl).toFixed(1), zhestovCenaX: +(cenaX.reduce((a, b) => a + b, 0) / M).toFixed(1), sshSr: +(ssh.reduce((a, b) => a + b, 0) / M).toFixed(1), dolyaSsh: +(un.reduce((a, b) => a + b, 0) / M * 100).toFixed(1), zastavY: +(zY.reduce((a, b) => a + b, 0) / M).toFixed(2) })); // zastavY — застав за партию у соперника Y
}
