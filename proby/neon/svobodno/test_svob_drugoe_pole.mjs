// test_svob_drugoe_pole: «Другое поле» каждый раз ставит новое поле; «Домой — карта подождёт» со случайного поля: «Продолжить» возвращает в то же поле; без ждущего поля «Играть» ведёт в поход.
// Поломки 1 и 3 из design/versiya_3/kritiki/pachka20/otchet.md. АРИЗ: design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md. Запуск: node test_svob_drugoe_pole.mjs <адрес /neon/svobodno/>; PW — путь к playwright.
const { chromium } = await import(process.env.PW), ADRES = process.argv[2], b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let plohih = 0, n = 0; const nado = (da, t, chto) => { n++; if (!da) plohih++; console.log(`  ${da ? 'ok ' : 'ПРОВАЛ'}  ${t}${da || chto === undefined ? '' : ' — ' + JSON.stringify(chto)}`); };
async function otkryt(adres, slom) { const c = await b.newContext({ viewport: { width: 440, height: 894 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  await c.route(/\/neon\.json/, async r => { const o = await r.fetch(), D = JSON.parse(await o.text()); for (const q of D.opyty) if (['sv_pravila17', 'sv_yasno_vid', 'sv_znaki', 'sv_glavnyj'].includes(q.k)) delete q.vykl; else if (['sv_vecher', 'sv_zavtra', 'sv_vspyshka', 'sv_odna_zvezda'].includes(q.k)) q.vykl = true; await r.fulfill({ response: o, body: JSON.stringify(D) }); });
  if (slom) await c.route(q => q.pathname.endsWith('/' + slom[0]), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(slom[1])) throw Error('слом: нет строки ' + slom[1]); await r.fulfill({ response: o, body: t.replace(slom[1], slom[2]) }); });
  const p = await c.newPage(); p.osh = []; p.on('pageerror', e => p.osh.push(String(e).slice(0, 160))); await p.goto(ADRES + adres);
  p.mesto = q => p.evaluate(q => { const e = [...document.querySelectorAll(q)].find(e => e.checkVisibility() && e.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, q);
  p.zhdi = async q => { for (let i = 0; i < 80; i++) { const r = await p.mesto(q); if (r) return r; await p.waitForTimeout(100); } return null; };
  p.tap = async q => { const r = await p.zhdi(q); if (r) await p.touchscreen.tap(r[0], r[1]); return !!r; };
  p.derzhi = async (q, ms) => { const r = await p.zhdi(q); if (!r) return false; await p.mouse.move(r[0], r[1]); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); return true; };
  p.zerno = () => p.evaluate(() => window.__karty && window.__karty.zerno ? window.__karty.zerno() : null);
  p.boj = (bylo) => p.waitForFunction(z => window.__neon && window.__neon.S && !window.__neon.S.itog && window.__karty && window.__karty.zerno && window.__karty.zerno() != null && window.__karty.zerno() !== z && !document.querySelector('.gv:not([hidden])'), bylo ?? -1, { timeout: 15000 }).then(() => true, () => false);
  p.pauza = async () => { await p.waitForTimeout(1300); /* в первую секунду боя угол паузы ещё не отвечает: поле входит */ await p.touchscreen.tap(30, 22); const r = await p.zhdi('[data-m=dom]'); await p.waitForTimeout(450); /* новая пауза выезжает ~0,3 с и в это время касаний не берёт (защита от пальца, открывшего паузу) */ return r; };
  return { c, p }; }
async function progon(slom) { const bylo = plohih; let { c, p } = await otkryt('?test=1&posylka=net&karty=1', slom);
  nado(await p.boj(), 'случайное поле открылось адресом'); const z = [await p.zerno()];
  for (let i = 1; i <= 3; i++) { await p.pauza(); await p.derzhi('[data-m=inoe]', 2000); await p.boj(z[z.length - 1]); z.push(await p.zerno()); }
  nado(new Set(z).size === 4, '«Другое поле» три раза подряд — три новых поля', z);
  await p.waitForTimeout(600); await p.pauza(); await p.tap('[data-m=dom]'); nado(!!await p.zhdi('.gv:not([hidden]) [data-k=glav], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat'), '«Домой» со случайного поля открывает главный');
  const slovo = await p.evaluate(() => document.querySelector('.gv:not([hidden]) [data-k=glav], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat').textContent.trim()); nado(/Продолжить/.test(slovo), 'главная кнопка зовёт продолжить', slovo);
  await p.tap('.gv:not([hidden]) [data-k=glav], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat'); const vern = await p.boj(), z2 = await p.zerno(); nado(vern && z2 === z[3], '«Продолжить» возвращает в то же случайное поле', [z[3], z2]);
  nado(!p.osh.length, 'ошибок страницы нет', p.osh); await c.close();
  if (!slom) { ({ c, p } = await otkryt('?test=1&posylka=net')); await p.addInitScript(() => 0); const est = await p.tap('.gv:not([hidden]) [data-k=glav], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat'); const pohod = await p.waitForFunction(() => window.__neon && window.__neon.S && !document.querySelector('.gv:not([hidden])'), null, { timeout: 15000 }).then(() => true, () => false); nado(est && pohod && await p.zerno() == null, 'ничего не ждёт — «Играть» ведёт в бой похода, не на случайное поле', await p.zerno()); nado(!p.osh.length, 'поход: ошибок страницы нет', p.osh); await c.close(); }
  return plohih > bylo; }
await progon();
const chestno = plohih, vsego = n;
for (const [t, s] of [['то же поле снова', ['main.js', "k === 'inoe') { SL.otkryt(SL.dalshe.drugoe(partiya.karta).zerno", "k === 'inoe') { SL.otkryt(SL.dalshe.sled().zerno"]], ['бой не ждёт', ['glavnyj_igry.js', '!o.slZhdet() && (', '(']]]) { const krasno = await progon(s); n = vsego; plohih = chestno + (krasno ? 0 : 1); console.log(`  ${krasno ? 'ok ' : 'ПРОВАЛ'}  самопроверка «${t}» дала красное`); if (!krasno) break; }
console.log(`другое поле и дорога домой: проверок ${n}, плохо ${plohih}`); await b.close(); process.exit(plohih ? 1 : 0);
