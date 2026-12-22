import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync(new URL('./sledy.json', import.meta.url))), f = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
const zv = [['4.1 11:59:51', 'Разгром', 'rgba(255,214,150,A)', 0], ['5.1 12:10:48', 'Ровный бой', 'rgba(150,200,255,A)', 0], ['6.1 12:15:48', 'Вырвал в конце', 'rgba(255,150,140,A)', 0], ['7.5 19:14:09', 'Из ямы', 'rgba(210,225,255,A)', 21]].map(([k, imya, col, yama]) => ({ imya, col, yama, tr: T[k].tr, t: f(T[k].t) }));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1560, height: 900 } });
// Круг 3: крупно и тот же ряд в размере звезды карты телефона (R 13) — внизу.
const malo = zv.map((z, i) => ({ ...z, R: 13, x: 600 + i * 120, y: 830 }));
for (const v of ['sled3', 'sled', 'prosto']) { await p.goto(new URL('./sled.html', import.meta.url).href + '#' + encodeURIComponent(JSON.stringify({ var: v, zv: v === 'sled3' ? [...zv, ...malo] : zv, podpisi: false }))); await p.waitForTimeout(300); await p.screenshot({ path: `${process.argv[2] || '/tmp/kadr/sled'}/${v}.png` }); await p.goto('about:blank'); }
await b.close();
