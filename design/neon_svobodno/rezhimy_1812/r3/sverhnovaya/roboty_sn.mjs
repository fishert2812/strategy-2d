// Роботы режима «Сверхновая» (рой режимов 18.12, r3). Основа — ../../../konkurs_1712/r3/poroh/roboty_poroh.mjs (partiya, udivlenie, itog).
// Режимы: baza — без Звезды; sn — Звезда в середине (svob.sverhnovaya.vkl). SN='{"predel":25}' — числа без правки neon.json.
// node roboty_sn.mjs partii <rezhim> <с> <по> <семян> <out.jsonl>   — отдельные бои
// node roboty_sn.mjs vechera <rezhim> <с> <по> <семян> <out.jsonl>  — вечера до svob.sverhnovaya.pobed побед (в sn масса Звезды переходит в следующий бой)
// node roboty_sn.mjs itog f.jsonl ... ; node roboty_sn.mjs itogv f.jsonl ...
// Сторона 1 — робот Z12 с рукой (DROZH=12): видит спелую Звезду тем же умом (um.js → zvezda) и бьёт через неё рукой с дрожью. Сторона 2 — компьютер уровня (natyag + ум).
import { readFileSync, appendFileSync } from 'node:fs';
import { shag, poslat, sn } from '../../../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../../../proby/neon/svobodno/natyag.js';
import * as UM from '../../../../../proby/neon/svobodno/um.js';
import * as MK from '../../../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../../../varianty_1612/roboty.mjs';
import { NJ, MJ, MESTA, klyuch } from '../../../polya/pole_ur.mjs';
import { ROB, RUKA } from '../../../zamer/rob.mjs';
import { logit, predict, rng as rngL } from '../../../../baza/rabota/shedevr/zamer/lib.mjs';
const gaussR = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * Math.PI * Math.random());
// Залп рукой в точку tochka (как strelRukoj в zamer/rob.mjs, но цель — точка за Звездой, а не планета).
function rukoj(S, P, d, t) { const F = P.svob.fokus, PX = 390 / P.pole.shir, L = Math.hypot(t.x - d.x, t.y - d.y), g = Math.min(RUKA.g, L * PX), a = RUKA.on ? Math.atan(gaussR() * RUKA.drozh / g) : 0, u = Math.atan2(t.y - d.y, t.x - d.x) + a, h = RUKA.h[0] + Math.random() * (RUKA.h[1] - RUKA.h[0]), rb = F.veer + (F.igla - F.veer) * Math.min(1, h / F.s);
  return poslat(S, P, d.id, -1, false, { x: d.x + Math.cos(u) * L, y: d.y + Math.sin(u) * L, cel: -1, rb }); }
