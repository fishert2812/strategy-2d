// test_set_reklama: строка «Настройки рекламы» (Европа, Google UMP; dengi.js → nastrZapomnit, nuzhnyNastrReklamy, nastrReklamy; main.js → appStroki,
// строка rekl_nastr) и «Вдвоём» без сети (main.js → k === 'drug': плашка #mgplashka «Нет связи. Проверь интернет»).
// Приложение — поддельный window.Capacitor с Plugins.AdMob (requestConsentInfo → { canRequestAds, isConsentFormAvailable, privacyOptionsRequirementStatus },
// showPrivacyOptionsForm, реклама за награду) и NativePurchases (как в App Store: строки покупок тоже в настройках). Вызовы плагина — window.__rk и localStorage «__rk».
// Проверки: а) браузер — строки нет даже с памятью; б) приложение без памяти — строки нет, requestConsentInfo при запуске не зван;
// в) память '1' — строка ru/en, ≥ 44 pt, целиком в окне 375×667, касание: requestConsentInfo → showPrivacyOptionsForm один раз; NOT_REQUIRED после окна — память стёрта,
// при следующем открытии строки нет; UNKNOWN после окна — память на месте; г) окно падает / Google молчит дольше dengi.zhdat_ms — плашка, кнопка снова живая;
// д) путь памяти: реклама за награду, Google отвечает REQUIRED → память '1' и строка в настройках; е) без сети «Вдвоём» — плашка, окно открыто; с сетью плашки нет;
// одиночная партия без сети начинается; ж) самопроверка судей. Кадр: out/vdvoem_bez_seti.png (390×844, ×2).
// Запуск: node proby/neon/test_set_reklama.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
import { readFileSync } from 'node:fs';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + '?seed=5&test=1';
const OUT = new URL('../../out/', import.meta.url).pathname;
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), EN = JSON.parse(readFileSync(new URL('./en.json', import.meta.url), 'utf8'));
const ZHDAT = D.dengi.zhdat_ms, SOOB = D.dengi.soob_ms, NET_RU = D.tekst.vdvoem.net_svyazi, NET_EN = EN.tekst.vdvoem.net_svyazi;
const STR_RU = D.tekst.dengi.rekl_nastr, STR_EN = EN.tekst.dengi.rekl_nastr;
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], oshibki = []; let zamerov = 0;
const nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const blok = (bl, ur = 0, pr = 0) => ({ blok: bl, uroven: ur, proigr: pr, vBloke: pr, boss: 0 });
const B4 = blok(4, 0), B3 = blok(1, 1, 2);

