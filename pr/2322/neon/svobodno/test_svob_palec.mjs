// test_svob_palec: палец ведёт карту — игра перерисовывает её в каждом кадре, который даёт браузер, а не бережёт батарею.
// Роман 23.12 14:25: «Кстати нейросеть издалека лагает а у меня 16 про Макс айфон!!». Замер: браузер давал 55 кадров в секунду, код рисовал сеть
// 10 раз: движение пальца он считал покоем и включал экономию. Прежние проверки мерили покой, поэтому этого не видели.
// Норма: кадров с перерисовкой не меньше DOLYA от кадров браузера, худший из холстов карты и худший из ZAHODOV проводов пальцем.
// Счёт не верит игре: обёртки над вызовами рисования WebGL и 2D, перерисовка — кадр браузера хотя бы с одним вызовом на холсте карты.
// Закраску в облаке делает процессор, поэтому после счёта вызов глушится: мерится ритм, заданный кодом, а не цена кадра. Плавность на самом iPhone этот шаг не доказывает.
// Экраны: 1) карта-галактика (дом → кнопка data-m="obzor"); 2) сеть издали (?set=1, body.setkarta) — пока файла dom_karta.js нет, пропуск;
// обе карты живут в прежнем доме, поэтому он открыт галочкой sv_glavnyj: 'vykl' (новый главный карты не показывает: main.js, «прежний дом и галактика не рисуются»);
// 3) «Пройденные бои» с нового главного (sv_glavnyj: 'vkl'): они встали на место карты, поле боя под пальцем живёт, смахнул — бой сменился.
// Самопроверка: в тот же код через подмену файла вставлен выключатель «палец не считается движением»; с ним каждый экран обязан дать красное.
// Запуск: node proby/neon/svobodno/test_svob_palec.mjs <адрес /neon/svobodno/>; PW — путь к playwright.
const DOLYA = 0.8, ZAHODOV = 3, KADROV_MIN = 20;
// Откуда 0,8: 33 провода по галактике и 18 по исправной сети (часть при занятом процессоре, браузер 33–60 кадров в секунду) дали 1,00 без разброса;
// полуправка (палец учтён, а предел «не чаще 60 в секунду» теряет кадры через один) — 0,67–0,70; экономия — 0,17 у сети и 0,33 у галактики.
const U = process.argv[2], { chromium } = await import(process.env.PW || 'playwright').then(m => m.chromium ? m : m.default), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ок  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });

const EKRANY = [
  { im: 'карта-галактика', glav: 'vykl', nuzhen: '2D', q: '&set=0', fajl: 'galaktika.js', blok: { blok: 9, uroven: 2, boss: 0 },
    // было: …|| pal.size || … — палец на карте включает полный ритм
    staryj: t => t.replace(/\|\|\s*pal\.size\s*\|\|/, '|| (!window.__bezPalca && pal.size) ||'),
    dom: () => { const n = window.__neon; return !!(n && n.gk && n.nebo && n.nebo.A) && !document.body.classList.contains('nebzhd'); },
    izdali: () => window.__neon.gk.vid() === 'gal' && window.__neon.gk.cv.checkVisibility(), metka: () => { const t = window.__neon.gk.ty(); return t && [t.x, t.y]; } },
  { im: 'сеть издали', glav: 'vykl', nuzhen: 'WebGL', q: '&set=1', fajl: 'dom_karta.js', esli: true, blok: { blok: 16, uroven: 0, boss: 0 },
    // старая строка idet: движение — только сам отъезд, без пальца
    staryj: t => t.replace(/\bidet:\s*\(\)\s*=>/, 'idet: () => window.__bezPalca ? o !== oC :'),
    dom: () => { const A = window.__neon && window.__neon.nebo && window.__neon.nebo.A, i = A && A.info(); return !!(i && i.set && i.vse === 1); },
    izdali: () => document.body.classList.contains('setkarta'), metka: () => { const i = window.__neon.nebo.A.info(), s = i.set.naEkrane || i.set; return s && s[0]; } },
  { im: '«Пройденные бои»', glav: 'vkl', nuzhen: 'WebGL', q: '', fajl: 'ekran_projdennye.js', blok: { blok: 9, uroven: 2, boss: 0 }, holsty: '.dv.pb canvas', knopka: '.dv.gv:not([hidden]) [data-k="projdennye"]',
    // экономия: под пальцем рисуется каждый шестой кадр
    staryj: t => t.replace('function kadr() { kadrT = 0;', 'function kadr() { kadrT = 0; if (window.__bezPalca && (window.__nk = (window.__nk | 0) + 1) % 6) { kadrT = requestAnimationFrame(kadr); return; }'),
    dom: () => !!document.querySelector('.dv.gv:not([hidden]) canvas') && !document.querySelector('#zagruzka'),
    izdali: () => !!document.querySelector('.dv.pb:not([hidden]) canvas'), posle: true, metka: () => { const e = document.querySelector('.dv.pb .bj'); return e && [100 * +/\d+/.exec(e.textContent)[0], 0]; } }]; // поле листается, когда палец отпустил: бой — сто точек сдвига

