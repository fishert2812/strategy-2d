// test_svob_chtec: голосовой чтец (VoiceOver) слышит только верхний слой: на главном нет прежнего меню и голых чисел поля, под настройками молчит сеть, пауза и настройки слышны.
// АРИЗ: design/standart_3112/ariz_chtec.md. Самопроверка: без строки слуха прежнее меню обязано быть услышано.
// PW=…/playwright/index.mjs node test_svob_chtec.mjs http://127.0.0.1:PORT/neon/svobodno/
const { chromium } = await import(process.env.PW).then(m => m.default || m), U = process.argv[2], b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
let n = 0, plohih = 0; const ok = (da, t) => { n++; if (!da) plohih++; console.log(`  ${da ? 'ok ' : 'ПРОВАЛ'}  ${t}`); };
async function telefon(lomka) {
  const c = await b.newContext({ viewport: { width: 440, height: 956 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), cdp = await c.newCDPSession(p); p.osh = []; p.on('pageerror', e => p.osh.push(e.message.slice(0, 160)));
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  if (lomka) await c.route(/\/menyu_v_igre\.js/, async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes('shagTik(); sluh();')) throw new Error('ломать нечего'); await r.fulfill({ response: o, body: t.replace('shagTik(); sluh();', 'shagTik();') }); });
  await c.addInitScript(() => { if (localStorage.getItem('sv__gotovo')) return; const zv = {}; for (let i = 1; i <= 4; i++) for (let j = 1; j <= 5; j++) zv[i + '.' + j] = 1; zv['с1'] = 1; const z = { neon_zahodov: 30, neon_partij: 30, neon_prolet: 1, neon_blok: { blok: 5, uroven: 2, boss: 0 }, neon_zv_urovni: zv }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); localStorage.setItem('sv__gotovo', '1'); });
  await cdp.send('Accessibility.enable'); await p.goto(U + '?test=1&posylka=net');
  // что услышит чтец: [роль, имя]
  p.slyshit = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes.filter(q => !q.ignored && ['button', 'StaticText', 'heading', 'textbox'].includes(q.role?.value) && q.name?.value?.trim()).map(q => [q.role.value, q.name.value.trim()]);
  // ждём, пока верхний слой сменится и слух за ним поспеет
  p.zhdu = async f => { let L = []; for (let i = 0; i < 60; i++) { L = await p.slyshit(); if (f(L)) return L; await p.waitForTimeout(250); } return L; };
  await p.waitForSelector('.mn.gotovo:not(.zanyat) .igrat', { timeout: 90000 }); return p; }
const knopka = (L, t) => L.some(([r, i]) => r === 'button' && i.startsWith(t)), chisla = L => L.filter(([r, i]) => r === 'StaticText' && /^\d+$/.test(i)).map(q => q[1]), kratko = L => L.filter(q => q[0] === 'button').map(q => q[1].slice(0, 22)).join(' | ');
async function put() { const p = await telefon(); let L = await p.zhdu(L => knopka(L, 'Играть') && !knopka(L, 'Вся сеть'));
  ok(knopka(L, 'Играть') && knopka(L, 'Поход') && knopka(L, 'Настройки'), `главный: кнопки меню слышны (${kratko(L)})`); ok(!knopka(L, 'Вся сеть') && L.filter(q => q[0] === 'button' && q[1] === 'Настройки').length === 1, 'главный: прежнего меню под ним не слышно');
  ok(chisla(L).length <= 1, `главный: голых чисел поля нет, только номер боя (${chisla(L)})`); ok(!L.some(q => q[1] === 'Коснись темноты'), 'главный: слово первого запуска молчит, пока его не видно');
  await p.locator('.mn .shest').tap(); L = await p.zhdu(L => knopka(L, 'Как играть') && !knopka(L, 'Играть')); ok(knopka(L, 'Звук') && knopka(L, 'Назад') && !knopka(L, 'Играть') && !knopka(L, 'Поход'), `настройки: слышны они одни (${kratko(L)})`);
  await p.locator('.ns [data-k=nazad]').first().tap(); L = await p.zhdu(L => knopka(L, 'Играть') && !knopka(L, 'Как играть')); ok(knopka(L, 'Играть') && knopka(L, 'Поход') && !knopka(L, 'Как играть'), 'вернулся из настроек: меню снова слышно');
  await p.waitForTimeout(600); await p.locator('.mn .igrat').tap(); await p.waitForFunction(() => window.__neon?.S?.t > 0.5 && getComputedStyle(document.querySelector('.mn')).display === 'none', null, { timeout: 40000 }); L = await p.zhdu(L => knopka(L, 'Пауза')); ok(knopka(L, 'Пауза') && !knopka(L, 'Играть') && !chisla(L).length, `бой: слышна пауза, чисел поля нет (${kratko(L)})`);
  await p.locator('#pz').tap(); L = await p.zhdu(L => knopka(L, 'Домой')); ok(knopka(L, 'Продолжить') && knopka(L, 'Заново') && knopka(L, 'Домой'), `пауза: её кнопки слышны (${kratko(L)})`);
  ok(!p.osh.length, 'ошибок страницы нет ' + p.osh.join(' | ')); await p.context().close(); }
async function samo() { const p = await telefon(true); await p.waitForTimeout(1500); const L = await p.zhdu(L => knopka(L, 'Вся сеть')); ok(knopka(L, 'Вся сеть'), 'самопроверка: без строки слуха прежнее меню слышно — красное'); await p.context().close(); }
await Promise.all([put(), samo()]); await b.close();
console.log(`ПАСПОРТ: заказано главный, настройки и назад, бой, пауза, самопроверка; проверок ${n}`); console.log(plohih ? `svob_chtec: ПРОВАЛОВ ${plohih}` : `svob_chtec: ок, проверок ${n}`); process.exit(plohih ? 1 : 0);
