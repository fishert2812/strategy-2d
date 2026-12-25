// pauza.js — одна пауза на всю игру: поход, стражи и режимы (АРИЗ design/put_igroka/ariz_pauza_2312.md).
// vid() — полный экран: сверху заголовок, в середине уменьшенный настоящий бой (его двигает pauza.css), ниже главная кнопка и действия, у каждого справа его цена. Второго вопроса «Точно?» нет: цену видно до касания.
// vernut() — бой после «Продолжить» ждёт руку: кольцо сходится к своему Ядру. Коснулся экрана — время пошло сразу, и это касание уже ход.
import { nachat, otpustit } from './cena_palca.js?b=19d317b';
export { polozhit } from './cena_palca.js?b=19d317b';
if (!document.querySelector('link[data-pauza]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.pauza = '1'; l.href = new URL('pauza.css?b=19d317b', import.meta.url).href; document.head.append(l); }
const chisto = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Кнопка, которая стирает бой (teryaet), срабатывает удержанием: заливается, пока держишь, отпустил — отмена. Случайный тычок бой не стирает, второго окна нет.
const DERZHAT = 550; let zh = null; const brosit = () => { if (!zh) return; clearTimeout(zh.t); zh.b.classList.remove('zh'); zh = null; otpustit(); };
addEventListener('pointerdown', e => { brosit(); const b = e.target.closest && e.target.closest('.pzs [data-derzhi]'); if (!b) return; b.classList.add('zh'); nachat(/sda/.test(b.dataset.m) ? 'sdat' : 'zanovo', DERZHAT); zh = { b, t: setTimeout(() => { brosit(); b.dataset.gotov = '1'; b.click(); }, DERZHAT) }; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, brosit, true);
addEventListener('click', e => { const b = e.target.closest && e.target.closest('.pzs [data-derzhi]'); if (b && !b.dataset.gotov && e.isTrusted && e.detail > 0) { e.stopImmediatePropagation(); e.preventDefault(); b.classList.remove('malo'); void b.offsetWidth; b.classList.add('malo'); /* коснулся коротко: строка качнулась, цена «удержи» загорелась */ } }, true); // с клавиатуры и из VoiceOver (detail 0) — сразу

// zag — заголовок, pod — готовая разметка под ним, glav { m, t } — главная кнопка (может не быть), prochie — строки { m, t, cena, teryaet, mesto 1…4: без него строки идут подряд }, внизу слева zvuk { m, t }, справа bag { m, t }
// Возврат из паузы в бой: поле растёт 0,35 с, числа и показатели ждут его (body.pzvyh), потом проявляются (body.pzpo). Следим за самим меню: закрывает его игра, не мы
let mestoP = null, konecP = 0, byla = false; const poslPauza = window.__pauzaMesto = () => mestoP && (byla || performance.now() - konecP < 300) ? mestoP : null; /* byla: игра закрывает меню и зовёт главный в одном такте, наблюдатель ещё не слышал */ // где стояло уменьшенное поле, если пауза закрылась только что: главный поднимает клетки с его Ядер
{ const M = document.getElementById('menu'), B = document.body; let t1 = 0, t2 = 0, t3 = 0; const stoit = () => !!M && M.classList.contains('on') && !!M.querySelector('.pzs');
  if (M) new MutationObserver(() => { const s = stoit(); if (s === byla) return; byla = s; clearTimeout(t3); if (s) { mestoP = null; t3 = setTimeout(() => { const p = document.getElementById('pole'), r = p && p.getBoundingClientRect(); if (r && r.width < innerWidth * .9) mestoP = { l: r.left, t: r.top, kx: r.width / innerWidth, ky: r.height / innerHeight }; }, 400); } else konecP = performance.now(); clearTimeout(t1); clearTimeout(t2); B.classList.remove('pzvyh', 'pzpo'); if (s || B.classList.contains('itg') || document.querySelector('.dv:not([hidden])')) return; /* домой или на итог: поле не возвращается */
    B.classList.add('pzvyh'); t1 = setTimeout(() => { B.classList.remove('pzvyh'); B.classList.add('pzpo'); t2 = setTimeout(() => B.classList.remove('pzpo'), 200); }, 350); }).observe(M, { attributes: true, attributeFilter: ['class'], childList: true }); }
const mera = () => document.body.style.setProperty('--pzd', (192 + (innerHeight - 667) * .581) / innerHeight / .84); addEventListener('resize', mera); // сам бой, без пустых краёв поля (.84 высоты), ростом 360 точек на экране 956 и 192 на экране 667
export const vid = ({ zag, pod = '', glav, prochie = [], zvuk, bag }) => { if (zvuk && /bag$/.test(zvuk.m)) { bag = zvuk; zvuk = null; } /* бой с другом кладёт сюда «Сообщить об ошибке» */ mera();
  return `<div class="pzs"><h1>${chisto(zag)}</h1>${pod}<div class="pzn">${glav ? `<button class="gl" data-m="${glav.m}">${chisto(glav.t)}</button>` : ''}${prochie.map((k, i) => `<button class="vtor" style="--n:${k.mesto || i + 1}" data-m="${k.m}"${k.teryaet ? ' data-derzhi="1"' : ''}><b>${chisto(k.t)}</b>${k.cena ? `<small>${chisto(k.cena)}</small>` : ''}</button>`).join('')}</div>${bag ? `<button class="pzb" data-m="${bag.m}">${chisto(bag.t).replace(/^[^\p{L}]+/u, '')}</button>` : ''}${zvuk ? `<button class="pzz" data-m="${zvuk.m}">${chisto(zvuk.t)}</button>` : ''}</div>`; };

let idet = null; // отсчёт один: новый снимает прежний
// mesto() → { x, y, r } своего Ядра на экране, pusk() пускает время. Возвращает отмену (открыли паузу снова, ушли домой).
export function vernut({ mesto, ms, pusk, tverdo = false }) { // tverdo — касание отсчёт не сокращает: бой вдвоём, кольцо у обоих одно
  if (idet) idet();
  const { x, y, r } = mesto(), k = document.createElement('i'); k.className = 'pzk'; k.style.cssText = `left:${x}px;top:${y}px;width:${2 * r}px;height:${2 * r}px;animation-duration:${ms}ms`;
  let t = 0; const snyat = () => { clearTimeout(t); k.remove(); removeEventListener('pointerdown', srazu, true); if (idet === snyat) idet = null; }, srazu = () => { snyat(); pusk(); };
  idet = snyat; document.body.append(k); if (!tverdo) addEventListener('pointerdown', srazu, true); t = setTimeout(srazu, ms); return snyat;
}
;(globalThis.__sb || (globalThis.__sb = {}))['19d317b'] = 1;
