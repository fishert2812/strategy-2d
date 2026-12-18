// sverhnovaya_vid.js — вид и звук режима «Сверхновая» (галочка sv_sverhnovaya; правило — sverhnovaya.js; АРИЗ design/neon_svobodno/ariz_sverhnovaya_1812.md).
// Смысл виден телом, без слов и линий: размер — масса (вся сила взрыва), цвет — заряд (белый при нуле, ступени к цвету стороны),
// дрожь — «теперь можно», взрыв — вспышка и струя искр стрелка, газ — тусклое кольцо, в нём загорается новая белая Звезда.
// Звезда рисуется листами планеты (vidDoma в main.js): новых вызовов рисования нет. Числа — neon.json → svob.sverhnovaya.vid.
// GS: { THREE, CV, BELYJ, ZOLOTO, kolco, vzryv, zvuk, tryaska, iskra }. K: раздел svob.sverhnovaya.
export function sozdat(GS, K) {
  const V = K.vid, cvet = new GS.THREE.Color(), tmp = new GS.THREE.Color(), zapal = K.zapal * K.predel;
  const zvuk = (imya, z, pauza = 0) => GS.zvuk(imya, z[0], z[1], z[2], z[3], 'sine', pauza);
  // Цвет заряда: ступень = доля заряда, округлённая вверх до cveta_stupenej. Белый — ничья.
  const stupen = q => Math.min(V.cveta_stupenej, Math.ceil(Math.abs(q) / (K.zaryad_max / V.cveta_stupenej) - 1e-9));
  const zaryad = q => { const st = stupen(q); cvet.setHex(GS.BELYJ); if (st) cvet.lerp(tmp.setHex(GS.CV[q > 0 ? 1 : 2]), V.ton[st]); return cvet; }; // ton — насколько тело уходит в цвет стороны на каждой ступени (первая уже ясно цветная)
  return {
    K,
    // Кадр тела Звезды. naCel — палец целит в неё (золотое кольцо прицела, как у планеты).
    telo(S, d, v, chas, dt, naCel) {
      if (v.metka.style.display !== 'none') v.metka.style.display = 'none'; // число искр у Звезды не нужно: массу видно размером
      v.znak.visible = v.zona.visible = v.takt.visible = false;
      v.tolchok = Math.max(0, v.tolchok - dt * 1.8);
      if (d.gaz >= 0 && S.t < d.gaz) { // газ: туманность цвета того, кто взорвал; в последние zarodysh_s в её середине разгорается белая искра — новая Звезда
        const r = V.r_ris * K.r[1], G = V.gaz, ost = d.gaz - S.t, z = Math.max(0, 1 - ost / G.zarodysh_s), kl = 1 + 0.06 * Math.sin(chas * 1.7) + 0.04 * Math.sin(chas * 2.9 + 1);
        v.obod.material.opacity = 0; v.kolco.material.opacity = 0; v.luch.visible = false;
        v.oreol.position.set(d.x, d.y, 0); v.oreol.scale.setScalar(r * G.razmer * kl); v.oreol.material.color.setHex(GS.CV[v.snVlad || 0] || GS.BELYJ).lerp(tmp.setHex(GS.BELYJ), G.bel); v.oreol.material.opacity = G.yarko * (0.4 + 0.6 * Math.min(1, ost / G.zarodysh_s));
        v.disk.position.set(d.x, d.y, 0); v.disk.scale.setScalar(r * 2 * G.zarodysh_r * z * (1 + 0.25 * Math.sin(chas * 9))); v.disk.material.color.setHex(GS.BELYJ); v.disk.material.opacity = z ? 0.96 : 0;
        return;
      }
      const drozh = d.m >= zapal, f = Math.min(1, d.m / K.predel), r = V.r_ris * d.rk * (1 + Math.sin(v.tolchok * 22) * v.tolchok * 0.5);
      const a = drozh ? V.drozh * r * (0.5 + 0.5 * Math.min(1, (d.m - zapal) / Math.max(1e-6, K.predel - zapal))) : 0, x = d.x + Math.sin(chas * 47) * a, y = d.y + Math.cos(chas * 53) * a;
      const c = zaryad(d.q), spela = d.m >= K.predel ? 0.5 + 0.5 * Math.sin(chas * V.spela_puls) : 0;
      v.oreol.position.set(x, y, 0); v.oreol.scale.setScalar(r * V.oreol[0] * (1 + 0.05 * Math.sin(chas * 1.3) + 0.08 * spela)); v.oreol.material.color.copy(c); v.oreol.material.opacity = Math.min(1, V.oreol[1] + V.oreol[2] * f + 0.15 * spela);
      v.disk.position.set(x, y, 0); v.disk.scale.setScalar(r * 2 * V.yadro_r); v.disk.material.color.copy(c).lerp(tmp.setHex(GS.BELYJ), V.yadro).multiplyScalar(V.disk); v.disk.material.opacity = 0.96; // горячее белое ядро меньше тела: тело — свет вокруг него
      { const L = V.luch; v.luch.visible = true; v.luch.position.set(x, y, 0); v.luch.rotation.z = chas * L.vrash; v.luch.scale.set(r * L.dlina * (1 + 0.1 * Math.sin(chas * 5.3) + 0.15 * spela), r * L.tolsh, 1); v.luch.material.color.copy(c).lerp(tmp.setHex(GS.BELYJ), 0.3); v.luch.material.opacity = L.yarko * (0.6 + 0.4 * f); } // луч короны: медленно вращается и мерцает, как блик звезды
      v.obod.position.set(x, y, 0); v.obod.scale.setScalar(r * 2.34); v.obod.material.color.copy(c); v.obod.material.opacity = V.obod;
      v.kolco.material.opacity = naCel ? 1 : 0; if (naCel) { v.kolco.material.color.setHex(GS.ZOLOTO); v.kolco.scale.setScalar(r * 3.1); v.kolco.position.set(d.x, d.y, 0); }
    },
    // События правила. Вернёт true — событие Звезды.
    sobytie(e, d, v) {
      if (e.tip === 'sverhnovaya') { const C = GS.CV[e.vlad], Sl = V.sled; if (v) v.snVlad = e.vlad; GS.kolco(e.x, e.y, GS.BELYJ, V.kolco[0] * 0.6, V.kolco[1] * 1.4); GS.kolco(e.x, e.y, C, V.kolco[0], V.kolco[1]); GS.vzryv(e.x, e.y, C, V.vzryv_iskr, V.vzryv_sila); GS.vzryv(e.x, e.y, GS.BELYJ, V.vzryv_iskr >> 2, V.vzryv_sila * 0.6); for (let i = 0; i < Sl.iskr; i++) { const u = (Math.random() * 2 - 1) * Sl.ugol, sk = Sl.skor[0] + Math.random() * (Sl.skor[1] - Sl.skor[0]), cs = Math.cos(u), sn = Math.sin(u); GS.iskra(e.x, e.y, (e.ux * cs - e.uy * sn) * sk, (e.uy * cs + e.ux * sn) * sk, Math.random() < 0.3 ? GS.BELYJ : C, Sl.razmer * (0.6 + Math.random() * 0.8), Sl.zhizn * (0.6 + Math.random() * 0.8)); } /* вспышка белым и цветом стрелка; сноп искр летит по прямой взрыва и тает — это и есть удар (случай здесь только в рисунке, правило его не знает) */ GS.tryaska(V.tryaska); GS.zvuk('sn_vzryv', V.zvuk.vzryv[0], V.zvuk.vzryv[1], V.zvuk.vzryv[2], V.zvuk.vzryv[3], 'triangle'); return true; }
      if (e.tip === 'sn_iskra') { if (v) v.tolchok = Math.max(v.tolchok, V.tolchok); if (d && d.m >= zapal) zvuk('sn_gul', V.zvuk.gul, V.zvuk.gul[4]); return true; } // вошла искра: тело вздрагивает; дрожащая Звезда отвечает низким гулом
      if (e.tip === 'sn_spela') { zvuk('sn_gul', V.zvuk.spela); return true; }
      if (e.tip === 'sn_zazhglas') { if (d) GS.kolco(d.x, d.y, GS.BELYJ, V.zazh_kolco[0], V.zazh_kolco[1]); zvuk('sn_zazh', V.zvuk.zazh); return true; }
      return false;
    },
  };
}
