// test_novichok: первые пять минут (книга доводки, блок 2; галочка novichok, адрес ?novichok=1).
// Б2.1: первый запуск открывает поле без главного экрана; соперник первой партии ждёт первого посыла, его Ядро тусклое;
// проба ведёт свой прогресс с приставкой nv_ и стирает его при заходе по ?novichok=1; с прогрессом, приглашением или ошибкой — обычный главный экран.
// Самопроверки: обычный адрес (главный экран, одно касание до партии) и выброшенная ошибка первого запуска обязаны дать другой итог тем же замером.
// Запуск: node proby/neon/test_novichok.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
import { readFileSync } from 'node:fs';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), N = D.novichok;
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
nado(D.opyty.find(o => o.k === 'novichok').vykl === true && N.podskazki_partij === 10 && N.zhdet_s > 0 && N.son_yarkost > 0 && N.son_yarkost < 1, 'числа: галочка novichok в основной игре выключена, подсказки живут 10 партий (правило Романа 13.12), Ядро соперника во сне тусклее обычного');
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const OSN = { neon_blok: { blok: 7, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_prolet: 1 };
const telefon = async (syr = {}) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }); await c.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) Storage.prototype.setItem.call(localStorage, k, JSON.stringify(z[k])); }, syr); return c; };
const otkryt = async (c, q) => { const p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message)); await p.goto(URL0 + q); await p.waitForFunction(() => window.__neon && window.__neon.nov, null, { timeout: 20000 }); await p.waitForTimeout(900); return p; };
const vid = p => p.evaluate(() => { const n = window.__neon, S = n.S, kl = []; for (let i = 0; i < localStorage.length; i++) kl.push(localStorage.key(i)); return { adres: location.search, dom: !!document.querySelector('#menu.on'), knopok: [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden').length, nov: n.nov(), t: S.t, roz: S.voiny.filter(w => w.vlad === 2).length, egoPlanet: S.doma.filter(d => d.vlad === 2).length, partij: +localStorage.getItem('neon_partij'), kl }; });
const posyl = async p => { const r = await p.evaluate(() => { const { S, vPx } = window.__neon, a = S.doma.find(d => d.vlad === 1), c = S.doma.filter(d => d.vlad === 0).sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y))[0]; return { a: vPx(a.x, a.y), b: vPx(c.x, c.y) }; }); await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 6 }); await p.mouse.up(); };
let pasp = {};
{ const c = await telefon(OSN), p = await otkryt(c, '?novichok=1&seed=5'), v = await vid(p);
  nado(!v.dom && v.nov.pole && v.knopok <= 1, `первый запуск: поле открыто без главного экрана, касаний до партии 0 (кнопок на экране ${v.knopok})`); pasp.kas = v.dom ? 1 : 0; pasp.kn = v.knopok;
  nado(v.adres.includes('novichok=dalshe'), 'адрес сменился на ?novichok=dalshe: перезагрузка пробу не сотрёт');
  const chuzh = v.kl.filter(k => !k.startsWith('nv_') && !(k in OSN)), osn = await p.evaluate(() => JSON.parse(window.__proba.osn('neon_blok'))); nado(chuzh.length === 0 && osn.blok === 7 && v.kl.some(k => k.startsWith('nv_')), 'проба пишет только ключи nv_, основной прогресс цел' + (chuzh.length ? ': ' + chuzh : ''));
  await p.waitForFunction(() => window.__neon.S.t > 4, null, { timeout: 60000 }); const s = await vid(p); nado(s.roz === 0 && s.egoPlanet === 1 && Math.abs(s.nov.son - N.son_yarkost) < 1e-6, `4 с без посыла: соперник не сходил (розовых отрядов ${s.roz}), его Ядро тусклое (${s.nov.son})`);
  await posyl(p); const t0 = (await vid(p)).t; await p.waitForFunction(() => { const S = window.__neon.S; return S.itog || S.voiny.some(w => w.vlad === 2) || S.doma.filter(d => d.vlad === 2).length > 1; }, null, { timeout: 90000 }).catch(() => {}); const h = await vid(p);
  nado((h.roz > 0 || h.egoPlanet > 1) && h.t - t0 >= N.zhdet_s - 0.3, `после первого посыла соперник сходил не раньше чем через ${N.zhdet_s} с (вышло ${(h.t - t0).toFixed(1)} с)`); pasp.zhdal = +(h.t - t0).toFixed(1);
  await p.waitForFunction(() => window.__neon.nov().son === 0, null, { timeout: 30000 }).catch(() => {}); nado((await vid(p)).nov.son === 0, 'Ядро соперника набрало полный свет');
  await p.reload(); await p.waitForFunction(() => window.__neon && window.__neon.nov, null, { timeout: 20000 }); await p.waitForTimeout(900); const r = await vid(p);
  nado(!r.dom && r.nov.pole && r.partij >= 2 && r.t < 3, `игра закрыта до первой победы и открыта снова: опять поле с начала, прогресс пробы не стёрт (партий ${r.partij})`);
  nado(p.err.length === 0, 'ошибок страницы нет' + (p.err.length ? ': ' + p.err[0] : '')); await p.close();
  const p2 = await otkryt(c, '?novichok=1'), z = await vid(p2); nado(z.partij === 1 && z.nov.pole, `новый заход по ?novichok=1 стирает пробу: снова первая партия (партий ${z.partij})`); await p2.close();
  const p3 = await otkryt(c, '?etalon=1'), e = await vid(p3); nado(e.kl.some(k => k.startsWith('et_')) && e.kl.some(k => k.startsWith('nv_')) && e.dom && !e.nov.pole, 'проба блока 1 (et_) и проба новичка (nv_) живут рядом и не пересекаются'); await p3.close(); await c.close(); }
