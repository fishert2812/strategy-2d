// Догон — отстающее Ядро тянет к себе свет пустого поля (design/neon_svobodno/ariz_dogon_pyl_1812.md).
// Было: Ядро того, у кого меньше планет, росло до ×4,5 быстрее, а на поле было видно только число. Стало: вокруг такого Ядра
// рождаются пылинки-кометы и по спирали втягиваются в его обод, вспыхивая у него; чем больше множитель, тем гуще поток.
// Ядро не растёт (Сжатие, потолок) — новых нет. Пылинки не рождаются на других планетах (касание читалось как удар по ней).
// Поток с планет лидера в Ядро слепой проверяющий прочёл как перестрелку (3/10) — свет берётся из пустоты вокруг Ядра.
// Хвост внахлёст по длине пути. Числа — svob.dogon.vid.
export function sozdat(GS, K) { // GS: THREE; K: S(), P(), dogon(S, D, kto), szhatie(D, t), radius(c), CV, blik(x, y, hex, r, a)
  const cv = new GS.THREE.Color(), bel = new GS.THREE.Color(0xffffff), pyl = [], nakop = {};
  const V = () => { const P = K.P(); return P && P.svob && P.svob.dogon && P.svob.dogon.vkl && P.svob.dogon.vid; };
  return {
    kadr(dt) { // до BLIKI.konec()
      const Z = V(), S = K.S(), P = K.P(); if (!Z || !S || S.itog) { pyl.length = 0; return; }
      const stop = K.szhatie(P, (S.zhdet ? 0 : S.t - (S.tObmen || S.tSon || 0))) > 0, pot = (P.doma.hq || {}).potolok || 1e9;
      for (const d of S.doma) { if (d.tip !== 'hq' || !d.vlad) continue; const m = stop || d.n >= pot ? 1 : K.dogon(S, P, d.vlad);
        nakop[d.id] = Math.min(Z.max_kadr, (nakop[d.id] || 0) + Math.max(0, m - 1) * Z.chastota * Math.min(dt, 0.1)); // пылинок в секунду — от множителя; скрытая вкладка не даёт выброса
        for (let p = 0; nakop[d.id] >= 1 && pyl.length < Z.max && p < 6; p++) { const a = Math.random() * 6.283, R = Z.otkuda[0] + Math.random() * (Z.otkuda[1] - Z.otkuda[0]), px = d.x + Math.cos(a) * R, py = d.y + Math.sin(a) * R;
          if (S.doma.some(c => c !== d && Math.hypot(c.x - px, c.y - py) < K.radius(c) + 0.6)) continue; nakop[d.id] -= 1; pyl.push({ d, a, R, t: 0, T: Z.s * (0.8 + Math.random() * 0.4) }); } }
      for (let i = pyl.length - 1; i >= 0; i--) { const o = pyl[i]; o.t += dt; const f = o.t / o.T; if (f >= 1 || !o.d.vlad) { pyl.splice(i, 1); continue; }
        const r0 = K.radius(o.d) * 0.9, tochka = g => { const e = g * g, R = o.R + (r0 - o.R) * e, a = o.a + Z.vitok * e; return [o.d.x + Math.cos(a) * R, o.d.y + Math.sin(a) * R]; };
        const c = cv.setHex(K.CV[o.d.vlad]).lerp(bel, Z.bel).getHex(), yr = Z.yarko * Math.min(1, f * 3) * (f > 0.9 ? 1 + (f - 0.9) * 10 : 1), shag = Z.razmer * 0.12 / Math.max(0.3, o.R - r0); // разгорается, у обода вспыхивает и вливается
        for (let k = 0; k < Z.hvost; k++) { const [x, y] = tochka(Math.max(0, f - k * shag)); const u = 1 - k / Z.hvost; K.blik(x, y, c, Z.razmer * (0.3 + 0.7 * u), yr * u * u); } } // спираль внутрь, хвост внахлёст
    },
    vid: () => ({ pyl: pyl.length }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['8d10ee8'] = 1;
