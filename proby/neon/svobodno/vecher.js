// vecher.js — «Закон вечера» (галочка sv_vecher; АРИЗ design/neon_svobodno/ariz_vecher_1812.md).
// Один закон боя на обе стороны из колоды svob.vecher.koloda держится duelej боёв, потом выпадает другой; проигравший может сменить раньше.
// Дуэль: карту тянет хозяин колодой koloda.js (пара из одного закона), закон едет другу в «старте» (zk), карта — ключом vz.
// С компьютером: своя карта телефона, не в первых ot_partii боях, не в бою с законом поля и не у тени друга.
// На поле закон виден следом, а не надписью: где закон сработал (событие боя ev), то место поля светится его цветом и тлеет, от него расходятся искры
// его цвета; свой вид каждого закона (кольца и лучи цвета стороны) остаётся поверх. Знак у полосы сил только подтверждает: тусклый до первого дела, потом горит
// и вспыхивает в миг каждого срабатывания. Слов на поле нет: имя закона и сколько боёв он ещё стоит — на экране итога.
// GS: { V() — раздел svob.vecher }; K: { mem, prof, chas(), sozdatKolodu, tx(ключ) , dok — document, metki — слой знаков, ik(z) — html значка, hex(цвет) — число, blik(x, y, hex, размер, яркость) — пятно света этого кадра, iskry(x, y, hex, n, сила), rad(d) — радиус планеты }.
export function sozdat(GS, K) {
  const V = () => GS.V() || {}, sp = () => V().koloda || [], N = () => Math.max(1, V().duelej || 5);
  const KD = K.sozdatKolodu ? K.sozdatKolodu({ Z: () => ({ pary: sp().map(z => [z.k]), koloda: { duelej: N(), pamyat_ch: V().pamyat_ch || 12 } }) }, { mem: K.mem, klyuch: 'neon_vecher_d' + K.prof, chas: K.chas }) : null;
  const KL = 'neon_vecher_k' + K.prof, ZHIVET = (V().pamyat_ch || 12) * 3600e3;
  const poKarte = n => Number.isInteger(n) && n >= 0 ? sp()[(n >> 1) % sp().length] || null : null; // карта дуэли: пара n >> 1 — номер закона
  const chit = () => { try { const z = JSON.parse(K.mem.getItem(KL) || 'null'); return z && K.chas() - z.t < ZHIVET && sp()[z.n] ? z : null; } catch (_) { return null; } };
  const pis = z => { try { K.mem.setItem(KL, JSON.stringify({ ...z, t: K.chas() })); } catch (_) {} };
  let tek = null, el = null, srab = 0, cvet = 0, sledy = []; // знак этого боя, сколько раз закон сработал, цвет закона числом и следы закона на поле: { id — планета или -1, x, y, t — возраст }
  const solo = {
    karta(semya) { const L = sp().length; if (!L) return null; let z = chit(); const s = semya >>> 0;
      if (!z || z.sygr >= N() || z.sm) { const n = z ? (z.n + 1 + s % Math.max(1, L - 1)) % L : s % L; z = { n, sygr: 0, sm: false }; pis(z); } // новый закон — не тот, что был
      return { z: sp()[z.n], pervyj: z.sygr === 0 }; },
    sygral() { const z = chit(); if (z) pis({ ...z, sygr: z.sygr + 1 }); },
    smenit() { const z = chit(); if (!z || z.sm) return false; pis({ ...z, sm: true }); return true; },
    sost: () => chit(),
  };
  function ubrat() { if (el) el.remove(); el = null; }
  function znak() { const d = K.dok.createElement('div'); d.className = 'sv stol upol vch'; d.dataset.zakon = tek.k; d.style.setProperty('--zc', tek.z[1]); d.style.opacity = (V().vid || {}).tusklo ?? 0.35; d.style.animation = 'none';
    d.innerHTML = K.ik({ z: tek.z }); K.metki.appendChild(d); return d; } // на поле без слов (сторож test_svob_slova): имя закона — на экране итога
  return {
    solo, poKarte,
    hod: (kod, s) => KD && KD.hod(kod, s), prinyat: (kod, vz) => KD && KD.prinyat(kod, vz), smenitDuel: kod => !!KD && KD.smenit(kod),
    // начало боя: z — закон из колоды или null; pervyj — первый бой карты
    nachalo(z) { ubrat(); tek = z || null; srab = 0; sledy = []; if (tek) { el = znak(); cvet = K.hex ? K.hex(tek.z[1]) : 0; } },
    // строка итога: значок и имя закона; ost — сколько боёв закону осталось (null — не писать)
    imya: (z, ost) => z ? `<small class="vchi" style="color:${z.z[1]}">${K.ik({ z: z.z })} ${K.tx(z.t)}${ost != null ? ' · ' + K.tx(ost > 0 ? 'vecher.esche' : 'vecher.poslednij', { n: ost }) : ''}</small>` : '',
    // событие боя: закон сработал — след цвета закона ложится на то место поля (планету или точку), искры цвета закона расходятся от него, знак у полосы сил загорается и вспыхивает в тот же миг
    sob(e, S) { if (!tek || !el || e.tip !== tek.ev) return; srab++; const C = V().vid || {}, Sl = C.sled || {}, d = e.dom != null ? S.doma[e.dom] : null, x = e.x ?? (d && d.x), y = e.y ?? (d && d.y);
      if (x != null && K.blik) { const id = e.x == null && d ? d.id : -1; let q = sledy.find(q => id >= 0 ? q.id === id : q.id < 0 && Math.hypot(q.x - x, q.y - y) < 0.5); if (!q) { if (sledy.length >= (Sl.mest || 6)) sledy.shift(); sledy.push(q = { id, x, y, t: 9 }); }
        if (q.t > (Sl.pauza_s || 0.4) && K.iskry) K.iskry(x, y, cvet, Sl.iskr || 0, Sl.iskr_sila || 0.5); q.t = Math.min(q.t, Sl.vspyh_s || 0.1); } // частые срабатывания на одном месте след держат, а не плодят: искры не чаще pauza_s
      el.style.opacity = 1; el.dataset.gorit = srab; el.animate([{ filter: `drop-shadow(0 0 14px ${tek.z[1]}) brightness(1.7)`, scale: C.vspyshka_k || 1.3 }, { filter: `drop-shadow(0 0 5px ${tek.z[1]})`, scale: 1 }], { duration: (C.vspyshka_s || 0.6) * 1000, easing: 'ease-out' }); },
    // кадр боя: следы закона светятся и гаснут — пятно цвета закона шире планеты (её цвет стороны и число не закрыты), вспыхивает за vspyh_s, расходится и тлеет zhivet_s
    kadr(S, dt) { if (!sledy.length) return; const Sl = (V().vid || {}).sled || {}, T = Sl.zhivet_s || 2, t0 = Sl.vspyh_s || 0.1;
      for (let i = sledy.length - 1; i >= 0; i--) { const q = sledy[i], d = q.id >= 0 ? S.doma[q.id] : null; q.t += dt; if (q.t >= T) { sledy.splice(i, 1); continue; } const k = q.t < t0 ? q.t / t0 : (1 - (q.t - t0) / (T - t0)) ** 2;
        K.blik(d ? d.x : q.x, d ? d.y : q.y, cvet, (d ? K.rad(d) : Sl.r_tochki || 0.5) * 2 * (Sl.razmer || 2) * (1 + (Sl.rost || 0) * q.t / T), (Sl.alfa || 0.5) * k); } },
    sledy: () => sledy.map(q => ({ ...q })), // для тестов: где сейчас лежит свет закона
    konec: () => tek ? [tek.k, srab] : null, // в журнал боя: какой закон и сколько раз сработал
    tek: () => tek,
  };
}
