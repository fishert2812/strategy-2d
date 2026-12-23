// Итог партии в одну кнопку (галочка itog1): одно слово на состояние и не больше двух строк текста.
// Главное — что случилось (звёзды, узел), мелко — как (время, что даст следующую звезду). Роман жмёт сразу и не читает.
import { tx } from './teksty.js?b=9e90e7d';
export function itogKnopki({ pobeda, tren, vyzov, zvezd, pere }, T = {}) { // главная кнопка: что начнётся по слову; второстепенное — «↻ Ещё раз» ради звёзд и «Карта»
  const gl = vyzov || tren ? { k: 'povtor', t: tx(T, 'itog.kn_esche') } : pobeda ? { k: 'dalshe', t: tx(T, 'itog.kn_dalshe') } : { k: 'revansh', t: tx(T, 'itog.kn_revansh') };
  return { gl, vtor: [...(pere && pobeda && !tren && !vyzov && zvezd != null && zvezd < 3 ? [{ k: 'pere', t: tx(T, 'itog.kn_pere') }] : []), { k: 'karta', t: tx(T, 'karta.karta') }] };
}
// Что засчитывает партия (галочка pere): обычная и реванш на том же поле двигают узел и серию; переигровка зажжённого узла даёт
// только звёзды; вызов дня и старый «Повторить партию» не засчитывают ничего.
export const schet = p => !p ? { put: true, zvezdy: true } : p.karta != null || p.vyzov || p.povtor || p.vecher ? { put: false, zvezdy: false } : p.pere ? { put: false, zvezdy: true } : { put: true, zvezdy: true };
export const luchshe = (zv, st, n) => n > (zv[st] || 0) ? { ...zv, [st]: n } : zv; // звёзды узла: в телефоне лучшее
// o: pobeda, tren, vyzov (строка вызова дня), zv (звёзды строкой), zvPodsk (что даст следующую ☆), sobytie (что с узлом),
// zvanie (новое звание), final, rekord (первый новый рекорд), stat (время и захваты). Вернёт [главная строка, мелкая строка].
export function itogStroki(o, T = {}) {
  const gl = o.vyzov || o.final || (o.tren ? tx(T, 'itog.povtor') : [o.pobeda ? o.zv : '', o.zvanie ? tx(T, 'itog.zvanie', { z: o.zvanie }) : o.sobytie].filter(Boolean).join(' · '));
  const mel = [o.stat, o.zvPodsk || (o.rekord ? tx(T, 'itog.rekord_m', { r: o.rekord }) : '')].filter(Boolean).join(' · ');
  return [gl, mel].filter(Boolean);
}
// Победа в походе показывается на карте (галочка itogk); поражение, переигровка и вызов дня — окном итога поверх поля.
export const naKarte = o => !!(o.itogk && o.pobeda && o.sop && o.karta && !o.vyzov && !o.tren);
;(globalThis.__sb || (globalThis.__sb = {}))['9e90e7d'] = 1;
