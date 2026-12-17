// «Волосок» в игре вдвоём (17.12): node volosok_vdvoem.mjs '{"sv_volosok":"vkl"}'. Основа — mest_vdvoem.mjs. // «Месть» в игре вдвоём (17.12): две вкладки (?svyaz=vkladki). Партия 1: мести нет. Боты доводят партию до конца (хозяин сильнее).
// Реванш: у обоих в поле одна и та же сторона мести (проигравший); победитель коснулся поля — ничего; проигравший коснулся — предмет
// встал у обоих в одном месте, поле после этого совпадает такт в такт. node mest_vdvoem.mjs [галочки хозяина JSON]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname), GH = JSON.parse(process.argv[2] || '{"sv_mest":"vkl"}');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?svyaz=vkladki`;
const b = await chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const A = await ctx.newPage(), B = await ctx.newPage(), osh = [], plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
const klad = g => { localStorage.setItem('sv_neon_opyty', JSON.stringify(g)); };
await A.addInitScript(klad, GH); await A.goto(URL0 + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 20000 });
await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod);
await B.addInitScript(klad, {}); await B.goto(URL0 + '&profil=b&drug=' + kod);
const idet = () => Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8 && !document.querySelector('#konec').classList.contains('on'), null, { timeout: 30000 })));
await idet();
const sn = p => p.evaluate(() => { const s = window.__onlajn.sost(), K = s.K, P = window.__neon.P; return { rol: s.rol, vkl: !!(P.svob && P.svob.mest && P.svob.mest.vkl), mest: K.mest || null, t: +K.t.toFixed(2), kamni: (K.kamni || []).map(k => [+k.cx.toFixed(2), +k.cy.toFixed(2), k.mest ? 1 : 0]), zerk: (K.zerkala || []).filter(z => z.mest).length }; });
const bot = (p, sil, kazhdye) => p.evaluate(([sil, kazhdye]) => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return;
  const cely = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2));
  for (const { c } of cely.slice(0, 2)) { let k = 0; for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y)).slice(0, sil)) if (d.n >= 4) k += window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 }); if (k) break; } }, kazhdye); }, [sil, kazhdye]);
await bot(A, 4, 500); await bot(B, 2, 1100); let vol = 0, spas = null, byl = false;
for (let s = 0; s < 240; s++) { await A.waitForTimeout(250); const [x, y] = await Promise.all([A, B].map(p => p.evaluate(() => { const o = window.__onlajn.sost(), S = window.__neon.S; return { igra: o.igra, K: o.K.doma.filter(d => d.vol).map(d => [d.id, d.vlad, +d.vol.dolg.toFixed(2)]), volN: o.K.doma.filter(d => d.volN).map(d => [d.id, d.vlad]), V: S.doma.filter(d => d.vol).length }; })));
  if (x.K.length && !byl) { byl = true; vol++; console.log('  волосок на поле хозяина', JSON.stringify(x.K), 'у друга на экране Ядер на волоске', y.V); await A.screenshot({ path: '/tmp/volosok_vdvoem_hoz.png' }); await B.screenshot({ path: '/tmp/volosok_vdvoem_drug.png' }); } if (byl && !x.K.length && spas == null) spas = x.igra ? 'партия идёт: Ядро спасено' : 'Ядро взято'; if (!x.igra) break; }
const [sa, sg] = await Promise.all([A, B].map(p => p.evaluate(() => window.__onlajn.sost().sled))); let vse = 0, raz = 0; for (const q in sa) if (sg[q]) { vse++; if (sa[q] !== sg[q]) raz++; }
const kon = await Promise.all([A, B].map(p => p.evaluate(() => ({ igra: window.__onlajn.sost().igra, itog: window.__neon.S.itog }))));
nado(vol > 0, `волосок в партии вдвоём был: ${vol}, исход окна: ${spas}`); nado(vse > 40 && raz === 0, `поле у обоих одно: ${vse - raz} из ${vse} тактов совпали`); nado(!kon[0].igra && !kon[1].igra && kon[0].itog && kon[1].itog && kon[0].itog !== kon[1].itog, `партия кончилась у обоих, итоги зеркальны: ${JSON.stringify(kon)}`);
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + [...new Set(osh)].slice(0, 3).join(' | ') : '')); await b.close(); srv.close(); console.log(`паспорт: заказана 1 партия вдвоём с «Волоском»; провалов ${plokho.length}`); process.exit(plokho.length ? 1 : 0);
