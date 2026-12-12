// test_etalon: проба блока (книга доводки, блок 1; галочка etalon, адрес ?etalon=1).
// 1) Поля urovni_et.json: уровень N+1 = уровень N плюс одна пара планет, на 5-м прибавки нет; планеты не ближе min_mezhdu. Без браузера.
// 2) Проба в браузере: свой прогресс с приставкой et_, основной не тронут; старт на 3.1; после победы одна кнопка; новая планета растёт; серия побед считается.
// Самопроверки: поле без планеты прошлого уровня и обычный адрес (три кнопки после победы) обязаны дать провал тем же замером.
// Запуск: node proby/neon/test_etalon.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
import { readFileSync } from 'node:fs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), ET = J('urovni_et.json'), D = J('neon.json'), MIN = 2.0;
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
// поле растёт: что не так в блоке (пусто — всё верно)
function rost(ur, urok) { const osh = [], kl = d => d[0] + ';' + d[1] + ';' + d[2], vse = u => [...u.doma.map(kl), u.chervo[0] + ';' + u.chervo[1] + ';chervo']; let pred = urok;
  ur.forEach((u, i) => { if (!u) return; const est = vse(u), nov = est.filter(k => !pred.includes(k)), ush = pred.filter(k => !est.includes(k)); if (ush.length) osh.push(`уровень ${i + 1}: пропала планета ${ush}`);
    const zhdu = i === 4 ? 0 : 1; if (nov.length !== zhdu) osh.push(`уровень ${i + 1}: прибавка ${nov.length}, а нужна ${zhdu}`); if (i < 4 && nov.length === 1 && !(u.nov || []).some(n => nov[0].startsWith(n[0] + ';' + n[1] + ';'))) osh.push(`уровень ${i + 1}: nov не та планета`);
    const T = [[0, -D.pole.hq_y], [0, D.pole.hq_y]]; for (const d of [...u.doma, u.chervo]) { T.push([d[0], d[1]]); T.push([-d[0], -d[1]]); } let mn = 99; for (let a = 0; a < T.length; a++) for (let b = a + 1; b < T.length; b++) mn = Math.min(mn, Math.hypot(T[a][0] - T[b][0], T[a][1] - T[b][1])); if (mn < MIN) osh.push(`уровень ${i + 1}: планеты в ${mn.toFixed(2)} клетки`); pred = est; });
  return osh; }
const U5 = D.uroki.uzly['5'], urok = [...U5.doma.map(d => d[0] + ';' + d[1] + ';' + d[2]), U5.chervo[0] + ';' + U5.chervo[1] + ';chervo'], B3 = ET.bloki['3'], o1 = rost(B3, urok);
nado(o1.length === 0, 'блок 3: поле растёт на одну пару планет за уровень, старые стоят на местах' + (o1.length ? ' — ' + o1.join('; ') : ''));
{ const lom = JSON.parse(JSON.stringify(B3)); lom[2].doma.shift(); nado(rost(lom, urok).length > 0, 'самопроверка: уровень без планеты прошлого уровня даёт провал'); }
console.log(`ПАСПОРТ полей: заказано блок 3, уровни 2–5 по правилу «+1 пара»; вышло планет на своей половине ${B3.filter(Boolean).map(u => u.doma.length + 1).join(' / ')}, прибавок ${B3.filter(Boolean).map((u, i) => i === 3 ? 0 : 1).join(' / ')}`);
if (process.argv[2] === 'polya') { console.log(plokho.length ? 'ИТОГ: ПРОВАЛ' : 'поля пробы: всё в порядке'); process.exit(plokho.length ? 1 : 0); }
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
async function igra(q, zapis) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' }), p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); const s = Storage.prototype.setItem; for (const k in z) s.call(localStorage, k, JSON.stringify(z[k])); }, zapis);
  await p.goto(URL0 + '?seed=5&test=1' + q); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); await p.waitForTimeout(700); p.zakryt = () => c.close(); return p; }
