// Дым-проба: игра грузится, меню открывается, ошибок нет; снимает HTML #menu по экранам. node dym.mjs <корень proby> <порт> <выход.json>
import { chromium } from 'playwright';
import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const [koren, port, vyh] = process.argv.slice(2);
const srv = spawn('python3', ['-m', 'http.server', port, '--bind', '127.0.0.1', '--directory', koren], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const b = await chromium.launch({ args: ['--no-sandbox'] }); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const p = await ctx.newPage(); const osh = [];
p.on('pageerror', e => osh.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error') osh.push('console: ' + m.text()); });
const url = `http://127.0.0.1:${port}/neon/svobodno/?v=dym`;
const zhdi = async () => { await p.waitForFunction(() => window.__neon, null, { timeout: 30000 }).catch(() => osh.push('нет window.__neon')); await p.waitForTimeout(1500); };
const snimok = async () => p.evaluate(() => { const m = document.getElementById('menu'); return { cls: m.className, html: m.innerHTML.replace(/\d+(\.\d+)?(ms|s|px|%)/g, '#').slice(0, 20000), osh: (document.getElementById('oshibka') || {}).textContent || '' }; });
const R = {};
await p.goto(url); await zhdi(); R.pervyj = await snimok();
// второй заход: новичок уже был
await p.evaluate(() => { try { localStorage.setItem('neon_nv', '1'); } catch (_) {} }); await p.goto(url); await zhdi(); R.dom = await snimok();
const knopki = await p.evaluate(() => [...document.querySelectorAll('#menu [data-m]')].map(e => e.dataset.m)); R.knopki = knopki;
const klik = async k => { const est = await p.evaluate(k => { const e = document.querySelector(`#menu [data-m="${k}"]`); if (e) e.click(); return !!e; }, k); await p.waitForTimeout(1500); return est; };
if (await klik('nastr')) R.nastr = await snimok();
await p.goto(url); await zhdi();
if (await klik('dalshe')) { await p.waitForTimeout(3000); R.boj = await snimok(); R.bojKadr = await p.evaluate(() => !!window.__neon); for (let i = 0; i < 6; i++) { await p.mouse.move(195 + i * 10, 600); await p.mouse.down(); await p.mouse.move(195, 300, { steps: 8 }); await p.waitForTimeout(400); await p.mouse.up(); await p.waitForTimeout(600); } R.bojOsh = osh.length; }
await p.evaluate(() => { const z = document.getElementById('pz'); if (z) z.click(); }); await p.waitForTimeout(1000); R.pauza = await snimok();
R.pauzaKnopki = await p.evaluate(() => [...document.querySelectorAll('#menu [data-m]')].map(e => e.dataset.m));
await p.screenshot({ path: vyh.replace(/\.json$/, '.png') });
R.osh = osh; writeFileSync(vyh, JSON.stringify(R, null, 1)); console.log('ошибок', osh.length, osh.slice(0, 5).join(' | '), 'кнопки', knopki.join(','));
await b.close(); srv.kill();
