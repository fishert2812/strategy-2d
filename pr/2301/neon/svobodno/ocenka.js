// Своя оценка партии, ступень 1 «Качание» (галочка sv_ocenka, числа neon.json → svob.ocenka).
// АРИЗ: design/neon_svobodno/ocenka_2112/ariz_kachanie.md. Роман 21.12: «разбор как ставится рейтинг… понятно - точно логично - и предсказуемо».
// Гребень — самый большой перевес игрока в искрах. Яма — самый большой перевес соперника ПОСЛЕ того, как игрок вёл на porog искр.
// Яма без своего гребня не считается: её даёт форма уровня или игрок, который стоит нарочно (замер zamer/itog.md).
// Перевес засчитан, если держался derzhit_s секунд: один залп в полёте гребня и ямы не делает.
// Чистые функции: поле не читают, времени не знают. main.js даёт им время партии и искры сторон (logi.js → sily).
// Состояние — простой объект (лежит в S.oc и уходит в сохранение партии): okno — последние замеры [секунда, перевес игрока].
export const novaya = () => ({ greben: 0, grebenT: 0, grebenDol: 0, yama: 0, yamaT: 0, grebenDo: 0, okno: [], sled: 0 });

// Замер по часам партии: не чаще раза в shag_s. Кадр телефона приходит когда хочет — счёт от частоты кадров не зависит.
export function kadr(o, K, t, sily) { if (!K || t < o.sled) return o; o.sled = t + K.shag_s; const [moi, ego] = sily(); hodShag(o, K, t, moi, ego); return shag(o, K, t, moi, ego); }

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

// Ступень 3, шаг 0: след боя (АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md). Только запись, вида пока нет.
// Ход боя: каждые K.sled.shag_s секунд — средняя доля перевеса игрока (мои − его) / (мои + его), от −1 до 1. Счёт идёт с первой секунды.
// Лежит в o.hod (уходит в сохранение партии); hodS и hodN — сумма и число замеров текущего отрезка.
export function hodShag(o, K, t, moi, ego) {
  const H = K && K.sled; if (!H) return o; if (!o.hod) { o.hod = []; o.hodS = 0; o.hodN = 0; }
  const dl = moi + ego ? (moi - ego) / (moi + ego) : 0; o.hodS += dl; o.hodN++; if (o.hodSt == null) o.hodSt = Math.min(0, dl); const gl = dl - o.hodSt; if (!(o.hodDno <= gl)) o.hodDno = +gl.toFixed(2); // hodDno — самое глубокое отставание за бой: по нему «Вёл весь бой» честное.
  // Считается от старта (hodSt): бой, где уровень сам ставит игрока позади (стражи), знак не закрывает с первой секунды; глубже старта — уже отставание игрока
  if (t >= (o.hod.length + 1) * H.shag_s) { const v = +(o.hodS / o.hodN).toFixed(2); while (t >= (o.hod.length + 1) * H.shag_s) o.hod.push(v); o.hodS = 0; o.hodN = 0; }
  return o;
}
// След боя: ход, сжатый до K.sled.chastej равных частей боя. Каждая часть — средняя доля перевеса. Замеров нет — null.
export function sled(o, K) {
  const H = K && K.sled, h = o && o.hod ? (o.hodN ? [...o.hod, o.hodS / o.hodN] : o.hod) : [], L = h.length, N = H ? H.chastej : 0, r = []; if (!L || !N) return null;
  for (let i = 0; i < N; i++) { const a = Math.min(L - 1, Math.floor(i * L / N)), b = Math.max(a + 1, Math.floor((i + 1) * L / N)); let q = 0; for (let j = a; j < b; j++) q += h[j]; r.push(+(q / (b - a)).toFixed(2)); }
  return r;
}
// В скольких частях боя игрок вёл.
export const vel = s => (s || []).filter(v => v > 0).length;
// Какой след помнит звезда уровня. z — запись телефона { ключ уровня: { s: след, y: глубина ямы этой победы или 0 } }.
// Правило: звезда помнит победу с самым глубоким затмением (диск и след — один бой). Среди побед без затмения — ту, где игрок вёл
// в большем числе частей; при равенстве — новую. Победа хуже записанной запись не меняет.
// Память узла (версия 3.0): узел помнит лучшее по каждой черте отдельно и ничего не теряет. p — прежняя память или пусто, s — след новой победы, t — её время.
// s — в каждой части боя лучший перевес из всех побед (тёмный сектор светлеет, когда в этой части боя игрок хоть раз вёл); dn — самое глубокое отставание, из которого победил;
// kn — самая поздняя смена лидера (1 — верх взят в последней части); t — самая долгая победа, с; n — сколько побед помнит.
export function pamyat(p, s, t) {
  const N = s.length; let k = N; while (k > 0 && s[k - 1] > 0) k--; p = p || {};
  return { s: s.map((v, i) => Math.max(v, p.s && p.s[i] != null ? p.s[i] : -1)), dn: Math.max(p.dn || 0, +Math.max(0, -Math.min(...s)).toFixed(2)), kn: Math.max(p.kn || 0, N > 1 ? +(k / (N - 1)).toFixed(3) : 0), t: Math.max(p.t || 0, Math.round(t || 0)), n: (p.n || 0) + 1 };
}
// O — svob.ocenka.odna: с ним запись с более сильным знаком («Вёл весь бой») не уступает более слабой переигровке с тем же числом частей.
export function sledLuchshij(z, kl, s, r, d, t, O) {
  const b = (z || {})[kl], y = r && r.vid === 'venec' ? r.n : 0; if (!s) return z || {};
  const kand = d == null ? { s, y } : { s, y, d }, sn = O ? sila(kand, O) : 0, sb = O && b ? sila(b, O) : 0;
  const nov = !b || y > b.y || y === b.y && (sn > sb || sn === sb && vel(s) >= vel(b.s)) ? kand : { ...b };
  nov.p = pamyat(b ? b.p || pamyat(null, b.s, 0) : null, s, t); return { ...(z || {}), [kl]: nov }; // запись без памяти (до версии 3.0) начинает память со своего следа
}
// «Вёл весь бой» — только если игрок ни разу не отстал глубже O.vel_dno (z.d — самое глубокое отставание боя; в старой записи его нет — берём худшую часть следа).
// Знак взятого боя по записи следа { s, y } (ступень 3, шаг Б): затмение, «вёл весь бой», «вырвал в конце», просто бой; '' — победа старая, следа нет.
export const znak = (z, O) => !z || !z.s ? '' : z.y ? 'venec' : vel(z.s) >= O.vel_ves && (z.d == null ? Math.min(...z.s) : z.d) > -O.vel_dno ? 'vel_ves' : vel(z.s) <= O.vyrval ? 'vyrval' : 'boj';
// Насколько знак «сильный»: бой без следа первым зовёт переиграть, потом «вырвал», потом обычный.
export const sila = (z, O) => ['', 'vyrval', 'boj', 'vel_ves', 'venec'].indexOf(znak(z, O));
;(globalThis.__sb || (globalThis.__sb = {}))['d9f97ab'] = 1;
