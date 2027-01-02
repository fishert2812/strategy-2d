// dom_zhest.js — главный экран сам игра: из моей клетки тянешь искру в красную, как в бою. Правил боя здесь нет, только палец и свет. АРИЗ design/neon_dom/ariz_dom_igra_2312.md
// Покой: мой импульс и красный бегут навстречу по стволу и гаснут на границе. Граница — докуда мой свет дошёл в лучшей попытке этого боя (neon_dotyan): это правда, а не украшение
const lim = v => Math.min(1, Math.max(0, v)), gl = v => (v = lim(v), v * v * (3 - 2 * v)), mix = (a, b, k) => a + (b - a) * k, dl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const granica = (N, dolya, do_vraga) => dolya ? lim(dolya) * do_vraga : N.granica; // do_vraga — конец пути на экране поражения: дом и поражение показывают одно место
export function sozdat({ N, X, svet, puls, NEM }) {
  let p = null, let_ = null, nazad = null, t = 0, sila = 0, sred = null, krug = -1; // p — палец держит искру, let_ — искра летит, nazad — вернулась ни с чем
  const naLinii = (L, u) => { const v = lim(u) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(v)); return [mix(L[i][0], L[i + 1][0], v - i), mix(L[i][1], L[i + 1][1], v - i)]; };
  // Куда попала искра: место другой игры, красная клетка или пустота. К красной хватает верного направления
  function cel(ya, vrag, mesta) {
    if (!p || dl(p, ya) < N.min_px) return null; const m = mesta.find(q => dl([q.x, q.y], p) < N.mesto_px); if (m) return m; if (!vrag) return null; if (dl(vrag, p) < N.vrag_px) return 'vrag';
    const a = Math.atan2(vrag[1] - ya[1], vrag[0] - ya[0]) - Math.atan2(p[1] - ya[1], p[0] - ya[0]); return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < N.ugol ? 'vrag' : null;
  }
  // Поток света: голова и хвост, который тает позади
  function potok(L, u, dlina, r, c, a) { for (let k = 0; k < 14; k++) { const s = u - dlina * k / 14; if (s < 0 || s > 1) continue; const q = naLinii(L, s); svet(q[0], q[1], r * (1 - k / 20), c, a * (1 - k / 14) * 0.6); } }
  function pokoj(L, g, a) {
    const kr = Math.floor(t / N.krug_s); if (kr !== krug && a > 0.5) { krug = kr; puls('ya'); puls('vrag'); }
    const f = NEM ? 0.99 : (t % N.krug_s) / N.krug_s, u = lim(f / 0.55), v = lim((f - 0.12) / 0.55), gas = x => 1 - gl((x - 0.8) / 0.2), xvost = N.xvost;
    potok(L, g * u, xvost, N.r_potoka, '#25a9ff', a * gas(u)); potok([...L].reverse(), (1 - g) * v, xvost, N.r_potoka, '#ff2f66', a * gas(v) * N.krasnyj);
    const q = naLinii(L, g), vst = NEM ? 0.4 : Math.exp(-Math.pow((f - 0.55) / 0.09, 2)); svet(q[0], q[1], N.r_granicy * (0.7 + 0.5 * vst), '#8f8bff', a * (0.12 + 0.4 * vst)); // встретились и погасли, не дотянувшись
  }
  // Взятые клетки помогают искре: волна света сходится из дальних клеток ко мне
  function pomoshch(U, ya, a) { const D = N.volna_px; for (const q of U) { const s = dl(q, ya), f = ((t * N.volna_skor + s) % D) / D, b = Math.pow(lim(f), 5); svet(q[0], q[1], N.r_pomoshchi * (0.6 + b), '#59c8ff', a * (0.12 + 0.75 * b)); } }
  return {
    vzyal: (x, y) => { p = [x, y]; sred = null; nazad = null; puls('ya'); }, tyanet: (x, y) => { if (p) p = [x, y]; }, derzhit: () => !!p, zanyat: () => !!let_, zhivet: () => !!(p || let_ || nazad) || sila > 0.02, brosil: () => { if (p) nazad = { p, t: 0 }; p = null; }, cel,
    // Отпустил к красной: искра летит к стволу и по нему, удар, потом gotovo. Мимо — возвращается пружиной
    otpustil(k, ya, L, gotovo) { const q = p; p = null; if (k !== 'vrag') { nazad = { p: q, t: 0 }; return; } const V = L.at(-1), d0 = dl(ya, V) || 1, i0 = Math.min(L.length - 2, Math.round(lim(dl(q, ya) / d0) * (L.length - 1))); let_ = { ot: q, i0: i0 / (L.length - 1), t: 0, gotovo }; },
    pust: () => { p = let_ = nazad = null; sila = 0; },
    ris(dt, { ya, L, U, g, a, r }) {
      t += dt; const V = L.at(-1), tyan = p ? lim((dl(p, ya) - 20) / 60) : let_ ? 1 : 0; sila += (tyan - sila) * lim(dt * (tyan > sila ? 14 : 5)); if (a < 0.01) return;
      pokoj(L, g, a * (1 - sila)); if (sila > 0.02) pomoshch(U, ya, a * sila);
      const nit = (q, k) => { // живая нить: провисает за пальцем и дрожит, у клетки толще, к искре тоньше
        const c = [(ya[0] + q[0]) / 2, (ya[1] + q[1]) / 2]; if (!sred || !dt) sred = c; const h = lim(dt * N.nit.dogon); sred = [mix(sred[0], c[0], h), mix(sred[1], c[1], h)]; const l = dl(ya, q) || 1, n = 24, mx = 2 * sred[0] - c[0], my = 2 * sred[1] - c[1], px = -(q[1] - ya[1]) / l, py = (q[0] - ya[0]) / l, B = r * N.nit.tolsh;
        const put = (i, f, sh) => { const s = i / n, z = 1 - s, w = (NEM ? 0 : Math.sin(s * 9 - t * 11 + f) * N.nit.drozh * Math.sin(s * Math.PI)) + sh * z * z * B; return [z * z * ya[0] + 2 * z * s * mx + s * s * q[0] + px * w, z * z * ya[1] + 2 * z * s * my + s * s * q[1] + py * w]; };
        X.save(); X.globalCompositeOperation = 'lighter'; X.lineCap = X.lineJoin = 'round'; const g = X.createLinearGradient(ya[0], ya[1], q[0], q[1]); g.addColorStop(0, '#2a7dff'); g.addColorStop(1, '#8fdcff');
        for (const [f, sh, L] of [[0, 0, [[9, 0.14], [4, 0.3], [1.6, 0.9]]], [2.1, 0.8, [[3, 0.16], [1, 0.6]]], [4.4, -0.8, [[3, 0.16], [1, 0.6]]], [1.2, 1.7, [[0.8, 0.45]]], [5.5, -1.7, [[0.8, 0.45]]]]) { X.beginPath(); for (let i = 0; i <= n; i++) X[i ? 'lineTo' : 'moveTo'](...put(i, f, sh)); X.strokeStyle = g; for (const [w, al] of L) { X.globalAlpha = Math.min(1, a * al * k); X.lineWidth = w; X.stroke(); } } X.restore(); // волокна расходятся у клетки и сходятся в искру, как вся ткань
        svet(ya[0], ya[1], r * 1.5, '#25a9ff', a * 0.35 * k); svet(q[0], q[1], N.r_iskry * 2.6, '#38b8ff', a * 0.7 * k); svet(q[0], q[1], N.r_iskry, '#ffffff', a * k); };
      if (p) { nit(p, sila); const b = gl(1 - dl(p, V) / N.zamechaet_px); if (b > 0) svet(V[0], V[1], N.r_vraga * (1 + 0.5 * b), '#ff2f66', a * 0.6 * b); }
      if (nazad) { nazad.t += dt; const f = nazad.t / N.nazad_s, k = Math.exp(-4 * f) * Math.cos(f * 5); if (f >= 1) nazad = null; else nit([mix(ya[0], nazad.p[0], k), mix(ya[1], nazad.p[1], k)], 1 - f); }
      if (let_) { const l = let_; l.t += dt; const f = lim(l.t / N.polet_s), h = f * f * (2 - f), c = naLinii(L, mix(l.i0, 1, h)), z = gl(f * 2), q = [mix(l.ot[0], c[0], z), mix(l.ot[1], c[1], z)]; nit(q, 1 - f * 0.5); if (f >= 1) { const y = lim((l.t - N.polet_s) / N.udar_s); svet(V[0], V[1], N.r_vraga * (1.2 + y), '#7fe0ff', a * (1 - y * 0.4)); svet(V[0], V[1], N.r_vraga * 0.6 * (1 + y), '#ffffff', a * 0.9); if (!l.udar) { l.udar = true; puls('vrag'); } if (y >= 1) { let_ = null; l.gotovo(); } } }
    },
    info: () => ({ derzhit: !!p, letit: !!let_, nazad: !!nazad, sila }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['00f87a0'] = 1;
