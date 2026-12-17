// Шаг 3: модель руки. node ruka.mjs [поле [n s]] → JSON.
// Залп: M моментов вылета поровну внутри zalp_s после отпускания × N лучей по ширине (веер fokus.veer или игла fokus.igla, доля расстояния вбок; как veer() в sim.js).
// f(t) — доля искр залпа, отпущенного в t, что вошли в цель. t* — лучший миг; f(δ) = f(t* + δ). Рука: δ ~ N(0, σ) → средняя доля и P(f ≥ 0,5).
import { CHASY, sobrat, SIM } from './obshchee.mjs';
import { kolco } from './kolco.mjs';
const M = 7, N = 11, STEP = 0.01;
export function zalpDolya(S, P, d, c, t, rb) { const L = Math.hypot(c.x - d.x, c.y - d.y), ux0 = (c.x - d.x) / L, uy0 = (c.y - d.y) / L, zs = P.svob.zalp_s; let pop = 0;
  for (let m = 0; m < M; m++) { const tv = t + (m + 0.5) * zs / M; for (let j = 0; j < N; j++) { const ug = rb * (2 * j / (N - 1) - 1), un = Math.hypot(1, ug), ux = (ux0 - uy0 * ug) / un, uy = (uy0 + ux0 * ug) / un;
    if (SIM.luch({ ...S, t: tv }, P, d, d.x + ux * L, d.y + uy * L).dom === c.id) pop++; } }
  return pop / (M * N); }
const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2)); function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
export const SHOTS = { mayak: ['hq', [0, 0]], karaul: ['hq', [-2.3, 0]], turniket: [[2.9, -2.9], [-3.7, 0]] };
export function ruka(k, opt = {}) { const { S, P } = sobrat(k), [a, b] = SHOTS[k], H1 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1);
  const d0 = a === 'hq' ? H1 : S.doma.find(d => Math.abs(d.x - a[0]) < 1e-6 && Math.abs(d.y - a[1]) < 1e-6), c = S.doma.find(d => Math.abs(d.x - b[0]) < 1e-6 && Math.abs(d.y - b[1]) < 1e-6);
  const B = { ...S, doma: S.doma.map(q => ({ ...q, ochered: [], vlad: q.id === d0.id ? 1 : q.vlad })) }, d = B.doma[d0.id];
  // период и середина первого окна для центрального луча
  const per = Math.PI / Math.abs(S.kamni.find(q => q.R).w) * (k === 'karaul' ? 2 : 1); let t0 = null; for (let t = 1; t < 1 + per + 2 && t0 == null; t += 0.05) if (SIM.luch({ ...B, t }, P, d, c.x, c.y).dom === c.id) t0 = t;
  if (t0 == null) return { k, oshibka: 'окна нет' }; const out = { k, ot: [d.x, d.y], kuda: [c.x, c.y], period: +per.toFixed(2) };
  for (const [vid, rb] of [['veer', P.svob.fokus.veer], ['igla', P.svob.fokus.igla]]) { const T = [], F = []; for (let t = t0 - 2; t <= t0 + 3; t += STEP) { T.push(t); F.push(zalpDolya(B, P, d, c, t, rb)); }
    let im = 0; F.forEach((f, i) => { if (f > F[im] || f === F[im] && false) im = i; }); // самый ранний максимум; середина плато максимума:
    let i1 = im; while (i1 + 1 < F.length && F[i1 + 1] >= F[im] - 1e-9) i1++; const ic = Math.round((im + i1) / 2), ts = T[ic];
    const f = dl => { const i = Math.round((ts + dl - T[0]) / STEP); return i >= 0 && i < F.length ? F[i] : 0; };
    const tab = []; for (let dl = -0.6; dl <= 0.6001; dl += 0.05) tab.push(+f(dl).toFixed(2));
    const sig = {}; for (const s of [0.1, 0.2, 0.3]) { let E = 0, Pp = 0; for (let x = -4 * s; x <= 4 * s + 1e-9; x += STEP) { const w = Phi((x + STEP / 2) / s) - Phi((x - STEP / 2) / s), v = f(x); E += w * v; if (v >= 0.5) Pp += w; } sig[s] = [+E.toFixed(2), +Pp.toFixed(2)]; }
    let wpol = 0; for (const v of F) if (v >= 0.5) wpol += STEP; // сколько секунд за период залп даёт ≥ половины (на отрезке 5 с ≈ одно окно)
    out[vid] = { fmax: +F[im].toFixed(2), ts: +ts.toFixed(2), okno05: +wpol.toFixed(2), tab, sig }; }
  return out; }
if (import.meta.url === `file://${process.argv[1]}`) { const [k, n, s] = process.argv.slice(2); const K = k ? [k] : Object.keys(SHOTS);
  if (n) { const p = CHASY.spisok.find(q => q.k === k), a = p.sv.kamni[0]; p.sv.kamni = kolco(a.cx, a.cy, a.R, +n, +s, Math.PI / 2, a.w, a.r); }
  for (const q of K) console.log(JSON.stringify({ ...ruka(q), ...(n ? { n: +n, s: +s } : {}) })); }
