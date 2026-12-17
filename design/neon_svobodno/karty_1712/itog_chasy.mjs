// Таблица шага 4. node itog_chasy.mjs f.jsonl … → markdown.
// Неожиданность — как udivlenie в ../zakony23_1612/roboty23.mjs: по силам раз в 2 с (доля d = a/(a+b), τ = t/T) логистическая модель M1 = [1, d−½, (d−½)τ] с перекрёстной подгонкой (5 частей)
// даёт p(победа стороны 1) по ходу партии; Σδ² — сумма квадратов шагов p (с итогом в конце), «последняя треть» — доля Σδ² в последней трети шагов. Ничьи (240 с) в неё не входят.
import { readFileSync } from 'node:fs';
import { logit, predict, rng as rngL } from '../../baza/rabota/shedevr/zamer/lib.mjs';
const M1 = q => [1, q.d - 0.5, (q.d - 0.5) * q.tau];
function podognat(igry, K = 5) { const R = rngL(3), por = igry.map((g, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ch = Array(igry.length); por.forEach((i, j) => { ch[i] = j % K; });
  for (let k = 0; k < K; k++) { const X = [], y = [], w = []; igry.forEach((g, i) => { if (ch[i] === k) return; for (const q of g.q) { X.push(M1(q)); y.push(g.pob); w.push(1 / g.q.length); } }); const { b } = logit(X, y, w); igry.forEach((g, i) => { if (ch[i] === k) g.p = g.q.map(q => predict(b, M1(q))); }); } }
function udivlenie(z) { for (const g of z) { const T = Math.max(1e-6, g.t); g.q = g.sily.map(([t, a, b]) => ({ t, tau: Math.min(1, t / T), d: a + b ? a / (a + b) : 0.5 })); g.pob = g.itog === 1 ? 1 : 0; }
  podognat(z); let S = 0, tret = 0; for (const g of z) { const p = [...g.p, g.pob]; let x = 0, tr = 0; for (let i = 1; i < p.length; i++) { const d = (p[i] - p[i - 1]) ** 2; x += d; if (i > p.length * 2 / 3) tr += d; } S += x; tret += x ? tr / x : 0; } return { S: S / z.length, tret: tret / z.length }; }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; }, pc = x => (100 * x).toFixed(0) + ' %', f1 = x => x.toFixed(1);
const G = {}; for (const f of process.argv.slice(2)) { const s = readFileSync(f, 'utf8').trim(); if (!s) continue; for (const l of s.split('\n')) { const g = JSON.parse(l); (G[g.k] = G[g.k] || []).push(g); } }
console.log('| поле | партий | сторона 1 | ±2σ | медиана, с | < 15 с | > 60 с | ничьи | смен лидера / партию | Σδ² | доля Σδ² в последней трети |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|');
const bog = [];
for (const k of Object.keys(G)) { const a = G[k], n = a.length, w1 = a.filter(g => g.itog === 1).length, dr = a.filter(g => !g.itog).length, p1 = (w1 + dr / 2) / n, T = a.map(g => g.itog ? g.t : 999);
  const smen = a.map(g => { let s = 0, z = 0; for (const [, x, y] of g.sily) { const q = Math.sign(x - y); if (q && z && q !== z) s++; if (q) z = q; } return s; });
  const resh = a.filter(g => g.itog), u = resh.length > 20 ? udivlenie(resh.map(g => ({ ...g }))) : null;
  console.log(`| ${k} | ${n} | ${pc(p1)} | ${(200 * Math.sqrt(p1 * (1 - p1) / n)).toFixed(1)} | ${f1(med(T))} | ${pc(T.filter(x => x < 15).length / n)} | ${pc(T.filter(x => x > 60).length / n)} | ${pc(dr / n)} | ${(smen.reduce((s, x) => s + x, 0) / n).toFixed(2)} | ${u ? u.S.toFixed(3) : '—'} | ${u ? u.tret.toFixed(3) : '—'} |`);
  { let vzyali = 0, sovp = 0, perehod = 0, posle = 0, nikto = 0, J = 0; for (const g of a) for (const hz of g.hoz || []) { J++; const ch = hz.slice(1); perehod += ch.length; const per = ch.find(x => x[1]); if (!per) { nikto++; continue; } posle += ch.filter(x => x[1]).length - 1; if (g.itog) { vzyali++; if (per[1] === g.itog) sovp++; } }
    if (J) bog.push(`| ${k} | ${(J / n).toFixed(1)} | ${pc(nikto / J)} | ${(perehod / J).toFixed(2)} | ${(posle / J).toFixed(2)} | ${vzyali ? pc(sovp / vzyali) : '—'} |`); } }
if (bog.length) { console.log('\nБогатые планеты (n ≥ 14), на одну планету за партию:\n\n| поле | богатых | ни разу не взята | переходов (вкл. нейтраль) | смен хозяина после первого взятия | победил первый взявший (решённые партии) |\n|---|---|---|---|---|---|'); console.log(bog.join('\n')); }
