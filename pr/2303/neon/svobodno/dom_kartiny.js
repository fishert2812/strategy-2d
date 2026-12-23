// dom_kartiny.js — вид сети «картины» в доме: переводит камеру и рост дома в вызовы dom_kartiny_vid.js. Картины (1,3 МБ) грузятся, только когда вид включён; АРИЗ design/neon_dom/ariz_odin_mir_2312.md
import { sozdatKartiny } from './dom_kartiny_vid.js?b=43bc2b8';
const lim = v => Math.min(1, Math.max(0, v)), gl = v => (v = lim(v), v * v * (3 - 2 * v));
export function sozdatKartinyDoma(cv, zerno, telo, adres = './kartiny/') {
  let A = null, K = null, raz = null, zad = null, dor = false, n0 = -1, t0 = -9, tp = 0, srazuP = false; const E = { est: false, gotovo: false, ms: 0, ms_grubo: 0, oshibka: null }, t1 = performance.now();
  const primenit = () => { if (raz) A.razmer(raz[0], raz[1], Math.min(raz[2], K.dpr)); if (zad) polozhit(); };
  (async () => { try { K = await (await fetch(adres + 'kartiny.json?b=43bc2b8')).json(); A = await sozdatKartiny(cv, K, zerno, adres); primenit(); E.ms = E.ms_grubo = performance.now() - t1; } catch (e) { E.oshibka = String(e); } })();
  // Бой → его узел картины. Последний в списке — следующий бой: он ткань тянет, но не светит
  function polozhit(srazu) { const { G, D, mir } = zad, p = i => [G.U[i][0], G.U[i][1]], n = G.boi.length; A.pobedy = D.pobed; A.zagruz([...G.boi.map((i, j) => [...p(i), lim((G.shir[i] / telo - 0.8) / 2), mir(j)]), [...p(D.vrag), 0, 0]], G.rebra.filter(e => e[6] && e[3] < 296).map(e => [...p(e[0]), ...p(e[1]), lim(e[2] / 0.0033)]), srazu || n !== n0 + 1 || n0 < 0); srazuP = !!srazu; if (n !== n0) t0 = -1; n0 = n; dor = true; E.est = true; }
  E.razmer = (w, h, d) => { raz = [w, h, d]; dor = true; if (A) A.razmer(w, h, Math.min(d, K.dpr)); };
  E.zagruz = (G, _, D, __, mir) => { zad = { G, D, mir }; if (A) polozhit(); };
  // Камера дома (x, y, поворот, даль) → камера картин: сколько точек холста на единицу мира и где середина. ek(k) — точка мира на экране для камеры k
  const vid_ = v => gl(1 - (1 - v) * K.kamera.perehod), perevod = (k, ek, z = zad.G.U[zad.D.ya][2]) => { const d = Math.min(raz[2], K.dpr), e = ek(k), a = e([k.x, k.y, z]), b = e([k.x + 0.1, k.y, z]), dx = b[0] - a[0], dy = b[1] - a[1]; return { x: k.x, y: k.y, mas: Math.hypot(dx, dy) * 10 * d, krug: Math.atan2(-dy, dx), cx: a[0] * d, cy: a[1] * d }; };
  // put(u) — [камера, видно ли дом] на дороге отъезда: по ней вид заранее готовит снимки, на ходу он ткань не считает. vid — 1 дома, 0 у всей сети
  // Победа (dom_ishod.js ведёт доли, рисует dom_kartiny_pobeda.js): bylo — { ya, vrag } взятого боя, k0 — камера над ним, novaya — сеть выросла. Ответ false — картин ещё нет
  const polno = n => Math.sqrt(lim((n - 1) / 20)), tchk = p => [p[0], p[1]];
  E.pobeda = (zad_, novaya, bylo, k0, ek, put) => { if (!A || !raz || !zad || A.idetPobeda()) return false; zad = zad_; const { G, D } = zad, n = G.boi.length, n1 = novaya ? n - 1 : n; A.sled = 0; A.pobeda({ k: perevod(k0, ek), okno: 1, bylo: { para: [bylo.ya, bylo.vrag].map(tchk), nomer: n1, polno: polno(n1) }, stalo: { para: [G.U[D.ya], G.U[D.vrag]].map(tchk), nomer: n, polno: polno(n) }, put: u => { const [q, v] = put(u); return [perevod(q, ek), vid_(v)]; }, u: 0 }, () => { if (novaya) polozhit(true); }); return true; };
  E.stvol = (P, s) => A.stvol([P.ya, P.vrag].map(tchk), n0, s);
  E.idet = () => !!A && A.idetPobeda();
  // Кадр победы: камера в числах дома (x, y, поворот, даль) и доля переезда. upr — доли imp, vzyat, volna, pereezd, sled
  E.risPobedy = (t, H, upr) => { const dt = Math.min(0.1, Math.max(0, t - tp)), d = Math.min(raz[2], K.dpr); tp = t; A.sled = upr.sled || 0; const { k, q, gotovo } = A.risPobedy(t, dt, upr); if (q >= 1) { srazuP = dor = true; A.sled = 0; } return { q, gotovo, k: { x: k.x, y: k.y, z: 0, dist: H * d / k.mas, f: H, naklon: 0, krug: k.krug, cy: k.cy / d, rasf: 16 } }; };
  // Жизнь дома: g — где на стволе граница между мной и боем (0 — у меня, 1 — у красной), palec — [x, y, сила] или null
  E.zhizn = (g, palec) => { if (A) { A.front = g === null ? null : g * 2 - 1; A.iskra = palec; } }; E.puls = kto => { if (A) A.puls(kto); }; E.put = u => A && A.put ? A.put(u) : null;
  E.ris = (k, ek, t, vid, put, upr) => { if (!E.est) return true; const dt = Math.min(0.1, Math.max(0, t - tp)); tp = t; if (t0 < 0) t0 = t; A.sled = upr ? upr.sled : 0; const { G, D } = zad, n = G.boi.length;
    if (dor) { dor = false; A.doroga(u => { const [q, v] = put(u); return [perevod(q, ek), vid_(v)]; }); }
    const zhivo = A.ris(perevod(k, ek), [G.U[D.ya], G.U[D.vrag]].map(p => [p[0], p[1]]), n, srazuP ? 1 : gl((t - t0) / 0.7), vid_(vid), [1, 1], upr ? upr.imp : -1, t, dt, polno(n)); E.gotovo = !zhivo || E.gotovo; return zhivo || !srazuP && t - t0 < 0.8; };
  // Финал похода (final_seti.js): камера своя, чужих нет, бои зажигаются по порядку. put(u) → камера на дороге (0 — ближе всего, 1 — дальше всего): по ней снимки пекутся, пока камера стоит. Ответ true — ещё пекутся
  const blizko_ = (k, a, b) => gl(1 - lim(Math.log(k.dist / a) / Math.log(b / a)) * K.kamera.perehod); let kraj = null, dan = null;
  E.final = (k, ek, t, { para, put, zazh, dal }) => { if (!E.est) return true; const dt = Math.min(0.1, Math.max(0, t - tp)), ok = q => dal ? 0 : blizko_(q, kraj[0], kraj[1]); tp = t; if (put !== dan) { dan = put; A.moya = 1; A.sled = 0; kraj = [put(0).dist, put(1).dist]; A.doroga(u => { const q = put(u); return [perevod(q, ek, 0), ok(q)]; }); } A.zazhzheno = zazh; return A.ris(perevod(k, ek, 0), para, zad.G.boi.length, 1, ok(k), [1, 1], -1, t, dt, 1); };
  E.finalKonec = () => { dan = null; if (!E.est) return; A.moya = 0; A.zazhzheno = 1; polozhit(true); };
  return E;
}
;(globalThis.__sb || (globalThis.__sb = {}))['43bc2b8'] = 1;
