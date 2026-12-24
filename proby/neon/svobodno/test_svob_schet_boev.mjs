// Сторож шага Б ступени 3 (одна звезда боя; АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md).
// Ошибка до правки: итог победы давал одну звезду, а счёт дома «★ N» складывал старые три ★ за бой (6 боёв = «★ 14»).
// Браузер 390×844, дом «Взял — твоё», в телефоне 6 взятых боёв по 2 ★ и два следа боя.
// 1) С галочкой счёт равен числу взятых боёв. 2) Знак боя для дома: затмение, «вёл весь бой», у старой победы без следа знака нет.
// 3) Чистые функции znak и sila: бой без следа слабее всех, затмение сильнее всех. Самопроверка: без галочки счёт прежний, знака нет.
// 23.12, новый главный (sv_glavnyj): счёта «★ N», знака под именем боя и карты системы в нём нет нарочно (ekran_glavnyj.js, neon.json → sv_glavnyj). Прежний дом живёт под выключенной галочкой и проверяется с неё (1–3);
// 4) на новом главном то же правило: число боя растёт на один взятый бой, сколько бы ★ за него ни было («Бой 7 из 80» после шести взятых по 2 ★), знака ★ на экране нет, «Пройденные бои» говорят «взято 6».
// Самопроверка 4: счёт боёв, испорченный в glavnyj_igry.js, обязан дать красное. Части идут при любых галочках сборки.
// Запуск: node proby/neon/svobodno/test_svob_schet_boev.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 15 с.
const m_ = await import(process.env.PW || 'playwright'), { chromium } = m_.default || m_, U = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', plokho = [], T0 = Date.now();
const OC = await import('./ocenka.js'), nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const VEL = { s: Array(12).fill(0.4), y: 0 }, YAMA = { s: [-0.3, -0.2, -0.4, 0.1, -0.2, -0.3, -0.4, -0.2, -0.1, -0.3, 0.2, 0.6], y: 24 }, RVAL = { s: [-0.3, -0.2, -0.4, -0.1, -0.2, -0.3, -0.4, -0.2, -0.1, -0.3, 0.2, 0.6], y: 0 }, ZU = {}; for (const k of ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2']) ZU[k] = 2;
async function dom(galka) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [];
  await c.addInitScript(S => { if (localStorage.getItem('sv__s')) return; localStorage.setItem('sv__s', '1'); for (const k in S) localStorage.setItem('sv_' + k, JSON.stringify(S[k])); }, { neon_zv_urovni: ZU, neon_blok: { blok: 2, uroven: 1, boss: 0, proigr: 0 }, neon_opyty: { sv_glavnyj: 'vykl', sv_odna_zvezda: galka ? 'vkl' : 'vykl' }, neon_sled_urovni: { '1.2': VEL, '2.1': YAMA } });
  const p = await c.newPage(); p.on('pageerror', e => osh.push(e.message)); await p.goto(U + '?test=1');
  await p.waitForFunction(() => window.__neon && window.__neon.nebo && window.__neon.nebo.A && window.__neon.nebo.A.info().rezhim === 'dom' && document.querySelector('#menu .schet b'), null, { timeout: 30000 });
  const r = await p.evaluate(() => { const o = window.__neon.nebo.o(), z = k => o.znakBoya ? o.znakBoya(k) : undefined; return { schet: document.querySelector('#menu .schet b').textContent, vel: z('1.2'), yama: z('2.1'), star: z('1.1') }; }); await c.close(); return { ...r, osh };
}
// Карта системы (?nebo=0): с галочкой у взятого боя один золотой спутник-★ (сумма сходится со счётом), без галочки у боя с 3 ★ их три.
async function karta(galka) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage();
  await c.addInitScript(g => { const z = { neon_blok: { blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '2.1': 1, '2.2': 3, '2.3': 2, '2.4': 1 }, neon_opyty: { sv_glavnyj: 'vykl', sv_odna_zvezda: g ? 'vkl' : 'vykl' } }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, galka);
  await p.goto(U + '?test=1&nebo=0'); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  const n = await p.evaluate(() => window.__neon.gk.sputnikov()); await c.close(); return n; }