const NV = { nv_neon_nv: 1, nv_neon_opyty: N.start.neon_opyty };
{ const c = await telefon({ ...NV, nv_neon_zv_urovni: { '1.1': 3 }, nv_neon_blok: { blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 } }), p = await otkryt(c, '?novichok=dalshe'), v = await vid(p); nado(v.dom && !v.nov.pole && !v.nov.son, 'с первой победой в прогрессе — обычный главный экран, соперник не ждёт'); await c.close(); }
{ const c = await telefon(), p = await otkryt(c, '?novichok=1&drug=12345'), v = await vid(p); nado(v.dom && !v.nov.pole, 'по приглашению друга — главный экран, как сейчас'); await c.close(); }
{ const c = await telefon(), p = await otkryt(c, '?novichok=1&test=oshibka'), v = await vid(p); nado(v.dom && !v.nov.pole && v.knopok >= 3, `самопроверка: ошибка на пути первого запуска даёт обычный главный экран с кнопками (${v.knopok})`); await c.close(); }
{ const c = await telefon(), p = await otkryt(c, '?seed=5'), v = await vid(p); nado(v.dom && !v.nov.pole && !v.nov.son && v.knopok >= 3 && !v.kl.some(k => k.startsWith('nv_')), `самопроверка: обычный адрес — главный экран, до партии одно касание (кнопок ${v.knopok}); замер видит разницу`); pasp.knOsn = v.knopok; await c.close(); }
await b.close();
console.log(`ПАСПОРТ: заказано — первый запуск пробы новичка на 390×844; вышло — касаний до первой партии ${pasp.kas} (в основной игре 1), кнопок на первом экране ${pasp.kn} (в основной игре ${pasp.knOsn}), соперник ждал после первого посыла ${pasp.zhdal} с, замеров ${zamerov}`);
if (!zamerov) { console.log('ИТОГ: ПРОВАЛ — ноль замеров'); process.exit(1); } if (plokho.length) { console.log('ИТОГ: ПРОВАЛ\n' + plokho.join('\n')); process.exit(1); } console.log('ИТОГ: ЗЕЛЁНЫЙ');