export function partiya(blk, seed, rezhim, m0 = 0) {
  RUKA.on = !!process.env.DROZH; if (RUKA.on) { RUKA.drozh = +process.env.DROZH; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const { S, P, nt } = sobrat(blk, seed, {}); const on = rezhim.startsWith('sn');
  if (on) { P.svob = { ...P.svob, sverhnovaya: { ...P.svob.sverhnovaya, vkl: true, ...(process.env.SN ? JSON.parse(process.env.SN) : {}) } }; sn(P).postavit(S, P); if (m0) sn(P).nasledovat(S, m0); } // Звезду ставим после sobrat: так поле то же, что в базе (семя одно)
  const rb0 = ROB.Z12(seed * 3 + 1), rr = rngL(seed + 77), rb = (S, P) => { if (on && rr() < 0.8) { const z = UM.zvezda(S, P, 1); if (z && rukoj(S, P, z.ist[0], z.tochka)) { S.sob.push({ tip: 'um_zvezda', vlad: 1 }); return 1.2 * (0.6 + rr() * 0.8); } } return rb0(S, P); };
  const sily = [], vz = [], zah = []; let tt = 1, sled = 0, pot = 0, zalpov = 0, umz = { 1: 0, 2: 0 };
  const sil = () => { let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; } for (const w of S.voiny) { if (w.vlad === 1) a += 1; else if (w.vlad === 2) b += 1; } return [a, b]; };
  for (let i = 0; !S.itog && S.t < 300; i++) {
    shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30);
    for (const e of S.sob) { if (e.tip === 'sverhnovaya') { const [a, b] = sil(); vz.push({ t: +S.t.toFixed(1), kto: e.vlad, n: e.n, zv: e.zv == null ? null : +e.zv.toFixed(2), otst: (e.vlad === 1 ? a < b : b < a) ? 1 : 0, v: e.v, vtip: e.v >= 0 ? S.doma[e.v].tip : '-', vvlad: e.v >= 0 ? S.doma[e.v].vlad : -1 }); } if (e.tip === 'zahvat') zah.push([+S.t.toFixed(1), e.dom, e.vlad]); if (e.tip === 'um_zvezda') umz[e.vlad]++; }
    if (S.t >= sled) { sled += 1; const [a, b] = sil(); sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b)]); }
    S.sob.length = 0; if (S.itog) break;
    tt -= 1 / 30; if (tt <= 0) { const bylo = new Set(); for (const d of S.doma) if (d.vlad === 1) for (const o of d.ochered) bylo.add(o); tt = rb(S, P); S.sob.length = 0; MK.kas(MJ, S);
      for (const d of S.doma) if (d.vlad === 1) for (const o of d.ochered) if (!bylo.has(o) && o.tx != null) { zalpov++; if (o.v < 0) pot++; } } // потерянный жест: луч залпа никуда не входит
  }
  const hqId = S.doma.filter(d => d.tip === 'hq').map(d => d.id), padVzr = S.itog && vz.some(x => x.kto === S.itog && hqId.includes(x.v) && zah.some(z => z[1] === x.v && z[2] === S.itog && z[0] >= x.t && z[0] <= x.t + 5)) ? 1 : 0;
  return { itog: S.itog, t: +S.t.toFixed(1), sily, vz, padVzr, pot, zalpov, umz, ost: on ? sn(P).ostatok(S) : 0 };
}
const M1 = q => [1, q.d - 0.5, (q.d - 0.5) * q.tau];
function podognat(igry, K = 5) { const R = rngL(3), por = igry.map((g, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ch = Array(igry.length); por.forEach((i, j) => { ch[i] = j % K; });
  for (let k = 0; k < K; k++) { const X = [], y = [], w = []; igry.forEach((g, i) => { if (ch[i] === k) return; for (const q of g.q) { X.push(M1(q)); y.push(g.pob); w.push(1 / g.q.length); } }); const { b } = logit(X, y, w); igry.forEach((g, i) => { if (ch[i] === k) g.p = g.q.map(q => predict(b, M1(q))); }); } }
function udivlenie(z) { for (const g of z) { const s = g.sily.filter(r => Math.round(r[0]) % 2 === 0), T = Math.max(1e-6, g.t); g.q = s.map(([t, a, b]) => ({ t, tau: Math.min(1, t / T), d: a + b ? a / (a + b) : 0.5 })); g.pob = g.itog === 1 ? 1 : 0; }
  podognat(z); let S = 0, tret = 0; for (const g of z) { const p = [...g.p, g.pob]; let x = 0, tr = 0; for (let i = 1; i < p.length; i++) { const d = (p[i] - p[i - 1]) ** 2; x += d; if (i > p.length * 2 / 3) tr += d; } S += x; tret += x ? tr / x : 0; } return { S: S / z.length, tret: tret / z.length }; }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const smen = a => { let n = 0; for (const q of a) { let zn = 0; for (const [, x, y] of q.sily) { const z = Math.sign(x - y); if (z && zn && z !== zn) n++; if (z) zn = z; } } return n / a.length; };
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + ' %' : '—';
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'partii') { const [rezhim, ot, do_, ns, out] = ar; for (const blk of MESTA.slice(+ot, +do_)) for (let s = 0; s < +ns; s++) { const r = partiya(blk, 9000 + s * 101, rezhim); appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, rezhim, ...r }) + '\n'); } }
if (cmd === 'vechera') { const [rezhim, ot, do_, ns, out] = ar, POB = JSON.parse(readFileSync(new URL('../../../../../proby/neon/svobodno/neon.json', import.meta.url))).svob.sverhnovaya.pobed;
  for (const blk of MESTA.slice(+ot, +do_)) for (let s = 0; s < +ns; s++) { const boi = []; let m = 0, w = [0, 0, 0];
    for (let b = 0; w[1] < POB && w[2] < POB && b < 2 * POB + 2; b++) { const r = partiya(blk, 9000 + s * 101 + b * 7919, rezhim, rezhim.startsWith('sn') ? m : 0); m = r.ost; w[r.itog === 1 ? 1 : r.itog === 2 ? 2 : 0]++; boi.push({ itog: r.itog, t: r.t, vz: r.vz.length, m0: +m.toFixed(1) }); }
    appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, rezhim, boi }) + '\n'); } }
