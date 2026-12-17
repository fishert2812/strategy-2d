// «Тень друга» на настоящей партии вдвоём (17.12): две вкладки (?svyaz=vkladki), у обоих галочка sv_zhiv_ten.
// Боты играют партию до конца. Потом: у каждого в памяти neon_ten лежат жесты ДРУГА, число сходится с числом его ходов.
// Потом хозяин с готовой тенью открывает партию с компьютером: соперник назван «ten» и ходит. node proba_ten.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?svyaz=vkladki`;
const b = await chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const A = await ctx.newPage(), B = await ctx.newPage(), osh = [], plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
const klad = g => { if (!localStorage.getItem('sv_neon_opyty')) localStorage.setItem('sv_neon_opyty', JSON.stringify(g)); };
await A.addInitScript(klad, { sv_zhiv_ten: 'vkl' }); await A.goto(URL0 + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 20000 });
await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod);
await B.addInitScript(klad, { sv_zhiv_ten: 'vkl' }); await B.goto(URL0 + '&profil=b&drug=' + kod);
await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8 && !document.querySelector('#konec').classList.contains('on'), null, { timeout: 30000 })));
const bot = (p, sil, kazhdye) => p.evaluate(([sil, kazhdye]) => { window.__hodov = 0; window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return;
  const cely = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2));
  for (const { c } of cely.slice(0, 2)) { const d = moi.slice().sort((p, q) => q.n - p.n)[0]; if (d.n >= 4 && window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 })) { window.__hodov++; break; } } }, kazhdye); }, [sil, kazhdye]);
await bot(A, 1, 900); await bot(B, 1, 1700);
for (let s = 0; s < 150; s++) { await A.waitForTimeout(1000); if (!(await A.evaluate(() => window.__onlajn.sost().igra))) break; }
await A.waitForTimeout(1500);
const sn = p => p.evaluate(() => { const o = window.__onlajn.sost(), m = JSON.parse(localStorage.getItem('neon_ten' + new URLSearchParams(location.search).get('profil')) || 'null'); return { rol: o.rol, hodov: window.__hodov, prin: o.prinyato, otk: o.otkatov, t: +o.K.t.toFixed(1), itog: o.itog, pam: m && { zh: m.zh.length, ruk: m.zh.reduce((s, g) => s + g[1], 0), otv: m.otv, partij: m.partij, perv: m.zh[0] } }; });
const a = await sn(A), g = await sn(B); console.log('хозяин', JSON.stringify(a)); console.log('друг  ', JSON.stringify(g));
nado(a.itog && g.itog, `партия вдвоём кончилась: ${a.t} с, откатов у хозяина ${a.otk}, у друга ${g.otk}`);
nado(a.pam && a.pam.partij === 1 && a.pam.ruk === a.prin[2], `хозяин снял жесты друга: в памяти ${a.pam && a.pam.ruk} приказов, друг сделал принятых ${a.prin[2]}`);
nado(g.pam && g.pam.partij === 1 && g.pam.ruk === g.prin[1], `друг снял жесты хозяина: в памяти ${g.pam && g.pam.ruk} приказов, хозяин сделал принятых ${g.prin[1]}`);
nado(a.pam && g.pam && a.pam.perv[0] < 0 && g.pam.perv[0] < 0, 'первая запись партии — время первого жеста (с минусом)');
// хозяин: память дополняем до годной тени и идём к компьютеру
await A.evaluate(() => { const m = JSON.parse(localStorage.getItem('neon_tena')); while (m.zh.length < 130) m.zh.push(...m.zh.slice(0, 130 - m.zh.length).map(q => [Math.abs(q[0]) || 1, q[1], q[2], q[3], q[4]])); m.otv = [20, 14]; localStorage.setItem('neon_tena', JSON.stringify(m)); localStorage.setItem('neon_blok', JSON.stringify({ blok: 2, uroven: 2, proigr: 0, vBloke: 0, boss: 0 })); localStorage.setItem('neon_partij', '30'); });
const C = await ctx.newPage(); C.on('pageerror', e => osh.push('один: ' + e.message)); await C.goto(URL0.replace('?svyaz=vkladki', '?test=1') + '&profil=a'); await C.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.S.doma, null, { timeout: 30000 });
{ const k = 'button[data-m="dalshe"]:visible, #esche:visible'; await C.waitForSelector(k, { timeout: 30000 }); await C.waitForTimeout(500); await C.click(k, { force: true }); await C.waitForFunction(() => window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.3, null, { timeout: 30000 }); }
const im = await C.evaluate(() => { const l = window.__otlov.spisok().filter(s => /живой соперник/.test(s[1])); return l[l.length - 1] || ''; }); let voln = 0; for (let i = 0; i < 60; i++) { await C.waitForTimeout(250); if (await C.evaluate(() => window.__neon.S.voiny.some(w => w.vlad === 2))) voln++; if (i === 40) await C.screenshot({ path: '/tmp/kadr_ten.png' }); }
const hod = await C.evaluate(() => { const S = window.__neon.S; return { t: +S.t.toFixed(1), posl: S.voiny.filter(w => w.vlad === 2).length, zah: S.doma.filter(d => d.vlad === 2).length }; });
console.log('с компьютером:', im, JSON.stringify(hod)); nado(/ten/.test(im), 'с компьютером соперник — тень: ' + im); nado(voln > 0, 'тень ходит: кадров с её искрами ' + voln + ' из 60');
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + [...new Set(osh)].slice(0, 3).join(' | ') : '')); await b.close(); srv.close(); console.log(`паспорт: заказана 1 партия вдвоём и 1 с тенью; провалов ${plokho.length}`); process.exit(plokho.length ? 1 : 0);
