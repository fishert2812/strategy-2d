// Открытый коридор — разрыв обода (design/neon_svobodno/ariz_zherlo_koridor_1812.md). Планета выстрелила и перезаряжается:
// её обод со стороны выстрела разомкнут — тёмная щель, края щели надломлены и светятся, в глубине тлеет уголь.
// Это открытая дверь: ответ, что войдёт в неё по следу выстрела, летит вдвое быстрее и бьёт сильнее. Перезарядка идёт —
// щель смыкается; сомкнулась — короткая вспышка. Без линии после выстрела (Роман 17.12) и без надписи «➜×2».
// Тень — общая пачка теней поля с обычной смесью (K.teni, начало и конец пачки зовёт main.js, слой выше обода), свет — общая пачка бликов. main.js зовёт kadr до конца пачки бликов.
// Числа — svob.koridor.vid.zherlo.
export function sozdat(GS, K) { // GS: THREE; K: blik(x, y, hex, r, a), teni (пачка bliki.js), radius(c), CV, otkryt(d, t), telo(d, угол, R) — где край живого тела сейчас (sochno.js), null — тело ровное
  const cv = new GS.THREE.Color(), bel = new GS.THREE.Color(0xffffff), byl = {};
  const tochka = (d, ug, R) => K.telo && K.telo(d, ug, R) || [d.x + Math.cos(ug) * R, d.y + Math.sin(ug) * R];
  return {
    kadr(S, P, chas) {
      const KO = P && P.svob && P.svob.koridor, V = KO && KO.vkl && KO.vid && KO.vid.zherlo, Z0 = P && P.svob && (P.svob.perezaryad_veer || P.svob.perezaryad), est = {};
      if (V && S && !S.itog && Z0) for (const d of S.doma) { if (!d.vlad || !K.otkryt(d, S.t)) continue; const k = d.kor, ax = k.tx - k.x0, ay = k.ty - k.y0, L = Math.hypot(ax, ay) || 1; est[d.id] = d; byl[d.id] = { d, ug: Math.atan2(ay, ax) }; this.shchel(d, Math.atan2(ay, ax), Math.min(1, (k.do - S.t) / (d.zar || Z0)), k.rb, V, chas); }
      if (V && V.zakryl) for (const id in byl) if (!est[id]) { const b = byl[id]; delete byl[id]; if (S && !S.itog && b.d.vlad) { const [x, y] = tochka(b.d, b.ug, K.radius(b.d) * V.r); K.blik(x, y, cv.setHex(K.CV[b.d.vlad]).lerp(bel, 0.6).getHex(), V.zakryl[0], V.zakryl[1]); } } // щель сомкнулась — вспышка в месте разрыва (один кадр яркий блик)
    },
    shchel(d, a0, a, rb, V, chas) { // a — сколько осталось (1 → 0), rb — ширина залпа: щель шире у веера, уже у иглы
      if (V.stoit) a = 1; // щель стоит во всю ширину до конца перезарядки и закрывается разом: без сужения (Роман 23.12: «что то сужается… отвлекает»)
      const R = K.radius(d) * V.r, shir = Math.min(V.ugol[1], V.ugol[0] + (rb || 0) * V.ugol[2]) * Math.PI / 180 * a, n = Math.max(2, Math.round(V.tenej * a * (K.telo && K.telo(d, a0, R) ? 2 : 1) + 1)); // у живого тела край ярче: тени чаще, иначе между ними бусы
      for (let j = 0; j < n; j++) { const t = n > 1 ? j / (n - 1) * 2 - 1 : 0, [x, y] = tochka(d, a0 + t * shir / 2, R); K.teni.blik(x, y, 0x000000, V.ten * (1 - 0.3 * t * t), 1); } // щель: обод гаснет на угол shir
      const h = cv.setHex(K.CV[d.vlad]).lerp(bel, V.bel).getHex(), pu = 1 + V.puls[1] * Math.sin(chas * V.puls[0] * 2 * Math.PI);
      for (const z of [-1, 1]) { const [x, y] = tochka(d, a0 + z * (shir / 2 + 0.06), R); K.blik(x, y, h, V.kraj[0], V.kraj[1] * (0.5 + 0.5 * a)); } // надлом: края щели светятся
      const [x, y] = tochka(d, a0, R * V.ugol_r); K.blik(x, y, V.ugol_c, V.ugol_s, V.ugol_a * a * pu); // в глубине щели тлеет уголь
    },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['a0def5a'] = 1;
