// Роботы для законов 2–3 (16.12). Основа — ../zakon_promah_1612/roboty2.mjs (sobrat, Z12 против соперника уровня, 80 мест × 6 семян, удивление M1).
// node roboty23.mjs partii <rezhim> <с> <по> <семян> <out.jsonl>
//   rezhim: baza — без закона; dz<i><o> — «Дуэль законов», пара pary[i], o=0 как в паре, o=1 наоборот (семя закона = i + 32·o);
//           mest — «Месть», компьютер проиграл прошлую: на komp_s c он ставит камень на komp_dolya пути от Ядра игрока к своей ближней планете (правило main.js:915)
// node roboty23.mjs itog f.jsonl ... — таблица
import { readFileSync, appendFileSync } from 'node:fs';
import { shag, mest } from '../../../proby/neon/svobodno/sim.js';
import { duelZakonov } from '../../../proby/neon/svobodno/opyty.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import { poslat } from '../../../proby/neon/svobodno/sim.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../varianty_1612/roboty.mjs';
import { RAW, NJ, MJ, MESTA, klyuch } from '../polya/pole_ur.mjs';
import { ROB, RUKA } from '../zamer/rob.mjs';
import { logit, predict, rng as rngL } from '../../baza/rabota/shedevr/zamer/lib.mjs';
export function partiya(blk, seed, rezhim) {
  RUKA.on = !!process.env.DROZH; if (RUKA.on) { RUKA.drozh = +process.env.DROZH; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; } /* 17.12: DROZH=12 — рука с дрожью (как roboty2.mjs), случай с зерном партии */ const ruch = rezhim === 'vse3' ? { sv_final: 'vkl', sv_volosok: 'vkl', sv_shram: 'vkl' } /* 17.12: три галочки вечера разом — проверка, что вместе не ломаются */ : rezhim.startsWith('final') ? { sv_final: 'vkl' } : rezhim === 'volosok' ? { sv_volosok: 'vkl' } : rezhim === 'shram' ? { sv_shram: 'vkl' } : rezhim === 'mest' ? { sv_mest: 'vkl' } : rezhim.startsWith('dz') ? { sv_duelz: 'vkl' } : {};
  const { S, P, nt } = sobrat(blk, seed, ruch); let para = null, mestOk = null, kamen = null;
  if (rezhim.startsWith('dz') && process.env.SILA) { const s = JSON.parse(process.env.SILA), Z = P.svob.duel_zakonov; Z.sila = { ...Z.sila }; for (const k in s) Z.sila[k] = { ...Z.sila[k], ...s[k] }; } /* 17.12: SILA='{"kom":{"za_kletku":0.03}}' — проба чисел силы законов без правки neon.json */
  if (rezhim.startsWith('dz')) { para = duelZakonov(RAW, P, +rezhim[2] + 32 * +rezhim[3]); if (!para) throw new Error('дуэль не включилась'); }
  if (rezhim.startsWith('final')) { if (!P.svob.final.vkl) throw new Error('закон конца не включился'); if (process.env.FINAL) P.svob.final = { ...P.svob.final, ...JSON.parse(process.env.FINAL) }; } /* 17.12: FINAL='{"ves":3}' — проба чисел закона конца без правки neon.json; имя режима final<метка> */
  if (rezhim === 'mest') { if (!P.svob.mest.vkl) throw new Error('месть не включилась'); S.mest = { kto: 2 }; }
  const rb = ROB.Z12(seed * 3 + 1); let tt = 1; const sily = [], kip = { 1: 0, 2: 0 }, ves = { 1: [0, 0], 2: [0, 0] }; let sled = 0, shr = 0; const vol = { 1: [0, 0], 2: [0, 0] }; /* волоски: [висело, спасено] по хозяину Ядра */ const ots = { 1: 0, 2: 0 };
  for (let i = 0; !S.itog && S.t < 300; i++) {
    if (rezhim === 'mest' && mestOk == null && S.t >= P.svob.mest.komp_s) { const Z = P.svob.mest, a = S.doma.find(q => q.vlad === 1 && q.tip === 'hq') || S.doma[0], b = S.doma.filter(q => q.vlad === 2 && q.tip !== 'hq').sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0] || S.doma.find(q => q.vlad === 2); kamen = [+(a.x + (b.x - a.x) * Z.komp_dolya).toFixed(2), +(a.y + (b.y - a.y) * Z.komp_dolya).toFixed(2)]; mestOk = mest(S, P, 2, kamen[0], kamen[1]); }
    shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30);
    for (const e of S.sob) { if (e.tip === 'shram') shr++; if (e.tip === 'volosok') vol[3 - e.vlad][0]++; if (e.tip === 'volosok_spas') vol[e.vlad][1]++; if (e.tip === 'otskok' && e.vlad) ots[e.vlad]++; if (e.tip === 'kipit') kip[e.vlad]++; if ((e.tip === 'udar' || e.tip === 'zahvat') && e.vlad in ves && e.ur != null) { ves[e.vlad][0] += e.ur; ves[e.vlad][1]++; } }
    if (S.t >= sled) { sled += 1; let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; } for (const w of S.voiny) { if (w.vlad === 1) a += w.usil || 1; else if (w.vlad === 2) b += w.usil || 1; } sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b)]); }
    S.sob.length = 0; if (S.itog) break;
    if (process.env.SPAS) { const hq = S.doma.find(q => q.tip === 'hq' && q.vlad === 1 && q.vol); if (hq && !hq.vol.rb && S.t >= hq.vol.do - P.svob.volosok.s + +process.env.SPAS) { hq.vol.rb = 1; const q = S.doma.filter(q => q.vlad === 1 && q !== hq && q.n >= 4).sort((x, y) => y.n - x.n)[0]; if (q) poslat(S, P, q.id, -1, false, { x: hq.x, y: hq.y, cel: hq.id }); S.sob.length = 0; } } /* 17.12: SPAS=0.7 — робот, который понял «Волосок»: через 0,7 с после пробоя своего Ядра шлёт в него залп с самой полной планеты */
    tt -= 1 / 30; if (tt <= 0) { tt = rb(S, P); S.sob.length = 0; MK.kas(MJ, S); }
  }
  return { itog: S.itog, t: +S.t.toFixed(1), shr, vol, ots, para, mestOk, kamen, kip, ves, sily };
}
const M1 = q => [1, q.d - 0.5, (q.d - 0.5) * q.tau];
function podognat(igry, K = 5) { const R = rngL(3), por = igry.map((g, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ch = Array(igry.length); por.forEach((i, j) => { ch[i] = j % K; });
  for (let k = 0; k < K; k++) { const X = [], y = [], w = []; igry.forEach((g, i) => { if (ch[i] === k) return; for (const q of g.q) { X.push(M1(q)); y.push(g.pob); w.push(1 / g.q.length); } }); const { b } = logit(X, y, w); igry.forEach((g, i) => { if (ch[i] === k) g.p = g.q.map(q => predict(b, M1(q))); }); } }
function udivlenie(z) { for (const g of z) { const s = g.sily.filter(r => Math.round(r[0]) % 2 === 0), T = Math.max(1e-6, g.t); g.q = s.map(([t, a, b]) => ({ t, tau: Math.min(1, t / T), d: a + b ? a / (a + b) : 0.5 })); g.pob = g.itog === 1 ? 1 : 0; }
  podognat(z); let S = 0, tret = 0; for (const g of z) { const p = [...g.p, g.pob]; let x = 0, tr = 0; for (let i = 1; i < p.length; i++) { const d = (p[i] - p[i - 1]) ** 2; x += d; if (i > p.length * 2 / 3) tr += d; } S += x; tret += x ? tr / x : 0; } return { S: S / z.length, tret: tret / z.length }; }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'partii') { const [rezhim, ot, do_, ns, out] = ar; for (const blk of MESTA.slice(+ot, +do_)) for (let s = 0; s < +ns; s++) { const r = partiya(blk, 9000 + s * 101, rezhim); appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, rezhim, ...r }) + '\n'); } }
