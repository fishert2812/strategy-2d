// Критик сборки 2: палец отпущен ВНУТРИ круга чужой/ничьей планеты E, но ближе palec_zapas к краю своей планеты C.
// Что выйдет: выстрел в E или пополнение C? Настоящий main.js (стенд дебаггера). Жест: от своей A к точке, держим 0,3 с, отрыв.
// node k2_chuzhoj_krug.mjs /tmp/logi
import { stend, cfg, polozheniya, pisma, SIM } from '../../debagger/stend.mjs';
const pis = pisma(process.argv[2] || '/tmp/logi'); let n = 0, vC = 0, pol = 0, par = new Set(), prim = null, nDown = 0, downE = 0;
for (const p of pis) { const P = cfg(p), zp = P.svob.palec_zapas || 0; for (const { S, t } of polozheniya(p, P)) { const T0 = stend(S, P), R = T0.api.radius; pol++;
  const moi = S.doma.filter(d => d.vlad === 1), ch = S.doma.filter(d => d.vlad !== 1);
  for (const E of ch) for (const C of moi) { const dEC = Math.hypot(E.x - C.x, E.y - C.y); if (dEC > R(E) + R(C) + zp) continue;
    for (let s = 0; s < 72; s++) { const u = s / 72 * 2 * Math.PI; for (const f of [0.6, 0.85, 0.9, 0.94, 0.97, 0.99]) { const x = E.x + Math.cos(u) * R(E) * f, y = E.y + Math.sin(u) * R(E) * f; const LC = Math.hypot(x - C.x, y - C.y) - R(C); if (LC < 0 || LC >= zp) continue;
      const A = moi.find(q => q !== C && Math.hypot(q.x - x, q.y - y) > R(q) + 1.2); if (!A) continue;
      const T = stend(S, P), api = T.api; T.down(A.x, A.y); const k = 20; for (let j = 1; j <= k; j++) { T.move(A.x + (x - A.x) * j / k, A.y + (y - A.y) * j / k); T.zhdat(0.016); } for (let j = 0; j < 20; j++) { T.move(x, y); T.zhdat(0.016); }
      const g = api.drag; if (!g || !g.tk || [...g.ist].some(i => i !== A.id)) { T.up(x, y); continue; } n++; par.add(p._f + t + E.id + '/' + C.id);
      if (g.tk.cel === C.id) { vC++; if (!prim) prim = { f: p._f, ur: p.ur, t, A: A.id, E: E.id, Evlad: E.vlad, C: C.id, palec: [+x.toFixed(2), +y.toFixed(2)], dolya_r_E: f, ot_kraya_C: +LC.toFixed(2) }; }
      T.up(x, y); } } } } }
console.log(`ПАСПОРТ: писем ${pis.length}, положений ${pol}, отрывов внутри круга чужой/ничьей E у края своей C: ${n} (пар E/C ${par.size}).`);
console.log(`Цель — своя C (пополнение), хотя палец в круге E: ${vC} из ${n} = ${(100 * vC / Math.max(1, n)).toFixed(1)} %.`); console.log('Пример:', JSON.stringify(prim));
