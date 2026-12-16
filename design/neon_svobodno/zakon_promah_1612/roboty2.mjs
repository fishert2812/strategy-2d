// Замер новой версии «Промах заряжает» (svob.promah: заряд на планете-источнике, d.zp) роботами. Основа — roboty_promah.mjs (sobrat, Z12 против соперника уровня, 80 мест × 6 семян).
// node roboty2.mjs partii <baza|promah> <rob: Z12|RUKA|pusto1|pustoVse> <с> <по> <семян> <out.jsonl>
//   Z12      — точный робот;  RUKA — тот же Z12 рукой с дрожью (rob.mjs strelRukoj, RUKA.drozh = env DROZH, по умолч. 12 px), Math.random с зерном партии.
//   pusto1   — Z12, но первый незаряженный залп каждой своей планеты (с её взятия) уходит в пустоту (луч «mimo»), дальше как Z12.
//   pustoVse — Z12, но каждый незаряженный залп уходит в пустоту, каждый заряженный бьёт куда целил робот.
// node roboty2.mjs itog f1.jsonl ...  — таблица (p(t) — модель M1 из design/baza/rabota/shedevr/zamer/dannye.mjs, кросс-подгонка по строке).
import { readFileSync, appendFileSync } from 'node:fs';
import { shag, luch, rPop, bronya } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../varianty_1612/roboty.mjs';
import { NJ, MJ, MESTA, klyuch } from '../polya/pole_ur.mjs';
import { ROB, RUKA } from '../zamer/rob.mjs';
const GAL = { baza: {}, promah: { sv_promah: 'vkl' } };
const m32 = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R0 = Math.random;
function pustota(S, P, d) { for (let a = 0; a < 48; a++) { const f = a * 0.1309, x = d.x + Math.cos(f) * 3, y = d.y + Math.sin(f) * 3, q = luch(S, P, d, x, y); if (q.konec === 'mimo' && q.dom < 0) return { x, y }; } return null; }
export function partiya(blk, seed, nabor, rob) {
  if (rob === 'RUKA') { RUKA.on = true; RUKA.drozh = +(process.env.DROZH || 12); Math.random = m32(seed * 7 + 3); } else { RUKA.on = false; Math.random = R0; }
  const { S, P, nt } = sobrat(blk, seed, GAL[nabor]);
  if (nabor === 'promah' && !P.svob.promah.vkl) throw new Error('галочка не включила закон'); if (nabor === 'baza' && P.svob.promah.vkl) throw new Error('закон включён без галочки');
  const rb = ROB.Z12(seed * 3 + 1); let tt = 1;
  const sch = { 1: { vyhod: 0, mimo: 0, kamen: 0 }, 2: { vyhod: 0, mimo: 0, kamen: 0 } }, kop = { 1: 0, 2: 0 }, trat = { 1: 0, 2: 0 }, perehod = { n: 0, zp: 0 };
  const zal = { 1: { n: 0, zar: 0, ves: 0 }, 2: { n: 0, zar: 0, ves: 0 } }, lishn = { 1: 0, 2: 0 }, zahZar = { 1: 0, 2: 0 }; let zpMax = 0, pustoZalp = 0;
  const VID = new WeakSet(), VOL = new WeakMap(), WV = new WeakMap(), sily = [], zal1 = [], zalZ1 = [], sdelal = new Set(); let zpPrev = S.doma.map(d => d.zp || 0), sledSila = 0;
  const skanZp = () => S.doma.forEach((d, i) => { const z = d.zp || 0, b = zpPrev[i]; if (z > b) kop[d.vlad] += z - b; else if (z < b) trat[d.vlad] += b - z; if (z > zpMax) zpMax = z; zpPrev[i] = z; });
  const skanZal = () => { for (const d of S.doma) for (const o of d.ochered) if (!VID.has(o)) { VID.add(o); const v = { vlad: d.vlad, zp: o.zp || 1, k: o.ost, t: S.t, cel: {}, hit: {} }; VOL.set(o, v); if (v.zp > 1) zarV.push(v); if (!zal[d.vlad]) continue; zal[d.vlad].n++; if (v.zp > 1) { zal[d.vlad].zar++; zal[d.vlad].ves += v.zp; } if (d.vlad === 1) { zal1.push(+S.t.toFixed(1)); if (v.zp > 1) zalZ1.push(+S.t.toFixed(1)); } } };
  const zakryt = v => { for (const c in v.hit) { const h = v.hit[c]; if (h.vzyal && h.k / h.br <= h.g0) lishn[v.vlad]++; if (h.vzyal) zahZar[v.vlad]++; } v.cel = null; };
  const zhivye = new Set(), zarV = [];
  for (let i = 0; !S.itog && S.t < 300; i++) {
    const vl = S.doma.map(d => d.vlad), n0 = S.doma.map(d => d.n), golova = S.doma.map(d => d.ochered[0]), zp0 = S.doma.map(d => d.zp || 0);
    for (const w of S.voiny) if (w.sv && !zhivye.has(w)) zhivye.add(w);
    shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30);
    for (const w of S.voiny) if (w.sv && !WV.has(w) && !zhivye.has(w)) { const o = golova[w.izId]; if (o && VOL.has(o)) WV.set(w, VOL.get(o)); zhivye.add(w); }
    const mesto = new Set(), zah = []; for (const e of S.sob) { if (e.vlad in sch && e.tip in sch[e.vlad]) sch[e.vlad][e.tip]++; if (e.tip === 'mimo' || e.tip === 'kamen' || e.tip === 'vystrel') mesto.add(e.x + ':' + e.y); if (e.tip === 'zahvat') { zah.push(e); sdelal.delete(e.dom); if (zp0[e.dom] > 0) { perehod.n++; perehod.zp += zp0[e.dom]; } } }
    const tek = new Set(S.voiny);
    for (const w of [...zhivye]) { if (tek.has(w) && !w.ubit) continue; zhivye.delete(w); const v = WV.get(w); if (!v || v.zp <= 1 || !v.cel || mesto.has(w.x + ':' + w.y)) continue;
      let best = 1e9, bi = -1; S.doma.forEach((d, k) => { const L = Math.hypot(d.x - w.x, d.y - w.y) - rPop(P, d); if (L < best) { best = L; bi = k; } }); if (bi < 0) continue;
      let h = v.hit[bi]; if (!h) { if (vl[bi] === v.vlad) continue; h = v.hit[bi] = { g0: n0[bi], br: bronya(S, P, S.doma[bi]), k: 0, vzyal: false }; } h.k++; if (zah.some(e => e.dom === bi && e.vlad === v.vlad)) h.vzyal = true; }
    skanZal(); skanZp();
    if (S.t >= sledSila) { sledSila += 1; let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; } for (const w of S.voiny) { if (w.vlad === 1) a += w.usil || 1; else if (w.vlad === 2) b += w.usil || 1; } sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b)]); }
    S.sob.length = 0; if (S.itog) break;
    tt -= 1 / 30; if (tt <= 0) { const novo = new Set(); for (const d of S.doma) for (const o of d.ochered) novo.add(o); tt = rb(S, P); S.sob.length = 0; MK.kas(MJ, S);
      if (rob === 'pusto1' || rob === 'pustoVse') for (const d of S.doma) if (d.vlad === 1) for (const o of d.ochered) if (!novo.has(o) && !((o.zp || 1) > 1) && (rob === 'pustoVse' || !sdelal.has(d.id))) { const q = pustota(S, P, d); if (q) { o.tx = q.x; o.ty = q.y; o.cel = -1; o.v = -1; sdelal.add(d.id); pustoZalp++; } }
      skanZal(); skanZp(); }
  }
  skanZp(); Math.random = R0;
  for (const v of zarV) zakryt(v);
  return { itog: S.itog, t: +S.t.toFixed(1), sch, kop, trat, ost: { 1: S.doma.filter(d => d.vlad === 1).reduce((s, d) => s + (d.zp || 0), 0), 2: S.doma.filter(d => d.vlad === 2).reduce((s, d) => s + (d.zp || 0), 0) }, perehod, zal, lishn, zahZar, zpMax, pustoZalp, sily, zal1, zalZ1, nZar: zarV.length };
}
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; }, pc = (a, b) => (b ? (a / b * 100).toFixed(1) : '—') + ' %';
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'partii') { const [nabor, rob, ot, do_, ns, out] = ar; for (const blk of MESTA.slice(+ot, +do_)) for (let s = 0; s < +ns; s++) { const r = partiya(blk, 9000 + s * 101, nabor, rob); appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, nabor, rob, ...r }) + '\n'); } }
import { logit, predict, rng as rngL } from '../../baza/rabota/shedevr/zamer/lib.mjs';
// p(t): модель M1 [1, d−0,5, (d−0,5)·tau], d = сила 1 / (сила 1 + сила 2), tau = t / длина; кросс-подгонка K = 5, вес точки 1/число точек (как podognatP в dannye.mjs)
const M1 = q => [1, q.d - 0.5, (q.d - 0.5) * q.tau];
function podognat(igry, K = 5) { const R = rngL(3), por = igry.map((g, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ch = Array(igry.length); por.forEach((i, j) => { ch[i] = j % K; });
  for (let k = 0; k < K; k++) { const X = [], y = [], w = []; igry.forEach((g, i) => { if (ch[i] === k) return; for (const q of g.q) { X.push(M1(q)); y.push(g.pob); w.push(1 / g.q.length); } }); const { b } = logit(X, y, w); igry.forEach((g, i) => { if (ch[i] === k) g.p = g.q.map(q => predict(b, M1(q))); }); } }
function udivlenie(z) { for (const g of z) { const s = g.sily.filter(r => Math.round(r[0]) % 2 === 0), T = Math.max(1e-6, g.t); g.q = s.map(([t, a, b]) => ({ t, tau: Math.min(1, t / T), d: a + b ? a / (a + b) : 0.5 })); g.pob = g.itog === 1 ? 1 : 0; }
  podognat(z); const o = { S: 0, tret: 0, moj: 0, mojZ: 0, vremMoj: 0, vremMojZ: 0, p0: 0, n: z.length };
  for (const g of z) { const p = [...g.p, g.pob], tt = [...g.q.map(q => q.t), g.t]; let x = 0, tr = 0, mj = 0, mz = 0, vm = 0, vz = 0; const L = p.length - 1;
    for (let i = 1; i < p.length; i++) { const d = (p[i] - p[i - 1]) ** 2, t0 = tt[i - 1]; x += d; if (i > p.length * 2 / 3) tr += d; const m = g.zal1.some(v => v >= t0 - 1 && v < t0 + 1), mz2 = g.zalZ1.some(v => v >= t0 - 1 && v < t0 + 1); if (m) { mj += d; vm++; } if (mz2) { mz += d; vz++; } }
    o.S += x; o.p0 += g.p[0]; o.tret += x ? tr / x : 0; o.moj += x ? mj / x : 0; o.mojZ += x ? mz / x : 0; o.vremMoj += L ? vm / L : 0; o.vremMojZ += L ? vz / L : 0; }
  for (const k of ['S', 'tret', 'moj', 'mojZ', 'vremMoj', 'vremMojZ', 'p0']) o[k] /= z.length; return o; }
function smeny(g) { let zn = 0, n = 0; for (const [, a, b] of g.sily) { const s = Math.sign(a - b); if (!s) continue; if (zn && s !== zn) n++; zn = s; } return n; }
function vozvrat(g) { const r = g.sily.find(q => q[0] >= 20); if (!r || r[1] === r[2]) return 0; const otst = r[1] < r[2] ? 1 : 2; return g.itog === otst ? 1 : 0; }
if (cmd === 'itog') { const z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.nabor + ' / ' + q.rob] = gr[q.nabor + ' / ' + q.rob] || []).push(q);
  const st = ['набор / робот', 'партий', 'побед 1', 'медиана, с', '>120 с', 'зря у 1', 'зря у 2', 'копит 1/2 за партию', 'тратит 1/2', 'перешло захватом (раз / заряд)', 'залпов с весом>1, 1/2', 'ср. вес заряж. залпа 1/2', 'заряж. залп взял планету 1/2', 'из них не взял бы обычный 1/2', 'смен лидера', 'возврат (отстающий на 20 с победил)', 'бюджет w(1−w)', 'ср. Σδ²', 'доля в посл. трети', 'доля в 2 с после залпа 1 (доля времени)', 'то же после заряж. залпа 1 (доля времени)', 'макс. заряд на планете ср / макс', 'залпов в пустоту/партию'];
  const rows = [];
  for (const [k, a] of Object.entries(gr)) { const N = a.length, S = f => a.reduce((s, q) => s + f(q), 0), f2 = f => (S(f) / N).toFixed(2), w = a.filter(q => q.itog === 1).length / N, u = udivlenie(a), zr = s => pc(S(q => q.sch[s].mimo + q.sch[s].kamen), S(q => q.sch[s].vyhod)), dz = s => pc(S(q => q.zal[s].zar), S(q => q.zal[s].n)), vz = s => (S(q => q.zal[s].ves) / Math.max(1, S(q => q.zal[s].zar))).toFixed(2);
    rows.push([k, N, pc(w * N, N), med(a.map(q => q.t)), pc(a.filter(q => q.t > 120).length, N), zr(1), zr(2), `${f2(q => q.kop[1])} / ${f2(q => q.kop[2])}`, `${f2(q => q.trat[1])} / ${f2(q => q.trat[2])}`, `${f2(q => q.perehod.n)} / ${f2(q => q.perehod.zp)}`, `${dz(1)} / ${dz(2)}`, `${vz(1)} / ${vz(2)}`, `${f2(q => q.zahZar[1])} / ${f2(q => q.zahZar[2])}`, `${f2(q => q.lishn[1])} / ${f2(q => q.lishn[2])}`, f2(smeny), pc(S(vozvrat), N), (w * (1 - w)).toFixed(3), u.S.toFixed(3), u.tret.toFixed(3), `${u.moj.toFixed(3)} (${u.vremMoj.toFixed(3)})`, `${u.mojZ.toFixed(3)} (${u.vremMojZ.toFixed(3)})`, `${f2(q => q.zpMax)} / ${Math.max(...a.map(q => q.zpMax)).toFixed(1)}`, f2(q => q.pustoZalp)]); }
  st.forEach((s, i) => console.log([s, ...rows.map(r => r[i])].join('\t'))); }
