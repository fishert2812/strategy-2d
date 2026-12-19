// Деньги в приложении для App Store (обёртка app/, Capacitor): реклама за награду (плагин AdMob) и разовая покупка «Пропуск уровней»
// и главная покупка «Полный поход» (сектора после бесплатных; числа — neon.json → dengi.pohod) (плагин NativePurchases, StoreKit 2, без своего сервера). В браузере и с ярлыка window.Capacitor нет — рекламы, покупки и их кнопок нет вообще.
// Реклама сама игру не прерывает никогда (слово Романа): её показывает только касание игрока по кнопке с наградой.
// Без отслеживания: реклама неперсонализированная (npa), окно App Tracking Transparency не вызываем.
// Идентификаторы, цена-подпись и числа — neon.json → dengi (G); выключенная галочка dengi убирает раздел, и денег в игре нет.
const KL = 'neon_bez_reklamy', KLP = 'neon_pohod'; // покупки в телефоне: '1' — куплено; «Сброс прогресса» их не стирает
let G = null, gotov = false, cenaM = '', cenaP = '', pochemu = '';
export const prichina = () => pochemu; // почему последняя реклама не дала награду: 'net' — не загрузилась, 'soglasie' — игрок не дал согласия на рекламу, 'rano' — закрыта до конца
const plagin = imya => (G && typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[imya]) || null;
const zapomnit = (da, kl = KL) => { try { da ? localStorage.setItem(kl, '1') : localStorage.removeItem(kl); } catch (_) {} return da; };
const tovarP = () => (G && G.pohod && G.pohod.tovar) || '';
const moya = (t, id = G.tovar) => !!t && t.productIdentifier === id && !t.revocationDate;
async function kupleno(N) { const r = await N.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true }), p = (r && r.purchases) || []; if (tovarP()) zapomnit(p.some(t => moya(t, tovarP())), KLP); return zapomnit(p.some(t => moya(t))); }

// «Настройки рекламы» (Европа, правило Google UMP): если Google ответил, что игроку нужна дверь к его выбору (privacyOptionsRequirementStatus = REQUIRED),
// в настройках живёт строка; касание открывает окно Google. Ответ помним в телефоне (KLN): в следующий запуск строка есть без нового показа рекламы.
const KLN = 'neon_rekl_nastr';
function nastrZapomnit(s) { if (!s || !s.privacyOptionsRequirementStatus) return; try { if (s.privacyOptionsRequirementStatus === 'REQUIRED') localStorage.setItem(KLN, '1'); else if (s.privacyOptionsRequirementStatus === 'NOT_REQUIRED') localStorage.removeItem(KLN); } catch (_) {} } // UNKNOWN — Google не знает: память не трогаем
export function nuzhnyNastrReklamy() { const A = plagin('AdMob'); if (!A || !A.showPrivacyOptionsForm) return false; try { return localStorage.getItem(KLN) === '1'; } catch (_) { return false; } }
// Открыть окно Google с выбором игрока. true — окно показано и закрыто; false — Google не ответил (игра идёт дальше).
export async function nastrReklamy() {
  const A = plagin('AdMob'); if (!A || !A.showPrivacyOptionsForm) return false;
  const srok = (p, ms) => Promise.race([p, new Promise((_, net) => setTimeout(() => net(new Error('srok')), ms))]);
  try { if (A.requestConsentInfo) nastrZapomnit(await srok(A.requestConsentInfo(), G.zhdat_ms)); await A.showPrivacyOptionsForm(); if (A.requestConsentInfo) nastrZapomnit(await srok(A.requestConsentInfo(), G.zhdat_ms)); return true; } catch (_) { return false; }
}
export const estReklama = () => !!plagin('AdMob');      // можно предложить награду за рекламу
export const estMagazin = () => !!plagin('NativePurchases'); // можно показать покупку и «Восстановить покупки»
export function estBezReklamy() { try { return localStorage.getItem(KL) === '1'; } catch (_) { return false; } }
export const cena = () => cenaM || (G ? G.cena : ''); // цена из магазина (в валюте игрока), пока её нет — подпись из neon.json
// «Полный поход»: куплен ли; цена; заперт ли сектор sek (1…5). Замок есть только в приложении с магазином и только при dengi.pohod.zamok:
// в браузере и с ярлыка все сектора открыты всегда. Игра вдвоём замка не знает.
export function estPohod() { try { return localStorage.getItem(KLP) === '1'; } catch (_) { return false; } }
export const cenaPohoda = () => cenaP || (G && G.pohod ? G.pohod.cena : '');
export const zapert = sek => !!(G && G.pohod && G.pohod.zamok && estMagazin() && sek > G.pohod.besplatno_sektorov && !estPohod());

