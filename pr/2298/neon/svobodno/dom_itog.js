// dom_itog.js — ясный итог (itog_yasnyj.js) поверх сети «картин»: слова и кнопки приходят, когда камера встала. АРИЗ design/neon_svobodno/itog_2312/ariz_itog_yasnyj.md
// Своих решений у кнопок нет: каждая нажимает прежнюю кнопку итога, та стоит под слоем невидимая и держит место для камеры. Включает neon.json → svob.itog2.vkl
import { pokazat as sloj, ubrat } from './itog_yasnyj.js?b=7ed0fcc';
const pokazat = (gde, ...q) => { sloj(gde, ...q); gde.classList.remove('ity-est'); }; // внутри меню живёт сам холст сети: прежние слова прячет index.html (.ityes), не слой
const POB = { dalshe: ':scope > .pob2 > .gl', esche: '.pob2 > :is([data-m="ureshche"], [data-m="pere"])', domoj: '.pob2 > [data-m="dom"]', drug: '.pob2 > [data-m="pobej"]' }, POR = { esche: '#esche', domoj: '#vmenu' };
export function sozdatItogDoma({ D, boj, vkl }) {
  const est = () => vkl() && !!(D.svob.itog2 && D.svob.itog2.vkl), nazhat = (gde, K) => k => { const b = gde.querySelector(K[k]); if (b) b.click(); };
  return { est, snyat(konec) { ubrat(konec); konec.classList.remove('ityes'); },
    // I — взятый бой (dom_neba_dannye.js → itog), d — дом: сколько боёв взято из скольких
    pobeda(menu, I, d, vsego) { if (!est()) return ubrat(menu); const b = boj(); menu.classList.add('ityes'); pokazat(menu, { ...b, vid: 'pohod', pobeda: true, boev: d.n, iz: vsego, novyj: I.nov, luchshe: I.pere && b.luchshe, dalshe: !d.konec, sled: I.faza || d.konec ? 0 : d.n + 1, drug: !!menu.querySelector(POB.drug) }, D, nazhat(menu, POB)); if (!menu.querySelector(POB.esche)) menu.querySelectorAll('.ity [data-k="esche"]').forEach(e => e.remove()); },
    // drugaya — { slovo, idti }: другая игра рядом с «Домой», «Ещё раз» остаётся на своём месте
    porazhenie(konec, slovo, drugaya) { konec.classList.toggle('ityes', est()); if (!est()) return ubrat(konec); pokazat(konec, { ...boj(), vid: 'pohod', pobeda: false, pochti: slovo, ...(drugaya ? { vtor: [{ k: 'drugaya', t: drugaya.slovo }, { k: 'domoj', t: D.tekst.itog2.domoj }] } : {}) }, D, k => k === 'drugaya' ? drugaya.idti() : nazhat(konec, POR)(k)); } };
}
;(globalThis.__sb || (globalThis.__sb = {}))['7ed0fcc'] = 1;
