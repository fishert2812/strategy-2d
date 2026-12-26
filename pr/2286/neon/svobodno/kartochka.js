// kartochka.js — карточка звезды боя на новом доме (доска, строка 17; АРИЗ design/neon_dom/ariz_kartochka_1812.md; план 18.12, раздел 5.8).
// Касание звезды боя открывает шторку: имя боя, «бой n из m», три ★ с условием под каждой, мой рекорд и рекорд друга, «Играть».
// Модуль собирает только разметку. d: imya, boj — подпись «бой n из m», zvezd — сколько звёзд уже взято (0–3),
// usl — три условия по порядку звёзд, rek — готовая строка рекордов (или ''). kn(k, t, gl) — кнопка меню. K: T — тексты (igrat).
export function sozdat(GS, K) {
  const chist = s => String(s == null ? '' : s).replace(/[<>&"]/g, '');
  return {
    html(d, kn) { const n = Math.max(0, Math.min(3, d.zvezd | 0));
      return `<h1>${chist(d.imya)}</h1><p class="tih">${chist(d.boj)}</p><div class="dkart">${[0, 1, 2].map(i => `<span><i class="${i < n ? 'da' : ''}">★</i><b>${chist(d.usl[i])}</b></span>`).join('')}</div>` + (d.rek || '') + kn('dalshe', K.T.igrat, true); },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['27862ec'] = 1;
