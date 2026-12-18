// Щит Ядра (design/neon_svobodno/ariz_shchit_yadra_1812.md; Роман 18.12: «Как щит как нибудь творчески красиво!»).
// Щит рисуют сами удары: чужая искра входит в Ядро — в точке входа вспыхивает дуга-чешуйка цвета хозяина, по касательной
// соскальзывают осколки (яркость — доля, что гасит броня: 1 − 1/броня). В покое вокруг Ядра лежат тусклые чешуйки:
// оболочка тем плотнее, чем больше брони; броня тает (спад, Осада, Сжатие) — от оболочки отрываются хлопья и уплывают.
// Осада: Ядро, которое больше не питают планеты, остывает — цвет тела и ореола уходит в холодный тёмный.
// Весь свет — через пачку бликов (bliki.js), своих объектов сцены нет. Числа — neon.json → svob.vid.bronya.
export function sozdat(GS, K) { // GS: THREE; K: S(), P(), blik(x, y, hex, r, a), radius(c), bronya(c), CV
  const T = GS.THREE, cv = new T.Color(), bel = new T.Color(0xffffff), holod = new T.Color();
  const dugi = [], oskolki = [], est = {}; let tPr = 0; // est[id] — сколько чешуек было в прошлом кадре
  const V = () => { const P = K.P(); return P && P.svob && P.svob.vid && P.svob.vid.bronya; };
  const b0 = () => { const P = K.P(); return (P.urok && P.urok.bronya_hq) || P.doma.hq.bronya || 1; };
  const dolya = c => { const b = K.bronya(c), n = b0(); return n > 1 ? Math.max(0, Math.min(1, (b - 1) / (n - 1))) : 0; }; // 1 — броня целая, 0 — растаяла
  const hex = (c, k) => cv.setHex(K.CV[c.vlad]).lerp(bel, k).getHex();
  return {
    nachat() { dugi.length = 0; oskolki.length = 0; for (const k in est) delete est[k]; }, // новая партия
    udar(d, e) { // событие udar: чужая искра вошла в Ядро
      const B = V(); if (!B || !B.duga || d.tip !== 'hq' || !d.vlad || d.vlad === e.vlad) return;
      const s = 1 - 1 / Math.max(1, K.bronya(d)); if (s < 0.04) return; // брони нет — щита нет, искра входит свободно
      const a = e.x != null ? Math.atan2(e.y - d.y, e.x - d.x) : (d.y > 0 ? -Math.PI / 2 : Math.PI / 2) + (Math.random() - 0.5);
      if (dugi.length > 16) dugi.shift(); dugi.push({ d, a, s, t: 0 });
      const O = B.oskolki; if (O) for (let i = 0; i < O[0]; i++) if (Math.random() < s * 1.6) { const R = K.radius(d) * B.r, st = Math.random() < 0.5 ? 1 : -1, sk = O[1] * (0.6 + Math.random() * 0.6); if (oskolki.length > 60) oskolki.shift(); oskolki.push({ x: d.x + Math.cos(a) * R, y: d.y + Math.sin(a) * R, vx: (-Math.sin(a) * st * O[4] + Math.cos(a)) * sk, vy: (Math.cos(a) * st * O[4] + Math.sin(a)) * sk, c: hex(d, 0.35), t: 0, T: O[2], r: B.cheshuya[0] * 0.5 }); }
    },
    kadr(dt, chas) {
      const B = V(), S = K.S(); if (!B || !S) return; if (S.t < tPr - 0.5) this.nachat(); tPr = S.t; // новая партия: время пошло с нуля
      const Ch = B.cheshuya, N = B.cheshuj || 0, D = B.duga;
      if (!S.itog) for (const c of S.doma) { if (c.tip !== 'hq' || !c.vlad) continue; const R = K.radius(c) * B.r, f = dolya(c) * N, ost = Math.ceil(f - 1e-6), h = hex(c, 0.25);
        { const M = Ch[3], f0 = dolya(c), W = B.volna, dyh = 1 + Ch[4] * Math.sin(chas * 2 * Math.PI / Ch[5] + c.id), vl = dugi.filter(q => q.d === c); if (f0 > 0.01 || vl.length) for (let k = 0; k < M; k++) { const a = k / M * Math.PI * 2, mig = 1 + Ch[2] * Math.sin(a * 3 - chas * 1.4 + c.id); let v = 0; for (const q of vl) { let da = Math.abs(((a - q.a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); const x = (da - q.t * W[0]) / W[1]; v += W[2] * q.s * Math.exp(-x * x) * (1 - q.t / D[3]); } K.blik(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, v > 0.05 ? hex(c, Math.min(0.6, v)) : h, Ch[0], Ch[1] * (f0 * mig * dyh + v)); } } // оболочка — сплошной мягкий свет из M перекрывающихся бликов (не точки), дышит; удар пускает по ней две волны от точки входа — виден весь щит, а не точка         if (est[c.id] != null && ost < est[c.id]) for (let k = ost; k < est[c.id]; k++) { const a = (k + 0.5) / N * Math.PI * 2 + chas * 0.12 + c.id, sk = B.otryv[0]; if (oskolki.length < 80) oskolki.push({ x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R, vx: Math.cos(a) * sk, vy: Math.sin(a) * sk, c: h, t: 0, T: B.otryv[1], r: Ch[0] * 1.1, a0: Ch[1] * 2.2 }); } // броня растаяла на чешуйку — она отрывается и уплывает
        est[c.id] = ost; }
      for (let i = dugi.length - 1; i >= 0; i--) { const q = dugi[i]; q.t += dt; const k = 1 - q.t / D[3]; if (k <= 0 || S.itog) { dugi.splice(i, 1); continue; } const R = K.radius(q.d) * B.r * (1 + 0.08 * (1 - k)), h = hex(q.d, 0.5 * k), sh = D[0] * Math.PI / 180;
        for (let j = -5; j <= 5; j++) { const a = q.a + j * sh / 10, m = 1 - Math.abs(j) / 6; K.blik(q.d.x + Math.cos(a) * R, q.d.y + Math.sin(a) * R, h, D[1] * (0.6 + 0.4 * m), D[2] * q.s * k * m * 0.6); } } // дуга ±угол/2: ярче в середине, тает к краям
      for (let i = oskolki.length - 1; i >= 0; i--) { const o = oskolki[i]; o.t += dt; const k = 1 - o.t / o.T; if (k <= 0) { oskolki.splice(i, 1); continue; } o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1 - dt * 1.5; o.vy *= 1 - dt * 1.5; K.blik(o.x, o.y, o.c, o.r * (0.6 + 0.4 * k), (o.a0 || B.oskolki[3]) * k); }
    },
    ostud(cvet, d) { // Осада: Ядро остывает (S.osada[k] 0…1)
      const B = V(), S = K.S(), O = B && B.ostyv; if (!O || d.tip !== 'hq' || !d.vlad || !S || !S.osada) return; const o = S.osada[d.vlad] || 0; if (o <= 0) return;
      const t = performance.now() / 1000, pereboj = o > 0.5 && (t % O[3]) < 0.12 ? O[4] : 1; cvet.lerp(holod.setHex(O[2]), O[1] * o).multiplyScalar((1 - O[0] * o) * pereboj); // остывшее Ядро изредка «перебоит», как гаснущая лампа
    },
    vid: () => ({ dug: dugi.length, oskolkov: oskolki.length, est: { ...est } }),
  };
}
