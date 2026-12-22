// Своя оценка партии, ступень 1 «Качание» (галочка sv_ocenka, числа neon.json → svob.ocenka).
// АРИЗ: design/neon_svobodno/ocenka_2112/ariz_kachanie.md. Роман 21.12: «разбор как ставится рейтинг… понятно - точно логично - и предсказуемо».
// Гребень — самый большой перевес игрока в искрах. Яма — самый большой перевес соперника ПОСЛЕ того, как игрок вёл на porog искр.
// Яма без своего гребня не считается: её даёт форма уровня или игрок, который стоит нарочно (замер zamer/itog.md).
// Перевес засчитан, если держался derzhit_s секунд: один залп в полёте гребня и ямы не делает.
// Чистые функции: поле не читают, времени не знают. main.js даёт им время партии и искры сторон (logi.js → sily).
// Состояние — простой объект (лежит в S.oc и уходит в сохранение партии): okno — последние замеры [секунда, перевес игрока].
export const novaya = () => ({ greben: 0, grebenT: 0, grebenDol: 0, yama: 0, yamaT: 0, grebenDo: 0, okno: [], sled: 0 });

// Замер по часам партии: не чаще раза в shag_s. Кадр телефона приходит когда хочет — счёт от частоты кадров не зависит.
export function kadr(o, K, t, sily) { if (!K || t < o.sled) return o; o.sled = t + K.shag_s; const [moi, ego] = sily(); return shag(o, K, t, moi, ego); }

export function shag(o, K, t, moi, ego) {
  if (!K || t < K.ne_ranshe_s) return o;
  // Окно: все замеры за последние derzhit_s секунд и ещё один перед ними. Так окно всегда покрывает derzhit_s целиком,
  // как бы ни легли замеры. Пока такого замера нет (начало счёта), перевес не засчитан.
  const kraj = t - K.derzhit_s + 1e-6; o.okno.push([t, moi - ego]); while (o.okno.length > 1 && o.okno[1][0] <= kraj) o.okno.shift();
  if (o.okno[0][0] > kraj) return o;
  const vverh = Math.min(...o.okno.map(q => q[1])), vniz = Math.min(...o.okno.map(q => -q[1])); // перевес, который держался всё окно
  if (vverh > o.greben) { o.greben = vverh; o.grebenT = t; o.grebenDol = moi + ego ? moi / (moi + ego) : 0.5; }
  if (o.greben >= K.porog && vniz > o.yama) { o.yama = vniz; o.yamaT = t; o.grebenDo = o.greben; }
  return o;
}

// Ширина венца: 0 — нет, 1 — узкий, 2 — средний, 3 — широкий (границы K.venec по возрастанию).
export const shirina = (K, yama) => K.venec.filter(g => yama >= g).length;

// Итог партии. Победа из ямы — «venec». Поражение после гребня в длинной партии — «ugol». Иначе null.
// «Отыгрался» — правда, только если в конце игрок не позади. Победа по цели («Продержись» по таймеру, «Успей» по числу планет)
// может прийти в яме: тогда строки нет. dostoyal — победа по таймеру, её main.js называет сам.
export function itog(o, K, pobeda, dlit, dostoyal = false) {
  if (!K || !o) return null;
  const konec = o.okno.length ? o.okno[o.okno.length - 1][1] : 0; // перевес игрока на последнем замере
  if (pobeda) return !dostoyal && konec >= 0 && shirina(K, o.yama) ? { vid: 'venec', n: o.yama, shir: shirina(K, o.yama), greben: o.grebenDo } : null;
  return o.greben >= K.ugol_porog && dlit >= K.ugol_s ? { vid: 'ugol', n: o.greben, dol: o.grebenDol } : null;
}
// Победа-кадр для проверки вида: состояние «вёл, упал, вышел вперёд» без партии.
export function dlyaKadra(o) { return { ...novaya(), sled: 1e9, okno: [[0, 1]], ...o };
}

// Поля для журнала партии: по ним разбор сверяет оценку с ходом сил.
export const vZhurnal = o => ({ greben: o.greben, grebenT: +o.grebenT.toFixed(1), yama: o.yama, yamaT: +o.yamaT.toFixed(1) });
