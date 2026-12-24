// sverhnovaya_vid.js — вид и звук режима «Сверхновая» (галочка sv_sverhnovaya; правило — sverhnovaya.js; АРИЗ design/neon_svobodno/ariz_sverhnovaya_1812.md).
// Тело Звезды — рой искр, что в неё вошли (решение «Рой»): на каждую единицу массы na_massu искр; рой растёт с массой и больше любой планеты — главное тело поля.
// Старые искры осели в середину гуще (плотное белое ядро), |заряд| свежих снаружи — цвета стороны; дрожь — рой пульсирует, ядро вспыхивает; взрыв — вспышка цвета стрелка, а те же искры летят по прямой его пальца.
// Новых картинок нет: искры роя рисует пачка искр main.js (тот же вызов, что все искры поля), сияние — мягкий свет планеты (oreol), вспышка — общий blesk экрана. Числа — neon.json → svob.sverhnovaya.vid.
// GS: { THREE, CV, BELYJ, ZOLOTO, kolco, vzryv, zvuk, tryaska, iskra, blesk }. K: раздел svob.sverhnovaya.
export function sozdat(GS, K) {
  const V = K.vid, Rj = V.roj, Sl = V.sled, cvet = new GS.THREE.Color(), tmp = new GS.THREE.Color(), zapal = K.zapal * K.predel, roj = { n: 0, t: [], let: 0 };
  const zvuk = (imya, z, pauza = 0) => GS.zvuk(imya, z[0], z[1], z[2], z[3], 'sine', pauza);
  // Цвет заряда: ступень = доля заряда, округлённая вверх до cveta_stupenej. Белый — ничья.
  const stupen = q => Math.min(V.cveta_stupenej, Math.ceil(Math.abs(q) / (K.zaryad_max / V.cveta_stupenej) - 1e-9));
  const zaryad = q => { const st = stupen(q); cvet.setHex(GS.BELYJ); if (st) cvet.lerp(tmp.setHex(GS.CV[q > 0 ? 1 : 2]), V.ton[st]); return cvet; }; // ton — насколько тело уходит в цвет стороны на каждой ступени (первая уже ясно цветная)
  const h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }; // нрав искры роя по её номеру: свой у каждой, без случая
  // Рой из n искр вокруг (x, y): старые (первые) гуще к середине (радиус ~ доля^gusto — плотное ядро), свежие снаружи; nc самых свежих — цвета стороны cs. R — радиус роя, a — размах дрожи.
  // Каждая искра ходит по своему эллипсу со своим наклоном, скоростью, стороной обхода и дыханием радиуса: рой роится, ровных орбит («спутников») и колец нет. Искра — круглое пятно (forma), не чёрточка.
  function rojStavit(n, nc, cs, R, x, y, chas, a) { roj.n = n; roj.let = 0;
    for (let i = 0; i < n; i++) { const o = roj.t[i] || (roj.t[i] = { c: new GS.THREE.Color() }), w = (0.5 + h(i, 3)) * Rj.vrash * (h(i, 4) < 0.35 ? -1 : 1), f = h(i, 2) * 6.283 + chas * w, p = h(i, 8) * 3.1416, u = (i + 0.5) / n;
      const r = R * (Rj.yadro + (1 - Rj.yadro) * Math.pow(u, Rj.gusto)) * (1 - Rj.razbros[0] + 2 * Rj.razbros[0] * h(i, 1)) * (1 + Rj.razbros[1] * Math.sin(chas * (1.1 + 2.3 * h(i, 5)) + 6.283 * h(i, 6))), ex = Math.cos(f) * r, ey = Math.sin(f) * r * (0.55 + 0.45 * h(i, 7));
      o.x = x + ex * Math.cos(p) - ey * Math.sin(p) + Math.sin(chas * 47 + i * 3.1) * a; o.y = y + ex * Math.sin(p) + ey * Math.cos(p) + Math.cos(chas * 53 + i * 1.7) * a; o.ug = f + p; o.f = Rj.forma;
      const svezh = i >= n - nc; o.s = (Rj.razmer[0] + (Rj.razmer[1] - Rj.razmer[0]) * u) * (0.7 + 0.6 * h(i, 9)) * (svezh ? Rj.svezh : 1); (svezh ? o.c.setHex(GS.CV[cs]).lerp(tmp.setHex(GS.BELYJ), Rj.bel[0]) : o.c.setHex(GS.BELYJ).lerp(zaryad(cs === 1 ? nc : -nc), 1 - Rj.bel[1])).multiplyScalar(Rj.svet); } }
  // Полёт роя после взрыва: pr — секунд с взрыва. Искра летит по своей прямой, тормозит и гаснет (размер к нулю); все погасли — роя нет.
  function leti(pr) { let zhiv = 0;
    for (let i = 0; i < roj.let; i++) { const o = roj.t[i], q = pr / o.zh; if (q >= 1) { o.s = 0; continue; } zhiv++; const L = pr * (1 - 0.35 * q); o.x = o.x0 + o.vx * L; o.y = o.y0 + o.vy * L; o.s = o.s0 * Math.sqrt(1 - q); }
    if (!zhiv) roj.n = roj.let = 0; }
  return {
    K, roj, // roj.t[0 … roj.n) — искры роя этого кадра { x, y, ug, s, f, c }: main.js кладёт их в пачку искр; roj.R — радиус тела (роя или газа) этого кадра: чужие метки поля на него не ложатся
    // Кадр тела Звезды. naCel — палец целит в неё (золотое кольцо прицела, как у планеты).
    telo(S, d, v, chas, dt, naCel) {
      // Число на Звезде — сколько искр осталось до спелой, цвет — чей сейчас заряд (как в режиме «Игр»). Спелая и газ — числа нет: пора стрелять, тело дрожит цветом стороны
      const ost = V.chislo && !(d.gaz >= 0 && S.t < d.gaz) && d.m < K.predel ? Math.ceil(K.predel - d.m) : 0, dm = ost ? '' : 'none'; if (v.metka.style.display !== dm) v.metka.style.display = dm;
      if (ost && v.chislo !== 'sn' + ost + Math.sign(d.q)) { v.chislo = 'sn' + ost + Math.sign(d.q); v.metka.className = 'metka sn'; v.metka.textContent = ost; v.metka.style.color = Math.abs(d.q) < 1 ? '#fff' : '#' + GS.CV[d.q > 0 ? 1 : 2].toString(16).padStart(6, '0'); v.metka.style.opacity = 1; }
      v.znak.visible = v.zona.visible = v.takt.visible = v.luch.visible = false; v.obod.material.opacity = v.disk.material.opacity = 0; // листов планеты у Звезды нет, кроме мягкого света ядра
      v.tolchok = Math.max(0, v.tolchok - dt * 1.8);
      if (d.gaz >= 0 && S.t < d.gaz) { // газ: сперва вспышка ядра цвета стрелка (vspyshka), потом туманность его цвета; в последние zarodysh_s в её середину сходятся первые белые искры — новая Звезда
        const r = V.r_ris * K.r[1], G = V.gaz, ost = d.gaz - S.t, pr = K.pauza_s - ost, Vs = V.vspyshka, vs = Math.max(0, 1 - pr / Vs[1]), z = Math.max(0, 1 - ost / G.zarodysh_s), kl = 1 + 0.06 * Math.sin(chas * 1.7) + 0.04 * Math.sin(chas * 2.9 + 1);
        v.kolco.material.opacity = 0; roj.R = r * G.razmer / 3;
        v.oreol.position.set(d.x, d.y, 0); v.oreol.scale.setScalar(r * G.razmer * kl + Vs[0] * vs); v.oreol.material.color.setHex(GS.CV[v.snVlad || 0] || GS.BELYJ).lerp(tmp.setHex(GS.BELYJ), G.bel * (1 - vs)); v.oreol.material.opacity = Math.max(vs, G.yarko * (0.4 + 0.6 * Math.min(1, ost / G.zarodysh_s)));
        if (roj.let) return leti(pr);
        rojStavit(z ? Math.ceil(z * Rj.zarodysh) : 0, 0, 0, Rj.r[0] * (2 - z), d.x, d.y, chas, 0); return;
      }
      // дрожь: рой пульсирует (раздувается, не сжимается), на гребне пульса вспыхивает ядро; спелая пульсирует чаще
      const drozh = d.m >= zapal, f = Math.min(1, d.m / K.predel), tl = 1 + Math.sin(v.tolchok * 22) * v.tolchok * 0.5, puls = drozh ? Math.pow(0.5 + 0.5 * Math.sin(chas * (d.m >= K.predel ? V.spela_puls : Rj.puls[1])), 3) : 0;
      const R = (Rj.r[0] + (Rj.r[1] - Rj.r[0]) * f) * tl * (1 + Rj.puls[0] * puls), a = drozh ? V.drozh * R : 0, U = Rj.uzel, m = Math.max(1, Math.min(K.predel, Math.floor(d.m)));
      roj.R = R; rojStavit(m * Rj.na_massu, Math.min(Math.round(Math.abs(d.q)), m) * Rj.na_massu, d.q > 0 ? 1 : 2, R, d.x, d.y, chas, a);
      // сияние: мягкий свет вокруг ядра, тонирован ступенью заряда; на гребне дрожи — вспышка (ярче, белее, шире)
      v.oreol.position.set(d.x, d.y, 0); v.oreol.scale.setScalar(R * U[0] * (1 + 0.05 * Math.sin(chas * 1.3) + U[3] * puls)); v.oreol.material.color.copy(zaryad(d.q)).lerp(tmp.setHex(GS.BELYJ), U[2] + (1 - U[2]) * 0.6 * puls); v.oreol.material.opacity = Math.min(1, U[1] + 0.2 * f + 0.4 * puls);
      v.kolco.material.opacity = naCel ? 1 : 0; if (naCel) { v.kolco.material.color.setHex(GS.ZOLOTO); v.kolco.scale.setScalar(R * 2.2); v.kolco.position.set(d.x, d.y, 0); }
    },
    // События правила. Вернёт true — событие Звезды.
    sobytie(e, d, v) {
      if (e.tip === 'sverhnovaya') { const C = GS.CV[e.vlad]; if (v) v.snVlad = e.vlad;
        const x = d ? d.x : e.x, y = d ? d.y : e.y; GS.blesk(C, V.blesk); GS.kolco(x, y, GS.BELYJ, V.kolco[0] * 0.55, V.kolco[1] * 1.3); GS.kolco(x, y, C, V.kolco[0], V.kolco[1]); GS.vzryv(x, y, C, V.vzryv_iskr, V.vzryv_sila); // вспышка экрана и волна — цветом стрелка, из середины Звезды (не с края круга правила: там волна читалась взрывом соседней планеты)
        for (let i = 0; i < roj.n; i++) { const o = roj.t[i], u = (Math.random() * 2 - 1) * Sl.ugol, sk = Sl.skor[0] + Math.random() * (Sl.skor[1] - Sl.skor[0]), cs = Math.cos(u), sn = Math.sin(u); o.x0 = o.x; o.y0 = o.y; o.vx = (e.ux * cs - e.uy * sn) * sk; o.vy = (e.uy * cs + e.ux * sn) * sk; o.ug = Math.atan2(o.vy, o.vx); o.f = Sl.forma; o.s0 = o.s * Sl.razmer; o.zh = Sl.zhizn * (0.6 + Math.random() * 0.8); o.c.setHex(C).lerp(tmp.setHex(GS.BELYJ), Math.random() < 0.25 ? 0.6 : Sl.bel).multiplyScalar(Sl.svet); }
        roj.let = roj.n; /* искры роя — та самая масса — вспыхивают цветом стрелка и летят по прямой его пальца (случай здесь только в рисунке, правило его не знает) */ GS.tryaska(V.tryaska); GS.zvuk('sn_vzryv', V.zvuk.vzryv[0], V.zvuk.vzryv[1], V.zvuk.vzryv[2], V.zvuk.vzryv[3], 'triangle'); return true; }
      if (e.tip === 'sn_iskra') { if (v) v.tolchok = Math.max(v.tolchok, V.tolchok); if (d && d.m >= zapal) zvuk('sn_gul', V.zvuk.gul, V.zvuk.gul[4]); return true; } // вошла искра: тело вздрагивает; дрожащая Звезда отвечает низким гулом
      if (e.tip === 'sn_spela') { zvuk('sn_gul', V.zvuk.spela); return true; }
      if (e.tip === 'sn_zazhglas') { if (d) GS.kolco(d.x, d.y, GS.BELYJ, V.zazh_kolco[0], V.zazh_kolco[1]); zvuk('sn_zazh', V.zvuk.zazh); return true; }
      return false;
    },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['b66d129'] = 1;
