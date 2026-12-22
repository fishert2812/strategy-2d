// Свод «Присяги» по jsonl из razrush_prs.mjs: случаи «источник взят, залп в воздухе», громкие (8+ искр), по третям партии, кто взял, лидер ли, подмога-перебежчик, длинные залпы, охотник.
// node svod_prs.mjs f1.jsonl f2.jsonl ...
import { readFileSync } from 'node:fs';
const z = process.argv.slice(2).flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {};
for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
console.log(['режим', 'партий', 'случаев/партию', 'искр/партию', 'громких 8+/партию', 'партий с 8+', 'громких по третям', 'взял 1/2 (случаев)', 'взял лидер', 'подмога-перебежчик искр', 'погасло искр', 'залпов >8 кл. 1/2', 'выстрелов охотника/партию', 'победа взявшего громко'].join('\t'));
for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length; let c = 0, n = 0, b = 0, pb = 0, g = 0, lid = 0, k1 = 0, k2 = 0, pB = 0, bw = 0; const tr = [0, 0, 0], zl = { 1: [0, 0], 2: [0, 0] }; let oh = 0;
  for (const q of a) { let big = 0; for (const [t, m, kto, l, p, gg] of q.prs) { c++; n += m; pb += p; g += gg; lid += l; if (kto === 1) k1++; else k2++; if (m >= 8) { b++; big++; tr[Math.min(2, Math.floor(3 * t / q.t))]++; if (q.itog === kto) bw++; } } if (big) pB++; for (const s of [1, 2]) { zl[s][0] += q.zl[s][0]; zl[s][1] += q.zl[s][1]; } oh += q.oh || 0; }
  console.log([k, N, (c / N).toFixed(2), (n / N).toFixed(1), (b / N).toFixed(3), (100 * pB / N).toFixed(1) + ' %', tr.join('/'), k1 + '/' + k2, (100 * lid / Math.max(1, c)).toFixed(0) + ' %', pb, g, (100 * zl[1][1] / zl[1][0]).toFixed(1) + ' % / ' + (100 * zl[2][1] / zl[2][0]).toFixed(1) + ' %', (oh / N).toFixed(2), b ? (100 * bw / b).toFixed(0) + ' %' : '—'].join('\t')); }
