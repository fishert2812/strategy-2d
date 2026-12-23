// dom_svet.js — (тред «живой свет») вид сети живым светом для меню. Камеру, жесты и рост сети ведёт меню, здесь только картинка. АРИЗ: ariz_svet_2312.md
// Матрёшка: на пути камеры от дома к виду всей сети заранее запечены снимки, каждый крупнее прежнего. Кадр складывает до трёх снимков, цена кадра не зависит от числа побед.
// Пока камера движется, ничего не печётся. Первым идёт грубый снимок: он появляется сразу, полный его сменяет.
import { sozdatTkan } from './dom_svet_tkan.js?b=edc6290';
import { sozdatPole } from './dom_svet_pole.js?b=edc6290';
const raz = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), gl = t => (t = Math.min(1, Math.max(0, t)), t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
export function sozdatSvet(canvas, K, zerno) {
  const P = sozdatPole(canvas, K); if (!P) return null; const E = { est: false, gotovo: false, ms: 0, P };
  let W = 1, H = 1, D = 1, T = null, TG = null, zad = null, N = null, nab = null, star = null, gost = null, kP = null, stoit = 0, front = null, t0 = 0, pechka = 0;
  // Камера меню (точка, даль, поворот) → плоская: точка мира в середине экрана, точек экрана на единицу, поворот
  const kam = (m, M) => { const mas = m.f / m.dist, krug = Math.atan2(M[1][0], M[0][0]), y = (m.cy - H / 2) / mas; return { x: m.x + y * Math.sin(krug), y: m.y + y * Math.cos(krug), mas, krug }; }, kh = k => ({ ...k, mas: k.mas * D });
  const naEkran = (p, k) => { const x = (p[0] - k.x) * k.mas, y = (p[1] - k.y) * k.mas, c = Math.cos(k.krug), s = Math.sin(k.krug); return [W / 2 + c * x - s * y, H / 2 - s * x - c * y]; };
  const ubrat = n => { if (n) for (const u of n.L) if (u.s) { P.vernut(u.s); u.s = null; } };
  // Оттенок участка: каждый бой красит место вокруг себя цветом своего мира, между мирами плавный переход
  const ottenki = ton => { const n = 64, C = K.cvet.miry, r = 2.2, d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i += 4) { const X = ((k + 0.5) / n - 0.5) * r, Y = ((j + 0.5) / n - 0.5) * r, c = [0, 0, 0]; let w = 1e-9; N.boi.forEach((b, q) => { const e = (b.x - X) ** 2 + (b.y - Y) ** 2 + 0.0015, v = 1 / (e * e), t = C[ton(q) % C.length]; w += v; for (let z = 0; z < 3; z++) c[z] += v * t[z]; }); { const v = N.vr, e = Math.exp(-((v.x - X) ** 2 + (v.y - Y) ** 2) / 0.018) * 0.9; for (let z = 0; z < 3; z++) c[z] = mix(c[z] / w, K.cvet.u_vraga[z], e); w = 1; } /* у следующего боя участок уходит в холодный тон, чтобы красный не спорил с розовым */ for (let z = 0; z < 3; z++) d[i + z] = 255 * c[z] / w; d[i + 3] = 255; } P.ottenki(d, n, 0, 0, r); };
  // Вся сеть заново. put(u) → [m, M]: где будет камера при отъезде u (0 — дом, 1 — вся сеть). ton(i) — номер мира у боя i.
  E.zagruz = (G, telo, dom, put, ton = i => Math.floor(i / 16)) => { t0 = performance.now(); const byl = N && N.boi.length; if (TG !== G) { T = sozdatTkan(G, K, zerno); TG = G; } N = T.sobrat(dom); P.set(N.S, N.U, N.kraj); ottenki(ton); zad = { put, novoe: byl && N.boi.length > byl ? N.boi.at(-1) : null }; pechka = 0;
    const k = u => kam(...put(u)), a = k(0), b = k(1), n = Math.min(5, Math.max(2, Math.ceil(Math.max(Math.log(a.mas / b.mas) / Math.log(K.shag), Math.abs(raz(a.krug, b.krug)) / 0.6)) + 1)), L = []; for (let i = 0; i < n; i++) L.push({ u: i / (n - 1), k: k(i / (n - 1)), s: null });
    if (gost) { P.vernut(gost.s); gost = null; } if (star) { ubrat(nab); } else star = nab; nab = { L, N }; front = null; if (star && !star.L.some(u => u.s && u.s.gotov)) { ubrat(star); star = null; } E.gotovo = false; kP = null; };
  E.razmer = (w, h, d) => { d = Math.min(d, K.dpr); if (w === W && h === H && d === D) return; ubrat(star); ubrat(nab); if (gost) P.vernut(gost.s); star = gost = null; W = w; H = h; D = d; P.razmer(w, h, d); E.est = E.gotovo = false; if (nab && zad) { nab.L.forEach(u => { u.k = kam(...zad.put(u.u)); u.s = null; }); pechka = 0; } };
  const pokryv = (s, k) => Math.log(s.kam.mas * D / D / (k.mas * D) / (s.w / (W * D * K.zapas))); // насколько снимок крупнее нужного (в разах, логарифм)
  // Порядок работы: грубый под нынешнюю камеру, он же полный, вся сеть, остальные; последним снимок для случайного места, куда игрок заехал сам
  const pech = k => { if (P.zhdut()) { P.schitat(); return; } if (!nab) return; const L = nab.L, rjad = L.map((u, i) => [Math.abs(Math.log(u.k.mas / k.mas)), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    if (!pechka) { pechka = 1; const u = L[rjad[0]]; if (!star) { nab.grub = P.zakaz(kh(u.k), K.grubo); while (P.zhdut()) P.schitat(); E.est = true; E.ms_grubo = performance.now() - t0; return; } }
    const nado = [rjad[0], L.length - 1, ...rjad].find(i => !L[i].s); if (nado != null) { L[nado].s = P.zakaz(kh(L[nado].k)); return; } if (!E.gotovo) { E.gotovo = true; E.ms = performance.now() - t0; }
    const g = gost && gost.s.kam, dal = g && (Math.hypot(g.x - k.x, g.y - k.y) * k.mas > H * 0.05 || Math.abs(Math.log(g.mas / k.mas / D)) > 0.2), blizko = Math.min(...L.map(u => Math.abs(Math.log(u.k.mas / k.mas)) + Math.hypot(u.k.x - k.x, u.k.y - k.y) * k.mas / H * 4)); if (stoit > 20 && blizko > 0.35 && (!gost || dal)) { if (gost) P.vernut(gost.s); gost = { s: P.zakaz(kh(k)), t: 0 }; } else if (!P.zhdut()) P.otpustit(); };
  // Какие снимки складывать: вся сеть внизу, над ней два соседних по крупности
  const sloi = (n, k) => { const g = n.L.filter(u => u.s && u.s.gotov).sort((a, b) => a.k.mas - b.k.mas); if (!g.length) return n.grub ? [[n.grub, 1]] : []; let i = 0; for (let j = 0; j < g.length; j++) if (g[j].k.mas <= k.mas * 1.001) i = j; const a = g[i], b = g[i + 1], o = [[g[0].s, 1]]; if (i) o.push([a.s, 1]); if (b) o.push([b.s, gl(Math.log(k.mas / a.k.mas) / Math.log(b.k.mas / a.k.mas) * 1.25)]); if (n.grub && !i && !b && g[0].k.mas < k.mas * 0.6) o.push([n.grub, 1]); return o; };
  // Кадр. m, M — камера меню, sila — яркость 0…1. Возвращает true, если ещё что-то меняется и покой рано экономить.
  E.ris = (m, M, t, sila = 1) => { if (!nab) return false; const k = kam(m, M), dv = kP ? Math.hypot(k.x - kP.x, k.y - kP.y) * k.mas + Math.abs(k.mas / kP.mas - 1) * H + Math.abs(raz(k.krug, kP.krug)) * H : 0; kP = k; stoit = dv < 0.4 ? stoit + 1 : 0; if (stoit > 1 || !E.est) pech(k);
    let S = nab, o; const gotov = u => u && u.s && u.s.gotov, est1 = nab.L.some(gotov);
    if (star) { const best = nab.L.map(u => [Math.abs(Math.log(u.k.mas / k.mas)), u]).sort((a, b) => a[0] - b[0])[0][1]; if (!front && gotov(best) && gotov(nab.L.at(-1))) front = { t, s: best.s, p: zad.novoe }; if (!front) S = star; else if (t - front.t > K.rost_sek) { ubrat(star); if (star.grub) P.vernut(star.grub); star = null; front = null; } else S = star; }
    o = sloi(S, k); if (!o.length) return true; let fr = null; if (front && star) { const p = (t - front.t) / K.rost_sek; if (front.p) { fr = [front.p.x, front.p.y, 0.02 + 0.55 * gl(p), 0.05]; } o = [o[0], o[1] || [o[0][0], 0], [front.s, front.p ? 1 : gl(p)]]; } else if (gost && gost.s.gotov && o.length < 3) { gost.t = Math.min(1, gost.t + 0.06); o.push([gost.s, gost.t]); }
    const Nn = S.N, gd = p => { const q = naEkran([p.x, p.y], k); return [(q[0] - W / 2) * D, (H / 2 - q[1]) * D]; }, z = gl((Math.log(nab.L[0].k.mas) - Math.log(k.mas)) / Math.max(0.1, Math.log(nab.L[0].k.mas / nab.L.at(-1).k.mas))), per = 2.6, f = t % per / per, p0 = Nn.ya.put / Nn.mx;
    P.kadr(kh(k), o, { t, sila, front: fr, impuls: [mix(p0, 0, z) + f * mix(0.35, 1.2, z), mix(0.03, 0.05, z), 0.9 * (1 - f)], vrag: [...gd(Nn.vr), mix(46, 17, z) * D], ya: [...gd(Nn.ya), mix(26, 10, z) * D] }); return !E.gotovo || !!star; };
  // Где точка сети на экране: касания сверять по ней. Глубина точки не учитывается.
  E.ekran = (p, m, M) => naEkran(p, kam(m, M));
  return E;
}
;(globalThis.__sb || (globalThis.__sb = {}))['edc6290'] = 1;
