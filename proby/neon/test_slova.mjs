// test_slova: захват без слов (галочка bezslov). Над планетой при захвате и сшибке не всплывают «Твоя!», «Отняли!», «Смяли!»,
// «Тебя смяли!», «Вничью!», «Разбежались!»: о захвате говорят вспышка, кольцо и звук. Окно iPhone 390×844, узел 4, робот тянет
// пальцем 25 секунд и сам берёт планеты. Самопроверка: с выключенной галочкой слова всплывают, и тест обязан это увидеть.
// Запуск: node proby/neon/test_slova.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + '?skorost=2&seed=5';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const SLOVA = /[A-Za-zА-Яа-яЁё]/; // с 05.12 (проверка по блокам: «БАБАХ!», «ОТКРЫТ!» обрезано) на поле никаких слов, только числа вроде «+15»
async function partiya(bezslov) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(v => { if (sessionStorage.getItem('pr')) return; sessionStorage.setItem('pr', 1);
    localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 4, podryad: 0, shchit: false, rekord: 4 })); localStorage.setItem('neon_opyty', JSON.stringify({ bezslov: v ? 'vkl' : 'vykl' })); }, bezslov);
  await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.__slova = []; new MutationObserver(m => { for (const r of m) for (const u of r.addedNodes) if (u.classList && u.classList.contains('vsplyv')) window.__slova.push(u.textContent); }).observe(document.getElementById('metki'), { childList: true }); });
  const t0 = Date.now(); let moih = 0;
  while (Date.now() - t0 < 25000) {
    const r = await p.evaluate(() => { const { S, vPx } = window.__neon; if (S.itog) return null; const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 3); if (!moi.length) return {};
      const c = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, s: c.n + Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) * 3 })).sort((a, q) => a.s - q.s)[0]; if (!c) return null;
      const iz = moi.sort((a, q) => q.n - a.n)[0]; return { a: vPx(iz.x, iz.y), b: vPx(c.c.x, c.c.y) }; });
    if (!r) break; if (r.a) { await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 5 }); await p.mouse.up(); }
    await p.waitForTimeout(400);
  }
  moih = await p.evaluate(() => window.__otlov.spisok().filter(e => /^захват .* цвет 1/.test(e[1] + ' ' + e[2])).length);
  const slova = await p.evaluate(() => window.__slova), vkl = await p.evaluate(() => !!window.__neon.vkl.bezslov); await ctx.close();
  return { slova, plohie: slova.filter(s => SLOVA.test(s)), moih, vkl, osh };
}
const a = await partiya(true);
nado(a.vkl, 'галочка «Захват без слов» включена по умолчанию в этой партии');
nado(a.moih >= 3, `робот сам взял планеты (захватов в журнале ${a.moih})`);
nado(!a.plohie.length, `при захвате и сшибке слов нет (всплыло ${a.slova.length}: ${a.slova.join(' | ') || '—'})`);
nado(!a.osh.length, 'ошибок скрипта нет ' + a.osh.join(' | '));
const s = await partiya(false);
nado(s.plohie.length > 0, `самопроверка: с выключенной галочкой слова всплывают (${s.plohie.length}: ${s.plohie.slice(0, 4).join(' | ')})`);
console.log(`паспорт: заказано 2 партии по 25 с на узле 4 (галочка вкл и выкл), сыграно 2; захватов робота ${a.moih}, всплыло слов ${a.slova.length}, из них при захвате ${a.plohie.length}; в самопроверке ${s.plohie.length}; провалов ${plokho.length}`);
// test_sshibka_vidna (проверка по блокам 05.12, блок 2: «сшибку отрядов почти не видно»): даже мелкая сшибка (1 на 1) даёт два кольца
// (цвета победителя и белое), не меньше sshibka.vid.iskr_min искр и тряску не меньше tryaska_min. Самопроверка: без vid мелкая сшибка — тряска меньше.
{ const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 500); await p.waitForFunction(() => window.__neon.S.t > 1.5, null, { timeout: 20000 });
  const mera = () => p.evaluate(() => new Promise(r => { const N = window.__neon, d = N.S.doma[2], v0 = N.vidSshibki(); N.S.sob.push({ tip: 'sshibka', x: d.x, y: d.y + 1.2, a: 1, b: 1, vlad: 1, proshlo: 0, bolshaya: false });
    requestAnimationFrame(() => requestAnimationFrame(() => { const v = N.vidSshibki(); r({ ...v, kolec: v.kolec - v0.kolec, iskr: v.iskr - v0.iskr }); })); }));
  const V = await p.evaluate(() => window.__neon.P.sshibka && window.__neon.P.sshibka.vid), a = await mera();
  nado(!!V && a.kolec >= 2 && a.iskr >= V.iskr_min * 0.7 && a.tryaska >= V.tryaska_min * 0.8, `мелкая сшибка видна: колец +${a.kolec}, искр +${a.iskr}, тряска ${a.tryaska.toFixed(2)} (нужно 2, ${V && V.iskr_min}, ${V && V.tryaska_min})`);
  await p.evaluate(() => { window.__neon.P.sshibka.vid = {}; }); await p.waitForTimeout(2500); const s = await mera();
  nado(s.tryaska < a.tryaska * 0.6, `самопроверка: без vid мелкая сшибка трясёт слабее (${s.tryaska.toFixed(2)} против ${a.tryaska.toFixed(2)})`);
  // test_nazvanie_ne_zakryvaet (блок 2): пока тянешь, название планеты сверху экрана и не лежит ни на одной планете ниже строки подсказки
  const r = await p.evaluate(() => { const { S, vPx } = window.__neon, m = S.doma.find(d => d.vlad === 1), c = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((a, q) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(q.x - m.x, q.y - m.y))[0]; return { a: vPx(m.x, m.y), b: vPx(c.x, c.y) }; });
  await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 6 }); await p.waitForTimeout(250);
  const sl = await p.evaluate(() => { const e = document.getElementById('slovo'), q = e.getBoundingClientRect(), { S, vPx } = window.__neon; const pod = S.doma.filter(d => { const [x, y] = vPx(d.x, d.y); return x > q.left - 20 && x < q.right + 20 && y > q.top && y < q.bottom + 8 && y > 130; }); return { vid: getComputedStyle(e).display !== 'none', top: q.top, bottom: q.bottom, pod: pod.length, t: e.textContent }; });
  await p.mouse.up();
  nado(sl.vid && sl.bottom < 130 && !sl.pod, `пока тянешь, название «${sl.t}» сверху (низ ${Math.round(sl.bottom)} точек) и не закрывает планеты (${sl.pod})`);
  await p.context().close(); }
