// Замер «Ставки» (19.12, АРИЗ design/neon_svobodno/ariz_stavka_1812.md) на обвязке критика k2 (noch_1812/rezhimy/r2/k2/k2.mjs): пара Z12–Z12, рука с дрожью DROZH.
// Режимы: baza — без режима; stavka — режим в игре (svob.stavka), роботы знают правило: Ядро без запаса — веером (stavka.js → tochka); stavkaN — режим, роботы правила не знают.
// node zamer_stavka.mjs <режим> <с> <по> <out.jsonl>;  node zamer.mjs itog f.jsonl ...
import { readFileSync, appendFileSync } from 'node:fs';
import { novayaPartiya, shag, rng } from '../../../proby/neon/svobodno/sim.js';
import { konfig } from '../zamer/zamer.mjs';
import { ROB, RUKA, strelRukoj } from '../zamer/rob.mjs';
import * as ST from '../../../proby/neon/svobodno/stavka.js';
import * as UM from '../../../proby/neon/svobodno/um.js';
import { logit, predict, rng as rngL } from '../../baza/rabota/shedevr/zamer/lib.mjs';
let ZNAET = false; // робот знает «Ставку»: Ядро без запаса бьёт веером (рука не держит), как ум компьютера
const robZ = s => { const base = ROB.Z12(s), r = rng(s + 11); return (S, P) => { if (ZNAET) { const h = UM.hod(S, P, 1, 1); if (h && h.c.tip === 'hq' && h.c.vlad === 2 && ST.tochka(S, P, h.ist, h.c)) { const h0 = RUKA.h; RUKA.h = [0, 0]; let n = 0; for (const d of h.ist) n += strelRukoj(S, P, d, h.c); RUKA.h = h0; if (n) return 1.2 * (0.6 + r() * 0.8); } } return base(S, P); }; };
const svap = S => { for (const d of S.doma) if (d.vlad) d.vlad = 3 - d.vlad; for (const w of S.voiny) w.vlad = 3 - w.vlad; if (S.pad) S.pad = { 1: S.pad[2], 2: S.pad[1] }; };
function partiya(P, i) { const seed = 5000 + i; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const S = novayaPartiya(P, seed); S.botT = 1e12; const r = rng(seed * 7 + 3), rb = { 1: robZ(seed * 3 + 1), 2: robZ(seed * 3 + 2) }, t = { 1: 0.4 + r(), 2: 0.4 + r() };
  const dt = 1 / 30, sily = [], sch = { k2_volna: [], k2_stavka: 0, zahvat: 0 }; let sek = 1, lid = 0, smen = 0, klS = 0, stN = 0;
  while (!S.itog && S.t < 300) { shag(S, P, dt); for (const e of S.sob) { if (e.tip === 'k2_volna') sch.k2_volna.push([+S.t.toFixed(1), e.vlad]); if (e.tip === 'stavka') sch.k2_stavka++; } S.sob.length = 0; if (S.itog) break;
    for (const s of (r() < 0.5 ? [1, 2] : [2, 1])) { t[s] -= dt; if (t[s] <= 0) { if (s === 2) svap(S); t[s] = rb[s](S, P); if (s === 2) svap(S); S.sob.length = 0; } }
    if (S.t >= sek) { sek++; const v = s => S.doma.reduce((x, d) => x + (d.vlad === s ? d.n : 0), 0) + S.voiny.reduce((x, w) => x + (w.vlad === s), 0), a = v(1), b = v(2), pd = S.pad ? S.pad[1] - S.pad[2] : 0;
      sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b), pd]); const l = a / (a + b || 1) > 0.52 ? 1 : a / (a + b || 1) < 0.48 ? 2 : lid; if (l !== lid && lid) smen++; lid = l; } }
  if (S.klyuch) klS = 1; stN = S.stN || 0;
  return { i, itog: S.itog, t: +S.t.toFixed(1), smen, sily, volny: sch.k2_volna, stavok: stN, stavka_proigr: sch.k2_stavka, pad: S.pad || null };
}
let PD = false; const M1 = q => PD ? [1, q.d - 0.5, (q.d - 0.5) * q.tau, q.pd, q.pd * q.tau] : [1, q.d - 0.5, (q.d - 0.5) * q.tau];
function podognat(igry, K = 5) { const R = rngL(3), por = igry.map((g, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ch = Array(igry.length); por.forEach((i, j) => { ch[i] = j % K; });
  for (let k = 0; k < K; k++) { const X = [], y = [], w = []; igry.forEach((g, i) => { if (ch[i] === k) return; for (const q of g.q) { X.push(M1(q)); y.push(g.pob); w.push(1 / g.q.length); } }); const { b } = logit(X, y, w); igry.forEach((g, i) => { if (ch[i] === k) g.p = g.q.map(q => predict(b, M1(q))); }); } }
function udivlenie(z) { for (const g of z) { const s = g.sily.filter(r => Math.round(r[0]) % 2 === 0), T = Math.max(1e-6, g.t); g.q = s.map(([t, a, b, pd]) => ({ t, tau: Math.min(1, t / T), d: a + b ? a / (a + b) : 0.5, pd })); g.pob = g.itog === 1 ? 1 : g.itog === 2 ? 0 : 0.5; }
  podognat(z); let S = 0, tret = 0; for (const g of z) { const p = [...g.p, g.pob]; let x = 0, tr = 0; for (let i = 1; i < p.length; i++) { const d = (p[i] - p[i - 1]) ** 2; x += d; if (i > p.length * 2 / 3) tr += d; } S += x; tret += x ? tr / x : 0; } return { S: S / z.length, tret: tret / z.length }; }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
// лидер на 2/3 боя проиграл (мерка m4)
const lid23 = a => { let n = 0, m = 0; for (const g of a) { if (g.itog !== 1 && g.itog !== 2) continue; const q = g.sily.find(r => r[0] >= g.t * 2 / 3); if (!q || q[1] === q[2]) continue; m++; if ((q[1] > q[2] ? 1 : 2) !== g.itog) n++; } return (100 * n / Math.max(1, m)).toFixed(1) + ' %'; };
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'itog') { const z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
  console.log(['режим', 'партий', 'Σδ²', 'доля в посл. трети', '±(половины)', 'смен лидера', 'лидер 2/3 проиграл', 'побед низа', 'медиана, с', 'дольше 120 с', 'ничьих (300 с)', 'доп.'].join('\t'));
  for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length; PD = k.startsWith('bez'); const u = udivlenie(a), h1 = udivlenie(a.filter((_, i) => i % 2 === 0)), h2 = udivlenie(a.filter((_, i) => i % 2 === 1));
    const dop = k.startsWith('bez') ? 'волн/матч ' + (a.reduce((s, q) => s + q.volny.length, 0) / N).toFixed(2) + ', ответный удар ≤20 с ' + (() => { let n = 0, m = 0; for (const q of a) for (let j = 1; j < q.volny.length; j++) { m++; if (q.volny[j][1] !== q.volny[j - 1][1] && q.volny[j][0] - q.volny[j - 1][0] <= 20) n++; } return m ? (100 * n / m).toFixed(0) + ' %' : '—'; })() + ', матч 2:2 ' + (100 * a.filter(q => q.pad && Math.min(q.pad[1], q.pad[2]) === 2).length / N).toFixed(0) + ' %'
      : k.startsWith('stavka') ? 'ставок/бой ' + (a.reduce((s, q) => s + q.stavok, 0) / N).toFixed(1) + ', проиграно ' + (100 * a.reduce((s, q) => s + q.stavka_proigr, 0) / Math.max(1, a.reduce((s, q) => s + q.stavok, 0))).toFixed(0) + ' %' : '';
    console.log([k, N, u.S.toFixed(3), u.tret.toFixed(3), h1.tret.toFixed(3) + '/' + h2.tret.toFixed(3), (a.reduce((s, q) => s + q.smen, 0) / N).toFixed(2), lid23(a), (100 * a.filter(q => q.itog === 1).length / N).toFixed(0) + ' %', med(a.map(q => q.t)), a.filter(q => q.t > 120).length, a.filter(q => q.itog !== 1 && q.itog !== 2).length, dop].join('\t')); } }
else { const [rezhim, ot, do_, out, pr] = [cmd, ...ar]; if (process.env.RUKA_H) RUKA.h = JSON.parse(process.env.RUKA_H); RUKA.on = true; RUKA.drozh = +(process.env.DROZH || 12); const baza = rezhim.split('_')[0];
  ZNAET = rezhim === 'stavka'; const P = konfig('k2', rezhim === 'baza' ? {} : { svob: { stavka: { vkl: true, ...(pr ? JSON.parse(pr) : {}) } } });
  for (let i = +ot; i < +do_; i++) appendFileSync(out, JSON.stringify({ rezhim, ...partiya(P, i) }) + '\n'); }
