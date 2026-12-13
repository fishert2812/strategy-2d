// node zamer.mjs <метка> <пары A-B,..> <полей> <out.jsonl> [JSON правил поверх базы]
import { readFileSync, appendFileSync } from 'node:fs';
import { novayaPartiya, shag, rng } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { ROB } from './rob.mjs';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
export function konfig(pravka = {}) { const P = primenit(RAW, vybrat(RAW.opyty, {})); delete P.sshibka; if (P.rezh) P.rezh.vkl = false; Object.assign(P, pravka); return P; }
const svap = S => { for (const d of S.doma) if (d.vlad) d.vlad = 3 - d.vlad; for (const w of S.voiny) w.vlad = 3 - w.vlad; if (S.zh) { const q = S.zh[1]; S.zh[1] = S.zh[2]; S.zh[2] = q; } };
export function partiya(P, i, a, b) { const seed = 5000 + i, S = novayaPartiya(P, seed); S.botT = 1e12; S.zh = { 1: 0, 2: 0 }; const r = rng(seed * 7 + 3);
  const aNiz = i % 2 === 0, rb = { 1: ROB[aNiz ? a : b](seed * 3 + 1), 2: ROB[aNiz ? b : a](seed * 3 + 2) }, t = { 1: 0.4 + r(), 2: 0.4 + r() };
  const dt = 1 / 30; let sek = 1, lid = 0, smen = 0, minA = 1, minB = 1; const sA = aNiz ? 1 : 2, sB = 3 - sA; const uron = { front: 0, spina: 0, bok: 0 };
  while (!S.itog && S.t < 300) { shag(S, P, dt); S.sob.length = 0; if (S.itog) break;
    const po = r() < 0.5 ? [1, 2] : [2, 1];
    for (const s of po) { t[s] -= dt; if (t[s] <= 0) { if (s === 2) svap(S); t[s] = rb[s](S, P); if (s === 2) svap(S); S.sob.length = 0; } }
    if (S.t >= sek) { sek++; const v = s => S.doma.reduce((x, d) => x + (d.vlad === s ? d.n : 0), 0) + S.voiny.reduce((x, w) => x + (w.vlad === s), 0), va = v(sA), vb = v(sB), dol = va / (va + vb || 1);
      if (S.t > 8) { minA = Math.min(minA, dol); minB = Math.min(minB, 1 - dol); } const l = dol > 0.52 ? 1 : dol < 0.48 ? 2 : lid; if (l !== lid && lid) smen++; lid = l; } }
  const pob = S.itog === sA ? 'a' : S.itog === sB ? 'b' : 0;
  return { i, a, b, pob, t: +S.t.toFixed(1), smen, minPob: +(pob === 'a' ? minA : pob === 'b' ? minB : 0).toFixed(2), zhA: S.zh[sA], zhB: S.zh[sB], et: S.doma.reduce((x, d) => x + (d.et || 0), 0), nit: S.nitIskr || 0, vyh: S.vyh || 0 };
}
if ((process.argv[1] || '').endsWith('zamer.mjs')) { const [metka, pary, n, out, pr] = process.argv.slice(2), P = konfig(pr ? JSON.parse(pr) : {});
  for (const para of pary.split(',')) { const [a, b] = para.split('-'); for (let i = 0; i < +n; i++) appendFileSync(out, JSON.stringify({ cfg: metka, ...partiya(P, i, a, b) }) + '\n'); } }
