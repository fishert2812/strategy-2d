// dom_chisto.js — чистый дом: сеть вверху спокойна, внизу настоящие кнопки — «Играть», «Вдвоём», «Вся сеть» и ряд остальных игр с маленьким полем и названием. АРИЗ design/neon_dom/ariz_chistyj_dom_2312.md
// Своих кнопок нет: прежние кнопки меню (.gl, .dokk, .nebrezh) стоят на своих местах и видны, вид — index.html → body.chisto. Числа — neon.json → dom_set.chisto
import { sozdatSceny } from './dom_sceny.js?b=35aebda';
export function sozdat({ N, uzel, menu, TX }) {
  const polya = {}; // картинка поля рисуется один раз на игру
  function pole(k) { if (polya[k]) return polya[k]; const [w, h] = N.pole, c = document.createElement('canvas'); c.width = w * 3; c.height = h * 3; const x = c.getContext('2d'); x.scale(3, 3); const S = sozdatSceny(x, uzel); if (S.est(k)) S.ris(k, w / 2, h / 2, h * 0.44, N.mig[k] || 1); const i = new Image(); i.alt = ''; i.src = c.toDataURL(); return polya[k] = i; }
  return {
    // ряд игр: q = [{ e — кнопка, k — игра, imya }], boj — имя следующего боя
    ryad(q, boj) { const kr = menu.querySelector(':scope > .dokk.pr small'); if (kr && kr.textContent !== TX('karta')) kr.textContent = TX('karta'); const ig = menu.querySelector(':scope > .gl'); if (ig) ig.dataset.boj = boj || ''; /* под словом «Играть» — какой бой */ let z = menu.querySelector(':scope > .chzag'); if (q.length && !z) { z = document.createElement('p'); z.className = 'chzag'; z.textContent = TX('drugie'); menu.appendChild(z); } else if (!q.length && z) z.remove(); menu.style.setProperty('--chn', q.length); q.forEach(({ e, k, imya }, i) => { e.style.setProperty('--chi', i); if (e.dataset.chisto === k + imya) return; e.dataset.chisto = k + imya; const b = document.createElement('b'); b.textContent = imya; e.replaceChildren(pole(k), b); }); },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['35aebda'] = 1;