// test_plashka_vdvoem (проверка по блокам 05.12, блок 5): плашка вдвоём (#onl) — «Друг вылетел», «Друг не вернулся» и все строки «Вдвоём» —
// целиком в экране iPhone 390 и 375 точек, не обрезана по краям. Самопроверка: та же плашка в одну строку (nowrap) с длинной строкой вылезает.
for (const w of [390, 375]) { const p = await (await b.newContext({ viewport: { width: w, height: 760 } })).newPage(); await p.goto(URL0); await p.waitForFunction(() => window.__neon, null, { timeout: 20000 });
  const r = await p.evaluate(() => { const T = window.__neon.D.tekst.vdvoem, e = document.getElementById('onl'), plohie = [];
    const mera = t => { e.textContent = t; e.classList.add('on'); const q = e.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth; };
    for (const k in T) if (k !== '_' && typeof T[k] === 'string' && T[k].length < 120 && !mera(T[k])) plohie.push(k);
    document.body.classList.add('onl'); mera(T.vyletel); if (getComputedStyle(document.getElementById('pole')).filter === 'none') plohie.push('поле не замерло под плашкой'); document.body.classList.remove('onl'); // друга нет — поле размыто, плашка по центру
    e.innerHTML = `<p>${T.ne_vernulsya}</p><button class="gl" data-m="d_pobeda">${T.zabrat}</button>`; e.classList.add('on', 'knopka'); { const q = e.querySelector('button').getBoundingClientRect(); if (q.height < 44 || q.right > innerWidth || getComputedStyle(e).pointerEvents === 'none') plohie.push('кнопка «Забрать победу» на плашке мельче 44 точек или не нажимается'); } e.classList.remove('knopka');
    e.style.whiteSpace = 'nowrap'; e.style.maxWidth = 'none'; const lomano = !mera('⏸ Друг вылетел — пауза. Он вернётся по той же ссылке'); e.style.whiteSpace = e.style.maxWidth = ''; e.classList.remove('on'); return { plohie, lomano, n: Object.keys(T).length }; });
  nado(!r.plohie.length, `${w} точек: плашка вдвоём в экране (строк ${r.n}${r.plohie.length ? ', вылезают: ' + r.plohie.join(', ') : ''})`);
  nado(r.lomano, `${w} точек: самопроверка — плашка в одну строку с длинной строкой вылезает за край`); await p.context().close(); }
