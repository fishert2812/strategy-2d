// Замер «Ушко» (конкурс 21.12, r5). Копия poroh_1712/razrush.mjs, правило — в КОПИИ sim.js (svUshko). Пишет партии в формате roboty_poroh.mjs.
// DROZH=12 nice node ushko.mjs p <osn>.<strat>.- <место с> <по> <семя с> <по> out.jsonl
//   osn: baza — правило выключено (usil.ushko 1: геометрию ушка считаем, веса нет); ush — usil.ushko USH (1,5), shchel SHCH (1,2)
//   strat (сторона 1): Z — обычный Z12 с рукой; ush — охотник: ищет угол через ушко в чужую планету, держит 0,8 с (прицел виден: S.teleg[1]), стреляет иглой с дрожью; ушка нет — Z12
//   в jsonl сверх формата: zl [залпов 1, 2], zu [залпов через ушко 1, 2], zh [искр ушка в чужое Ядро 1, 2], oh [поисков, выстрелов, игл в цель (≥ половины искр прошли ушко и вошли в цель; хвост прошивки взятой цели — в счёт), искр, искр ушко+цель], igly [[оценка руки p, попала, в Ядро]]
//   PMIN — охотник берёт ушко, только если оценка руки p ≥ PMIN (0,3): в щель шириной в полградуса человек не целит; выбирает max p × (2 у Ядра), wall — партия оборвана по времени
import { appendFileSync } from 'node:fs';
import { shag, poslat, luch, rPop } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../varianty_1612/roboty.mjs';
import { NJ, MJ, MESTA, klyuch } from '../polya/pole_ur.mjs';
import { ROB, RUKA } from '../zamer/rob.mjs';
const USH = +(process.env.USH || 1.5), SHCH = +(process.env.SHCH || 1.2), WALL = +(process.env.WALL || 90);
const PMIN = +(process.env.PMIN ?? 0.3), erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
// оценка руки: вероятность, что игла с дрожью DROZH ляжет в отрезок полушириной hw (как shchel.mjs автора)
const pRuki = (P, d, c, hw) => { const L = Math.hypot(c.x - d.x, c.y - d.y), g = Math.min(RUKA.g, L * 390 / P.pole.shir), sig = Math.atan(RUKA.drozh / g); return erf(hw / (sig * Math.SQRT2)); };
const gaussR = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * Math.PI * Math.random());
const pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya), nado = (c, P) => c.n * (P.doma[c.tip].bronya || 1) + 2;
const moiF = S => S.doma.filter(d => d.vlad === 1 && d.n >= 2 && !d.ochered.length);
// Отрезки углов с планеты d, где луч проходит ушко и входит в чужую планету (не тело своего ушка). Шаг 0,5° (720 углов на круг), только в секторе ушек.
function ushki(S, P, d) { const sh = P.svob.usil.shchel, tela = [...S.doma.filter(q => q.vlad !== 1).map(q => ({ x: q.x, y: q.y, r: rPop(P, q) })), ...(S.kamni || []).map(k => { const p = k.R ? { x: k.cx + k.R * Math.cos(k.f + k.w * S.t), y: k.cy + k.R * Math.sin(k.f + k.w * S.t) } : { x: k.cx, y: k.cy }; return { x: p.x, y: p.y, r: k.r }; })], STEP = Math.PI / 360, ugly = new Set();
  for (let i = 0; i < tela.length; i++) for (let j = i + 1; j < tela.length; j++) { const A = tela[i], B = tela[j], L = Math.hypot(A.x - B.x, A.y - B.y), f = L - A.r - B.r; if (f <= 0 || f > sh) continue;
    const ex = (B.x - A.x) / L, ey = (B.y - A.y) / L, a1 = Math.atan2(A.y + ey * A.r - d.y, A.x + ex * A.r - d.x), a2 = Math.atan2(B.y - ey * B.r - d.y, B.x - ex * B.r - d.x); let da = a2 - a1; da = Math.atan2(Math.sin(da), Math.cos(da));
    const k1 = Math.floor(Math.min(a1, a1 + da) / STEP), k2 = Math.ceil(Math.max(a1, a1 + da) / STEP); for (let k = k1; k <= k2; k++) ugly.add(k); }
  const ks = [...ugly].sort((a, b) => a - b), ryad = ks.map(k => { const u = k * STEP, q = luch(S, P, d, d.x + Math.cos(u) * 20, d.y + Math.sin(u) * 20, -1), c = q.dom >= 0 ? S.doma[q.dom] : null; return c && c.vlad !== 1 && q.w.ush && !q.w.ushP.includes(c.id) ? c.id : -1; }), otr = [];
  for (let i = 0; i < ks.length; i++) { if (ryad[i] < 0) continue; let m = i; while (m + 1 < ks.length && ks[m + 1] === ks[m] + 1 && ryad[m + 1] === ryad[i]) m++; otr.push({ c: S.doma[ryad[i]], u: (ks[i] + ks[m]) / 2 * STEP, n: m - i + 1 }); i = m; }
  return otr; }
