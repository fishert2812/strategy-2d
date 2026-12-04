import { createRequire } from 'module'; const require = createRequire('/home/user/'); const { chromium } = require('playwright');
const E = process.argv[2], spisok = process.argv.slice(3); const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
for (const k of spisok) { await p.goto('file://' + E + '/' + k + '.html'); await p.waitForTimeout(2200); await p.screenshot({ path: E + '/' + k + '.png' }); } await b.close();
