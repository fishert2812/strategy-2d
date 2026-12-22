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
  // Закон виден формой планеты (АРИЗ, «Круг 22.12, пятый»): нового света, колец и слов нет — меняются только размер по двум осям и поворот листов тела. Вид идёт от события и состояния поля, не от колоды: галочка закона и уровень похода дают то же.
  // Время приходит снаружи (t — часы партии, chas — часы кадра): проверка считает форму без настенных часов. Числа — svob.vecher.vid.kleshchi / volosok / mest.
  let F = {}, pad = null; const upr = (u, [zt, w]) => Math.exp(-u * zt) * Math.cos(u * w), kam = new Map();
  function mera(d, t, chas) { const C = V().vid || {}, Kl = C.kleshchi, Vo = C.volosok, q = F[d.id] || (F[d.id] = {}); let k = 1, s = 0, my = 0, a = 0;
    if (Vo && d.vol) { const te = Math.max(0, t - (d.vol.do - (GS.s ? GS.s() : 3))), vh = Math.min(1, te / Vo.vhod_s), T = Math.max(0.1, d.vol.do - t + te); // «Волосок»: Ядро сдулось, обмякло, тает весь срок окна (размер — сам отсчёт) и дышит всё чаще к концу
      k = (1 + (Vo.razmer[0] + (Vo.razmer[1] - Vo.razmer[0]) * Math.min(1, te / T) - 1) * vh) * (1 + Vo.dyh[0] * vh * Math.sin(6.2832 * (Vo.dyh[1] * te + (Vo.dyh[2] - Vo.dyh[1]) * te * te / (2 * T)))); my = Vo.myato[0] * vh; a = te * Vo.myato[1]; q.vk = k; q.vt = null; }
    else if (Vo && q.vk) { if (q.vt == null) q.vt = chas; const u = chas - q.vt; if (u >= Vo.nadul[2]) q.vk = 0; else k = 1 + (q.vk - 1) * upr(u, Vo.nadul); } // окно кончилось: надувается разом, с перелётом
    if (Kl && q.kn) { const n = q.kn; q.kn = null; if (!q.kl || chas - q.kl.t1 > Kl.otdacha[2]) q.kl = { t0: chas, a: n.a, g: n.g }; q.kl.g = Math.max(q.kl.g, n.g); q.kl.t1 = chas + Kl.derzh_s; } // пары подряд — одно движение: сжата, пока смыкаются, отпускает один раз
    if (Kl && q.kl) { const L = q.kl, A = Kl.sila[0] + (Kl.sila[1] - Kl.sila[0]) * L.g, u = chas - L.t1; if (u >= Kl.otdacha[2]) q.kl = null; else { s = A * (u < 0 ? Math.min(1, (chas - L.t0) / Kl.vhod_s) : upr(u, Kl.otdacha)); a = L.a; my = 0; } }
    return k === 1 && !s && !my ? null : { kx: k * (1 + my) * (1 - s), ky: k * (1 - my) * (1 + s * ((Kl || {}).vshir || 0)), a }; }
  // камень «Мести»: неровный многоугольник с гранями (свет сверху слева), цвет хозяина; форма — от места камня
  function kamen(q, hex) { if (hex == null || !K.THREE) return q; const T = K.THREE, C = (V().vid || {}).mest, k = q.k, kl = k.cx + ':' + k.cy; let o = kam.get(kl);
    if (!o) { const N = C.ugly, r = i => 0.5 * (1 + C.nerovno * (Math.sin((i % N) * 12.9898 + k.cx * 78.233 + k.cy * 37.719) * 0.5 - 0.3)), P = [], Cv = [], c0 = [-0.08, 0.07];
      for (let i = 0; i < N; i++) { const u0 = i / N * 6.2832, u1 = (i + 1) / N * 6.2832, sv = C.grani[0] + (C.grani[1] - C.grani[0]) * (0.5 + 0.5 * Math.cos((u0 + u1) / 2 - 2.2)); P.push(...c0, 0, r(i) * Math.cos(u0), r(i) * Math.sin(u0), 0, r(i + 1) * Math.cos(u1), r(i + 1) * Math.sin(u1), 0); for (let j = 0; j < 3; j++) Cv.push(sv * (j ? 1 : 1.15), sv * (j ? 1 : 1.15), sv * (j ? 1 : 1.15)); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cv, 3)); kam.set(kl, o = { g, m: new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false }) }); }
    o.m.color.setHex(hex); q.m[0].geometry = o.g; q.m[0].material = o.m; q.m[1].visible = q.m[2].visible = false; q.vm = true; return q; }
  return {
    solo, poKarte, mera, kamen,
    // лист тела планеты (ореол, тело, обод) берёт форму закона; число и значок вида не трогаются
    forma(v, d, t, chas) { const f = mera(d, t, chas), q = F[d.id]; if (!f && !q.byl) return; q.byl = !!f; for (const m of [v.oreol, v.disk, v.obod]) { if (f) { m.scale.x *= f.kx; m.scale.y *= f.ky; } m.rotation.z = f ? f.a : 0; } },
    // камень «Мести» падает на поле: большой — быстро меньше — отскок; true в миг удара о поле (встряска)
    kamenKadr(q, chas) { if (!q.vm || !pad || pad.k && pad.k !== q.k) return false; const C = (V().vid || {}).mest; if (!pad.k) { if (Math.hypot(q.k.cx - pad.x, q.k.cy - pad.y) > 0.6) return false; pad.k = q.k; pad.t = chas; }
      const u = chas - pad.t, v = u - C.pad[1], bum = v >= 0 && !pad.bum; if (bum) pad.bum = true; const m = v < 0 ? 1 + (C.pad[0] - 1) * (1 - (u / C.pad[1]) ** 2) : v < C.otskok[3] ? 1 - C.otskok[0] * Math.exp(-v * C.otskok[1]) * Math.sin(v * C.otskok[2]) : 1; q.m[0].scale.setScalar(q.k.r * 2 * m); if (v >= C.otskok[3]) pad = null; return bum; },
    hod: (kod, s) => KD && KD.hod(kod, s), prinyat: (kod, vz) => KD && KD.prinyat(kod, vz), smenitDuel: kod => !!KD && KD.smenit(kod),
    // начало боя: z — закон из колоды или null; pervyj — первый бой карты
    nachalo(z) { ubrat(); tek = z || null; srab = 0; F = {}; pad = null; for (const o of kam.values()) { o.g.dispose(); o.m.dispose(); } kam.clear(); if (tek) el = znak(); },
    // строка итога: значок и имя закона; ost — сколько боёв закону осталось (null — не писать)
    imya: (z, ost) => z ? `<small class="vchi" style="color:${z.z[1]}">${K.ik({ z: z.z })} ${K.tx(z.t)}${ost != null ? ' · ' + K.tx(ost > 0 ? 'vecher.esche' : 'vecher.poslednij', { n: ost }) : ''}</small>` : '',
    // событие боя: закон сработал — знак у полосы сил загорается и вспыхивает в тот же миг
    sob(e) { if (e.tip === 'kleshchi') (F[e.dom] || (F[e.dom] = {})).kn = { a: Math.atan2(e.uy - e.ey, e.ux - e.ex), g: e.g }; if (e.tip === 'mest' && e.chto === 'kamen') pad = { x: e.x, y: e.y }; /* форма планеты и падение камня — от события, под любым включением закона */
      if (!tek || !el || e.tip !== tek.ev) return; srab++; const C = V().vid || {};
      el.style.opacity = 1; el.dataset.gorit = srab; el.animate([{ filter: `drop-shadow(0 0 16px ${tek.z[1]}) brightness(2)`, scale: C.vspyshka_k || 1.3 }, { filter: `drop-shadow(0 0 6px ${tek.z[1]}) brightness(1.15)`, scale: 1 }], { duration: (C.vspyshka_s || 0.6) * 1000, easing: 'ease-out' }); },
    konec: () => tek ? [tek.k, srab] : null, // в журнал боя: какой закон и сколько раз сработал
    tek: () => tek, sostDuel: () => KD && KD.sost(), // для тестов: закон этого боя и карта дуэли в колоде телефона
  };
}