function vybor(S, P) { let l = null; for (const d of moiF(S)) { const k = pol(d, P); if (k < 2) continue; for (const o of ushki(S, P, d)) { const c = o.c, hq = c.tip === 'hq' && c.vlad === 2, ves = hq ? USH * P.svob.usil.hq : USH;
      if (!(hq && k >= 4 || !hq && k * ves >= nado(c, P))) continue; const p = pRuki(P, d, c, o.n * Math.PI / 720); if (p < PMIN) continue; const v = p * (hq ? 2 : 1); if (!l || v > l.v) l = { d, c, u: o.u, v, p }; } } return l; }
function strelUsh(S, P, d, c, u) { const L = Math.hypot(c.x - d.x, c.y - d.y), g = Math.min(RUKA.g, L * 390 / P.pole.shir), a = u + Math.atan(gaussR() * RUKA.drozh / g);
  return poslat(S, P, d.id, -1, false, { x: d.x + Math.cos(a) * L, y: d.y + Math.sin(a) * L, cel: -1, rb: P.svob.fokus.igla }); }
export function partiya(blk, seed, rezhim) {
  const [osn, strat] = rezhim.split('.');
  RUKA.on = !!process.env.DROZH; if (RUKA.on) { RUKA.drozh = +process.env.DROZH; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const { S, P, nt } = sobrat(blk, seed, {});
  P.svob = { ...P.svob, usil: { ...P.svob.usil, ushko: osn === 'ush' ? USH : 1, shchel: SHCH }, ...(osn === 'prav' ? { ushko: { shchel: SHCH, korm: +(process.env.KORM || 1), kraj: +(process.env.KRAJ || 0.5), kroshit: +(process.env.KROSH || 1), kraj_hi: +(process.env.KHI || 0), cr_min: +(process.env.CRMIN || 0) } } : {}) }; // r8: правило «Ушко-2» по тексту карточки
  if (process.env.UM) nt.um = +process.env.UM; // r8: ум компьютера, как в poroh_1712/razrush.mjs
  const rb0 = ROB.Z12(seed * 3 + 1), F = P.svob.fokus, OH = { der: null, n: [0, 0, 0, 0, 0], z: new Map() };
  const rb = strat === 'Z' ? rb0 : strat === 'ush' ? (S, P) => { const l = vybor(S, P); if (!l) return rb0(S, P); OH.n[0]++; OH.der = { ...l, t0: S.t }; return 0.85; } : null; if (!rb) throw new Error('нет стратегии ' + strat);
  const zl = { 1: new Set(), 2: new Set() }, zu = { 1: new Set(), 2: new Set() }, zh = [0, 0, 0];
  const por = [0, 0, 0], zah = [], sily = [], kip = { 1: 0, 2: 0 }, ves = { 1: [0, 0], 2: [0, 0] }, vol = { 1: [0, 0], 2: [0, 0] }, ots = { 1: 0, 2: 0 }; let tt = 1, sled = 0; const t0w = Date.now(); let wall = false;
  for (let i = 0; !S.itog && S.t < 300; i++) {
    if ((i & 255) === 0 && (Date.now() - t0w) / 1000 > WALL) { wall = true; break; }
    if (OH.der) { const o = OH.der, s = S.t - o.t0; if (o.d.vlad !== 1 || o.c.vlad === 1) { OH.der = null; S.teleg = {}; } else if (s >= F.s) { OH.der = null; S.teleg = {}; const nw = ushki(S, P, o.d).filter(q => q.c === o.c).sort((a, b) => b.n - a.n)[0], u = nw ? nw.u : o.u; const k0 = o.d.ochered.length;
        if (process.env.DBG) console.log("FIRE", S.t.toFixed(1), "d", o.d.id, "c", o.c.id, o.c.tip, "u", u.toFixed(3), "nw", nw && nw.n, "pol", pol(o.d,P)); if (strelUsh(S, P, o.d, o.c, u) && o.d.ochered.length > k0) { OH.n[1]++; const z = o.d.ochered[o.d.ochered.length - 1].z; if (z != null) OH.z.set(z, { cel: o.c.id, n: 0, ok: 0, p: o.p, hq: o.c.tip === 'hq' }); } }
      else S.teleg = { 1: { ist: [o.d.id], cel: o.c.id, x: o.d.x + Math.cos(o.u) * 5, y: o.d.y + Math.sin(o.u) * 5, rb: Math.max(F.igla, F.veer - (F.veer - F.igla) * Math.min(1, s / F.s)), s } }; }
    shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30);
    for (const e of S.sob) { if (e.tip === 'iskra_k' && (e.vlad === 1 || e.vlad === 2) && e.z != null) { zl[e.vlad].add(e.z); if (e.ush) { zu[e.vlad].add(e.z); if (e.hq) zh[e.vlad]++; } const h = e.vlad === 1 && OH.z.get(e.z); if (h) { if (process.env.DBG) console.log("Z", e.z, "cel", h.cel, "dom", e.dom, "ush", e.ush); h.n++; if (e.ush && (e.dom === h.cel || e.dom >= 0 && S.doma[h.cel].vlad === 1)) h.ok++; /* хвост прошивки после взятия цели — тоже попадание */ } }
      if (e.tip === 'zahvat') zah.push([+S.t.toFixed(2), e.dom]); if (e.tip === 'kipit') kip[e.vlad]++; if ((e.tip === 'udar' || e.tip === 'zahvat') && e.vlad in ves && e.ur != null) { ves[e.vlad][0] += e.ur; ves[e.vlad][1]++; } }
    if (S.t >= sled) { sled += 1; let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; } for (const w of S.voiny) { if (w.vlad === 1) a += w.usil || 1; else if (w.vlad === 2) b += w.usil || 1; } sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b)]); }
    S.sob.length = 0; if (S.itog) break;
    tt -= 1 / 30; if (tt <= 0) { tt = rb(S, P); S.sob.length = 0; MK.kas(MJ, S); }
  }
  const igly = []; for (const h of OH.z.values()) { if (h.n && h.ok * 2 >= h.n) OH.n[2]++; OH.n[3] += h.n; OH.n[4] += h.ok; igly.push([+h.p.toFixed(2), h.n && h.ok * 2 >= h.n ? 1 : 0, h.hq ? 1 : 0]); }
  let mel = 0; for (let i = 0; i < zah.length; i++) { let k = 0; for (let j = i; j < zah.length && zah[j][0] - zah[i][0] <= 15; j++) if (zah[j][1] === zah[i][1]) k++; mel = Math.max(mel, k); }
  return { korm: S._korm || 0, kormV: S._kormV || [0, 0, 0], krosh: S._kroshit || 0, krZalp: S._krZalp || 0, krZbez: S._krZbez || 0, zl: [zl[1].size, zl[2].size], zu: [zu[1].size, zu[2].size], zh: [zh[1], zh[2]], oh: OH.n, igly, wall, por, mel, itog: S.itog, t: +S.t.toFixed(1), vol, ots, para: null, mestOk: null, kip, ves, sily };
}
const [cmd, rezhim, m0, m1, s0, s1, out] = process.argv.slice(2);
if (cmd === 'p') { const im = rezhim + (process.env.TAG ? '.' + process.env.TAG : ''); for (const blk of MESTA.slice(+m0, +m1)) for (let s = +s0; s < +s1; s++) { const r = partiya(blk, 9000 + s * 101, rezhim); appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, rezhim: im, ...r }) + '\n'); } }
