// Сторож ясного итога в случайном бою (itog_yasnyj.js в main.js; АРИЗ design/neon_svobodno/itog_2312/ariz_itog_yasnyj.md). Браузер 390×844, ≈ 25 с.
// Случайная карта (?karty=1): победа — слой «Победа», имя карты, главная «Новая карта» ведёт на другую карту; поражение — «Поражение», главная «Ещё раз»
// возвращает ту же карту, «Домой» есть. Прежние слова и кнопки итога под слоем не видны. Самопроверка: с выключенной галочкой слоя нет.
// На новом итоге (.dv.it, 3c88fa16b; design/neon_svobodno/itog_2312/ariz_ekran_itog_2312.md) то же по существу: слово, что случилось, главная «Новое поле» ведёт на другое поле, у поражения «Ещё раз» возвращает то же, «Домой» есть, прежнего листа не видно.
// Имени карты на нём нет, время первой победы не пишется: оно появляется, когда есть с чем сравнить, поэтому поле берём второй раз. Самопроверка: «Новое поле», что ставит то же самое поле, поймано.
// Запуск: node proby/neon/svobodno/test_svob_itog_sluchaj.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
import { ITOGO, V_BOYU, itogNov, kakoj } from './itog_ruka.mjs';
const m_ = await import(process.env.PW || 'playwright'), { chromium } = m_.default || m_, U = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', plokho = [], T0 = Date.now();
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
// Прежний итог: он остаётся у того, кто снял галочку нового главного экрана
async function boj(galka, kadr) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await c.addInitScript(() => localStorage.setItem('sv_neon_opyty', '{"sv_glavnyj":"vykl"}')); if (!galka) await p.route('**/neon.json*', async r => { const o = await r.fetch(), j = await o.json(); j.svob.itog2.vkl = false; await r.fulfill({ response: o, json: j }); });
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
// Новый итог: победа → «Новое поле» → другое поле; там поражение → «Ещё раз» → то же поле; победа и ещё одна на нём же, быстрее → время; «Домой» → главный экран
async function bojNov(kadr, slom) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (slom) await p.route('**/main.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(slom[0])) throw Error('слом: нет строки ' + slom[0]); await r.fulfill({ response: o, body: t.replace(...slom) }); });
  await p.goto(U + '?karty=1&posylka=test'); await p.waitForSelector('#peremeshat.on', { timeout: 40000 }); await p.waitForFunction(() => window.__neon.itog, null, { timeout: 40000 });
  const zerno = () => p.evaluate(() => window.__karty.zerno()), konec = async (n, t, im) => { await p.evaluate(([k, t]) => { const S = window.__neon.S; S.zhdet && S.zhdet(); S.poslano = 1; S.t = t; S.itog = k; S.sob.push({ tip: 'konec', kto: k }); }, [n, t]); const v = await itogNov(p); if (kadr) await p.screenshot({ path: `${kadr}_${im}.png` }); return v; }, dalshe = async k => { await ITOGO(p, k); await p.waitForFunction(V_BOYU, null, { timeout: 20000 }); await p.waitForTimeout(500); return zerno(); };
  const o = { osh, z0: await zerno() }; o.pob = await konec(1, 21, 'pobeda'); o.z1 = await dalshe('novoe'); if (!slom) { o.por = await konec(2, 21, 'porazh'); o.z2 = await dalshe('eshche'); await konec(1, 21, 'snova'); o.z3 = await dalshe('eshche'); o.vr = await konec(1, 16, 'bystree'); await ITOGO(p, 'domoj'); o.doma = await p.waitForFunction(() => document.querySelector('.dv.gv:not([hidden]) [data-k="glav"], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat') && document.querySelector('.dv.it').hidden, null, { timeout: 20000 }).then(() => true, () => false); }
  await c.close(); return o; }