// Новый главный и «Пройденные бои»: что игрок читает на экране. galka — одна звезда боя, zv — сколько ★ за каждый взятый бой, slom — испортить счёт
const SCHET_BOEV = '(b.blok - 1) * 5';
async function glavnyj(galka, zv, slom) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [];
  if (slom) await c.route(/\/glavnyj_igry\.js/, async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(SCHET_BOEV)) throw new Error('в glavnyj_igry.js нет строки «' + SCHET_BOEV + '» — самопроверку надо обновить'); await r.fulfill({ response: o, body: t.replace(SCHET_BOEV, '(b.blok - 1) * 13') /* 14 вместо 6: столько же, сколько давала сумма ★ */ }); });
  await c.addInitScript(S => { for (const k in S) localStorage.setItem('sv_' + k, JSON.stringify(S[k])); }, { neon_zv_urovni: Object.fromEntries(['1.1', '1.2', '1.3', '1.4', '1.5', '2.1'].map(k => [k, zv])), neon_blok: { blok: 2, uroven: 1, boss: 0, proigr: 0 }, neon_opyty: { sv_glavnyj: 'vkl', sv_odna_zvezda: galka ? 'vkl' : 'vykl' }, neon_sled_urovni: { '1.2': VEL, '2.1': YAMA } });
  const p = await c.newPage(); p.on('pageerror', e => osh.push(e.message)); await p.goto(U + '?test=1'); const MN = '.mn:not(.zanyat):not([style*="display: none"])'; await p.waitForSelector('.dv.gv:not([hidden]) [data-k=projdennye], ' + MN + ' .gl.igrat', { timeout: 30000 }); await p.waitForTimeout(600);
  if (await p.evaluate(q => !!document.querySelector(q + ' .gl.igrat'), MN)) { /* меню «вся сеть»: «Пройденных боёв» нет, номер боя на кнопке «Играть», счёт взятых сверху */ const r = await p.evaluate(q => { const t = s => document.querySelector(q + ' ' + s).innerText.replace(/\s+/g, ' ').trim(), n = (t('.gl.igrat i').match(/(\d+)/) || [])[1]; return { nomer: `Бой ${n} из 80`, vzyato: t('.schet'), ekran: document.querySelector(q).innerText }; }, MN); await c.close(); return { nomer: r.nomer, vzyato: r.vzyato, zvezdy: /★|звёзд| из 3/.test(r.ekran), osh }; }
  const tekst = q => p.evaluate(q => document.querySelector(q).innerText.replace(/\s+/g, ' ').trim(), q);
  const nomer = await tekst('.dv.gv [data-k=projdennye]'), ekran = await tekst('.dv.gv'); await p.locator('.dv.gv [data-k=projdennye]').tap(); await p.waitForSelector('.dv.pb:not([hidden]) .sk', { timeout: 15000 }); const vzyato = await tekst('.dv.pb .sk'), projd = await tekst('.dv.pb'); await c.close(); return { nomer, vzyato, zvezdy: /★|звёзд| из 3/.test(ekran + projd), osh }; }
