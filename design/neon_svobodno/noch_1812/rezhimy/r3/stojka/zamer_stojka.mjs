// Замер «Стойки» (19.12, АРИЗ design/neon_svobodno/ariz_stojka_1812.md) на обвязке критика k2 (noch_1812/rezhimy/r2/k2/k2.mjs): пара Z12–Z12, рука с дрожью DROZH.
// Прототип правила — stojka_proto.patch рядом (в игру не собран): git apply design/neon_svobodno/stojka_1812/stojka_proto.patch перед замером.
// Новое против k2: палец держат по-настоящему (rob.mjs → RUKA.derzhat): прицел виден сопернику h секунд (RUKA.h), ширина — от времени удержания.
// Режимы: bazaD — без режима; stojka — режим (svob.stojka), роботы срывают видимый прицел на свою планету веером (stojka.js → hod, как ум компьютера);
// stojkaN — режим, роботы правила не знают (срывы только случайные). SRYV — доля сорванных, что отпускают сразу (иначе сводят иглу заново).
// node zamer_stojka.mjs <режим> <с> <по> <out.jsonl>;  node zamer_stojka.mjs itog f.jsonl ...
import { readFileSync, appendFileSync } from 'node:fs';
import { novayaPartiya, shag, rng, poslat, luch } from '../../../proby/neon/svobodno/sim.js';
import { konfig } from '../zamer/zamer.mjs';
import { ROB, RUKA } from '../zamer/rob.mjs';
import * as SJ from '../../../proby/neon/svobodno/stojka.js';
import { logit, predict, rng as rngL } from '../../baza/rabota/shedevr/zamer/lib.mjs';
let ZNAET = false, CUR = 1; let SRYV = +(process.env.SRYV ?? 0.3); const hold = {};
RUKA.derzhat = (S, P, iz, x, y, h) => { hold[CUR] = { iz: iz.id, x, y, f0: S.t, h, sv: iz.sorv ?? -1, k: S.t + Math.random() }; return 1; };
const svap = S => { for (const d of S.doma) if (d.vlad) d.vlad = 3 - d.vlad; for (const w of S.voiny) w.vlad = 3 - w.vlad; if (S.pad) S.pad = { 1: S.pad[2], 2: S.pad[1] }; };
function partiya(P, i) { const seed = 5000 + i; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const S = novayaPartiya(P, seed); S.botT = 1e12; S.teleg = {}; hold[1] = hold[2] = null; const r = rng(seed * 7 + 3), rb = { 1: ROB.Z12(seed * 3 + 1), 2: ROB.Z12(seed * 3 + 2) }, t = { 1: 0.4 + r(), 2: 0.4 + r() };
  const F = P.svob.fokus, K = P.svob.stojka, brk = {}, dt = 1 / 30, sily = []; let sek = 1, lid = 0, smen = 0, sorv = 0, sryv = 0, igl = 0, iglS = 0, vid = 0, kadr = 0;
  while (!S.itog && S.t < 300) { shag(S, P, dt); S.sob.length = 0; if (S.itog) break; kadr++;
    for (const s of [1, 2]) { const H = hold[s], d = H && S.doma[H.iz]; if (H && (!d || d.vlad !== s)) { hold[s] = null; S.teleg[s] = null; continue; } if (!H) { S.teleg[s] = null; continue; }
      if (d.sorv != null && d.sorv > H.sv) { H.sv = d.sorv; if (K && K.vkl && S.t - H.f0 >= K.s_ot) { H.f0 = S.t; H.bit = 1; sorv++; if (Math.random() < SRYV) { H.h = 0; sryv++; } } }
      const ht = S.t - H.f0, rbN = F.veer + (F.igla - F.veer) * Math.min(1, ht / F.s);
      if (ht >= H.h) { if (rbN <= 0.1) { igl++; if (H.bit) iglS++; } poslat(S, P, d.id, -1, false, { x: H.x, y: H.y, cel: -1, rb: rbN }); hold[s] = null; S.teleg[s] = null; continue; }
      S.teleg[s] = { ist: [d.id], cel: luch(S, P, d, H.x, H.y).dom, x: H.x, y: H.y, rb: rbN, s: ht, k: H.k }; if (ht >= 0.3) vid++; }
    if (ZNAET) for (const s of [1, 2]) { const T = S.teleg[3 - s]; if (!T || T.k === brk[s] || !(T.s >= K.s_ot + K.um.reakciya_s)) continue; brk[s] = T.k; if (Math.random() > K.um.dolya) continue; const h = SJ.hod(S, P, s, 1 / K.um.dolya); if (h) poslat(S, P, h.d.id, -1, false, h.t); }
    for (const s of (r() < 0.5 ? [1, 2] : [2, 1])) { t[s] -= dt; if (t[s] <= 0 && !hold[s]) { CUR = s; if (s === 2) svap(S); t[s] = rb[s](S, P); if (s === 2) svap(S); S.sob.length = 0; } }
    if (S.t >= sek) { sek++; const v = s => S.doma.reduce((x, d) => x + (d.vlad === s ? d.n : 0), 0) + S.voiny.reduce((x, w) => x + (w.vlad === s), 0), a = v(1), b = v(2);
      sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b), 0]); const l = a / (a + b || 1) > 0.52 ? 1 : a / (a + b || 1) < 0.48 ? 2 : lid; if (l !== lid && lid) smen++; lid = l; } }
  return { i, itog: S.itog, t: +S.t.toFixed(1), smen, sily, sorv, sryv, igl, iglS, vid: +(vid / Math.max(1, kadr)).toFixed(3) };
}
const M1 = q => [1, q.d - 0.5, (q.d - 0.5) * q.tau];
function podognat(igry, K = 5) { const R = rngL(3), por = igry.map((g, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ch = Array(igry.length); por.forEach((i, j) => { ch[i] = j % K; });
  for (let k = 0; k < K; k++) { const X = [], y = [], w = []; igry.forEach((g, i) => { if (ch[i] === k) return; for (const q of g.q) { X.push(M1(q)); y.push(g.pob); w.push(1 / g.q.length); } }); const { b } = logit(X, y, w); igry.forEach((g, i) => { if (ch[i] === k) g.p = g.q.map(q => predict(b, M1(q))); }); } }
function udivlenie(z) { for (const g of z) { const s = g.sily.filter(r => Math.round(r[0]) % 2 === 0), T = Math.max(1e-6, g.t); g.q = s.map(([t, a, b, pd]) => ({ t, tau: Math.min(1, t / T), d: a + b ? a / (a + b) : 0.5, pd })); g.pob = g.itog === 1 ? 1 : g.itog === 2 ? 0 : 0.5; }
  podognat(z); let S = 0, tret = 0; for (const g of z) { const p = [...g.p, g.pob]; let x = 0, tr = 0; for (let i = 1; i < p.length; i++) { const d = (p[i] - p[i - 1]) ** 2; x += d; if (i > p.length * 2 / 3) tr += d; } S += x; tret += x ? tr / x : 0; } return { S: S / z.length, tret: tret / z.length }; }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const lid23 = a => { let n = 0, m = 0; for (const g of a) { if (g.itog !== 1 && g.itog !== 2) continue; const q = g.sily.find(r => r[0] >= g.t * 2 / 3); if (!q || q[1] === q[2]) continue; m++; if ((q[1] > q[2] ? 1 : 2) !== g.itog) n++; } return (100 * n / Math.max(1, m)).toFixed(1) + ' %'; };
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'itog') { const z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
  console.log(['режим', 'партий', 'Σδ²', 'доля в посл. трети', '±(половины)', 'смен лидера', 'лидер 2/3 проиграл', 'побед низа', 'медиана, с', 'дольше 120 с', 'ничьих (300 с)', 'доп.'].join('\t'));
  for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length, sm = f => a.reduce((s, q) => s + (q[f] || 0), 0), u = udivlenie(a), h1 = udivlenie(a.filter((_, i) => i % 2 === 0)), h2 = udivlenie(a.filter((_, i) => i % 2 === 1));
    const dop = `срывов/бой ${(sm('sorv') / N).toFixed(1)}, отпустил сразу ${(sm('sryv') / N).toFixed(1)}, игл/бой ${(sm('igl') / N).toFixed(1)} (из них сорванных и сведённых заново ${(100 * sm('iglS') / Math.max(1, sm('igl'))).toFixed(0)} %), прицел ≥0,3 с виден в ${(100 * sm('vid') / N / 2).toFixed(0)} % кадров на сторону`;
    console.log([k, N, u.S.toFixed(3), u.tret.toFixed(3), h1.tret.toFixed(3) + '/' + h2.tret.toFixed(3), (sm('smen') / N).toFixed(2), lid23(a), (100 * a.filter(q => q.itog === 1).length / N).toFixed(0) + ' %', med(a.map(q => q.t)), a.filter(q => q.t > 120).length, a.filter(q => q.itog !== 1 && q.itog !== 2).length, dop].join('\t')); } }
else { const [rezhim, ot, do_, out] = [cmd, ...ar]; RUKA.on = true; RUKA.drozh = +(process.env.DROZH || 12); ZNAET = rezhim.startsWith('stojka') && rezhim !== 'stojkaN'; if (rezhim === 'stojka1') SRYV = 1;
  const P = konfig('k2', rezhim.startsWith('baza') ? {} : { svob: { stojka: { vkl: true, s_ot: 0.3, otpustit: 2, okno_s: 0.2, um: { reakciya_s: 0.25, dolya: 0.8, min: 4 } } } } /* числа прототипа (в neon.json не внесены) */);
  for (let i = +ot; i < +do_; i++) appendFileSync(out, JSON.stringify({ rezhim, ...partiya(P, i) }) + '\n'); }
