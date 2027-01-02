// posled_udar.js — последний удар боя виден до итога (АРИЗ design/posled_udar_0101/ariz_posled_udar.md, доска 195).
// Когда бой уже решён, но решающие искры ещё в пути, время для глаза растягивается. Правил здесь нет: партию S не меняет, секунд боя столько же.
// Решён ли бой, говорит не догадка, а сам бой: копия поля (proba_zalpa.js → kopiya) проигрывается на okno_s вперёд тем же sim.js → shag.
// U = sozdat(K, { shag, kopiya, rPop }); U.tik(S, P, dtR) — каждый кадр до шага боя: во сколько раз медленнее идёт бой (1 — как всегда). U.sost() — { kto, id, e } | null: чей удар, по какому Ядру, насколько наклонить поле (0…1).
// U.iskra() — номер решающей искры, −1 — нет.
// K — ekran_itog.json → posled_udar: { okno_s и medl — [моя победа, моё поражение]: okno_s — за сколько секунд боя до падения начинаем, medl — скорость времени в самом медленном месте, vhod_s — за сколько настоящих секунд время вязнет, max_s — дольше не держим, naezd — какую долю наезда итога поле проходит до удара, shag_s — шаг копии, chasto_s — как часто проверяем, секунд боя, opozd_s — Ядро не пало в срок: отпускаем, otdyh_s — после этого столько секунд боя не пробуем }
const pl = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q);
export function sozdat(K, { shag, kopiya, rPop }) {
  let Sx = null, u = null, e = 0, kto = 0, id = -1, zanovo = -1, tP = -1, sch = { nachal: 0, zrya: 0, prob: 0, s: 0 };
  // хватит ли искр рядом с Ядром, чтобы его взять: дешёвый отсев, чтобы не копировать поле каждый кадр. Каждая снимает не больше ves_max
  function blizko(S, P) { for (const h of S.doma) { if (h.tip !== 'hq' || !h.vlad) continue; const R = rPop(P, h); let n = 0; for (const w of S.voiny) if (w.vlad !== h.vlad && !w.ubit && Math.hypot(w.x - h.x, w.y - h.y) < R + K.dal) n++; if (n && n * K.ves_max >= h.n) return true; } return false; }
  function vpered(S, P) { sch.prob++; const C = kopiya(S), t0 = C.t, doma = C.doma.map(d => d.vlad); let isk = -1; while (!C.itog && C.t < t0 + K.okno_s[0]) { shag(C, P, K.shag_s); if (C.itog) { const z = C.sob.find(q => q.tip === 'zahvat' && q.isk != null && C.doma[q.dom].tip === 'hq'); if (z) isk = z.isk; } C.sob.length = 0; } if (!C.itog || C.t > t0 + K.okno_s[C.itog === 1 ? 0 : 1]) return null; const y = C.doma.find((d, i) => d.tip === 'hq' && d.vlad === C.itog && doma[i] !== C.itog); return y ? { t: C.t, kto: C.itog, id: y.id, isk } : null; }
  return {
    tik(S, P, dtR) {
      if (S !== Sx || S.t < tP - .5) { Sx = S; u = null; e = 0; zanovo = -1; tP = -1; }
      if (S.itog) { u = null; return 1; } // удар: время срывается обратно, наклон поля остаётся итогу
      if (u && (S.t > u.t + K.opozd_s || u.s > K.max_s)) { if (S.t > u.t + K.opozd_s) sch.zrya++; u = null; zanovo = S.t + K.otdyh_s; }
      if (!u && S.t >= zanovo && S.t - tP >= K.chasto_s && (tP = S.t, blizko(S, P))) { const q = vpered(S, P); if (q) { u = { ...q, s: 0 }; kto = q.kto; id = q.id; sch.nachal++; } }
      if (!u) { e = Math.max(0, e - dtR / K.vhod_s); return 1; }
      u.s += dtR; sch.s = u.s; e = pl(u.s / K.naezd_s); return 1 - (1 - K.medl[kto === 1 ? 0 : 1]) * pl(u.s / K.vhod_s); },
    sost: () => e > 0 ? { kto, id, e: e * K.naezd } : null, idet: () => !!u, iskra: () => u ? u.isk : -1, schet: () => ({ ...sch }), sbros() { Sx = null; },
  };
}
