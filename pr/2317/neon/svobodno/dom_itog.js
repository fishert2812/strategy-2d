// dom_itog.js — ясный итог (itog_yasnyj.js) поверх сети «картин»: слова и кнопки приходят, когда камера встала. АРИЗ design/neon_svobodno/itog_2312/ariz_itog_yasnyj.md
// Своих решений у кнопок нет: каждая нажимает прежнюю кнопку итога, та стоит под слоем невидимая и держит место для камеры. Включает neon.json → svob.itog2.vkl
import { pokazat, ubrat } from './itog_yasnyj.js?b=503d386';
const POB = { dalshe: ':scope > .pob2 > .gl', esche: '.pob2 > :is([data-m="ureshche"], [data-m="pere"])', domoj: '.pob2 > [data-m="dom"]', drug: '.pob2 > [data-m="pobej"]' }, POR = { esche: '#esche', domoj: '#vmenu' };
export function sozdatItogDoma({ D, boj, vkl }) {
  const est = () => vkl() && !!(D.svob.itog2 && D.svob.itog2.vkl), nazhat = (gde, K) => k => { const b = gde.querySelector(K[k]); if (b) b.click(); };
  return { est, snyat(konec) { ubrat(konec); konec.classList.remove('ityes'); },
    // I — взятый бой (dom_neba_dannye.js → itog), d — дом: сколько боёв взято из скольких
    pobeda(menu, I, d, vsego) { if (!est()) return ubrat(menu); const b = boj(); menu.classList.add('ityes'); pokazat(menu, { ...b, vid: 'pohod', pobeda: true, boev: d.n, iz: vsego, novyj: I.nov, luchshe: I.pere && b.luchshe, dalshe: !d.konec, sled: I.faza || d.konec ? 0 : d.n + 1, drug: !!menu.querySelector(POB.drug) }, D, nazhat(menu, POB)); menu.classList.remove('ity-est'); /* сеть и прежняя разметка нужны: по ним стоит камера */ if (!menu.querySelector(POB.esche)) menu.querySelectorAll('.ity [data-k="esche"]').forEach(e => e.remove()); },
    porazhenie(konec, slovo) { konec.classList.toggle('ityes', est()); if (!est()) return ubrat(konec); pokazat(konec, { ...boj(), vid: 'pohod', pobeda: false, pochti: slovo }, D, nazhat(konec, POR)); konec.classList.remove('ity-est'); /* сеть и прежняя разметка нужны: по ним стоит камера */ } };
}
;(globalThis.__sb || (globalThis.__sb = {}))['503d386'] = 1;