// Окно игры. o: { app: 0 (браузер) | 1, pam: '1' — память neon_rekl_nastr, do: статус до окна ('REQUIRED'), posle: статус после окна, forma: 'pada',
// molchit: 1 — requestConsentInfo не отвечает, blok, yazyk, w, h, dsf }
async function otkryt(o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 375, height: o.h || 667 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: 'block' /* Playwright 1.56 (CI) не видит запросы service worker */ }), p = await ctx.newPage(); p.osh = []; p.ctx = ctx;
  p.on('pageerror', e => { p.osh.push(e.message); oshibki.push(e.message); });
  await p.addInitScript(o => {
    if (!sessionStorage.getItem('rk')) { sessionStorage.setItem('rk', 1); localStorage.setItem('neon_blok', JSON.stringify(o.blok)); if (o.pam) localStorage.setItem('neon_rekl_nastr', o.pam); if (o.yazyk) localStorage.setItem('neon_yazyk', JSON.stringify(o.yazyk)); }
    if (!o.app) return;
    const Z = window.__rk = [], zap = m => { Z.push(m); const v = JSON.parse(localStorage.getItem('__rk') || '[]'); v.push(m); localStorage.setItem('__rk', JSON.stringify(v)); }, sl = {}; let okno = false;
    const tovar = { productIdentifier: 'com.fishert2812.neon.bezreklamy' };
    window.Capacitor = { Plugins: {
      AdMob: { initialize: async () => { zap('initialize'); },
        requestConsentInfo: async () => { zap('requestConsentInfo'); if (o.molchit) return new Promise(() => {}); return { canRequestAds: true, isConsentFormAvailable: true, privacyOptionsRequirementStatus: okno ? (o.posle || 'REQUIRED') : (o.do || 'REQUIRED') }; },
        showConsentForm: async () => { zap('showConsentForm'); return { canRequestAds: true }; },
        showPrivacyOptionsForm: async () => { zap('showPrivacyOptionsForm'); await new Promise(r => setTimeout(r, 200)); if (o.forma === 'pada') throw new Error('форма не открылась'); okno = true; },
        addListener: async (n, f) => { sl[n] = f; return { remove() {} }; }, prepareRewardVideoAd: async () => { zap('prepare'); return {}; },
        showRewardVideoAd: async () => { zap('show'); setTimeout(() => sl.onRewardedVideoAdDismissed && sl.onRewardedVideoAdDismissed(), 50); return {}; } },
      NativePurchases: { getProduct: async () => ({ product: { priceString: '$4.99' } }), getPurchases: async () => ({ purchases: [] }), restorePurchases: async () => {}, purchaseProduct: async () => tovar } } };
  }, o);
  await p.goto(URL0); await zhdatKartu(p).catch(async e => { nado(false, `карта не открылась: ${p.osh.join(' | ') || e.message.split('\n')[0]}`); await b.close(); console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); });
  p.zakryt = () => ctx.close(); return p;
}
const zhdatKartu = async p => { await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"], #menu.on [data-m="lyubaya"]'), null, { timeout: 20000 }); await p.waitForTimeout(1000); };
const zovy = p => p.evaluate(() => JSON.parse(localStorage.getItem('__rk') || '[]'));
const pam = p => p.evaluate(() => localStorage.getItem('neon_rekl_nastr'));
const plashkaT = p => p.evaluate(() => { const e = document.querySelector('#mgplashka.on'); return e ? e.textContent : ''; });
// Открыть настройки и прочитать строку «Настройки рекламы»: текст, высота, целиком ли в окне; если строка ниже края — прокрутить шторку (prokr).
async function nastr(p) { await p.click('#menu [data-m="nastr"]'); await p.waitForSelector('#menu [data-m="yazyk"]', { timeout: 10000 }); await p.waitForTimeout(500);
  const izm = () => p.evaluate(() => { const e = document.querySelector('#menu [data-m="rekl_nastr"]'); if (!e) return { est: false, t: '' }; const q = e.getBoundingClientRect();
    return { est: true, t: e.innerText.split('\n')[0].trim(), h: q.height, vOkne: q.top >= -0.5 && q.left >= -0.5 && q.bottom <= innerHeight + 0.5 && q.right <= innerWidth + 0.5, zhiv: !e.disabled }; });
  let st = await izm(); st.prokr = false;
  if (st.est && !st.vOkne) { await p.evaluate(() => document.querySelector('#menu [data-m="rekl_nastr"]').scrollIntoView({ block: 'nearest' })); await p.waitForTimeout(300); st = { ...(await izm()), prokr: true }; }
  return st; }
const zakrytNastr = async p => { await p.click('#menu .gotovo').catch(() => {}); await p.waitForSelector('#menu [data-m="yazyk"]', { state: 'detached', timeout: 5000 }).catch(() => {}); await p.waitForTimeout(600); };
const igraet = async p => { await p.click('#menu [data-m="dalshe"]'); return p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.3, null, { timeout: 15000 }).then(() => true, () => false); };