const syr = p => p.evaluate(() => { const o = []; for (let i = 0; i < localStorage.length; i++) o.push(localStorage.key(i)); return o; }); // ключи как они лежат в телефоне (key() приставку не прячет)
const knopki = p => p.evaluate(() => [...document.querySelectorAll('#menu .pob2 button')].map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { m: e.dataset.m, w: Math.round(r.width), h: Math.round(r.height), vid: r.width > 0 && s.visibility !== 'hidden' }; }).filter(k => k.vid));
const pobeda = async p => { await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S && !window.__neon.S.itog && !document.querySelector('#menu.on'), null, { timeout: 15000 }); await p.waitForTimeout(400); const et = await p.evaluate(() => { const n = window.__neon; if (!n.et()) return null; n.etNa(0); const k0 = n.et().k; n.etNa(1); return { ids: n.et().ids.length, k0, k1: n.et().k }; }); await p.evaluate(() => window.__neon.konec(1, 3)); await p.waitForSelector('#menu.on .pob2', { timeout: 15000 }); await p.waitForTimeout(600); return et; };
const OSN = { neon_blok: { blok: 7, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_prolet: 1 };
{ const p = await igra('&etalon=1', OSN), kl = await syr(p), blk = await p.evaluate(() => JSON.parse(localStorage.getItem('neon_blok'))), osn = await p.evaluate(() => JSON.parse(window.__etalon.osn('neon_blok')));
  nado(blk.blok === 3 && blk.uroven === 0 && osn.blok === 7 && osn.uroven === 2, `проба стартует на 3.1, основной прогресс цел (проба ${blk.blok}.${blk.uroven + 1}, основной ${osn.blok}.${osn.uroven + 1})`);
  const e1 = await pobeda(p), k1 = await knopki(p); nado(e1 === null, 'уровень 3.1 — урок, рождения нет');
  nado(k1.length === 2 && k1.filter(k => k.m === 'dalshe').length === 1 && !k1.some(k => k.m === 'pobej') && k1.find(k => k.m === 'dom').w <= 48, 'после победы 3.1 одна большая кнопка, карта — значок 44 pt, «другу» нет: ' + JSON.stringify(k1));
  const e2 = await pobeda(p); nado(e2 && e2.ids === 2 && e2.k0.every(k => k === 0) && e2.k1.every(k => Math.abs(k - 1) < 0.01), 'уровень 3.2: новая пара планет растёт от 0 до полного размера: ' + JSON.stringify(e2));
  const b2 = await p.evaluate(() => JSON.parse(localStorage.getItem('neon_blok'))); nado(b2.uroven === 2 && b2.podryad === 2, `две победы подряд записаны (уровень ${b2.uroven + 1}, подряд ${b2.podryad})`);
  await p.reload(); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); const b3 = await p.evaluate(() => JSON.parse(localStorage.getItem('neon_blok'))), kl2 = await syr(p), osn2 = await p.evaluate(() => JSON.parse(window.__etalon.osn('neon_blok')));
  nado(b3.uroven === 2 && b3.podryad === 2 && osn2.blok === 7, 'после перезагрузки место и серия те же, основной прогресс цел');
  const chuzh = kl2.filter(k => !k.startsWith('et_') && !(k in OSN)); nado(chuzh.length === 0, 'проба не пишет в основные ключи' + (chuzh.length ? ': ' + chuzh : ''));
  nado(p.err.length === 0, 'ошибок страницы нет' + (p.err.length ? ': ' + p.err[0] : '')); console.log(`ПАСПОРТ пробы: заказано старт 3.1, две победы, перезагрузка; вышло место 3.${b3.uroven + 1}, подряд ${b3.podryad}, ключей пробы ${kl.filter(k => k.startsWith('et_')).length}, ошибок ${p.err.length}`); await p.zakryt(); }
{ const p = await igra('', { neon_blok: { blok: 3, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_prolet: 1 }); await pobeda(p); const k = await knopki(p); nado(k.filter(q => q.w > 100).length >= 2, 'самопроверка: обычный адрес — после победы кнопок больше одной (замер видит разницу): ' + k.map(q => q.m)); await p.zakryt(); }
await b.close(); console.log(`замеров ${zamerov}`); if (!zamerov) { console.log('ИТОГ: ПРОВАЛ — ноль замеров'); process.exit(1); } if (plokho.length) { console.log('ИТОГ: ПРОВАЛ\n' + plokho.join('\n')); process.exit(1); } console.log('проба блока: всё в порядке');