if (cmd === 'itog') { const z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
  console.log(['режим', 'партий', 'Σδ²', 'доля в посл. трети', 'смен лидера', 'побед 1', '±2σ', 'медиана, с', 'ничьих', 'потерянных жестов', 'взрывов/бой', 'боёв со взрывом', 'взрыв 1/2', 'искр во взрыве', 'залп в Звезду ≥0,8 массы', 'взрыв отстающего', 'взрыв в посл. трети', 'Ядро пало от взрыва'].join('\t'));
  for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length, w = a.filter(q => q.itog === 1).length / N, u = udivlenie(a), V = a.flatMap(q => q.vz.map(x => ({ ...x, T: q.t }))), Vz = V.filter(x => x.zv != null);
    console.log([k, N, u.S.toFixed(3), u.tret.toFixed(3), smen(a).toFixed(2), (w * 100).toFixed(1) + ' %', (200 * Math.sqrt(w * (1 - w) / N)).toFixed(1), med(a.map(q => q.t)), a.filter(q => q.itog !== 1 && q.itog !== 2).length, a.reduce((s, q) => s + q.pot, 0) + ' из ' + a.reduce((s, q) => s + q.zalpov, 0), (V.length / N).toFixed(2), pct(a.filter(q => q.vz.length).length, N), V.filter(x => x.kto === 1).length + ' / ' + V.filter(x => x.kto === 2).length, (V.reduce((s, x) => s + x.n, 0) / Math.max(1, V.length)).toFixed(1), pct(Vz.filter(x => x.zv >= 0.8).length, Vz.length), pct(V.filter(x => x.otst).length, V.length), pct(V.filter(x => x.t >= x.T * 2 / 3).length, V.length), pct(a.filter(q => q.padVzr).length, N)].join('\t')); } }
if (cmd === 'itogv') { const POB = JSON.parse(readFileSync(new URL('../../../../../proby/neon/svobodno/neon.json', import.meta.url))).svob.sverhnovaya.pobed, z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
  console.log(['режим', 'вечеров', 'побед вечера 1', 'боёв в вечере (ср.)', 'исход решён в последнем бою', 'победа 1 после поражения 1', 'победа 1 после победы 1', 'взрывов/бой'].join('\t'));
  for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length; let pp = [0, 0], pw = [0, 0], dl = 0, vb = 0, nb = 0, pob = 0;
    for (const q of a) { const b = q.boi, w = [0, 0, 0]; for (const x of b) w[x.itog === 1 ? 1 : x.itog === 2 ? 2 : 0]++; if (w[1] > w[2]) pob++; if (Math.min(w[1], w[2]) === Math.max(w[1], w[2]) - 1 && Math.min(w[1], w[2]) === POB - 1) dl++; /* до последнего боя счёт был равный: 2:2 */ for (let i = 1; i < b.length; i++) { const s = b[i - 1].itog === 1 ? pw : pp; s[1]++; if (b[i].itog === 1) s[0]++; } for (const x of b) { vb += x.vz; nb++; } }
    console.log([k, N, pct(pob, N), (nb / N).toFixed(2), pct(dl, N), pct(pp[0], pp[1]), pct(pw[0], pw[1]), (vb / nb).toFixed(2)].join('\t')); } }