if (cmd === 'itog') { const z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
  console.log(['режим', 'законы 1/2', 'партий', 'побед 1', '±2σ', 'медиана, с', 'Σδ²', 'доля в посл. трети', 'кипит/партию 1/2', 'ср. урон удара 1/2', 'камень не встал'].join('\t'));
  for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length, w = a.filter(q => q.itog === 1).length / N, u = udivlenie(a), sv = s => { const v = a.reduce((x, q) => [x[0] + q.ves[s][0], x[1] + q.ves[s][1]], [0, 0]); return (v[0] / Math.max(1, v[1])).toFixed(3); };
    console.log([k, a[0].para ? a[0].para.join('/') : '—', N, (w * 100).toFixed(1) + ' %', (200 * Math.sqrt(w * (1 - w) / N)).toFixed(1), med(a.map(q => q.t)), u.S.toFixed(3), u.tret.toFixed(3), `${(a.reduce((s, q) => s + q.kip[1], 0) / N).toFixed(2)} / ${(a.reduce((s, q) => s + q.kip[2], 0) / N).toFixed(2)}`, `${sv(1)} / ${sv(2)}`, a[0].mestOk == null ? '—' : (100 * a.filter(q => q.mestOk === false).length / N).toFixed(1) + ' %'].join('\t')); } }
