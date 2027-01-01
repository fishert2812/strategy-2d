// Сторож шага А ступени 3 (галочка sv_odna_zvezda; АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md).
// Браузер 390×844, дом «Взял — твоё»: победа с галочкой — на итоге одна звезда с короной на холсте, трёх слотов ★ и слов условий нет,
// элемент .zv3 на месте (по нему дом ставит следующего соперника), подпись «Вёл весь бой» у победы, где игрок вёл все части.
// Корона растёт: кадр в начале и в конце разный; выросла — кадры больше не идут (телефон не греем).
// Самопроверка: без галочки итог прежний — три слота ★, холста нет.
// Новый главный и новый итог (sv_glavnyj; 5e93a75c0 и раньше, 3c88fa16b): звёзд, короны и счёта «★ N» нет нарочно — «карты, планет и счёта звёзд нет». Прежний итог проверяется со снятой галочкой нового главного,
// а на новом — то, что пришло взамен: номер боя растёт на один («Бой 8» взят, дома «Бой 9»), галочка звезды ничего не меняет, рисунок итога растёт и потом стоит, «Другие игры» открывает первая победа.
// Запуск: node proby/neon/svobodno/test_svob_odna.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 25 с.
import { GL, doma, igratNov, itogNov, ITOGO, kakoj } from './itog_ruka.mjs';
const m_ = await import(process.env.PW || 'playwright'), { chromium } = m_.default || m_, U = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', plokho = [], T0 = Date.now();
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const HOD = { hod: [0.06, 0.16, 0.19, 0.23, 0.35, 0.34, 0.43, 0.58, 0.66, 0.8, 0.98, 0.99], hodS: 0, hodN: 0 };
async function pobeda(galka) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [];
  await c.addInitScript(S => { if (localStorage.getItem('sv__s')) return; localStorage.setItem('sv__s', '1'); for (const k in S) localStorage.setItem('sv_' + k, JSON.stringify(S[k])); }, { neon_zv_urovni: { '1.1': 2, '1.2': 2, '1.3': 2, '1.4': 2, '1.5': 2, '2.1': 2, '2.2': 2 }, neon_blok: { blok: 2, uroven: 2, boss: 0, proigr: 0 }, neon_opyty: { sv_glavnyj: 'vykl', sv_odna_zvezda: galka ? 'vkl' : 'vykl' } });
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
  await c.addInitScript(S => { if (localStorage.getItem('sv__s')) return; localStorage.setItem('sv__s', '1'); for (const k in S) localStorage.setItem('sv_' + k, JSON.stringify(S[k])); }, { neon_zv_urovni: vzyat ? { '1.1': 1 } : {}, neon_blok: vzyat ? { blok: 2, uroven: 1, boss: 0, proigr: 0 } : { blok: 1, uroven: 0, boss: 0, proigr: 0 }, neon_opyty: { sv_glavnyj: 'vykl', sv_odna_zvezda: galka ? 'vkl' : 'vykl' } });
  const p = await c.newPage(); await p.goto(U + '?test=1'); await p.waitForFunction(() => window.__neon && window.__neon.nebo && window.__neon.nebo.A && window.__neon.nebo.A.info().rezhim === 'dom' && !window.__neon.nebo.A.info().dvizh, null, { timeout: 30000 }); await p.waitForTimeout(2500);
  const n = await p.evaluate(() => document.querySelectorAll('#menu > .nebrezh').length); await c.close(); return n; }
