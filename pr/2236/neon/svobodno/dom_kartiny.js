// dom_kartiny.js — вид сети «картины» в доме: переводит камеру и рост дома в вызовы dom_kartiny_vid.js. Картины (1,3 МБ) грузятся, только когда вид включён; АРИЗ design/neon_dom/ariz_odin_mir_2312.md
import { sozdatKartiny } from './dom_kartiny_vid.js?b=d2d0536';
const lim = v => Math.min(1, Math.max(0, v)), gl = v => (v = lim(v), v * v * (3 - 2 * v));
export function sozdatKartinyDoma(cv, zerno, telo, adres = './kartiny/') {
  let A = null, K = null, raz = null, zad = null, dor = false, n0 = -1, t0 = -9, tp = 0; const E = { est: false, gotovo: false, ms: 0, ms_grubo: 0, oshibka: null }, t1 = performance.now();
  const primenit = () => { if (raz) A.razmer(raz[0], raz[1], Math.min(raz[2], K.dpr)); if (zad) polozhit(); };
  (async () => { try { K = await (await fetch(adres + 'kartiny.json?b=d2d0536')).json(); A = await sozdatKartiny(cv, K, zerno, adres); primenit(); E.ms = E.ms_grubo = performance.now() - t1; } catch (e) { E.oshibka = String(e); } })();
  // Бой → его узел картины. Последний в списке — следующий бой: он ткань тянет, но не светит
  function polozhit() { const { G, D, mir } = zad, p = i => [G.U[i][0], G.U[i][1]], n = G.boi.length; A.zagruz([...G.boi.map((i, j) => [...p(i), lim((G.shir[i] / telo - 0.8) / 2), mir(j)]), [...p(D.vrag), 0, 0]], G.rebra.filter(e => e[6] && e[3] < 296).map(e => [...p(e[0]), ...p(e[1]), lim(e[2] / 0.0033)]), n !== n0 + 1 || n0 < 0); if (n !== n0) t0 = -1; n0 = n; dor = true; E.est = true; }
  E.razmer = (w, h, d) => { raz = [w, h, d]; dor = true; if (A) A.razmer(w, h, Math.min(d, K.dpr)); };
  E.zagruz = (G, _, D, __, mir) => { zad = { G, D, mir }; if (A) polozhit(); };
  // Камера дома (x, y, поворот, даль) → камера картин: сколько точек холста на единицу мира и где середина. ek(k) — точка мира на экране для камеры k
  const vid_ = v => gl(1 - (1 - v) * K.kamera.perehod), perevod = (k, ek) => { const d = Math.min(raz[2], K.dpr), z = zad.G.U[zad.D.ya][2], e = ek(k), a = e([k.x, k.y, z]), b = e([k.x + 0.1, k.y, z]), dx = b[0] - a[0], dy = b[1] - a[1]; return { x: k.x, y: k.y, mas: Math.hypot(dx, dy) * 10 * d, krug: Math.atan2(-dy, dx), cx: a[0] * d, cy: a[1] * d }; };
  // put(u) — [камера, видно ли дом] на дороге отъезда: по ней вид заранее готовит снимки, на ходу он ткань не считает. vid — 1 дома, 0 у всей сети
  E.ris = (k, ek, t, vid, put) => { if (!E.est) return true; const dt = Math.min(0.1, Math.max(0, t - tp)); tp = t; if (t0 < 0) t0 = t; const { G, D } = zad, f = t % K.kamera.impuls_s / K.kamera.impuls_s * 1.5 - 0.15, n = G.boi.length;
    if (dor) { dor = false; A.doroga(u => { const [q, v] = put(u); return [perevod(q, ek), vid_(v)]; }); }
    const zhivo = A.ris(perevod(k, ek), [G.U[D.ya], G.U[D.vrag]].map(p => [p[0], p[1]]), n, gl((t - t0) / 0.7), vid_(vid), [1, 1], f, t, dt, Math.sqrt(lim((n - 1) / 20))); E.gotovo = !zhivo || E.gotovo; return zhivo || t - t0 < 0.8; };
  return E;
}
;(globalThis.__sb || (globalThis.__sb = {}))['d2d0536'] = 1;
