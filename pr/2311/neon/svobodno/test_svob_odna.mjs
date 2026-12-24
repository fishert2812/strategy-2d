// Сторож шага А ступени 3 (галочка sv_odna_zvezda; АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md).
// Браузер 390×844, дом «Взял — твоё»: победа с галочкой — на итоге одна звезда с короной на холсте, трёх слотов ★ и слов условий нет,
// элемент .zv3 на месте (по нему дом ставит следующего соперника), подпись «Вёл весь бой» у победы, где игрок вёл все части.
// Корона растёт: кадр в начале и в конце разный; выросла — кадры больше не идут (телефон не греем).
// Самопроверка: без галочки итог прежний — три слота ★, холста нет.
// Запуск: node proby/neon/svobodno/test_svob_odna.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 25 с.
const m_ = await import(process.env.PW || 'playwright'), { chromium } = m_.default || m_, U = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', plokho = [], T0 = Date.now();
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const HOD = { hod: [0.06, 0.16, 0.19, 0.23, 0.35, 0.34, 0.43, 0.58, 0.66, 0.8, 0.98, 0.99], hodS: 0, hodN: 0 };
async function pobeda(galka) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [];
  await c.addInitScript(S => { if (localStorage.getItem('sv__s')) return; localStorage.setItem('sv__s', '1'); for (const k in S) localStorage.setItem('sv_' + k, JSON.stringify(S[k])); }, { neon_zv_urovni: { '1.1': 2, '1.2': 2, '1.3': 2, '1.4': 2, '1.5': 2, '2.1': 2, '2.2': 2 }, neon_blok: { blok: 2, uroven: 2, boss: 0, proigr: 0 }, neon_opyty: { sv_odna_zvezda: galka ? 'vkl' : 'vykl' } });
  const p = await c.newPage(); p.on('pageerror', e => osh.push(e.message)); await p.goto(U + '?test=1');
  await p.waitForFunction(() => window.__neon && window.__neon.nebo && window.__neon.nebo.A && window.__neon.nebo.A.info().rezhim === 'dom' && !window.__neon.nebo.A.info().dvizh, null, { timeout: 30000 }); await p.waitForTimeout(1200);
  const i = await p.evaluate(() => window.__neon.nebo.A.info()); await p.touchscreen.tap(i.ya.x, i.ya.y); await p.waitForFunction(() => !document.querySelector('#menu.on'), null, { timeout: 15000 }); await p.waitForTimeout(900);
  if (!(await p.evaluate(() => window.__neon.nebo.o().S().t))) await p.touchscreen.tap(195, 800); await p.waitForFunction(() => window.__neon.nebo.o().S().t > 0.3, null, { timeout: 15000 });
  await p.evaluate(h => { window.__neon.ocenka(h); window.__neon.konec(1); }, HOD); await p.waitForFunction(() => document.querySelector('#menu.on .pob2 .zv3'), null, { timeout: 20000 });
  const vid = () => p.evaluate(() => { const q = s => document.querySelector('#menu .pob2 ' + s), cv = q('canvas.korz'); let svet = 0, znak = 0; if (cv) { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; for (let j = 0; j < d.length; j += 4) { if (d[j] + d[j + 1] + d[j + 2] > 90) svet++; znak = (znak + d[j] * 7 + d[j + 2]) % 1000003; } }
    return { sch: parseInt(((document.querySelector('#menu .schet b') || {}).textContent || '').replace(/\D/g, ''), 10), bump: !!document.querySelector('#menu .schet.bump'), svet, znak, slotov: document.querySelectorAll('#menu .pob2 .zv3 .slot').length, zv3: !!q('.zv3'), usl: !!q('.uslr .usl'), zvlet: !!q('.zvlet'), pod: (q('.korpod') || {}).textContent || '', vr: (q('.korvr') || {}).textContent || '' }; });
  await p.waitForTimeout(250); const a = await vid(); await p.waitForTimeout(5000); const k = await vid(); await p.waitForTimeout(700); const k2 = await vid(); await c.close(); return { a, k, k2, osh };
}
// Игры на доме открывает первая победа (rezhimy/spisok.json, 23.12) — и с одной звездой боя, и с тремя. Самопроверка: до первой победы их нет.
async function igry(galka, vzyat = true) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  await c.addInitScript(S => { if (localStorage.getItem('sv__s')) return; localStorage.setItem('sv__s', '1'); for (const k in S) localStorage.setItem('sv_' + k, JSON.stringify(S[k])); }, { neon_zv_urovni: vzyat ? { '1.1': 1 } : {}, neon_blok: vzyat ? { blok: 2, uroven: 1, boss: 0, proigr: 0 } : { blok: 1, uroven: 0, boss: 0, proigr: 0 }, neon_opyty: { sv_odna_zvezda: galka ? 'vkl' : 'vykl' } });
  const p = await c.newPage(); await p.goto(U + '?test=1'); await p.waitForFunction(() => window.__neon && window.__neon.nebo && window.__neon.nebo.A && window.__neon.nebo.A.info().rezhim === 'dom' && !window.__neon.nebo.A.info().dvizh, null, { timeout: 30000 }); await p.waitForTimeout(2500);
  const n = await p.evaluate(() => document.querySelectorAll('#menu > .nebrezh').length); await c.close(); return n; }
const g = await pobeda(true), s = await pobeda(false), ig = await igry(true), ig0 = await igry(false), igN = await igry(false, false); await b.close();
console.log(`ПАСПОРТ: заказано 2 победы на доме 390×844 (с галочкой и без); на деле: с галочкой светлых точек короны в начале ${g.a.svet}, в конце ${g.k.svet}, слотов ★ ${g.k.slotov}, подпись «${g.k.pod}», время «${g.k.vr}»; без галочки слотов ★ ${s.k.slotov}, точек холста ${s.k.svet}`);
nado(g.k.sch === g.a.sch + 1 && !g.a.bump && g.k.bump, `счёт «★ N»: пока корона растёт, число прежнее (${g.a.sch}); выросла — прибавил 1 на глазах (${g.k.sch})`);
nado(!g.osh.length && !s.osh.length, 'ошибок скрипта нет' + (g.osh[0] || s.osh[0] ? ': ' + (g.osh[0] || s.osh[0]) : ''));
nado(g.k.zv3 && g.k.slotov === 0 && !g.k.usl && !g.k.zvlet, `с галочкой: место .zv3 есть, трёх слотов ★, условий и «+N ★» нет (слотов ${g.k.slotov})`);
nado(g.k.svet > 3000 && g.a.znak !== g.k.znak, `корона нарисована и росла: светлых точек ${g.a.svet} → ${g.k.svet}, кадр в начале и в конце разный`);
nado(g.k.znak === g.k2.znak, 'корона выросла и стоит: кадр больше не перерисовывается');
nado(g.k.pod.length > 3 && /^\d+:\d\d$/.test(g.k.vr), `подпись победы и время на месте: «${g.k.pod}», «${g.k.vr}»`);
nado(s.k.slotov === 3 && s.k.svet === 0, `самопроверка: без галочки итог прежний — ${s.k.slotov} слота ★, холста короны нет`);
nado(ig > 0 && ig0 === ig, `игры на доме после первой победы: с одной звездой боя планет игр ${ig}, с тремя ${ig0}`);
nado(igN === 0, `самопроверка: до первой победы планет игр ${igN}`);
const sek = ((Date.now() - T0) / 1000).toFixed(0);
console.log(plokho.length ? `test_svob_odna: ${plokho.length} проверок красные (${sek} с)` : `test_svob_odna: всё зелёное (${sek} с)`); process.exit(plokho.length ? 1 : 0);
