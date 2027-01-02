// Камень ест свет (design/neon_svobodno/ariz_kamen_est_svet_1812.md).
// Было: удар о камень — 4 серые искорки, камень похож на пустую кнопку. Стало: искра гаснет о край камня — её цвет остывает
// в пепел, камень тяжело вздрагивает, обод на миг тускнеет (свет съеден, а не «окрашен» — не похоже на захват), тело темнеет,
// а вокруг камня густеет тень тем глубже, чем больше он проглотил; потом медленно остывает.
// Меши камня перекрашиваются на месте, тень — общая пачка теней поля. Удар камня о камень (tolchok) сюда не идёт.
// Числа — svob.vid.kamen_est.
export function sozdat(GS, K) { // GS: THREE; K: svoj() — свои числа поля (случайные карты: глыба от удара не темнеет, она цела), S(), P(), kamni() (svVid.kamni: { k, m: [тело, обод, свет], dr }), kamenXY, CV, blik(x, y, hex, r, a), teni (пачка bliki.js)
  const cv = new GS.THREE.Color(), pepel = new GS.THREE.Color(), vt = [];
  const V = () => { const P = K.P(); const Z = P && P.svob && P.svob.vid && P.svob.vid.kamen_est, z = K.svoj && K.svoj(); return Z && z ? { ...Z, ...z } : Z; };
  const zapomnit = q => { if (!q.c0) { q.c0 = q.m[0].material.color.clone(); q.a1 = q.m[1].material.opacity; q.sjel = 0; q.vsp = 0; } };
  return {
    est: () => !!V(),
    udar(e) { // событие kamen от искры
      const Z = V(), S = K.S(), kam = K.kamni(); if (!Z || !S || !kam) return;
      let q = null, dm = Infinity; for (const c of kam) { const p = K.kamenXY(c.k, S.t), d = Math.hypot(p.x - e.x, p.y - e.y) - c.k.r; if (d < dm) { dm = d; q = c; } } if (!q || dm > 0.35) return; // ближний камень, не первый попавшийся
      zapomnit(q); q.sjel = Math.min(Z.temn_max / Z.temn, q.sjel + 1); q.vsp = 1; q.dr = Math.max(q.dr || 0, Z.drozh);
      const c = e.vlad ? K.CV[e.vlad] : 0xffffff, b = vt.find(o => o.q === q); if (b) { b.x = e.x; b.y = e.y; b.c = c; b.t = Math.min(b.t, Z.pepel[0] * 0.2); } else { vt.push({ q, x: e.x, y: e.y, c, t: 0 }); if (vt.length > Z.pepel[3]) vt.shift(); } // одна догорающая искра на камень: блики пачки складываются, 50 искр подряд давали белый ком
    },
    kadr(dt) { // между K.teni.nachat() и konec(), до BLIKI.konec()
      const Z = V(), S = K.S(), kam = K.kamni(); if (!Z || !S || !kam) { vt.length = 0; return; }
      pepel.setHex(Z.pepel_c);
      for (const q of kam) { if (!q.c0) continue; q.vsp = Math.max(0, q.vsp - dt / Z.vsp_s); q.sjel = Math.max(0, q.sjel - dt * Z.zabyt); const g = q.k.mest ? 0 : q.sjel * Z.temn; /* камень «Мести» — твой щит: ест искры и не гаснет */
        q.m[0].material.color.copy(q.c0).multiplyScalar(1 - g); q.m[1].material.opacity = q.a1 * (1 - q.vsp * Z.vsp_a); // тело темнеет, обод на миг гаснет
        if (g > 0.01 && q.m[0].visible) { const p = K.kamenXY(q.k, S.t); K.teni.blik(p.x, p.y, 0x000000, q.k.r * 2 * Z.ten[0], g * Z.ten[1]); } } // вокруг камня густеет тень: он ест свет поля
      for (let i = vt.length - 1; i >= 0; i--) { const o = vt[i]; o.t += dt; const f = o.t / Z.pepel[0]; if (f >= 1) { vt.splice(i, 1); continue; }
        const p = K.kamenXY(o.q.k, S.t), dx = o.x - p.x, dy = o.y - p.y, L = Math.hypot(dx, dy) || 1, rr = o.q.k.r * (1 - 0.15 * f); // искра гаснет на краю, снаружи, не входит внутрь
        K.blik(p.x + dx / L * rr, p.y + dy / L * rr, cv.setHex(o.c).lerp(pepel, Math.min(1, f * Z.pepel[4])).getHex(), o.q.k.r * Z.pepel[1] * (1 + f * 0.8), Z.pepel[2] * (1 - f) * (1 - f)); } // цвет искры за первую треть уходит в пепел, пепел расплывается и гаснет — смерть на виду, без яркой точки }
    },
    vid: () => { const kam = K.kamni() || []; return { vt: vt.length, sjel: kam.map(q => +(q.sjel || 0).toFixed(2)) }; },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['aaa3c14'] = 1;