// Судья строки: в браузере строки нет никогда; в приложении — тогда и только тогда, когда память '1'.
const sudStroka = (app, pamyat, st) => { const z = []; if (!app && st.est) z.push(`строка «${st.t}» в браузере`); if (app && pamyat && !st.est) z.push('память есть, а строки нет'); if (app && !pamyat && st.est) z.push(`строка «${st.t}» без памяти`); return z; };
// Судья плашки «Вдвоём»: без сети — ровно текст «нет связи», окно открыто; с сетью плашки нет.
const sudPlashka = (bezSeti, r, tekst) => { const z = []; if (!r.okno) z.push('окно «Вдвоём» не открылось'); if (bezSeti && r.pl !== tekst) z.push(`без сети плашка «${r.pl}», а надо «${tekst}»`); if (!bezSeti && r.pl) z.push(`с сетью плашка «${r.pl}»`); return z; };
const pasp = {};

console.log('а) браузер без Capacitor');
for (const pm of ['', '1']) { const p = await otkryt({ blok: B4, pam: pm }); const cap = await p.evaluate(() => !!window.Capacitor), st = await nastr(p), z = sudStroka(false, pm, st);
  nado(!cap && !z.length && !p.osh.length, `браузер${pm ? ', neon_rekl_nastr = 1' : ''}: строки «${STR_RU}» нет, ошибок нет${z.concat(p.osh).length ? ' — ' + z.concat(p.osh).join(', ') : ''}`); await p.zakryt(); }

console.log('б) приложение, AdMob есть, памяти нет');
{ const p = await otkryt({ app: 1, blok: B4 }); await p.waitForTimeout(800); const zv = await zovy(p), st = await nastr(p), z = sudStroka(true, '', st);
  nado(!z.length && !zv.includes('requestConsentInfo') && !p.osh.length, `памяти нет: строки нет, requestConsentInfo при запуске не зван (вызовы: ${zv.join(',') || 'пусто'})${z.length ? ' — ' + z.join(', ') : ''}`); await p.zakryt(); }

console.log('в) приложение, neon_rekl_nastr = 1');
for (const [yaz, slovo, posle] of [['ru', STR_RU, 'NOT_REQUIRED'], ['en', STR_EN, 'UNKNOWN']]) {
  const p = await otkryt({ app: 1, blok: B4, pam: '1', yazyk: yaz, posle }); const zv0 = await zovy(p), st = await nastr(p);
  nado(st.est && st.t === slovo && st.h >= 44 && st.vOkne && !zv0.includes('requestConsentInfo'), `${yaz} 375×667: строка «${st.t}», высота ${Math.round(st.h)} pt, целиком в окне ${st.vOkne}${st.prokr ? ' (после прокрутки шторки)' : ' (без прокрутки)'}; при запуске Google не спрошен`);
  pasp['prokr_' + yaz] = st.prokr; if (yaz === 'en') pasp.en = st.t;
  if (st.est) { await p.click('#menu [data-m="rekl_nastr"]'); await p.waitForFunction(() => { const e = document.querySelector('#menu [data-m="rekl_nastr"]'); return !e || !e.disabled; }, null, { timeout: ZHDAT + 5000 }).catch(() => {}); await p.waitForTimeout(300); }
  const zv = (await zovy(p)), i1 = zv.indexOf('requestConsentInfo'), i2 = zv.indexOf('showPrivacyOptionsForm'), n = zv.filter(q => q === 'showPrivacyOptionsForm').length, pl = await plashkaT(p), m = await pam(p);
  nado(i1 >= 0 && i2 > i1 && n === 1 && !pl, `касание: requestConsentInfo, потом showPrivacyOptionsForm ${n} раз (${zv.join(' → ')}), плашки нет`);
  await zakrytNastr(p); const st2 = await nastr(p);
  if (posle === 'NOT_REQUIRED') nado(m === null && !st2.est, `после окна Google ответил NOT_REQUIRED: память стёрта (${m}), при следующем открытии настроек строки нет (${st2.est})`);
  else nado(m === '1' && st2.est, `после окна Google ответил UNKNOWN (не знает): память на месте (${m}), строка остаётся (${st2.est})`);
  await zakrytNastr(p); const da = await igraet(p); nado(da && !p.osh.length, `игра не сломалась: «Играть» начинает партию (${da}), ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`); await p.zakryt(); }

