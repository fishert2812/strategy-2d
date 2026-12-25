// obryv.js — экран обрыва посреди боя с другом: та же пауза с живым полем, только заголовок говорит, что случилось (описание игры, раздел 02_vdvoem, 9: Б3–Б6, Б8).
// const O = obryv(obryv.json, 'ru' | 'en');  $('menu').className = 'on pauza pzd'; $('menu').innerHTML = O(что, { imya, zabrat, obnovit })
// что: 'svernul' — друг свернул или закрыл игру (Б3), 'molchit' — друг молчит 2,5 с (Б4), 'net_inet' — пропал мой интернет (Б6, главнее остальных), 'versiya' — другая версия (Б8)
// zabrat — вышли 40 с друга и мой интернет жив (Б5): главная кнопка «Забрать победу». При net_inet кнопки нет никогда. obnovit — обновление не вышло за 20 с
// касания (data-m): 'ob_domoj' — обычное касание, без удержания: проигрыша здесь нет; 'ob_pobeda'; 'ob_obnovit'
import { vid } from './pauza.js?b=61cf153';
const korotko = s => { const b = [...String(s || '')]; return b.length > 12 ? b.slice(0, 12).join('') + '…' : b.join(''); }, chisto = s => s.replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[q]);
export const obryv = (K, yaz) => (chto, { imya = '', zabrat = false, obnovit = false } = {}) => { const T = K[yaz] || K.ru, [zag, pod] = T[chto];
  return vid({ zag, pod: pod ? `<p>${chisto(pod.replace('{imya}', korotko(imya)))}</p>` : '', glav: chto === 'versiya' ? (obnovit ? { m: 'ob_obnovit', t: T.obnovit } : null) : zabrat && chto !== 'net_inet' ? { m: 'ob_pobeda', t: T.zabrat } : null, prochie: [{ m: 'ob_domoj', t: T.domoj, cena: T.ne_v_schet, mesto: 4 }] }); };
;(globalThis.__sb || (globalThis.__sb = {}))['61cf153'] = 1;
