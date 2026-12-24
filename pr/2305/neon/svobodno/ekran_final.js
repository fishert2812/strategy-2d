// ekran_final.js — конец похода пальцем (описание игры, 07_pohod, раздел 8). Решение «мир открывается»: игрок жестом боя выпускает ветви своей клетки,
// искры уходят вверх, камера одним движением отъезжает — клетка оказывается одной точкой среди дальних полей, волна моего цвета проявляет пятую часть из 158.
// Только вид и касания. Хозяин зовёт pokazat(состояние); события уходят в c: zalp(сколько ветвей ушло этим залпом, [выпущена ли каждая из пяти]),
//   konec('kasanie', { x, y } — откуда рождается поле боя) в миг, когда вспышка закрыла экран; после него вспышка тает, экран стоит до zakryt(). konec('sam') — 8 с без касания, экран закрыт.
//   pole() → условное или настоящее поле, которое рождается из вспышки (нет — темнота); ton(Гц, секунд), zvuk('vspyshka'), drozh([мс…]).
// состояние: { vypushcheno: [0|1 × 5] или число выпущенных слева, vzyatye: [номера взятых дальних полей 81…238], sled: номер поля, куда поведёт «Играть» (81),
//   ot: { x, y, r } — откуда въезжает моё Ядро (нет — клетка уже на месте), srazu: вернулся в игру — без въезда }
// Клетка — тот же рисовальщик, что на главном (kletka.js через holst_ekranov.js); ветви, искры, точки и свет — на своём холсте обычной прозрачностью.
import { holst } from './holst_ekranov.js?b=ba86f77';
if (!document.querySelector('link[data-ekr="ekran_final.css?b=ba86f77"], link[href*="ekran_final.css?b=ba86f77"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.ekr = 'ekran_final.css?b=ba86f77'; l.href = new URL('ekran_final.css?b=ba86f77' + new URL(import.meta.url).search, import.meta.url).href; document.head.append(l); }
const dolya = v => Math.max(0, Math.min(1, v)), pl = v => (v = dolya(v), v * v * (3 - 2 * v)), mz = (a, b, q) => a + (b - a) * q, rgba = (c, a) => `rgba(${c},${dolya(a).toFixed(3)})`;
const sluch = z => { let s = z >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// 158 постоянных мест от зерна (доли экрана) и часть 0…4, с которой точка проступает. Места не зависят от того, какие ветви уже выпущены.
export function mestaTochek(Q) { const r = sluch(Q.zerno), [x0, y0, x1, y1] = Q.pole, [mx, my] = Q.mesto || [.5, .64], gauss = () => (r() + r() + r() - 1.5) / 1.5, C = [], dal = [], rasst = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2);
  for (let i = 0; i < Q.skopleniya; i++) C.push({ x: mz(x0, x1, r()), y: mz(y0, y1, r()), s: mz(Q.skopl_r[0], Q.skopl_r[1], r()) }); // скопления и пустоты между ними: глубина, а не ровная россыпь
  for (let n = 0; dal.length < Q.vsego && n < 40000; n++) { const c = C[Math.floor(r() * C.length)], odin = r() < Q.odinokie, p = odin ? { x: mz(x0, x1, r()), y: mz(y0, y1, r()) } : { x: c.x + gauss() * c.s, y: c.y + gauss() * c.s * .5 };
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1 || Math.hypot(p.x - mx, (p.y - my) * 2) <= Q.vokrug || dal.some(q => rasst(p, q) < Q.blizko)) continue; dal.push(p); }
  const chasti = []; Q.chasti.forEach((n, c) => { for (let i = 0; i < n; i++) chasti.push(c); });
  const [zx, zy] = Q.zov || [.5, .4]; let bl = 0; dal.forEach((p, i) => { if (Math.hypot(p.x - zx, p.y - zy) < Math.hypot(dal[bl].x - zx, dal[bl].y - zy)) bl = i; }); [dal[0], dal[bl]] = [dal[bl], dal[0]]; // поле 81, куда зовёт бьющаяся точка, стоит ближе всех к середине
  // три вида: несколько ближних крупных клеток (не у края, не рядом друг с другом, с зовущим полем и с моей клеткой), десятка два средних, остальные — дальние огоньки
  const krup = [], sred = []; dal.forEach((p, i) => { if (i && krup.length < Q.krupnyh && p.x > .14 && p.x < .86 && p.y > .08 && p.y < .92 && rasst(p, dal[0]) > .2 && rasst(p, { x: mx, y: my }) > .22 && krup.every(q => rasst(p, q) > .26)) krup.push(p); });
  dal.forEach((p, i) => { if (i && sred.length < Q.srednih && !krup.includes(p) && krup.every(q => rasst(p, q) > .09) && sred.every(q => rasst(p, q) > .05)) sred.push(p); });
  return dal.map((p, i) => { const vid = krup.includes(p) ? 2 : sred.includes(p) ? 1 : 0; return { x: p.x, y: p.y, chast: chasti[i] ?? 4, f: r(), gl: r(), vid }; }); }

// c: { K — ekran_final.json, zalp, konec, ton, zvuk, drozh, chas — часы для теста, stop — тест сам зовёт kadr() }
export function sozdat(c) {
  const K = c.K, S = K.s, chas = c.chas || (() => performance.now() / 1000), nado = (k, ...a) => { try { if (c[k]) c[k](...a); } catch (e) { console.error(e); } };
  const kor = document.createElement('div'); kor.className = 'dv fn'; kor.hidden = true; const cv = document.createElement('canvas'); cv.className = 'fnsv'; kor.append(cv); document.body.append(kor); const g = cv.getContext('2d');
  const tihoe = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), TCH = mestaTochek({ ...K.tochki, mesto: K.kamera.mesto, zov: K.bienie.mesto });
  let vhod = null, X = null, W = 0, H = 0, D = 1, st = null, kadrT = 0, pokojT = 0, t0 = 0, vyp = [0, 0, 0, 0, 0], nat = [0, 0, 0, 0, 0], tron = [0, 0, 0, 0, 0], vidno = [0, 0, 0, 0, 0], palec = null, zalp = null, vzdrog = -9, pokoj0 = 0, konecT = 0, konecKak = '', poryadok = [], tonov = 0, ocheredT = 0;
  // размеры по описанию: тело 88 на 440 и 70 на 375, ветви 200 и 170 от центра; низкий экран — тело 49, ветви 150
  const geom = () => { const q = dolya((W - 375) / 65), nz = H < K.razmer.nizkij.vysota, R = K.razmer; return { r: nz ? R.nizkij.telo : mz(R.telo[1], R.telo[0], q), L: nz ? R.nizkij.vetv : mz(R.vetv[1], R.vetv[0], q), ryadom: mz(R.ryadom[1], R.ryadom[0], q), x: W / 2, y: H * R.y }; };
  // камера: z 0 — клетка во весь экран, 1 — она точка среди дальних полей
  const kamera = z => { const G = geom(), e = pl(z), [mx, my] = K.kamera.mesto; return { s: mz(1, K.kamera.dal, e), x: mz(G.x, W * mx, e), y: mz(G.y, H * my, e), gl: mz(K.kamera.glubina, 1, e), G }; };
  const napr = i => { const a = K.ugly[i] * Math.PI / 180; return [Math.sin(a), Math.cos(a)]; };
  const vetv = (i, m, rost = 1) => { const [dx, dy] = napr(i), G = m.G, L = mz(G.r, G.L, rost); return { ax: m.x + dx * G.r * m.s, ay: m.y + dy * G.r * m.s, bx: m.x + dx * L * m.s, by: m.y + dy * L * m.s }; };
  const doOtrezka = (px, py, v) => { const ux = v.bx - v.ax, uy = v.by - v.ay, q = dolya(((px - v.ax) * ux + (py - v.ay) * uy) / (ux * ux + uy * uy || 1)); return Math.hypot(px - v.ax - ux * q, py - v.ay - uy * q); };
  const tochka = (p, m) => [m.x + (p.x - K.kamera.mesto[0]) * W * m.gl, m.y + (p.y - K.kamera.mesto[1]) * H * m.gl];
  const ostalos = () => vyp.filter(v => !v).length, sled = () => TCH[Math.max(0, Math.min(TCH.length - 1, ((st && st.sled) || 81) - 81))];
  const razmer = () => { if (kor.hidden || W === innerWidth && H === kor.clientHeight) return; W = innerWidth; H = kor.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); if (X) X.razmer(W, H); };
  const budi = () => { if (!kadrT && !c.stop && !kor.hidden) { clearTimeout(pokojT); kadrT = requestAnimationFrame(kadr); } };

  // где камера сейчас: во время залпа отъезд и (если ветви остались) возврат
  function zum(t) { if (!zalp) return ostalos() ? 0 : 1; const ts = t - zalp.t; if (tihoe()) return ts < S.volna_ot ? 0 : zalp.vse ? 1 : ts < S.nazad_ot ? 1 : 0;
    const tuda = (ts - S.kamera_ot) / S.kamera; return zalp.vse ? dolya(tuda) : ts < S.nazad_ot ? dolya(tuda) : 1 - dolya((ts - S.nazad_ot) / S.nazad); }
  const beret = t => !konecT && t - t0 >= (st && (st.srazu || !st.ot) ? 0 : S.vhod) && (!zalp || t - zalp.t >= S.kasanie);

  // ветвь — живой отросток: изгибается, сужается к концу; тронутая тянется к пальцу, её конец разгорается и держит заряд
  const IZGIB = [.16, -.12, .1, .13, -.15];
  function krivaya(i, m, t, rost) { const v = vetv(i, m, rost), n = nat[i], [dx, dy] = napr(i), L = Math.hypot(v.bx - v.ax, v.by - v.ay); let cx = (v.ax + v.bx) / 2 - dy * L * IZGIB[i], cy = (v.ay + v.by) / 2 + dx * L * IZGIB[i];
    if (n > .001 && palec) { const ux = palec.x - cx, uy = palec.y - cy, l = Math.hypot(ux, uy) || 1, k = K.zhest.progib * 2 * n * m.s; cx += ux / l * k; cy += uy / l * k; } else { const kach = Math.sin(t * 1.3 + i * 1.7) * 4 * m.s; cx += -dy * kach; cy += dx * kach; }
    return { v, cx, cy, na: q => { const p = 1 - q; return [p * p * v.ax + 2 * p * q * cx + q * q * v.bx, p * p * v.ay + 2 * p * q * cy + q * q * v.by]; } }; }
  function risVetvi(m, t) { const vh = st.srazu || !st.ot ? 1 : pl((t - t0 - S.raskryt_ot) / (S.vhod - S.raskryt_ot)), V = K.vetv; g.lineCap = 'round';
    const dalA = dolya((m.s - .16) / .3); if (dalA <= 0) return; /* вдали клетка — точка, ветвей не видно */ for (let i = 0; i < 5; i++) { const rost = pl(vh * 1.25 - i * .06); if (rost <= 0) continue; const kr = krivaya(i, m, t, rost), a = (vyp[i] ? K.zhest.tusklo : 1) * dalA, n = nat[i], N = 14;
      for (const [shir, cv_, al] of [[V.oreol, K.cvet.volna, .13 * (1 + 1.5 * n)], [V.telo, K.cvet.volna, .42], [V.zhila, K.cvet.svet, .9]]) for (let k = 0; k < N; k++) { const q0 = k / N, q1 = (k + 1.15) / N, w = mz(shir[0], shir[1], ((k + .5) / N) ** .8) * m.s * (1 + .25 * n); g.strokeStyle = rgba(cv_, al * a); g.lineWidth = Math.max(.6, w); g.beginPath(); g.moveTo(...kr.na(q0)); g.lineTo(...kr.na(Math.min(1, q1))); g.stroke(); }
      if (m.s > .3) { const [bx, by] = kr.na(1), R = (V.konec[0] + V.konec[1] * n) * m.s * (1 + .12 * n * Math.sin(t * 22)), G_ = g.createRadialGradient(bx, by, 0, bx, by, R); G_.addColorStop(0, rgba('255,255,255', (.75 + .25 * n) * a)); G_.addColorStop(.22, rgba(K.cvet.svet, (.6 + .4 * n) * a)); G_.addColorStop(.55, rgba(K.cvet.volna, (.2 + .3 * n) * a)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.beginPath(); g.arc(bx, by, R, 0, 7); g.fill(); } } }

  // дальние поля: три-пять ближних — маленькие живые клетки (неровное тело, яркий край, ядро), десятка два средних — мягкое тело со светлым краем, остальные — дальние огоньки. Поле зажигает долетевшая искра
  function risKletochku(x, y, r, al, p, t) { const N = 14, f = p.f * 50, kraj = u => r * (1 + .07 * Math.sin(u * 3 + f + t * .7) + .05 * Math.sin(u * 5 - f * 1.7 - t * .5)), put = k => { g.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N * Math.PI * 2, R = kraj(u) * k; i ? g.lineTo(x + Math.cos(u) * R, y + Math.sin(u) * R) : g.moveTo(x + Math.cos(u) * R, y + Math.sin(u) * R); } g.closePath(); };
    let G_ = g.createRadialGradient(x, y, r * .6, x, y, r * 2.6); G_.addColorStop(0, rgba(K.cvet.volna, al * .22)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill();
    G_ = g.createRadialGradient(x, y, 0, x, y, r * 1.08); G_.addColorStop(0, rgba(K.cvet.volna, al * .16)); G_.addColorStop(.7, rgba(K.cvet.volna, al * .3)); G_.addColorStop(1, rgba(K.cvet.tochka, al * .55)); g.fillStyle = G_; put(1); g.fill();
    g.strokeStyle = rgba(K.cvet.tochka, al); g.lineWidth = Math.max(1, r * .13); g.lineJoin = 'round'; put(1); g.stroke();
    const nx = x + r * .18 * Math.cos(f), ny = y + r * .18 * Math.sin(f); G_ = g.createRadialGradient(nx, ny, 0, nx, ny, r * .5); G_.addColorStop(0, rgba('255,255,255', al * .9)); G_.addColorStop(.4, rgba(K.cvet.svet, al * .5)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.beginPath(); g.arc(nx, ny, r * .5, 0, 7); g.fill(); }
  function risTochki(m, t) { const T_ = K.toch, vz = new Set((st.vzyatye || []).map(n => n - 81)), ts = zalp ? t - zalp.t : 9, G = m.G, zov = sled(), mk = W / 440;
    TCH.forEach((p, i) => { const vzyata = vz.has(i); let a = vidno[p.chast], vs = 0; const [x, y] = tochka(p, m), pr = zalp && zalp.pril.get(p);
      if (pr != null) { const u = tihoe() ? (ts - S.volna_ot) / .6 : (ts - pr) / T_.poyav; a = Math.max(a, dolya(u)); if (!tihoe() && ts > pr) vs = Math.exp(-(ts - pr) * T_.gasnet); }
      else if (zalp && vzyata) a = Math.max(a, dolya((ts - S.volna_ot) / .4)); else if (vzyata && vidno.some(v => v)) a = 1; // взятые горят с первого залпа
      if (p === zov || a <= .01 || x < -30 || y < -30 || x > W + 30 || y > H + 30) return; const RV = [T_.r, T_.r_sred, T_.r_krup][p.vid], AV = [T_.a, T_.a_sred, T_.a_krup][p.vid];
      const mer = .84 + .16 * Math.sin(t * .9 + p.f * 40), r = mz(RV[0], RV[1], p.gl) * mk * (vzyata && !p.vid ? 1.5 : 1) * (1 + vs * T_.vsplesk * (p.vid ? .12 : .35)), al = (vzyata ? 1 : mz(AV[0], AV[1], p.gl)) * a * mer;
      if (Math.hypot(x - m.x, y - m.y) < G.r * m.s * 1.3 + r) return; // за моей клеткой полей не видно
      if (vs > .02) { const R = Math.max(r * 2.2, 5 * mk) * (1 + 2.5 * vs), G_ = g.createRadialGradient(x, y, 0, x, y, R); G_.addColorStop(0, rgba('255,255,255', vs)); G_.addColorStop(.4, rgba(K.cvet.svet, vs * .55)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
      if (p.vid === 2) risKletochku(x, y, r, al, p, t);
      else if (p.vid === 1) { const G_ = g.createRadialGradient(x, y, 0, x, y, r * 1.5); G_.addColorStop(0, rgba(K.cvet.svet, al * .95)); G_.addColorStop(.3, rgba(K.cvet.tochka, al * .7)); G_.addColorStop(.6, rgba(K.cvet.volna, al * .28)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); /* среднее поле: мягкое светящееся зерно, без кольца */ g.fillStyle = G_; g.beginPath(); g.arc(x, y, r * 1.5, 0, 7); g.fill(); }
      else { const G_ = g.createRadialGradient(x, y, 0, x, y, r * 2.4); G_.addColorStop(0, rgba(K.cvet.tochka, al)); G_.addColorStop(.35, rgba(K.cvet.volna, al * .45)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); } }); }
  // залп: миг замирания, свет от клетки, и все искры тронутых ветвей одной волной вверх из их концов; каждая долетает до своего поля и зажигает его
  function risZalp(m, t, ya) { const ts = t - zalp.t, Dg = Math.hypot(W, H), sl = zalp.sila, tz = ts - S.zamri;
    if (tz > 0 && tz < S.svet + S.svet_taet) { const R = Dg * dolya(tz / S.svet) ** .7 + 30, a = (tz < S.svet ? 1 : 1 - (tz - S.svet) / S.svet_taet) * mz(K.zalp.svet[0], K.zalp.svet[1], sl), G_ = g.createRadialGradient(ya.x, ya.y, 0, ya.x, ya.y, R); G_.addColorStop(0, rgba(K.cvet.svet, .9 * a)); G_.addColorStop(.22, rgba(K.cvet.volna, .4 * a)); G_.addColorStop(.8, rgba(K.cvet.volna, .1 * a)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.fillRect(0, 0, W, H); }
    if (tihoe()) return; const I = K.iskry; g.lineCap = 'round';
    for (const q of zalp.iskry) { const u = (ts - q.ot) / (q.do_ - q.ot); if (u <= 0 || u >= 1) continue; const kr = krivaya(q.vetv, { ...m, x: ya.x, y: ya.y }, t, 1), [sx, sy] = kr.na(1), [tx, ty] = tochka(q.p, m), [dx, dy] = napr(q.vetv);
        // веер: искра уходит туда, куда смотрит конец ветви (от клетки), потом дугой к своему полю; дорога обходит тело клетки
        const ug = (q.f - .5) * I.veer, cs = Math.cos(ug), sn = Math.sin(ug), L1 = H * I.vylet * (.65 + .7 * q.f2) * mz(.3, 1, m.s), c1x = sx + (dx * cs - dy * sn) * L1, c1y = sy + (dx * sn + dy * cs) * L1, storona = Math.abs(sx - ya.x) > ya.r * .4 ? Math.sign(sx - ya.x) : (q.bok < 0 ? -1 : 1), Rm = ya.r * I.obhod, ax = sx - ya.x, ay = sy - ya.y, bx = tx - ya.x, by = ty - ya.y, al_ = Math.hypot(ax, ay) || 1, za = ax * bx + ay * by < 0, bok_ = (ax * by - ay * bx) >= 0 ? 1 : -1;
        // поле по ту сторону клетки: дорога идёт широкой дугой сбоку от тела (вторая опора сбоку), а не через него и не в обнимку с ним
        const c2x = za ? ya.x + (-ay / al_) * bok_ * Rm * 2.3 + bx * .25 : mz(c1x, tx, .55) + storona * W * I.duga * (.4 + q.f2) * mz(.3, 1, m.s), c2y = za ? ya.y + (ax / al_) * bok_ * Rm * 2.3 + by * .25 : mz(c1y, ty, .55);
        const na = e => { const p = 1 - e; let x = p * p * p * sx + 3 * p * p * e * c1x + 3 * p * e * e * c2x + e * e * e * tx, y = p * p * p * sy + 3 * p * p * e * c1y + 3 * p * e * e * c2y + e * e * e * ty; const d = Math.hypot(x - ya.x, y - ya.y); if (d < Rm) { const k = d > .5 ? Rm / d : 0; x = k ? ya.x + (x - ya.x) * k : ya.x + storona * Rm; y = k ? ya.y + (y - ya.y) * k : ya.y; } return [x, y]; };
        const e = u * (1.7 - .7 * u), r = I.r * (q.zov ? 1.5 : 1) * (1 + .5 * sl), cv_ = q.zov ? K.cvet.zov : K.cvet.svet, N = 7, P = [], lev = [], prav = []; for (let k = 0; k <= N; k++) P.push(na(Math.max(0, e - I.hvost * k / N)));
        // комета: тело сужается от головы к хвосту и тает; круглой шляпки нет
        for (let k = 0; k <= N; k++) { const a = P[Math.max(0, k - 1)], b = P[Math.min(N, k + 1)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, nx = (a[1] - b[1]) / l, ny = -(a[0] - b[0]) / l, w = r * .95 * (1 - k / N) ** .8; lev.push([P[k][0] + nx * w, P[k][1] + ny * w]); prav.push([P[k][0] - nx * w, P[k][1] - ny * w]); }
        const G_ = g.createLinearGradient(P[0][0], P[0][1], P[N][0], P[N][1]); G_.addColorStop(0, rgba('255,255,255', .95)); G_.addColorStop(.18, rgba(cv_, .85)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.beginPath(); g.moveTo(...lev[0]); for (let k = 1; k <= N; k++) g.lineTo(...lev[k]); for (let k = N; k >= 0; k--) g.lineTo(...prav[k]); g.closePath(); g.fill();
        const [x, y] = P[0], G2 = g.createRadialGradient(x, y, 0, x, y, r * 2.6); G2.addColorStop(0, rgba('255,255,255', .95)); G2.addColorStop(.36, rgba(cv_, .6)); G2.addColorStop(1, rgba(K.cvet.volna, 0)); /* голова круглая и мягкая, срез ленты не виден */ g.fillStyle = G2; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill(); } }

  function risTochkuKletki(m, ya) { if (m.s > .3) return; const a = dolya((.3 - m.s) / .2), R = 22, G_ = g.createRadialGradient(ya.x, ya.y, 0, ya.x, ya.y, R); G_.addColorStop(0, rgba(K.cvet.svet, .9 * a)); G_.addColorStop(.3, rgba(K.cvet.volna, .45 * a)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.beginPath(); g.arc(ya.x, ya.y, R, 0, 7); g.fill(); }

  // бьётся точка поля, куда поведёт «Играть»: два удара и пауза, на ударе сеть света растёт и гаснет, за край не выходит
  function risBienie(m, t) { const ts = t - zalp.t - zalp.zovT; if (ts < 0) return; const B = K.bienie, p = sled(), [x, y] = tochka(p, m), f = ts % B.krug_s, kraj = Math.min(x, y, W - x, H - y) - 2; let sil = 0;
    for (const u of [0, B.udar2]) { const q = (f - u) / B.rost_s; if (q < 0 || q > 2.2) continue; const R = Math.min(kraj, mz(B.set[0], B.set[1], dolya(q))), a = q < 1 ? .55 : .55 * (1 - (q - 1) / 1.2); sil = Math.max(sil, a / .55);
      const G_ = g.createRadialGradient(x, y, R * .35, x, y, R); G_.addColorStop(0, rgba(K.cvet.zov, 0)); G_.addColorStop(.8, rgba(K.cvet.zov, a * .35)); G_.addColorStop(.94, rgba(K.cvet.zov, a)); G_.addColorStop(1, rgba(K.cvet.zov, 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
    const vsp = Math.exp(-ts * 3), r = B.r * (1 + .35 * sil + vsp), G_ = g.createRadialGradient(x, y, 0, x, y, r * 4.5); G_.addColorStop(0, rgba(K.cvet.zov, .5 + .3 * sil)); G_.addColorStop(1, rgba(K.cvet.zov, 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, r * 4.5, 0, 7); g.fill();
    g.fillStyle = rgba(K.cvet.zov, .45); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = rgba('255,244,224', 1); g.lineWidth = r * .24; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = rgba('255,255,255', 1); g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.fill(); } // зовущее поле: такая же клетка, только крупнее и теплее

  // подсказка: мягкий светлый круг идёт от конца первой слева оставшейся ветви к концу второй и уходит вверх; одна ветвь — поперёк её конца
  function risPodskazku(m, t) { const P = K.podskazka, zh = t - pokoj0 - S.podskazka; if (zh < 0 || palec || zalp && t - zalp.t < S.kasanie) return false; const f = zh % S.podskazka_povtor; if (f > S.podskazka_let) return true;
    const ost = [0, 1, 2, 3, 4].filter(i => !vyp[i]); if (!ost.length) return false; const q = f / S.podskazka_let, a = vetv(ost[0], m); let x, y;
    if (ost.length > 1) { const b = vetv(ost[1], m), q1 = pl(dolya(q / .6)), q2 = dolya((q - .6) / .4); x = mz(a.bx, b.bx, q1); y = mz(a.by, b.by, q1) - P.vverh * q2 * q2; }
    else { const [dx, dy] = napr(ost[0]); x = a.bx + dy * P.poperek * (q - .5); y = a.by - dx * P.poperek * (q - .5); }
    const al = P.a * Math.sin(Math.PI * dolya(q)) ** .6, G_ = g.createRadialGradient(x, y, 0, x, y, P.r * 1.7); G_.addColorStop(0, rgba('235,250,255', al)); G_.addColorStop(.55, rgba('235,250,255', al * .8)); G_.addColorStop(1, rgba('235,250,255', 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, P.r * 1.7, 0, 7); g.fill(); return true; }

  function kadr() { if (!c.ves) return kadr0(); const a = performance.now(); kadr0(); c.ves.n++; c.ves.ms += performance.now() - a; } // замер пробы: время рисования моего кадра
  function kadr0() { kadrT = 0; if (kor.hidden || !st) return; razmer(); X = X || holst(); const t = chas(), dt = Math.min(.1, t - (kadr.t || t)); kadr.t = t;
    // очередь натяжения с тела: ветви берутся по одной, слева направо, через 0,08 с
    if (palec && palec.vse && t >= ocheredT) { const i = [0, 1, 2, 3, 4].find(i => !vyp[i] && !tron[i]); if (i != null) { tronut(i); ocheredT = t + K.zhest.shag_s; } }
    for (let i = 0; i < 5; i++) nat[i] += ((tron[i] && palec ? 1 : 0) - nat[i]) * Math.min(1, dt * 16);
    if (zalp) { const ts = t - zalp.t; if (ts >= S.volna_ot + S.volna + .3 && !zalp.proyavleno) { zalp.proyavleno = true; for (const ch of zalp.chasti) vidno[ch] = 1; } if (!zalp.vse && ts >= S.nazad_ot + S.nazad) { zalp = null; pokoj0 = t; } else if (zalp.vse && !konecT && ts >= S.kasanie + S.sam) { konecT = t; konecKak = 'sam'; } }
    if (konecT && konecKak === 'sam') { konecT = 0; konecKak = ''; kor.hidden = true; nado('konec', 'sam'); return; }
    if (konecT && t - konecT >= S.konec) { risVhod(t); return; }
    const z = zum(t), m = kamera(z), vh = st.srazu || !st.ot ? 1 : pl((t - t0) / (S.vhod * .7)), o = st.ot, G = m.G, vd = t - vzdrog;
    const nmax = Math.max(...nat), tz = zalp ? t - zalp.t - S.zamri : -1, otd = zalp && tz > 0 ? K.zalp.otdacha * mz(.55, 1, zalp.sila) * Math.exp(-tz * 5) * Math.sin(Math.min(Math.PI, tz * 9)) * m.s : 0, uhod = zalp && zalp.vse ? pl((t - zalp.t - S.uhod_ot) / S.uhod) * H * .5 : 0;
    const ya = { x: o ? mz(o.x, m.x, vh) : m.x, y: (o ? mz(o.y, m.y, vh) : m.y) + otd + uhod + nmax * K.zalp.podzhat_y * m.s, r: (o ? mz(o.r, G.r, vh) : G.r) * m.s * (1 - K.zalp.podzhat * nmax) * (1 + .012 * Math.sin(t * 1.5) + (vd < S.vzdrog ? .06 * Math.exp(-vd * 6) * Math.sin(vd * 30) : 0)), cvet: K.cvet.ya, rost: .001, svet: .4 + .4 * (.5 + .5 * Math.sin(t * 1.57)), naklon: [0, 0], volna: vd, zerno: 3, palec: [0, 0, 0], kraj: [-1e4, 1e4] };
    if (X && X.moj(kor, t)) X.G.ris([ya], t);
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const mv = o && vh < 1 ? { ...m, x: ya.x, y: ya.y } : m, mk = { ...mv, x: ya.x, y: ya.y };
    { const r0 = ya.r * 1.45 + 6, G_ = g.createRadialGradient(ya.x, ya.y, r0, ya.x, ya.y, r0 * 1.5 + 14); G_.addColorStop(0, rgba(K.cvet.fon_rgb, 0)); G_.addColorStop(1, rgba(K.cvet.fon_rgb, K.cvet.vual)); g.fillStyle = G_; g.fillRect(0, 0, W, H); } // фоновая пыль рисовальщика клетки не спорит с дальними полями
    risTochki(mv, t); risVetvi(mk, t); if (zalp && zalp.t <= t) risZalp(mv, t, ya); risTochkuKletki(mv, ya); if (zalp && zalp.vse) risBienie(mv, t); const pods = ostalos() && !zalp || zalp && !zalp.vse ? risPodskazku(mv, t) : false;
    if (konecT && konecKak === 'kasanie') { const q = dolya((t - konecT) / S.konec), [x, y] = tochka(sled(), mv), R = Math.hypot(W, H) * 1.25 * q ** .7 + 20, G_ = g.createRadialGradient(x, y, 0, x, y, R); G_.addColorStop(0, rgba('255,255,255', 1)); G_.addColorStop(.45, rgba(K.cvet.vhod, .96)); G_.addColorStop(.8, rgba(K.cvet.zov, .75)); G_.addColorStop(1, rgba(K.cvet.zov, 0)); g.fillStyle = G_; g.fillRect(0, 0, W, H); } // тёплая вспышка из зовущей точки закрывает экран
    if (c.stop) return; const dvizh = t - t0 < S.vhod + .2 || palec || zalp || konecT || nat.some(n => n > .01) || vd < S.vzdrog || pods && (t - pokoj0 - S.podskazka) % S.podskazka_povtor < S.podskazka_let + .1;
    if (dvizh) kadrT = requestAnimationFrame(kadr); else pokojT = setTimeout(() => { if (!kadrT && !kor.hidden) kadrT = requestAnimationFrame(kadr); }, S.pokoj_kadr * 1000); } // покой: клетка дышит десять раз в секунду, больше ничего не движется

  // вспышка закрыла экран: хозяину уходит konec('kasanie', { x, y }) — из этой точки рождается поле боя. Пока хозяин не снял экран (zakryt), вспышка тает; поле даёт c.pole() → { doma: [{ x, y — доли экрана, r — доля ширины, vlad: 1 я | 2 он | 0 ничья }] }
  function risVhod(t) { const m = kamera(1), [zx, zy] = tochka(sled(), m); if (!vhod) { vhod = { pole: null, stoit: false }; nado('konec', 'kasanie', { x: zx, y: zy }); if (kor.hidden || !st) return; try { vhod.pole = c.pole ? c.pole() : null; } catch (e) { console.error(e); } } // клетки уже нет: холст клетки закрыт моим сплошным фоном
    const q = dolya((t - konecT - S.konec) / S.taet), rost = pl(q * 1.25), C = K.cvet; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = C.fon; g.fillRect(0, 0, W, H);
    if (vhod.pole) for (const d of vhod.pole.doma) { const x = mz(zx, d.x * W, rost), y = mz(zy, d.y * H, rost), r = d.r * W * rost, cv_ = d.vlad === 1 ? C.pole_ya : d.vlad === 2 ? C.pole_on : C.pole_nich; if (r < .5) continue; // поле рождается из точки: планеты разлетаются на свои места
      let G_ = g.createRadialGradient(x, y, r * .7, x, y, r * 2.1); G_.addColorStop(0, rgba(cv_, .26)); G_.addColorStop(1, rgba(cv_, 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, r * 2.1, 0, 7); g.fill();
      G_ = g.createRadialGradient(x, y, 0, x, y, r); G_.addColorStop(0, rgba(cv_, .14)); G_.addColorStop(.78, rgba(cv_, .32)); G_.addColorStop(.93, rgba(cv_, .95)); G_.addColorStop(1, rgba(cv_, 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    if (q < 1) { const h = q * 1.2, a = 1 - q ** 3, G_ = g.createRadialGradient(zx, zy, 0, zx, zy, Math.hypot(W, H)); if (h < .98) { G_.addColorStop(Math.max(0, h - .04), rgba(C.vhod, q < .04 ? 1 : 0)); G_.addColorStop(Math.min(.99, h + .2), rgba(C.vhod, a)); G_.addColorStop(1, rgba(C.zov, a * .9)); g.fillStyle = G_; g.fillRect(0, 0, W, H); } } // свет расходится от точки касания окном: в окне уже поле боя, серой пелены нет
    vhod.stoit = q >= 1; if (!c.stop && q < 1) kadrT = requestAnimationFrame(kadr); } // растаяла — экран стоит и ждёт, пока хозяин его снимет

  function tronut(i) { if (tron[i] || vyp[i]) return; tron[i] = 1; poryadok.push(i); nado('ton', K.ton.lad[Math.min(tonov++, K.ton.lad.length - 1)], K.ton.dl); }
  function vystrel(t) { const m = kamera(0), kto = poryadok.slice(), chasti = []; const uzhe = vyp.filter(v => v).length; for (const i of kto) { vyp[i] = 1; } kto.forEach((_, n) => chasti.push(uzhe + n)); // какая по счёту ветвь — такая пятая часть точек
    const I = K.iskry, md = kamera(1), rs = sluch(977 + uzhe * 31 + kto.length), iskry = [], pril = new Map(), vse = !ostalos(); let pozdno = 0;
    kto.forEach((vi, n) => { const moi = TCH.filter((p, i) => p.chast === chasti[n] && !(vse && i === ((st.sled || 81) - 81))).map(p => ({ p, d: Math.hypot(...tochka(p, md).map((v, k) => v - (k ? md.y : md.x))) })).sort((a, b) => a.d - b.d), dmax = moi.length ? moi[moi.length - 1].d : 1;
      let sosed = 0; moi.forEach((q, k) => { if (k % I.cherez) { pril.set(q.p, sosed + .06); return; } /* одна видимая искра на cherez полей: соседнее поле зажигает её вспышка */ const ot = S.zamri + n * I.vetv_s + k * I.okno / moi.length, do_ = ot + I.let_s * mz(I.blizko, 1, q.d / dmax) * (.9 + .2 * rs()); sosed = do_; pril.set(q.p, do_); pozdno = Math.max(pozdno, do_); iskry.push({ p: q.p, vetv: vi, ot, do_, bok: rs() - .5, f: rs(), f2: rs() }); }); });
    let zovT = S.nazad_ot; if (vse) { const p = sled(), ot = pozdno - I.let_s * .45, do_ = pozdno + I.zov_s; zovT = do_; iskry.push({ p, vetv: kto[kto.length - 1], ot, do_, bok: 0, f: .5, f2: .5, zov: true }); } // последняя искра последнего залпа зажигает зовущее поле
    zalp = { t, chasti, vse, iskry, pril, zovT, sila: (uzhe + kto.length) / 5 }; tron = [0, 0, 0, 0, 0]; poryadok = []; tonov = 0; nado('zvuk', 'vspyshka'); nado('drozh', K.drozh.zalp); nado('zalp', kto.length, vyp.slice()); }
  const mesto = e => ({ x: e.clientX, y: e.clientY });
  kor.addEventListener('pointerdown', e => { const t = chas(); budi(); if (!st) return; if (zalp && zalp.vse && !konecT && t - zalp.t >= Math.max(S.kasanie, zalp.zovT)) { konecT = t; konecKak = 'kasanie'; nado('zvuk', 'vspyshka'); return; }
    if (!beret(t) || palec || !ostalos()) return; const p = mesto(e), G = geom(); palec = { id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, telo: Math.hypot(p.x - G.x, p.y - G.y) <= G.r, vse: false }; try { kor.setPointerCapture(e.pointerId); } catch (_) {} });
  kor.addEventListener('pointermove', e => { if (!palec || e.pointerId !== palec.id) return; const p = mesto(e), m = kamera(0), d = Math.hypot(p.x - palec.x0, p.y - palec.y0); palec.x = p.x; palec.y = p.y; budi();
    if (palec.telo) { if (d > K.zhest.s_tela && !palec.vse) { palec.vse = true; ocheredT = chas(); } return; }
    if (d <= K.zhest.sdvig) return; for (let i = 0; i < 5; i++) if (!vyp[i] && !tron[i] && doOtrezka(p.x, p.y, vetv(i, m)) < m.G.ryadom) tronut(i); });
  const otpustil = e => { if (!palec || e.pointerId !== palec.id) return; const t = chas(), bylo = poryadok.length; if (palec.vse && e.type === 'pointerup') for (let i = 0; i < 5; i++) if (!vyp[i]) tronut(i); // отпустил раньше, чем очередь дошла: уходят все оставшиеся
    palec = null; if (bylo || poryadok.length) { if (e.type === 'pointerup') vystrel(t); else { tron = [0, 0, 0, 0, 0]; poryadok = []; tonov = 0; } } else { vzdrog = t; nado('drozh', K.drozh.vzdrog); } pokoj0 = t; budi(); };
  kor.addEventListener('pointerup', otpustil); kor.addEventListener('pointercancel', otpustil); addEventListener('resize', () => { razmer(); budi(); });

  return { kor, kadr, otkryt: () => !kor.hidden, mesta: () => TCH, geom,
    sost: () => ({ vypushcheno: vyp.slice(), tronuto: tron.slice(), zalp: zalp ? { vse: zalp.vse, chasti: zalp.chasti.slice() } : null, vidno: vidno.slice(), beret: !!st && beret(chas()), zum: st ? zum(chas()) : 0, natyag: nat.map(n => +n.toFixed(2)), vzdrog, konec: vhod ? (vhod.stoit ? 'stoit' : 'taet') : konecKak, iskr: zalp ? zalp.iskry.length : 0, zov: zalp && zalp.vse ? zalp.zovT : null }),
    pokazat(n) { X = holst(); st = n; const v = n.vypushcheno; vyp = Array.isArray(v) ? [0, 1, 2, 3, 4].map(i => v[i] ? 1 : 0) : [0, 1, 2, 3, 4].map(i => i < (v | 0) ? 1 : 0); if (!ostalos()) return false; // всё выпущено — это уже главный экран
      const skolko = vyp.filter(q => q).length; vidno = [0, 1, 2, 3, 4].map(i => i < skolko ? 1 : 0); nat = [0, 0, 0, 0, 0]; tron = [0, 0, 0, 0, 0]; poryadok = []; tonov = 0; palec = null; zalp = null; konecT = 0; konecKak = ''; vhod = null; kor.hidden = false; W = H = 0; razmer(); t0 = pokoj0 = chas(); kadr.t = 0; if (X) X.otkryt(kor, t0); budi(); return true; },
    zakryt() { kor.hidden = true; st = null; vhod = null; konecT = 0; konecKak = ''; palec = null; zalp = null; cancelAnimationFrame(kadrT); clearTimeout(pokojT); kadrT = 0; } };
}
;(globalThis.__sb || (globalThis.__sb = {}))['ba86f77'] = 1;
