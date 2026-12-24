// Ссылки другу (АРИЗ design/obertka/ariz_ssylki_set.md). Одни ворота для адреса: ни одно место игры не собирает его из location само
// (сторож test_svob_ssylki_set.mjs бракует location.origin вне этого файла).
// В браузере, с ярлыка и на пробах /pr/N/ основа ссылки — адрес самой страницы. В приложении App Store страница открыта с capacitor://localhost:
// у друга такой адрес не откроется, поэтому основа — адрес игры в вебе из neon.json → ssylki.veb. Ящики и трубки игры вдвоём от адреса не зависят.
// Перезагрузка, смена языка, privacy.html и support.html ходят по относительным адресам и сюда не заходят: в приложении они остаются местными.
import { imya, godno, vNabore } from './imena.js?b=44301d2';
const okno = () => (typeof window !== 'undefined' ? window : {});
// Приложение: есть window.Capacitor или адрес страницы не http(s) (вторая примета — на случай, если плагины не встали: ссылка с чужой схемой не откроется нигде).
export const vPrilozhenii = (w = okno()) => !!w.Capacitor || !/^https?:$/.test((w.location && w.location.protocol) || 'https:');
// Основа ссылки: «…/neon/svobodno/» без вопроса. S — neon.json → ssylki; нет раздела — адрес страницы, как раньше.
export function osnova(S, w = okno()) { const l = w.location || {}; return vPrilozhenii(w) && S && S.veb ? S.veb : `${l.origin}${l.pathname}`; }
// «Побей моё время»: уровень u, время t секунд, ya — { imya, im } из druzya.js. Имя идёт текстом (браузеры и старые версии) и числом im (приложение).
export const pobejAdres = (S, u, t, ya, w) => `${osnova(S, w)}?pobej=${u.blok}.${u.uroven}.${t}.${encodeURIComponent(ya.imya)}${godno(ya.im) ? '&im=' + ya.im : ''}`;
// Имя из ссылки «Побей моё время» для экрана. Браузер — текст из ссылки, как раньше. Приложение (правило Apple 1.2) чужой текст не показывает:
// имя из набора по числу im на своём языке, а без годного числа — zapas (слово игры «друг»).
export function pobejImya(D, Q, tekst, zapas) { if (!vNabore(Q)) return tekst; const s = Q.get('im') || '', im = /^\d{1,10}$/.test(s) ? +s : -1; return godno(im) && D.imena ? imya(D.imena, im) : zapas; }
;(globalThis.__sb || (globalThis.__sb = {}))['44301d2'] = 1;
