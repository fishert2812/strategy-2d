// pauza.js, проба «Ядро — дверь обратно» (АРИЗ design/pauza_2412/ariz_pauza_yadro.md). Договор прежний: vid(), vernut(), polozhit().
// Поле не уезжает: оно гаснет на месте. Меню лежит отдельным слоем над полем: ▶ в середине экрана и на месте ⏸, под ним значки. Слов нет.
// Бой с другом и незнакомый набор кнопок идут в прежний вид (staraya/): там нужны вопросы словами.
import * as ST from './staraya/pauza.js';
import { nachat, otpustit } from './staraya/cena_palca.js';
const V = new URL(import.meta.url).search; // номер версии модуля — тот же у стилей и значков: телефон не возьмёт старые из запаса
if (!document.querySelector('link[data-pauza2]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.pauza2 = '1'; l.href = new URL('pauza.css' + V, import.meta.url).href; document.head.append(l); }
const chisto = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PREZHNYAYA = new URLSearchParams(location.search).get('pz') === '1'; // ?pz=1 — прежняя пауза на той же сборке, для сравнения
const DERZHAT = 600, ZNAK = { novaya: 'arrow-counter-clockwise', inoe: 'shuffle', inaya: 'squares-four', dom: 'house' }, PORYADOK = ['novaya', 'inoe', 'zvukp', 'inaya', 'dom'];
// <small> в кнопке — знак игре, что цена показана до касания: второго вопроса «Точно?» она не задаёт.
const ZN = {}, adrZn = i => new URL('pauza_ik/' + i + '.svg' + V, import.meta.url).href, zn = imya => `<i class="pzyz" style="--z:url(${ZN[imya] || adrZn(imya)})"></i>`;
for (const i of ['play', 'house', 'arrow-counter-clockwise', 'speaker-high', 'speaker-slash', 'flag', 'shuffle', 'bug']) fetch(adrZn(i)).then(r => r.ok ? r.text() : '').then(t => { if (t) ZN[i] = `data:image/svg+xml,${encodeURIComponent(t).replace(/[()']/g, c => '%' + c.charCodeAt(0).toString(16))}`; }).catch(() => {}); // значки лежат в самой странице до первой паузы: маска CSS просит файл заново, своим запросом, и на первой паузе кнопки стояли пустыми
const tiho = () => { try { return !!JSON.parse(localStorage.getItem('neon_tiho')); } catch (_) { return false; } };

export const polozhit = f => ST.polozhit(f); // поле нужно только показу цены при удержании (cena_palca)
export const vernut = ST.vernut;

export const vid = o => { const { glav, prochie = [], zvuk, bag, pod = '' } = o;
  if (PREZHNYAYA || !glav || glav.m !== 'dalshe' || prochie.some(k => !ZNAK[k.m]) || (zvuk && zvuk.m !== 'zvukp') || (bag && bag.m !== 'bag')) return ST.vid(o);
  const sdacha = !prochie.some(k => k.m === 'novaya'), l = [...prochie.filter(k => k.m !== 'inaya'), ...(zvuk ? [zvuk] : [])] /* «Другая игра» живёт на главном экране, туда ведёт дом: в паузе её нет */.sort((a, b) => PORYADOK.indexOf(a.m) - PORYADOK.indexOf(b.m)), srazu = !!document.querySelector('.pzy'); // звук перерисовал меню: второй раз оно не вылетает
  return `<div class="pzy${srazu ? ' srazu' : ''}"><div class="pzyp">${pod}</div><i class="pzyk"></i><button class="pzyg" data-m="${glav.m}" aria-label="${chisto(glav.t)}">${zn('play')}</button>`
    + l.map((k, i) => `<button class="pzyl${k.m === 'zvukp' ? ' zv' : ''}${k.m === 'zvukp' && tiho() ? ' net' : ''}" style="--i:${i}" data-m="${k.m}"${k.teryaet ? ' data-derzhi="1"' : ''} aria-label="${chisto(k.t)}">${zn(k.m === 'zvukp' ? (tiho() ? 'speaker-slash' : 'speaker-high') : k.m === 'dom' && sdacha && k.teryaet ? 'flag' : ZNAK[k.m])}${k.cena ? '<small hidden></small>' : ''}</button>`).join('')
    + `<button class="pzyv" data-m="${glav.m}" aria-label="${chisto(glav.t)}">${zn('play')}</button>` /* там, где была ⏸, теперь ▶: пауза снимается и тем же местом, которым ставилась */
    + (bag ? `<button class="pzyu" data-m="${bag.m}" aria-label="${chisto(bag.t)}">${zn('bug')}<span>${chisto(bag.t)}</span></button>` : '') + '</div>'; };

// Места. Роман 24.12 12:18: «странно что она на планете». Меню — отдельный слой над полем, оно не садится на Ядро: ▶ в середине экрана, значки рядом под ним.
function razlozhit() { for (const K of document.querySelectorAll('.pzy')) { const W = innerWidth, H = innerHeight, D = Math.max(108, Math.min(132, W * .3)), cx = W / 2, cy = H * .5, L = [...K.querySelectorAll('.pzyl')], n = L.length, shag = Math.min(96, (W - 80) / Math.max(1, n - 1));
  K.style.setProperty('--cx', cx + 'px'); K.style.setProperty('--cy', cy + 'px'); K.style.setProperty('--d', D + 'px');
  L.forEach((b, i) => { const x = cx + (i - (n - 1) / 2) * shag, y = cy + D / 2 + 64; b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--dx', cx - x + 'px'); b.style.setProperty('--dy', cy - y + 'px'); });
  if (!K.dataset.t) K.dataset.t = performance.now(); K.classList.add('gotovo'); } }
// Модуль могут взять дважды (поход с номером версии, другие игры без него): слушатели ставит только первый.
if (!window.__pauza2) { window.__pauza2 = true;
// Домой из паузы: клетки главного экрана поднимаются с двух Ядер. Поле у нас не уменьшено, поэтому его место — оно само. Прежний вид (бой с другом) отвечает сам.
{ const M = document.getElementById('menu'), prezhnee = window.__pauzaMesto; let byla = false, konec = 0; const stoit = () => !!M && M.classList.contains('on') && !!M.querySelector('.pzy');
  if (M) new MutationObserver(() => { const s = stoit(); if (s === byla) return; byla = s; if (!s) konec = performance.now(); }).observe(M, { attributes: true, attributeFilter: ['class'], childList: true });
  window.__pauzaMesto = () => { const st = prezhnee && prezhnee(); if (st) return st; if (!byla && performance.now() - konec > 300) return null; const p = document.getElementById('pole'), r = p && p.getBoundingClientRect(); return r ? { l: r.left, t: r.top, kx: r.width / innerWidth, ky: r.height / innerHeight } : null; }; }
new MutationObserver(razlozhit).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('resize', razlozhit);

// Кнопка, которая стирает бой, срабатывает удержанием: кольцо заполняется, на поле гаснут взятые планеты. Отпустил — всё вернулось. Короткое касание отвечает без слов: кольцо пробегает треть круга и откатывается.
let zh = null; const brosit = () => { if (!zh) return; clearTimeout(zh.t); zh.b.classList.remove('zh'); zh = null; otpustit(); };
addEventListener('pointerdown', e => { brosit(); const b = e.target.closest && e.target.closest('.pzy [data-derzhi]'); if (!b) return; b.classList.remove('malo'); b.classList.add('zh'); if (b.closest('#menu')) nachat(b.dataset.m === 'dom' ? 'sdat' : 'zanovo', DERZHAT); zh = { b, t: setTimeout(() => { brosit(); b.dataset.gotov = '1'; b.click(); }, DERZHAT) }; }, true);
const pokazat = b => { b.classList.remove('malo'); void b.offsetWidth; b.classList.add('malo'); b.dataset.uder = document.documentElement.lang === 'en' ? 'hold' : 'удерживай'; }; // показ без слов: кнопка сама «нажимается и держится», кольцо обходит круг и уходит
addEventListener('pointerup', () => { const b = zh && zh.b; brosit(); if (b && b.isConnected) pokazat(b); }, true); addEventListener('pointercancel', brosit, true);
addEventListener('click', e => { const b = e.target.closest && e.target.closest('.pzy [data-derzhi]'); if (b && !b.dataset.gotov && e.isTrusted && e.detail > 0) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); // короткое касание бой не стирает; показ удержания идёт с отпускания пальца (click на телефоне может не прийти) // с клавиатуры и из VoiceOver (detail 0) — сразу
// Касание мимо кнопок паузу не снимает (критики 24.12: промах между кнопками запускал бой). Дальше — только ▶.
}
