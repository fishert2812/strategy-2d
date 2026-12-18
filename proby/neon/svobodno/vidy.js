// Виды планет телом, а не значком (design/neon_svobodno/ariz_vidy_planet_1912.md).
// Было: Ферма и Турбо — одинаковые диски со значками «+» и «»» (аудит krasota_1812/audit_B.md, п. 10).
// Стало: Ферма кипит жизнью — пока она растёт, из её сердца всплывают пузыри света и лопаются у обода;
// полная или ничья Ферма булькает реже (не растёт, но вид виден). Пузыри идут по часам роста, не по числу:
// подмога и подарки числа не рожают пузырей (иначе пузырь врёт о росте).
// Турбо — «обгон»: по ободу идут две искры, тусклая обычной скоростью и яркая комета в skorost раз быстрее,
// яркая раз за разом обгоняет тусклую — видно, что искры этой планеты быстрее. Хвост внахлёст, не цепочкой.
// Размеры — в радиусах планеты. Своё время копит из dt (пауза его не двигает). Числа — svob.vid.vidy.
export function sozdat(GS, K) { // GS: THREE; K: S(), P(), radius(d), CV, blik(x, y, hex, r, a)
  const cv = new GS.THREE.Color(), bel = new GS.THREE.Color(0xffffff); let bylo = {}, puz = [], t = 0, S0 = null;
  const V = () => { const P = K.P(); return P && P.svob && P.svob.vid && P.svob.vid.vidy; };
  const cvet = (d, b) => d.vlad ? cv.setHex(K.CV[d.vlad]).lerp(bel, b).getHex() : cv.setHex(0x8a8a9a).getHex();
  const hvost = (d, R, a0, w, n, raz, shag, yar, c) => { for (let j = 0; j < n; j++) { const u = 1 - j / n, a = a0 - Math.sign(w) * j * shag; K.blik(d.x + Math.cos(a) * R, d.y + Math.sin(a) * R, c, raz * (0.7 + 0.3 * u), yar * u * (2 - u)); } };
  return {
    skryt: d => !!V() && (d.tip === 'korzina' || d.tip === 'korobok'), // значок вида не нужен — вид виден телом
    kadr(dt) { // до BLIKI.konec()
      const Z = V(), S = K.S(), P = K.P(); if (!Z || !S) return;
      if (S !== S0) { S0 = S; bylo = {}; puz = []; } // новая партия — старые пузыри не переносятся
      t += Math.min(dt, 0.1); const F = Z.ferma, T = Z.turbo;
      for (const d of S.doma) {
        const r = K.radius(d), sv = d.vlad ? 1 : Z.nichya;
        if (d.tip === 'korzina') { const pot = (P.doma.korzina || {}).potolok || 1e9, rastet = d.vlad && d.n < pot && !S.itog, kazh = rastet ? F.kazhdye_s : F.nichya_s;
          if (t - (bylo[d.id] ?? (bylo[d.id] = t - Math.random() * kazh)) > kazh && puz.filter(o => o.d === d).length < F.max) { bylo[d.id] = t; puz.push({ d, dx: (Math.random() - 0.5) * F.shir, t: 0, f: Math.random() * 6.283 }); } }
        if (d.tip === 'korobok') { const R = r * T.obod, w = T.vrash * (d.vlad ? 1 : Z.nichya) * (d.id % 2 ? 1 : -1), ras = T.razmer * r, shag = ras * T.nahlyost / R, a0 = t * w + d.id;
          hvost(d, R, a0, w, T.tusk[0], ras * T.tusk[1], shag, T.tusk[2] * sv, cvet(d, 0)); // обычная искра — тусклая, короткий хвост
          const sk = (P.doma.korobok || {}).skorost || 1.7, a1 = a0 * sk + 2; hvost(d, R, a1, w, T.hvost, ras, shag, T.yarko * sv, cvet(d, T.bel)); } // искра Турбо — в sk раз быстрее, обгоняет
      }
      for (let i = puz.length - 1; i >= 0; i--) { const o = puz[i], d = o.d; o.t += Math.min(dt, 0.1); const f = o.t / F.s; if (f >= 1 || d.tip !== 'korzina') { puz.splice(i, 1); continue; }
        const r = K.radius(d), x = d.x + r * (o.dx + Math.sin(o.f + f * 5) * 0.08), y = d.y + r * (F.put[0] + (F.put[1] - F.put[0]) * f), sv = d.vlad ? 1 : Z.nichya;
        K.blik(x, y, cvet(d, F.bel), r * F.razmer * (0.5 + 0.5 * f) * (f > 0.85 ? 1 + (f - 0.85) * 6 : 1), F.yarko * sv * Math.min(1, f * 4) * (f > 0.85 ? (1 - f) / 0.15 + 0.5 : 1)); } // пузырь растёт, у обода лопается вспышкой
    },
    vid: () => ({ puz: puz.length }),
  };
}
