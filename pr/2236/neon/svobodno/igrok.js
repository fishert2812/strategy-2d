// Окно игрока (галочка lab): только то, что нужно играющему — звук, как играть, сброс. Галочки, голоса и метрики подстройки
// живут в лаборатории: она открывается долгим нажатием на номер версии на карте.
import { tx } from './teksty.js?b=d2d0536';
export function oknoIgroka(tiho, sbrosDa = false, kopiya = false, T = {}, yaz = '', dengi = []) { // T — neon.json → tekst, yaz — имя языка игры («Русский», «English»): касание меняет на другой
  return [{ k: 'zvuk', t: tx(T, tiho ? 'igrok.zvuk_vykl' : 'igrok.zvuk_vkl') }, { k: 'kak', t: tx(T, 'nastr.kak') },
    { k: 'sbros', t: tx(T, sbrosDa ? 'igrok.tochno' : 'nastr.sbros') }, ...(kopiya ? [{ k: 'kopiya', t: tx(T, 'igrok.perenos') }] : []), ...(yaz ? [{ k: 'yazyk', t: tx(T, 'nastr.yazyk') + ': ' + yaz }] : []), ...dengi, /* dengi — «Без рекламы» и «Восстановить покупки», только в приложении */ { k: 'zakr', t: tx(T, 'igrok.zakryt'), gl: true }];
}
;(globalThis.__sb || (globalThis.__sb = {}))['d2d0536'] = 1;
