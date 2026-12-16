// Замер закона «Промах заряжает» (svob.promah, галочка sv_promah) роботами. Поля и робот — как varianty_1612/roboty.mjs (sobrat, Z12 против соперника уровня).
// node roboty_promah.mjs partii <nabor: baza|promah> <rezh: obych|stroitel|dvoe> <с> <по> <семян> <out.jsonl>
//   obych    — Z12 (сторона 1) против соперника уровня (natyag + Мерка), как roboty.mjs «obych».
//   stroitel — то же, плюс раз в 8 с (часы партии) сторона 1 даёт иглой залп в боковую стену в точку, откуда отскок пришёл бы в Ядро соперника
//              (или ближнюю чужую планету), а пока стоит зеркало из промахов — каждые 0,4 с пробует удар отскоком в чужую планету через него, если залпа хватает на захват.
//   dvoe     — две копии Z12 (сторона 2 играет тем же роботом через обмен владельцев, как zamer.mjs); бот соперника и natyag выключены.
// node roboty_promah.mjs itog z.jsonl
// Учёт: искра, отразившаяся от зеркала с меткой do (из промахов), метится; когда она пропала — смотрим, было ли событие mimo/kamen/vystrel точно в её месте; иначе вошла в ближнюю планету (владелец до шага).
import { readFileSync, appendFileSync } from 'node:fs';
import { shag, poslat, luch, rPop, bronya } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../varianty_1612/roboty.mjs';
import { NJ, MJ, MESTA, klyuch } from '../polya/pole_ur.mjs';
import { ROB } from '../zamer/rob.mjs';
const GAL = { baza: {}, promah: { sv_promah: 'vkl' } };
const svap = S => { for (const d of S.doma) if (d.vlad) d.vlad = 3 - d.vlad; for (const w of S.voiny) w.vlad = 3 - w.vlad; };
const pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya);
// точка на стене s, через которую отскок с d приходит в c
const stenaY = (P, d, c, s) => { const X = s * P.pole.shir / 2, cx = s * P.pole.shir - c.x; return d.y + (c.y - d.y) * (X - d.x) / (cx - d.x); };
function stroit(S, P, st) { const Z = P.svob.promah, IG = P.svob.fokus.igla, H = P.pole.vys / 2, W = P.pole.shir / 2;
  const chuzh = S.doma.filter(d => d.vlad === 2).sort((a, b) => (b.tip === 'hq') - (a.tip === 'hq')); const moi = S.doma.filter(d => d.vlad === 1 && pol(d, P) >= Z.porog + 1).sort((a, b) => b.n - a.n);
  for (const c of chuzh) for (const d of moi.slice(0, 3)) for (const s of [-1, 1]) { const y = stenaY(P, d, c, s); if (!(Math.abs(y) < H - Z.ot_ugla - 0.3)) continue;
    if (S.zerkala && S.zerkala.some(z => z.s === s && y >= z.y0 - 0.3 && y <= z.y1 + 0.3)) continue;
    const L = Math.hypot(s * W - d.x, y - d.y), tx = d.x + (s * W - d.x) / L * (L + 0.8), ty = d.y + (y - d.y) / L * (L + 0.8), q = luch(S, P, d, tx, ty);
    if (q.konec !== 'mimo') continue; const e = q.tochki[q.tochki.length - 1]; if (Math.abs(Math.abs(e.x) - W) > 0.3 || Math.abs(e.y - y) > 0.5) continue;
    const n = poslat(S, P, d.id, -1, false, { x: tx, y: ty, cel: -1, rb: IG }); if (n) { st.stenaZalp++; st.stenaIskr += n; return true; } }
  st.stenaNe++; return false; }
