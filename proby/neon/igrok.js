// Окно игрока (галочка lab): только то, что нужно играющему — звук, как играть, сброс. Галочки, голоса и метрики подстройки
// живут в лаборатории: она открывается долгим нажатием на номер версии на карте.
import { tx } from './teksty.js';
export function oknoIgroka(tiho, sbrosDa = false, kopiya = false, T = {}) { // T — neon.json → tekst
  return [{ k: 'zvuk', t: tx(T, tiho ? 'igrok.zvuk_vykl' : 'igrok.zvuk_vkl') }, { k: 'kak', t: tx(T, 'nastr.kak') },
    { k: 'sbros', t: tx(T, sbrosDa ? 'igrok.tochno' : 'nastr.sbros') }, ...(kopiya ? [{ k: 'kopiya', t: tx(T, 'igrok.perenos') }] : []), { k: 'zakr', t: tx(T, 'igrok.zakryt'), gl: true }];
}
