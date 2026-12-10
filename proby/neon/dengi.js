// Деньги в приложении для App Store (обёртка app/, Capacitor): реклама за награду (плагин AdMob) и разовая покупка «Без рекламы»
// (плагин NativePurchases, StoreKit 2, без своего сервера). В браузере и с ярлыка window.Capacitor нет — рекламы, покупки и их кнопок нет вообще.
// Реклама сама игру не прерывает никогда (слово Романа): её показывает только касание игрока по кнопке с наградой.
// Без отслеживания: реклама неперсонализированная (npa), окно App Tracking Transparency не вызываем.
// Идентификаторы, цена-подпись и числа — neon.json → dengi (G); выключенная галочка dengi убирает раздел, и денег в игре нет.
const KL = 'neon_bez_reklamy'; // покупка в телефоне: '1' — куплено; «Сброс прогресса» её не стирает
let G = null, gotov = false, cenaM = '';
const plagin = imya => (G && typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[imya]) || null;
const zapomnit = da => { try { da ? localStorage.setItem(KL, '1') : localStorage.removeItem(KL); } catch (_) {} return da; };
const moya = t => !!t && t.productIdentifier === G.tovar && !t.revocationDate;
async function kupleno(N) { const r = await N.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true }); return zapomnit(((r && r.purchases) || []).some(moya)); }

export const estReklama = () => !!plagin('AdMob');      // можно предложить награду за рекламу
export const estMagazin = () => !!plagin('NativePurchases'); // можно показать покупку и «Восстановить покупки»
export function estBezReklamy() { try { return localStorage.getItem(KL) === '1'; } catch (_) { return false; } }
export const cena = () => cenaM || (G ? G.cena : ''); // цена из магазина (в валюте игрока), пока её нет — подпись из neon.json

// Запуск игры: G — neon.json → dengi или ничего. Тихо узнаёт у магазина цену и то, что покупка в силе (вернули деньги — реклама вернётся).
export async function nachalo(dengi) {
  G = dengi || null; const N = plagin('NativePurchases'); if (!N) return;
  try { const r = await N.getProduct({ productIdentifier: G.tovar, productType: 'inapp' }); if (r && r.product && r.product.priceString) cenaM = r.product.priceString; } catch (_) {}
  try { await kupleno(N); } catch (_) {}
}
// Реклама за награду. true — игрок досмотрел и закрыл рекламу; false — рекламы нет, не загрузилась или закрыта раньше времени.
export async function pokazatNagradu() {
  const A = plagin('AdMob'); if (!A) return false;
  const ruchki = [], srok = (p, ms) => Promise.race([p, new Promise((_, net) => setTimeout(() => net(new Error('srok')), ms))]);
  try {
    if (!gotov) { await A.initialize({ initializeForTesting: !!G.test, maxAdContentRating: G.rejting }); gotov = true; }
    const zakryta = new Promise(da => { Promise.resolve(A.addListener('onRewardedVideoAdDismissed', da)).then(h => ruchki.push(h), () => {}); });
    await srok(A.prepareRewardVideoAd({ adId: G.nagrada_id, isTesting: !!G.test, npa: true }), G.zhdat_ms);
    await A.showRewardVideoAd(); // плагин отвечает в миг награды, а закрытую раньше времени рекламу отклоняет
    await Promise.race([zakryta, new Promise(da => setTimeout(da, G.zhdat_ms))]); // игра продолжается, когда реклама ушла с экрана
    return true;
  } catch (_) { return false; } finally { for (const h of ruchki) try { h && h.remove && h.remove(); } catch (_) {} }
}
// Покупка «Без рекламы». true — куплено (отмена и ошибка магазина — false, ничего не меняется).
export async function kupitBezReklamy() {
  const N = plagin('NativePurchases'); if (!N) return estBezReklamy();
  try { if (moya(await N.purchaseProduct({ productIdentifier: G.tovar, productType: 'inapp', quantity: 1 }))) zapomnit(true); } catch (_) {}
  return estBezReklamy();
}
// «Восстановить покупки» (требование Apple): сверяет покупки с Apple ID. true — «Без рекламы» найдено.
export async function vosstanovitPokupki() {
  const N = plagin('NativePurchases'); if (!N) return estBezReklamy();
  try { await N.restorePurchases(); await kupleno(N); } catch (_) {}
  return estBezReklamy();
}
