// Пополнение своей пальцем (17.12; Роман: «все равно промахиваешься по своей… Пролетают снаряжу насквозь»). Уровень 2.2, 390×844.
// Сцена 1: быстрый жест из Ядра в дальнюю свою планету. Сцена 2: палец отпущен за своей планетой, дальше пустота.
// node svoya_brauzer.mjs [адрес] — без адреса поднимает свой сервер на папке proby. Кадры: /tmp/svoya_1.png, /tmp/svoya_2.png.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), ADR = process.argv[2];
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = ADR || `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 30 };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
// Поле под сцену: все чужие и ничьи планеты, кроме Ядра соперника, отдаются игроку с 1 искрой (соперник не ходит, чужих на пути нет); цель — самая дальняя от Ядра.
const gotov = () => p.evaluate(() => {
  const S = window.__neon.S, E = window.__sv.vEkran, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); S.botT = 1e9;
  for (const d of S.doma) if (d.tip !== 'hq') { d.vlad = 1; d.n = 1; d.ochered.length = 0; }
  const kand = S.doma.filter(d => d.tip !== 'hq').map(d => ({ d, L: Math.hypot(d.x - hq.x, d.y - hq.y) })).sort((a, b) => b.L - a.L)[0], c = kand.d;
  c.n = 5; hq.n = 40; hq.vystT = -99; hq.ochered.length = 0;
  return { c: c.id, L: kand.L, a: E(hq.x, hq.y), ce: E(c.x, c.y), za: E(c.x + (c.x - hq.x) / kand.L * 1.3 - (c.y - hq.y) / kand.L * 0.5, c.y + (c.y - hq.y) / kand.L * 1.3 + (c.x - hq.x) / kand.L * 0.5) }; // za — точка за планетой: 1,3 клетки дальше по линии и 0,5 вбок
});
const chislo = id => p.evaluate(id => { const S = window.__neon.S; return { n: S.doma[id].n, hq: S.doma.find(d => d.tip === 'hq' && d.vlad === 1).n, letit: S.voiny.filter(w => w.vlad === 1).length, vse: S.doma.filter(d => d.vlad === 1).reduce((s, d) => s + d.n, 0) }; }, id);
const bystro = async (a, c) => { await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(c[0], c[1], { steps: 3 }); await p.mouse.up(); }; // без удержания: веер широкий
const scena = async (imya, kuda, kadr) => {
  const g = await gotov(), tk = kuda(g), do_ = await chislo(g.c); await bystro(g.a, tk); await p.waitForTimeout(600); await p.screenshot({ path: kadr });
  let q = null; for (let i = 0; i < 30; i++) { await p.waitForTimeout(300); q = await chislo(g.c); if (i > 5 && !q.letit) break; }
  const ushlo = 40 - q.hq, prishlo = q.n - do_.n;
  nado(ushlo > 10 && prishlo >= ushlo * 0.9, `${imya} (до своей ${g.L.toFixed(1)} кл.): из Ядра ушло ~${ushlo.toFixed(0)}, в свою пришло ~${prishlo.toFixed(0)}`);
};
await scena('сцена 1, быстрый жест в дальнюю свою', g => g.ce, '/tmp/svoya_1.png');
await scena('сцена 2, палец отпущен за своей планетой', g => g.za, '/tmp/svoya_2.png');
{ const g = await gotov(); await p.mouse.move(g.a[0], g.a[1]); await p.mouse.down(); await p.mouse.move(g.za[0], g.za[1], { steps: 6 }); await p.waitForTimeout(1100); await p.screenshot({ path: '/tmp/svoya_3.png' }); await p.mouse.move(g.a[0], g.a[1], { steps: 4 }); await p.mouse.up(); console.log('  кадр прицела при перелёте: /tmp/svoya_3.png, цель', JSON.stringify(g.ce), 'палец', JSON.stringify(g.za)); } // сцена 3: палец держат за своей планетой — прицел обязан показать, что залп сядет в неё
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : ''));
console.log('паспорт: заказано 2 сцены пальцем на уровне 2.2; провалов ' + plokho.length);
await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
