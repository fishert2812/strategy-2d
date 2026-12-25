// Камень отвечает на прицел (случайные поля; АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md, шестой заход).
// Роман 23.12: «есть какие то скрытые правила - они не ясны вообще». Залп вылетает за vylet секунд, а камень за это время уходит: прицел обещал одно, выходило другое.
// Планета, куда придёт залп, отзывается светом. Теперь так же отвечает и камень, который залп съест: разгорается весь, тем ярче, чем больше искр в нём погаснет.
// И число «N✦» считает только те искры, что пройдут мимо камня. Правил боя модуль не меняет. Числа — karty.json → kamni.
import { luch } from './sim.js?b=563982f';
// Путь залпа по частям: первая искра, средние, последняя. Чистая функция: её же проверяет test_svob_kamni.mjs настоящим залпом.
export const polet = (S, P, d, tq, vylet) => vylet.map(dt => luch(S, P, d, tq.x, tq.y, tq.cel == null ? -1 : tq.cel, null, dt));
export function sozdat({ THREE, K, S, P, est, vid, kamenXY }) {
  const TAU = Math.PI * 2, svet = new Map(); // камень или дуга стены → { m: светлые слои, a: яркость сейчас, cel: куда идёт }
  const sloj = (o, opis) => { const m = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ map: o.material.map, color: K.cvet, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); m.renderOrder = o.renderOrder + 1; m.visible = false; if (opis) { m.position.copy(o.position); m.rotation.copy(o.rotation); } return m; };
  // e — где погаснет искра, t — через сколько секунд: из створок одного кольца отвечает только та, в которую летит залп
  function dugaV(st, e, t) { const L = st.telo || (st.telo = st.g.children.filter(o => o.geometry.parameters && (o.geometry.parameters.thetaLength || o.geometry.parameters.width > 1.01))), a = Math.atan2(e.y - st.g.position.y, e.x - st.g.position.x) - st.w * (S().t + t);
    const mimo = o => { const { thetaStart: n, thetaLength: l } = o.geometry.parameters; if (l == null) return 0; const x = ((a - n) % TAU + TAU) % TAU; return x <= l ? 0 : Math.min(x - l, TAU - x); }; return L.reduce((b, o) => mimo(o) < mimo(b) ? o : b, L[0]); }
  function vzyat(q, e, t) { const st = (vid().steny || []).find(g => g.ks.includes(q)), kl = st ? dugaV(st, e, t) : q; let z = svet.get(kl); if (z) return z;
    const m = sloj(st ? kl : q.m[0], !!st); (st ? st.g : q.m[0]).add(m); z = { m: [m], a: 0, cel: 0 }; svet.set(kl, z); return z; }
  const hodyat = () => !!(S().kamni || []).some(k => k.w);
  return {
    // доля залпа, которую не съест уходящий камень; сама доля веера — дело zalp.js
    dojdet(d, tq, c0) { if (!est() || c0 < 0 || !hodyat()) return 1; const L = polet(S(), P(), d, tq, K.vylet); return L[0].dom !== c0 ? 1 : L.filter(l => l.dom === c0).length / L.length; },
    pricel(d, tq) { if (!est() || !vid() || !(S().kamni || []).length) return; const L = polet(S(), P(), d, tq, K.vylet), n = new Map();
      L.forEach((l, i) => { if (l.konec !== 'kamen') return; const e = l.tochki[l.tochki.length - 1]; let q = null, b = Infinity; for (const c of vid().kamni) { const p = kamenXY(c.k, S().t + l.t), r = Math.hypot(p.x - e.x, p.y - e.y) - c.k.r; if (r < b) { b = r; q = c; } } if (q) { const z = vzyat(q, e, l.t); n.set(z, (n.get(z) || 0) + 1 / L.length); } });
      for (const [z, k] of n) z.cel = Math.max(z.cel, K.otvet[0] + (K.otvet[1] - K.otvet[0]) * k); },
    kadr(dt) { for (const z of svet.values()) { z.a += (z.cel - z.a) * Math.min(1, dt / K.s); z.cel = 0; for (const m of z.m) { m.visible = z.a > 0.01; m.material.opacity = z.a; } } },
    zabyt() { for (const z of svet.values()) for (const m of z.m) m.material.dispose(); svet.clear(); }, // новое поле: слои ушли вместе со своими камнями
    vid: () => [...svet.values()].map(z => +z.a.toFixed(2)),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['563982f'] = 1;