// В странице: номер кадра браузера и множество кадров с рисованием для каждого холста
function schetchik() {
  const M = window.__mera = { n: 0, gluho: false, holst: new Map(), kas: 0, otmen: 0, zanovo() { M.n0 = M.n; M.t0 = performance.now(); M.holst = new Map(); M.kas = 0; M.otmen = 0; } };
  const tik = () => { M.n++; requestAnimationFrame(tik); }; requestAnimationFrame(tik); M.zanovo();
  const obernut = (P, imena) => { for (const k of imena) { const f = P[k]; P[k] = function (...a) { const c = this.canvas; let s = M.holst.get(c); if (!s) M.holst.set(c, s = new Set()); s.add(M.n); if (!M.gluho) return f.apply(this, a); }; } };
  for (const P of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (P) obernut(P.prototype, ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements'].filter(k => P.prototype[k]));
  obernut(CanvasRenderingContext2D.prototype, ['drawImage', 'fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'putImageData']);
  addEventListener('pointermove', e => { if (e.target.tagName === 'CANVAS' || e.target.closest('.pb .ram')) M.kas++; }, true); addEventListener('pointercancel', () => M.otmen++, true);
}
// Холсты карты — видимые холсты меню (у нового экрана — его собственные) на весь экран, на которых за замер рисовали. Молчащий холст — неподвижный фон или слой, пустой в этом виде: его только печатаем.
// Чтобы застывшая совсем сеть не сошла за фон, экран называет холст, который обязан рисовать (nuzhen).
const itog = (p, E) => p.evaluate(([nuzhen, holsty]) => { const M = window.__mera, kadrov = M.n - M.n0, s = (performance.now() - M.t0) / 1000, H = []; let molchit = 0;
  for (const c of document.querySelectorAll(holsty)) { const r = c.getBoundingClientRect(); if (!c.checkVisibility() || r.width < innerWidth * 0.9 || r.height < innerHeight * 0.5) continue;
    const n = M.holst.has(c) ? M.holst.get(c).size : 0, gl = !c.getContext('2d'); if (n) H.push({ tip: gl ? 'WebGL' : '2D', n }); else molchit++; }
  return { kadrov, s, H, molchit, kas: M.kas, otmen: M.otmen, dolya: H.some(h => h.tip === nuzhen) ? Math.min(...H.map(h => h.n / kadrov)) : 0 }; }, [E.nuzhen, E.holsty || '#menu canvas']);

async function ekran(E) {
  const est = await fetch(U + E.fajl).then(r => r.ok); if (!est && E.esli) { console.log('  нет сети издали, пропуск (файла ' + E.fajl + ' ещё нет)'); return; }
  const c = await b.newContext({ viewport: { width: 440, height: 894 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  await c.addInitScript(schetchik); await c.addInitScript(l => { for (const P of ['sv_', 'sv_proba3_', '']) for (const [k, v] of Object.entries(l)) localStorage.setItem(P + k, JSON.stringify(v)); }, { neon_opyty: { sv_glavnyj: E.glav }, neon_blok: E.blok, neon_partij: 198, neon_final_vid: 1, neon_final: '2026-12-22', neon_prolet: 1 });
  const p = await c.newPage(); let podmena = false; p.on('pageerror', e => nado(false, `${E.im}: ошибка страницы: ${e.message}`));
  await p.route(u => u.pathname.endsWith('/' + E.fajl), async r => { const o = await r.fetch(), t = await o.text(), n = E.staryj(t); podmena = n !== t; await r.fulfill({ response: o, body: n }); });
  try {
    await p.goto(U + '?test=1' + E.q); await p.waitForFunction(E.dom, null, { timeout: 40000 }); await p.waitForTimeout(500);
    for (let i = 0; i < 4 && !await p.evaluate(E.izdali); i++) { await p.evaluate(q => document.querySelector(q).click(), E.knopka || '#menu [data-m="obzor"]'); await p.waitForTimeout(1500); } // система → сектор → вся сеть
    if (!await p.evaluate(E.izdali)) { nado(false, `${E.im}: кнопка входа экран не открыла`); return; }
    await p.evaluate(() => { window.__mera.gluho = true; }); await p.waitForTimeout(1500); // дальше только ритм; камера встаёт
    const cdp = await c.newCDPSession(p), kasanie = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const provod = async () => { // один провод пальцем; считаем, пока палец уже едет
      const mesto = i => [220 + Math.sin(i / 9) * 110, 560 - i * 1.5]; await kasanie('touchStart', ...mesto(0)); for (let i = 1; i <= 6; i++) { await kasanie('touchMove', ...mesto(i)); await p.waitForTimeout(14); }
      const m = [await p.evaluate(E.metka)]; await p.evaluate(() => window.__mera.zanovo()); for (let i = 7; i <= 66; i++) { await kasanie('touchMove', ...mesto(i)); await p.waitForTimeout(14); if (i === 30 || i === 45) m.push(await p.evaluate(E.metka)); }
      const r = await itog(p, E); await kasanie('touchEnd'); await p.waitForTimeout(500); if (E.posle) m.push(await p.evaluate(E.metka)); r.sdvig = Math.max(...m.map(q => q && m[0] ? Math.hypot(q[0] - m[0][0], q[1] - m[0][1]) : 0)); return r; };
    const slovo = r => `браузер ${(r.kadrov / r.s).toFixed(0)}/с, карта ${r.H.map(h => `${h.tip} ${(h.n / r.s).toFixed(0)}/с`).join(', ') || 'не рисовалась'}${r.molchit ? `, молчащих холстов ${r.molchit}` : ''}, доля ${r.dolya.toFixed(2)}`;
    const godno = (r, t) => { if (r.kadrov < KADROV_MIN || r.kas < 20 || r.otmen || r.sdvig < 40) { nado(false, `${E.im}: ${t}: замер негоден — кадров ${r.kadrov}, движений пальца ${r.kas}, отмен ${r.otmen}, карта сдвинулась на ${r.sdvig.toFixed(0)} точек`); return false; } return true; };
    await p.evaluate(() => window.__mera.zanovo()); await p.waitForTimeout(1000); console.log(`  паспорт  ${E.im}, покой: ${slovo(await itog(p, E))}`);
    const R = []; for (let i = 0; i < ZAHODOV; i++) { const r = await provod(); if (!godno(r, 'провод ' + (i + 1))) return; console.log(`  паспорт  ${E.im}, палец ${i + 1}: ${slovo(r)}; сдвиг ${r.sdvig.toFixed(0)} точек, движений пальца ${r.kas}`); R.push(r); }
    const hud = R.reduce((a, r) => r.dolya < a.dolya ? r : a); nado(hud.dolya >= DOLYA, `${E.im}, палец ведёт карту: худший провод — ${slovo(hud)}, норма не меньше ${DOLYA}`);
    await p.evaluate(() => { window.__bezPalca = true; }); const s = await provod();
    nado(podmena && s.kadrov >= KADROV_MIN && s.kas >= 20 && s.H.length > 0 && s.dolya < DOLYA, `самопроверка: ${E.im}, экономия возвращена${podmena ? '' : ' НЕ БЫЛА: строка в ' + E.fajl + ' не найдена, поправь staryj'} — ${slovo(s)}, обязано быть меньше ${DOLYA}`);
  } catch (e) { nado(false, `${E.im}: ${String(e.message || e).split('\n')[0]}`); } finally { await c.close(); }
}
const MN = (await import('./test_pom_galki.mjs')).vkl('sv_menyu'); for (const E of EKRANY) { if (MN && E.fajl === 'ekran_projdennye.js') { console.log('  пропущен: «Пройденные бои» — экран снят вместе с включением меню «вся сеть» (галочка sv_menyu стоит); к пройденным боям ведёт узел сети и «Переиграть»'); continue; } await ekran(E); }
await b.close(); console.log(plokho.length ? `ПРОВАЛ test_svob_palec: ${plokho.length}` : 'ок test_svob_palec'); process.exit(plokho.length ? 1 : 0);
