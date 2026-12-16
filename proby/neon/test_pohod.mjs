// test_pohod: главная покупка «Полный поход» (dengi.js → zapert, estPohod, kupitPohod; окно — magazin.js; ворота — main.js → pohodZapert, pohodOkno).
// Замок есть только в приложении (поддельный window.Capacitor с Plugins.NativePurchases) и только при neon.json → dengi.pohod.zamok: true.
// В файле zamok: false — тест включает замок, подменяя ответ neon.json (page.route), сам файл не трогает.
// Сектора 1–2 (блоки 1–6, стражи 1–2) бесплатны; блоки 7–15 и стражи 3–5 — после покупки. Вдвоём и вызов дня не запираются.
// Самопроверка: судья окна бракует подставленное плохое состояние (партия началась под замком, нет «Назад»).
// Кадры: out/pohod_okno_390.png (390×844, ×2, русский) и out/pohod_okno_375.png (375×667).
// Запуск: node proby/neon/test_pohod.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + '?seed=5&test=1';
const OUT = new URL('../../out/', import.meta.url).pathname;
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], oshibki = []; let zamerov = 0;
const nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const POHOD = 'com.fishert2812.neon.pohod', CENA = '$3.99';
const blok = (bl, ur = 0, boss = 0, dop = {}) => ({ blok: bl, uroven: ur, proigr: 0, vBloke: 0, boss, ...dop });

// Окно игры. o: { app, zamok, blok, zv, kupleno, yazyk, w, h, dsf, otmena, vosst }
async function otkryt(o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: 'block' /* иначе neon.json идёт через sw.js, и Playwright 1.56 (он в CI) подмену не видит */ }), p = await ctx.newPage(); p.osh = [];
  p.on('pageerror', e => { p.osh.push(e.message); oshibki.push(e.message); });
  await ctx.route(/\/neon\/neon\.json/, async r => { const resp = await r.fetch(), j = await resp.json(); j.dengi.pohod.zamok = !!o.zamok; await r.fulfill({ status: 200, contentType: 'application/json; charset=utf-8', body: JSON.stringify(j) }); }); 
  await p.addInitScript(o => {
    if (!sessionStorage.getItem('ph')) { sessionStorage.setItem('ph', 1); localStorage.setItem('neon_blok', JSON.stringify(o.blok)); if (o.zv) localStorage.setItem('neon_zv_urovni', JSON.stringify(o.zv)); if (o.yazyk) localStorage.setItem('neon_yazyk', JSON.stringify(o.yazyk)); localStorage.setItem('__mag', JSON.stringify(o.kupleno ? [o.POHOD] : [])); if (o.kupleno) localStorage.setItem('neon_pohod', '1'); }
    if (!o.app) return;
    const Z = window.__zovy = [], zhd = () => new Promise(r => setTimeout(r, 700)), mag = () => JSON.parse(localStorage.getItem('__mag') || '[]'), dob = id => localStorage.setItem('__mag', JSON.stringify([...new Set([...mag(), id])])); // покупки магазина живут в «Apple ID» (__mag), не в памяти страницы
    window.Capacitor = { Plugins: { NativePurchases: { getProduct: async q => ({ product: { priceString: q.productIdentifier === o.POHOD ? o.CENA : '$4.99' } }), getPurchases: async () => ({ purchases: mag().map(id => ({ productIdentifier: id })) }),
      restorePurchases: async () => { Z.push('restore'); await zhd(); if (o.vosst) dob(o.POHOD); }, purchaseProduct: async q => { Z.push('kupit'); await zhd(); if (o.otmena) throw new Error('cancelled'); dob(q.productIdentifier); return { productIdentifier: q.productIdentifier }; } } } };
  }, { ...o, POHOD, CENA });
  await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"], #menu.on [data-m="lyubaya"]'), null, { timeout: 20000 }); await p.waitForTimeout(700);
  p.zakryt = () => ctx.close(); return p;
}
// Что на экране: окно покупки, меню, время партии.
const chitat = p => p.evaluate(() => { const q = s => document.querySelector('#menu ' + s), t = s => ((q(s) || {}).innerText || '').trim(), N = window.__neon;
  return { h: t('.shtorka h1') || t('h1'), chto: t('.mgchto'), raz: t('.mgraz'), kupit: t('[data-mg="kupit"]'), vosst: t('[data-mg="vosst"]'), nazad: t('.vtor[data-mg="nazad"]'), gotovo: t('.gl[data-mg="nazad"]'), da: t('.mgda'), soob: t('.mgsoob'),
    zapert: [...document.querySelectorAll('#menu [data-mg]:not([data-mg="nazad"])')].every(e => e.disabled), menuOn: !!document.querySelector('#menu.on'), sop: !!document.querySelector('#sop.on'), t: N.S ? N.S.t : 0, itog: N.S ? N.S.itog : 0,
    kl: localStorage.getItem('neon_pohod'), zovy: (window.__zovy || []).slice(), igrat: !!q('[data-m="dalshe"]') }; });
