import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync(new URL('./sledy.json', import.meta.url))), f = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
const zv = [['4.1 11:59:51', 'Разгром', 'rgba(255,214,150,A)', 0], ['5.1 12:10:48', 'Ровный бой', 'rgba(150,200,255,A)', 0], ['6.1 12:15:48', 'Вырвал в конце', 'rgba(255,150,140,A)', 0], ['7.5 19:14:09', 'Из ямы', 'rgba(210,225,255,A)', 21]].map(([k, imya, col, yama]) => ({ imya, col, yama, tr: T[k].tr, t: f(T[k].t) }));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1560, height: 900 } });
for (const v of ['sled', 'prosto']) { await p.goto('file:///tmp/kadr/sled/sled.html#' + encodeURIComponent(JSON.stringify({ var: v, zv, podpisi: false }))); await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/kadr/sled/${v}2.png` }); await p.goto('about:blank'); }
await b.close();
