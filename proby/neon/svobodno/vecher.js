// vecher.js — «Закон вечера» (галочка sv_vecher; АРИЗ design/neon_svobodno/ariz_vecher_1812.md).
// Один закон боя на обе стороны из колоды svob.vecher.koloda держится duelej боёв, потом выпадает другой; проигравший может сменить раньше.
// Дуэль: карту тянет хозяин колодой koloda.js (пара из одного закона), закон едет другу в «старте» (zk), карта — ключом vz.
// С компьютером: своя карта телефона, не в первых ot_partii боях, не в бою с законом поля и не у тени друга.
// Знак у полосы сил: серый и тусклый до первого дела, вспыхивает цветом закона в миг каждого срабатывания, потом горит. Своего света и искр на поле у закона нет
// (Роман 22.12: «на экране пиздец что происходит ничего не понятно»): поле показывает только само дело закона. Имя закона и сколько боёв он ещё стоит — на экране итога.
// GS: { V() — раздел svob.vecher }; K: { mem, prof, chas(), sozdatKolodu, tx(ключ) , dok — document, metki — слой знаков, ik(z) — html значка }.
export function sozdat(GS, K) {
  const V = () => GS.V() || {}, sp = () => V().koloda || [], N = () => Math.max(1, V().duelej || 5);
  const KD = K.sozdatKolodu ? K.sozdatKolodu({ Z: () => ({ pary: sp().map(z => [z.k]), koloda: { duelej: N(), pamyat_ch: V().pamyat_ch || 12 } }) }, { mem: K.mem, klyuch: 'neon_vecher_d' + K.prof, chas: K.chas }) : null;
  const KL = 'neon_vecher_k' + K.prof, ZHIVET = (V().pamyat_ch || 12) * 3600e3;
  const poKarte = n => Number.isInteger(n) && n >= 0 ? sp()[(n >> 1) % sp().length] || null : null; // карта дуэли: пара n >> 1 — номер закона
  const chit = () => { try { const z = JSON.parse(K.mem.getItem(KL) || 'null'); return z && K.chas() - z.t < ZHIVET && sp()[z.n] ? z : null; } catch (_) { return null; } };
  const pis = z => { try { K.mem.setItem(KL, JSON.stringify({ ...z, t: K.chas() })); } catch (_) {} };
  let tek = null, el = null, srab = 0; // закон и знак этого боя, сколько раз закон сработал
  const solo = {
    karta(semya) { const L = sp().length; if (!L) return null; let z = chit(); const s = semya >>> 0;
      if (!z || z.sygr >= N() || z.sm) { const n = z ? (z.n + 1 + s % Math.max(1, L - 1)) % L : s % L; z = { n, sygr: 0, sm: false }; pis(z); } // новый закон — не тот, что был
      return { z: sp()[z.n], pervyj: z.sygr === 0 }; },
    sygral() { const z = chit(); if (z) pis({ ...z, sygr: z.sygr + 1 }); },
    smenit() { const z = chit(); if (!z || z.sm) return false; pis({ ...z, sm: true }); return true; },
    sost: () => chit(),
  };
  function ubrat() { if (el) el.remove(); el = null; }
  function znak() { const d = K.dok.createElement('div'); d.className = 'sv stol upol vch'; d.dataset.zakon = tek.k; d.style.setProperty('--zc', tek.z[1]); d.style.opacity = (V().vid || {}).tusklo ?? 0.35; d.style.animation = 'none'; /* в покое знак серый и без свечения (index.html, .vch); цвет и свечение — с первым срабатыванием (data-gorit) */
    d.innerHTML = K.ik({ z: tek.z }); K.metki.appendChild(d); return d; } // на поле без слов (сторож test_svob_slova): имя закона — на экране итога
  return {
    solo, poKarte,
    hod: (kod, s) => KD && KD.hod(kod, s), prinyat: (kod, vz) => KD && KD.prinyat(kod, vz), smenitDuel: kod => !!KD && KD.smenit(kod),
    // начало боя: z — закон из колоды или null; pervyj — первый бой карты
    nachalo(z) { ubrat(); tek = z || null; srab = 0; if (tek) el = znak(); },
    // строка итога: значок и имя закона; ost — сколько боёв закону осталось (null — не писать)
    imya: (z, ost) => z ? `<small class="vchi" style="color:${z.z[1]}">${K.ik({ z: z.z })} ${K.tx(z.t)}${ost != null ? ' · ' + K.tx(ost > 0 ? 'vecher.esche' : 'vecher.poslednij', { n: ost }) : ''}</small>` : '',
    // событие боя: закон сработал — знак у полосы сил загорается и вспыхивает в тот же миг
    sob(e) { if (!tek || !el || e.tip !== tek.ev) return; srab++; const C = V().vid || {};
      el.style.opacity = 1; el.dataset.gorit = srab; el.animate([{ filter: `drop-shadow(0 0 16px ${tek.z[1]}) brightness(2)`, scale: C.vspyshka_k || 1.3 }, { filter: `drop-shadow(0 0 6px ${tek.z[1]}) brightness(1.15)`, scale: 1 }], { duration: (C.vspyshka_s || 0.6) * 1000, easing: 'ease-out' }); },
    konec: () => tek ? [tek.k, srab] : null, // в журнал боя: какой закон и сколько раз сработал
    tek: () => tek, sostDuel: () => KD && KD.sost(), // для тестов: закон этого боя и карта дуэли в колоде телефона
  };
}
