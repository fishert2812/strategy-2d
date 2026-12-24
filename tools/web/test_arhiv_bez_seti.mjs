// Старые копии игры после arhiv_bez_seti.sh: открываются, бой идёт, в сеть не ходят, приглашения из адреса не берут. Самопроверка: те же копии без обработки в сеть ходят.
// Запуск: PW=…/playwright/index.mjs node tools/web/test_arhiv_bez_seti.mjs <адрес папки, где лежат bylo/ и stalo/>
const pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium, U = process.argv[2]; let provalov = 0, vsego = 0;
const ok = (t, v, q = '') => { vsego++; if (!v) provalov++; console.log(`  ${v ? 'ок ' : 'ПЛОХО'} ${t}${v ? '' : ' — ' + JSON.stringify(q)}`); };
const KOPII = ['', 'fable/', 'galaktika/', 'kniga/', 'strategiya/', 'svobodno_1712/', 'svobodno_2412/', 'svobodno_fable/'], ADRES = '?test=1&seed=5&drug=12345&b=1&kopiya=abcdefghjkmn&pobej=1.1.30.' + encodeURIComponent('<b>Имя</b>');
const b = await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
async function zajti(papka, k) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(() => { window.__set = 0; for (const n of ['WebSocket', 'BroadcastChannel', 'RTCPeerConnection']) window[n] = class { constructor() { window.__set++; } send() {} close() {} postMessage() {} }; });
  await p.goto(U + papka + '/neon/' + k + ADRES); const zhiva = await p.waitForFunction(() => window.__neon && document.querySelector('canvas'), null, { timeout: 60000 }).then(() => true, () => false); await p.waitForTimeout(1500);
  const vdvoem = await p.evaluate(() => { const e = document.querySelector('[data-m="drug"]'); if (e) e.click(); const q = document.querySelector('[data-m="d_pozvat"]'); if (q) q.click(); return !!e; }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ set: window.__set, adres: location.search })); await c.close(); return { zhiva, vdvoem, osh, ...r }; }
for (const k of KOPII) { const r = await zajti('stalo', k), t = 'neon/' + k, bylo = r.osh.length ? (await zajti('bylo', k)).osh : [], novye = r.osh.filter(e => !bylo.includes(e)); if (bylo.length) console.log(`  было и до обработки, neon/${k}: ${bylo[0]}`); ok(`${t}: открылась, в сеть не ходит, из адреса остались настройки, новых ошибок нет`, r.zhiva && !r.set && r.adres === '?test=1&seed=5' && !novye.length, { ...r, novye }); }
{ const r = await zajti('stalo', 'svobodno/'); ok('живая игра в сеть ходит, как раньше', r.zhiva && r.set > 0, r); }
for (const k of ['', 'svobodno_1712/']) { const r = await zajti('bylo', k); ok(`самопроверка: neon/${k} без обработки в сеть ходит`, r.zhiva && r.set > 0, r); }
await b.close(); console.log(`ПАСПОРТ: старых копий ${KOPII.length}, живая одна; проверок ${vsego}, провалов ${provalov}`); console.log(provalov ? 'ПРОВАЛ test_arhiv_bez_seti' : 'ок test_arhiv_bez_seti'); process.exit(provalov ? 1 : 0);
