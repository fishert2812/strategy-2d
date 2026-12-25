// Режим «телефон замедлен» (АРИЗ design/neon_nagrev/ariz_rovno_2412.md). Правил здесь нет, страницы и видеочипа тоже: только счёт.
// iPhone в экономии заряда или при сильном нагреве сам даёт странице 30 кадров в секунду вместо 60. Этого не отменить, но бой можно облегчить:
// поле рисуется с чёткостью K.chetkost вместо полной. Игра узнаёт режим по ритму кадров: середина интервалов последних K.okno кадров
// не меньше K.vkl_ms при нашем коде легче K.nash_ms (кадр долгий не из-за игры). Назад — когда середина не больше K.vykl_ms; между порогами ничего не меняется.
// Решение принимает только reshit() — main.js зовёт его в начале боя (chetkNachalo): смена размера холста посреди боя стоила кадр 64–66 мс.
// Не считаются: кадры длиннее K.propusk_ms (страница была скрыта или стояла), первые K.zagruzka_s секунд после первого кадра (загрузка), всё окно после sbros().
export function sozdatMedlenno(K, mozhno = true) {
  const okno = [], nash = []; let vkl = false, t0 = null, pom = { v: 0, ser: 0 };
  const ser = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  return {
    kadr(now, d, n) { if (!K) return; if (t0 == null) t0 = now; if (now - t0 < K.zagruzka_s * 1000 || !(d > 0) || d > K.propusk_ms) return; okno.push(d); nash.push(n); if (okno.length > K.okno) { okno.shift(); nash.shift(); } },
    sbros() { okno.length = 0; nash.length = 0; },
    reshit() { if (!K || !mozhno || okno.length < K.okno) return vkl; const s = ser(okno); if (!vkl && s >= K.vkl_ms && ser(nash) < K.nash_ms) vkl = true; else if (vkl && s <= K.vykl_ms) vkl = false; pom = { v: vkl ? 1 : 0, ser: Math.round(s) }; return vkl; },
    vkl: () => vkl, chetkost: () => vkl ? K.chetkost : 0, pometka: () => pom /* в письмо партии: был ли режим и середина интервалов на миг решения */
  }; }
;(globalThis.__sb || (globalThis.__sb = {}))['a67bb76'] = 1;
