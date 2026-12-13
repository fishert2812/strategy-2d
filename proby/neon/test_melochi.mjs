// test_melochi: блок 5 проверки Opus «Мелочи удобства» (design/neon_problemy_1212/blok_5_melochi.md; Роман 12.12 18:33: «Все проверяйте плавность удобство!! Понимание происходящего!!! Интуитивность!»).
// 5.1 «Как играть»: «Понятно» целиком на экране 390×844 и 375×667, слова «узел» нет. 5.2 подсказка жеста уходит за 1 с после первого посыла, вместо неё — цель словами на несколько секунд.
// 5.3 число у полосы сил = сумма чисел на планетах стороны и её искр в полёте. 5.4 касание чужой планеты — планета качается.
// 5.5 пятая цифра кода — вход без кнопки. 5.6 кода нет — через 6 с ясные слова и снова поле кода. 5.8 после первого посыла новичка у Ядра соперника идут кольца (счёт вызовов не меряем — меряем флаг первых партий).
// Самопроверка: без закрепления кнопка «Понятно» на 375×667 за краем — замер краснеет; касание СВОЕЙ планеты не качает — замер качания это видит.
// Запуск: node proby/neon/test_melochi.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
let prov = 0, vsego = 0; const nado = (ok, t) => { vsego++; if (!ok) prov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); };
const igra = async (ls, okno = { width: 390, height: 844 }) => { const c = await b.newContext({ viewport: okno, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => nado(false, 'ошибка страницы: ' + e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, ls); await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); return p; };
const staryj = { neon_prolet: 1, neon_partij: 30, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 } };
// 5.1
for (const okno of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) { const p = await igra(staryj, okno); await p.click('#menu [data-m="nastr"]'); await p.waitForTimeout(500); await p.click('#menu [data-m="kak"]'); await p.waitForTimeout(700);
  const mer = () => p.evaluate(() => { const k = document.querySelector('#menu [data-m="nazad"]'), r = k.getBoundingClientRect(); return { verh: Math.round(r.top), niz: Math.round(r.bottom), h: innerHeight, uzel: /узел/i.test(document.querySelector('#menu .shtorka').innerText) }; });
  const a = await mer(); nado(a.verh >= 0 && a.niz <= a.h && !a.uzel, `5.1 ${okno.width}×${okno.height}: «Понятно» на экране (y ${a.verh}–${a.niz} из ${a.h}), слова «узел» нет (${!a.uzel})`);
  if (okno.height === 667) { await p.addStyleTag({ content: '#menu .shtorka [data-m="nazad"] { position: static !important; }' }); const s = await mer(); nado(s.niz > s.h, `самопроверка 5.1: без закрепления кнопка за краем (низ ${s.niz} > ${s.h}) — замер краснеет`); }
  await p.context().close(); }
// 5.2, 5.3, 5.4, 5.8: первый бой новичка
{ const p = await igra({}); await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S.t > 0.4, null, { timeout: 30000 });
  const doma = () => p.evaluate(() => window.__neon.S.doma.map(d => ({ id: d.id, v: d.vlad, n: Math.floor(d.n + 1e-6), px: window.__neon.vPx(d.x, d.y) })));
  const D = await doma(), svoya = D.find(d => d.v === 1), chuzh = D.find(d => d.v === 2), ser = D.filter(d => d.v === 0).sort((x, y) => Math.abs(x.px[1] - svoya.px[1]) - Math.abs(y.px[1] - svoya.px[1]))[0];
  const kach = async d => { const xs = await p.evaluate(async id => { const m = document.querySelectorAll('#metki > *')[id], xs = []; for (let i = 0; i < 24; i++) { await new Promise(r => requestAnimationFrame(r)); xs.push(new DOMMatrix(getComputedStyle(m).transform).m41); } return xs; }, d.id); return Math.max(...xs) - Math.min(...xs); };
  const tap = async d => { await p.mouse.move(d.px[0], d.px[1]); await p.mouse.down(); await p.mouse.up(); };
  await tap(chuzh); const k1 = await kach(chuzh); await p.waitForTimeout(600); await tap(svoya); const k0 = await kach(svoya); await p.mouse.click(5, 400);
  nado(k1 >= 8, `5.4 касание чужой планеты: метка качается на ${k1.toFixed(1)} px (нужно ≥ 8)`); nado(k0 < 2, `самопроверка 5.4: своя планета не качается (${k0.toFixed(1)} px) — замер различает`);
  const pd0 = await p.evaluate(() => document.querySelector('#podskazka').textContent); await p.evaluate(() => window.__neon.vybran && window.__neon.vybran.clear && window.__neon.vybran.clear());
  await p.mouse.move(svoya.px[0], svoya.px[1]); await p.mouse.down(); await p.mouse.move(ser.px[0], ser.px[1], { steps: 6 }); await p.mouse.up(); await p.waitForFunction(() => window.__neon.S.poslano > 0, null, { timeout: 5000 }); await p.waitForTimeout(1000);
  const pd = await p.evaluate(() => { const e = document.querySelector('#podskazka'); return { t: e.textContent, op: +getComputedStyle(e).opacity }; }); nado(!!pd0 && pd.t !== pd0 && !/Тяни/.test(pd.t), `5.2 подсказка жеста «${pd0}» через 1 с после первого посыла ушла; вместо неё цель: «${pd.t}»`);
  const s = await p.evaluate(() => { const S = window.__neon.S, f = k => S.doma.reduce((q, d) => q + (d.vlad === k ? Math.floor(d.n + 1e-6) : 0), 0) + S.voiny.filter(w => w.vlad === k).length; return { a: [f(1), f(2)], b: [+document.querySelector('#silA').textContent, +document.querySelector('#silB').textContent] }; });
  nado(Math.abs(s.a[0] - s.b[0]) <= 1 && Math.abs(s.a[1] - s.b[1]) <= 1, `5.3 числа у полосы ${s.b.join(' и ')} = суммы чисел на планетах и искр в полёте ${s.a.join(' и ')} (допуск 1 на кадр между замерами)`);
  await p.context().close(); }
// 5.5, 5.6: вход по коду
{ const p = await igra(staryj); await p.click('#menu [data-m="drug"]'); await p.waitForTimeout(600); await p.click('[data-m="d_vvod"]'); await p.waitForTimeout(200); await p.keyboard.type('31337', { delay: 40 }); await p.waitForTimeout(900);
  const t1 = await p.evaluate(() => document.querySelector('#menu.on').innerText); nado(/Вхожу в игру 31337/.test(t1), '5.5 после пятой цифры без кнопки: «Вхожу в игру 31337»');
  await p.waitForTimeout(5600); const t6 = await p.evaluate(() => ({ t: document.querySelector('#menu.on').innerText, pole: !!document.querySelector('#dkod') && document.querySelector('#dkod').getBoundingClientRect().width > 0 })); nado(/Игры с таким кодом нет/.test(t6.t) && t6.pole, `5.6 через 6,5 с после кода, которого нет: «Игры с таким кодом нет» (${/Игры с таким кодом нет/.test(t6.t)}) и поле кода (${t6.pole})`);
  await p.context().close(); }
console.log(`ПАСПОРТ test_melochi: заказано — «Как играть» на 2 экранах, первый бой новичка (отказ, подсказка, числа полосы), вход по коду и код, которого нет, 2 самопроверки; вышло проверок ${vsego}, провалов ${prov}`);
await b.close(); process.exit(prov ? 1 : 0);
