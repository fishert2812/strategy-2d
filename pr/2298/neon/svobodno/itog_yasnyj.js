// itog_yasnyj.js — один ясный итог боя для похода, игр и случайного боя (АРИЗ design/neon_svobodno/itog_2312/ariz_itog_yasnyj.md).
// Три места, всегда в одном порядке: чем кончилось и что я сделал; что выросло; одна главная кнопка. Малое — внизу и не над главной кнопкой.
// Файл ничего не знает про бой и сеть: хозяин экрана зовёт itogYasnyj(o, T), ставит razmetka(I) поверх сети после движения и ловит нажатия по data-k.
// Слова: neon.json → tekst.itog2 (en.json — то же). Числа вида: neon.json → svob.itog2.
import { tx } from './teksty.js?b=7ed0fcc';
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// o.vid: 'pohod' — бой похода, 'igra' — одна из игр (Заговор, Гроздь, Бросок, Сверхновая), 'sluchaj' — случайный бой.
// o.pobeda; o.znak — знак боя из ocenka.js → znak ('venec', 'vel_ves', 'vyrval', 'boj', ''); o.yama — глубина для 'venec'; o.vremya — секунды боя;
// o.imya — имя игры или карты (для 'igra' и 'sluchaj'); o.boev и o.iz — сколько боёв похода взято после этого боя и из скольких; o.novyj — бой взят впервые;
// o.luchshe — переигровка лучше прежней (выросли свет или коса узла); o.pobed — побед в этой игре; o.pochti — одна строка, чего не хватило (слова хозяина);
// o.sdelal — своя строка «что я сделал» вместо знака и времени (игры, где счёт не в секундах: «Взял за 7 ходов»), до 34 знаков;
// o.vyroslo — своя строка «что выросло» ('' — пусто); o.gl и o.vtor — свои кнопки { k, t } (главная и до двух малых), когда у хозяина особый случай;
// o.prichina — чем кончился бой: 'yadro' — взято Ядро (планета со звездой ★). Тогда строка говорит причину простыми словами: «Взял чужое Ядро ★ за 0:37»,
// «Соперник взял твоё Ядро ★» (значок тот же, что на планете на поле). У победы со знаком боя (o.znak) стоит знак;
// o.dalshe — есть следующий бой; o.sled — его номер в походе по счёту (на кнопке «Бой 9 ›»; нет номера — «Дальше ›»); o.drug — можно позвать друга на этот бой. Ответ — что стоит на экране; пустых строк нет.
export function itogYasnyj(o, T = {}) {
  const t = (k, v) => tx(T, 'itog2.' + k, v), vr = o.vremya > 0 ? mmss(o.vremya) : '', pohod = o.vid === 'pohod';
  const zn = o.pobeda ? (o.znak === 'venec' ? t('venec', { n: o.yama || 0 }) : o.znak === 'vel_ves' ? t('vel_ves') : o.znak === 'vyrval' ? t('vyrval') : '') : '';
  const yad = o.prichina === 'yadro', sdelal = o.sdelal ? o.sdelal : o.pobeda ? (zn ? [zn, vr && t('za', { t: vr })].filter(Boolean).join(' · ') : yad ? (vr ? t('yadro_za', { t: vr }) : t('yadro_vzyal')) : vr ? t('vzyal_za', { t: vr }) : '') : o.pochti || t(yad ? 'yadro_poteryal' : 'pochti');
  let vyroslo = '';
  if (o.vyroslo != null) vyroslo = o.vyroslo;
  else if (o.pobeda && pohod) vyroslo = o.novyj ? t('boj_tvoj', { n: o.boev, iz: o.iz }) : o.luchshe ? t('luchshe') : '';
  else if (o.pobeda && o.vid === 'igra') vyroslo = t('igra_pobed', { i: o.imya || '', n: o.pobed || 1 });
  else if (o.pobeda) vyroslo = o.imya ? t('karta_vzyata', { i: o.imya }) : '';
  const gl = o.gl ? o.gl : o.pobeda ? (pohod && o.dalshe ? { k: 'dalshe', t: o.sled > 0 ? t('dalshe_boj', { n: o.sled }) : t('dalshe') } : o.vid === 'sluchaj' ? { k: 'novaya', t: t('novaya') } : { k: 'esche', t: t(pohod ? 'esche' : 'novaya_partiya') }) : { k: 'esche', t: t('esche') };
  const vtor = o.vtor ? o.vtor : [...(gl.k !== 'esche' ? [{ k: 'esche', t: t('esche') }] : o.vid === 'sluchaj' ? [{ k: 'novaya', t: t('novaya') }] : []), { k: 'domoj', t: t('domoj') }]; // случайный бой, поражение: «Новая карта» остаётся малой кнопкой
  return { pobeda: !!o.pobeda, titul: t(o.pobeda ? 'pobeda' : 'porazhenie'), sdelal, vyroslo, gl, vtor, drug: o.drug && o.pobeda ? { k: 'drug', t: t('drug') } : null };
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Разметка слоя итога. V — svob.itog2. Главная кнопка стоит на клетке игрока в сети (круг kletka_pt, низ на kletka_niz_pt выше безопасной зоны — место держит
// тред победы), строка «что выросло» — над клеткой, малые кнопки и ссылка другу — под ней. Полоса между верхом и клеткой свободна: там сеть и следующий бой.
export function razmetka(I, V) {
  const kn = (b, kl) => `<button class="${kl}" data-k="${b.k}">${esc(b.t)}</button>`;
  return `<div class="ity ${I.pobeda ? 'ity-pob' : 'ity-por'}" style="--ity-kn:${V.knopka_pt}px;--ity-mal:${V.malaya_pt}px;--ity-kl:${V.kletka_pt}px;--ity-kn-niz:${V.kletka_niz_pt}px">
<div class="ity-verh"><h1>${esc(I.titul)}</h1>${I.sdelal ? `<p class="ity-sd">${esc(I.sdelal)}</p>` : ''}</div>
<div class="ity-sred">${I.vyroslo ? `<p class="ity-vyr">${esc(I.vyroslo)}</p>` : ''}${kn(I.gl, 'ity-gl')}</div>
<div class="ity-niz"><div class="ity-vtor">${I.vtor.map(b => kn(b, 'ity-m')).join('')}</div>${I.drug ? kn(I.drug, 'ity-drug') : ''}</div></div>`;
}
// Стиль слоя. Слова стоят на сети без подложек; главная кнопка одна, самая яркая, всегда на одном месте.
export const STIL = `.ity-est>:not(.ity){display:none!important}
.ity{position:absolute;inset:0;pointer-events:none;font-family:'Inter',system-ui,sans-serif;color:#fff;text-align:center;--ity-bz:env(safe-area-inset-bottom,0px)}
.ity-verh{position:absolute;left:24px;right:24px;top:calc(env(safe-area-inset-top,0px) + 64px)}
.ity-verh h1{margin:0;font-family:var(--u-zag,inherit);font-size:34px;font-weight:800;letter-spacing:.01em;text-shadow:0 2px 18px rgba(0,0,0,.8)}
.ity-por h1{color:#ffc4dc}.ity-sd{margin:10px 0 0;font-size:17px;font-weight:600;color:#ffe08a;text-shadow:0 1px 10px rgba(0,0,0,.9)}.ity-por .ity-sd{color:#d5dcf5}
.ity button{pointer-events:auto;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ity-sred{position:absolute;left:50%;transform:translateX(-50%);width:min(300px,calc(100% - 48px));bottom:calc(var(--ity-bz) + var(--ity-kn-niz) + (var(--ity-kl) - var(--ity-kn)) / 2);display:flex;flex-direction:column;align-items:center}
.ity-vyr{margin:0 0 calc((var(--ity-kl) - var(--ity-kn)) / 2 + 14px);padding:6px 14px;border-radius:16px;background:rgba(4,6,16,.62);font-size:18px;font-weight:700;color:#fff}
.ity-gl{width:100%;height:var(--ity-kn);border:0;border-radius:calc(var(--ity-kn) / 2);background:#22d7f5;color:#04121c;font-size:20px;font-weight:800;box-shadow:0 0 30px rgba(34,215,245,.6)}
.ity-niz{position:absolute;left:24px;right:24px;bottom:calc(var(--ity-bz) + 10px);height:calc(var(--ity-mal) * 2 + 4px);display:flex;flex-direction:column;align-items:center;gap:4px}
.ity-vtor{display:flex;gap:10px;width:100%;max-width:300px}.ity-m{flex:1;height:var(--ity-mal);border:1px solid rgba(255,255,255,.22);border-radius:calc(var(--ity-mal) / 2);background:rgba(6,10,26,.6);color:#e6ebff;font-size:15px;font-weight:600}
.ity-drug{height:var(--ity-mal);border:0;background:none;color:#aebbe2;font-size:14px;text-decoration:underline;text-underline-offset:3px}`;
// Поставить итог в kuda после движения сети: o — как у itogYasnyj, P — neon.json целиком, naKnopku(k) — что нажали: 'dalshe', 'novaya', 'esche', 'domoj', 'drug'.
// Вернёт то, что показано. ubrat(kuda) — снять слой. Пока слой стоит, остальное содержимое kuda скрыто (класс ity-est): прежние кнопки живы, их можно нажимать кодом.
export function pokazat(kuda, o, P, naKnopku) {
  if (!document.getElementById('ity-stil')) { const st = document.createElement('style'); st.id = 'ity-stil'; st.textContent = STIL; document.head.append(st); }
  ubrat(kuda); const I = itogYasnyj(o, P.tekst), d = document.createElement('div'); d.innerHTML = razmetka(I, P.svob.itog2); const el = d.firstElementChild; kuda.append(el); kuda.classList.add('ity-est');
  el.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) naKnopku(b.dataset.k); }); return I;
}
export const ubrat = kuda => { const el = kuda.querySelector(':scope > .ity'); if (el) el.remove(); kuda.classList.remove('ity-est'); };
;(globalThis.__sb || (globalThis.__sb = {}))['7ed0fcc'] = 1;
