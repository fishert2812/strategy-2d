// test_svob_dom: «Дом-галактика» (dom.js, галочка sv_dom, доска зона В). Настоящий браузер, 390×844.
// Жест от моей звезды к звезде боя запускает бой; к другу — открывает «Вдвоём»; мимо — ничего; без галочки дом прежний; с галочкой у новичка место друга.
// Самопроверка: dom.js с нарочно сломанным отпусканием (запуска нет) — проверка «жест запускает бой» обязана дать красное.
// Запуск: node proby/neon/svobodno/test_svob_dom.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const URL0 = process.argv[2]; if (!URL0) { console.log('нужен адрес'); process.exit(2); }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const LOM = 'if (k && !otmena) GS.zapusk(k);'; let n = 0, plohih = 0; const ok = (u, t) => { n++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!u) plohih++; };
async function str(q, opyty, slomat) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', ...(slomat ? { serviceWorkers: 'block' } : {}) }), osh = []; let podmen = 0;
  if (opyty) await ctx.addInitScript(o => { try { localStorage.setItem('sv_neon_opyty', JSON.stringify(o)); } catch (_) {} }, opyty);
  if (slomat) await ctx.route('**/dom.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM)) throw new Error('в dom.js нет строки запуска — самопроверку надо обновить'); podmen++; await r.fulfill({ response: o, body: t.replace(LOM, '') }); });
  const p = await ctx.newPage(); p.on('pageerror', e => osh.push(e.message)); await p.goto(URL0 + (q ? '?' + q : '')); await p.waitForSelector('button[data-m="drug"]', { timeout: 60000, state: 'attached' });
  if (q || opyty) await p.waitForFunction(() => window.__dom && window.__dom.da() && window.__dom.info(), null, { timeout: 30000 }).catch(() => {}); else await p.waitForFunction(() => window.__dom && document.querySelector('canvas.gk'), null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1500); /* карта грузится после меню */
  const inf = () => p.evaluate(() => window.__dom && window.__dom.da() ? window.__dom.info() : null);
  const zhest = async (x, y) => { const i = await inf(); await p.mouse.move(i.x, i.y); await p.mouse.down(); await p.mouse.move((i.x + x) / 2, (i.y + y) / 2, { steps: 3 }); await p.mouse.move(x, y, { steps: 3 }); await p.waitForTimeout(150); const cel = (await inf() || {}).cel; await p.mouse.up(); await p.waitForTimeout(700); return cel; };
  return { p, ctx, osh, inf, zhest, zap: () => p.evaluate(() => window.__domZap || []), idet: () => p.evaluate(() => !document.querySelector('#menu.on')), podmen: () => podmen }; }
{ const s = await str('dom3=1'), i = await s.inf(); ok(!!i && i.put.length >= 1 && i.put[0].k === 'boj' && i.pis.length === 3 && i.drug.k === 'drug', 'дом с образцом: звезда боя, друг и 3 письма на месте');
  if (i) { ok(i.pis.every(q => Math.hypot(q.x - i.x, q.y - i.y) >= 88 && q.y > i.y), `письма у моей звезды, не ближе 88 пт, на нижней дуге: ${i.pis.map(q => Math.round(Math.hypot(q.x - i.x, q.y - i.y))).join(', ')}`);
    const c0 = await s.zhest(i.x - 150, i.y + 60); ok(!c0 && (await s.zap()).length === 0 && !(await s.idet()), 'жест мимо ничего не запускает');
    const c1 = await s.zhest(i.drug.x, i.drug.y), z1 = await s.zap(), sht = await s.p.evaluate(() => { const m = document.querySelector('#menu'); return m.classList.contains('list') || !!m.querySelector('[data-m="d_pozvat"]'); }); ok(c1 === 'drug' && z1.join() === 'drug' && sht, `жест к другу: цель «${c1}», открыта шторка «Вдвоём»: ${sht}`);
    await s.p.reload(); await s.p.waitForSelector('button[data-m="drug"]', { timeout: 60000, state: 'attached' }); await s.p.waitForFunction(() => window.__dom && window.__dom.da() && window.__dom.info(), null, { timeout: 30000 }).catch(() => {}); await s.p.waitForTimeout(1500); const j = await s.inf();
    const c2 = j ? await s.zhest(j.put[0].x, j.put[0].y) : ''; ok(c2 === 'boj' && (await s.zap()).join() === 'boj' && await s.idet(), `жест к звезде боя: цель «${c2}», бой начался`); }
  ok(!s.osh.length, 'ошибок страницы нет' + (s.osh.length ? ': ' + s.osh[0] : '')); await s.ctx.close(); }
{ const s = await str(''); ok((await s.inf()) === null && !(await s.p.evaluate(() => document.body.classList.contains('dom3'))), 'без галочки дом прежний'); await s.ctx.close(); }
{ const s = await str('', { sv_dom: 'vkl' }), i = await s.inf(); ok(!!i && i.drug.k === 'mesto' && i.pis.length === 0, 'галочка sv_dom: новый дом, у новичка место друга, писем 0');
  if (i) { const c = await s.zhest(i.drug.x, i.drug.y), kod = await s.p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().kod, null, { timeout: 8000 }).then(() => true, () => false); ok(c === 'mesto' && kod, `жест к месту друга: цель «${c}», зов с кодом начат: ${kod}`); } await s.ctx.close(); }
if (!process.env.BEZ_SAMO) { const s = await str('dom3=1', null, true), i = await s.inf(); const c = i ? await s.zhest(i.put[0].x, i.put[0].y) : ''; ok(s.podmen() >= 1 && c === 'boj' && !(await s.idet()), `самопроверка: сломанное отпускание поймано (подмен ${s.podmen()}, бой не начался)`); await s.ctx.close(); }
console.log(`ПАСПОРТ: заказано 4 страницы 390×844 (образец, прежний дом, галочка, самопроверка); вышло: проверок ${n}, провалов ${plohih}`);
console.log(plohih ? 'svob_dom: ПРОВАЛ' : `svob_dom: ок, проверок ${n}`); await b.close(); process.exit(plohih ? 1 : 0);
