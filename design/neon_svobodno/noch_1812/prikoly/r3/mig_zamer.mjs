// Замер «Мига» (design/neon_svobodno/ariz_mig_1812.md): роботы с дрожью руки (rob.mjs, RUKA) играют друг с другом; события боя идут в mig.js, как в main.js → sobytiya().
// node mig_zamer.mjs [боёв=200] [пары=Z12-Z12,R-R,Z06-Z18]. Печатает: доля боёв с «Вдохом» и «Выдохом», «Вдох» в победах стороны 1, сорвалось, начала Осады на бой;
// удивление (Σδ², доля в последней трети; прогноз — доля сил) с «Мигом» и без, и совпали ли партии (mig.js боя не трогает). Сторож test_svob_mig.mjs зовёт boj().
import { novayaPartiya, shag, rng } from '../../../../../proby/neon/svobodno/sim.js';
import { sozdat } from '../../../../../proby/neon/svobodno/mig.js';
import { konfig } from '../../../zamer/zamer.mjs';
import { ROB, RUKA } from '../../../zamer/rob.mjs';
RUKA.on = true;
const svap = S => { for (const d of S.doma) if (d.vlad) d.vlad = 3 - d.vlad; for (const w of S.voiny) w.vlad = 3 - w.vlad; };
export const P0 = () => konfig('svob');
// Один бой: сторона 1 — робот a, сторона 2 — b. mig — включить ли mig.js. Math.random на время боя — с семенем (рука дрожит одинаково в обоих прогонах).
export function boj(P, i, a, b, mig = true, DO = 120) { const seed = 7000 + i, S = novayaPartiya(P, seed); S.botT = 1e12; const r = rng(seed * 7 + 3), R0 = Math.random; Math.random = rng(seed * 13 + 1);
  try { const rb = { 1: ROB[a](seed * 3 + 1), 2: ROB[b](seed * 3 + 2) }, t = { 1: 0.4 + r(), 2: 0.4 + r() }, dt = 1 / 30, M = mig ? sozdat({ S: () => S, P: () => P, zvuk() {}, kolco() {}, tryaska() {}, otklik() {}, CV: [0, 1, 2], drozh: () => true }) : null, sily = [];
    let sek = 1; while (!S.itog && S.t < DO) { shag(S, P, dt); if (M) { for (const e of S.sob) { const d = e.dom != null ? S.doma[e.dom] : null; M.sob(e, d); if (e.tip === 'udar') M.ton(d, e); } M.kadr(dt); } S.sob.length = 0; if (S.itog) break;
      for (const s of r() < 0.5 ? [1, 2] : [2, 1]) { t[s] -= dt; if (t[s] <= 0) { if (s === 2) svap(S); t[s] = rb[s](S, P); if (s === 2) svap(S); S.sob.length = 0; } }
      if (S.t >= sek) { sek++; const v = k => S.doma.reduce((x, d) => x + (d.vlad === k ? d.n : 0), 0) + S.voiny.reduce((x, w) => x + (w.vlad === k), 0), x = v(1), y = v(2); sily.push(x + y ? x / (x + y) : 0.5); } }
    return { itog: S.itog || 0, t: +S.t.toFixed(2), sily, mig: M && M.vid() }; } finally { Math.random = R0; } }
// Удивление партии: прогноз p — доля сил стороны 1, в конце — исход (1 победа, 0 иначе); Σδ² и доля его в последней трети ходов прогноза.
export function udivlenie(z) { let S = 0, tr = 0; for (const g of z) { const p = [...g.sily, g.itog === 1 ? 1 : 0]; let x = 0, y = 0; for (let k = 1; k < p.length; k++) { const d = (p[k] - p[k - 1]) ** 2; x += d; if (k > p.length * 2 / 3) y += d; } S += x; tr += x ? y / x : 0; } return { S: S / z.length, tret: tr / z.length }; }
export function svod(z) { const N = z.length, pob = z.filter(g => g.itog === 1), q = f => z.filter(f).length / N;
  return { N, vdoh: q(g => g.mig.vdoh > 0), vdohPob: pob.length ? pob.filter(g => g.mig.vdoh > 0).length / pob.length : 0, vdohBezPob: z.filter(g => g.itog !== 1).reduce((s, g) => s + g.mig.vdoh, 0) / Math.max(1, N - pob.length),
    vydoh: q(g => g.mig.vydoh > 0), vydohNa: z.reduce((s, g) => s + g.mig.vydoh, 0) / N, sorv: z.reduce((s, g) => s + g.mig.sorv, 0) / N, osada: z.reduce((s, g) => s + g.mig.osada[1] + g.mig.osada[2], 0) / N, osadaMax: Math.max(...z.map(g => Math.max(g.mig.osada[1], g.mig.osada[2]))) }; }
if ((process.argv[1] || '').endsWith('mig_zamer.mjs')) { const [N0 = '200', pary = 'Z12-Z12,R-R,Z06-Z18'] = process.argv.slice(2), N = +N0, P = P0(), vse = [], bez = [];
  for (const para of pary.split(',')) { const [a, b] = para.split('-'), z = [], z0 = []; for (let i = 0; i < N; i++) { z.push(boj(P, i, a, b, true)); z0.push(boj(P, i, a, b, false)); } vse.push(...z); bez.push(...z0);
    const s = svod(z), u = udivlenie(z), u0 = udivlenie(z0), sovp = z.every((g, k) => g.itog === z0[k].itog && g.t === z0[k].t), pr = x => (100 * x).toFixed(0) + ' %';
    console.log(`${para.padEnd(8)} боёв ${N} | побед 1 ${pr(z.filter(g => g.itog === 1).length / N)} | Вдох ${pr(s.vdoh)} боёв (в победах ${pr(s.vdohPob)}, в остальных ${s.vdohBezPob.toFixed(2)} на бой), сорвалось ${s.sorv.toFixed(2)} | Выдох ${pr(s.vydoh)} боёв, ${s.vydohNa.toFixed(2)} на бой | Осада ${s.osada.toFixed(2)} начала на бой (наиб. ${s.osadaMax} у стороны) | удивление Σδ² ${u.S.toFixed(3)} / без «Мига» ${u0.S.toFixed(3)}, последняя треть ${u.tret.toFixed(3)} / ${u0.tret.toFixed(3)} | партии совпали: ${sovp ? 'да' : 'НЕТ'}`); }
  const s = svod(vse), u = udivlenie(vse), u0 = udivlenie(bez); console.log(`всего ${vse.length}: Вдох ${(100 * s.vdoh).toFixed(0)} % боёв, Выдох ${(100 * s.vydoh).toFixed(0)} % боёв, Осада ${s.osada.toFixed(2)} на бой; последняя треть ${u.tret.toFixed(3)} (без «Мига» ${u0.tret.toFixed(3)})`); }
