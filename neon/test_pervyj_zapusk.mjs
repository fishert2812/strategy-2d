// test_pervyj_zapusk: первый запуск приложения (план обёртки design/baza/zarabotok/obertka_pravki.md, п. 10): первый ход ≤ 20 с, без входа и вопросов;
// согласие и оценка — не в первую минуту. Приложение — поддельный window.Capacitor: AdMob, NativePurchases, GameCenter, Haptics пишут каждый вызов
// с временем performance.now() (от начала загрузки страницы) в window.__zovy. Чистый телефон: пустой localStorage, адрес как в приложении — без ?запроса.
// а) время до первого экрана (кнопка ▶ на экране, заставка ушла) и от первого экрана до поля первой партии (меню закрыто, партия идёт); касаний до поля;
//    порог: первый принятый жест на поле не позже porog_ms от начала загрузки, касания входят во время; 390×844 и 375×667, ru и en; 390×844 ru — три раза (разброс);
// б) первый ход настоящим жестом мыши от своей планеты к ближней серой (как test_novichok) — искры пошли;
// в) сценарий первой минуты (?test=1&intro=1 — та же заставка, есть window.__neon.konec): запуск → первая партия → ход → победа → следующий экран → вторая партия
//    → ждём до 60 с от начала загрузки; ни одного вызова, открывающего окно системы или вопрос (ZAPRET); вызов не из списка тихих (TIHIE) — тоже провал;
// г) на первом экране и на поле первой партии: нет полей ввода, окна входа (слова «войти/пароль/sign in»), окна покупки (#menu [data-mg]), плашки обновления #novver,
//    кнопку ▶ и точку жеста ничто не закрывает (elementFromPoint);
// д) плагины молчат (каждый метод не отвечает никогда) — поле и первый ход за тот же порог;
// е) самопроверка: судья бракует consent на 5-й секунде, время до поля 25 с, input на экране; хорошую запись пропускает.
// Кадр первого экрана приложения на чистом телефоне: out/pervyj_zapusk.png (390×844, ×2). Ошибки скрипта на страницах — провал.
// Запуск: node proby/neon/test_pervyj_zapusk.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const ADR = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const OUT = new URL('../../out/', import.meta.url).pathname;
const POROG = 20000, MINUTA = 60000;
const ZAPRET = ['AdMob.requestConsentInfo', 'AdMob.showConsentForm', 'AdMob.showPrivacyOptionsForm', 'AdMob.prepareRewardVideoAd', 'AdMob.showRewardVideoAd', 'AdMob.requestTrackingAuthorization',
  'NativePurchases.purchaseProduct', 'NativePurchases.restorePurchases', 'GameCenter.pokazat'];
// тихие: окна не открывают. otpravit — число звёзд в таблицу Game Center без окна; addListener/removeAllListeners — подписка, окна нет.
const TIHIE = /^(NativePurchases\.(getProduct|getPurchases)|GameCenter\.(vojti|otpravit)|Haptics\.\w+|AdMob\.(initialize|addListener|removeAllListeners))$/;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], oshibki = []; let zamerov = 0;
const nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const s = ms => (ms / 1000).toFixed(1);