console.log('г) окно Google падает или Google молчит');
for (const [o, chto] of [[{ forma: 'pada' }, 'showPrivacyOptionsForm падает'], [{ molchit: 1 }, `requestConsentInfo молчит дольше dengi.zhdat_ms = ${ZHDAT} мс`]]) {
  const p = await otkryt({ app: 1, blok: B4, pam: '1', ...o }); const st = await nastr(p); await p.click('#menu [data-m="rekl_nastr"]'); await p.waitForTimeout(100);
  const zanyat = await p.evaluate(() => { const e = document.querySelector('#menu [data-m="rekl_nastr"]'); return !!e && e.disabled; });
  await p.waitForFunction(() => document.querySelector('#mgplashka.on'), null, { timeout: ZHDAT + 5000 }).catch(() => {}); const pl = await plashkaT(p);
  const zhiv = await p.evaluate(() => { const e = document.querySelector('#menu [data-m="rekl_nastr"]'); return !!e && !e.disabled; }), zv = await zovy(p);
  nado(st.est && zanyat && pl === NET_RU && zhiv && !p.osh.length, `${chto}: пока ждём кнопка заперта (${zanyat}), плашка «${pl}», кнопка снова живая (${zhiv}), ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`);
  if (o.molchit) nado(!zv.includes('showPrivacyOptionsForm'), `без ответа Google окно не зовём (${zv.join(',')})`);
  await p.click('#menu [data-m="rekl_nastr"]'); await p.waitForTimeout(400); const n = (await zovy(p)).filter(q => q === (o.molchit ? 'requestConsentInfo' : 'showPrivacyOptionsForm')).length;
  nado(n === 2, `второе касание снова доходит до Google (${n} вызова)`); await p.zakryt(); }

console.log('д) путь памяти: реклама за награду, Google отвечает REQUIRED');
for (const st0 of ['REQUIRED', 'NOT_REQUIRED']) {
  const p = await otkryt({ app: 1, blok: B3, do: st0 }); const m0 = await pam(p);
  await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S.t > 0.4 && !window.__neon.S.itog, null, { timeout: 20000 }); await p.evaluate(() => window.__neon.konec(2));
  await p.waitForSelector('#konec.on', { timeout: 15000 }); await p.waitForTimeout(500); await p.click('#propusk');
  await p.waitForFunction(() => document.querySelector('#mgplashka.on') || document.querySelector('#propusk.soob'), null, { timeout: 15000 }).catch(() => {});
  const pl = await plashkaT(p), m = await pam(p), zv = await zovy(p); await p.waitForTimeout(SOOB + 300); await p.waitForSelector('#menu.on [data-m="nastr"]', { timeout: 10000 }).catch(() => {}); const st = await nastr(p);
  if (st0 === 'REQUIRED') { nado(m0 === null && zv.includes('requestConsentInfo') && zv.includes('show') && m === '1' && st.est && st.t === STR_RU, `до рекламы памяти нет (${m0}); касание «пропустить за рекламу» → requestConsentInfo → REQUIRED → реклама показана (${zv.join(',')}), плашка «${pl}», neon_rekl_nastr = ${m}, строка «${st.t}» в настройках`); pasp.put = zv.join('→'); }
  else nado(m === null && !st.est && zv.includes('show'), `самопроверка пути: Google ответил NOT_REQUIRED — реклама показана, памяти нет (${m}), строки нет (${st.est})`);
  nado(!p.osh.length, `ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`); await p.zakryt(); }