// Новый главный → бой 8 → победа → новый итог → домой
const STROKA = '.dv.gv:not([hidden]) [data-k="igry"], .mn:not([style*="display: none"]) .taby [data-t="igry"]', /* в меню «вся сеть» другие игры — раздел «Игры» */ zapisi = (c, S) => c.addInitScript(S => { if (localStorage.getItem('sv__s')) return; localStorage.setItem('sv__s', '1'); for (const k in S) localStorage.setItem('sv_' + k, JSON.stringify(S[k])); }, S);
async function pobedaNov(galka, slom) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [], p = await c.newPage(); p.on('pageerror', e => osh.push(e.message));
  await zapisi(c, { neon_zv_urovni: { '1.1': 2, '1.2': 2, '1.3': 2, '1.4': 2, '1.5': 2, '2.1': 2, '2.2': 2 }, neon_blok: { blok: 2, uroven: 2, boss: 0, proigr: 0 }, neon_opyty: { sv_odna_zvezda: galka ? 'vkl' : 'vykl' } });
  if (slom) await c.route(q => q.pathname.endsWith('/' + slom[0]), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(slom[1])) throw Error('слом: нет строки ' + slom[1]); await r.fulfill({ response: o, body: t.replace(slom[1], slom[2]) }); });
  await p.goto(U + '?test=1'); await doma(p); await p.waitForSelector(GL); const nomer = () => p.evaluate(() => (((document.querySelector('.dv.gv:not([hidden])') || { innerText: '' }).innerText.match(/ой (\d+) из 80/) || (document.querySelector('.mn:not([style*="display: none"]) .gl.igrat i') || { textContent: '' }).textContent.match(/(\d+)/) || [])[1]) | 0), n0 = await nomer(), zvD = await p.evaluate(() => /★/.test((document.querySelector('.dv.gv') || document.querySelector('.mn')).textContent)); await igratNov(p); await p.waitForFunction(() => window.__neon.S.t > 0.3, null, { timeout: 15000 });
  await p.evaluate(() => { const L = window.__kadry = []; const t0 = performance.now(), shag = () => { const e = document.querySelector('.dv.it:not([hidden]) .ln'); if (e && e.width && L.length < 4000) { const g = document.createElement('canvas'); g.width = 39; g.height = 84; const x = g.getContext('2d'); x.drawImage(e, 0, 0, 39, 84); let z = 0; const d = x.getImageData(0, 0, 39, 84).data; for (let j = 0; j < d.length; j++) z = (z * 31 + d[j]) % 1000000007; L.push(z); } if (performance.now() - t0 < 60000) requestAnimationFrame(shag); }; requestAnimationFrame(shag); });
  await p.evaluate(h => { window.__neon.ocenka(h); window.__neon.konec(1); }, HOD); const i = await itogNov(p); await p.waitForTimeout(1500); const n = await p.evaluate(() => window.__kadry.length); await p.waitForTimeout(700); const L = await p.evaluate(() => window.__kadry), raznyh = new Set(L.slice(0, n)).size, stoit = new Set(L.slice(n)).size === 1 && L.length > n;
  await ITOGO(p, 'domoj'); await p.waitForSelector(GL); await p.waitForTimeout(900); const n1 = await nomer(); await c.close(); return { n0, n1, i, raznyh, stoit, zvD, osh }; }
async function igryNov(galka, vzyat = true) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage();
  await zapisi(c, { neon_zv_urovni: vzyat ? { '1.1': 1 } : {}, neon_blok: vzyat ? { blok: 1, uroven: 1, boss: 0, proigr: 0 } : { blok: 1, uroven: 0, boss: 0, proigr: 0 }, neon_partij: 1, neon_opyty: { sv_nachalo: 'vykl', sv_odna_zvezda: galka ? 'vkl' : 'vykl' } });
  await p.goto(U + '?test=1'); await doma(p); await p.waitForSelector(GL); await p.waitForTimeout(900); const n = await p.evaluate(q => { const e = document.querySelector(q); return !!e && e.checkVisibility() && /Другие игры|Игры/.test(e.textContent) ? 1 : 0; }, STROKA); await c.close(); return n; }
if (await kakoj(b, U)) { const [g, s] = await Promise.all([pobedaNov(true), pobedaNov(false)]), [l, ig] = await Promise.all([pobedaNov(true, ['ekran_itog.js', "glav: boj(n + 1), ryady: ryad(eshche, domoj) }; }", "glav: boj(n), ryady: ryad(eshche, domoj) }; }"]), igryNov(true)]), [ig3, ig0] = await Promise.all([igryNov(false), igryNov(false, false)]), vid = v => JSON.stringify([v.i.titul, v.i.vyr, v.i.gl, v.i.mal]);
  const celo = v => v.n0 === 8 && v.i.titul === 'Победа' && v.i.vyr === 'Бой 8 из 80 твой' && v.i.glK === 'glav' && v.i.glN === 9 && v.n1 === 9;
  console.log(`ПАСПОРТ: заказано на новом итоге 2 победы (галочка звезды есть и снята) и сломанная; дома бой ${g.n0} → итог ${vid(g)} → дома бой ${g.n1}; разных кадров рисунка ${g.raznyh}`);
  nado(!g.osh.length && !s.osh.length, 'новый итог: ошибок скрипта нет' + (g.osh[0] || s.osh[0] ? ': ' + (g.osh[0] || s.osh[0]) : ''));
  nado(celo(g) && celo(s), `новый итог: взял бой 8 — «${g.i.vyr}», главная зовёт в 9, дома «Бой ${g.n1}» — номер вырос ровно на один`);
  nado([g, s].every(v => v.i.zvezd === 0 && v.i.staroe === '' && !v.zvD) && vid(g) === vid(s), 'новый итог и новый главный: ни звёзд, ни короны боя, ни прежнего листа; галочка звезды ничего не меняет');
  nado(g.raznyh > 5 && g.stoit && s.stoit, `новый итог: рисунок рос (${g.raznyh} разных кадров) и встал: больше не меняется`);
  nado(ig === 1 && ig3 === 1, `новый главный: «Другие игры» после первой победы есть, с одной звездой боя и с тремя (${ig}, ${ig3})`);
  nado(ig0 === 1, `новый главный: «Игры» видны и до первой победы (${ig0}) — ariz_srazu.md, Роман 01.01 «Где?»`);
  nado(!celo(l), `самопроверка: главная кнопка, что зовёт в тот же бой, поймана («${l.i.gl}»)`); }
const g = await pobeda(true), s = await pobeda(false), [ig, ig0, igN] = await Promise.all([igry(true), igry(false), igry(false, false)]); await b.close();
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
