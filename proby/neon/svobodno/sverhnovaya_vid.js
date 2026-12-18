// sverhnovaya_vid.js — вид и звук режима «Сверхновая» (галочка sv_sverhnovaya; правило — sverhnovaya.js; АРИЗ design/neon_svobodno/ariz_sverhnovaya_1812.md).
// Смысл виден телом, без слов и линий: размер — масса (вся сила взрыва), цвет — заряд (белый при нуле, ступени к цвету стороны),
// дрожь — «теперь можно», взрыв — вспышка и струя искр стрелка, газ — тусклое кольцо, в нём загорается новая белая Звезда.
// Звезда рисуется листами планеты (vidDoma в main.js): новых вызовов рисования нет. Числа — neon.json → svob.sverhnovaya.vid.
// GS: { THREE, CV, BELYJ, kolco, vzryv, zvuk, tryaska }. K: раздел svob.sverhnovaya.
export function sozdat(GS, K) {
  const V = K.vid, cvet = new GS.THREE.Color(), tmp = new GS.THREE.Color(), zapal = K.zapal * K.predel;
  const zvuk = (imya, z, pauza = 0) => GS.zvuk(imya, z[0], z[1], z[2], z[3], 'sine', pauza);
  // Цвет заряда: ступень = доля заряда, округлённая вверх до cveta_stupenej. Белый — ничья.
  const zaryad = q => { const st = Math.min(V.cveta_stupenej, Math.ceil(Math.abs(q) / (K.zaryad_max / V.cveta_stupenej) - 1e-9)); cvet.setHex(GS.BELYJ); if (st) cvet.lerp(tmp.setHex(GS.CV[q > 0 ? 1 : 2]), st / V.cveta_stupenej); return cvet; };
  return {
    K,
    // Кадр тела Звезды. naCel — палец целит в неё (золотое кольцо прицела, как у планеты).
    telo(S, d, v, chas, dt, naCel) {
      if (v.metka.style.display !== 'none') v.metka.style.display = 'none'; // число искр у Звезды не нужно: массу видно размером
      v.znak.visible = v.zona.visible = v.takt.visible = v.luch.visible = false;
      v.tolchok = Math.max(0, v.tolchok - dt * 1.8);
      if (d.gaz >= 0 && S.t < d.gaz) { // газ: тела нет, тусклое кольцо
        const r = V.r_ris * K.r[0];
        v.disk.material.opacity = 0; v.oreol.material.opacity = 0; v.kolco.material.opacity = 0;
        v.obod.position.set(d.x, d.y, 0); v.obod.scale.setScalar(r * 2.34 * (1 + 0.04 * Math.sin(chas * 2))); v.obod.material.color.setHex(GS.BELYJ); v.obod.material.opacity = V.gaz_obod;
        return;
      }
      const drozh = d.m >= zapal, f = Math.min(1, d.m / K.predel), r = V.r_ris * d.rk * (1 + Math.sin(v.tolchok * 22) * v.tolchok * 0.5);
      const a = drozh ? V.drozh * r * (0.5 + 0.5 * Math.min(1, (d.m - zapal) / Math.max(1e-6, K.predel - zapal))) : 0, x = d.x + Math.sin(chas * 47) * a, y = d.y + Math.cos(chas * 53) * a;
      const c = zaryad(d.q), spela = d.m >= K.predel ? 0.5 + 0.5 * Math.sin(chas * V.spela_puls) : 0;
      v.oreol.position.set(x, y, 0); v.oreol.scale.setScalar(r * V.oreol[0] * (1 + 0.05 * Math.sin(chas * 1.3) + 0.08 * spela)); v.oreol.material.color.copy(c); v.oreol.material.opacity = Math.min(1, V.oreol[1] + V.oreol[2] * f + 0.15 * spela);
      v.disk.position.set(x, y, 0); v.disk.scale.setScalar(r * 2); v.disk.material.color.copy(c).lerp(tmp.setHex(GS.BELYJ), V.yadro).multiplyScalar(V.disk); v.disk.material.opacity = 0.96; // горячая середина светлее края
      v.obod.position.set(x, y, 0); v.obod.scale.setScalar(r * 2.34); v.obod.material.color.copy(c); v.obod.material.opacity = 1;
      v.kolco.material.opacity = naCel ? 1 : 0; if (naCel) { v.kolco.material.color.setHex(GS.ZOLOTO); v.kolco.scale.setScalar(r * 3.1); v.kolco.position.set(d.x, d.y, 0); }
    },
    // События правила. Вернёт true — событие Звезды.
    sobytie(e, d, v) {
      if (e.tip === 'sverhnovaya') { const C = GS.CV[e.vlad]; GS.kolco(e.x, e.y, C, V.kolco[0], V.kolco[1]); GS.vzryv(e.x, e.y, C, V.vzryv_iskr, V.vzryv_sila); GS.tryaska(V.tryaska); GS.zvuk('sn_vzryv', V.zvuk.vzryv[0], V.zvuk.vzryv[1], V.zvuk.vzryv[2], V.zvuk.vzryv[3], 'triangle'); return true; }
      if (e.tip === 'sn_iskra') { if (v) v.tolchok = Math.max(v.tolchok, V.tolchok); if (d && d.m >= zapal) zvuk('sn_gul', V.zvuk.gul, V.zvuk.gul[4]); return true; } // вошла искра: тело вздрагивает; дрожащая Звезда отвечает низким гулом
      if (e.tip === 'sn_spela') { zvuk('sn_gul', V.zvuk.spela); return true; }
      if (e.tip === 'sn_zazhglas') { if (d) GS.kolco(d.x, d.y, GS.BELYJ, V.zazh_kolco[0], V.zazh_kolco[1]); zvuk('sn_zazh', V.zvuk.zazh); return true; }
      return false;
    },
  };
}
