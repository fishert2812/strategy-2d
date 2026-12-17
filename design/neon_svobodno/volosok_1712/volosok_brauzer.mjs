// «Волосок» в браузере (17.12): уровень 2.2, галочка sv_volosok. 1) палец пробивает Ядро соперника — волосок, соперник шлёт подмогу; 2) Ядро игрока пробито — палец спасает переливом.
// node volosok_brauzer.mjs — свой сервер, 390×844. Кадры /tmp/volosok_1.png (пробой), _2 (счёт), _3 (итог).
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 30, sv_neon_opyty: { sv_volosok: 'vkl' } };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
const sost = () => p.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran, m = d => d && { id: d.id, n: d.n, vol: d.vol ? { dolg: d.vol.dolg, ost: d.vol.do - S.t } : null, e: E(d.x, d.y), vlad: d.vlad };
  const hq1 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), moya = S.doma.filter(d => d.vlad === 1 && d.tip !== 'hq').sort((a, b) => b.n - a.n)[0]; return { t: S.t, itog: S.itog, vkl: window.__neon.P.svob.volosok.vkl, hq1: m(hq1), hq2: m(hq2), moya: m(moya) }; });
const zhest = async (a, c) => { await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(c[0], c[1], { steps: 6 }); await p.waitForTimeout(250); await p.mouse.up(); };
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
let q = await sost(); nado(q.vkl === true, 'галочка sv_volosok включила правило');
// 1. Ядро соперника: оставляем 2 искры, у игрока в Ядре 60 — залп пальцем из своего Ядра в чужое
await p.evaluate(() => { const S = window.__neon.S; S.botT = 1e9; for (const d of S.doma) { if (d.tip === 'hq' && d.vlad === 2) d.n = 2; if (d.tip === 'hq' && d.vlad === 1) d.n = 60; } });
const ist = await p.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran, hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); for (const d of S.doma.filter(d => d.vlad === 1)) { const L = window.__sv.luch(d.id, hq2.x, hq2.y); if (L && L.dom === hq2.id) { d.n = 60; return { id: d.id, e: E(d.x, d.y) }; } } const d = S.doma.filter(d => d.vlad === 0).sort((a, b) => Math.hypot(a.x - hq2.x, a.y - hq2.y) - Math.hypot(b.x - hq2.x, b.y - hq2.y))[0]; d.vlad = 1; d.n = 60; return { id: d.id, e: E(d.x, d.y), vzyal: true }; }); await p.waitForTimeout(300);
q = await sost(); console.log('  источник залпа: планета', ist.id, ist.vzyal ? '(ничья у Ядра соперника отдана игроку для сцены)' : ''); await zhest(ist.e, q.hq2.e); let vol = null; for (let i = 0; i < 70 && !vol; i++) { await p.waitForTimeout(100); q = await sost(); if (q.hq2 && q.hq2.vol) vol = q; }
nado(!!vol && !vol.itog, 'пробой Ядра соперника не кончил партию: волосок ' + JSON.stringify(vol && vol.hq2.vol)); await p.screenshot({ path: '/tmp/volosok_1.png' }); await p.waitForTimeout(1300); await p.screenshot({ path: '/tmp/volosok_2.png' });
for (let i = 0; i < 40; i++) { await p.waitForTimeout(100); q = await sost(); if (q.itog || q.hq2 && !q.hq2.vol) break; }
nado(q.itog === 1 || q.hq2 && !q.hq2.vol, 'окно кончилось исходом: ' + (q.itog === 1 ? 'Ядро взято, победа' : 'Ядро спасено, в нём ' + (q.hq2 && q.hq2.n.toFixed(1))));
// 2. Если партия идёт — Ядро игрока: ставим ему волосок рукой правила и спасаем пальцем с самой полной планеты
if (!q.itog && q.moya) { await p.evaluate(() => { const S = window.__neon.S, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), m = S.doma.filter(d => d.vlad === 1 && d.tip !== 'hq').sort((a, b) => b.n - a.n)[0]; m.n = 40; hq.n = 0; hq.vol = { kto: 2, do: S.t + window.__neon.P.svob.volosok.s, dolg: 5 }; hq.volN = 1; });
  q = await sost(); await zhest(q.moya.e, q.hq1.e); for (let i = 0; i < 45; i++) { await p.waitForTimeout(100); q = await sost(); if (q.itog || !q.hq1.vol) break; }
  nado(!q.itog && !q.hq1.vol && q.hq1.vlad === 1 && q.hq1.n > 0, 'палец спас своё Ядро переливом: итог ' + q.itog + ', в Ядре ' + q.hq1.n.toFixed(1)); } else console.log('  (вторая часть пропущена: партия кончилась победой)');
await p.screenshot({ path: '/tmp/volosok_3.png' }); nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : ''));
console.log('паспорт: заказан уровень 2.2 с галочкой «Волосок», 2 сцены; провалов ' + plokho.length);
await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
