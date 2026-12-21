// Запуск — из копии: cp -r proby/neon/svobodno и design/neon_svobodno/{polya,zamer,varianty_1612} в /tmp/nr/repo/ (та же раскладка), этот файл — в /tmp/nr/repo/design/neon_svobodno/nr/.
// Правка копии sim.js (4 места, случай не трогает): poslat — запись очереди несёт zl (номер залпа), S.zalpy[zl] = { iz, k: искр, t }; svVyhod — искра несёт zl; событие zahvat (взятие искрой) и udar несут iz (планета-стрелок) и zl.
// Замер «Наследия» (конкурс 21.12, r3/05): добивающий залп партии рождает пару ничьих звёзд (середина пути «стрелок → взятое Ядро» и зеркало через центр),
// гарнизон G = искр этого залпа в пределах [g_min, g_max]; звезду берут как ничью, взявший сразу получает клад: +G искр своего цвета.
// Роботы: сторона 1 — Z12 с дрожью руки (DROZH), сторона 2 — компьютер с умом UM. Правило — в копии sim.js (метки залпа zl, стрелок iz в событиях udar/zahvat).
// Цепочка на месте и семени s: партия A (семя a, без правила) → пара A; партия B (семя b): baza — без пары, nasl — с парой A (max_par 1) → пара B;
// партия C (семя c): baza — без пар, nasl2 — с парами A и B (max_par 2).
// DROZH=12 UM=0.6 [NASL='{"g_min":5,"g_max":12}'] nice node nasledie.mjs p <место с> <по> <семя с> <по> out.jsonl
// node nasledie.mjs itog out.jsonl ...
import { appendFileSync, readFileSync } from 'node:fs';
import { shag, rPop, kamenXY } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../varianty_1612/roboty.mjs';
import { NJ, MJ, MESTA, klyuch } from '../polya/pole_ur.mjs';
import { ROB, RUKA } from '../zamer/rob.mjs';
// TESNO=mest (по умолчанию, как камень «Мести»: от края планеты не ближе ot_planety 0,25) | pole (строже: центры не ближе pole.mezhdu 2,35, как при постройке поля)
const TESNO = process.env.TESNO || 'mest', KOLCO = !!process.env.KOLCO; // KOLCO=1 — не встала за shagov шагов: ищем место кольцами через 0,3 клетки до 3 клеток от точки (подстройка замера, в карточке её нет)
const NA = { g_min: 5, g_max: 12, dolya_puti: 0.5, shagov: 4, ...(process.env.NASL ? JSON.parse(process.env.NASL) : {}) };
// середина поля: ничьи планеты на средней линии (|y| < 0,6), иначе ближняя к центру ничья
function seredina(S) { const n = S.doma.filter(d => d.vlad === 0 && d.tip !== 'hq' && !d.nasl); const m = n.filter(d => Math.abs(d.y) < 0.6); if (m.length) return m.map(d => d.id);
  const b = n.sort((p, q) => Math.hypot(p.x, p.y) - Math.hypot(q.x, q.y))[0]; return b ? [b.id] : []; }
