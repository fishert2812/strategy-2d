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

// Фаза затмения: 0 — нет, 1 — частное, 2 — глубокое, 3 — полное (границы K.venec по возрастанию).
export const shirina = (K, yama) => K.venec.filter(g => yama >= g).length;

// Итог партии. Победа из ямы — «venec». Поражение после гребня в длинной партии — «ugol». Иначе null.
// poCeli — победа по цели уровня («Продержись» по таймеру, «Успей» по числу планет), её называет main.js. Она может прийти в яме,
// слово «отыгрался» было бы неправдой: строки нет. Обычная победа — взято Ядро соперника: это и есть «отыгрался», даже из отставания.
export function itog(o, K, pobeda, dlit, poCeli = false) {
  if (!K || !o) return null;
  if (pobeda) return !poCeli && shirina(K, o.yama) ? { vid: 'venec', n: o.yama, shir: shirina(K, o.yama), greben: o.grebenDo } : null;
  return o.greben >= K.ugol_porog && dlit >= K.ugol_s ? { vid: 'ugol', n: o.greben, dol: o.grebenDol } : null;
}
// Кадр итога для проверки вида: гребень и яма поставлены рукой, счёт дальше не идёт.
export function dlyaKadra(o) { return { ...novaya(), sled: 1e9, ...o };
}

// Ступень 2 «Затмение»: фазы затмения звёзд карты. z — запись телефона { ключ уровня: глубина ямы лучшей победы на нём }.
// Победа из ямы глубже прежней делает затмение полнее; победа без качания и поражение его не трогают. Фаза не убывает.
export function luchshaya(z, kl, r) { const n = r && r.vid === 'venec' ? r.n : 0; return n > ((z || {})[kl] || 0) ? { ...(z || {}), [kl]: n } : z || {}; }
// Фазы для карты: { ключ уровня: 1 | 2 | 3 }. Уровни без затмения в ответ не идут.
export function vency(K, z) { const r = {}; if (K && z) for (const k in z) { const n = shirina(K, z[k]); if (n) r[k] = n; } return r; }

// Поля для журнала партии: по ним разбор сверяет оценку с ходом сил.
export const vZhurnal = o => ({ greben: o.greben, grebenT: +o.grebenT.toFixed(1), yama: o.yama, yamaT: +o.yamaT.toFixed(1) });
