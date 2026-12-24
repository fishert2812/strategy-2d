// Поля пробы «Портал-пушка»: адрес ?portal=1 сразу открывает бой на поле с порталами, «Ещё» даёт следующее по кругу. Поля — vertushka.json.
// Подменяет в случайном бое только выбор карты; всё остальное (итог, кнопки, соперник) прежнее. Прогресс похода эти бои не трогают.
const OT = 990000; // зёрна пробы: у настоящих карт таких нет
export function nadet(SL, J) { const K = SL.K, karta = K.karta, sp = J.spisok; let n = -1;
  K.karta = (z, ...a) => { const p = z > OT && sp[z - OT - 1]; return p ? { zerno: z, v: 1, imya: p.imya, lico: { s: 'portal', b: '', f: '', z: [] }, yadro: p.yadro, doma: p.doma, sv: p.sv, zakony: [] } : karta(z, ...a); };
  K.sleduyushchaya = () => OT + 1 + (n = (n + 1) % sp.length);
  return zerno => SL.nachat(zerno && sp[zerno - 1] ? OT + (n = zerno - 1) + 1 : K.sleduyushchaya()); }
;(globalThis.__sb || (globalThis.__sb = {}))['b66d129'] = 1;