// Поддельный Capacitor и часы страницы. o.molchit — каждый метод не отвечает никогда.
function podmena(o) {
  const Z = window.__zovy = [], T = window.__t = { kas: [] };
  const otvet = { 'AdMob.requestConsentInfo': { canRequestAds: true, isConsentFormAvailable: false, privacyOptionsRequirementStatus: 'NOT_REQUIRED' },
    'NativePurchases.getProduct': { product: { priceString: '$3.99' } }, 'NativePurchases.getPurchases': { purchases: [] }, 'GameCenter.vojti': { voshel: true, imya: 'Proba' } };
  const plagin = imya => new Proxy({}, { get(_, m) { if (typeof m !== 'string' || m === 'then' || m === 'toJSON') return undefined;
    return (...a) => { const k = imya + '.' + m; Z.push({ k, t: Math.round(performance.now()) }); if (o.molchit) return new Promise(() => {}); return Promise.resolve(k.endsWith('addListener') ? { remove() {} } : otvet[k] || {}); }; } });
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { AdMob: plagin('AdMob'), NativePurchases: plagin('NativePurchases'), GameCenter: plagin('GameCenter'), Haptics: plagin('Haptics') } };
  for (const e of ['pointerdown', 'touchstart']) addEventListener(e, () => T.kas.push(Math.round(performance.now())), true);
  const vid = el => { if (!el) return false; const q = el.getBoundingClientRect(), c = getComputedStyle(el); return q.width > 0 && q.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  T.vid = vid;
  setInterval(() => { const n = window.__neon, z = document.querySelector('#zagruzka'), t = Math.round(performance.now());
    if (T.ekran == null && n && !vid(z) && vid(document.querySelector('#menu.on [data-m="dalshe"]'))) T.ekran = t;
    if (T.pole == null && n && n.S && !document.querySelector('#menu.on') && !n.S.itog && n.S.t > 0) { T.pole = t; if (T.ekran == null) T.ekran = t; } }, 20);
}
// Что на экране: поля ввода, окно входа, окно покупки, плашка обновления, кто стоит в точке (x, y).
const osmotr = (p, x, y) => p.evaluate(([x, y]) => { const vid = window.__t.vid, vse = s => [...document.querySelectorAll(s)].filter(vid);
  const vvod = vse('input, textarea, select, [contenteditable="true"], dialog[open]').map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : ''));
  const slova = vse('button, h1, h2, p, label, a').map(e => e.innerText).join(' '), vhod = (slova.match(/войти|вход в|пароль|логин|sign ?in|log ?in|password|e-?mail/i) || [''])[0];
  const pokupka = vse('#menu [data-mg]').length, novver = vse('#novver').length, v = document.elementFromPoint(x, y);
  const kn = document.querySelector('#menu.on [data-m="dalshe"]');
  return { kn: kn ? kn.innerText.trim() : '', vvod, vhod, pokupka, novver, tochka: v ? v.tagName.toLowerCase() + (v.id ? '#' + v.id : '') + (v.dataset && v.dataset.m ? '[' + v.dataset.m + ']' : '') : '', tochkaKn: !!(v && v.closest && v.closest('[data-m="dalshe"]')), tochkaPole: !!(v && v.tagName === 'CANVAS') }; }, [x, y]);
// Жест как в test_novichok: от своей планеты к ближней ничьей; t — время страницы в миг касания.
async function hod(p) { const r = await p.evaluate(() => { const { S, vPx } = window.__neon, a = S.doma.find(d => d.vlad === 1), c = S.doma.filter(d => d.vlad === 0).sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y))[0]; return { a: vPx(a.x, a.y), b: vPx(c.x, c.y) }; });
  const ekr = await osmotr(p, ...r.a), n0 = await p.evaluate(() => window.__t.kas.length);
  await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 6 }); await p.mouse.up();
  const poshli = await p.waitForFunction(() => { const S = window.__neon.S; return S.poslano || S.voiny.some(w => w.vlad === 1); }, null, { timeout: 3000, polling: 30 }).then(() => true, () => false);
  const t = await p.evaluate(n0 => window.__t.kas[n0], n0); return { poshli, t, ekr }; }

// Один чистый запуск. o: { w, h, dsf, yaz, molchit, q (запрос адреса), minuta (сценарий первой минуты), kadr (имя файла) }
async function zapusk(o) {
  const ctx = await b.newContext({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dsf || 1, hasTouch: true, isMobile: true, locale: o.yaz === 'en' ? 'en-US' : 'ru-RU', serviceWorkers: 'block' /* Playwright 1.56 (CI) */ });
  await ctx.addInitScript(podmena, { molchit: !!o.molchit });
  const p = await ctx.newPage(), r = { o, osh: [], kas: 0 }; p.on('pageerror', e => { r.osh.push(e.message); oshibki.push(e.message); });
  try {
    await p.goto(ADR + (o.q || ''), { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__t.ekran != null, null, { timeout: 40000, polling: 20 });
    let ekr0 = null;
    for (let i = 0; i < 4; i++) { // касания до поля: ▶ на первом экране, пока поле не пошло
      if (await p.evaluate(() => window.__t.pole != null)) break;
      const kn = await p.$('#menu.on [data-m="dalshe"]'); const q = kn && await kn.boundingBox();
      if (!q) { await p.waitForTimeout(100); continue; }
      const x = q.x + q.width / 2, y = q.y + q.height / 2;
      if (!ekr0) { if (o.kadr) { await p.waitForTimeout(3600); /* заставка карты (galaktika.js: 0,7 с + kam_ms + 0,5 с + vniz_ms) кончилась */ await p.screenshot({ path: OUT + o.kadr }); } ekr0 = await osmotr(p, x, y); }
      await p.touchscreen.tap(x, y); r.kas++;
      await p.waitForFunction(() => window.__t.pole != null, null, { timeout: 5000, polling: 20 }).catch(() => {});
    }
    await p.waitForFunction(() => window.__t.pole != null, null, { timeout: 30000, polling: 20 });
    r.ekr = ekr0 || { vvod: [], vhod: '', pokupka: 0, novver: 0, tochkaKn: true, tochka: '(поле сразу)' };
    const h = await hod(p); r.poshli = h.poshli; r.tHod = h.t; r.pole = h.ekr;
    if (o.minuta) { // победа → следующий экран → вторая партия → до 60 с
      await p.waitForFunction(() => window.__neon.S.t > 1, null, { timeout: 20000 }); await p.evaluate(() => window.__neon.konec(1, 3));
      await p.waitForFunction(() => document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 30000 }); await p.waitForTimeout(1500);
      r.tPobeda = await p.evaluate(() => Math.round(performance.now()));
      const kn = await p.$('#menu.on [data-m="dalshe"]'), q = await kn.boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2);
      r.vtoraya = await p.waitForFunction(() => { const S = window.__neon.S; return !document.querySelector('#menu.on') && !S.itog && S.t > 0.5; }, null, { timeout: 20000 }).then(() => true, () => false);
      r.tVtoraya = await p.evaluate(() => Math.round(performance.now()));
      const ost = MINUTA + 300 - r.tVtoraya; if (ost > 0) await p.waitForTimeout(ost);
    }
    Object.assign(r, await p.evaluate(() => ({ zovy: window.__zovy.slice(), tEkran: window.__t.ekran, tPole: window.__t.pole, konec: Math.round(performance.now()), nav: (performance.getEntriesByType('navigation')[0] || {}).type })));
  } catch (e) { r.slom = e.message.split('\n')[0]; Object.assign(r, await p.evaluate(() => ({ zovy: window.__zovy || [], tEkran: window.__t && window.__t.ekran, tPole: window.__t && window.__t.pole })).catch(() => ({ zovy: [] }))); }
  await ctx.close(); return r;
}

