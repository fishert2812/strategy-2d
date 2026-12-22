// Запуск — из копии: cp -r proby/neon/svobodno и design/neon_svobodno/{polya,zamer,varianty_1612} в /tmp/nr/repo/ (та же раскладка), этот файл — в /tmp/nr/repo/design/neon_svobodno/nr/.
// Правка копии sim.js (4 места, случай не трогает): poslat — запись очереди несёт zl (номер залпа), S.zalpy[zl] = { iz, k: искр, t }; svVyhod — искра несёт zl; событие zahvat (взятие искрой) и udar несут iz (планета-стрелок) и zl.
// Замер «Решающей» (конкурс 21.12, r3/04): запечатанный первый залп. На такте 0 каждая сторона с печатью пускает из Ядра один залп-иглу с дрожью руки;
// цель — случайно одна из трёх: ничья середина, ближняя к своему Ядру ничья, чужое Ядро (на такте 0 чужих планет, кроме Ядра, нет). Дальше — обычная партия.
// Сторона 1 — робот Z12 с дрожью DROZH, сторона 2 — компьютер с умом UM. Выбор цели и дрожь печати — свой счётчик случая от семени (у режимов цели одни).
// DROZH=12 UM=0.6 nice node pechat.mjs p <rezhim: baza|pech|pech1> <место с> <по> <семя с> <по> out.jsonl ; node pechat.mjs itog f.jsonl ...
import { appendFileSync, readFileSync } from 'node:fs';
import { shag, poslat, pricel, rng } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../varianty_1612/roboty.mjs';
import { NJ, MJ, MESTA, klyuch } from '../polya/pole_ur.mjs';
import { ROB, RUKA } from '../zamer/rob.mjs';
function seredina(S) { const n = S.doma.filter(d => d.vlad === 0 && d.tip !== 'hq'); const m = n.filter(d => Math.abs(d.y) < 0.6); if (m.length) return m.map(d => d.id);
  const b = n.sort((p, q) => Math.hypot(p.x, p.y) - Math.hypot(q.x, q.y))[0]; return b ? [b.id] : []; }
function pechat(S, P, kto, R, ser) { const iz = S.doma.find(d => d.tip === 'hq' && d.vlad === kto), vrag = S.doma.find(d => d.tip === 'hq' && d.vlad === 3 - kto); if (!iz) return null;
  const nich = S.doma.filter(d => d.vlad === 0 && d.tip !== 'hq'), sr = ser.map(i => S.doma[i]).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y))[0], bl = nich.sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y))[0];
  const vybor = Math.floor(R() * 3), c = [sr, bl, vrag][vybor] || vrag, chto = c === vrag ? 'yadro' : c === sr ? 'ser' : 'blizh';
  const g0 = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(2 * Math.PI * R());
  const v = pricel(S, P, iz, c) || c, L = Math.hypot(v.x - iz.x, v.y - iz.y), g = Math.min(RUKA.g, L * 390 / P.pole.shir), u = Math.atan2(v.y - iz.y, v.x - iz.x) + Math.atan(g0() * (+process.env.DROZH || 12) / g);
  const n = poslat(S, P, iz.id, -1, false, { x: iz.x + Math.cos(u) * L, y: iz.y + Math.sin(u) * L, cel: -1, rb: P.svob.fokus.igla }); S.sob.length = 0;
  return { kto, chto, cel: c.id, n, zl: S.zlN, vzyal: 0, udar: 0 }; }
