// sverhnovaya.js — режим «Сверхновая» (svob.sverhnovaya, vkl:false; рой режимов 18.12, design/neon_svobodno/rezhimy_1812/r3/sverhnovaya.md).
// В середине поля ничья Звезда. Она растёт сама (rost) и от каждой искры, что в неё вошла (масса m). Искра сдвигает заряд q к своей стороне (+ сторона 1, − сторона 2, не дальше zaryad_max).
// С доли zapal массы Звезда дрожит. Масса дошла до predel — Звезда спелая. Спелая Звезда взрывается только от искры залпа, нацеленного в неё (луч прицела кончался в Звезде, w.v)
// уже дрожащую (масса в миг залпа ≥ zapal · predel, w.zv), и только если после этой искры заряд на стороне стрелка. Залп в тихую Звезду только кормит её. Взрыв — floor(m · dolya) искр стрелка по той же прямой, шириной его веера, от дальнего края Звезды.
// Потом газ pauza_s: Звезды нет, искры летят сквозь. Потом Звезда горит снова с нуля. Случая нет: всё от пути искр и семени партии (S.r).
// Вечер: бои до pobed побед; масса Звезды в конце боя × ostatok переходит в Звезду следующего боя, заряд — в ноль (ostatok/nasledovat).
// GS: { luch, gotova, zalp, bronya } из sim.js. K: раздел svob.sverhnovaya.
export function sozdat(GS, K) {
  const R = K.r, U = K.um, cap = K.predel * K.max_k;
  const zv = S => S.doma.find(d => d.tip === 'zvezda');
  const rk = m => R[0] + (R[1] - R[0]) * Math.min(1, m / K.predel);
  const skor = D => D.voin.skorost * (D.svob.skorost_k || 1);
  const sdvig = (q, s, k) => Math.max(-K.zaryad_max, Math.min(K.zaryad_max, q + (s === 1 ? k : -k)));
  // Где прямая (x, y) + u·t выходит из круга (cx, cy, r). null — не пересекает.
  const vyhod = (x, y, ux, uy, c, r) => { const px = c.x - x, py = c.y - y, t0 = px * ux + py * uy, h2 = px * px + py * py - t0 * t0; if (h2 > r * r) return null; const t = t0 + Math.sqrt(r * r - h2); return { x: x + ux * t, y: y + uy * t, h: Math.sqrt(h2) }; };
  function vzryv(S, D, c, w) {
    const s = w.vlad, n = Math.floor(Math.min(cap, c.m) * K.dolya), r = D.svob.r_pop * c.rk, e = vyhod(w.x - w.ux * 2 * r, w.y - w.uy * 2 * r, w.ux, w.uy, c, r) || { x: c.x, y: c.y, h: 0 }, rb = w.zrb == null ? D.svob.fokus.veer : w.zrb;
    const zv0 = w.zv; c.m = 0; c.q = 0; c.rk = 0; c.gaz = S.t + K.pauza_s; c.spela = false; // газ: тела нет, хвост залпа летит дальше
    const ist = { ...c, x: e.x, y: e.y, vlad: s }, L = GS.luch(S, D, ist, e.x + w.ux * K.dal, e.y + w.uy * K.dal, -1);
    for (let i = 0; i < n; i++) { const ug = (S.r() * 2 - 1) * rb, un = Math.hypot(1, ug), ux = (w.ux - w.uy * ug) / un, uy = (w.uy + w.ux * ug) / un, b = (S.r() * 2 - 1) * r * K.shir;
      S.voiny.push({ id: S.sled++, vlad: s, x: e.x - uy * b, y: e.y + ux * b, v: L.dom, bok: b, iz: 'zvezda', sv: true, ux, uy, izId: c.id, cel: -1, vysh: true, vet: 0, sk: skor(D) * K.skor * (0.97 + S.r() * 0.06), sn: 1 }); }
    S.sob.push({ tip: 'sverhnovaya', dom: c.id, vlad: s, n, x: e.x, y: e.y, ux: w.ux, uy: w.uy, v: L.dom, zv: zv0 });
  }
  return {
    // Звезда встаёт в середину: ничья планета в самой середине становится Звездой, ничьи планеты ближе svobodno отходят от середины на свободное место (рой Звезды на них не ложится), камни ближе svobodno сгорают (зеркало поля цело).
    postavit(S, D) {
      if (!D.doma.zvezda) D.doma.zvezda = K.telo; // тип тела в общий список видов: копии D ({ ...P, ur }) делят его с игрой
      let c = S.doma.find(d => d.vlad === 0 && d.tip !== 'hq' && Math.hypot(d.x, d.y) < 0.3);
      // Отходят парой с зеркальной (-x, -y): на первое свободное место от svobodno наружу (шаг M.shag), сперва по своей прямой, потом поворотом на ±M.ugol; не ближе pole.mezhdu × M.mezhdu[k] к соседям, в поле (M.kraj от края, M.hq от строки Ядер). Места нет — на svobodno по своей прямой.
      const M = K.mesto, Pl = D.pole, gotovo = new Set(), mest = (x, y, a, b, mz) => Math.abs(x) <= Pl.shir / 2 - M.kraj && Math.abs(y) <= Pl.hq_y - M.hq && Math.hypot(2 * x, 2 * y) >= mz && S.doma.every(o => o === a || o === b || o === c || Math.hypot(o.x - x, o.y - y) >= mz);
      for (const d of S.doma) { const L = Math.hypot(d.x, d.y); if (d === c || gotovo.has(d) || d.vlad || d.tip === 'hq' || L >= K.svobodno || L < 1e-6) continue; const z = S.doma.find(o => o !== d && Math.abs(o.x + d.x) < 1e-6 && Math.abs(o.y + d.y) < 1e-6), a0 = Math.atan2(d.y, d.x); gotovo.add(d); if (z) gotovo.add(z);
        let p = [d.x * K.svobodno / L, d.y * K.svobodno / L]; poisk: for (const k of M.mezhdu) for (let t = K.svobodno; t < K.svobodno + 3; t += M.shag) for (let i = 0; i * M.ugol <= Math.PI; i++) for (const zn of i ? [1, -1] : [1]) { const a = a0 + zn * i * M.ugol, x = Math.cos(a) * t, y = Math.sin(a) * t; if (mest(x, y, d, z, Pl.mezhdu * k)) { p = [x, y]; break poisk; } }
        d.x = p[0]; d.y = p[1]; if (z) { z.x = -p[0]; z.y = -p[1]; } }
      if (c) { c.tip = 'zvezda'; c.para = undefined; c.x = 0; c.y = 0; } else { c = { id: S.doma.length, x: 0, y: 0, tip: 'zvezda', vlad: 0, ochered: [], strel: 0, udar: 0 }; S.doma.push(c); }
      Object.assign(c, { n: K.shchit, m: 0, q: 0, rk: rk(0), gaz: K.start_s ? S.t + K.start_s : -1, spela: false }); // start_s — Звезда загорается не сразу: сперва бой за планеты
      const km = S.kamni || []; for (let i = km.length - 1; i >= 0; i--) if (!km[i].R && Math.hypot(km[i].cx, km[i].cy) < K.svobodno + km[i].r) km.splice(i, 1); // камни середины Звезда сжигает: сдвинутые к её краю, они висели на оси «спутниками» и закрывали прямую Ядро → Звезда (кадры 18.12)
    },
    shag(S, D, dt) { const c = zv(S); if (!c) return;
      if (c.gaz >= 0) { if (S.t < c.gaz) return; c.gaz = -1; S.sob.push({ tip: 'sn_zazhglas', dom: c.id }); }
      c.m = Math.min(cap, c.m + K.rost * dt); c.rk = rk(c.m); c.n = K.shchit;
      if (!c.spela && c.m >= K.predel) { c.spela = true; S.sob.push({ tip: 'sn_spela', dom: c.id, q: c.q }); } },
    // Искра вошла в Звезду (prishel). Вернёт true — был взрыв.
    prishla(S, D, w, c) { if (w.sn) return false; const k = w.usil || 1; c.m = Math.min(cap, c.m + k); c.q = sdvig(c.q, w.vlad, k); c.rk = rk(c.m); c.udar = 0.4;
      S.sob.push({ tip: 'sn_iskra', dom: c.id, vlad: w.vlad, m: c.m, q: c.q, cel: w.v === c.id });
      if (c.m >= K.predel && w.v === c.id && w.zv >= K.zapal && (w.vlad === 1 ? c.q > 0 : c.q < 0)) { vzryv(S, D, c, w); return true; }
      if (!c.spela && c.m >= K.predel) { c.spela = true; S.sob.push({ tip: 'sn_spela', dom: c.id, q: c.q }); }
      return false; },
    // Ход ума стороны kto: залп с готовой планеты по прямой «планета → Звезда → цель», если к приходу Звезда будет спелой и заряд перейдёт к нему.
    // Ум видит то же, что игрок: массу (тело), заряд (цвет), искры в полёте. Вернёт { c, ist, vid: 'zvezda', tochka, T, ves } или null.
    hod(S, D, kto) { const c = zv(S); if (!c || c.gaz >= 0 || !U || c.m < K.zapal * K.predel) return null; const s = kto === 1 ? 1 : -1, r = D.svob.r_pop * c.rk;
      let let1 = 0, let2 = 0; for (const w of S.voiny) if (!w.ubit && w.v === c.id) { if (w.vlad === 1) let1++; else if (w.vlad === 2) let2++; } for (const d of S.doma) for (const o of d.ochered) if (o.v === c.id) { if (d.vlad === 1) let1 += o.ost; else if (d.vlad === 2) let2 += o.ost; }
      const q0 = Math.max(-K.zaryad_max, Math.min(K.zaryad_max, c.q + let1 - let2)); let best = null;
      for (const d of S.doma) { if (d.vlad !== kto || d.ochered.length || !GS.gotova(S, D, d)) continue; const k = GS.zalp(D, d); if (k < U.iskr_min) continue;
        const Ld = Math.hypot(c.x - d.x, c.y - d.y), t = Math.max(0, Ld - r) / skor(D), m = Math.min(cap, c.m + K.rost * t + let1 + let2);
        let j = 0, q = q0; for (let i = 1; i <= k; i++) { q = sdvig(q, kto, 1); if (m + i >= K.predel && s * q > 0) { j = i; break; } } if (!j) continue;
        const n = Math.floor(Math.min(cap, m + j) * K.dolya); if (n < U.vzryv_min) continue;
        for (const T of S.doma) { if (T.vlad === kto || T === c) continue; const Lt = Math.hypot(T.x - d.x, T.y - d.y) || 1, ux = (T.x - d.x) / Lt, uy = (T.y - d.y) / Lt, e = vyhod(d.x, d.y, ux, uy, c, r * U.dopusk);
          if (!e || (c.x - d.x) * ux + (c.y - d.y) * uy <= 0 || (T.x - c.x) * ux + (T.y - c.y) * uy <= 0) continue;
          if (GS.luch(S, D, d, T.x, T.y, -1).dom !== c.id) continue; const L2 = GS.luch(S, D, { ...c, x: e.x, y: e.y, vlad: kto }, T.x, T.y, -1); if (L2.dom !== T.id) continue;
          const zas = Math.max(0, T.n) * GS.bronya(S, D, T), ves = (T.tip === 'hq' ? U.hq : T.vlad ? 1 : U.nich) * (Math.min(n, zas + 2) + (n > zas ? U.vzyat * (T.tip === 'hq' ? 3 : 1) : 0)) - U.cena_iskry * j;
          if (ves > U.porog && (!best || ves > best.ves)) best = { c, ist: [d], vid: 'zvezda', tochka: { x: T.x, y: T.y, cel: -1 }, T: T.id, ves }; } }
      return best; },
    drozhit: S => { const c = zv(S); return !!c && c.gaz < 0 && c.m >= K.zapal * K.predel; }, // дрожит: залп в неё может стать взрывом (компьютер замечает за um.reakciya_s, как рука человека)
    ostatok: S => { const c = zv(S); return c && c.gaz < 0 ? Math.min(K.predel, c.m) * K.ostatok : 0; }, // масса, что уйдёт в следующий бой вечера
    nasledovat(S, m) { const c = zv(S); if (c && m > 0) { c.m = Math.min(K.predel * K.ostatok, m); c.rk = rk(c.m); } },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['bc616eb'] = 1;