if (await kakoj(b, U)) { const g = await bojNov(process.env.KADR || ''), l = await bojNov('', ['SL.otkryt(SL.dalshe.drugoe(partiya.karta).zerno,', 'SL.otkryt(partiya.karta,']), slova = v => `«${v.titul}» · «${v.prichina}» · «${v.vyr}» · главная «${v.gl}», малые ${v.mal}`;
  console.log(`ПАСПОРТ: заказано на новом итоге 390×844 четыре боя (победа, поражение, две победы на одном поле) и сломанный; победа ${slova(g.pob)}; поражение ${slova(g.por)}; второй раз ${slova(g.vr)}; поля ${g.z0} → ${g.z1} → ${g.z2} → ${g.z3}`);
  nado(!g.osh.length, 'ошибок скрипта нет' + (g.osh[0] ? ': ' + g.osh[0] : ''));
  nado(g.pob.titul === 'Победа' && g.pob.prichina.length > 3 && g.pob.glK === 'novoe' && g.pob.gl === 'Новое поле' && g.pob.mal === 'eshche,domoj' && g.pob.kn && g.pob.vse, `победа: слово, что взято, главная «Новое поле» видна, малые «Ещё раз» и «Домой» (на деле ${JSON.stringify(g.pob)})`);
  nado([g.pob, g.por, g.vr].every(v => v.staroe === '' && v.zvezd === 0), `прежнего листа итога и его кнопок не видно (на деле «${g.pob.staroe}», «${g.por.staroe}»)`);
  nado(g.z1 !== g.z0, `главная кнопка победы ведёт на другое поле (${g.z0} → ${g.z1})`);
  nado(g.por.titul === 'Поражение' && g.por.prichina.length > 3 && g.por.glK === 'eshche' && g.por.mal === 'drugoe,domoj' && g.por.kn && g.por.vse, `поражение: слово, причина, главная «Ещё раз», малые «Другое поле» и «Домой» (на деле ${JSON.stringify(g.por)})`);
  nado(g.z2 === g.z1 && g.z3 === g.z1, `«Ещё раз» возвращает то же поле (${g.z1} → ${g.z2} → ${g.z3})`);
  nado(/^0:16 · прежде 0:21$/.test(g.vr.vyr), `то же поле взято быстрее: время и прежнее лучшее («${g.vr.vyr}»)`);
  nado(g.doma, '«Домой» открывает новый главный экран');
  nado(l.z1 === l.z0, `самопроверка: «Новое поле», что ставит то же самое, поймано (${l.z0} → ${l.z1})`); }
const g = await boj(true, process.env.KADR || ''), s = await boj(false, '');
console.log(`ПАСПОРТ: заказано 2 случайных боя 390×844 (с галочкой и без), победа и поражение; на деле: победа «${g.pob.titul}» · «${g.pob.sd}» · «${g.pob.vyr}» · кнопка «${g.pob.gl}» ${g.pob.glV} точек; поражение «${g.por && g.por.titul}» · «${g.por && g.por.sd}» · кнопка «${g.por && g.por.gl}»; карты ${g.z0} → ${g.z1} → ${g.z3}; без галочки слой ${s.pob.est ? 'есть' : 'нет'}`);
nado(!g.osh.length && !s.osh.length, 'ошибок скрипта нет' + (g.osh[0] || s.osh[0] ? ': ' + (g.osh[0] || s.osh[0]) : ''));
nado(g.pob.est && g.pob.titul === 'Победа' && /\d:\d\d/.test(g.pob.sd) && g.pob.vyr.length > 3 && g.pob.glK === 'novaya' && g.pob.glV >= 44 && g.pob.glVidna && g.pob.mal === 'esche,domoj', `победа: слово, время, имя карты, главная «Новая карта» видна, малые «Ещё раз» и «Домой» (на деле ${JSON.stringify(g.pob)})`);
nado(g.pob.staroe === '' && g.por && g.por.staroe === '', `прежние слова и кнопки итога под слоем не видны (на деле «${g.pob.staroe}», «${g.por && g.por.staroe}»)`);
nado(g.z1 !== g.z0, `главная кнопка победы ведёт на другую карту (${g.z0} → ${g.z1})`);
nado(g.por && g.por.titul === 'Поражение' && g.por.sd.length > 3 && g.por.vyr === '' && g.por.glK === 'esche' && g.por.mal === 'novaya,domoj', `поражение: слово, причина, главная «Ещё раз», малые «Новая карта» и «Домой» (на деле ${JSON.stringify(g.por)})`);
nado(g.z3 === g.z2 && g.z2 === g.z1, `главная кнопка поражения возвращает ту же карту (${g.z2} → ${g.z3})`);
nado(!s.pob.est && s.pob.staroe.includes('esche'), 'самопроверка: с выключенной галочкой слоя нет, итог прежний');
await b.close();
console.log(plokho.length ? `test_svob_itog_sluchaj: ПРОВАЛОВ ${plokho.length}` : `test_svob_itog_sluchaj: всё зелёное (${Math.round((Date.now() - T0) / 1000)} с)`); process.exit(plokho.length ? 1 : 0);
