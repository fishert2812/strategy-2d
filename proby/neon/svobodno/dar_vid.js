// Подарок виден до выстрела (правило — sim.js → zahvatit, исход один: волна; числа — neon.json → zakon_vid.syurpriz.volna; АРИЗ ariz_skrytye_zakony_2312.md).
// От подарка идёт золотое кольцо ровно на длину волны, и планеты, которых она заденет, вздрагивают золотом. Целишься в подарок — кольца идут чаще.
export function sozdat(c) { // c: S(), P(), vid() — zakon_vid.syurpriz или null, radius(d), list() — лист света, kolco(x, y, cvet, r), tolchok(d, k), vsplyv(d, текст), ZOLOTO
  const ogni = [], idut = [], sv = new Map(), zhivy = new Set(); let S0 = null, cel = -1, chas = 0; const byl = new Map();
  const zadenet = (S, P, d, kto) => S.doma.filter(o => o !== d && o.vlad !== kto && Math.hypot(o.x - d.x, o.y - d.y) <= P.syurpriz.radius); // те же планеты, что в правиле
  return { zadenet,
    pricel(id) { cel = id; },
    sob(e, d) { if (e.tip === 'dar' && e.kogo) for (const [id, n] of e.kogo) { const o = c.S().doma[id]; if (o && n > 0) c.vsplyv(o, '−' + n); } }, // сколько искр волна сняла с каждой
    kadr(t) { chas = t; const S = c.S(), P = c.P(), V = P && P.syurpriz && c.vid(); let n = 0; if (S !== S0) { S0 = S; idut.length = 0; byl.clear(); }
      if (V && S && !S.itog) { const Z = V.volna;
        for (const d of S.doma) { if (!d.dar) continue; const navel = d.id === cel && d.vlad !== 1; if (t - (byl.get(d.id) ?? t - Z.zov_s + 0.4 + d.id * 0.15) < Z.zov_s / (navel ? 3 : 1)) { if (!byl.has(d.id)) byl.set(d.id, t - Z.zov_s + 0.4 + d.id * 0.15); continue; }
          byl.set(d.id, t); idut.push({ d, t, yarko: navel ? 1 : 0, bili: new Set() }); }
        for (let i = idut.length - 1; i >= 0; i--) { const q = idut[i], p = (t - q.t) / Z.hod_s; if (p > 1.6 || !q.d.dar) { idut.splice(i, 1); continue; }
          const r = Math.min(1, p) * P.syurpriz.radius, m = kol(n++); m.position.set(q.d.x, q.d.y, 0); m.scale.setScalar(Math.max(0.1, r * 2.34)); m.material.color.setHex(c.ZOLOTO); m.material.opacity = Z.kolco[q.yarko ? 0 : 1] * (p < 1 ? 0.75 : Math.max(0, 1 - (p - 1) / 0.6) * 0.75);
          for (const o of zadenet(S, P, q.d, q.yarko ? 1 : 0)) { const L = Math.hypot(o.x - q.d.x, o.y - q.d.y) / P.syurpriz.radius; if (p < L) continue; if (!q.bili.has(o.id)) { q.bili.add(o.id); c.tolchok(o, Z.vzdrog[q.yarko]); }
            const a = Math.max(0, 1 - (p - L) / 0.7) * Z.svet[1] * (q.yarko ? 1.6 : 1), g = svet(o.id); g.visible = a > 0.02; g.position.set(o.x, o.y, 0); g.scale.setScalar(c.radius(o) * 2 * Z.svet[0]); g.material.color.setHex(c.ZOLOTO); g.material.opacity = Math.min(1, a); zhivy.add(o.id); } } }
      for (; n < ogni.length; n++) ogni[n].visible = false; for (const [id, g] of sv) if (!zhivy.has(id)) g.visible = false; zhivy.clear(); } };
  function kol(i) { const m = ogni[i] || (ogni[i] = c.list(false)); m.visible = true; return m; }
  function svet(id) { if (!sv.has(id)) sv.set(id, c.list(true)); return sv.get(id); }
}
