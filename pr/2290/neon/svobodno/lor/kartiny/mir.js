// mir.js — камера и ход времени для «сети из картин». Близко: внизу моя клетка, вверху следующий бой. Далеко: вся сеть. Картинку делает kartiny.js, рост — rozhdenie.js.
import { sozdatRost } from './rozhdenie.js';
import { sozdatKartiny } from './kartiny.js';
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, gl = t => (t = lim(t), t * t * (3 - 2 * t));
export async function sozdatMir(holst, K, zerno, koren) {
  const R = sozdatRost(K.rost, zerno), G = R.G, A = await sozdatKartiny(holst, K, zerno, koren), M = K.kamera, S = { t: 0, u: 0, v: 0, cel: 0, D: null, novyj: null, pob: -99, nomer: 0, k: null }; let W = 1, H = 1, d = 1;
  const tochka = i => G.U[i].slice(0, 2), sila = i => lim((G.shir[i] / K.rost.kletki.telo - 0.8) / 2);
  const nov = () => { const D = R.dom(); return { ya: tochka(D.ya), vrag: tochka(D.vrag), n: G.boi.length }; }, oboznachit = (srazu, N) => { const D = R.dom(), sv = G.rebra.filter(e => e[6] && e[3] < 96).map(e => [...tochka(e[0]), ...tochka(e[1]), lim(e[2] / 0.0033)]); S.novyj = N || nov(); A.zagruz([...G.boi.map((i, j) => [...tochka(i), sila(i), miry[j]]), [...tochka(D.vrag), 0]], sv, srazu); if (!N) S.D = S.novyj; S.est = null; };
  const miry = [], mir = b => (parseInt(b.k) || miry.at(-1) + 1 || 1) - 1; // бой 3.2 — третий мир
  const zagruz = boi => { for (const b of boi) { R.rodit(b); miry.push(mir(b)); } oboznachit(true); S.nomer = boi.length; S.k = null; };
  const polno = n => Math.pow(lim((n - 1) / 20), 0.5), para = (D, n) => ({ para: [D.ya, D.vrag], nomer: n + zerno, polno: polno(D.n) }), putD = D => u => [holstom(kam(u, D, blizko(D), daleko(D))), okno(u)];
  const pobeda = b => { if (A.idetPobeda()) return false; const st = S.D; S.u = S.cel; S.v = 0; const k = S.k ? holstom(S.k) : putD(st)(S.u)[0], o = { k, okno: okno(S.u), bylo: para(st, S.nomer), stalo: null, put: null, u: S.u }; R.rodit(b); miry.push(mir(b)); const D = S.novyj = nov(); o.stalo = para(D, S.nomer + 1); o.put = putD(D); A.pobeda(o, () => oboznachit(true, D)); return true; };
  const blizko = D => { const x = D.vrag[0] - D.ya[0], y = D.vrag[1] - D.ya[1]; return { x: D.ya[0], y: D.ya[1], mas: H * (M.niz - M.verh) / Math.hypot(x, y), krug: Math.atan2(x, y), cx: W / 2, cy: H * M.niz }; };
  const daleko = D => { const T = [...G.boi.map(tochka), D.vrag], q = M.kraj, x0 = Math.min(...T.map(p => p[0])) - q, x1 = Math.max(...T.map(p => p[0])) + q, y0 = Math.min(...T.map(p => p[1])) - q, y1 = Math.max(...T.map(p => p[1])) + q; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, mas: Math.min(W * M.polya[0] / (x1 - x0), H * M.polya[1] / (y1 - y0), blizko(D).mas / M.otdal), krug: 0, cx: W / 2, cy: H * M.sred }; };
  // Камера при отъезде u: 0 — дом, 1 — вся сеть
  const kam = (u, D, B, Q) => { const mas = Math.exp(mix(Math.log(B.mas), Math.log(Q.mas), u)), w = lim((1 / Q.mas - 1 / mas) / (1 / Q.mas - 1 / B.mas)); const cy = mix(Q.cy, B.cy, w), krug = B.krug * (1 - gl(u)), M = [(D.ya[0] + D.vrag[0]) / 2, (D.ya[1] + D.vrag[1]) / 2], c = Math.cos(krug), s = Math.sin(krug);
    // Пара «я и бой» идёт по экрану прямо от ближнего места к дальнему, поворот её не уносит
    const na = k => { const x = (M[0] - k.x) * k.mas, y = (M[1] - k.y) * k.mas, c = Math.cos(k.krug || 0), s = Math.sin(k.krug || 0); return [c * x - s * y, k.cy - s * x - c * y]; }, b = na(B), q = na(Q), X = mix(q[0], b[0], w), Y = cy - mix(q[1], b[1], w); return { x: M[0] - (c * X + s * Y) / mas, y: M[1] - (c * Y - s * X) / mas, mas, krug, cx: W / 2, cy }; }, holstom = k => ({ ...k, mas: k.mas * d, cx: k.cx * d, cy: k.cy * d }), okno = u => gl(lim(1 - u * M.perehod));
  const ris = dt => { S.t += dt; const w0 = M.otjezd_w;
    // Победа: волну и перелёт ведёт вид, отсюда берём только камеру — для подписей и касаний
    if (A.idetPobeda()) { const { k, q } = A.risPobedy(S.t, dt); S.k = { ...k, mas: k.mas / d, cx: k.cx / d, cy: k.cy / d }; S.pob = S.t; if (q >= 1) { S.D = S.novyj; S.nomer++; S.u = S.cel; S.v = 0; } return true; }
    S.v += ((S.cel - S.u) * w0 * w0 - 2 * w0 * S.v) * dt; S.u += S.v * dt; if (Math.abs(S.cel - S.u) < 4e-4 && Math.abs(S.v) < 4e-3) { S.u = S.cel; S.v = 0; }
    const D = S.D; S.k = kam(S.u, D, blizko(D), daleko(D)); if (S.est !== D) { S.est = D; A.doroga(putD(D)); }
    const f = (S.t - S.pob) % M.impuls_s / M.impuls_s * 1.5 - 0.15; return A.ris(holstom(S.k), [D.ya, D.vrag], S.nomer + zerno, 1, okno(S.u), [1, 1], f, S.t, dt, polno(D.n)); };
  const gde = p => { const k = S.k, x = (p[0] - k.x) * k.mas, y = (p[1] - k.y) * k.mas, c = Math.cos(k.krug), s = Math.sin(k.krug); return [k.cx + c * x - s * y, k.cy - s * x - c * y]; };
  return { S, G, R, A, zagruz, pobeda, ris, gde, razmer: (w, h, p) => { W = w; H = h; d = Math.min(p, K.dpr); S.est = null; if (A.idetPobeda()) { S.D = S.novyj; S.nomer++; } A.razmer(w, h, d); }, otjezd: v => { S.cel = lim(v); }, ya: () => gde(S.D.ya), vrag: () => gde(S.D.vrag) };
}