// Запуск игры: G — neon.json → dengi или ничего. Тихо узнаёт у магазина цену и то, что покупка в силе (вернули деньги — реклама вернётся).
export async function nachalo(dengi) {
  G = dengi || null; const N = plagin('NativePurchases'); if (!N) return;
  try { const r = await N.getProduct({ productIdentifier: G.tovar, productType: 'inapp' }); if (r && r.product && r.product.priceString) cenaM = r.product.priceString; } catch (_) {}
  if (tovarP()) try { const r = await N.getProduct({ productIdentifier: tovarP(), productType: 'inapp' }); if (r && r.product && r.product.priceString) cenaP = r.product.priceString; } catch (_) {}
  try { await kupleno(N); } catch (_) {}
}
// Согласие на рекламу (окно Google UMP, закон Европы): спрашиваем только перед первой рекламой, которую игрок сам попросил, не при запуске.
// Вне Европы Google отвечает «можно» сразу, окна нет. Окно нужно и готово — показываем его; отказал — рекламы нет (причина 'soglasie').
// Google не ответил или запрос упал — рекламы тоже нет ('net'): без ответа о согласии рекламу не просим.
async function soglasie(A, srok) {
  if (!A.requestConsentInfo) return true; let s;
  try { s = await srok(A.requestConsentInfo(), G.zhdat_ms); } catch (_) { return false; }
  nastrZapomnit(s);
  if (s && s.canRequestAds === false && s.isConsentFormAvailable && A.showConsentForm) { try { s = await A.showConsentForm(); } catch (_) { return false; } if (s && s.canRequestAds === false) pochemu = 'soglasie'; }
  return !!s && s.canRequestAds !== false;
}
// Реклама за награду. true — игрок досмотрел и закрыл рекламу; false — рекламы нет, не загрузилась или закрыта раньше времени.
export async function pokazatNagradu() {
  const A = plagin('AdMob'); if (!A) return false;
  const ruchki = [], srok = (p, ms) => Promise.race([p, new Promise((_, net) => setTimeout(() => net(new Error('srok')), ms))]);
  try {
    pochemu = 'net'; if (!gotov) { await A.initialize({ initializeForTesting: !!G.test, maxAdContentRating: G.rejting }); gotov = true; }
    if (!(await soglasie(A, srok))) return false;
    const zakryta = new Promise(da => { Promise.resolve(A.addListener('onRewardedVideoAdDismissed', da)).then(h => ruchki.push(h), () => {}); });
    await srok(A.prepareRewardVideoAd({ adId: G.nagrada_id, isTesting: !!G.test, npa: true }), G.zhdat_ms);
    pochemu = 'rano'; await A.showRewardVideoAd(); // плагин отвечает в миг награды, а закрытую раньше времени рекламу отклоняет
    await Promise.race([zakryta, new Promise(da => setTimeout(da, G.zhdat_ms))]); // игра продолжается, когда реклама ушла с экрана
    pochemu = ''; return true;
  } catch (_) { return false; } finally { for (const h of ruchki) try { h && h.remove && h.remove(); } catch (_) {} }
}
// Покупка «Пропуск уровней». true — куплено (отмена и ошибка магазина — false, ничего не меняется).
export async function kupitBezReklamy() {
  const N = plagin('NativePurchases'); if (!N) return estBezReklamy();
  try { if (moya(await N.purchaseProduct({ productIdentifier: G.tovar, productType: 'inapp', quantity: 1 }))) zapomnit(true); } catch (_) {}
  return estBezReklamy();
}
// Покупка «Полный поход». true — куплено (отмена и ошибка магазина — false, замок остаётся).
export async function kupitPohod() {
  const N = plagin('NativePurchases'); if (!N || !tovarP()) return estPohod();
  try { if (moya(await N.purchaseProduct({ productIdentifier: tovarP(), productType: 'inapp', quantity: 1 }), tovarP())) zapomnit(true, KLP); } catch (_) {}
  return estPohod();
}
// «Восстановить покупки» (требование Apple): сверяет обе покупки с Apple ID. true — «Пропуск уровней» найдено (про поход — estPohod()).
export async function vosstanovitPokupki() {
  const N = plagin('NativePurchases'); if (!N) return estBezReklamy();
  try { await N.restorePurchases(); await kupleno(N); } catch (_) {}
  return estBezReklamy();
}