// Судья: список нарушений записи. Окно вызовов — первая минута (или сколько шёл запуск). Порог времени — кроме запуска с кадром (там пауза и снимок до касания ▶).
function sud(r) { const z = [];
  if (r.slom) z.push('запуск сломался: ' + r.slom);
  for (const c of r.zovy || []) { if (c.t > MINUTA) continue; if (ZAPRET.includes(c.k)) z.push(`${c.k} на ${s(c.t)} с`); else if (!TIHIE.test(c.k)) z.push(`неизвестный вызов ${c.k} на ${s(c.t)} с`); }
  if (!r.o.kadr && !(r.tHod <= POROG)) z.push(`первый ход на ${r.tHod == null ? '—' : s(r.tHod)} с, порог ${s(POROG)} с`);
  if (!r.poshli) z.push('первый жест не дал искр');
  for (const [gde, e] of [['первый экран', r.ekr], ['поле', r.pole]]) { if (!e) { z.push(gde + ': не осмотрен'); continue; }
    if (e.vvod.length) z.push(`${gde}: поле ввода ${e.vvod.join(',')}`); if (e.vhod) z.push(`${gde}: окно входа («${e.vhod}»)`); if (e.pokupka) z.push(`${gde}: окно покупки`); if (e.novver) z.push(`${gde}: плашка обновления`);
    if (gde === 'первый экран' && !e.tochkaKn) z.push(`первый экран: ▶ закрыт (${e.tochka})`); if (gde === 'поле' && !e.tochkaPole) z.push(`поле: точку жеста закрывает ${e.tochka}`); }
  if (r.osh && r.osh.length) z.push('ошибки скрипта: ' + r.osh.join(' | '));
  return z; }
const opis = r => `${r.o.w}×${r.o.h} ${r.o.yaz}${r.o.molchit ? ', плагины молчат' : ''}`;
const vremya = r => `экран ${s(r.tEkran)} с + до поля ${s(r.tPole - r.tEkran)} с (касаний ${r.kas}), ход принят на ${s(r.tHod)} с; кнопка «${r.ekr ? r.ekr.kn : ''}»`;

console.log('а, б, г) чистый телефон в приложении: время до первого хода, первый жест, что на экране');
const ZAP = [];
for (const o of [{ w: 390, h: 844, yaz: 'ru' }, { w: 390, h: 844, yaz: 'ru' }, { w: 390, h: 844, yaz: 'ru' }, { w: 375, h: 667, yaz: 'ru' }, { w: 390, h: 844, yaz: 'en' }, { w: 375, h: 667, yaz: 'en' }]) {
  const r = await zapusk(o), z = sud(r); ZAP.push(r); if (o.yaz === 'en' && r.ekr && r.ekr.kn === ZAP[0].ekr.kn) z.push(`язык не сменился: кнопка «${r.ekr.kn}»`);
  nado(!z.length, `${opis(r)}: ${vremya(r)}; искры пошли ${r.poshli}; вызовы: ${(r.zovy || []).map(c => c.k.split('.')[1] + '@' + s(c.t)).join(' ') || 'нет'}${z.length ? ' — ' + z.join('; ') : ''}`); }
