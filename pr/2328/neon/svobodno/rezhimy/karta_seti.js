// Карта хозяев для сети под боем (vid.js → setKarta; АРИЗ design/neon_nagrev/ariz_rovno_2412.md). Правил здесь нет.
// Вес точки карты у планеты зависит только от места планеты, её радиуса и размера карты. Раньше 1,6 с после каждого захвата он считался
// каждый кадр заново (корень на каждую точку и планету: 5 % времени боя на замедленном телефоне и пики). Теперь вес считается один раз,
// в кадре остаются сложения. Порядок сложения прежний (точка за точкой, планеты по списку), поэтому байты карты те же, что у прежнего расчёта.
export function sozdatKartu() {
  let tw = 0, th = 0, W = 0, H = 0, sr = null, sg = null, sb = null, sa = null; const ves = [];
  const vesa = (i, x0, y0, R) => { let v = ves[i]; if (v && v.x === x0 && v.y === y0 && v.R === R) return v; const gde = [], w2 = [];
    for (let j = 0, n = 0; j < th; j++) for (let k = 0; k < tw; k++, n++) { const x = (k + 0.5) / tw * W, y = (1 - (j + 0.5) / th) * H, w = 1 - Math.hypot(x - x0, y - y0) / R; if (w > 0) { gde.push(n); w2.push(w * w); } }
    return ves[i] = { x: x0, y: y0, R, gde: Uint32Array.from(gde), w2: Float64Array.from(w2) }; };
  // m — байты карты (tw × th × 4); G — пятна: [x, y, R, цвет [r, g, b], сила, номер планеты]. Два пятна одной планеты (новый и прежний хозяин) берут одни веса.
  return { schitat(m, tw1, th1, W1, H1, G) { if (tw !== tw1 || th !== th1 || W !== W1 || H !== H1) { tw = tw1; th = th1; W = W1; H = H1; ves.length = 0; const N = tw * th; sr = new Float64Array(N); sg = new Float64Array(N); sb = new Float64Array(N); sa = new Float64Array(N); } else { sr.fill(0); sg.fill(0); sb.fill(0); sa.fill(0); }
    for (const p of G) { const v = vesa(p[5], p[0], p[1], p[2]), c = p[3], z = p[4], gde = v.gde, w2 = v.w2; for (let q = 0; q < gde.length; q++) { const n = gde[q], f = w2[q] * z; sr[n] += c[0] * f; sg[n] += c[1] * f; sb[n] += c[2] * f; sa[n] += f; } }
    for (let n = 0, o = 0; n < tw * th; n++, o += 4) { const a = sa[n], k = a > 0 ? 255 / a : 0; m[o] = sr[n] * k; m[o + 1] = sg[n] * k; m[o + 2] = sb[n] * k; m[o + 3] = Math.min(1, a) * 255; } },
    vesov: () => ves.filter(Boolean).length }; }
;(globalThis.__sb || (globalThis.__sb = {}))['19d317b'] = 1;