// test_anglijskij (Неон 136): телефон не на русском — игра по-английски (en.json), в меню и настройках нет русских слов, кнопка «Вдвоём»
// в углу не налезает на счёт звёзд и стоит в экране 375 точек, строки «Вдвоём» целиком в экране; строка «Язык» в настройках меняет язык
// и запоминает выбор. Самопроверка: в русском браузере тот же замер находит русские слова.
{ const okno = async locale => { const p = await (await b.newContext({ viewport: { width: 375, height: 667 }, locale })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message)); await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }); await p.waitForTimeout(600); p.osh = osh; return p; };
  const zamer = p => p.evaluate(() => { const ru = e => /[А-Яа-яЁё]/.test(e.innerText.replace(document.querySelector('.yaz') ? document.querySelector('.yaz').innerText : '\n', '')), q = s => document.querySelector(s).getBoundingClientRect(), d = q('#menu [data-m="drug"]'), s = q('#menu .schet'), T = window.__neon.D.tekst.vdvoem, e = document.getElementById('onl');
    const vylezlo = Object.keys(T).filter(k => { if (k === '_' || T[k].length >= 120) return false; e.textContent = T[k]; e.classList.add('on'); const r = e.getBoundingClientRect(); e.classList.remove('on'); e.textContent = ''; return r.left < 0 || r.right > innerWidth; });
    return { igrat: document.querySelector('#menu [data-m="dalshe"]').textContent, ru: ru(document.getElementById('menu')), ugol: d.right <= innerWidth && d.left >= s.right && d.height >= 44, vylezlo, lang: document.documentElement.lang, zag: document.title }; });
  const p = await okno('en-US'), a = await zamer(p); await p.click('#menu [data-m="nastr"]'); await p.waitForSelector('#menu [data-m="yazyk"]', { timeout: 10000 }); const nastrRu = await p.evaluate(() => /[А-Яа-яЁё]/.test(document.getElementById('menu').innerText.replace(document.querySelector('.yaz').innerText, '')));
  nado(a.igrat === 'Play' && !a.ru && !nastrRu && a.lang === 'en' && a.zag === 'Neon' && !p.osh.length, `английский браузер: главная кнопка «${a.igrat}», русских слов в меню и настройках нет, ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`);
  nado(a.ugol && !a.vylezlo.length, `английский, 375 точек: «Play with a friend» в углу не налезает на счёт и в экране, строки «Вдвоём» в экране${a.vylezlo.length ? ', вылезают: ' + a.vylezlo.join(', ') : ''}`);
  await Promise.all([p.waitForNavigation(), p.click('#menu [data-m="yazyk"]')]); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); await p.waitForTimeout(600);
  const vn = await p.evaluate(() => { const y = document.querySelector('#menu.on [data-m="yazyk"]'); return { nastr: !!y, t: y ? y.querySelector('span').textContent : '' }; }); nado(vn.nastr && vn.t === 'Язык', `после смены языка игра открылась снова в настройках, уже по-русски («${vn.t || 'настроек нет'}»)`);
  await p.reload(); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }); await p.waitForTimeout(600); /* второй запуск — снова главный экран: пометка «в настройки» одноразовая */ const c = await zamer(p), vybor = await p.evaluate(() => localStorage.getItem('neon_yazyk'));
  nado(c.igrat === 'Играть' && c.lang === 'ru' && vybor === '"ru"', `строка «Язык» в настройках: после касания игра по-русски («${c.igrat}»), выбор в телефоне ${vybor}`);
  const r = await okno('ru-RU'), s = await zamer(r); nado(s.igrat === 'Играть' && s.ru && s.ugol, 'самопроверка: в русском браузере игра по-русски, тот же замер находит русские слова'); await p.context().close(); await r.context().close();
  console.log(`паспорт английского: заказано меню и настройки на 375×667 в английском браузере; вышло кнопка «${a.igrat}», русских слов ${a.ru || nastrRu ? 'есть' : 0}, строк «Вдвоём» за краем ${a.vylezlo.length}, смена языка → «${c.igrat}»`); }
