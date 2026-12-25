// Соперник и портал-пушка: он тоже ловит миг. Сначала целится, и его розовый луч виден на выходе; успей выстрелить в портал раньше, и заряд уйдёт тебе.
// Числа — neon.json → svob.vertushka.bot. Вдвоём не работает: там стреляет друг.
import { luch, poslat, gotova, zalp } from './sim.js?b=8d10ee8';
import { vkl, zaryad } from './vertushka.js?b=8d10ee8';
export function sozdat({ sluchaj = Math.random } = {}) { let Sb = null, zhdat = 0, plan = null; // plan: { d, q, at, L } — планета, портал, миг выстрела
  const mishen = (S, P, d, L) => { const c = L.w && L.w.vert != null && L.dom >= 0 ? S.doma[L.dom] : null; return !c || c.vlad !== 1 ? 0 : c.tip === 'hq' ? 2 : zalp(P, d) * L.w.vsl > c.n + 1 ? 1 : 0; };
  return {
    plan: () => plan,
    shag(S, P, dt, pohod = false) { const V = vkl(P), B = V && (!pohod || V.bot.pohod) ? V.bot : null; // бой похода подобран без него: там портал — оружие игрока
      if (S !== Sb) { Sb = S; plan = null; zhdat = 0; } if (!B || S.itog || !S.poslano || S.t < B.s) { plan = null; return; }
      if (plan) { const { d, q } = plan; if (d.vlad !== 2 || zaryad(V, q, S.t) < B.zaryad * 0.5) { plan = null; zhdat = B.pauza_s; return; } // планету отняли или портал разрядили: выстрела не будет
        plan.L = luch(S, P, d, q.x, q.y); if (S.t < plan.at) return; if (mishen(S, P, d, plan.L) || plan.L.dom < 0) poslat(S, P, d.id, -1, false, { x: q.x, y: q.y, cel: -1, rb: B.rb }); plan = null; zhdat = B.pauza_s; return; }
      if ((zhdat -= dt) > 0) return; zhdat = B.shag_s; let best = null;
      for (const d of S.doma) { if (d.vlad !== 2 || zalp(P, d) < B.iskr || !gotova(S, P, d)) continue; for (const q of S.portaly) { if (zaryad(V, S.portaly[q.para], S.t) < B.zaryad) continue; if (luch(S, P, d, q.x, q.y).w.vert == null) continue; // до портала не дотянуться
          for (let e = B.celit_s; e < B.celit_s + V.oborot_s; e += 0.1) { const m = mishen(S, P, d, luch(S, P, d, q.x, q.y, -1, null, e)); if (m && (!best || m > best.m || m === best.m && e < best.e)) best = { m, e, d, q }; } } }
      if (best && best.e < B.celit_s + B.terpit_s) plan = { d: best.d, q: best.q, at: S.t + best.e + (sluchaj() * 2 - 1) * B.promah_s, L: null }; },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['8d10ee8'] = 1;
