// Камень отвечает на прицел (случайные поля; АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md, шестой заход).
// Роман 23.12: «есть какие то скрытые правила - они не ясны вообще». Залп вылетает за vylet секунд, а камень за это время уходит: прицел обещал одно, выходило другое.
// Планета, куда придёт залп, отзывается светом. Теперь так же отвечает и камень, который залп съест: разгорается весь, тем ярче, чем больше искр в нём погаснет.
// И число «N✦» считает только те искры, что пройдут мимо камня. Правил боя модуль не меняет. Числа — karty.json → kamni.
import { luch } from './sim.js?b=5f805c9';
import { sozdat as sozdatTkan } from './pregrada.js?b=5f805c9';
// Путь залпа по частям: первая искра, средние, последняя. Чистая функция: её же проверяет test_svob_kamni.mjs настоящим залпом.
// w — ширина веера (как у залпа, sim.js → veer): искры расходятся вбок, и движущийся край стены съедает часть веера, хотя средняя линия проходит. luchi — на сколько лучей делить веер.
export const polet = (S, P, d, tq, vylet, w = 0, luchi = 1) => vylet.flatMap(dt => { const n = w ? luchi : 1, cel = tq.cel == null ? -1 : tq.cel, dx = tq.x - d.x, dy = tq.y - d.y;
  return Array.from({ length: n }, (_, j) => { const u = n > 1 ? w * (2 * j / (n - 1) - 1) : 0; return luch(S, P, d, d.x + dx - dy * u, d.y + dy + dx * u, cel, null, dt); }); });
export function sozdat({ THREE, K, S, P, est, vid, kamenXY, fajl }) {
  const TK = K.tkan ? sozdatTkan({ THREE, K, fajl }) : null;
  const TAU = Math.PI * 2, svet = new Map(); // камень или дуга стены → { m: светлые слои, a: яркость сейчас, cel: куда идёт }
  const sloj = (o, opis) => { const m = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ map: o.material.map, color: K.cvet, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); m.renderOrder = o.renderOrder + 1; m.visible = false; if (opis) { m.position.copy(o.position); m.rotation.copy(o.rotation); } return m; };
  // e — где погаснет искра, t — через сколько секунд: из створок одного кольца отвечает только та, в которую летит залп
  function dugaV(st, e, t) { const L = st.telo || (st.telo = st.g.children.filter(o => !o.userData.tkan && o.geometry.parameters && (o.geometry.parameters.thetaLength || o.geometry.parameters.width > 1.01))), a = Math.atan2(e.y - st.g.position.y, e.x - st.g.position.x) - st.w * (S().t + t);
    const mimo = o => { const { thetaStart: n, thetaLength: l } = o.geometry.parameters; if (l == null) return 0; const x = ((a - n) % TAU + TAU) % TAU; return x <= l ? 0 : Math.min(x - l, TAU - x); }; return L.reduce((b, o) => mimo(o) < mimo(b) ? o : b, L[0]); }
  function vzyat(q, e, t) { const st = (vid().steny || []).find(g => g.ks.includes(q)), kl = st ? dugaV(st, e, t) : q; let z = svet.get(kl); if (z) return z;
    const m = sloj(st ? kl : q.m[0], !!st); (st ? st.g : q.m[0]).add(m); z = { m: [m], a: 0, cel: 0, ud: 0 }; svet.set(kl, z); return z; }
  const hodyat = () => !!(S().kamni || []).some(k => k.w);
  const blizhe = (x, y, t) => { let q = null, b = Infinity; for (const c of vid().kamni) { const p = kamenXY(c.k, t), r = Math.hypot(p.x - x, p.y - y) - c.k.r; if (r < b) { b = r; q = c; } } return b < 0.4 ? q : null; };
  let pam = null; // прогноз залпа за кадр спрашивают число, отзыв планеты и камень: считаем один раз
  const zalpom = (d, tq, w) => { const kl = [d.id, tq.x, tq.y, tq.cel, w, S().t, K.luchej].join(); if (!pam || pam.S !== S() || pam.kl !== kl) pam = { S: S(), kl, L: polet(S(), P(), d, tq, hodyat() ? K.vylet : [0], w, K.luchej) }; return pam.L; };
  const pridet = (L, c0) => L.filter(l => l.dom === c0).length / L.length;
  return {
    tkan: TK,
    // какой долей планета отзовётся: из искр, что летят к ней, слишком много съедят камни — она молчит, горит камень. Так же молчит соседка, куда попадёт одна искра с края веера
    otzyv(d, tq, dom, w) { if (!est() || dom < 0 || !(S().kamni || []).length) return 1; const L = zalpom(d, tq, w), a = L.filter(l => l.dom === dom).length, k = a / (a + L.filter(l => l.konec === 'kamen').length || 1); return k > K.otzyv_ot ? k : 0; },
    udar(e) { if (!est() || !vid() || !TK) return; const q = blizhe(e.x, e.y, S().t); if (q) vzyat(q, e, 0).ud = 1; }, // искра погасла о преграду — та вспыхнула и цела
    // доля залпа, которую не съест уходящий камень; сама доля веера — дело zalp.js
    dojdet(d, tq, c0, w) { if (!est() || c0 < 0 || !hodyat()) return 1; const L = zalpom(d, tq, w), n = L.length / K.vylet.length, seichas = pridet(L.slice(0, n), c0); return seichas ? pridet(L, c0) / seichas : 1; }, // доля веера в этот миг уже посчитана в zalp.js, здесь — во сколько раз её изменит движение; просвет открывается — больше единицы
    pricel(d, tq, w) { if (!est() || !vid() || !(S().kamni || []).length) return; const L = zalpom(d, tq, w), n = new Map();
      L.forEach((l, i) => { if (l.konec !== 'kamen') return; const e = l.tochki[l.tochki.length - 1]; let q = null, b = Infinity; for (const c of vid().kamni) { const p = kamenXY(c.k, S().t + l.t), r = Math.hypot(p.x - e.x, p.y - e.y) - c.k.r; if (r < b) { b = r; q = c; } } if (q) { const z = vzyat(q, e, l.t); n.set(z, (n.get(z) || 0) + 1 / L.length); } });
      for (const [z, k] of n) z.cel = Math.max(z.cel, K.otvet[0] + (K.otvet[1] - K.otvet[0]) * k); },
    kadr(dt) { for (const z of svet.values()) { z.a += (z.cel - z.a) * Math.min(1, dt / K.s); z.cel = 0; z.ud = Math.max(0, z.ud - dt / K.udar[1]); for (const m of z.m) { m.visible = Math.max(z.a, z.ud) > 0.01; m.material.opacity = Math.max(z.a, z.ud * K.udar[0]); } } },
    zabyt() { for (const z of svet.values()) for (const m of z.m) m.material.dispose(); svet.clear(); }, // новое поле: слои ушли вместе со своими камнями
    vid: () => [...svet.values()].map(z => +z.a.toFixed(2)),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['5f805c9'] = 1;