// Судья окна «Полный поход» под замком: заголовок, числа, вдвоём, цена, восстановить, назад; партия не началась, время стоит.
const sud = (s, yaz = 'ru') => { const z = [];
  if (yaz === 'ru') { if (s.h !== 'Полный поход') z.push('заголовок «' + s.h + '»'); if (!/3\sсектора: 45\sуровней и 3\sстража/.test(s.chto)) z.push('нет чисел «3 сектора: 45 уровней и 3 стража»'); if (!/Вдвоём играй бесплатно/.test(s.raz)) z.push('нет «Вдвоём играй бесплатно»'); if (s.kupit !== 'Купить · ' + CENA) z.push('кнопка «' + s.kupit + '»'); if (!/Восстановить покупки/.test(s.vosst)) z.push('нет «Восстановить покупки»'); if (s.nazad !== 'Назад') z.push('нет «Назад»'); }
  else { if (s.h !== 'Full Campaign') z.push('заголовок «' + s.h + '»'); if (s.kupit !== 'Buy · ' + CENA) z.push('кнопка «' + s.kupit + '»'); if (s.nazad !== 'Back') z.push('нет «Back»'); }
  if (!s.menuOn) z.push('партия началась (меню закрыто)'); /* #sop.on у стража горит и под картой — не признак партии */ if (s.t1 !== undefined && s.t1 !== s.t) z.push(`игровое время идёт (${s.t} → ${s.t1})`); return z; };
// «Играть» (или переданная кнопка) и что вышло: окно или партия.
async function nazhat(p, sel = '#menu [data-m="dalshe"]') { await p.click(sel); await p.waitForFunction(() => document.querySelector('#menu [data-mg="nazad"]') || !document.querySelector('#menu.on'), null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(900); /* на медленной машине окно или партия приходят позже 1,3 с — ждём само событие */ const a = await chitat(p); await p.waitForTimeout(700); a.t1 = (await chitat(p)).t; return a; }
const igraet = p => p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S && !window.__neon.S.itog, null, { timeout: 8000 }).then(() => true, () => false);
const igratIIgraet = async p => { await p.click('#menu [data-m="dalshe"]'); const da = await igraet(p); const s = await chitat(p); return da && s.h !== 'Полный поход'; };
const stroka = async p => { await p.click('#menu [data-m="nastr"]'); await p.waitForSelector('#menu [data-m="yazyk"]', { timeout: 10000 }); return p.evaluate(() => ((document.querySelector('#menu [data-m="kupit_pohod"]') || {}).innerText || '').trim().split('\n')[0]); };
const kas = async (p, kl) => { await p.waitForFunction(() => window.__neon.gk && document.querySelector('canvas.gk'), null, { timeout: 10000 }).catch(() => {}); if (!(await p.evaluate(() => !!document.querySelector('canvas.gk')))) return false; for (let i = 0; i < 4; i++) { const q = await p.evaluate(k => { const r = document.querySelector('canvas.gk').getBoundingClientRect(), t = window.__neon.gk && window.__neon.gk.tochka(k); return t && { x: r.left + t.x, y: r.top + t.y }; }, kl); if (!q) return false; await p.mouse.click(q.x, q.y); await p.waitForTimeout(800); if (await p.evaluate(k => window.__neon.gk.vybor() === k, kl)) return true; } return false; };
const B7 = blok(7, 0), vse = n => { const z = {}; for (let q = 1; q <= n; q++) for (let u = 1; u <= 5; u++) z[q + '.' + u] = 2; for (let s = 1; s <= Math.floor(n / 3); s++) z['с' + s] = 2; return z; };
const pasp = {};

console.log('а) браузер без Capacitor, замок включён, блок 7');
{ const p = await otkryt({ zamok: 1, blok: B7 }); const st = await stroka(p); await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }); await p.waitForTimeout(600);
  const da = await igratIIgraet(p); nado(da && !st, `браузер: «Играть» на блоке 7 начинает партию, окна покупки нет, строки «Полный поход» в настройках нет («${st}»)`); await p.zakryt(); }

