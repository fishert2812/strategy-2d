// Робот-игрок. Играет тем же жестом, что палец: начал с планеты, прихватил соседние, подержал, отпустил в точке. Все планеты жеста бьют в одну точку (zalp.js).
// ruka = { vyb, dob, temp, perv, sigma, derzhit }: sigma — промах пальца в клетках поля (на iPhone 16 клетка — около 44 точек экрана), derzhit — сколько секунд держит.
import * as Z from './zhurnal.mjs';
import { ver, dobor } from './obuchit.mjs';
export const sluchaj = n => { let z = (n * 2654435761 + 12345) >>> 0; return () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
export const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const radius = d => (d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045; // main.js → radius
const mul = (w, x) => w.reduce((s, a, i) => s + a * x[i], 0);
export function robot(G, R, seed) { const r = sluchaj(seed), M = Z.novPamyat(); let sled = R.perv * Math.exp(0.35 * gauss(r)), shT = 0;
  return (S, P) => { if (S.t - shT > 0.2) { Z.zapomnit(M, S); shT = S.t; } if (S.t < sled || S.itog) return null;
    const moi = S.doma.filter(d => d.vlad === 1), T = R.temp; sled = S.t + Math.max(0.15, Math.exp(T.a + T.b * Math.log(Math.max(1, moi.length)) + T.s * gauss(r))); Z.zapomnit(M, S);
    const O = Z.obstanovka(G, S, P, M), para = [], X = []; for (const a of moi) if (G.SIM.zalp(P, a) >= 1) for (const b of S.doma) if (b !== a) { para.push([a, b]); X.push(Z.priznaki(G, S, P, O, a, b)); } if (!X.length) return null;
    const p = ver(R.vyb, X); let q = r(), k = 0; while (k < p.length - 1 && (q -= p[k]) > 0) k++; const [iz, c] = para[k], ist = [iz];
    for (const d of moi) if (d !== iz && d !== c && r() < 1 / (1 + Math.exp(-mul(R.dob, dobor(G, S, P, iz, c, d, M))))) ist.push(d);
    const f = G.SIM.pricel(S, P, iz, c) || c, F = P.svob.fokus, dx = R.sigma * gauss(r), dy = R.sigma * gauss(r), h = R.derzhit * Math.exp(0.5 * gauss(r)), rb = F ? F.veer + (F.igla - F.veer) * Math.min(1, h / F.s) : P.svob.razbros;
    let tk = { x: f.x + dx, y: f.y + dy, cel: -1, dom: null, rb }; if (c.vlad === 1 && Math.hypot(dx, dy) < radius(c) + (P.svob.palec_zapas || 0.2)) tk = { x: c.x, y: c.y, cel: c.id, dom: c };
    // Портал-пушка: луч под пальцем виден, поэтому залп в пустоту или не в ту планету рука не отпускает, а целится заново.
    if (P.svob.vertushka && P.svob.vertushka.vkl) { const L = G.SIM.luch(S, P, iz, tk.x, tk.y); if (L.w && L.w.vert != null && L.dom !== c.id) { sled = S.t + 0.25; return null; } }
    const z = { t: S.t, iz: iz.id, cel: c.id, ist: ist.map(d => d.id), zalpov: 0, mimo: 0, n: 0, svoya: c.vlad === 1 }; // чего хотел и что вышло
    for (const d of ist) { const tq = G.ZL && G.ZL.tochka ? G.ZL.tochka(S, P, z.ist, d.id, tk, rb) : tk; if (!tq) continue; const bylo = d.ochered.length, n = G.SIM.poslat(S, P, d.id, -1, false, tq); if (n) { z.zalpov++; z.n += n; if (d.ochered.length > bylo && d.ochered[d.ochered.length - 1].v < 0) z.mimo++; } }
    M.cel = c.id; M.iz = iz.id; M.ist = z.ist; return z; }; }

// Одна партия робота. q — собранная партия (igra.mjs → sobrat). kazhdyj(z, S, P) — после каждого жеста.
export function partiya(G, q, R, seed, { predel = 200, dt = 1 / 30, kazhdyj = null } = {}) { const { S, P } = q, rb = robot(G, R, seed), g = { zhestov: 0, zalpov: 0, mimo: 0, ruk: 0, svoya: 0, vyshlo: 0, doshlo: 0, poter: 0, zevkov: 0, pauzy: [] }; let pr = null; const pomog = {};
  while (!S.itog && S.t < predel) { G.shag(q, dt); for (const e of S.sob) { if (e.vlad === 1) { if (e.tip === 'vyhod') g.vyshlo++; if (e.tip === 'udar' || e.tip === 'podmoga') g.doshlo++; } if (e.tip === 'zahvat' && e.byl === 1 && e.vlad === 2) { g.poter++; if (!(S.t - (pomog[e.dom] ?? -99) < 6)) g.zevkov++; } } S.sob.length = 0; if (S.itog) break;
    const z = rb(S, P); S.sob.length = 0; if (z) { G.MK.kas(G.MJ, S); g.zhestov++; g.zalpov += z.zalpov; g.mimo += z.mimo; g.ruk += z.ist.length; if (z.svoya) { g.svoya++; pomog[z.cel] = S.t; } if (pr != null) g.pauzy.push(S.t - pr); pr = S.t; if (kazhdyj) kazhdyj(z, S, P); } }
  const hq = S.doma.find(d => d.id === 0); return { itog: S.itog || 0, t: S.t, ...g, planet1: S.doma.filter(d => d.vlad === 1).length, vremya: !!S.neUspel, yadro: hq ? hq.vlad : 0 }; }
