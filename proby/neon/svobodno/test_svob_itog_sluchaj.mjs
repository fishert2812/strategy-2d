// Сторож ясного итога в случайном бою (itog_yasnyj.js в main.js; АРИЗ design/neon_svobodno/itog_2312/ariz_itog_yasnyj.md). Браузер 390×844, ≈ 25 с.
// Случайная карта (?karty=1): победа — слой «Победа», имя карты, главная «Новая карта» ведёт на другую карту; поражение — «Поражение», главная «Ещё раз»
// возвращает ту же карту, «Домой» есть. Прежние слова и кнопки итога под слоем не видны. Самопроверка: с выключенной галочкой слоя нет.
// Запуск: node proby/neon/svobodno/test_svob_itog_sluchaj.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
const m_ = await import(process.env.PW || 'playwright'), { chromium } = m_.default || m_, U = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', plokho = [], T0 = Date.now();
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
async function boj(galka, kadr) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (!galka) await p.route('**/neon.json*', async r => { const o = await r.fetch(), j = await o.json(); j.svob.itog2.vkl = false; await r.fulfill({ response: o, json: j }); });
  await p.goto(U + '?karty=1&posylka=test'); await p.waitForSelector('#peremeshat.on', { timeout: 40000 });
  const zerno = () => p.evaluate(() => window.__karty.zerno()), konec = async n => { await p.evaluate(k => { const S = window.__neon.S; S.zhdet && S.zhdet(); S.poslano = 1; S.t = 21; S.itog = k; S.sob.push({ tip: 'konec', kto: k }); }, n); await p.waitForSelector('#konec.on', { timeout: 20000 }); await p.waitForTimeout(600); };
  const vid = () => p.evaluate(() => { const q = s => document.querySelector('#konec > .ity ' + s), vidno = e => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0, t = e => e ? e.textContent.trim() : '', gl = q('.ity-gl'), r = gl ? gl.getBoundingClientRect() : null;
    return { est: !!document.querySelector('#konec > .ity'), titul: t(q('h1')), sd: t(q('.ity-sd')), vyr: t(q('.ity-vyr')), gl: t(gl), glK: gl ? gl.dataset.k : '', glV: r ? Math.round(r.height) : 0, glVidna: !!r && r.top > 0 && r.bottom < innerHeight, mal: [...document.querySelectorAll('#konec > .ity .ity-m')].map(e => e.dataset.k).join(), staroe: ['ktitul', 'ktext', 'esche', 'povtor', 'vmenu'].filter(id => vidno(document.getElementById(id))).join() }; });
  const z0 = await zerno(); await konec(1); const pob = await vid(); if (kadr) await p.screenshot({ path: kadr + '_pobeda.png' });
  let z1 = z0, por = null, z2 = null, z3 = null;
  if (pob.est) { await p.tap('#konec > .ity .ity-gl'); await p.waitForSelector('#peremeshat.on', { timeout: 20000 }); z1 = await zerno(); await konec(2); por = await vid(); if (kadr) await p.screenshot({ path: kadr + '_porazh.png' });
    z2 = await zerno(); await p.tap('#konec > .ity .ity-gl'); await p.waitForSelector('#peremeshat.on', { timeout: 20000 }); z3 = await zerno(); }
  await c.close(); return { pob, por, z0, z1, z2, z3, osh };
}
const g = await boj(true, process.env.KADR || ''), s = await boj(false, ''); await b.close();
console.log(`ПАСПОРТ: заказано 2 случайных боя 390×844 (с галочкой и без), победа и поражение; на деле: победа «${g.pob.titul}» · «${g.pob.sd}» · «${g.pob.vyr}» · кнопка «${g.pob.gl}» ${g.pob.glV} точек; поражение «${g.por && g.por.titul}» · «${g.por && g.por.sd}» · кнопка «${g.por && g.por.gl}»; карты ${g.z0} → ${g.z1} → ${g.z3}; без галочки слой ${s.pob.est ? 'есть' : 'нет'}`);
nado(!g.osh.length && !s.osh.length, 'ошибок скрипта нет' + (g.osh[0] || s.osh[0] ? ': ' + (g.osh[0] || s.osh[0]) : ''));
nado(g.pob.est && g.pob.titul === 'Победа' && /\d:\d\d/.test(g.pob.sd) && g.pob.vyr.length > 3 && g.pob.glK === 'novaya' && g.pob.glV >= 44 && g.pob.glVidna && g.pob.mal === 'esche,domoj', `победа: слово, время, имя карты, главная «Новая карта» видна, малые «Ещё раз» и «Домой» (на деле ${JSON.stringify(g.pob)})`);
nado(g.pob.staroe === '' && g.por && g.por.staroe === '', `прежние слова и кнопки итога под слоем не видны (на деле «${g.pob.staroe}», «${g.por && g.por.staroe}»)`);
nado(g.z1 !== g.z0, `главная кнопка победы ведёт на другую карту (${g.z0} → ${g.z1})`);
nado(g.por && g.por.titul === 'Поражение' && g.por.sd.length > 3 && g.por.vyr === '' && g.por.glK === 'esche' && g.por.mal === 'novaya,domoj', `поражение: слово, причина, главная «Ещё раз», малые «Новая карта» и «Домой» (на деле ${JSON.stringify(g.por)})`);
nado(g.z3 === g.z2 && g.z2 === g.z1, `главная кнопка поражения возвращает ту же карту (${g.z2} → ${g.z3})`);
nado(!s.pob.est && s.pob.staroe.includes('esche'), 'самопроверка: с выключенной галочкой слоя нет, итог прежний');
console.log(plokho.length ? `test_svob_itog_sluchaj: ПРОВАЛОВ ${plokho.length}` : `test_svob_itog_sluchaj: всё зелёное (${Math.round((Date.now() - T0) / 1000)} с)`); process.exit(plokho.length ? 1 : 0);