console.log('б) приложение, замок выключен (как в neon.json), блок 7');
{ const p = await otkryt({ app: 1, zamok: 0, blok: B7 }); const st = await stroka(p); await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }); await p.waitForTimeout(600);
  const da = await igratIIgraet(p); nado(da && !st, `приложение, zamok false: партия блока 7 начинается, строки «Полный поход» нет («${st}»)`); await p.zakryt(); }

console.log('в) приложение, замок, блок 7 уровень 1: «Играть» → окно');
let OKNO = null;
{ const p = await otkryt({ app: 1, zamok: 1, blok: B7 }); const a = await nazhat(p); OKNO = a; const z = sud(a);
  nado(!z.length, `окно: «${a.h}» | «${a.chto}» | «${a.raz}» | «${a.kupit}» · «${a.vosst}» · «${a.nazad}»; партия не началась, время ${a.t} → ${a.t1}${z.length ? ' — ' + z.join(', ') : ''}`);
  await p.click('#menu [data-mg="nazad"]'); await p.waitForTimeout(600); const n = await chitat(p); nado(n.menuOn && n.igrat && !n.kupit, '«Назад» → карта, кнопка «Играть» на месте');
  pasp.v = a.kupit; await p.zakryt(); }

console.log('г) покупка, отмена, восстановление');
{ const p = await otkryt({ app: 1, zamok: 1, blok: B7 }); await nazhat(p); await p.click('#menu [data-mg="kupit"]'); await p.waitForTimeout(250); const zh = await chitat(p);
  await p.click('#menu [data-mg="kupit"]', { force: true, timeout: 1000 }).catch(() => {}); await p.waitForFunction(() => document.querySelector('#menu .mgda') || (document.querySelector('#menu .mgsoob') || {}).textContent, null, { timeout: 15000 }).catch(() => {}); const it = await chitat(p);
  nado(zh.zapert && /Подключение/.test(zh.kupit) && !!zh.nazad && it.zovy.filter(z => z === 'kupit').length === 1, `пока магазин думает: кнопка «${zh.kupit}», заперта, «Назад» живая, второе касание покупку не повторило (покупок ${it.zovy.filter(z => z === 'kupit').length})`);
  nado(/Куплено/.test(it.da) && /Все сектора открыты/.test(it.chto) && it.gotovo === 'Готово' && !it.kupit && !it.vosst && !it.nazad && it.kl === '1', `купил: «${it.da}», «${it.chto}», одна кнопка «${it.gotovo}», neon_pohod = ${it.kl}`);
  await p.click('#menu .gl[data-mg="nazad"]'); await p.waitForTimeout(600); const k = await chitat(p); const da = await igratIIgraet(p); nado(k.menuOn && k.igrat && da, '«Готово» → карта → «Играть» → партия блока 7 идёт'); await p.zakryt(); }
{ const p = await otkryt({ app: 1, zamok: 1, blok: B7, otmena: 1 }); await nazhat(p); await p.click('#menu [data-mg="kupit"]'); await p.waitForFunction(() => (document.querySelector('#menu .mgsoob') || {}).textContent, null, { timeout: 15000 }).catch(() => {}); const it = await chitat(p);
  nado(/Покупка не прошла/.test(it.soob) && it.kupit === 'Купить · ' + CENA && !it.zapert && it.kl !== '1', `отмена: «${it.soob}», кнопка «${it.kupit}» снова живая, покупки нет`);
  await p.click('#menu [data-mg="vosst"]'); await p.waitForFunction(() => /не найдено/.test((document.querySelector('#menu .mgsoob') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => {}); const v = await chitat(p);
  nado(/Покупок не найдено/.test(v.soob) && v.zovy.includes('restore') && v.kl !== '1', `«Восстановить покупки», покупки нет: «${v.soob}»`);
  await p.click('#menu [data-mg="nazad"]'); await p.waitForTimeout(600); const z = await nazhat(p); nado(!sud(z).length, 'после отмены замок остался: «Играть» снова открывает окно'); await p.zakryt(); }
{ const p = await otkryt({ app: 1, zamok: 1, blok: B7, vosst: 1 }); await nazhat(p); await p.click('#menu [data-mg="vosst"]'); await p.waitForFunction(() => document.querySelector('#menu .mgda') || (document.querySelector('#menu .mgsoob') || {}).textContent, null, { timeout: 15000 }).catch(() => {}); const v = await chitat(p);
  nado(/Куплено/.test(v.da) && v.gotovo === 'Готово' && v.kl === '1', `«Восстановить покупки», покупка нашлась: «${v.da}», «${v.gotovo}», neon_pohod = ${v.kl}`); await p.zakryt(); }

console.log('д) граница бесплатного');
for (const [ime, bl, zap] of [['блок 6 уровень 5', blok(6, 4), 0], ['страж сектора 2', blok(7, 0, 2, { faza: 0 }), 0], ['страж сектора 3', blok(10, 0, 3, { faza: 0 }), 1], ['блок 15', blok(15, 2), 1], ['пройденный поход {blok:16, boss:0}', blok(16, 0), 0]]) {
  const p = await otkryt({ app: 1, zamok: 1, blok: bl, zv: bl.blok === 16 ? vse(15) : null }); const est = await p.evaluate(() => !!document.querySelector('#menu [data-m="dalshe"]'));
  if (!est) { const k = await p.evaluate(() => [...document.querySelectorAll('#menu button')].map(e => e.dataset.m).filter(Boolean).join(',')); nado(!zap && !(await chitat(p)).kupit, `${ime}: кнопки «Играть» нет (поход пройден, кнопки: ${k}) — окна покупки нет, замка нет`); await p.zakryt(); continue; }
  if (zap) { const a = await nazhat(p); const z = sud(a); nado(!z.length, `${ime}: заперт — окно покупки${z.length ? ' — ' + z.join(', ') : ''}`); }
  else { const da = await igratIIgraet(p); nado(da, `${ime}: играется без окна`); }
  await p.zakryt(); }

console.log('е) победа над стражем 2 → «Дальше»');
{ const p = await otkryt({ app: 1, zamok: 1, blok: blok(7, 0, 2, { faza: 1 }), zv: vse(6) }); await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(1000); await p.mouse.click(195, 500);
  await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.4 && !window.__neon.S.itog, null, { timeout: 20000 }).catch(() => {}); await p.evaluate(() => window.__neon.konec(1, 3));
  await p.waitForSelector('#menu.on.itog [data-m="dalshe"]', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500); const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('neon_blok')));
  const est = await p.evaluate(() => !!document.querySelector('#menu.on [data-m="dalshe"]')); let a = null;
  if (est) a = await nazhat(p); const z = a ? sud(a) : ['нет кнопки «Дальше» после победы'];
  nado(!z.length && sv && sv.blok === 7 && !sv.boss, `страж 2 побеждён (в телефоне блок ${sv && sv.blok}, страж ${sv && sv.boss}): «Дальше» открывает окно покупки, а не партию блока 7${z.length ? ' — ' + z.join(', ') : ''}`); await p.zakryt(); }