console.log('д) плагины молчат');
const M = await zapusk({ w: 390, h: 844, yaz: 'ru', molchit: 1 }), zm = sud(M);
nado(!zm.length, `${opis(M)}: ${vremya(M)}; искры пошли ${M.poshli}${zm.length ? ' — ' + zm.join('; ') : ''}`);
console.log('в) первая минута: запуск → партия → победа → следующий экран → вторая партия');
const V = await zapusk({ w: 390, h: 844, dsf: 2, yaz: 'ru', q: '?test=1&intro=1', minuta: 1, kadr: 'pervyj_zapusk.png' }), zv = sud(V);
nado(!zv.length && V.vtoraya && V.konec >= MINUTA && V.nav === 'navigate', `${opis(V)}: победа ▶ на ${s(V.tPobeda)} с, вторая партия идёт (${V.vtoraya}) на ${s(V.tVtoraya)} с, замер до ${s(V.konec)} с без перезагрузки (${V.nav}); вызовы за минуту: ${(V.zovy || []).map(c => c.k + '@' + s(c.t)).join(' ') || 'нет'}${zv.length ? ' — ' + zv.join('; ') : ''}; кадр → out/pervyj_zapusk.png`);

console.log('е) самопроверка судьи');
{ const hor = ZAP[0], plohie = [['consent на 5-й секунде', { ...hor, zovy: [...hor.zovy, { k: 'AdMob.requestConsentInfo', t: 5000 }] }], ['время до поля 25 с', { ...hor, tHod: 25000 }],
    ['input на экране', { ...hor, ekr: { ...hor.ekr, vvod: ['input'] } }], ['оценка/неизвестный вызов', { ...hor, zovy: [...hor.zovy, { k: 'RateApp.requestReview', t: 30000 }] }], ['жест без искр', { ...hor, poshli: false }]];
  const ot = plohie.map(([n, r]) => [n, sud(r)]);
  nado(!sud(hor).length && ot.every(([, z]) => z.length), `судья пропускает хорошую запись и бракует: ${ot.map(([n, z]) => `${n} → «${z[0] || 'НЕ ЗАМЕТИЛ'}»`).join('; ')}`); }

nado(!oshibki.length, `ошибок скрипта на страницах нет${oshibki.length ? ': ' + [...new Set(oshibki)].join(' | ') : ''}`);
await b.close();
const tri = ZAP.slice(0, 3), mm = f => { const v = tri.map(f).filter(x => x != null); return `${s(Math.min(...v))}–${s(Math.max(...v))}`; }, vse = [...ZAP, M, V].filter(r => r.tHod != null), hudsh = Math.max(...vse.filter(r => r !== V).map(r => r.tHod));
const tihie = [...new Set([...ZAP, V].flatMap(r => (r.zovy || []).map(c => c.k)))].map(k => { const t = [...ZAP, V].flatMap(r => (r.zovy || []).filter(c => c.k === k).map(c => c.t)); return `${k} (первый на ${s(Math.min(...t))} с, всего ${t.length})`; });
console.log(`ПАСПОРТ: адрес как в приложении (без запроса), чистый localStorage, поддельный Capacitor; 390×844 ru ×3 — экран ${mm(r => r.tEkran)} с, от экрана до поля ${mm(r => r.tPole - r.tEkran)} с, ход принят ${mm(r => r.tHod)} с; `
  + ZAP.slice(3).map(r => `${opis(r)} — ${s(r.tEkran)} + ${s(r.tPole - r.tEkran)}, ход ${s(r.tHod)} с`).join('; ') + `; плагины молчат — ход ${s(M.tHod)} с; минута (×2, до касания ▶ пауза 3,6 с и снимок кадра) — ход ${s(V.tHod)} с; `
  + `касаний до поля ${[...new Set([...ZAP, M, V].map(r => r.kas))].join('/')}; худший ход без пауз для кадра ${s(hudsh)} с при пороге ${s(POROG)} с (запас ×${(POROG / hudsh).toFixed(1)}); `
  + `тихие вызовы: ${tihie.join(', ') || 'нет'}; AdMob.initialize при запуске ${[...ZAP, V].some(r => (r.zovy || []).some(c => c.k === 'AdMob.initialize')) ? 'зван' : 'не зван'}; замеров ${zamerov}`);
if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
console.log('test_pervyj_zapusk: ok');
