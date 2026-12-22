// Кадры начала обоих полей стража 3 (390 × 844, ×2). АРИЗ: ../ariz_strazh3_2212.md.
//   node kadry.mjs <адрес /neon/svobodno/> [папка=эта]
// Кадр снят на 0,4-й секунде боя: заставка стража уже ушла, числа планет ещё числа начала.
// Миг двери (отсчёт, обмен, после) снимает стенд: KADRY=<папка> SKOROST=1 node brauzer.mjs … (кадры каждой партии серии).
import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const [URL0, OUT = new URL('.', import.meta.url).pathname] = process.argv.slice(2); if (!URL0) { console.log('нужен адрес'); process.exit(2); }
const tel = faza => ({ neon_prolet: 1, neon_merka: { th: 1.03, n: 86, temp: 1.55 }, neon_blok: { blok: 10, uroven: 0, proigr: 0, vBloke: 0, boss: 3, faza }, neon_partij: 128, neon_zv_urovni: { '1.1': 3, '1.2': 3 }, neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 } });
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
const stranica = async (faza, dop) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await ctx.newPage();
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const q in z) localStorage.setItem(q, JSON.stringify(z[q])); }, tel(faza));
  await p.goto(URL0 + '?seed=5&posylka=net' + dop); await p.waitForFunction(() => window.__neon && window.__neon.S, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const k = document.querySelector('[data-m="dalshe"]'); if (k) k.click(); }); await p.waitForFunction(() => !document.querySelector('#menu.on'), null, { timeout: 30000 }).catch(() => {}); return { ctx, p }; };
const chto = p => p.evaluate(() => { const S = window.__neon.S, a = S.doma.reduce((s, d) => s + (d.vlad === 1 ? d.n : 0), 0), c = S.doma.reduce((s, d) => s + (d.vlad === 2 ? d.n : 0), 0); return { t: +S.t.toFixed(1), dolya: +(a / (a + c)).toFixed(2), otschet: S.obOtschet == null ? null : +S.obOtschet.toFixed(1), obmen: !!S.obmenByl, yadra: S.doma.filter(d => d.tip === 'hq').map(d => Math.floor(d.n)), metok: document.querySelectorAll('#verh .obm').length }; });
for (const faza of [0, 1]) { const { ctx, p } = await stranica(faza, '&skorost=1'); await p.waitForFunction(() => window.__neon.S.t >= 0.4, null, { timeout: 60000, polling: 30 }); const f = path.join(OUT, `nachalo_pole${faza + 1}.png`); await p.screenshot({ path: f }); console.log(f, JSON.stringify(await chto(p))); await ctx.close(); }
await b.close();