console.log('ж) переигровка звезды (perez)');
{ const zv = vse(7); zv['8.1'] = 2; zv['8.2'] = 1; zv['8.3'] = 3; const p = await otkryt({ app: 1, zamok: 1, blok: blok(8, 3), zv }); const vyb = await kas(p, '8.1'); const m = await p.evaluate(() => (document.querySelector('#menu [data-m="perez"]') || {}).innerText || '');
  let a = null; if (vyb && m) a = await nazhat(p, '#menu [data-m="perez"]'); const z = a ? sud(a) : ['звезда 8.1 не выбралась'];
  nado(!z.length, `переигровка звезды 8.1 (сектор 3, поход не куплен; кнопка «${m.trim()}»): окно покупки${z.length ? ' — ' + z.join(', ') : ''}`); await p.zakryt(); }
{ const zv = { '1.1': 2, '1.2': 2, '1.3': 2, '1.4': 2, '1.5': 2, '2.1': 2, '2.2': 2 }; const p = await otkryt({ app: 1, zamok: 1, blok: blok(2, 2), zv }); const vyb = await kas(p, '2.1'); const m = await p.evaluate(() => !!document.querySelector('#menu [data-m="perez"]'));
  let da = false; if (vyb && m) { await p.click('#menu [data-m="perez"]'); da = await igraet(p) && !(await chitat(p)).kupit; } nado(vyb && m && da, `переигровка звезды 2.1 (сектор 1) при замке: партия идёт (звезда выбрана ${vyb}, кнопка ${m})`); await p.zakryt(); }

