// sverhnovaya_vid.js — вид и звук режима «Сверхновая» (галочка sv_sverhnovaya; правило — sverhnovaya.js; АРИЗ design/neon_svobodno/ariz_sverhnovaya_1812.md).
// Тело Звезды — рой искр, что в неё вошли (рой ночи 18→19.12, решение «Рой»): сколько искр кружит — такая масса; рой сжимается, когда Звезда тяжелеет;
// |заряд| самых свежих искр (снаружи) несут цвет стороны, старые осели в белый узел; дрожь — рой рвётся; взрыв — те же искры улетают по прямой залпа.
// Новых картинок нет: искры роя рисует пачка искр main.js (тот же вызов, что все искры поля), узел — мягкий свет планеты (oreol). Числа — neon.json → svob.sverhnovaya.vid.
// GS: { THREE, CV, BELYJ, ZOLOTO, kolco, vzryv, zvuk, tryaska, iskra }. K: раздел svob.sverhnovaya.
export function sozdat(GS, K) {
  const V = K.vid, Rj = V.roj, cvet = new GS.THREE.Color(), tmp = new GS.THREE.Color(), zapal = K.zapal * K.predel, roj = { n: 0, t: [] };
  const zvuk = (imya, z, pauza = 0) => GS.zvuk(imya, z[0], z[1], z[2], z[3], 'sine', pauza);
  // Цвет заряда: ступень = доля заряда, округлённая вверх до cveta_stupenej. Белый — ничья.
  const stupen = q => Math.min(V.cveta_stupenej, Math.ceil(Math.abs(q) / (K.zaryad_max / V.cveta_stupenej) - 1e-9));
  const zaryad = q => { const st = stupen(q); cvet.setHex(GS.BELYJ); if (st) cvet.lerp(tmp.setHex(GS.CV[q > 0 ? 1 : 2]), V.ton[st]); return cvet; }; // ton — насколько тело уходит в цвет стороны на каждой ступени (первая уже ясно цветная)
  const h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }; // нрав искры роя по её номеру: свой у каждой, без случая
  // Рой из n искр вокруг (x, y): старые (первые) осели к узлу, свежие снаружи; nc самых свежих — цвета стороны cs. R — радиус роя, a — размах дрожи.
  // Каждая искра ходит по своему эллипсу со своим наклоном, скоростью, стороной обхода и дыханием радиуса: рой роится, ровных орбит («спутников») нет.
  function rojStavit(n, nc, cs, R, x, y, chas, a) { roj.n = n;
    for (let i = 0; i < n; i++) { const o = roj.t[i] || (roj.t[i] = { c: new GS.THREE.Color() }), w = (0.5 + h(i, 3)) * Rj.vrash * (h(i, 4) < 0.35 ? -1 : 1), f = h(i, 2) * 6.283 + chas * w, p = h(i, 8) * 3.1416;
      const r = R * (Rj.yadro + (1 - Rj.yadro) * Math.pow((i + 0.5) / n, 0.7)) * (0.75 + 0.5 * h(i, 1)) * (1 + 0.3 * Math.sin(chas * (1.1 + 2.3 * h(i, 5)) + 6.283 * h(i, 6))), ex = Math.cos(f) * r, ey = Math.sin(f) * r * (0.5 + 0.5 * h(i, 7));
      o.x = x + ex * Math.cos(p) - ey * Math.sin(p) + Math.sin(chas * 47 + i * 3.1) * a; o.y = y + ex * Math.sin(p) + ey * Math.cos(p) + Math.cos(chas * 53 + i * 1.7) * a; o.ug = f + p + (w > 0 ? 1.571 : -1.571);
      const svezh = i >= n - nc; o.s = Rj.razmer * (0.7 + 0.6 * h(i, 9)) * (svezh ? Rj.svezh : 1); (svezh ? o.c.setHex(GS.CV[cs]).lerp(tmp.setHex(GS.BELYJ), Rj.bel[0]) : o.c.setHex(GS.BELYJ).lerp(zaryad(cs === 1 ? nc : -nc), 1 - Rj.bel[1])).multiplyScalar(Rj.svet); } }
  return {
    K, roj, // roj.t[0 … roj.n) — искры роя этого кадра { x, y, ug, s, c }: main.js кладёт их в пачку искр
    // Кадр тела Звезды. naCel — палец целит в неё (золотое кольцо прицела, как у планеты).
    telo(S, d, v, chas, dt, naCel) {
      if (v.metka.style.display !== 'none') v.metka.style.display = 'none'; // число искр у Звезды не нужно: массу видно роем
      v.znak.visible = v.zona.visible = v.takt.visible = v.luch.visible = false; v.obod.material.opacity = v.disk.material.opacity = 0; // листов планеты у Звезды нет, кроме мягкого света узла
      v.tolchok = Math.max(0, v.tolchok - dt * 1.8);
      if (d.gaz >= 0 && S.t < d.gaz) { // газ: туманность цвета того, кто взорвал; в последние zarodysh_s в её середину сходятся первые белые искры — новая Звезда
        const r = V.r_ris * K.r[1], G = V.gaz, ost = d.gaz - S.t, z = Math.max(0, 1 - ost / G.zarodysh_s), kl = 1 + 0.06 * Math.sin(chas * 1.7) + 0.04 * Math.sin(chas * 2.9 + 1);
        v.kolco.material.opacity = 0;
        v.oreol.position.set(d.x, d.y, 0); v.oreol.scale.setScalar(r * G.razmer * kl); v.oreol.material.color.setHex(GS.CV[v.snVlad || 0] || GS.BELYJ).lerp(tmp.setHex(GS.BELYJ), G.bel); v.oreol.material.opacity = G.yarko * (0.4 + 0.6 * Math.min(1, ost / G.zarodysh_s));
        rojStavit(z ? Math.ceil(z * Rj.zarodysh) : 0, 0, 0, Rj.r[0] * (2 - z), d.x, d.y, chas, 0); return;
      }
      const drozh = d.m >= zapal, f = Math.min(1, d.m / K.predel), tl = 1 + Math.sin(v.tolchok * 22) * v.tolchok * 0.5, R = (Rj.r[0] + (Rj.r[1] - Rj.r[0]) * f) * tl;
      const a = drozh ? V.drozh * R * (0.5 + 0.5 * Math.min(1, (d.m - zapal) / Math.max(1e-6, K.predel - zapal))) : 0, spela = d.m >= K.predel ? 0.5 + 0.5 * Math.sin(chas * V.spela_puls) : 0, U = Rj.uzel;
      rojStavit(Math.max(1, Math.min(K.predel, Math.floor(d.m))), Math.min(Math.round(Math.abs(d.q)), Math.floor(d.m)), d.q > 0 ? 1 : 2, R, d.x, d.y, chas, a);
      // узел: тугой яркий свет в середине с первой искры — «куда бить»; тонирован ступенью заряда, дрожащая Звезда раскаляется (растёт и ярчеет, как «Кипяток»)
      v.oreol.position.set(d.x + Math.sin(chas * 47) * a, d.y + Math.cos(chas * 53) * a, 0); v.oreol.scale.setScalar(R * U[0] * (1 + 0.05 * Math.sin(chas * 1.3) + U[3] * (drozh ? 0.6 + 0.4 * spela : 0))); v.oreol.material.color.copy(zaryad(d.q)).lerp(tmp.setHex(GS.BELYJ), U[2]); v.oreol.material.opacity = Math.min(1, U[1] + 0.3 * f + (drozh ? U[3] : 0) + 0.15 * spela);
      v.kolco.material.opacity = naCel ? 1 : 0; if (naCel) { v.kolco.material.color.setHex(GS.ZOLOTO); v.kolco.scale.setScalar(R * 2.6); v.kolco.position.set(d.x, d.y, 0); }
    },
    // События правила. Вернёт true — событие Звезды.
    sobytie(e, d, v) {
      if (e.tip === 'sverhnovaya') { const C = GS.CV[e.vlad], Sl = V.sled; if (v) v.snVlad = e.vlad; GS.kolco(e.x, e.y, GS.BELYJ, V.kolco[0] * 0.6, V.kolco[1] * 1.4); GS.kolco(e.x, e.y, C, V.kolco[0], V.kolco[1]); GS.vzryv(e.x, e.y, C, V.vzryv_iskr, V.vzryv_sila); GS.vzryv(e.x, e.y, GS.BELYJ, V.vzryv_iskr >> 2, V.vzryv_sila * 0.6); for (let i = 0; i < roj.n; i++) { const o = roj.t[i], u = (Math.random() * 2 - 1) * Sl.ugol, sk = Sl.skor[0] + Math.random() * (Sl.skor[1] - Sl.skor[0]), cs = Math.cos(u), sn = Math.sin(u); GS.iskra(o.x, o.y, (e.ux * cs - e.uy * sn) * sk, (e.uy * cs + e.ux * sn) * sk, Math.random() < 0.3 ? GS.BELYJ : C, Sl.razmer * (0.6 + Math.random() * 0.8), Sl.zhizn * (0.6 + Math.random() * 0.8)); } roj.n = 0; /* вспышка белым и цветом стрелка; искры роя — та самая масса — вспыхивают цветом стрелка и улетают по прямой взрыва (случай здесь только в рисунке, правило его не знает) */ GS.tryaska(V.tryaska); GS.zvuk('sn_vzryv', V.zvuk.vzryv[0], V.zvuk.vzryv[1], V.zvuk.vzryv[2], V.zvuk.vzryv[3], 'triangle'); return true; }
      if (e.tip === 'sn_iskra') { if (v) v.tolchok = Math.max(v.tolchok, V.tolchok); if (d && d.m >= zapal) zvuk('sn_gul', V.zvuk.gul, V.zvuk.gul[4]); return true; } // вошла искра: тело вздрагивает; дрожащая Звезда отвечает низким гулом
      if (e.tip === 'sn_spela') { zvuk('sn_gul', V.zvuk.spela); return true; }
      if (e.tip === 'sn_zazhglas') { if (d) GS.kolco(d.x, d.y, GS.BELYJ, V.zazh_kolco[0], V.zazh_kolco[1]); zvuk('sn_zazh', V.zvuk.zazh); return true; }
      return false;
    },
  };
}
