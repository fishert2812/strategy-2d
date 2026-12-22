// Свод «Присяги-2» по jsonl из razrush_prs2.mjs. node svod_prs2.mjs f1.jsonl f2.jsonl ...
// Таблица 1: случаи, решающие (по сторонам), окна встречного, встречные выстрелы, залпы > 8 клеток, «взял лидер». Таблица 2: McNemar «vstr против Z» на тех же местах и семенах.
import { readFileSync } from 'node:fs';
const z = process.argv.slice(2).flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {};
for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
const pr = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + ' %';
console.log(['режим', 'партий', 'побед 1', 'случаев/партию', 'искр/партию', 'решающих/партию (1 / 2)', 'партий с решающим', 'решающих по третям', 'победа взявшего решающий', 'взял лидер', 'окон/партию (1 / 2)', 'партий с окном у 1', 'встречных/партию', 'успешных', 'из них решающих', 'залпов >8 кл. 1 / 2'].join('\t'));
for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length; let c = 0, n = 0, r1 = 0, r2 = 0, pR = 0, lid = 0, rw = 0, rN = 0, o1 = 0, o2 = 0, pO = 0, w = 0; const tr = [0, 0, 0], vs = [0, 0, 0], zl = { 1: [0, 0], 2: [0, 0] };
  for (const q of a) { w += q.itog === 1; let big = 0; for (const [t, m, kto, l, , , r] of q.prs) { c++; n += m; lid += l; if (r) { big++; rN++; tr[Math.min(2, Math.floor(3 * t / q.t))]++; if (q.itog === kto) rw++; if (kto === 1) r1++; else r2++; } } if (big) pR++;
    o1 += q.ok[1]; o2 += q.ok[2]; if (q.ok[1]) pO++; q.vs.forEach((v, i) => vs[i] += v); for (const s of [1, 2]) { zl[s][0] += q.zl[s][0]; zl[s][1] += q.zl[s][1]; } }
  console.log([k, N, pr(w, N), (c / N).toFixed(2), (n / N).toFixed(1), ((r1 + r2) / N).toFixed(3) + ' (' + (r1 / N).toFixed(3) + ' / ' + (r2 / N).toFixed(3) + ')', pr(pR, N), tr.join('/'), rN ? pr(rw, rN) : '—', pr(lid, c), (o1 / N).toFixed(2) + ' / ' + (o2 / N).toFixed(2), pr(pO, N), (vs[0] / N).toFixed(3), vs[1], vs[2], pr(zl[1][1], zl[1][0]) + ' / ' + pr(zl[2][1], zl[2][0])].join('\t')); }
// McNemar: пары (место, семя)
const mc = (A, B, f = () => true) => { const m = new Map(B.map(q => [q.kl + '|' + q.seed, q])); let b = 0, c = 0, n = 0; for (const q of A) { const p = m.get(q.kl + '|' + q.seed); if (!p || !f(q, p)) continue; n++; const x = q.itog === 1, y = p.itog === 1; if (x && !y) b++; if (!x && y) c++; } return { n, b, c, z: b + c ? ((c - b) / Math.sqrt(b + c)).toFixed(2) : '—' }; };
console.log('\nМакНемар (z > 0 — второй режим чаще выигрывает робот), пары «место × семя»:');
for (const [x, y] of [['baza.Z.-', 'baza.vstr.-'], ['prs2.Z.-', 'prs2.vstr.-'], ['baza.Z.-', 'prs2.Z.-'], ['baza.vstr.-', 'prs2.vstr.-']]) { if (!gr[x] || !gr[y]) continue;
  const v = mc(gr[x], gr[y]), o = mc(gr[x], gr[y], (q, p) => p.ok[1] > 0), o2 = mc(gr[x], gr[y], (q, p) => p.vs[0] > 0);
  console.log(`${x} → ${y}: все ${v.n} пар: ${v.b} только в первом / ${v.c} только во втором, z ${v.z}; окно у 1 было (во втором): ${o.n} пар, ${o.b}/${o.c}, z ${o.z}; встречный был выпущен (во втором): ${o2.n} пар, ${o2.b}/${o2.c}, z ${o2.z}`); }