export function partiya(blk, seed, rezhim) {
  RUKA.on = !!process.env.DROZH; if (RUKA.on) { RUKA.drozh = +process.env.DROZH; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const { S, P, nt } = sobrat(blk, seed, {}); if (process.env.UM) nt.um = +process.env.UM;
  const ser = seredina(S), mi = MESTA.indexOf(blk), R1 = rng(seed * 7 + 1 + 7919 * mi), R2 = rng(seed * 7 + 2 + 7919 * mi), pech = [];
  if (rezhim === 'pech' || rezhim === 'pech1') { const a = pechat(S, P, 1, R1, ser); if (a) pech.push(a); }
  if (rezhim === 'pech') { const b = pechat(S, P, 2, R2, ser); if (b) pech.push(b); }
  const rb = ROB.Z12(seed * 3 + 1); let tt = 1, serKto = 0, serT = null, serPech = 0;
  for (let i = 0; !S.itog && S.t < 300; i++) {
    shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30);
    for (const e of S.sob) { const p = e.zl != null && pech.find(q => q.zl === e.zl);
      if (e.tip === 'zahvat') { if (p && !p.vzyal) p.vzyal = e.dom === p.cel ? 2 : 1; if (!serKto && ser.includes(e.dom) && (e.vlad === 1 || e.vlad === 2)) { serKto = e.vlad; serT = +S.t.toFixed(1); serPech = p ? 1 : 0; } }
      if (e.tip === 'udar' && p) p.udar++; }
    S.sob.length = 0; if (S.itog) break;
    tt -= 1 / 30; if (tt <= 0) { tt = rb(S, P); S.sob.length = 0; MK.kas(MJ, S); }
  }
  return { itog: S.itog, t: +S.t.toFixed(1), ser: serKto, serT, serPech, pech: pech.map(({ kto, chto, n, vzyal, udar }) => ({ kto, chto, n, vzyal, udar })) };
}
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'p') { const [rezhim, m0, m1, s0, s1, out] = ar; for (const blk of MESTA.slice(+m0, +m1)) for (let s = +s0; s < +s1; s++) { const seed = 9000 + s * 101; appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed, rezhim, ...partiya(blk, seed, rezhim) }) + '\n'); } }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const pc = (k, n) => n ? (100 * k / n).toFixed(1) + ' %' : '—', sg = (k, n) => { const p = k / Math.max(1, n); return (200 * Math.sqrt(p * (1 - p) / Math.max(1, n))).toFixed(1); };
if (cmd === 'itog') { const z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
  console.log(['режим', 'партий', 'побед 1', '±2σ', 'середину брали', 'середину первой взяла 1', 'взял середину — победил', '±2σ', 'середину взяла печать', 'медиана, с', 'печатей', 'печать взяла планету', 'из них свою цель', 'по цели: середина / ближняя / Ядро — взяла', 'победа 1 | середину взяла печать 1 / печать 2'].join('\t'));
  for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length, w = a.filter(q => q.itog === 1).length, sr = a.filter(q => q.ser), srW = sr.filter(q => q.itog === q.ser).length, P = a.flatMap(q => q.pech), vz = P.filter(p => p.vzyal);
    const po = c => { const x = P.filter(p => p.chto === c); return pc(x.filter(p => p.vzyal).length, x.length) + ` (${x.length})`; }, sp = kto => { const x = a.filter(q => q.serPech && q.ser === kto); return pc(x.filter(q => q.itog === 1).length, x.length) + ` (${x.length})`; };
    console.log([k, N, pc(w, N), sg(w, N), pc(sr.length, N), pc(sr.filter(q => q.ser === 1).length, sr.length), pc(srW, sr.length), sg(srW, sr.length), pc(a.filter(q => q.serPech).length, sr.length), med(a.map(q => q.t)), P.length, pc(vz.length, P.length), pc(vz.filter(p => p.vzyal === 2).length, vz.length), P.length ? ['ser', 'blizh', 'yadro'].map(po).join(' / ') : '—', P.length ? sp(1) + ' / ' + sp(2) : '—'].join('\t')); }
  const by = {}; for (const q of z) (by[q.kl + '/' + q.seed] = by[q.kl + '/' + q.seed] || {})[q.rezhim] = q;
  for (const y of ['pech', 'pech1']) { let n = 0, d = 0, v = []; for (const c of Object.values(by)) { if (!c.baza || !c[y]) continue; n++; v.push((c[y].itog === 1) - (c.baza.itog === 1)); } if (!n) continue; const m = v.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, n - 1) / n);
    console.log(`парно ${y} против baza: пар ${n}, побед 1 сдвиг ${(100 * m).toFixed(1)} п. ±2σ ${(200 * sd).toFixed(1)}, исход сменился в ${pc(v.filter(x => x).length, n)}`); } }
