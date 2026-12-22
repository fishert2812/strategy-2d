// Мерки «Налива» сверх roboty_poroh.mjs: половины семян, дольше 90 с, срыв, Ядро наливом. node naliv_itog.mjs f1.jsonl ... ; half — пишет файлы половин для roboty_poroh itog
import { readFileSync, writeFileSync } from 'node:fs';
const z = process.argv.slice(2).filter(f => f.endsWith('.jsonl')).flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))), gr = {};
for (const q of z) (gr[q.rezhim] = gr[q.rezhim] || []).push(q);
if (process.argv.includes('half')) { const o = z.map(q => ({ ...q, rezhim: q.rezhim + (q.seed < 9000 + 3 * 101 ? '.h0' : '.h1') })); writeFileSync('/tmp/naliv/polov.jsonl', o.map(q => JSON.stringify(q)).join('\n') + '\n'); }
console.log(['режим', 'партий', 'побед 1', '>90 с', 'ничьих(300 с)', 'наливов/партию', 'отмен', 'тяжёлых (≥0,75)', 'срыв выстр.', 'срыв с отменами', 'искр в наливе', 'победы с Ядром наливом'].join('\t'));
for (const k of Object.keys(gr).sort()) { const a = gr[k], N = a.length, s = {}; for (const q of a) for (const x in q.nal) s[x] = (s[x] || 0) + q.nal[x]; const w = a.filter(q => q.itog === 1).length;
  console.log([k, N, (100 * w / N).toFixed(1) + ' %', (100 * a.filter(q => q.t > 90).length / N).toFixed(1) + ' %', a.filter(q => q.itog !== 1 && q.itog !== 2).length, (s.vyst / N).toFixed(2), s.otm, s.tyazh, (100 * s.sorv / Math.max(1, s.tyazh)).toFixed(1) + ' %', (100 * (s.sorv + s.otmT) / Math.max(1, s.tyazh + s.otmT)).toFixed(1) + ' %', (s.iskr / Math.max(1, s.vyst)).toFixed(1), s.hq + ' (' + (100 * s.hq / Math.max(1, w)).toFixed(1) + ' %)'].join('\t')); }