console.log('з) «Вдвоём» и вызов дня при замке');
{ const p = await otkryt({ app: 1, zamok: 1, blok: B7 }); await p.click('#menu [data-m="drug"]'); await p.waitForTimeout(900); const d = await p.evaluate(() => ({ drug: !!document.querySelector('#menu.on.drug .shtorka'), h: ((document.querySelector('#menu .shtorka h1') || {}).innerText || ''), mg: !!document.querySelector('#menu [data-mg]') }));
  nado(d.drug && !d.mg && d.h !== 'Полный поход', `«Вдвоём» при замке открывается («${d.h}»), окна покупки нет`); await p.zakryt(); }
{ const p = await otkryt({ app: 1, zamok: 1, blok: B7 }); const naEkrane = await p.evaluate(() => !!document.querySelector('#menu [data-m="vyzov"]'));
  if (naEkrane) await p.click('#menu [data-m="vyzov"]'); else await p.evaluate(() => { const m = document.getElementById('menu'); m.insertAdjacentHTML('beforeend', '<button data-m="vyzov" id="vzT" style="position:fixed;left:0;top:0;width:60px;height:60px;z-index:999">v</button>'); m.querySelector('#vzT').click(); }); /* вставка и касание одним шагом: меню перерисовывается и стирает чужую кнопку */ const da = await igraet(p), s = await chitat(p); pasp.vyzov = naEkrane ? 'кнопкой на экране' : 'подставленной кнопкой (на экране кнопки нет)';
  nado(da && !s.kupit, `вызов дня (${pasp.vyzov}) при замке начинает партию, окна покупки нет`);
  // после вызова дня «Карта» → «Играть»: novaya() без слова играет блок из телефона — тут тоже замок (раньше пропускало: tren после вызова дня)
  await p.mouse.click(195, 500); await p.waitForFunction(() => window.__neon.S.t > 0.4, null, { timeout: 15000 }).catch(() => {}); await p.evaluate(() => window.__neon.konec(2)); await p.waitForSelector('#konec.on #vmenu', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  await p.click('#konec #vmenu', { force: true }); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(800);
  const a = await nazhat(p); const z = sud(a); nado(!z.length, `после вызова дня: «Карта» → «Играть» на блоке 7 открывает окно покупки, а не партию${z.length ? ' — ' + z.join(', ') + ' (блок партии ' + JSON.stringify(await p.evaluate(() => window.__neon.blk)) + ')' : ''}`); await p.zakryt(); }

console.log('и) настройки: строка, «Назад», покупка, сброс');
{ const p = await otkryt({ app: 1, zamok: 1, blok: B7 }); const st = await stroka(p); await p.click('#menu [data-m="kupit_pohod"]'); await p.waitForSelector('#menu [data-mg="kupit"]', { timeout: 10000 }); const a = await chitat(p); a.t1 = a.t;
  nado(st === 'Полный поход — ' + CENA && !sud(a).length, `в настройках «${st}» ведёт в окно «${a.h}»${sud(a).length ? ' — ' + sud(a).join(', ') : ''}`);
  await p.click('#menu [data-mg="nazad"]'); const nz = await p.waitForSelector('#menu [data-m="yazyk"]', { timeout: 5000 }).then(() => true, () => false); nado(nz, '«Назад» из окна возвращает в настройки');
  await p.click('#menu [data-m="kupit_pohod"]'); await p.waitForSelector('#menu [data-mg="kupit"]'); await p.click('#menu [data-mg="kupit"]'); await p.waitForSelector('#menu .mgda', { timeout: 15000 }).catch(() => {}); await p.click('#menu .gl[data-mg="nazad"]'); await p.waitForSelector('#menu [data-m="kupit_pohod"]', { timeout: 5000 }).catch(() => {});
  const st2 = await p.evaluate(() => ((document.querySelector('#menu [data-m="kupit_pohod"]') || {}).innerText || '').trim().split('\n')[0]); nado(st2 === 'Полный поход — куплен', `после покупки в настройках «${st2}»`);
  await p.click('#menu [data-m="sbros"]'); await p.waitForTimeout(300); await p.click('#menu [data-m="sbros"]'); await p.waitForTimeout(1200);
  const po = await p.evaluate(() => ({ kl: localStorage.getItem('neon_pohod'), blok: JSON.parse(localStorage.getItem('neon_blok') || 'null') })); await p.reload(); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); await p.waitForTimeout(800);
  const po2 = await p.evaluate(() => localStorage.getItem('neon_pohod')); nado(po.kl === '1' && po2 === '1', `«Сброс прогресса» покупку не стёр (neon_pohod = ${po.kl}, после перезагрузки ${po2}; блок после сброса ${po.blok ? po.blok.blok : 'нет'})`); await p.zakryt(); }

