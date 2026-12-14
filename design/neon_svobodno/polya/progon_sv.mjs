// Прогон полей похода «Свободный выстрел»: робот против соперника уровня (бот игры с «Меркой», как proby/neon/progon_urovni.mjs) на каждом из 80 уровней.
// node design/neon_svobodno/polya/progon_sv.mjs [партий на уровень=10] [робот=Z12] [с какого места=0] [по какое=80] [out.jsonl]
// Робот из design/neon_svobodno/zamer/rob.mjs: Z12 знает линии (бьёт только туда, где есть прямой путь), B12 — ещё ищет обход в Ядро (отскок, портал).
// SLUCH=1 — поля без "sv" (прежняя случайная расстановка камней и порталов) для сравнения.
// Таблица: уровень, мотивы, доля побед, медиана длины, доля искр робота через отскок / портал, доля сгоревших о камень.
import { appendFileSync, readFileSync } from 'node:fs';
import { shag } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import { ROB } from '../zamer/rob.mjs';
import * as UR from '../../../proby/neon/svobodno/urovni.js';
import { J, NJ, MJ, MESTA, klyuch, sobrat } from './pole_ur.mjs';
// KONSTR=rovnyj (myagkij, tugoj) — поля конструктора urovni_k.json этого варианта (их игра берёт при галочке konstr, она включена по умолчанию); без KONSTR — urovni.json.
const [N = 10, IM = 'Z12', OT = 0, DO = 80, OUT] = process.argv.slice(2), UJ = process.env.KONSTR ? UR.razvernut(J('urovni_k.json'), process.env.KONSTR) : J('urovni.json');
if (process.env.BEZ) for (const u of [...UJ.bloki.flatMap(b => b.urovni), ...UJ.strazhi]) { u.sv = null; if ('sv2' in u) u.sv2 = null; } // BEZ=1 — поля без камней и порталов (sv: null): мерить планеты уровня отдельно от мотива
if (process.env.SLUCH) for (const u of [...UJ.bloki.flatMap(b => b.urovni), ...UJ.strazhi]) delete u.sv;
export function partiya(blk, seed, robot) { const { S, P, nt } = sobrat(UJ, blk, seed), rb = ROB[robot](seed * 3 + 1), sch = { vyhod: 0, otskok: 0, portal: 0, kamen: 0, mimo: 0 };
  let t = 1; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) if (e.vlad === 1 && e.tip in sch) sch[e.tip]++; S.sob.length = 0; if (S.itog) break;
    t -= 1 / 30; if (t <= 0) { t = rb(S, P); S.sob.length = 0; MK.kas(MJ, S); } }
  return { win: S.itog === 1, t: S.t, ...sch }; }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; }, pr = (a, b) => (b ? Math.round(a / b * 1000) / 10 : 0) + '%';
// Свод по записи: node progon_sv.mjs svod z.jsonl — итог по всем уровням и по мотивам (доля искр робота через отскок и портал).
if (process.argv[2] === 'svod') { const z = readFileSync(process.argv[3], 'utf8').trim().split('\n').map(l => JSON.parse(l)), kl = [...new Set(z.map(q => q.kl))], po = k => z.filter(q => q.kl === k);
  const st = a => ({ w: a.filter(q => q.win).length / a.length, m: med(a.map(q => q.t)) }), plohie = kl.filter(k => { const s = st(po(k)); return s.w < 0.35 || s.m > 110; });
  console.log(`партий ${z.length}, уровней ${kl.length}, побед ${Math.round(st(z).w * 100)} %, медиана ${Math.round(st(z).m)} с; уровни с победами < 35 % или медианой > 110 с: ${plohie.length} — ${plohie.map(k => `${k} (${Math.round(st(po(k)).w * 100)} %, ${Math.round(st(po(k)).m)} с)`).join(', ')}`);
  const gr = {}; for (const q of z) for (const m of q.motivy.length ? q.motivy : ['—']) { const g = gr[m] = gr[m] || { n: 0, v: 0, o: 0, p: 0, k: 0 }; g.n++; g.v += q.vyhod; g.o += q.otskok; g.p += q.portal; g.k += q.kamen; }
  for (const [m, g] of Object.entries(gr).sort((a, b) => b[1].n - a[1].n)) console.log(`${m.padEnd(12)} партий ${String(g.n).padStart(4)}  отскок ${pr(g.o, g.v).padStart(6)}  портал ${pr(g.p, g.v).padStart(6)}  о камень ${pr(g.k, g.v).padStart(6)}`);
  process.exit(0); }
if ((process.argv[1] || '').endsWith('progon_sv.mjs')) {
  console.log(`робот ${IM}, партий на уровень ${N}, поля ${process.env.SLUCH ? 'случайные (без sv)' : 'авторские (sv)'}, планеты ${process.env.KONSTR ? 'urovni_k.json, ' + process.env.KONSTR : 'urovni.json'}`);
  console.log('уровень\tмотивы\tпобед\tмедиана, с\tотскок\tпортал\tо камень\tмимо');
  for (const blk of MESTA.slice(+OT, +DO)) { const u = blk.boss ? UJ.strazhi[blk.boss - 1] : UJ.bloki[blk.blok - 1].urovni[blk.uroven], z = [];
    for (let i = 0; i < +N; i++) { const q = partiya(blk, 9000 + i * 101, IM); z.push(q); if (OUT) appendFileSync(OUT, JSON.stringify({ kl: klyuch(blk), rob: IM, sl: !!process.env.SLUCH, k: process.env.KONSTR || '', motivy: u.sv ? u.sv.motivy : [], ...q }) + '\n'); }
    const s = k => z.reduce((a, q) => a + q[k], 0), v = s('vyhod');
    console.log(`${klyuch(blk)}\t${u.sv ? u.sv.motivy.join('+') : '—'}\t${Math.round(z.filter(q => q.win).length / z.length * 100)}%\t${Math.round(med(z.map(q => q.t)))}\t${pr(s('otskok'), v)}\t${pr(s('portal'), v)}\t${pr(s('kamen'), v)}\t${pr(s('mimo'), v)}`); } }
