// Захват — планета загорается новым светом от точки входа (design/neon_svobodno/ariz_zaliv_zahvat_1812.md).
// Было: три кольца-мишени, одни на все случаи. Стало: прежний цвет планеты выдавливается к дальнему краю и срывается с неё.
// У ничьей серый свет рассыпается пылью; у отнятой планеты свет прежнего хозяина уходит к его ближней планете — видно, у кого отняли.
// Прежний цвет — тень с обычной смесью (K.teni, слой выше тела планеты), новый свет и уходящая «душа» — общая пачка бликов.
// Числа — svob.otklik.vzyat.zaliv.
export function sozdat(GS, K) { // GS: THREE; K: blik(x, y, hex, r, a), teni (пачка bliki.js), radius(c), CV, S(), P()
  const cv = new GS.THREE.Color(), bel = new GS.THREE.Color(0xffffff), zh = [], dushi = [], drozh = [];
  const V = () => { const P = K.P(); return P && P.svob && P.svob.otklik && P.svob.otklik.vzyat && P.svob.otklik.vzyat.zaliv; };
  function vypusk(Z, S, q, r, ux, uy, staryj) { if (!Z.dusha[0]) return; /* круг 4: души нет — шар света у взятой планеты читался выстрелом */ const kuda = q.byl && S.doma.filter(p => p.vlad === q.byl && p !== q.d).sort((p, s) => Math.hypot(p.x - q.d.x, p.y - q.d.y) - Math.hypot(s.x - q.d.x, s.y - q.d.y))[0], x0 = q.d.x - ux * r, y0 = q.d.y - uy * r;
          if (kuda) dushi.push({ x: x0, y: y0, kuda, tx: kuda.x, ty: kuda.y, c: staryj, t: 0, T: Z.dusha[1], b: 0.6, r: Z.dusha[2], a: Z.dusha[3], hv: Z.dusha[0], do: Z.dusha[4] ?? 1 }); else for (let k = 0; k < Z.dusha[0]; k++) { const b = (k / Math.max(1, Z.dusha[0] - 1) - 0.5) * 1.2; dushi.push({ x: x0, y: y0, vx: (-ux + Math.cos(q.a + 1.57) * b) * Z.pyl[0], vy: (-uy + Math.sin(q.a + 1.57) * b) * Z.pyl[0], c: staryj, t: 0, T: Z.pyl[1], r: Z.dusha[2] * 0.8, a: Z.pyl[2] }); } }
  return {
    est: () => !!V(),
    zahvat(d, e) { // событие zahvat (не Ядро)
      const Z = V(), S = K.S(); if (!Z || !S || d.tip === 'hq') return;
      let a; if (e.x != null && Math.hypot(e.x - d.x, e.y - d.y) > 1e-3) a = Math.atan2(e.y - d.y, e.x - d.x); else { const s = S.doma.filter(q => q.vlad === e.vlad && q !== d).sort((p, q) => Math.hypot(p.x - d.x, p.y - d.y) - Math.hypot(q.x - d.x, q.y - d.y))[0]; a = s ? Math.atan2(s.y - d.y, s.x - d.x) : Math.random() * 6.283; }
      if (zh.length > 12) zh.shift(); zh.push({ d, a, byl: e.byl || 0, vlad: e.vlad, t: 0 });
    },
    kadr(dt) { // зовётся между K.teni.nachat() и konec(), до конца общей пачки бликов
      const Z = V(), S = K.S(); if (!Z || !S) { zh.length = 0; dushi.length = 0; drozh.length = 0; return; }
      for (let i = zh.length - 1; i >= 0; i--) { const q = zh[i]; q.t += dt; const f = Math.min(1, q.t / Z.s), e = f * f * (3 - 2 * f), r = K.radius(q.d), ux = Math.cos(q.a), uy = Math.sin(q.a), staryj = q.byl ? K.CV[q.byl] : Z.nichej;
        if (f >= (Z.dusha[5] ?? 1) && !q.vyshla) { q.vyshla = 1; vypusk(Z, S, q, r, ux, uy, staryj); }
        if (f < 1) { const sd = r * Z.sdvig * e, rr = r * 2 * Z.razmer * (1 - e); for (let j = 0; j < 2; j++) K.teni.blik(q.d.x - ux * sd, q.d.y - uy * sd, staryj, rr * (1 - j * 0.3), 1); // прежний цвет выдавливается к дальнему краю
          K.blik(q.d.x + ux * r * (0.8 - e * 0.8), q.d.y + uy * r * (0.8 - e * 0.8), cv.setHex(K.CV[q.vlad]).lerp(bel, Z.bel ?? 0.5).getHex(), r * 2 * Z.front * (0.4 + e), Z.front_a * (1 - e * 0.6)); } // фронт нового света идёт от точки входа
        else { zh.splice(i, 1); if (!q.vyshla) vypusk(Z, S, q, r, ux, uy, staryj); } } // отнятая планета: свет прежнего хозяина вылетает уже на середине заливки (dusha[5]) и летит к его ближней планете, та на миг тускнеет (vzdrog): потерял; ничья — серая пыль рассыпается назад
      for (let i = dushi.length - 1; i >= 0; i--) { const o = dushi[i]; o.t += dt; if (o.t < 0) continue; const f = o.t / o.T; if (f >= 1 || dushi.length > 80) { if (f >= 1 && o.kuda && o.do >= 1) drozh.push({ d: o.kuda, t: 0 }); dushi.splice(i, 1); continue; }
        if (o.tx != null) { const nx = -(o.ty - o.y), ny = o.tx - o.x, L = Math.hypot(nx, ny) || 1, shag = Math.min(0.03, o.r * 0.15 / L); for (let k = 0; k < o.hv; k++) { const e = (f * f - k * shag) * o.do; if (e < 0) break; const g = Math.sqrt(e), x = o.x + (o.tx - o.x) * e + nx * o.b * 0.15 * Math.sin(g * Math.PI), y = o.y + (o.ty - o.y) * e + ny * o.b * 0.15 * Math.sin(g * Math.PI), u = 1 - k / o.hv; K.blik(x, y, o.c, o.r * (0.5 + 0.7 * u) * (1 - f * 0.4), o.a * u * u * (1 - f * f)); } } // одна комета с хвостом: хвост из нескольких бликов внахлёст на 0,15 поперечника — одно светящееся тело, не бусы (длинный хвост из бликов Tsvet читается цепочкой точек)
        else { o.x += o.vx * dt; o.y += o.vy * dt; K.blik(o.x, o.y, o.c, o.r, o.a * (1 - f)); } }
      for (let i = drozh.length - 1; i >= 0; i--) { const o = drozh[i], Z = V(); o.t += dt; const f = o.t / Z.vzdrog[0]; if (f >= 1) { drozh.splice(i, 1); continue; } K.teni.blik(o.d.x, o.d.y, 0x000000, K.radius(o.d) * 2 * Z.vzdrog[1] * (1 + f * 0.3), Z.vzdrog[2] * Math.sin(f * Math.PI)); } // планета прежнего хозяина на миг тускнеет: свет не принят — потерял
    },
    vid: () => ({ zh: zh.length, dush: dushi.length }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['16bbe60'] = 1;
