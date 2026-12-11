// Робот-прогон режима «Рубежи» (rezhimy.md А2, А4.1, А4.2). Боты перенесены из замера опыта 11 (rezhimy1112/opyt11/zamer11.mjs) на игру как она есть.
// «Цены и Осады» в этой ветке нет, поэтому меряем то, что от цены зависит мало: сшибки у соседей (А4.2) и дальний удар — сосед (А4.1).
// Точное сравнение с А4.1 — после сведения с «Ценой». Числа партии — игра (opyty.js → primenit); «Рубежи» ставим руками: P.rubezhi = D.rubezhi.
//   node proby/neon/progon_boj_rubezhi.mjs <baza|rub> <строка> [полей]   → одна строка JSON; бот — бот: поле играется дважды (стороны меняются)
// Строки: S10_10 сосед — сосед 1,0 — 1,0 с; r0_S дальний удар — сосед; r2_S ближний удар — сосед; r0_K дальний удар — компьютер; S25_K медленный сосед 2,5 с — компьютер.
// Сиды как в zamer11: 9001 + s·7919, шаг 1/30 с, предел 300 с, пауза бота T × (0,6…1,4).
// Отличия от zamer11 (без цены они не нужны или их нет в игре): «сосед» — botHod игры (до D.bot.istochnikov планет за жест); его приставки
// «кормить сшибку» и «застава» под «Рубежами» — те же, что у компьютера (boj_rubezhi.js → bot, внутри botHod); «Перехвата» в игре нет;
// «умный сосед» uS без цены совпадает с «соседом» (его ворота смотрят только на цену); вес искры 1, броня Ядра — игры (2).
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, botHod, poslat, rng } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
const DT = 1 / 30, MAXT = 300;
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya);
const bronya = (P, c) => P.doma[c.tip].bronya || 1, vremya = (P, d, c) => mezhdu(d, c) / (P.voin.skorost * (P.doma[d.tip].skorost || 1));
function pravila(konf) { const P = primenit(D, vybrat(D.opyty, {})); if (konf === 'rub') P.rubezhi = JSON.parse(JSON.stringify(D.rubezhi)); return P; }

// Боты: фабрика (T — пауза) → ход (S, P, kto, st).
const sosed = () => (S, P, kto) => { botHod(S, P, kto, 0); };
// «рывок(n)» (zamer5/zamer11): берёт n ничьих планет, потом бьёт всеми планетами в Ядро одним жестом, когда хватает × 1,1. Приставок нет.
const ryvok = (zahvat = 0) => () => (S, P, kto, st) => {
  const moi = S.doma.filter(d => d.vlad === kto), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 3 - kto); if (!hq || !moi.length) return;
  const vPuti = S.voiny.filter(w => w.vlad === kto && w.v === hq.id).length + moi.reduce((s, d) => s + d.ochered.filter(o => o.v === hq.id).reduce((a, o) => a + o.ost, 0), 0);
  const put = Math.min(...moi.map(d => vremya(P, d, hq))), nado = (hq.n + P.doma.hq.rost * put + 2) * bronya(P, hq) - vPuti, est = moi.reduce((s, d) => s + pol(d, P), 0);
  if (nado > 0 && est >= nado * 1.1) { for (const d of moi) if (pol(d, P) >= 1) poslat(S, P, d.id, hq.id); return; }
  if ((st.vzyal || 0) < zahvat) { const blizh = c => Math.min(...moi.map(m => mezhdu(m, c)));
    const c = S.doma.filter(d => d.vlad === 0).sort((a, b) => blizh(a) - blizh(b))[0];
    if (c) { const iz = moi.slice().sort((a, b) => mezhdu(a, c) - mezhdu(b, c))[0]; if (pol(iz, P) >= c.n + 2 && !S.voiny.some(w => w.vlad === kto && w.v === c.id) && poslat(S, P, iz.id, c.id) > 0) st.vzyal = (st.vzyal || 0) + 1; } }
};
// Строка: [бот X, пауза X, бот Y, пауза Y, уровень встроенного компьютера (вместо Y)]
const STROKI = { S10_10: [sosed, 1.0, sosed, 1.0], r0_S: [ryvok(0), 1.0, sosed, 1.0], r2_S: [ryvok(2), 1.0, sosed, 1.0], r0_K: [ryvok(0), 1.0, null, 0, 5], S25_K: [sosed, 2.5, null, 0, 5] };

function partiya(P, A, TA, B, TB, seed, vstroen = -1) {
  const S = novayaPartiya(P, seed, Math.max(0, vstroen)), r = rng(seed * 31 + 7), stA = {}, stB = {}; let tA = 0.5 + r() * TA, tB = 0.5 + r() * TB;
  const o = { sshibok: 0, unesli: 0, poslano: 0, sshZast: 0, zastav: [0, 0, 0] };
  while (!S.itog && S.t < MAXT) {
    if (vstroen < 0) S.botT = 1e9;
    shag(S, P, DT);
    for (const e of S.sob) { if (e.tip === 'sshibka') { o.sshibok++; o.unesli += e.a + e.b - e.proshlo; if (e.zast) o.sshZast++; } if (e.tip === 'vyhod') o.poslano++; if (e.tip === 'zast_posyl') o.zastav[e.vlad]++; }
    S.sob.length = 0; tA -= DT; tB -= DT;
    if (tA <= 0) { tA = TA * (0.6 + r() * 0.8); A(S, P, 1, stA); }
    if (vstroen < 0 && tB <= 0) { tB = TB * (0.6 + r() * 0.8); B(S, P, 2, stB); }
  }
  return { itog: S.itog, t: S.t, ...o };
}

const [konf, imya, nArg] = process.argv.slice(2), N = +(nArg || 250);
if (!STROKI[imya] || !['baza', 'rub'].includes(konf)) { console.log('node progon_boj_rubezhi.mjs <baza|rub> <' + Object.keys(STROKI).join('|') + '> [полей]'); process.exit(1); }
const [X, TX, Y, TY, vstroen = -1] = STROKI[imya], P = pravila(konf);
let wX = 0, nich = 0; const dl = [], ssh = [], un = [], sz = [], zX = [], zY = [];
for (let s = 1; s <= N; s++) {
  const seed = 9001 + s * 7919, r1 = partiya(P, X(TX), TX, Y ? Y(TY) : null, TY, seed, vstroen), r2 = vstroen < 0 ? partiya(P, Y(TY), TY, X(TX), TX, seed) : null;
  for (const [r, xKto] of [[r1, 1], [r2, 2]]) { if (!r) continue; if (!r.itog) nich++; else if (r.itog === xKto) wX++;
    dl.push(r.t); ssh.push(r.sshibok); un.push(r.poslano ? r.unesli / r.poslano : 0); sz.push(r.sshZast); zX.push(r.zastav[xKto]); zY.push(r.zastav[3 - xKto]); }
}
const M = dl.length, p = wX / M, med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)], sr = a => a.reduce((s, x) => s + x, 0) / a.length;
console.log(JSON.stringify({ konf, imya, partij: M, pobedX: +(p * 100).toFixed(1), pm: +(196 * Math.sqrt(p * (1 - p) / M)).toFixed(1), nekonch: +(nich / M * 100).toFixed(1),
  dlMed: +med(dl).toFixed(1), sshSr: +sr(ssh).toFixed(1), dolyaSsh: +(sr(un) * 100).toFixed(1), sshZast: +sr(sz).toFixed(2), zastavX: +sr(zX).toFixed(2), zastavY: +sr(zY).toFixed(2) }));
