// Проба «Колода законов дуэли»: две вкладки, 10 дуэлей подряд (доска, строка 11). Не в обязательной проверке: идёт 6–10 минут.
// Хозяин штурмует, друг сливает Ядро; реванш жмёт друг. После дуэли 7 друг жмёт «Сменить закон». Печатает карту и законы у обоих по каждой дуэли.
// Запуск: node design/neon_svobodno/koloda_1812_10duelej.mjs <адрес /neon/svobodno/> [кадр.png]
import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const URL0 = process.argv[2], KADR = process.argv[3]; if (!URL0) { console.log('нужен адрес'); process.exit(2); }
const b = await pw.chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', deviceScaleFactor: 2 });
await ctx.addInitScript(() => { try { localStorage.setItem('sv_neon_opyty', JSON.stringify({ sv_koloda: 'vkl' })); } catch (_) {} });
const A = await ctx.newPage(), B = await ctx.newPage(), U = URL0 + (URL0.includes('?') ? '&' : '?') + 'svyaz=vkladki';
await A.goto(U + '&profil=a&polya=karusel'); await A.waitForSelector('button[data-m="drug"]', { timeout: 60000 }); await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 15000 }); await B.goto(U + '&profil=b&drug=' + await A.evaluate(() => window.__onlajn.sost().kod));
const idet = () => Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8 && !document.querySelector('#konec').classList.contains('on'), null, { timeout: 40000 })));
const shturm = p => p.evaluate(() => { clearInterval(window.__bot); window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, P = window.__neon.P, moi = S.doma.filter(d => d.vlad === 1 && d.n >= 4); if (!moi.length) return;
  const hq = S.doma.find(d => d.tip === 'hq' && d.vlad !== 1), sila = moi.reduce((a, d) => a + Math.floor(d.n / 2), 0), slat = (d, c) => window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 });
  if (hq && sila > (hq.n + 6) * (P.doma.hq.bronya || 1) * 1.4) { for (const d of moi) slat(d, hq); return; }
  const cel = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2))[0];
  if (cel) for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - cel.c.x, p.y - cel.c.y) - Math.hypot(q.x - cel.c.x, q.y - cel.c.y)).slice(0, 3)) slat(d, cel.c); else if (hq) for (const d of moi) slat(d, hq); }, 300); });
const sliv = p => p.evaluate(() => { clearInterval(window.__bot); window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (!hq || hq.n < 2) return;
  const c = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((p, q) => Math.hypot(p.x - hq.x, p.y - hq.y) - Math.hypot(q.x - hq.x, q.y - hq.y))[0]; if (c) window.__onlajn.ON.poslat(S, null, hq.id, -1, false, { x: c.x, y: c.y, cel: -1 }); }, 350); });
const karta = () => Promise.all([A, B].map(p => p.evaluate(() => ({ kz: window.__onlajn.sost().kz, z: window.__sv.zakony() }))));
let plohih = 0; const karty = [];
for (let i = 1; i <= 10; i++) { await idet(); const [a, g] = await karta(), odna = !!a.kz && !!g.kz && a.kz.join() === g.kz.join() && a.z.join() === g.z.join(); if (!odna) plohih++; karty.push(a.kz);
  await shturm(A); await sliv(B); const t0 = Date.now(); await Promise.all([A, B].map(p => p.waitForFunction(() => document.querySelector('#konec').classList.contains('on'), null, { timeout: 170000 })));
  console.log(`дуэль ${i}: карта хозяин ${JSON.stringify(a.kz)} друг ${JSON.stringify(g.kz)}; законы ${a.z} / ${g.z}; ${odna ? 'одна у обоих' : 'РАЗНЫЕ'}; ${Math.round((Date.now() - t0) / 1000)} с`);
  if (i === 7) { if (KADR) await B.screenshot({ path: KADR }); await B.evaluate(() => document.querySelector('#ktext .kzsm').click()); await A.waitForTimeout(700); if (KADR) await B.screenshot({ path: KADR.replace('.png', '_posle.png') }); console.log('  друг (проигравший) нажал «Сменить закон»'); }
  if (i < 10) await B.evaluate(() => document.getElementById('esche').click()); }
const p = k => k[0] >> 1, zh = [new Set(karty.slice(0, 5).map(p)).size === 1 && p(karty[5]) !== p(karty[4]), p(karty[6]) === p(karty[5]) && p(karty[7]) !== p(karty[6]), new Set(karty.slice(7).map(p)).size === 1];
console.log(`рука 5 дуэлей и новая пара на шестой: ${zh[0]}; смена проигравшим после седьмой: ${zh[1]}; дуэли 8–10 одной картой: ${zh[2]}`);
if (zh.includes(false)) plohih++; console.log(plohih ? 'koloda_10: ПРОВАЛ' : 'koloda_10: ок, 10 дуэлей, карта одна у обоих'); await b.close(); process.exit(plohih ? 1 : 0);
