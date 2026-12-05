// node snimki.mjs <папка с html> <куда png> — кадры 390×844 при deviceScaleFactor 2 и общий лист vse_kadry.png.
import { createRequire } from 'module'; import { readdirSync, writeFileSync } from 'fs';
const require = createRequire('/home/user/'); const { chromium } = require('playwright');
const [E, O] = process.argv.slice(2), spisok = readdirSync(E).filter(f => /^\d\d_.*\.html$/.test(f)).sort();
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
for (const f of spisok) { await p.goto('file://' + E + '/' + f); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); await p.screenshot({ path: O + '/kadry/' + f.replace('.html', '.png') }); }
const imena = spisok.map(f => f.replace('.html', ''));
writeFileSync(E + '/vse.html', `<meta charset="utf-8"><body style="margin:0;background:#05060f;padding:24px;display:grid;grid-template-columns:repeat(6,390px);gap:24px 20px;font:600 15px sans-serif;color:#9AA3C7">${imena.map(k => `<div><img src="file://${O}/kadry/${k}.png" style="width:390px;height:844px;border-radius:28px;display:block"><div style="margin-top:8px">${k}</div></div>`).join('')}</body>`);
const q = await (await b.newContext({ viewport: { width: 6 * 390 + 5 * 20 + 48, height: 2 * 844 + 2 * 30 + 24 + 48 }, deviceScaleFactor: 1 })).newPage();
await q.goto('file://' + E + '/vse.html'); await q.waitForTimeout(500); await q.screenshot({ path: O + '/vse_kadry.png', fullPage: true });
await b.close(); console.log(imena.join(' '));
