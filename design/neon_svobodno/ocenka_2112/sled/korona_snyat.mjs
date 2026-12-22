// Кадры пробы короны: node korona_snyat.mjs <папка для кадров>. Нужен сервер: python3 -m http.server 8765 в корне репозитория.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync(new URL('./sledy.json', import.meta.url))), f = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'), kuda = process.argv[2] || '/tmp/kadr/sled';
const C = '#b4c4ff', P = [['4.1 11:59:51', 0], ['5.1 12:10:48', 0], ['6.1 12:15:48', 0], ['7.5 19:14:09', 21]].map(([k, y]) => ({ zapis: { s: T[k].tr, y }, tx: y ? `Отыгрался с −${y}✦` : f(T[k].t) }));
const ryad = (faza, c) => [...P.map((q, i) => ({ ...q, x: 195 + i * 390, y: 380, R: 44, c: c ? c[i] : C, faza })), ...P.map((q, i) => ({ zapis: q.zapis, x: 540 + i * 120, y: 830, R: 13, c: c ? c[i] : C, faza })), { zapis: null, x: 1080, y: 830, R: 13, c: C }];
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1560, height: 900 } });
const kadr = async (imya, zv) => { await p.goto('http://127.0.0.1:8765/design/neon_svobodno/ocenka_2112/sled/korona_proba.html#' + encodeURIComponent(JSON.stringify({ zv }))); await p.waitForFunction(() => document.title === 'gotovo'); await p.screenshot({ path: `${kuda}/${imya}.png` }); await p.goto('about:blank'); };
await kadr('korona_odin_cvet', ryad(1)); await kadr('korona_sektora', ryad(1, ['#ffbf6a', '#6f9dff', '#ff8fbf', '#d6d0ff']));
await kadr('korona_rost', [0.25, 0.5, 0.8, 1].map((fz, i) => ({ ...P[3], x: 195 + i * 390, y: 380, R: 44, c: C, faza: fz, tx: 'рост ' + fz })));
await b.close();