function otskokUdar(S, P, st) { const zp = (S.zerkala || []).filter(z => z.do != null); if (!zp.length) return false; const IG = P.svob.fokus.igla;
  const chuzh = S.doma.filter(d => d.vlad === 2).sort((a, b) => (b.tip === 'hq') - (a.tip === 'hq'));
  for (const c of chuzh) for (const d of S.doma.filter(d => d.vlad === 1 && !d.ochered.length && !d.plan).sort((a, b) => b.n - a.n).slice(0, 3)) for (const z of zp) {
    const cx = z.s * P.pole.shir - c.x, q = luch(S, P, d, cx, c.y, c.id); if (q.dom !== c.id || !(q.w && q.w.otsk > 0)) continue;
    const nado = (c.n + 1) * bronya(S, P, c) / (q.usil || 1) + 1; if (pol(d, P) < nado) continue;
    const n = poslat(S, P, d.id, -1, false, { x: cx, y: c.y, cel: c.id, rb: IG }); if (n) { st.udarZalp++; return true; } }
  return false; }
export function partiya(blk, seed, nabor, rezh) {
  const { S, P, nt } = sobrat(blk, seed, GAL[nabor]); const dvoe = rezh === 'dvoe';
  if (nabor === 'promah' && !P.svob.promah.vkl) throw new Error('галочка не включила закон');
  if (dvoe) S.botT = 1e12;
  const rb = { 1: ROB.Z12(seed * 3 + 1), 2: ROB.Z12(seed * 3 + 2) }, tt = { 1: 1, 2: 1.3 };
  const sch = { 1: { vyhod: 0, mimo: 0, kamen: 0 }, 2: { vyhod: 0, mimo: 0, kamen: 0 } }, zr = { 1: 0, 2: 0 }, ots = { 1: 0, 2: 0 }, chuzh = { 1: 0, 2: 0 }, nich = { 1: 0, 2: 0 }, svoj = { 1: 0, 2: 0 }, vzyal = { 1: 0, 2: 0 }, zahT = {}, zrya = { 1: 0, 2: 0 };
  const st = { stenaZalp: 0, stenaIskr: 0, stenaNe: 0, udarZalp: 0 }; let ten = 0, tenLyub = 0, sledStroit = 8, sledUdar = 0;
  const mech = new Set(), byl = new WeakSet();
  for (let i = 0; !S.itog && S.t < 300; i++) {
    const vl = S.doma.map(d => d.vlad), tip = S.doma.map(d => d.tip), otsk0 = new Map(S.voiny.map(w => [w, w.otsk || 0]));
    shag(S, P, 1 / 30); if (!dvoe) NT.shag(NJ, nt, S, P, 1 / 30);
    const mesto = new Set(); for (const e of S.sob) { if (e.vlad in sch && e.tip in sch[e.vlad]) sch[e.vlad][e.tip]++; if (e.tip === 'zerkalo') zr[e.vlad] = (zr[e.vlad] || 0) + 1; if (e.tip === 'zahvat') zahT[e.dom] = { t: S.t, v: e.vlad }; if (e.tip === 'mimo' || e.tip === 'kamen' || e.tip === 'vystrel') mesto.add(e.x + ':' + e.y); }
    for (const w of S.voiny) if (w.sv && (w.otsk || 0) > (otsk0.get(w) || 0) && !byl.has(w)) { const z = (S.zerkala || []).find(z => z.do != null && z.s === Math.sign(w.x) && w.y >= z.y0 - 0.05 && w.y <= z.y1 + 0.05); if (z) { byl.add(w); mech.add(w); ots[w.vlad]++; } }
    for (const w of [...mech]) { if (!w.ubit) continue; mech.delete(w); if (mesto.has(w.x + ':' + w.y)) { zrya[w.vlad]++; continue; }
      let best = 1e9, bi = -1; S.doma.forEach((d, k) => { const L = Math.hypot(d.x - w.x, d.y - w.y) - rPop(P, d); if (L < best) { best = L; bi = k; } });
      const v = vl[bi]; if (v === w.vlad) { svoj[w.vlad]++; if (zahT[bi] && zahT[bi].v === w.vlad && S.t - zahT[bi].t < 3) vzyal[w.vlad]++; } else if (v === 0) nich[w.vlad]++; else { chuzh[w.vlad]++; if (tip[bi] === 'hq' && w.vlad === 1) { tenLyub = 1; if (S.itog === 1) ten = 1; } } }
    S.sob.length = 0; if (S.itog) break;
    if (rezh === 'stroitel' && nabor === 'promah') { if (S.t >= sledStroit) { sledStroit = S.t + 8; stroit(S, P, st); S.sob.length = 0; } if (S.t >= sledUdar) { sledUdar = S.t + 0.4; otskokUdar(S, P, st); S.sob.length = 0; } }
    if (rezh === 'stroitel' && nabor === 'baza' && S.t >= sledStroit) { sledStroit = S.t + 8; stroit(S, P, st); S.sob.length = 0; }
    for (const s of dvoe ? [1, 2] : [1]) { tt[s] -= 1 / 30; if (tt[s] <= 0) { if (s === 2) svap(S); tt[s] = rb[s](S, P); if (s === 2) svap(S); S.sob.length = 0; if (s === 1 && !dvoe) MK.kas(MJ, S); } }
  }
  return { itog: S.itog, t: +S.t.toFixed(1), sch, zr, ots, chuzh, nich, svoj, vzyal, zrya, ten, tenLyub, ...st };
}
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; }, pc = (a, b) => (b ? (a / b * 100).toFixed(1) : '—') + ' %';
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'partii') { const [nabor, rezh, ot, do_, ns, out] = ar; for (const blk of MESTA.slice(+ot, +do_)) for (let s = 0; s < +ns; s++) appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, nabor, rezh, ...partiya(blk, 9000 + s * 101, nabor, rezh) }) + '\n'); }
if (cmd === 'itog') { const z = ar.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {}; for (const q of z) (gr[q.nabor + ' / ' + q.rezh] = gr[q.nabor + ' / ' + q.rezh] || []).push(q);
  console.log('набор / робот\tпартий\tпобед стороны 1\tпобед стороны 2\tмедиана, с\t>120 с\tзря у 1 (mimo+kamen)/vyhod\tзря у 2\tзеркал/партию (от искр 1 / 2)\tпартий с зеркалом\tотразилось от них 1 / 2 за партию\tиз них в чужую 1 / 2 за партию\tв ничью 1/2\tв свою 1/2\tиз них в только что взятую своим залпом 1/2\tпогибло 1/2\tЯдро 2 взято через зеркало (конец партии)\tискра через зеркало вошла в Ядро 2\tзалпов в стену/партию\tударов отскоком/партию\tне нашёл стены/партию');
  for (const [k, a] of Object.entries(gr)) { const N = a.length, S = f => a.reduce((s, q) => s + f(q), 0), f2 = (f) => (S(f) / N).toFixed(2);
    console.log([k, N, pc(a.filter(q => q.itog === 1).length, N), pc(a.filter(q => q.itog === 2).length, N), med(a.map(q => q.t)), pc(a.filter(q => q.t > 120).length, N), pc(S(q => q.sch[1].mimo + q.sch[1].kamen), S(q => q.sch[1].vyhod)), pc(S(q => q.sch[2].mimo + q.sch[2].kamen), S(q => q.sch[2].vyhod)),
      `${f2(q => q.zr[1] + q.zr[2])} (${f2(q => q.zr[1])} / ${f2(q => q.zr[2])})`, pc(a.filter(q => q.zr[1] + q.zr[2] > 0).length, N), `${f2(q => q.ots[1])} / ${f2(q => q.ots[2])}`, `${f2(q => q.chuzh[1])} / ${f2(q => q.chuzh[2])}`, `${f2(q => q.nich[1])} / ${f2(q => q.nich[2])}`, `${f2(q => q.svoj[1])} / ${f2(q => q.svoj[2])}`, `${f2(q => (q.vzyal||{})[1]||0)} / ${f2(q => (q.vzyal||{})[2]||0)}`, `${f2(q => q.zrya[1])} / ${f2(q => q.zrya[2])}`,
      pc(S(q => q.ten), N), pc(S(q => q.tenLyub), N), f2(q => q.stenaZalp), f2(q => q.udarZalp), f2(q => q.stenaNe)].join('\t')); } }
