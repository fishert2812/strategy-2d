// «Наследие», журналы: с какой планеты ушёл добивающий залп (последний «мой ход»/«ход друга» победителя перед «захват hq»)
import fs from 'fs';
const d = '/tmp/logi/rdpj6wh7'; let n = 0, plan = 0, hq = 0, nez = 0; const prim = [];
for (const f of fs.readdirSync(d)) { if (!f.endsWith('.json')) continue; let j; try { j = JSON.parse(fs.readFileSync(d + '/' + f)); } catch { continue; } if (j.ur !== 'вдвоём' || !(j.itog === 1 || j.itog === 2)) continue;
  const s = j.sob.map(x => [x[0], String(x[1]) + ' ' + String(x[2] ?? '')]), kz = s.findLastIndex(x => /^захват hq/.test(x[1])); if (kz < 0) { nez++; continue; }
  const kto = j.itog === 1 ? 'мой ход' : 'ход друга'; let h = null; for (let i = kz; i >= 0; i--) if (s[i][1].startsWith(kto)) { h = s[i][1]; break; }
  if (!h) { nez++; continue; } n++; if (prim.length < 4) prim.push(h); const m = h.match(/(\d+)\s*→\s*(\d+)/); if (m && +m[1] <= 1) hq++; else plan++; }
console.log('партий вдвоём с захватом Ядра и ходом победителя', n, 'стрелок — Ядро (номер 0/1)', hq, 'планета', plan, `(${(100 * plan / Math.max(1, n)).toFixed(0)} %)`, 'не разобрано', nez, 'примеры', prim);
