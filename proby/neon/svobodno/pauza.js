// pauza.js — одна пауза на всю игру: поход, стражи и режимы (АРИЗ design/put_igroka/ariz_pauza_2312.md).
// vid() — полный экран: сверху заголовок, в середине уменьшенный настоящий бой (его двигает pauza.css), ниже главная кнопка и действия, у каждого справа его цена. Второго вопроса «Точно?» нет: цену видно до касания.
// vernut() — бой после «Продолжить» ждёт руку: кольцо сходится к своему Ядру. Коснулся экрана — время пошло сразу, и это касание уже ход.
if (!document.querySelector('link[data-pauza]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.pauza = '1'; l.href = new URL('pauza.css', import.meta.url).href; document.head.append(l); }
const chisto = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Кнопка, которая стирает бой (teryaet), срабатывает удержанием: заливается, пока держишь, отпустил — отмена. Случайный тычок бой не стирает, второго окна нет.
const DERZHAT = 550; let zh = null; const brosit = () => { if (!zh) return; clearTimeout(zh.t); zh.b.classList.remove('zh'); zh = null; };
addEventListener('pointerdown', e => { brosit(); const b = e.target.closest && e.target.closest('.pzs [data-derzhi]'); if (!b) return; b.classList.add('zh'); zh = { b, t: setTimeout(() => { brosit(); b.dataset.gotov = '1'; b.click(); }, DERZHAT) }; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, brosit, true);
addEventListener('click', e => { const b = e.target.closest && e.target.closest('.pzs [data-derzhi]'); if (b && !b.dataset.gotov && e.isTrusted && e.detail > 0) { e.stopImmediatePropagation(); e.preventDefault(); b.classList.remove('malo'); void b.offsetWidth; b.classList.add('malo'); /* коснулся коротко: строка качнулась, цена «удержи» загорелась */ } }, true); // с клавиатуры и из VoiceOver (detail 0) — сразу

// zag — заголовок, pod — готовая разметка под ним, glav { m, t } — главная кнопка (может не быть), prochie — строки { m, t, cena, teryaet }, zvuk { m, t, vykl } — значок справа вверху, bag { m, t } — мелкая строка внизу
const DIN = v => `<svg width="26" height="24" fill="none" stroke="#c3d0e2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l6 5V4L7 9z" fill="#c3d0e2"/><path d="${v ? 'm17 9 6 6m0-6-6 6' : 'M17 8.5a5 5 0 0 1 0 7M20 5.5a9.5 9.5 0 0 1 0 13'}"/></svg>`;
export const vid = ({ zag, pod = '', glav, prochie = [], zvuk, bag }) => { if (zvuk && /bag$/.test(zvuk.m)) { bag = zvuk; zvuk = null; } /* бой с другом кладёт сюда «Сообщить об ошибке» */
  return `<div class="pzs"><h1>${chisto(zag)}</h1>${pod}<div class="pzn">${glav ? `<button class="gl" data-m="${glav.m}">${chisto(glav.t)}</button>` : ''}${prochie.map(k => `<button class="vtor" data-m="${k.m}"${k.teryaet ? ' data-derzhi="1"' : ''}><b>${chisto(k.t)}</b>${k.cena ? `<small>${chisto(k.cena)}</small>` : ''}</button>`).join('')}${bag ? `<button class="pzb" data-m="${bag.m}">${chisto(bag.t)}</button>` : ''}</div>${zvuk ? `<button class="pzz${zvuk.vykl ? ' net' : ''}" data-m="${zvuk.m}" aria-label="${chisto(zvuk.t)}">${DIN(zvuk.vykl)}</button>` : ''}</div>`; };

let idet = null; // отсчёт один: новый снимает прежний
// mesto() → { x, y, r } своего Ядра на экране, pusk() пускает время. Возвращает отмену (открыли паузу снова, ушли домой).
export function vernut({ mesto, ms, pusk }) {
  if (idet) idet();
  const { x, y, r } = mesto(), k = document.createElement('i'); k.className = 'pzk'; k.style.cssText = `left:${x}px;top:${y}px;width:${2 * r}px;height:${2 * r}px;animation-duration:${ms}ms`;
  let t = 0; const snyat = () => { clearTimeout(t); k.remove(); removeEventListener('pointerdown', srazu, true); if (idet === snyat) idet = null; }, srazu = () => { snyat(); pusk(); };
  idet = snyat; document.body.append(k); addEventListener('pointerdown', srazu, true); t = setTimeout(srazu, ms); return snyat;
}