console.log('к) вид окна: русский и английский, 390×844 и 375×667');
const geom = p => p.evaluate(() => { const W = innerWidth, H = innerHeight, sh = document.querySelector('#menu .shtorka') || document.getElementById('menu'), r = sh.getBoundingClientRect(), z = [];
  const vnutri = (e, q) => q.left >= -0.5 && q.right <= W + 0.5 && q.top >= -0.5 && q.bottom <= H + 0.5 && q.left >= r.left - 0.5 && q.right <= r.right + 0.5;
  const kn = [...sh.querySelectorAll('button[data-mg]')].map(e => { const q = e.getBoundingClientRect(); if (q.height < 44) z.push(`кнопка «${e.innerText}» ${Math.round(q.height)} pt`); if (!vnutri(e, q)) z.push(`кнопка «${e.innerText}» за краем`); if (e.scrollWidth > e.clientWidth + 1) z.push(`текст кнопки «${e.innerText}» не влез`); return Math.round(q.height); });
  for (const e of sh.querySelectorAll('h1, p')) { const q = e.getBoundingClientRect(); if (q.height && !vnutri(e, q)) z.push(`текст «${e.innerText.slice(0, 30)}» за краем`); if (e.scrollWidth > e.clientWidth + 1) z.push(`текст «${e.innerText.slice(0, 30)}» шире строки`); }
  if (document.documentElement.scrollWidth > W) z.push('страница шире экрана'); return { z, kn, shtorka: sh.classList.contains('shtorka') }; });
for (const [yaz, w, h, dsf, kadr] of [['ru', 390, 844, 2, 'pohod_okno_390.png'], ['ru', 375, 667, 1, 'pohod_okno_375.png'], ['en', 390, 844, 1, ''], ['en', 375, 667, 1, '']]) {
  const p = await otkryt({ app: 1, zamok: 1, blok: B7, yazyk: yaz, w, h, dsf }); const a = await nazhat(p); const z = sud(a, yaz); await p.waitForTimeout(500); const g = await geom(p);
  if (kadr) await p.screenshot({ path: OUT + kadr });
  nado(!z.length && !g.z.length && g.kn.length === 3, `${yaz} ${w}×${h}: «${a.h}», «${a.kupit}», кнопки ${g.kn.join('/')} pt, всё в окне${z.concat(g.z).length ? ' — ' + z.concat(g.z).join(', ') : ''}${kadr ? ' → out/' + kadr : ''}`);
  if (yaz === 'en') pasp.en = `${a.h} · ${a.kupit}`; await p.zakryt(); }

console.log('л) самопроверка судьи');
{ const plohoeIgra = { ...OKNO, menuOn: false }, bezNazad = { ...OKNO, nazad: '' }, vremya = { ...OKNO, t1: OKNO.t + 1 };
  nado(!sud(OKNO).length && sud(plohoeIgra).length > 0 && sud(bezNazad).length > 0 && sud(vremya).length > 0, `судья бракует: партия началась (${sud(plohoeIgra).join(', ')}), нет «Назад» (${sud(bezNazad).join(', ')}), время идёт (${sud(vremya).join(', ')})`);
  const g = await (async () => { const p = await otkryt({ app: 1, zamok: 1, blok: B7, w: 375, h: 667 }); await nazhat(p); await p.evaluate(() => { const k = document.querySelector('#menu [data-mg="kupit"]'); k.style.height = '30px'; k.style.minHeight = '0'; k.style.whiteSpace = 'nowrap'; k.style.width = '900px'; }); const r = await geom(p); await p.zakryt(); return r; })();
  nado(g.z.length >= 2, `самопроверка вида: кнопка 30 pt шириной 900 бракуется (${g.z.join(', ')})`); }

nado(!oshibki.length, `ошибок скрипта на страницах нет${oshibki.length ? ': ' + [...new Set(oshibki)].join(' | ') : ''}`);
await b.close();
console.log(`ПАСПОРТ: заказано замеров ${zamerov} (браузер, замок выкл, окно, покупка/отмена/восстановление, граница 5 мест, страж 2, переигровка 2, вдвоём, вызов дня, настройки, вид 4 окна, самопроверка); вышло окно «${OKNO && OKNO.h}» с кнопкой «${pasp.v}», английское «${pasp.en}», вызов дня проверен ${pasp.vyzov}; провалов ${plokho.length}, ошибок скрипта ${oshibki.length}`);
if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
console.log('test_pohod: ok');
