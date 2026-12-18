// Цепочка 1.1→1.4 для робота blizh из krug_*.txt, povtor.txt и drozh.txt: подряд без поражения и с одной повторной попыткой на бой.
import { readFileSync } from 'node:fs';
const L = f => readFileSync(new URL(f, import.meta.url), 'utf8').trim().split('\n'), pob = s => +s.match(/побед (\d+) %/)[1] / 100;
const vzyat = (f, rezh, tip) => [1, 2, 3, 4].map(b => pob(L(f).find(s => s.startsWith('1.' + b + ' | ' + rezh) && s.split(' | ')[2] === tip)));
for (const [rezh, f] of [['bylo', 'krug_bylo.txt'], ['stalo', 'krug_kandidaty.txt']]) { const p = vzyat(f, rezh === 'stalo' ? 'kandidaty.json' : 'bylo', 'blizh'), q = vzyat('povtor.txt', rezh + ' повтор', 'blizh');
  const r1 = p.reduce((a, x) => a * x, 1), r2 = p.reduce((a, x, i) => a * (1 - (1 - x) * (1 - q[i])), 1);
  const d = [0.25, 0.5].map(s => vzyat('drozh.txt', rezh, 'blizh σ' + s).reduce((a, x) => a * x, 1));
  console.log(`${rezh}: по боям ${p.map(x => Math.round(x * 100) + ' %').join(' / ')}; повтор ${q.map(x => Math.round(x * 100) + ' %').join(' / ')}; подряд ${(100 * r1).toFixed(1)} %; с одной повторной попыткой ${(100 * r2).toFixed(1)} %; дрожь σ0,25 подряд ${(100 * d[0]).toFixed(1)} %, σ0,5 ${(100 * d[1]).toFixed(1)} %`); }