// test_dengi (Неон 138): деньги только в приложении App Store. С поддельным window.Capacitor и поддельной рекламой: после 3 поражений подряд
// на уровне блока на экране проигрыша есть «Пропустить уровень ▶ реклама», после просмотра уровень засчитан с 1 ★; реклама запрошена
// неперсонализированной (npa), окно отслеживания не вызвано; сорвалась реклама — кнопка исчезла, уровень тот же; куплено «Без рекламы» —
// пропуск без рекламы; на страже и в обычном браузере кнопки нет. Самопроверка: после 2 поражений кнопки нет.
{ const porazh = async (o) => { const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.osh = []; p.on('pageerror', e => p.osh.push(e.message));
    await p.addInitScript(o => { if (!sessionStorage.getItem('dn')) { sessionStorage.setItem('dn', 1); localStorage.setItem('neon_blok', JSON.stringify(o.blok)); if (o.kupleno) localStorage.setItem('neon_bez_reklamy', '1'); } if (!o.app) return;
      const Z = window.__zovy = [], sl = {}, tovar = { productIdentifier: 'com.fishert2812.neon.bezreklamy' };
      window.Capacitor = { Plugins: { AdMob: { initialize: async q => { Z.push(['initialize', q]); }, requestTrackingAuthorization: async () => { Z.push(['otslezhivanie']); }, addListener: async (n, f) => { sl[n] = f; return { remove() {} }; }, prepareRewardVideoAd: async q => { Z.push(['prepare', q]); return {}; },
        showRewardVideoAd: async () => { Z.push(['show']); if (o.sryv) throw new Error('REWARDED_AD_CANCELLED'); setTimeout(() => sl.onRewardedVideoAdDismissed && sl.onRewardedVideoAdDismissed(), 50); return { type: 'coin', amount: 1 }; } },
        NativePurchases: { getProduct: async () => ({ product: { priceString: '$4.99' } }), getPurchases: async () => ({ purchases: o.kupleno ? [tovar] : [] }), restorePurchases: async () => { Z.push(['restore']); }, purchaseProduct: async q => { Z.push(['kupit', q]); return tovar; } } } }; }, o);
    await p.goto(URL0 + '&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }); await p.waitForTimeout(600);
    const nastr = !o.nastr ? [] : await (async () => { await p.click('#menu [data-m="nastr"]'); await p.waitForSelector('#menu [data-m="yazyk"]', { timeout: 10000 }); const r = await p.evaluate(() => ['kupit', 'vosst', 'obnovit', 'politika'].map(k => (document.querySelector(`#menu [data-m="${k}"]`) || {}).innerText || '')); await p.goto(URL0 + '&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }); await p.waitForTimeout(600); return r; })();
    await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S.t > 0.4 && !window.__neon.S.itog, null, { timeout: 20000 }); await p.evaluate(() => window.__neon.konec(2)); await p.waitForSelector('#konec.on', { timeout: 15000 }); await p.waitForTimeout(500);
    const sost = () => p.evaluate(() => { const e = document.getElementById('propusk'), q = e.getBoundingClientRect(), g = document.getElementById('esche').getBoundingClientRect(); return { vid: getComputedStyle(e).display !== 'none' && q.height >= 44, pod: q.top >= g.bottom && q.bottom <= innerHeight, t: e.textContent, blok: JSON.parse(localStorage.getItem('neon_blok')), zv: JSON.parse(localStorage.getItem('neon_zv_urovni') || '{}'), zovy: window.__zovy || [], karta: !!document.querySelector('#menu.on'), konec: !!document.querySelector('#konec.on') }; });
    const do_ = await sost(); let posle = null; if (do_.vid) { await p.click('#propusk'); await p.waitForTimeout(900); posle = await sost(); } const osh = p.osh; await p.context().close(); return { do: do_, posle, nastr, osh }; };
  const B = (proigr, boss = 0) => boss ? { blok: 4, uroven: 0, proigr, vBloke: proigr, boss, faza: 0 } : { blok: 1, uroven: 1, proigr, vBloke: proigr, boss: 0 };
  const a = await porazh({ app: 1, blok: B(2), nastr: 1 }), zv = a.posle || {}, pr = (zv.zovy || []).find(z => z[0] === 'prepare');
  nado(a.do.vid && a.do.pod && /реклама/.test(a.do.t) && a.do.blok.proigr === 3, `приложение, 3 поражения подряд: под «Ещё раз» кнопка «${a.do.t}»`);
  nado(!!a.posle && zv.blok.uroven === 2 && zv.blok.proigr === 0 && zv.zv['1.2'] === 1 && zv.karta && !zv.konec, `после просмотра уровень 2 засчитан с 1 ★, игра на карте (уровень в телефоне ${zv.blok && zv.blok.uroven + 1}, ★ ${zv.zv && zv.zv['1.2']})`);
  nado(!!pr && pr[1].npa === true && /^ca-app-pub-3940256099942544\//.test(pr[1].adId) && !zv.zovy.some(z => z[0] === 'otslezhivanie'), 'реклама запрошена неперсонализированной (npa) с тестовым идентификатором Google, окно отслеживания не вызвано');
  nado(/\$4\.99/.test(a.nastr[0]) && /Восстановить покупки/.test(a.nastr[1]) && !a.osh.length, `настройки в приложении: «${a.nastr[0].trim()}» (цена из магазина) и «${a.nastr[1].trim()}»; ошибок скрипта нет ${a.osh.join(' | ')}`);
  const s = await porazh({ app: 1, blok: B(2), sryv: 1 }); nado(s.do.vid && !!s.posle && !s.posle.vid && s.posle.blok.uroven === 1 && s.posle.konec && !s.osh.length, 'реклама сорвалась: кнопка исчезла, уровень тот же, экран проигрыша на месте');
  const k = await porazh({ app: 1, blok: B(2), kupleno: 1, nastr: 1 }); nado(k.do.vid && k.do.t === 'Пропустить уровень' && !!k.posle && k.posle.blok.uroven === 2 && !k.posle.zovy.some(z => z[0] === 'show') && /куплено/.test(k.nastr[0]), `куплено «Без рекламы»: кнопка «${k.do.t}» засчитывает уровень без рекламы, в настройках «${k.nastr[0].trim()}»`);
  const st = await porazh({ app: 1, blok: B(2, 1) }); nado(!st.do.vid && st.do.blok.proigr === 3 && st.do.blok.boss === 1, 'страж, 3 поражения подряд: кнопки пропуска нет');
  const br = await porazh({ blok: B(2), nastr: 1 }); nado(!br.do.vid && br.do.blok.proigr === 3 && !br.nastr[0] && !br.nastr[1] && !br.osh.length, 'обычный браузер, 3 поражения подряд: кнопки пропуска нет, в настройках нет покупки и «Восстановить покупки»');
  nado(!a.nastr[2] && /Политика/.test(a.nastr[3]) && !!br.nastr[2] && /Политика/.test(br.nastr[3]), `приложение (Неон 139): строки «Обновить игру» в настройках нет, «Политика конфиденциальности» есть; самопроверка — в браузере «Обновить игру» есть («${br.nastr[2].trim().split('\n')[0]}»)`);
  { const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); await p.goto(URL0.split('?')[0] + 'privacy.html'); const r = await p.evaluate(() => ({ en: !!document.querySelector('#en h1'), ru: !!document.querySelector('#ru h1'), shir: document.documentElement.scrollWidth <= innerWidth, t: document.body.innerText })); await p.context().close();
    nado(r.en && r.ru && r.shir && /AdMob/.test(r.t) && /Apple/.test(r.t), 'страница privacy.html: английский и русский разделы, в ширину телефона 390 точек, названы AdMob и Apple'); }
  const d = await porazh({ app: 1, blok: B(1) }); nado(!d.do.vid && d.do.blok.proigr === 2, 'самопроверка: после 2 поражений подряд кнопки пропуска нет');
  console.log(`паспорт денег: заказано 7 проигрышей (приложение, срыв рекламы, куплено, страж, браузер, 2 поражения); вышло кнопка «${a.do.t}», после просмотра уровень ${zv.blok ? zv.blok.uroven + 1 : '—'} и ★ ${zv.zv ? zv.zv['1.2'] : '—'}, цена «${a.nastr[0].trim()}»`); }
// test_dlya_igroka (ночная проверка 10.12, оценка 7/10): игрок не видит внутреннего. Окно «Сообщить об ошибке» — заголовок, одна строка и кнопки
// на языке игры, без текста отчёта (нет «Галочки», «расклад», «тормоз», кириллицы в английском), подложка непрозрачная; сам отчёт для нас прежний.
// privacy.html: адресов серверов нет, #ru и #en показывают свой язык, «Назад» сверху и внизу ведёт в настройки игры. Ярлык — «Neon» без «Башни».
// В en.json нет слова Node. Самопроверка: те же замеры на нарочно испорченных строках дают красное.
{ const fs = await import('node:fs'), chit = f => fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8');
  const vnutr = (t, en) => [/Галочки/, /расклад/, /тормоз/, /Mozilla|AppleWebKit/, /paste it into the chat|вставь в чат/, ...(en ? [/[А-Яа-яЁё]/] : [])].filter(r => r.test(t)).map(String);
  const okno = async (yaz, set) => { const p = await (await b.newContext({ viewport: { width: 375, height: 667 } })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message)); await p.addInitScript(y => localStorage.setItem('neon_yazyk', JSON.stringify(y)), yaz);
    await p.goto(URL0 + '#nastr'); await p.waitForSelector('#menu.on [data-m="bag"]', { timeout: 20000 }); await p.waitForTimeout(500); const hash = await p.evaluate(() => location.hash); if (set) await p.evaluate(() => { window.__posylka.otchet = async t => { window.__ushlo = t; return true; }; }); /* робот проверки сам не шлёт: отправку подменяем и смотрим, что в неё пришёл весь отчёт */ await p.click('#menu [data-m="bag"]'); await p.waitForSelector('#otlovtekst', { timeout: 20000 });
    const r = await p.evaluate(() => { const e = document.getElementById('otlovtekst'), q = e.getBoundingClientRect(), f = getComputedStyle(e).backgroundColor.match(/[\d.]+/g).map(Number); return { t: e.innerText, kn: [...e.querySelectorAll('button')].map(k => k.textContent), h1: e.querySelector('h1').textContent, ves: q.width >= innerWidth && q.height >= innerHeight, gluho: f.length === 3 || f[3] === 1, polej: e.querySelectorAll('textarea, pre').length, otchet: window.__neon.otchet || '', ushlo: window.__ushlo || '', stroka: document.querySelector('#menu [data-m="bag"]').innerText.trim() }; });
    await p.click('#otlovtekst [data-o="zakr"]'); r.zakryto = await p.evaluate(() => !document.getElementById('otlovtekst')); r.osh = osh; r.hash = hash; await p.context().close(); return r; };
  const en = await okno('en', true), ru = await okno('ru', false);
  nado(en.h1 === 'Report a bug' && /^Thanks! Report sent to the developer$/m.test(en.t) && en.kn.join() === 'Close' && !vnutr(en.t, true).length, `английское окно ошибки (отчёт ушёл сам): «${en.t.replace(/\n+/g, ' | ')}», кнопки: ${en.kn.join(', ')}; внутреннего нет ${vnutr(en.t, true).join(' ')}`);
  nado(ru.h1 === 'Сообщить об ошибке' && ru.kn.join() === 'Скопировать отчёт,Закрыть' && !vnutr(ru.t, false).length, `русское окно ошибки (робот проверки не шлёт — остаётся одна кнопка «Скопировать отчёт»): «${ru.t.replace(/\n+/g, ' | ')}»; внутреннего нет ${vnutr(ru.t, false).join(' ')}`);
  nado(en.ves && en.gluho && ru.gluho && !en.polej && !ru.polej && en.zakryto && ru.zakryto && !en.osh.length && !ru.osh.length, 'окно ошибки на весь экран, подложка непрозрачная, текста отчёта на экране нет, «Закрыть» закрывает, ошибок скрипта нет ' + en.osh.concat(ru.osh).join(' | '));
  nado(/^Отчёт об ошибке · Неон \d+/.test(en.otchet) && /Галочки: /.test(en.otchet) && en.ushlo === en.otchet && en.stroka.split('\n')[0] === 'Report a bug' && en.hash === '', `сам отчёт для нас прежний и целиком ушёл в отправку (шапка, галочки: ${en.otchet.length} знаков); строка настроек после окна снова «${en.stroka.split('\n')[0]}»; адрес #nastr открыл настройки и убран`);
  nado(vnutr(en.otchet, true).length >= 4 && vnutr('Thanks! Спасибо', true).length === 1 && vnutr('тормоз 1839 мс', false).length === 1, 'самопроверка: сам текст отчёта и строка с русской буквой или «тормозом» на месте окна дают красное');
  const priv = chit('privacy.html'), man = chit('manifest.webmanifest'), enj = chit('en.json'), adresa = t => /shiftr|eclipseprojects|почтовый сервис/i.test(t), uzel = t => /\bnodes?\b/i.test(t), bashni = t => /Башни/.test(t);
  nado(!adresa(priv) && !bashni(man) && JSON.parse(man).name === 'Neon' && JSON.parse(man).short_name === 'Neon' && !uzel(enj), 'privacy.html без адресов серверов и «почтового сервиса», ярлык «Neon» без «Башни», в en.json нет слова Node');
  nado(adresa(priv + ' public.cloud.shiftr.io') && adresa('mqtt.eclipseprojects.io') && bashni(man.replace('"Neon"', '"Башни · неон"')) && uzel(enj.replace('Level {n}', 'Node {n}')) && !uzel('nodejs anode'), 'самопроверка: адрес сервера, «Башни» в ярлыке и Node в en.json дают красное');
  const pp = await (await b.newContext({ viewport: { width: 375, height: 667 }, locale: 'en-US' })).newPage(), vid = () => pp.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().height > 0; }, y = v('#ru') ? 'ru' : 'en', n = document.querySelector('#' + y + ' nav'), q = n.getBoundingClientRect(), k = n.querySelector('a').getBoundingClientRect(); return { ru: v('#ru'), en: v('#en'), verh: Math.round(q.top), kn: n.querySelector('a').textContent, h: k.height, href: n.querySelector('a').getAttribute('href'), niz: (document.querySelector('#' + y + ' a.nazad') || {}).textContent, zag: document.title, shir: document.documentElement.scrollWidth <= innerWidth }; });
  await pp.goto(URL0.split('?')[0] + 'privacy.html#ru'); await pp.waitForTimeout(300); const pr = await vid(); await pp.evaluate(() => window.scrollTo(0, 1200)); await pp.waitForTimeout(200); const pr2 = await vid();
  await pp.goto(URL0.split('?')[0] + 'privacy.html#en'); await pp.reload(); await pp.waitForTimeout(300); const pe = await vid();
  nado(pr.ru && !pr.en && pr.kn === '‹ Назад' && pr.niz === '‹ Назад' && pr.h >= 44 && pr.href === './#nastr' && pr2.verh === 0 && pr.shir && /Неон/.test(pr.zag), `privacy.html#ru на 375 точек: только русская часть, «${pr.kn}» сверху (после прокрутки стоит у края: ${pr2.verh}) и внизу, ведёт в настройки (${pr.href})`);
  nado(pe.en && !pe.ru && pe.kn === '‹ Back' && pe.niz === '‹ Back' && pe.shir, `privacy.html#en: только английская часть, «${pe.kn}» сверху и внизу`);
  await Promise.all([pp.waitForNavigation(), pp.click('#en a.nazad')]); await pp.waitForSelector('#menu.on [data-m="politika"]', { timeout: 20000 }); nado(true, '«Back» из политики открывает игру сразу в настройках'); await pp.context().close();
  console.log(`паспорт «для игрока»: заказано 2 окна ошибки (en — отчёт ушёл, ru — не ушёл) и 2 вида политики; вышло «${en.t.replace(/\n+/g, ' | ')}» и «${ru.t.replace(/\n+/g, ' | ')}», политика #ru «${pr.kn}», #en «${pe.kn}»`); }
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
