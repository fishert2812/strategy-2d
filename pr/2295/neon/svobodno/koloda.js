// koloda.js — «Колода законов дуэли» (галочка sv_koloda, выключена; АРИЗ design/neon_svobodno/ariz_koloda_1812.md).
// Карта = номер n для duelZakonov (opyty.js): пара законов n >> 1, кто какой получил n & 1. Карта держится duelej дуэлей,
// потом хозяин тянет новую с другой парой. Проигравший может сменить карту раньше. Карту знают оба телефона: хозяин шлёт
// её в «старте» как kz = [n, ost] (ost — сколько дуэлей карте осталось после этой), друг проверяет и запоминает.
// Модуль без DOM и без сети. GS: { Z() — раздел svob.duel_zakonov }, K: { mem — хранилище, klyuch — имя записи, chas() — мс }.
export function sozdat(GS, K) {
  const Z = GS.Z(), C = Z.koloda || {}, N = Math.max(1, C.duelej || 5), L = Z.pary.length, ZHIVET = (C.pamyat_ch || 12) * 3600e3;
  let st = null; // { kod, n, ost, sm }: sm — проигравший попросил сменить карту
  const cel = (x, do_) => Number.isInteger(x) && x >= 0 && x < do_, godna = kz => Array.isArray(kz) && cel(kz[0], L * 2) && cel(kz[1], N);
  const zap = () => { try { K.mem.setItem(K.klyuch, JSON.stringify({ ...st, t: K.chas() })); } catch (_) {} };
  const vzyat = kod => { // карта этой встречи: из памяти модуля или телефона (перезагрузка страницы)
    if (st && st.kod === kod) return st; st = null;
    try { const z = JSON.parse(K.mem.getItem(K.klyuch) || 'null'); if (z && z.kod === kod && K.chas() - z.t < ZHIVET && godna([z.n, z.ost])) st = { kod, n: z.n, ost: z.ost, sm: !!z.sm }; } catch (_) {}
    return st; };
  const tyanut = (s, byla) => (byla == null ? s % L : ((byla >> 1) + 1 + s % Math.max(1, L - 1)) % L) * 2 + ((s >>> 5) & 1); // новая карта: пара не та, что была
  return {
    hod(kod, semya) { // хозяин, перед каждой дуэлью
      vzyat(kod); const s = semya >>> 0;
      if (!st) st = { kod, n: tyanut(s, null), ost: N, sm: false }; else if (st.ost <= 0 || st.sm) st = { kod, n: tyanut(s, st.n), ost: N, sm: false };
      st.ost--; zap(); return [st.n, st.ost]; },
    prinyat(kod, kz) { if (!godna(kz)) return null; st = { kod, n: kz[0], ost: kz[1], sm: false }; zap(); return [kz[0], kz[1]]; }, // друг (и вернувшийся хозяин): карта из письма
    smenit(kod) { vzyat(kod); if (!st || st.sm) return false; st.sm = true; zap(); return true; }, // хозяин: проигравший просит новую карту
    sost: () => st && { ...st },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['6dce283'] = 1;
