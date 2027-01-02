// puti.js — дороги по настоящим нитям. По маленькому снимку дома считаем, как далеко до каждой точки идти по ткани от моей клетки и от красной:
// по ярким нитям идти легко, по темноте тяжело. По этой карте цвет и импульсы ползут нитями, а не кругами. Считается один раз, в покое.
// px — снимок RGBA (яркость нити в прозрачности), снизу вверх; ya, vrag — точки снимка [x, y]. Ответ: карта [от меня, от красной, своё число ветви, 0]… в долях дороги «я → бой» и сама дорога
export function schitatPuti(px, w, h, ya, vrag, C) {
  const n = w * h, cena = new Float32Array(n), DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
  for (let i = 0; i < n; i++) cena[i] = 1 / (C.temno + Math.pow(px[i * 4 + 3] / 255, C.krut));
  const nom = p => Math.min(h - 1, Math.max(0, Math.round(p[1]))) * w + Math.min(w - 1, Math.max(0, Math.round(p[0])));
  const volna = s => { // волна от точки s: корзины вместо кучи, цена шага ограничена
    const d = new Float32Array(n).fill(1e9), ot = new Int32Array(n).fill(-1), K = [[s]], shag = 0.5; d[s] = 0;
    for (let k = 0; k < K.length; k++) { const Q = K[k]; if (!Q) continue; for (let a = 0; a < Q.length; a++) { const i = Q[a]; if (Math.floor(d[i] / shag) < k) continue; const x = i % w, y = (i - x) / w;
      for (let j = 0; j < 8; j++) { const X = x + DX[j], Y = y + DY[j]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const m = Y * w + X, c = d[i] + (cena[i] + cena[m]) * (j < 4 ? 0.5 : 0.7071); if (c < d[m]) { d[m] = c; ot[m] = i; (K[Math.floor(c / shag)] ??= []).push(m); } } } K[k] = null; }
    return { d, ot };
  };
  const a = nom(ya), b = nom(vrag), A = volna(a), B = volna(b), D = Math.max(1e-6, A.d[b]), R = C.koren * Math.hypot(vrag[0] - ya[0], vrag[1] - ya[1]);
  // Ветвь — всё, что выросло из одной точки у самой клетки; у каждой ветви своё число, по нему импульсы идут вразнобой
  const vetv = new Float32Array(n).fill(-1), M = new Float32Array(n * 4), sluch = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < n; i++) { const P = []; let q = i; while (vetv[q] < 0) { P.push(q); const x = q % w, o = A.ot[q]; if (o < 0 || Math.hypot(x - ya[0], (q - x) / w - ya[1]) < R) { vetv[q] = sluch(Math.floor((Math.atan2((q - x) / w - ya[1], x - ya[0]) / 6.2832 + 0.5) * C.vetvej)); break; } q = o; } for (const p of P) vetv[p] = vetv[q]; M[i * 4] = Math.min(9, A.d[i] / D); M[i * 4 + 1] = Math.min(9, B.d[i] / D); M[i * 4 + 2] = vetv[i]; }
  // Последнее число — 1 внутри ветви и 0 на её границе: там своё число ветви скачет, и без этого видна лесенка карты
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; let odna = 1; for (let j = 0; j < 8; j++) if (vetv[i + DY[j] * w + DX[j]] !== vetv[i]) odna = 0; M[i * 4 + 3] = odna; }
  const doroga = []; for (let q = b; q >= 0; q = A.ot[q]) doroga.push([q % w, Math.floor(q / w), A.d[q] / D]);
  return { M, doroga: doroga.reverse() };
}