console.log('е) «Вдвоём» без сети');
const vdvoem = async (p, bezSeti) => { if (bezSeti) await p.ctx.setOffline(true); await p.click('#menu [data-m="drug"]'); await p.waitForTimeout(500);
  return p.evaluate(() => ({ pl: (document.querySelector('#mgplashka.on') || {}).textContent || '', okno: !!document.querySelector('#menu.on [data-m="d_pozvat"]'), onLine: navigator.onLine })); };
let RV = {};
for (const [yaz, bezSeti, tekst, kadr] of [['ru', true, NET_RU, 'vdvoem_bez_seti.png'], ['en', true, NET_EN, ''], ['ru', false, NET_RU, '']]) {
  const p = await otkryt(kadr ? { blok: B4, yazyk: yaz, w: 390, h: 844, dsf: 2 } : { blok: B4, yazyk: yaz }); const r = await vdvoem(p, bezSeti); if (kadr) await p.screenshot({ path: OUT + kadr });
  const z = sudPlashka(bezSeti, r, tekst); RV[yaz + bezSeti] = r;
  nado(!z.length && !p.osh.length, `${yaz}, ${bezSeti ? 'без сети' : 'с сетью'} (navigator.onLine ${r.onLine}): окно «Вдвоём» открыто (${r.okno}), плашка «${r.pl}»${kadr ? ' → out/' + kadr : ''}${z.concat(p.osh).length ? ' — ' + z.concat(p.osh).join(', ') : ''}`);
  if (bezSeti && yaz === 'en') pasp.enNet = r.pl; await p.zakryt(); }
{ const p = await otkryt({ blok: B4 }); await p.ctx.setOffline(true); const on = await p.evaluate(() => navigator.onLine), da = await igraet(p);
  nado(!on && da && !p.osh.length, `одиночная партия без сети (navigator.onLine ${on}) начинается (${da}), ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`); await p.zakryt(); }

console.log('ж) самопроверка судей');
{ const vBr = sudStroka(false, '1', { est: true, t: STR_RU }), bezPam = sudStroka(true, '', { est: true, t: STR_RU }), netStr = sudStroka(true, '1', { est: false }), chist = sudStroka(false, '1', { est: false });
  const r = RV['rutrue'] || { okno: true, pl: NET_RU }, bezPl = sudPlashka(true, { ...r, pl: '' }, NET_RU), chuzh = sudPlashka(true, { ...r, pl: 'Готово' }, NET_RU), sSet = sudPlashka(false, { ...r }, NET_RU), oknoNet = sudPlashka(true, { ...r, okno: false }, NET_RU), horosho = sudPlashka(true, r, NET_RU);
  nado(vBr.length && bezPam.length && netStr.length && !chist.length && bezPl.length && chuzh.length && sSet.length && oknoNet.length && !horosho.length,
    `судьи бракуют: строку в браузере (${vBr.join('; ')}), строку без памяти, нет строки при памяти; плашки нет без сети (${bezPl.join('; ')}), чужой текст, плашку с сетью (${sSet.join('; ')}), закрытое окно; хорошее пропускают`); }

nado(!oshibki.length, `ошибок скрипта на страницах нет${oshibki.length ? ': ' + [...new Set(oshibki)].join(' | ') : ''}`);
await b.close();
console.log(`ПАСПОРТ: заказано замеров ${zamerov} (браузер ×2, приложение без памяти, строка ru/en с окном Google и NOT_REQUIRED/UNKNOWN, окно падает, Google молчит ${ZHDAT} мс, путь через рекламу REQUIRED/NOT_REQUIRED, «Вдвоём» без сети ru/en и с сетью, партия без сети, самопроверка), вышло ${zamerov - plokho.length} ok; en «${pasp.en}», en без сети «${pasp.enNet}»; прокрутка шторки ru ${pasp.prokr_ru}, en ${pasp.prokr_en}; путь ${pasp.put}`);
if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
console.log('test_set_reklama: ok');
