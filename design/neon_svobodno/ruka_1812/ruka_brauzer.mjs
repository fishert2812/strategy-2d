// «Рука соперника» в браузере (18.12): уровень 2.2, игрок не ходит 25 с. С галочкой sv_ruka у планет компьютера бывает прицел на удержании (d.plan с pora) и телеграф S.teleg[2]; без галочки — никогда.
// node ruka_brauzer.mjs [адрес] — без адреса свой сервер. Кадр /tmp/ruka_1.png (прицел компьютера виден).
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function partiya(vkl) { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  const zap = { neon_prolet: 1, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 30, sv_neon_opyty: vkl ? { sv_ruka: 'vkl' } : {} };
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
  await p.goto(URL0 + (URL0.includes('?') ? '&' : '?') + 'seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
  await p.evaluate(() => { const S = window.__neon.S; for (const d of S.doma) if (d.tip === 'hq' && d.vlad === 1) d.n = 300; }); // Ядро игрока крепкое: партия не кончится за время пробы
  await p.evaluate(() => { window.__rk = { k: 0, plan: 0, pos: 0, iz: {} }; let bylo = 0; const f = () => { const S = window.__neon.S, z = window.__rk; z.k++; if (S.doma.some(d => d.vlad === 2 && d.plan && d.plan.pora > S.t)) z.plan++; const n = S.voiny.filter(w => w.vlad === 2).length; if (n > bylo) z.pos++; bylo = n; requestAnimationFrame(f); }; requestAnimationFrame(f); }); // счёт по кадрам самой страницы: удержание короче шага опроса
  let plan = 0, teleg = 0, zalpov = 0, kadr = false, ruka = null;
  for (let i = 0; i < 250; i++) { await p.waitForTimeout(100); const q = await p.evaluate(() => { const S = window.__neon.S; return { ruka: !!S.botRuka, itog: S.itog, plan: S.doma.filter(d => d.vlad === 2 && d.plan && d.plan.pora > S.t).length, teleg: S.teleg && S.teleg[2] ? 1 : 0, let: S.voiny.filter(w => w.vlad === 2).length }; });
    ruka = q.ruka; if (q.plan) plan++; if (q.teleg) teleg++; if (q.let) zalpov++; if (vkl && q.teleg && !kadr) { kadr = true; await p.screenshot({ path: '/tmp/ruka_1.png' }); } if (q.itog) break; }
  nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : '')); const rk = await p.evaluate(() => window.__rk); await p.context().close(); return { ruka, plan, teleg, zalpov, rk }; }
const s = await partiya(true), bez = await partiya(false);
nado(s.ruka === true && bez.ruka === false, `галочка sv_ruka включает руку: с галочкой ${s.ruka}, без ${bez.ruka}`);
nado(s.rk.plan > 0 && s.teleg > 0 && s.zalpov > 0, `с галочкой: компьютер держал прицел в ${s.rk.plan} кадрах из ${s.rk.k} (${(100 * s.rk.plan / s.rk.k).toFixed(1)} %), прицел виден игроку в ${s.teleg} замерах из 250, новых залпов ${s.rk.pos}`);
nado(bez.rk.plan === 0 && bez.teleg === 0 && bez.zalpov > 0, `без галочки: удержаний ${bez.rk.plan} кадров из ${bez.rk.k}, видимого прицела ${bez.teleg}, залпы летели в ${bez.zalpov}`);
console.log('паспорт: заказано 2 партии уровня 2.2 по 25 с (галочка вкл и выкл); провалов ' + plokho.length);
await b.close(); if (srv) srv.close(); process.exit(plokho.length ? 1 : 0);