// поставить пару звёзд: x, y — точка рождения, G — гарнизон; отход от тесноты как у камня «Мести»; вернёт [id, id] или причину отказа
function postavit(S, P, x, y, G) {
  const Po = P.pole, rz = P.svob.r_pop, K = (S.kamni || []).map(k => ({ ...kamenXY(k, 0), r: k.r })), za = TESNO === 'pole' ? 0.05 : P.svob.mest.ot_planety;
  const blizko = (x, y) => { for (const d of S.doma) { const R = TESNO === 'pole' ? Math.max(Po.mezhdu, rPop(P, d) + rz + za) : rPop(P, d) + rz + za; if (Math.hypot(d.x - x, d.y - y) < R) return { x: d.x, y: d.y, R }; } for (const k of K) { const R = k.r + rz + za; if (Math.hypot(k.x - x, k.y - y) < R) return { x: k.x, y: k.y, R }; }
    const R0 = TESNO === 'pole' ? Po.mezhdu : 2 * rz + za; if (Math.hypot(2 * x, 2 * y) < R0) return { x: 0, y: 0, R: R0 / 2 + 0.01 }; return null; };
  const vKraj = (x, y) => [Math.max(-Po.shir / 2 + rz, Math.min(Po.shir / 2 - rz, x)), Math.max(-Po.vys / 2 + rz, Math.min(Po.vys / 2 - rz, y))];
  [x, y] = vKraj(x, y); let shagov = 0;
  for (; shagov < NA.shagov; shagov++) { let b = blizko(x, y), zerk = false; if (!b) { b = blizko(-x, -y); zerk = true; } if (!b) break;
    let px = zerk ? -x : x, py = zerk ? -y : y; const L = Math.hypot(px - b.x, py - b.y), ux = L > 1e-6 ? (px - b.x) / L : 0, uy = L > 1e-6 ? (py - b.y) / L : (py >= 0 ? 1 : -1);
    px = b.x + ux * (b.R + 0.01); py = b.y + uy * (b.R + 0.01); [px, py] = vKraj(px, py); x = zerk ? -px : px; y = zerk ? -py : py; }
  if ((blizko(x, y) || blizko(-x, -y)) && KOLCO) { const x0 = x, y0 = y; let nash = false; /* подстройка замера: кольца вокруг точки, как поиск места у рождения звезды (rozhd: shag до daleko) */
    for (let r = 0.3; r <= 3.0001 && !nash; r += 0.3) for (let k = 0; k < 12 && !nash; k++) { const [qx, qy] = vKraj(x0 + r * Math.cos(k * Math.PI / 6), y0 + r * Math.sin(k * Math.PI / 6)); if (!blizko(qx, qy) && !blizko(-qx, -qy)) { x = qx; y = qy; nash = true; shagov = 100 + Math.round(r * 10); } } }
  if (blizko(x, y) || blizko(-x, -y)) return { otkaz: 1, shagov };
  const id = []; for (const [sx, sy] of [[x, y], [-x, -y]]) { id.push(S.doma.length); S.doma.push({ id: S.doma.length, x: sx, y: sy, tip: 'korzina', vlad: 0, n: G, ochered: [], strel: 0, udar: 0, nasl: G }); }
  // проверка: звезда не на планете, не на камне, не за краем (строго по радиусам)
  let plohih = 0; for (const i of id) { const z = S.doma[i]; if (S.doma.some(d => d !== z && Math.hypot(d.x - z.x, d.y - z.y) < rPop(P, d) + rz) || K.some(k => Math.hypot(k.x - z.x, k.y - z.y) < k.r + rz) || Math.abs(z.x) > Po.shir / 2 - rz + 1e-9 || Math.abs(z.y) > Po.vys / 2 - rz + 1e-9) plohih++; }
  return { id, shagov, plohih };
}
const sila = S => { let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; } for (const w of S.voiny) { if (w.vlad === 1) a += w.usil || 1; else if (w.vlad === 2) b += w.usil || 1; } return [a, b]; };
export function partiya(blk, seed, pary = []) {
  RUKA.on = !!process.env.DROZH; if (RUKA.on) { RUKA.drozh = +process.env.DROZH; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const { S, P, nt } = sobrat(blk, seed, {}); if (process.env.UM) nt.um = +process.env.UM;
  const ser = seredina(S), zv = {}, post = [];
  for (const p of pary) { const r = postavit(S, P, p.x, p.y, p.G); post.push({ otkaz: r.otkaz || 0, shagov: r.shagov, plohih: r.plohih || 0, x: p.x, y: p.y }); if (r.id) for (const i of r.id) zv[i] = { G: p.G, kto: 0, t: null, otst: null }; }
  const rb = ROB.Z12(seed * 3 + 1); let tt = 1, serKto = 0, serT = null, posl = null; const udarHq = { 1: null, 2: null }, sily = []; let sled = 0;
  for (let i = 0; !S.itog && S.t < 300; i++) {
    shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30);
    for (const e of S.sob) {
      if (e.tip === 'zahvat') { const c = S.doma[e.dom];
        if (!serKto && ser.includes(e.dom) && (e.vlad === 1 || e.vlad === 2)) { serKto = e.vlad; serT = +S.t.toFixed(1); }
        if (zv[e.dom] && !zv[e.dom].kto && e.byl === 0) { const z = zv[e.dom], [a, b] = sila(S); z.kto = e.vlad; z.t = +S.t.toFixed(1); z.otst = (e.vlad === 1 ? a < b : b < a) ? 1 : 0; c.n += z.G; /* клад: G искр взявшего */ }
        if (c.tip === 'hq') posl = { iz: e.iz, zl: e.zl, vlad: e.vlad, hq: e.dom }; }
      if (e.tip === 'udar' && S.doma[e.dom].tip === 'hq' && e.zl != null) udarHq[e.vlad] = { iz: e.iz, zl: e.zl, hq: e.dom };
    }
    if (S.t >= sled) { sled += 2; const [a, b] = sila(S); sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b)]); }
    S.sob.length = 0; if (S.itog) break;
    tt -= 1 / 30; if (tt <= 0) { tt = rb(S, P); S.sob.length = 0; MK.kas(MJ, S); }
  }
  // добивающий залп: залп искры, взявшей Ядро; если Ядро взято не искрой с меткой — последний удар победителя в Ядро
  let para = null; const q = posl && posl.zl != null ? posl : S.itog ? udarHq[S.itog] : null;
  if (q && S.zalpy && S.zalpy[q.zl]) { const Z = S.zalpy[q.zl], iz = S.doma[Z.iz], hq = S.doma[q.hq], G = Math.max(NA.g_min, Math.min(NA.g_max, Z.k));
    para = { x: +(iz.x + (hq.x - iz.x) * NA.dolya_puti).toFixed(3), y: +(iz.y + (hq.y - iz.y) * NA.dolya_puti).toFixed(3), G, k: Z.k, izTip: iz.tip, kto: S.itog }; }
  return { itog: S.itog, t: +S.t.toFixed(1), ser: serKto, serT, para, zv: Object.values(zv), post, sily };
}
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'p') { const [m0, m1, s0, s1, out] = ar;
  for (const blk of MESTA.slice(+m0, +m1)) for (let s = +s0; s < +s1; s++) { const a = 9000 + s * 101, b = a + 50000, c = a + 100000, kl = klyuch(blk);
    const A = partiya(blk, a), Bb = partiya(blk, b), Bn = partiya(blk, b, A.para ? [A.para] : []), Cb = partiya(blk, c), Cn = partiya(blk, c, [A.para, Bn.para].filter(Boolean));
    const zap = (rezhim, seed, r, extra) => appendFileSync(out, JSON.stringify({ kl, s, seed, rezhim, ...r, sily: undefined, ...extra }) + '\n');
    zap('A', a, A, {}); zap('B.baza', b, Bb, { pred: A.itog }); zap('B.nasl', b, Bn, { pred: A.itog }); zap('C.baza', c, Cb, { pred: Bn.itog, predA: A.itog }); zap('C.nasl2', c, Cn, { pred: Bn.itog, predA: A.itog }); } }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const pc = (k, n) => n ? (100 * k / n).toFixed(1) + ' %' : '—', sg = (k, n) => { const p = k / Math.max(1, n); return (200 * Math.sqrt(p * (1 - p) / Math.max(1, n))).toFixed(1); };