const n1 = await glavnyj(true, 2), n2 = await glavnyj(false, 3), nS = await glavnyj(false, 2, true);
const g = await dom(true), s = await dom(false), kg = await karta(true), ks = await karta(false); await b.close(); const O = { vel_ves: 11, vel_dno: 0.05, vyrval: 4 }, n = t => parseInt(t.replace(/\D/g, ''), 10);
console.log(`ПАСПОРТ: заказано 2 дома 390×844 (с галочкой и без), 6 взятых боёв по 2 ★; на деле: с галочкой счёт «${g.schet}», знаки «${g.vel}» и «${g.yama}»; без галочки счёт «${s.schet}»`);
nado(!g.osh.length && !s.osh.length, 'ошибок скрипта нет' + (g.osh[0] || s.osh[0] ? ': ' + (g.osh[0] || s.osh[0]) : ''));
nado(n(g.schet) === 6, `с галочкой счёт равен числу взятых боёв: 6 (на деле ${g.schet})`);
nado(/\S/.test(g.vel || '') && /24/.test(g.yama || '') && g.vel !== g.yama, `знак боя: у победы, где вёл, своя подпись («${g.vel}»), у победы из ямы — глубина 24 («${g.yama}»)`);
nado(g.star === '', `старая победа без следа знака не получает (на деле «${g.star}»)`);
nado(OC.znak(VEL, O) === 'vel_ves' && OC.znak(YAMA, O) === 'venec' && OC.znak(RVAL, O) === 'vyrval' && OC.znak(undefined, O) === '', 'znak: вёл весь бой, затмение, вырвал в конце, без следа пусто');
{ const OT = { ...VEL, d: -0.1 }, st = { s: [0.3, -0.2, ...Array(10).fill(0.3)], y: 0 }, h = {}; for (let t = 0.25; t <= 6; t += 0.25) OC.hodShag(h, { sled: { shag_s: 2, chastej: 12 } }, t, t > 2 && t < 3 ? 38 : 50, t > 2 && t < 3 ? 47 : 40);
  nado(OC.znak(OT, O) === 'boj' && OC.znak(st, O) === 'boj' && OC.znak({ ...VEL, d: -0.03 }, O) === 'vel_ves' && h.hodDno < -0.1 && h.hodDno > -0.12, `«Вёл весь бой» не пишем, если посреди боя игрок отставал (38 против 47 даёт дно ${h.hodDno}); старая запись без дна судится по худшей части следа`);
  { const K2 = { sled: { shag_s: 2, chastej: 12 } }, a = {}, b = {}; for (let t = 0.25; t <= 6; t += 0.25) { OC.hodShag(a, K2, t, t < 1 ? 36 : 50, 44); OC.hodShag(b, K2, t, t < 1 ? 36 : t > 3 && t < 4 ? 30 : 50, 44); }
    nado(a.hodDno === 0 && a.hodSt < -0.09 && b.hodDno < -0.05, `бой начат позади по воле уровня (36 против 44): дно считается от старта и знак не закрыт (дно ${a.hodDno}); упал глубже старта — отставание засчитано (дно ${b.hodDno})`); }
  { const V = Array(12).fill(0.3), z1 = OC.sledLuchshij(null, 'k', V, null, 0.1, 30, O), z2 = OC.sledLuchshij(z1, 'k', V, null, -0.3, 30, O), z3 = OC.sledLuchshij(z1, 'k', V, null, -0.3, 30);
    nado(OC.znak(z1.k, O) === 'vel_ves' && OC.znak(z2.k, O) === 'vel_ves' && z2.k.p.n === 2 && OC.znak(z3.k, O) === 'boj', '«Вёл весь бой» не пропадает после более слабой переигровки с тем же числом частей (память узла при этом растёт); самопроверка: без чисел знака запись заменяется и знак теряется'); }
  nado(OC.znak(OT, { ...O, vel_dno: 1 }) === 'vel_ves', 'самопроверка: без порога отставания бой 38 против 47 снова «вёл весь бой» — сторож это ловит'); }
nado(OC.sila(undefined, O) < OC.sila(RVAL, O) && OC.sila(RVAL, O) < OC.sila(VEL, O) && OC.sila(VEL, O) < OC.sila(YAMA, O), 'sila: без следа < вырвал < вёл весь бой < затмение');
nado(kg === 1 && ks === 3, `карта системы: с галочкой у взятого боя один золотой спутник-★ (${kg}), без галочки у боя с 3 ★ их три (${ks})`);
nado(n(s.schet) === 14 && s.vel === null, `самопроверка: без галочки счёт прежний, сумма ★ 14, знака нет (на деле ${s.schet}, ${s.vel})`);
console.log(`ПАСПОРТ нового главного: заказано 3 телефона, 6 взятых боёв; на деле «${n1.nomer}» и «${n1.vzyato}» (одна звезда, по 2 ★), «${n2.nomer}» и «${n2.vzyato}» (три звезды, по 3 ★), испорченный счёт «${nS.nomer}» и «${nS.vzyato}»`);
const verno = q => q.nomer === 'Бой 7 из 80' && /взято 6 из 16$|^6 из 80$/.test(q.vzyato); // второе — счёт меню «вся сеть»
nado(!n1.osh.length && !n2.osh.length, 'новый главный: ошибок скрипта нет' + (n1.osh[0] || n2.osh[0] ? ': ' + (n1.osh[0] || n2.osh[0]) : ''));
nado(verno(n1) && verno(n2), 'новый главный: после шести взятых ждёт бой 7 из 80, «Пройденные бои» говорят «взято 6 из 16» — и по 2 ★, и по 3 ★ за бой');
nado(!n1.zvezdy && !n2.zvezdy, 'новый главный и «Пройденные бои»: счёта ★ нет');
nado(!verno(nS) && nS.nomer === 'Бой 15 из 80', `самопроверка: испорченный счёт боёв виден на главном («${nS.nomer}»)`);
console.log(plokho.length ? `test_svob_schet_boev: ПРОВАЛОВ ${plokho.length}` : `test_svob_schet_boev: всё зелёное (${Math.round((Date.now() - T0) / 1000)} с)`); process.exit(plokho.length ? 1 : 0);
