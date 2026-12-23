// Вид закона поля «Двойник» (правило — zakony_polya.js, числа — neon.json → svob.dvojnik.vid).
// Пара узнаётся всегда: у каждой планеты два обода, один цвета хозяина, второй золотой, и золотой свет тянется от каждой к другой.
// Целишься в одну или бьёшь по ней — свет двух планет встречается, вторая вздрагивает. Взяли одну — свет перебегает, вторую заливает с той же стороны.
export function sozdat(c) { // c: S(), P(), radius(d), list(svet) — лист обода или света, kolco, tolchok(d, k), zvuk, CV, BELYJ, ZOLOTO, zaliv(d, e)
  const obody = [], ogni = [], begut = [];
  const list = (kopilka, i, svet) => { const m = kopilka[i] || (kopilka[i] = c.list(svet)); m.visible = true; return m; };
  const spryatat = (kopilka, n) => { for (; n < kopilka.length; n++) kopilka[n].visible = false; };
  const cvet = v => v ? c.CV[v] : c.BELYJ;
  const vid = () => { const P = c.P(), T = P && P.svob && P.svob.dvojnik; return T && T.vkl ? T.vid : null; };
  let chas = 0, zov = 0, pricel = null; const otklik = new WeakMap(); // планета с меньшим номером → { do, k }: до какой секунды пара отзывается и насколько свет уже вытянут
  const otzyv = (S, d, s) => { const a = d.dv > d.id ? d : S.doma[d.dv], o = otklik.get(a) || { do: 0, k: 0 }; o.do = Math.max(o.do, chas + s); otklik.set(a, o); return o; };
  const polosa = (m, x0, y0, x1, y1, shir) => { const dx = x1 - x0, dy = y1 - y0; m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); m.rotation.z = Math.atan2(dy, dx); m.scale.set(Math.max(shir, Math.hypot(dx, dy) * 1.4), shir, 1); };
  return {
    pricel(id) { const S = c.S(), d = S && id >= 0 ? S.doma[id] : null, ta = d && d.dv != null ? d : null; if (!ta || !vid()) { pricel = null; return; }
      otzyv(S, ta, 0.1); if (pricel !== ta) { pricel = ta; c.tolchok(S.doma[ta.dv], 0.5); } }, // палец навёлся на один конец — вторая отзывается до выстрела
    sob(e, d) { const V = vid(), S = c.S(), iz = S && S.doma[e.iz]; if (!V || !d || !iz) return;
      otzyv(S, d, V.otklik_s); c.tolchok(d, V.udar[3]);
      if (e.tip === 'dvojnik_udar') { const cv = e.vlad ? c.CV[3 - e.vlad] : c.BELYJ, U = V.udar; begut.push({ S, iz, d, t: chas, cv, a: U[0] }); if (e.vlad) c.kolco(d.x, d.y, cv, U[1], U[2]); return; } // бьют по одному концу — цвет врага виден на обоих
      begut.push({ S, iz, d, t: chas, cv: cvet(e.vlad), a: 1 });
      c.zaliv(d, e); c.kolco(d.x, d.y, cvet(e.vlad), V.vzyat[0], V.vzyat[1]); c.zvuk('dvojnik', V.zvuk[0], V.zvuk[1], V.zvuk[2], V.zvuk[3], 'triangle'); },
    kadr(t) { const dt = Math.max(0, Math.min(0.1, t - chas)); chas = t; const V = vid(), S = c.S(); let n = 0, k = 0;
      if (V && S) {
        const [sdvig, razmer, yark, oborot] = V.obod, [shR, vylet, tiho, yarko, za] = V.ruka, f = t * 6.283 * oborot;
        for (const a of S.doma) { if (!(a.dv > a.id)) continue; const b = S.doma[a.dv];
          if (!S.poslano && !S.itog && t - zov > V.zov_s) { zov = t; otzyv(S, a, V.otklik_s); } // знакомство: до первого выстрела планеты тянутся друг к другу
          const o = otklik.get(a) || otzyv(S, a, 0); o.k += ((t < o.do ? 1 : 0) - o.k) * Math.min(1, dt / za);
          for (const [d, q] of [[a, b], [b, a]]) { const R = c.radius(d), L = Math.hypot(q.x - d.x, q.y - d.y) || 1, ux = (q.x - d.x) / L, uy = (q.y - d.y) / L, do_ = Math.min(L * 0.55, R * (1 + vylet)) * (1 - o.k) + L * 0.55 * o.k;
            const m = list(ogni, k++, true); polosa(m, d.x, d.y, d.x + ux * do_, d.y + uy * do_, R * shR); m.material.color.setHex(c.ZOLOTO); m.material.opacity = tiho + (yarko - tiho) * o.k;
            for (const z of [-1, 1]) { const w = list(obody, n++, false); w.position.set(d.x + Math.cos(f) * R * sdvig * z, d.y + Math.sin(f) * R * sdvig * z, 0); w.scale.setScalar(R * 2.4 * razmer); w.material.color.setHex(z < 0 ? cvet(d.vlad) : c.ZOLOTO); w.material.opacity = yark; } } }
        const [put, shir, dlina, a] = V.svet;
        for (let i = begut.length - 1; i >= 0; i--) { const b = begut[i], p = (t - b.t) / put; if (p >= 1 || p < 0 || b.S !== S) { begut.splice(i, 1); continue; }
          const m = list(ogni, k++, true), dx = b.d.x - b.iz.x, dy = b.d.y - b.iz.y, kon = Math.min(1, p * (1 + dlina)), nach = Math.max(0, p * (1 + dlina) - dlina); // свет выходит из одного конца и целиком входит в другой
          polosa(m, b.iz.x + dx * nach, b.iz.y + dy * nach, b.iz.x + dx * kon, b.iz.y + dy * kon, shir); m.material.color.setHex(b.cv); m.material.opacity = a * b.a; }
      }
      spryatat(obody, n); spryatat(ogni, k); },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['00f87a0'] = 1;
