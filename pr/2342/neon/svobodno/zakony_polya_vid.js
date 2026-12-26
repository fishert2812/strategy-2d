// Вид закона поля «Двойник» (правило — zakony_polya.js, числа — neon.json → svob.dvojnik.vid).
// Планета двоится: её обод сдвинут сам от себя, и сдвиг кружит на обоих концах в такт. Ударили или взяли один конец — свет перебегает ко второму.
export function sozdat(c) { // c: S(), P(), radius(d), list(svet) — лист обода или света, kolco, zvuk, CV, BELYJ, zaliv(d, e)
  const obody = [], ogni = [], begut = [];
  const list = (kopilka, i, svet) => { const m = kopilka[i] || (kopilka[i] = c.list(svet)); m.visible = true; return m; };
  const spryatat = (kopilka, n) => { for (; n < kopilka.length; n++) kopilka[n].visible = false; };
  const cvet = v => v ? c.CV[v] : c.BELYJ;
  const vid = () => { const P = c.P(), T = P && P.svob && P.svob.dvojnik; return T && T.vkl ? T.vid : null; };
  let chas = 0, zov = 0;
  return {
    sob(e, d) { const V = vid(), S = c.S(), iz = S && S.doma[e.iz]; if (!V || !d || !iz) return;
      if (e.tip === 'dvojnik_udar') { const cv = e.vlad ? c.CV[3 - e.vlad] : c.BELYJ, U = V.udar; begut.push({ S, iz, d, t: chas, cv, a: U[0] }); if (e.vlad) c.kolco(d.x, d.y, cv, U[1], U[2]); return; } // бьют по одному концу — цвет врага виден на обоих
      begut.push({ S, iz, d, t: chas, cv: cvet(e.vlad), a: 1 });
      c.zaliv(d, e); c.kolco(d.x, d.y, cvet(e.vlad), V.vzyat[0], V.vzyat[1]); c.zvuk('dvojnik', V.zvuk[0], V.zvuk[1], V.zvuk[2], V.zvuk[3], 'triangle'); },
    kadr(t) { chas = t; const V = vid(), S = c.S(); let n = 0, k = 0;
      if (V && S) {
        const [sdvig, razmer, yark, oborot] = V.obod, f = t * 6.283 * oborot;
        for (const d of S.doma) if (d.dv != null) for (const z of [-1, 1]) { const m = list(obody, n++, false), R = c.radius(d);
          m.position.set(d.x + Math.cos(f) * R * sdvig * z, d.y + Math.sin(f) * R * sdvig * z, 0); m.scale.setScalar(R * 2.4 * razmer); m.material.color.setHex(cvet(d.vlad)); m.material.opacity = yark; }
        if (!S.poslano && !S.itog && t - zov > V.zov_s) { zov = t; const a = S.doma.find(d => d.dv > d.id); if (a) { const vpered = Math.floor(t / V.zov_s) % 2, b = S.doma[a.dv]; begut.push({ S, iz: vpered ? a : b, d: vpered ? b : a, t, cv: cvet(a.vlad), a: V.udar[0] }); } } // знакомство: до первого выстрела пара перемигивается
        const [put, shir, dlina, a] = V.svet;
        for (let i = begut.length - 1; i >= 0; i--) { const b = begut[i], p = (t - b.t) / put; if (p >= 1 || p < 0 || b.S !== S) { begut.splice(i, 1); continue; }
          const m = list(ogni, k++, true), dx = b.d.x - b.iz.x, dy = b.d.y - b.iz.y, L = Math.hypot(dx, dy); // полоса света: выходит из одного конца и целиком входит в другой
          const kon = Math.min(1, p * (1 + dlina)), nach = Math.max(0, p * (1 + dlina) - dlina), sr = (kon + nach) / 2;
          m.position.set(b.iz.x + dx * sr, b.iz.y + dy * sr, 0); m.rotation.z = Math.atan2(dy, dx); m.scale.set(Math.max(shir, L * (kon - nach) * 1.4), shir, 1); m.material.color.setHex(b.cv); m.material.opacity = a * b.a; }
      }
      spryatat(obody, n); spryatat(ogni, k); },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['bb2c7c1'] = 1;