if (cmd === 'itog') { const z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
  console.log(['режим', 'партий', 'побед 1', 'ком: победил прошлый победитель', '±2σ', 'взял середину — победил', '±2σ', 'середину брали', 'медиана, с', 'пар встало / ждали', 'не встало', 'звёзд на планете/камне/за краем', 'звезду брали (партий)', 'первый взял звезду — победил', 'перелом звездой', 'G средний', 'стрелок — планета (не Ядро)', 'первую звезду взяла сторона 1', 'победа 1, если первую звезду взяла 1 / 2', 'перелом звездой после 1/3 партии'].join('\t'));
  for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length, w1 = a.filter(q => q.itog === 1).length, kom = a.filter(q => q.pred && q.itog === q.pred), komN = a.filter(q => q.pred).length;
    const sr = a.filter(q => q.ser), srW = sr.filter(q => q.itog === q.ser).length, post = a.flatMap(q => q.post), ok = post.filter(p => !p.otkaz).length, ploh = post.reduce((s, p) => s + p.plohih, 0);
    const vzyali = a.filter(q => q.zv.some(z => z.kto)), perv = vzyali.filter(q => { const f = q.zv.filter(z => z.kto).sort((x, y) => x.t - y.t)[0]; return f.kto === q.itog; }).length;
    const perel = a.filter(q => q.zv.some(z => z.kto && z.otst && z.kto === q.itog)).length, par = a.filter(q => q.para), G = par.reduce((s, q) => s + q.para.G, 0) / Math.max(1, par.length), plan = par.filter(q => q.para.izTip !== 'hq').length;
    console.log([k, N, pc(w1, N), komN ? pc(kom.length, komN) : '—', komN ? sg(kom.length, komN) : '—', pc(srW, sr.length), sg(srW, sr.length), pc(sr.length, N), med(a.map(q => q.t)), post.length ? ok + ' / ' + post.length : '—', post.length ? pc(post.length - ok, post.length) : '—', post.length ? ploh : '—', post.length ? pc(vzyali.length, N) : '—', post.length ? pc(perv, vzyali.length) : '—', post.length ? pc(perel, N) : '—', G.toFixed(1), pc(plan, par.length), ...(() => { const f = vzyali.map(q => [q, q.zv.filter(z => z.kto).sort((x, y) => x.t - y.t)[0]]), f1 = f.filter(x => x[1].kto === 1), f2 = f.filter(x => x[1].kto === 2);
      const pz = a.filter(q => q.zv.some(z => z.kto && z.otst && z.kto === q.itog && z.t > q.t / 3)).length;
      return post.length ? [pc(f1.length, f.length), pc(f1.filter(x => x[0].itog === 1).length, f1.length) + ' / ' + pc(f2.filter(x => x[0].itog === 1).length, f2.length), pc(pz, N)] : ['—', '—', '—']; })()].join('\t')); }
  // парное сравнение по тем же семенам
  const by = {}; for (const q of z) (by[q.kl + '/' + q.s] = by[q.kl + '/' + q.s] || {})[q.rezhim] = q;
  for (const [x, y] of [['B.baza', 'B.nasl'], ['C.baza', 'C.nasl2']]) { let n = 0, d = 0, kb = 0, kn = 0, nk = 0, ish = 0; for (const c of Object.values(by)) { if (!c[x] || !c[y]) continue; n++; if (c[x].itog !== c[y].itog) ish++; if (c[y].pred) { nk++; kb += c[x].itog === c[y].pred; kn += c[y].itog === c[y].pred; } }
    const p = (kn - kb) / Math.max(1, nk); let v = 0; for (const c of Object.values(by)) { if (!c[x] || !c[y] || !c[y].pred) continue; const dd = (c[y].itog === c[y].pred) - (c[x].itog === c[y].pred); v += (dd - p) ** 2; }
    console.log(`парно ${y} против ${x}: пар ${n}, исход сменился в ${pc(ish, n)}; ком (прошлый победитель победил) ${pc(kb, nk)} → ${pc(kn, nk)}, разница ${(100 * p).toFixed(1)} п. ±2σ ${(200 * Math.sqrt(v / Math.max(1, nk - 1) / Math.max(1, nk))).toFixed(1)} (парная)`); } }
