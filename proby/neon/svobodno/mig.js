// «Миг» (design/neon_svobodno/ariz_mig_1812.md): перелом у Ядра слышно и видно — всё на уже нарисованном щите Ядра (shchit.js) и в тоне.
// «Остаток звучит»: удар моей искры по чужому Ядру звучит по остатку (к взятию — октава); «Вдох»: мой залп в полёте по весу берёт Ядро и уже входит — оболочка его щита дрожит.
// «Выдох»: моё Ядро почти взято, моя подмога или перехват спасли его — оболочка расходится и садится, тон вверх (зеркало стуку беды). «Щит треснул»: Осада легла на Ядро — оболочка вздрагивает и сжимается, тон треска; обеим сторонам одинаково.
// Без замедлений, вспышек и надписей. Правила боя не трогает: переходы Осады читает по S.osada, который ведёт sim.js. Числа — neon.json → svob.mig. Без THREE и DOM: сторож test_svob_mig.mjs зовёт его в node.
import { bronya, porogNol, vesVoina, rPop } from './sim.js';
export function sozdat(K) { // K: S(), P(), zvuk(imya, f0, f1, dl, gr, vid, pauza), kolco(x, y, hex, r, tolsh), tryaska(v), otklik(imya), CV, drozh() — можно ли трясти
  let st = null; const M = () => { const P = K.P(); return P && P.svob && P.svob.mig && P.svob.mig.vkl ? P.svob.mig : null; };
  const nov = () => ({ t: -1, ser: {}, vdoh: {}, okno: null, os: [0, false, false], mash: {}, sch: { vdoh: 0, sorv: 0, vydoh: 0, osada: [0, 0, 0], ton: 0 } });
  const sv = () => { const S = K.S(); if (!st || !S || S.t < st.t - 0.5) st = nov(); if (S) st.t = S.t; return st; }; // новая партия: время пошло с нуля (вдвоём S новый каждый такт — держим по номеру Ядра)
  const hq = (S, k) => S.doma.find(d => d.tip === 'hq' && d.vlad === k);
  const tolchok = (id, vid, T) => { st.mash[id] = { vid, t: 0, T }; };
  return {
    sob(e, d) { const C = M(), S = K.S(); if (!C || !S || !d) return; sv();
      if (e.tip === 'udar' && d.tip === 'hq') {
        if (e.vlad === 1 && d.vlad === 2) { const q = st.ser[d.id]; if (!q || S.t - q.t > C.ostatok.seriya_s) st.ser[d.id] = { n0: Math.max(1, e.ost + 1), ost: e.ost, t: S.t }; else { q.ost = e.ost; q.t = S.t; } } // серия по чужому Ядру: н0 — сколько было в её начале
        else if (e.vlad === 2 && d.vlad === 1 && Math.max(0, e.ost) * bronya(S, K.P(), d) <= C.vydoh.ost_max) st.okno = { id: d.id, do: S.t + C.vydoh.okno_s, spas: false, t0: S.t }; } // моё Ядро на волоске: окно «Выдоха»
      const o = st.okno; if (o && !o.spas && S.t <= o.do && (e.tip === 'podmoga' && e.vlad === 1 && d.id === o.id || e.tip === 'sshibka' && e.vlad === 1 && Math.hypot(e.x - d.x, e.y - d.y) < C.vydoh.r_shibki)) o.spas = true; },
    ton(d, e) { const C = M(); if (!C || !d || d.tip !== 'hq' || d.vlad !== 2 || e.vlad !== 1) return false; sv(); const q = st.ser[d.id], T = C.ostatok.ton; if (!q) return false;
      const f = T[0] * 2 ** (1 - Math.max(0, Math.min(1, Math.max(0, e.ost) / q.n0))); q.f = f; st.sch.ton++; K.zvuk('mig_ost', f, f * 1.01, T[1], T[2], 'triangle'); return true; }, // к нулю — октава: вход в аккорд победы
    kadr(dt) { const C = M(), S = K.S(), P = K.P(); if (!C || !S) return; sv(); const sch = st.sch;
      if (!S.itog) { const h = hq(S, 2); if (h) { const V = C.vdoh, nado = Math.floor(Math.max(0, h.n - porogNol(P)) * bronya(S, P, h)) + 1, R = rPop(P, h); let ves = 0, eta = 1e9;
          for (const w of S.voiny) if (w.vlad === 1 && !w.ubit && (w.cel ?? w.v) === h.id) { ves += vesVoina(P, w, h); eta = Math.min(eta, Math.max(0, Math.hypot(w.x - h.x, w.y - h.y) - R) / (w.sk || P.voin.skorost)); }
          const q = st.vdoh[h.id] || (st.vdoh[h.id] = { on: false }); const da = ves >= nado * V.zapas && eta <= V.t_vhod_s;
          if (da && !q.on) { q.on = true; sch.vdoh++; } else if (!da && q.on && ves === 0) { q.on = false; if (h.vlad === 2) { sch.sorv++; const s = st.ser[h.id], f = (s && s.f || C.ostatok.ton[0]) * C.ostatok.sorv; K.zvuk('mig_sorv', f, f * 0.98, C.ostatok.ton[1] * 1.6, C.ostatok.ton[2], 'triangle'); } } } } // залп кончился, а Ядро стоит — тон на кварту вниз
      const o = st.okno; if (o) { const A = S.doma[o.id], idut = A && S.voiny.some(w => w.vlad === 2 && !w.ubit && ((w.cel ?? w.v) === A.id || Math.hypot(w.x - A.x, w.y - A.y) < C.vydoh.r_shibki));
        if (!A || A.vlad !== 1 || S.itog || !o.spas && S.t > o.do || S.t - o.t0 > C.vydoh.zhdat_s) st.okno = null;
        else if (o.spas && !idut) { st.okno = null; sch.vydoh++; const Y = C.vydoh, T = Y.ton; tolchok(A.id, 'vydoh', Y.shchit_s); K.zvuk('mig_vydoh', T[0], T[1], T[2], T[3], 'sine'); K.kolco(A.x, A.y, K.CV[1], Y.kolco[0], Y.kolco[1]); K.tryaska(Y.tryaska); K.otklik('sshibka'); } } // спасено: моя рука, чужих искр к Ядру нет
      const O = C.osada; if (S.osada) for (const k of [1, 2]) { const v = S.osada[k] || 0, A = hq(S, k); if (!st.os[k] && v >= O.nach) { st.os[k] = true; sch.osada[k]++; if (A && !S.itog) { tolchok(A.id, 'osada', O.shchit_s); const Z = k === 2 ? O.tresk : O.gluh; K.zvuk('mig_osada' + k, Z[0], Z[1], Z[4], Z[5], k === 2 ? 'square' : 'sine'); if (k === 2) K.zvuk('mig_osada_2', Z[2], Z[3], Z[4], Z[5] * 0.8, 'square', 0, Z[6]); K.tryaska(O.tryaska); } } else if (st.os[k] && v <= O.kon) st.os[k] = false; } // гистерезис по o: начало при nach, конец при kon
      for (const id in st.mash) { const m = st.mash[id]; m.t += dt; if (m.t >= m.T) delete st.mash[id]; } },
    mash(c) { const C = M(); if (!C || !st) return null; const m = st.mash[c.id], v = st.vdoh[c.id]; let k = 1, a = 0;
      if (m) { const f = m.t / m.T, s = Math.sin(Math.PI * f); if (m.vid === 'vydoh') k = 1 + (C.vydoh.shchit_r - 1) * s; else { k = 1 - (1 - C.osada.shchit_r) * s; a = C.osada.drozh * (1 - f); } } // выдох — оболочка расходится и садится; осада — вздрагивает и сжимается
      if (c.tip === 'hq' && c.vlad === 2) { const q = st.ser[c.id], S = K.S(); if (q && S && S.t - q.t < C.ostatok.drozh_s) a = Math.max(a, C.ostatok.drozh * (1 - Math.max(0, q.ost) / q.n0)); if (v && v.on) a = Math.max(a, C.vdoh.drozh); } // дрожит сильнее к нулю; «Вдох» — дрожит весь подлёт
      if (K.udar && K.udar(c.id)) a = Math.max(a, C.vdoh.drozh); // последний удар: дрожит и моё Ядро
      if (k === 1 && !a) return null; if (!K.drozh()) a = 0; return { k, dx: (Math.random() - 0.5) * 2 * a, dy: (Math.random() - 0.5) * 2 * a }; },
    vid: () => st ? { ...st.sch, osada: st.sch.osada.slice(), okno: !!st.okno, vdohNa: Object.keys(st.vdoh).filter(k => st.vdoh[k].on).length, mash: Object.keys(st.mash).length } : null,
    sbros() { st = null; },
  };
}
