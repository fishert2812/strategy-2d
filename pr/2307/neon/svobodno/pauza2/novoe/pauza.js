// pauza.js, проба «Ядро — дверь обратно» (АРИЗ design/pauza_2412/ariz_pauza_yadro.md). Договор прежний: vid(), vernut(), polozhit().
// Поле не уезжает: оно гаснет на месте. Своё Ядро становится кнопкой ▶, остальные действия выходят из него значками. Слов нет.
// Бой с другом и незнакомый набор кнопок идут в прежний вид (staraya/): там нужны вопросы словами.
import * as ST from './staraya/pauza.js?b=5c14d14';
import { nachat, otpustit } from './staraya/cena_palca.js?b=5c14d14';
if (!document.querySelector('link[data-pauza2]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.pauza2 = '1'; l.href = new URL('pauza.css?b=5c14d14', import.meta.url).href; document.head.append(l); }
const chisto = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PREZHNYAYA = new URLSearchParams(location.search).get('pz') === '1'; // ?pz=1 — прежняя пауза на той же сборке, для сравнения
const DERZHAT = 600, ZNAK = { novaya: 'arrow-counter-clockwise', inoe: 'shuffle', inaya: 'squares-four', dom: 'house' }, PORYADOK = ['novaya', 'inoe', 'zvukp', 'inaya', 'dom'];
// <small> в кнопке — знак игре, что цена показана до касания: второго вопроса «Точно?» она не задаёт.
const zn = imya => `<i class="pzyz" style="--z:url(${new URL('pauza_ik/' + imya + '.svg', import.meta.url).href})"></i>`;
for (const i of ['play', 'house', 'arrow-counter-clockwise', 'speaker-high', 'speaker-slash']) new Image().src = new URL('pauza_ik/' + i + '.svg', import.meta.url).href; // значки готовы до первой паузы
const tiho = () => { try { return !!JSON.parse(localStorage.getItem('neon_tiho')); } catch (_) { return false; } };

let pole = null; export const polozhit = f => { pole = f; ST.polozhit(f); };
export const vernut = ST.vernut;
if (!window.__pauzaMesto) window.__pauzaMesto = () => null;

export const vid = o => { const { glav, prochie = [], zvuk, bag, pod = '' } = o;
  if (PREZHNYAYA || !glav || glav.m !== 'dalshe' || prochie.some(k => !ZNAK[k.m]) || (zvuk && zvuk.m !== 'zvukp') || (bag && bag.m !== 'bag')) return ST.vid(o);
  const sdacha = !prochie.some(k => k.m === 'novaya'), l = [...prochie.filter(k => k.m !== 'inaya'), ...(zvuk ? [zvuk] : [])] /* «Другая игра» живёт на главном экране, туда ведёт дом: в паузе её нет */.sort((a, b) => PORYADOK.indexOf(a.m) - PORYADOK.indexOf(b.m)), srazu = !!document.querySelector('.pzy'); // звук перерисовал меню: второй раз оно не вылетает
  return `<div class="pzy${srazu ? ' srazu' : ''}"><div class="pzyp">${pod}</div><i class="pzyk"></i><button class="pzyg" data-m="${glav.m}" aria-label="${chisto(glav.t)}">${zn('play')}</button>`
    + l.map((k, i) => `<button class="pzyl${k.m === 'zvukp' ? ' zv' : ''}${k.m === 'zvukp' && tiho() ? ' net' : ''}" style="--i:${i}" data-m="${k.m}"${k.teryaet ? ' data-derzhi="1"' : ''} aria-label="${chisto(k.t)}">${zn(k.m === 'zvukp' ? (tiho() ? 'speaker-slash' : 'speaker-high') : k.m === 'dom' && sdacha && k.teryaet ? 'flag' : ZNAK[k.m])}${k.cena ? '<small hidden></small>' : ''}</button>`).join('')
    + `<button class="pzyv" data-m="${glav.m}" aria-label="${chisto(glav.t)}">${zn('play')}</button>` /* там, где была ⏸, теперь ▶: пауза снимается и тем же местом, которым ставилась */
    + (bag ? `<button class="pzyu" data-m="${bag.m}" aria-label="${chisto(bag.t)}">${zn('bug')}</button>` : '') + '</div>'; };

// Места: ▶ стоит на своём Ядре, значки веером со стороны середины экрана. В других играх своего Ядра у нас нет: ▶ внизу посередине.
function razlozhit() { for (const K of document.querySelectorAll('.pzy')) { const W = innerWidth, H = innerHeight; let y = null;
  if (K.closest('#menu') && pole) try { y = pole().find(d => d.hq && d.vlad === 1); } catch (_) {}
  const svoe = !!y && y.y > H * .45 && y.y < H - 50 && y.x > 70 && y.x < W - 70; if (!svoe) y = { x: W / 2, y: H - Math.max(150, H * .2), r: 48 }; // своё Ядро на месте — оно и есть кнопка, сквозь окно в тёмном слое; нет — светлый круг внизу
  const D = svoe ? Math.max(120, Math.min(170, y.r * 3)) : 124 /* кольцо шире щитов Ядра: оно их не режет */, cx = y.x, cy = y.y, L = [...K.querySelectorAll('.pzyl')], n = L.length, R = D / 2 + 50;
  const shag = n > 1 ? Math.min(60, 170 / (n - 1)) : 0, a0 = Math.atan2(cy - H * .42, W / 2 - cx) * 180 / Math.PI;
  K.classList.toggle('yadro', svoe); K.style.setProperty('--cx', cx + 'px'); K.style.setProperty('--cy', cy + 'px'); K.style.setProperty('--d', D + 'px'); K.style.setProperty('--r', y.r + 'px');
  L.forEach((b, i) => { const a = (a0 + shag * (n - 1) / 2 - shag * i) * Math.PI / 180, x = Math.max(40, Math.min(W - 40, cx + R * Math.cos(a))), yy = Math.max(84, Math.min(H - 44, cy - R * Math.sin(a)));
    b.style.left = x + 'px'; b.style.top = yy + 'px'; b.style.setProperty('--dx', cx - x + 'px'); b.style.setProperty('--dy', cy - yy + 'px'); });
  if (!K.dataset.t) K.dataset.t = performance.now(); K.classList.add('gotovo'); } }
new MutationObserver(razlozhit).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('resize', razlozhit);

// Кнопка, которая стирает бой, срабатывает удержанием: кольцо заполняется, на поле гаснут взятые планеты. Отпустил — всё вернулось. Короткое касание отвечает без слов: кольцо пробегает треть круга и откатывается.
let zh = null; const brosit = () => { if (!zh) return; clearTimeout(zh.t); zh.b.classList.remove('zh'); zh = null; otpustit(); };
addEventListener('pointerdown', e => { brosit(); const b = e.target.closest && e.target.closest('.pzy [data-derzhi]'); if (!b) return; b.classList.remove('malo'); b.classList.add('zh'); if (b.closest('#menu')) nachat(b.dataset.m === 'dom' ? 'sdat' : 'zanovo', DERZHAT); zh = { b, t: setTimeout(() => { brosit(); b.dataset.gotov = '1'; b.click(); }, DERZHAT) }; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, brosit, true);
addEventListener('click', e => { const b = e.target.closest && e.target.closest('.pzy [data-derzhi]'); if (b && !b.dataset.gotov && e.isTrusted && e.detail > 0) { e.stopImmediatePropagation(); e.preventDefault(); b.classList.remove('malo'); void b.offsetWidth; b.classList.add('malo'); } }, true); // с клавиатуры и из VoiceOver (detail 0) — сразу
// Касание замершего поля мимо кнопок — тоже «дальше»: так ждёт рука. Первые 0,4 с не считаем: это хвост касания, которое открыло паузу.
addEventListener('click', e => { const K = e.target.closest && e.target.closest('.pzy'); if (!K || e.target !== K || performance.now() - (+K.dataset.t || 0) < 400) return; const g = K.querySelector('.pzyg'); if (g) g.click(); });
;(globalThis.__sb || (globalThis.__sb = {}))['5c14d14'] = 1;
