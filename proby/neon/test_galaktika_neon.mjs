// Сторож карты-галактики в основном «Неоне» (галочка galaktika, Роман 12.12: «можно включить карту в основную игру после доводки»).
// Дано: игрок в середине похода. Делаю: открываю главный экран без галочки и с галочкой, жму кнопку глубины и «Играть».
// Вижу: без галочки галактики нет; с галочкой холст галактики стоит вместо карты из звёзд, три глубины идут по кругу, «Играть» запускает партию, ошибок нет.
// Самопроверка: та же сверка «галактика есть» на странице без галочки обязана дать красное.
import path from 'node:path'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const url = process.argv[2]; if (!url) { console.log('нужен адрес /neon/'); process.exit(1); }
const pwPut = process.env.PW || (() => { try { const g = path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs'); return fs.existsSync(g) ? g : 'playwright'; } catch (_) { return 'playwright'; } })();
const pw = await import(pwPut).then(m => m.default || m);
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
let bed = 0; const prov = (imya, ok, chto) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + imya + ': ' + chto); if (!ok) bed++; };
const BLK = { blok: 8, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, ZV = {}; for (let q = 1; q <= 7; q++) for (let u = 1; u <= 5; u++) ZV[q + '.' + u] = 1 + (q + u) % 3; for (let u = 1; u <= 3; u++) ZV['8.' + u] = 2;
async function okno(galochka) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, neon_blok: BLK, neon_zv_urovni: ZV, ...(galochka ? { neon_opyty: { galaktika: 'vkl' } } : {}) });
  await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  if (galochka) await p.waitForFunction(() => window.__neon.gk, null, { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(700); return { p, osh, ctx }; }
const vid = p => p.evaluate(() => ({ holst: !!document.querySelector('canvas.gk'), klass: document.body.classList.contains('gk'), vid: window.__neon.gk ? window.__neon.gk.vid() : '', doroga: (() => { const d = document.querySelector('#doroga'); return d ? getComputedStyle(d).display : 'нет'; })(), sost: window.__neon.gk ? window.__neon.gk.sost().tek : '' }));
const est = v => v.holst && v.klass && v.vid === 'sis' && v.doroga === 'none';
{ const { p, osh, ctx } = await okno(false), v = await vid(p);
  prov('П1 без галочки галактики нет', !v.holst && !v.klass && v.doroga !== 'none' && !osh.length, JSON.stringify(v) + (osh.length ? ' ошибки: ' + osh.join(' | ') : ''));
  prov('самопроверка: сверка «галактика есть» без галочки красная', !est(v), 'сверка отличает включённую карту от выключенной'); await ctx.close(); }
{ const { p, osh, ctx } = await okno(true), v = await vid(p);
  prov('П2 с галочкой галактика вместо карты из звёзд, игрок в своей системе', est(v) && v.sost === '8.4', JSON.stringify(v));
  const shag = async () => { await p.click('#menu [data-m="obzor"]'); await p.waitForTimeout(1700); return (await vid(p)).vid; }, put = [await shag(), await shag()]; put.push(await shag()); await p.waitForTimeout(1600); put.push((await vid(p)).vid);
  prov('П3 кнопка глубины: система → сектор → вся сеть → обратно в свою систему', put[0] === 'sek' && put[1] === 'gal' && put[3] === 'sis', put.join(' → '));
  await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => !document.querySelector('#menu.on') || document.querySelector('#sop.on'), null, { timeout: 8000 }).catch(() => {});
  const igra = await p.evaluate(() => !document.querySelector('#menu.on') || !!document.querySelector('#sop.on'));
  prov('П4 «Играть» с галактикой запускает партию', igra, igra ? 'меню ушло' : 'меню осталось');
  prov('П5 ошибок страницы нет', !osh.length, osh.join(' | ') || 'чисто'); await ctx.close(); }
await b.close();
console.log(`ПАСПОРТ test_galaktika_neon: заказано 5 проверок и 1 самопроверка на 390×844; вышло проверок 6, провалов ${bed}`);
process.exit(bed ? 1 : 0);
