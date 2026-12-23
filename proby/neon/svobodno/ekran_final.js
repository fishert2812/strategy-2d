// ekran_final.js — конец похода пальцем (описание игры, 07_pohod, раздел 8). Решение «мир открывается»: игрок жестом боя выпускает ветви своей клетки,
// искры уходят вверх, камера одним движением отъезжает — клетка оказывается одной точкой среди дальних полей, волна моего цвета проявляет пятую часть из 158.
// Только вид и касания. Хозяин зовёт pokazat(состояние); события уходят в c: zalp(сколько ветвей ушло этим залпом, [выпущена ли каждая из пяти]),
//   konec('kasanie' | 'sam'), ton(Гц, секунд), zvuk('vspyshka'), drozh([мс…]).
// состояние: { vypushcheno: [0|1 × 5] или число выпущенных слева, vzyatye: [номера взятых дальних полей 81…238], sled: номер поля, куда поведёт «Играть» (81),
//   ot: { x, y, r } — откуда въезжает моё Ядро (нет — клетка уже на месте), srazu: вернулся в игру — без въезда }
// Клетка — тот же рисовальщик, что на главном (kletka.js через holst_ekranov.js); ветви, искры, точки и свет — на своём холсте обычной прозрачностью.
import { holst } from './holst_ekranov.js';
if (!document.querySelector('link[data-ekr="ekran_final.css"], link[href$="ekran_final.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.ekr = 'ekran_final.css'; l.href = new URL('ekran_final.css', import.meta.url).href; document.head.append(l); }
const dolya = v => Math.max(0, Math.min(1, v)), pl = v => (v = dolya(v), v * v * (3 - 2 * v)), mz = (a, b, q) => a + (b - a) * q, rgba = (c, a) => `rgba(${c},${dolya(a).toFixed(3)})`;
const sluch = z => { let s = z >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// 158 постоянных мест от зерна (доли экрана) и часть 0…4, с которой точка проступает. Места не зависят от того, какие ветви уже выпущены.
export function mestaTochek(Q) { const r = sluch(Q.zerno), [x0, y0, x1, y1] = Q.pole, [mx, my] = Q.mesto || [.5, .64], vse = [];
  for (let j = 0; j < Q.ryad; j++) for (let i = 0; i < Q.kol; i++) { const x = mz(x0, x1, (i + .5 + (r() - .5) * 2 * Q.razbros) / Q.kol), y = mz(y0, y1, (j + .5 + (r() - .5) * 2 * Q.razbros) / Q.ryad); vse.push({ x, y, k: r() }); }
  const dal = vse.filter(p => Math.hypot(p.x - mx, (p.y - my) * 2) > Q.vokrug).sort((a, b) => a.k - b.k).slice(0, Q.vsego), chasti = []; Q.chasti.forEach((n, c) => { for (let i = 0; i < n; i++) chasti.push(c); });
  const [zx, zy] = Q.zov || [.5, .4]; let bl = 0; dal.forEach((p, i) => { if (Math.hypot(p.x - zx, p.y - zy) < Math.hypot(dal[bl].x - zx, dal[bl].y - zy)) bl = i; }); [dal[0], dal[bl]] = [dal[bl], dal[0]]; // поле 81, куда зовёт бьющаяся точка, стоит ближе всех к середине
  return dal.map((p, i) => ({ x: p.x, y: p.y, chast: chasti[i] ?? 4, f: r(), gl: r() ** 1.6 })); }

// c: { K — ekran_final.json, zalp, konec, ton, zvuk, drozh, chas — часы для теста, stop — тест сам зовёт kadr() }
export function sozdat(c) {
  const K = c.K, S = K.s, chas = c.chas || (() => performance.now() / 1000), nado = (k, ...a) => { try { if (c[k]) c[k](...a); } catch (e) { console.error(e); } };
  const kor = document.createElement('div'); kor.className = 'dv fn'; kor.hidden = true; const cv = document.createElement('canvas'); cv.className = 'fnsv'; kor.append(cv); document.body.append(kor); const g = cv.getContext('2d');
  const tihoe = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), TCH = mestaTochek({ ...K.tochki, mesto: K.kamera.mesto, zov: K.bienie.mesto });
  let X = null, W = 0, H = 0, D = 1, st = null, kadrT = 0, pokojT = 0, t0 = 0, vyp = [0, 0, 0, 0, 0], nat = [0, 0, 0, 0, 0], tron = [0, 0, 0, 0, 0], vidno = [0, 0, 0, 0, 0], palec = null, zalp = null, vzdrog = -9, pokoj0 = 0, konecT = 0, konecKak = '', poryadok = [], tonov = 0, ocheredT = 0;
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

  // дальние поля: разной глубины. Ближние — маленькие живые клетки (мягкое тело, яркий край, ядро), дальние — мелкий огонёк. Поле зажигает долетевшая до него искра
  function risTochki(m, t) { const T_ = K.toch, vz = new Set((st.vzyatye || []).map(n => n - 81)), ts = zalp ? t - zalp.t : 9, G = m.G, zov = sled();
    TCH.forEach((p, i) => { const vzyata = vz.has(i); let a = vidno[p.chast], vs = 0; const [x, y] = tochka(p, m), pr = zalp && zalp.pril.get(p);
      if (pr != null) { const u = tihoe() ? (ts - S.volna_ot) / .6 : (ts - pr) / T_.poyav; a = Math.max(a, dolya(u)); if (!tihoe() && ts > pr) vs = Math.exp(-(ts - pr) * T_.gasnet); }
      else if (zalp && vzyata) a = Math.max(a, dolya((ts - S.volna_ot) / .4)); else if (vzyata && vidno.some(v => v)) a = 1; // взятые горят с первого залпа
      if (p === zov || a <= .01 || Math.hypot(x - m.x, y - m.y) < G.r * m.s * 1.3 || x < -12 || y < -12 || x > W + 12 || y > H + 12) return;
      const mer = .84 + .16 * Math.sin(t * .9 + p.f * 40), r = mz(T_.r[0], T_.r[1], p.gl) * (vzyata ? 1.25 : 1) * (1 + vs * T_.vsplesk * .35), al = mz(T_.a[0], T_.a[1], vzyata ? 1 : p.gl) * a * mer;
      if (vs > .02) { const R = r * (2 + 5 * vs), G_ = g.createRadialGradient(x, y, 0, x, y, R); G_.addColorStop(0, rgba('255,255,255', vs)); G_.addColorStop(.4, rgba(K.cvet.svet, vs * .55)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
      if (r >= T_.kletka) { g.fillStyle = rgba(K.cvet.volna, al * .13); g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); g.fillStyle = rgba(K.cvet.volna, al * .3); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = rgba(K.cvet.tochka, al); g.lineWidth = Math.max(.9, r * .26); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = rgba('255,255,255', al * .9); g.beginPath(); g.arc(x, y, r * .26, 0, 7); g.fill(); }
      else { g.fillStyle = rgba(K.cvet.volna, al * .25); g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill(); g.fillStyle = rgba(K.cvet.tochka, al); g.beginPath(); g.arc(x, y, r * .8, 0, 7); g.fill(); } }); }
  // залп: миг замирания, свет от клетки, и все искры тронутых ветвей одной волной вверх из их концов; каждая долетает до своего поля и зажигает его
  function risZalp(m, t, ya) { const ts = t - zalp.t, Dg = Math.hypot(W, H), sl = zalp.sila, tz = ts - S.zamri;
    if (tz > 0 && tz < S.svet + S.svet_taet) { const R = Dg * dolya(tz / S.svet) ** .7 + 30, a = (tz < S.svet ? 1 : 1 - (tz - S.svet) / S.svet_taet) * mz(K.zalp.svet[0], K.zalp.svet[1], sl), G_ = g.createRadialGradient(ya.x, ya.y, 0, ya.x, ya.y, R); G_.addColorStop(0, rgba(K.cvet.svet, .9 * a)); G_.addColorStop(.22, rgba(K.cvet.volna, .4 * a)); G_.addColorStop(.8, rgba(K.cvet.volna, .1 * a)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.fillRect(0, 0, W, H); }
    if (tihoe()) return; const I = K.iskry; g.lineCap = 'round';
    for (const q of zalp.iskry) { const u = (ts - q.ot) / (q.do_ - q.ot); if (u <= 0 || u >= 1) continue; const kr = krivaya(q.vetv, { ...m, x: ya.x, y: ya.y }, t, 1), [sx, sy] = kr.na(1), [tx, ty] = tochka(q.p, m), vb = sx - ya.x, storona = Math.abs(vb) > ya.r * .5 ? Math.sign(vb) : (q.bok < 0 ? -1 : 1), cx = sx + storona * (ya.r * I.obhod + Math.abs(q.bok) * W), cy = Math.min(sy, ty) - H * I.vverh * (.6 + .4 * q.f); // дуга уходит от тела наружу и вверх: искры не летят сквозь клетку
        const na = e => { const p = 1 - e; return [p * p * sx + 2 * p * e * cx + e * e * tx, p * p * sy + 2 * p * e * cy + e * e * ty]; }, e = u * (1.7 - .7 * u), [x, y] = na(e), [hx, hy] = na(Math.max(0, e - I.hvost)), r = I.r * (q.zov ? 1.5 : 1) * (1 + .5 * sl), cv_ = q.zov ? K.cvet.zov : K.cvet.svet;
        const G_ = g.createLinearGradient(x, y, hx, hy); G_.addColorStop(0, rgba(cv_, .95)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); const [px, py] = na(Math.max(0, e - I.hvost * .45)); g.strokeStyle = G_; g.lineWidth = r * 1.7; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(px, py, x, y); g.stroke(); // мягкий след света по дуге, голова — свечение, без жёсткой черты
        const G2 = g.createRadialGradient(x, y, 0, x, y, r * 3); G2.addColorStop(0, rgba('255,255,255', .95)); G2.addColorStop(.28, rgba(cv_, .7)); G2.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G2; g.beginPath(); g.arc(x, y, r * 3, 0, 7); g.fill(); } }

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

  function kadr() { kadrT = 0; if (kor.hidden || !st) return; razmer(); X = X || holst(); const t = chas(), dt = Math.min(.1, t - (kadr.t || t)); kadr.t = t;
    // очередь натяжения с тела: ветви берутся по одной, слева направо, через 0,08 с
    if (palec && palec.vse && t >= ocheredT) { const i = [0, 1, 2, 3, 4].find(i => !vyp[i] && !tron[i]); if (i != null) { tronut(i); ocheredT = t + K.zhest.shag_s; } }
    for (let i = 0; i < 5; i++) nat[i] += ((tron[i] && palec ? 1 : 0) - nat[i]) * Math.min(1, dt * 16);
    if (zalp) { const ts = t - zalp.t; if (ts >= S.volna_ot + S.volna + .3 && !zalp.proyavleno) { zalp.proyavleno = true; for (const ch of zalp.chasti) vidno[ch] = 1; } if (!zalp.vse && ts >= S.nazad_ot + S.nazad) { zalp = null; pokoj0 = t; } else if (zalp.vse && !konecT && ts >= S.kasanie + S.sam) { konecT = t; konecKak = 'sam'; } }
    if (konecT && t - konecT >= (konecKak === 'sam' ? 0 : S.konec)) { const k = konecKak; konecT = 0; konecKak = ''; kor.hidden = true; nado('konec', k); return; }
    const z = zum(t), m = kamera(z), vh = st.srazu || !st.ot ? 1 : pl((t - t0) / (S.vhod * .7)), o = st.ot, G = m.G, vd = t - vzdrog;
    const nmax = Math.max(...nat), tz = zalp ? t - zalp.t - S.zamri : -1, otd = zalp && tz > 0 ? K.zalp.otdacha * mz(.55, 1, zalp.sila) * Math.exp(-tz * 5) * Math.sin(Math.min(Math.PI, tz * 9)) * m.s : 0, uhod = zalp && zalp.vse ? pl((t - zalp.t - S.uhod_ot) / S.uhod) * H * .5 : 0;
    const ya = { x: o ? mz(o.x, m.x, vh) : m.x, y: (o ? mz(o.y, m.y, vh) : m.y) + otd + uhod + nmax * K.zalp.podzhat_y * m.s, r: (o ? mz(o.r, G.r, vh) : G.r) * m.s * (1 - K.zalp.podzhat * nmax) * (1 + .012 * Math.sin(t * 1.5) + (vd < S.vzdrog ? .06 * Math.exp(-vd * 6) * Math.sin(vd * 30) : 0)), cvet: K.cvet.ya, rost: .001, svet: .4 + .4 * (.5 + .5 * Math.sin(t * 1.57)), naklon: [0, 0], volna: vd, zerno: 3, palec: [0, 0, 0], kraj: [-1e4, 1e4] };
    if (X && X.moj(kor, t)) X.G.ris([ya], t);
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const mv = o && vh < 1 ? { ...m, x: ya.x, y: ya.y } : m, mk = { ...mv, x: ya.x, y: ya.y };
    { const r0 = ya.r * 1.45 + 6, G_ = g.createRadialGradient(ya.x, ya.y, r0, ya.x, ya.y, r0 * 1.5 + 14); G_.addColorStop(0, rgba(K.cvet.fon_rgb, 0)); G_.addColorStop(1, rgba(K.cvet.fon_rgb, K.cvet.vual)); g.fillStyle = G_; g.fillRect(0, 0, W, H); } // фоновая пыль рисовальщика клетки не спорит с дальними полями
    risTochki(mv, t); risVetvi(mk, t); if (zalp && zalp.t <= t) risZalp(mv, t, ya); risTochkuKletki(mv, ya); if (zalp && zalp.vse) risBienie(mv, t); const pods = ostalos() && !zalp || zalp && !zalp.vse ? risPodskazku(mv, t) : false;
    if (konecT && konecKak === 'kasanie') { const q = dolya((t - konecT) / S.konec), [x, y] = tochka(sled(), mv), R = Math.hypot(W, H) * q ** .7 + 20, G_ = g.createRadialGradient(x, y, 0, x, y, R); G_.addColorStop(0, rgba('255,255,255', 1)); G_.addColorStop(.5, rgba(K.cvet.svet, .9)); G_.addColorStop(1, rgba(K.cvet.volna, 0)); g.fillStyle = G_; g.fillRect(0, 0, W, H); }
    if (c.stop) return; const dvizh = t - t0 < S.vhod + .2 || palec || zalp || konecT || nat.some(n => n > .01) || vd < S.vzdrog || pods && (t - pokoj0 - S.podskazka) % S.podskazka_povtor < S.podskazka_let + .1;
    if (dvizh) kadrT = requestAnimationFrame(kadr); else pokojT = setTimeout(() => { if (!kadrT && !kor.hidden) kadrT = requestAnimationFrame(kadr); }, S.pokoj_kadr * 1000); } // покой: клетка дышит десять раз в секунду, больше ничего не движется

  function tronut(i) { if (tron[i] || vyp[i]) return; tron[i] = 1; poryadok.push(i); nado('ton', K.ton.lad[Math.min(tonov++, K.ton.lad.length - 1)], K.ton.dl); }
  function vystrel(t) { const m = kamera(0), kto = poryadok.slice(), chasti = []; const uzhe = vyp.filter(v => v).length; for (const i of kto) { vyp[i] = 1; } kto.forEach((_, n) => chasti.push(uzhe + n)); // какая по счёту ветвь — такая пятая часть точек
    const I = K.iskry, md = kamera(1), rs = sluch(977 + uzhe * 31 + kto.length), iskry = [], pril = new Map(), vse = !ostalos(); let pozdno = 0;
    kto.forEach((vi, n) => { const moi = TCH.filter((p, i) => p.chast === chasti[n] && !(vse && i === ((st.sled || 81) - 81))).map(p => ({ p, d: Math.hypot(...tochka(p, md).map((v, k) => v - (k ? md.y : md.x))) })).sort((a, b) => a.d - b.d), dmax = moi.length ? moi[moi.length - 1].d : 1;
      moi.forEach((q, k) => { const ot = S.zamri + n * I.vetv_s + k * I.okno / moi.length, do_ = ot + I.let_s * mz(I.blizko, 1, q.d / dmax) * (.9 + .2 * rs()); pril.set(q.p, do_); pozdno = Math.max(pozdno, do_); iskry.push({ p: q.p, vetv: vi, ot, do_, bok: (rs() - .5) * I.bok, f: rs() }); }); });
    let zovT = S.nazad_ot; if (vse) { const p = sled(), ot = pozdno - I.let_s * .45, do_ = pozdno + I.zov_s; zovT = do_; iskry.push({ p, vetv: kto[kto.length - 1], ot, do_, bok: 0, f: 1, zov: true }); } // последняя искра последнего залпа зажигает зовущее поле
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
    sost: () => ({ vypushcheno: vyp.slice(), tronuto: tron.slice(), zalp: zalp ? { vse: zalp.vse, chasti: zalp.chasti.slice() } : null, vidno: vidno.slice(), beret: !!st && beret(chas()), zum: st ? zum(chas()) : 0 }),
    pokazat(n) { X = holst(); st = n; const v = n.vypushcheno; vyp = Array.isArray(v) ? [0, 1, 2, 3, 4].map(i => v[i] ? 1 : 0) : [0, 1, 2, 3, 4].map(i => i < (v | 0) ? 1 : 0); if (!ostalos()) return false; // всё выпущено — это уже главный экран
      const skolko = vyp.filter(q => q).length; vidno = [0, 1, 2, 3, 4].map(i => i < skolko ? 1 : 0); nat = [0, 0, 0, 0, 0]; tron = [0, 0, 0, 0, 0]; poryadok = []; tonov = 0; palec = null; zalp = null; konecT = 0; kor.hidden = false; W = H = 0; razmer(); t0 = pokoj0 = chas(); kadr.t = 0; if (X) X.otkryt(kor, t0); budi(); return true; },
    zakryt() { kor.hidden = true; st = null; palec = null; zalp = null; cancelAnimationFrame(kadrT); clearTimeout(pokojT); kadrT = 0; } };
}
