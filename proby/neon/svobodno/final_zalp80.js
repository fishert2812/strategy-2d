// final_zalp80.js — конец похода, решение 2 «Залп из восьмидесяти».
// Сцена идёт на поле последнего боя: поле гаснет, 80 побед возвращаются в моё Ядро искрами (каждая на миг — настоящее поле своего боя),
// Ядро растёт и ждёт пальца; жест боя даёт самый большой залп игры, он пробивает верхний край поля, камера уходит вверх, искры зажигают дальние поля.
// Круг 2: вместо черты оболочка с тёплым светом за ней, залп лавиной во всю ширину, замирание и разлом, число не убывает, Ядро живое и остаётся.
// sozdat(c) → { pokazat(sost), zakryt(), sost() }. c: K (final_zalp80.json), pole(n) → {doma:[{x,y,r,vlad}]}, zalp(sila), konec(kak, {x,y}), ton(Гц, с, задержка), drozh(мс), ves {n, ms}.
const lerp = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), eo = t => 1 - Math.pow(1 - cl(t), 3), ei = t => cl(t) ** 3, eio = t => { t = cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function sluch(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function sozdat(c) {
  const K = c.K, C = K.cvet, el = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'); el.className = 'fin2'; el.appendChild(cv);
  let W = 0, H = 0, m = 1, D = 1, raf = 0, T0 = 0, tKadr = -1, S = null, SP = null;
  const ton = (f, d, z) => { try { c.ton && c.ton(f, d, z || 0); } catch (_) {} }, akkord = a => a.forEach(q => ton(q[0], q[1], q[2]));

  // Заготовки: мягкая планета с ярким краем (как в бою) и огонёк искры. Рисуются один раз, дальше только drawImage.
  function planeta(col) { const s = 96, k = document.createElement('canvas'); k.width = k.height = s; const q = k.getContext('2d'); let gr = q.createRadialGradient(48, 48, 22, 48, 48, 48); gr.addColorStop(0, rgba(col, .3)); gr.addColorStop(1, rgba(col, 0)); q.fillStyle = gr; q.fillRect(0, 0, s, s);
    gr = q.createRadialGradient(48, 48, 0, 48, 48, 32); gr.addColorStop(0, rgba(col, .34)); gr.addColorStop(.72, rgba(col, .58)); gr.addColorStop(.95, rgba(col, .98)); gr.addColorStop(1, rgba(col, 0)); q.fillStyle = gr; q.beginPath(); q.arc(48, 48, 32, 0, 7); q.fill();
    q.strokeStyle = rgba(col.map(v => Math.round(v + (255 - v) * .55)), .9); q.lineWidth = 2; q.beginPath(); q.arc(48, 48, 30, 0, 7); q.stroke(); return k; }
  function ogon(col) { const s = 64, k = document.createElement('canvas'); k.width = k.height = s; const q = k.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, rgba(col, .85)); gr.addColorStop(1, rgba(col, 0)); q.fillStyle = gr; q.fillRect(0, 0, s, s); return k; }
  function myagkij(col) { const s = 64, k = document.createElement('canvas'); k.width = k.height = s; const q = k.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, rgba(col, .9)); gr.addColorStop(.5, rgba(col, .35)); gr.addColorStop(1, rgba(col, 0)); q.fillStyle = gr; q.fillRect(0, 0, s, s); return k; }
  function zagotovki() { SP = { p: [planeta(C.nichej), planeta(C.moj), planeta(C.ego)], o: ogon(C.svet), ot: ogon(C.tyoplyj), m: myagkij(C.moj), s: myagkij(C.svet), t: myagkij(C.tyoplyj) }; }
  const pl = (q, x, y, r, vlad, a) => { if (a <= .004) return; q.globalAlpha = a; q.drawImage(SP.p[vlad], x - r * 1.5, y - r * 1.5, r * 3, r * 3); };
  const og = (x, y, r, a, t) => { if (a <= .004) return; g.globalAlpha = cl(a); g.drawImage(t ? SP.ot : SP.o, x - r, y - r, r * 2, r * 2); };
  const mg = (sp, x, y, r, a) => { if (a <= .004) return; g.globalAlpha = cl(a); g.drawImage(sp, x - r, y - r, r * 2, r * 2); };
  // Поле боя f с центром (cx, cy), s точек на единицу поля. sin — доля «всё стало моим».
  function pole(q, f, cx, cy, s, a, sin, kr = 1) { const d = f.doma; for (let i = 0; i < d.length; i++) { const p = d[i], x = cx + p.x * s, y = cy - p.y * s, r = Math.max(1.1, p.r * s * kr); if (sin >= 1 || p.vlad === 1) pl(q, x, y, r, 1, a); else { pl(q, x, y, r, p.vlad, a * (1 - sin)); if (sin > 0) pl(q, x, y, r, 1, a * sin); } } q.globalAlpha = 1; }

  function razmer() { D = Math.min(2, window.devicePixelRatio || 1); W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); m = Math.min(W / K.pole.shir, H / K.pole.vys); }
  const rYadra = n => K.pole.yadro_r * m * (1 + K.yadro.rost * Math.pow(n / 80, K.yadro.rost_step));

  function sobrat(sost) {
    razmer(); zagotovki(); const R = sluch(80), P = K.pole, kp = K.kopit, polya = []; for (let n = 1; n <= 81; n++) { let f = null; try { f = c.pole && c.pole(n); } catch (_) {} polya.push(f && f.doma ? f : polya[polya.length - 1] || { doma: [{ x: 0, y: P.yadro_y, r: P.yadro_r, vlad: 1 }, { x: 0, y: -P.yadro_y, r: P.yadro_r, vlad: 2 }] }); }
    const ya = { x: W / 2, y: H / 2 - P.yadro_y * m, r: P.yadro_r * m, rT: P.yadro_r * m, tolch: 0, vzdrog: -9 }, ob = { y0: H * K.obol.y_H, sag: K.obol.sag_px };
    // 80 побед. Первые пять и стражи крупные, посередине; рядовые идут потоком по восьми местам (четыре дорожки, два ряда), чтобы не накладываться.
    const minis = []; let tA = kp.start_s + kp.zhizn_perv_s, ns = 0;
    for (let n = 1; n <= 80; n++) { const strazh = n % kp.strazh_kazhdyj === 0, krup = n <= kp.krupnyh, dk = (n - 1) / kp.krupnyh; let L, hx, hy, s, kr;
      if (strazh) { L = kp.zhizn_strazh_s; hx = W / 2; hy = H * .37; s = m * kp.mini_strazh; kr = 1.1; }
      else if (krup) { L = lerp(kp.zhizn_perv_s, kp.zhizn_ryad_s * 1.7, dk); hx = W * (n % 2 ? .32 : .68); hy = H * (.3 + .07 * (n % 3)); s = m * lerp(kp.mini_perv, kp.mini_ryad * 1.7, dk); kr = 1.15; }
      else { const j = ns++, d = (j * 3) % 4; L = kp.zhizn_ryad_s; hx = W * kp.dorozhki[d]; hy = H * (kp.ryady[(j >> 2) % kp.ryady.length] + (d % 2 ? .03 : -.03)); s = m * kp.mini_ryad; kr = 1.5; }
      minis.push({ n, f: polya[n - 1], strazh, L, tA, tS: tA - L, hx, hy, sx: strazh ? hx : hx + (hx < W / 2 ? -1 : 1) * (krup ? W * .5 : 46), sy: strazh ? -P.vys * s * .5 : hy - (krup ? (R() - .5) * H * .2 : 26), s, kr });
      tA += Math.max(kp.shag_min_s, kp.shag0_s * Math.pow(kp.shag_q, n - 1)) + (strazh ? kp.pauza_posle_s : 0) + ((n + 1) % kp.strazh_kazhdyj === 0 ? kp.pauza_do_s : 0); }
    // дальние поля за оболочкой: три размера, без сетки, шире экрана (камера отъедет); зовущее тёплое в середине
    const dl = K.dal, zov = { x: W / 2, wy: H * dl.zov_y_H, s: m * dl.zovushchij, f: polya[80], tLit: 0 }, far = [];
    for (let i = 0, pop = 0; far.length < dl.skolko && pop < 12000; pop++) { const sl = far.length < dl.blizhnih ? 2 : far.length < dl.blizhnih + dl.srednih ? 1 : 0, s = m * dl.mashtaby[sl] * (.9 + .2 * R()), x = W / 2 + W * dl.zona_W * (R() * 2 - 1), wy = H * lerp(dl.zona_H[0], dl.zona_H[1], R()), rr = P.kraj_y * s * .66;
      if (Math.hypot(x - zov.x, wy - zov.wy) < dl.zov_pusto_px + rr) continue; if (wy + rr > ob.y0 - 70 && Math.abs(x - W / 2) < W * dl.stolb_W + rr) continue; let ok = true; for (const q of far) if (Math.hypot(x - q.x, wy - q.wy) < (rr + q.rr) * (pop > 7000 ? .6 : .92)) { ok = false; break; } if (!ok) continue;
      const f = polya[Math.floor(R() * 80)], zerk = R() < .5 ? -1 : 1, k = document.createElement('canvas'), kw = Math.ceil(P.shir * s + 8), kh = Math.ceil(P.vys * s + 8); k.width = Math.ceil(kw * D * .75); k.height = Math.ceil(kh * D * .75); const q = k.getContext('2d'); q.scale(k.width / kw, k.height / kh);
      pole(q, { doma: f.doma.map(p => ({ x: p.x * zerk, y: p.y, r: p.r, vlad: p.vlad })) }, kw / 2, kh / 2, s, 1, 0, sl ? 1.2 : 1.7); far.push({ x, wy, s, rr, k, kw, kh, sl, tLit: 0, i: i++ }); }
    S = { polya, ya, ob, minis, far, zov, cam: 0, z: 1, cam1: H * K.zalp.kamera_H, faza: 'kopit', tFaza: 0, voshlo: 0, vypushcheno: 0, zazhzheno: 0, zh: null, zl: null, tV: 0, konec: null, slabo: 0, R, tZhd: 0, kas: [] };
    if (sost && sost.voshlo >= 80) { S.voshlo = 80; ya.r = ya.rT = rYadra(80); S.faza = 'zhdyot'; S.srazu = 1; }
  }
  const ekrX = x => W / 2 + (x - W / 2) * S.z, ekrY = y => (y + S.cam) * S.z;

  // Залп: 80 искр. Первые редкие, потом сплошной напор во всю ширину; оболочка держит их, на K.zalp.proboj-й замирает и рвётся.
  function zalp(t, ax, ay, sila) { const Z = K.zalp, ya = S.ya, ob = S.ob, tUp = (ya.y - ob.y0) / -ay, ix = cl(ya.x + ax * tUp, W * .32, W * .68), R = S.R;
    const por = S.far.slice().sort((a, b) => Math.hypot(a.x - ix, a.wy - ob.y0) - Math.hypot(b.x - ix, b.wy - ob.y0)), isk = [];
    for (let k = 0; k < 80; k++) { const posl = k === 79, dol = k / 79, ox = posl ? 0 : (R() - .5) * 2, hx = cl(ix + ox * W * lerp(Z.shir0, Z.shir1, Math.pow(dol, .45)), 10, W - 10), x0 = ya.x + ox * ya.r * .55, y0 = ya.y - ya.r * .5, tL = .05 + Z.dlit_s * Math.pow(dol, Z.napor), c1 = por[2 * k], c2 = por[2 * k + 1], cel = posl ? S.zov : c1 || S.zov;
      isk.push({ tL, tHit: tL + Math.hypot(hx - x0, ob.y0 - y0) / (Z.skorost * (.85 + .3 * R())), tGo: 0, dur: 0, x0, y0, hx, zav: posl ? 0 : (R() - .5) * 2 * Z.zavitok_px * (.3 + .7 * dol), tx: cel.x, twy: cel.wy, c1: posl ? null : c1, c2: posl ? null : c2, posl, izg: (R() - .5) * 220, gotov: 0, udar: 0 }); }
    const tF = isk.map(q => q.tHit).sort((a, b) => a - b)[Z.proboj];
    isk.forEach(q => { q.tGo = q.posl ? Math.max(q.tHit, tF + .25) : q.tHit <= tF ? tF + R() * .14 : q.tHit; q.dur = q.posl ? Z.posl_s : lerp(Z.razlyot_min_s, Z.razlyot_max_s, cl(Math.hypot(q.tx - q.hx, q.twy - ob.y0) / (H * 1.3))) * (.85 + R() * .3); });
    S.zl = { t, ix, tF, zam: Z.zamri_s, tB: t + tF + Z.zamri_s, isk, bylProboj: 0, udarov: 0 }; S.faza = 'zalp'; S.tFaza = t; ton(K.ton.zalp[0], K.ton.zalp[1]); try { c.zalp && c.zalp(sila); } catch (_) {} }
  const techet = t => { const zl = S.zl, r = t - zl.t; return r < zl.tF ? r : r < zl.tF + zl.zam ? zl.tF : r - zl.zam; };
  const ryvok = p => p < .22 ? Math.sin(p / .22 * Math.PI / 2) : Math.exp(-(p - .22) * 5.5) * Math.cos((p - .22) * 17);

  function kadr(now) { raf = requestAnimationFrame(kadr); const t = (now - T0) / 1000, kd = S.faza === 'zhdyot' && !S.zh ? K.zhdyot.kadrov_s : S.faza === 'zovyot' ? K.dal.zov_kadrov_s : 0; if (kd && t - tKadr < 1 / kd - .004) return; const dt = cl(t - tKadr, 0, .05); tKadr = t;
    const v0 = performance.now(), ya = S.ya, ob = S.ob, kp = K.kopit, Z = K.zalp, zl = S.zl, O = K.obol;
    // — ход сцены —
    if (S.faza === 'kopit') { while (S.voshlo < 80 && t >= S.minis[S.voshlo].tA) { const q = S.minis[S.voshlo]; S.voshlo++; ya.rT = rYadra(S.voshlo); ya.tolch = q.strazh ? K.yadro.tolchok_strazh : K.yadro.tolchok; if (q.strazh) ya.tStr = t; const st = Math.floor((S.voshlo - 1) * K.ton.stupenej / 80); ton(K.ton.osnova * Math.pow(2, K.ton.lad[st % 5] / 12 + Math.floor(st / 5)), K.ton.dlit_s); if (q.strazh) { ton(K.ton.strazh[0], K.ton.strazh[1]); try { c.drozh && c.drozh(28); } catch (_) {} } }
      if (S.voshlo >= 80 && t >= S.minis[79].tA + kp.posle_s) { S.faza = 'zhdyot'; S.tFaza = S.tZhd = t; ton(K.ton.zhdyot[0], K.ton.zhdyot[1]); } }
    let tw = 0, E = 0, zamF = 0;
    if (zl) { tw = techet(t); let vyp = 0, ud = 0, zazh = 0; for (const q of zl.isk) { if (tw >= q.tL) vyp++; if (tw >= q.tHit) ud++; if (!q.gotov && zl.bylProboj && tw >= q.tGo + q.dur) { q.gotov = 1; if (q.posl) { S.zov.tLit = t; akkord(K.ton.zov); } else { if (q.c1) q.c1.tLit = t; if (q.c2) q.c2.tLit = t + .12; } } }
      S.vypushcheno = vyp; ya.rT = rYadra(80) * (1 - K.yadro.otdayot * vyp / 80); for (const f of S.far) if (f.tLit && t >= f.tLit) zazh++; S.zazhzheno = zazh; E = cl(ud / Z.proboj);
      if (!zl.bylProboj && ud > zl.udarov && (ud >> 3) > (zl.udarov >> 3)) ton(K.ton.napor[0] * Math.pow(2, (ud >> 3) / 6), K.ton.napor[1]); zl.udarov = ud;
      zamF = !zl.bylProboj && t >= zl.t + zl.tF ? cl((t - zl.t - zl.tF) / zl.zam) : 0;
      if (!zl.bylProboj && t >= zl.tB) { zl.bylProboj = 1; S.faza = 'uhod'; akkord(K.ton.proboj); try { c.drozh && c.drozh([40, 30, 90]); } catch (_) {} }
      if (zl.bylProboj) { const e = eo((t - zl.tB) / Z.kamera_s); S.cam = S.cam1 * e; S.z = lerp(1, Z.kamera_z, e); }
      if (S.faza === 'uhod' && S.zov.tLit && t >= S.zov.tLit + .35) { S.faza = 'zovyot'; S.tFaza = t; } }
    if (S.faza === 'zovyot' && K.sam_s > 0 && t - S.tFaza > K.sam_s) vojti(t, 'sam');
    ya.r += (ya.rT - ya.r) * cl(dt * 16); ya.tolch *= Math.pow(.0009, dt);
    const zhd = S.faza === 'zhdyot', zar = S.faza === 'kopit' ? S.voshlo / 80 : 1, pz = ((t - S.tZhd) % K.zhdyot.dyh_s) / K.zhdyot.dyh_s, Lg = zhd && !S.zh ? ryvok(pz) : 0, dyh = .5 + .5 * Math.sin((t - S.tZhd) * 6.283 / K.zhdyot.dyh_s), uV = S.tV ? eo((t - S.tV) / K.vhod_s) : 0, pb = zl && zl.bylProboj ? t - zl.tB : -1, z = S.z, cam = S.cam;
    // гонцы: в ожидании искры срываются с Ядра, долетают до оболочки, она отвечает, и возвращаются
    const kas = S.kas; kas.length = 0; let kasMax = 0; if (zhd && !S.zh) for (let j = 0; j < K.zhdyot.gontsov; j++) { const q = (pz - .16 - j * .04) / .74; if (q <= 0 || q >= 1) continue; const h = Math.pow(Math.sin(q * Math.PI), .7), x = ya.x + (j - (K.zhdyot.gontsov - 1) / 2) * W * .24 * Math.sin(q * Math.PI * .5 + .25), a = Math.pow(Math.sin(q * Math.PI), 8); kas.push({ x, h, a }); if (a > kasMax) kasMax = a; }
    const ix = zl ? zl.ix : W / 2, B = Z.progib_px * (E + .16 * zamF) * (1 + (pb < 0 && E > 0 && !zamF ? .05 * Math.sin(t * 80) : 0)), shB = W * Z.progib_shir_W;
    const yK = x => { let y = ob.y0 + ob.sag * ((x - W / 2) / (W / 2)) ** 2 - B * Math.exp(-(((x - ix) / shB) ** 2)); for (const k of kas) y -= O.otvet_px * k.a * Math.exp(-(((x - k.x) / 46) ** 2)); return y; };
    // — рисунок: мир (с камерой) —
    g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.setTransform(D * z, 0, 0, D * z, D * (W / 2) * (1 - z), D * cam * z);
    const vx0 = W / 2 - W / (2 * z) - 30, vx1 = W / 2 + W / (2 * z) + 30, vy0 = -cam - 30, vy1 = H / z - cam + 30, aV = 1 - uV, poyav = S.faza === 'kopit' && !S.srazu ? cl(t / K.gasnet_s) : 1;
    // тёплый свет за оболочкой: цель и направление; бьётся, когда её касаются
    const zv = S.zov, aT = (.2 + .16 * zar + .4 * kasMax + .3 * E + .25 * zamF) * poyav;
    if (pb < .25) { const k = pb < 0 ? 1 : 1 - pb / .25, yv = ob.y0 - Z.progib_px * 1.2 - H * .3, gr = g.createLinearGradient(0, yv, 0, ob.y0 + ob.sag); gr.addColorStop(0, rgba(C.tyoplyj, 0)); gr.addColorStop(.6, rgba(C.tyoplyj, cl(aT * .5 * k))); gr.addColorStop(1, rgba(C.tyoplyj, cl(aT * k))); g.fillStyle = gr; g.beginPath(); g.moveTo(vx0, yv); g.lineTo(vx0, yK(vx0)); for (let x = vx0 + 12; x < vx1; x += 12) g.lineTo(x, yK(x)); g.lineTo(vx1, yK(vx1)); g.lineTo(vx1, yv); g.closePath(); g.fill(); }
    if (!S.tV || uV < 1) mg(SP.t, zv.x, zv.wy, zv.s * 16, (zv.tLit ? .3 : .2 + .1 * cl(pb)) * aV * poyav);
    // дальние поля; зажжённые моей искрой остаются с голубым отсветом
    for (const f of S.far) { if (f.wy + f.kh < vy0 || f.wy - f.kh > vy1 || f.x + f.kw < vx0 || f.x - f.kw > vx1) continue; const lit = f.tLit && t >= f.tLit ? cl((t - f.tLit) / .35) : 0, pop = lit > 0 && lit < 1 ? 1 + .4 * (1 - lit) : 1, a = lerp(K.dal.tusklo * (pb < 0 ? .7 : 1 + 2.4 * Math.exp(-pb / .6)), (f.sl ? .88 : .6) + .12 * Math.sin(t * 1.7 + f.i * 2.4), lit) * aV * poyav; if (a <= .004) continue;
      if (lit > 0) mg(SP.m, f.x, f.wy, f.rr * 1.9, .3 * lit * aV); g.globalAlpha = a; g.drawImage(f.k, f.x - f.kw * pop / 2, f.wy - f.kh * pop / 2, f.kw * pop, f.kh * pop); if (lit > 0 && lit < 1) og(f.x, f.wy, f.rr * (1.6 - lit), (1 - lit) * .8 * aV); }
    if (!S.tV) { if (zv.tLit) { const u = ((t - zv.tLit) % K.dal.zov_bienie_s) / K.dal.zov_bienie_s, b = Math.max(Math.exp(-u * 9), .7 * Math.exp(-Math.abs(u - .22) * 14)), vs = cl((t - zv.tLit) / .4); og(zv.x, zv.wy, zv.s * 9.5 * (1 + .16 * b), (.42 + .4 * b) * vs, 1); pole(g, zv.f, zv.x, zv.wy, zv.s * (1 + .05 * b), vs, 0, 1.15); if (S.faza === 'zovyot') { const I = K.dal.iskra, tt = t - Math.max(S.tFaza, S.tKas || 0) - I.pervaya_s; if (tt >= 0) { const u = (tt % I.kazhdye_s) / I.let_s; if (u < 1) { const e = u * u * (3 - 2 * u); og(zv.x, zv.wy + H * I.otkuda_H * (1 - e), zv.s * I.r, .95 * (1 - .4 * e), 1); } } } /* тишина: тёплая искра снизу летит в зовущее поле и показывает, куда коснуться */ } else if (pb >= 0) pole(g, zv.f, zv.x, zv.wy, zv.s, K.dal.tusklo * 1.4, 0, 1.15); }
    // оболочка: толстое тёмное тело, светлая нижняя кромка, тёплая кромка сверху. После разлома расходится от пролома и тает.
    const aO = poyav * (pb >= 0 ? cl(1 - pb / O.gasnet_s) : 1) * aV; if (aO > .004) { const dyra = pb >= 0 ? 24 + pb * 1500 : 0, tl = O.tolshch_px, kus = dyra ? [[vx0, ix - dyra], [ix + dyra, vx1]] : [[vx0, vx1]]; g.lineCap = 'butt'; g.lineJoin = 'round';
      const sloi = [[tl, -tl / 2 - 2, rgba([8, 16, 40], aO)], [tl - 8, -tl / 2 - 2, rgba(C.obol, (.5 + .3 * zar) * aO)], [5, -tl - 2, rgba(C.tyoplyj, cl((.4 + aT) * aO))], [tl * .4, -tl * .2, rgba(C.moj, cl((.16 + .22 * zar + .3 * E + .25 * kasMax) * aO))], [3.5 + 3 * E, 0, rgba(C.svet, cl((.45 + .4 * zar + .2 * dyh * (zhd ? 1 : 0)) * aO))]];
      for (const [lw, dy, st] of sloi) { g.strokeStyle = st; g.lineWidth = lw; g.beginPath(); for (const [x0, x1] of kus) { if (x1 <= x0) continue; g.moveTo(x0, yK(x0) + dy); for (let x = x0 + 12; x < x1; x += 12) g.lineTo(x, yK(x) + dy); g.lineTo(x1, yK(x1) + dy); } g.stroke(); }
      for (const k of kas) { mg(SP.t, k.x, yK(k.x) - tl - 14, 54, k.a * .9 * aO); mg(SP.s, k.x, yK(k.x), 26, k.a * aO); }
      if (zl && E > 0 && pb < .35) { const k = pb >= 0 ? 1 - pb / .35 : 1; mg(SP.s, ix, yK(ix) + 6, (70 + 150 * E + 120 * zamF), (.35 + .45 * E + .2 * zamF) * k); if (zamF) og(ix, yK(ix), 60 + 120 * zamF, zamF); } }
    // поле последнего боя гаснет; остаётся моё Ядро
    if (S.faza === 'kopit' && !S.srazu) { const a = 1 - cl(t / K.gasnet_s); if (a > 0) { const d = S.polya[79].doma; for (let i = 0; i < d.length; i++) { const p = d[i]; if (p.y === K.pole.yadro_y && p.x === 0) continue; pl(g, W / 2 + p.x * m, H / 2 - p.y * m, p.r * m * (1 - .25 * (1 - a)), 1, a); } g.globalAlpha = 1; } }
    // победы: поле боя встаёт на своё место, становится моим, сжимается в искру и входит в Ядро
    if (S.faza === 'kopit') for (let i = S.voshlo; i < 80; i++) { const q = S.minis[i]; if (t < q.tS) break; const u = (t - q.tS) / q.L, uG = eo(u / .3), uW = cl((u - .22) / .22), uC = ei((u - .56) / .44), bx = lerp(q.sx, q.hx, uG), by = lerp(q.sy, q.hy, uG), x = lerp(bx, ya.x, uC), y = lerp(by, ya.y - ya.r * .5, uC), s = q.s * (.8 + .2 * eo(u / .2)) * (1 - .93 * uC) * (1 + .14 * Math.sin(uW * Math.PI));
      if (q.strazh) mg(SP.m, x, y, q.s * 11 * (1 - .7 * uC), .32 * cl(u / .2)); if (uC > 0) og(x, y, q.s * (q.strazh ? 8 : 6) * (1 - .6 * uC), .7 * uC); pole(g, q.f, x, y, s, cl(u / .1) * (1 - .55 * uC), uW, q.kr); if (uC > .3) og(x, y, (q.strazh ? 40 : 15) * (.6 + uC), uC); }
    // прицел: мягкий сплошной сужающийся клин, как в бою
    if (S.zh && S.zh.sila > 6) { const zh = S.zh, dl = Math.min(zh.sila * K.zhest.klin_k, 560), px = -zh.ay, py = zh.ax, b = ya.r * .5, gr = g.createLinearGradient(ya.x, ya.y, ya.x + zh.ax * dl, ya.y + zh.ay * dl), ok = zh.goden ? 1 : .45; gr.addColorStop(0, rgba(C.svet, .7 * ok)); gr.addColorStop(1, rgba(C.moj, 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(ya.x + px * b, ya.y + py * b); g.lineTo(ya.x + zh.ax * dl, ya.y + zh.ay * dl); g.lineTo(ya.x - px * b, ya.y - py * b); g.closePath(); g.fill(); }
    // моё Ядро: живое (внутри ходит свет), в ожидании рвётся вверх и пружинит назад; после залпа остаётся
    if (ya.y - ya.r * 2.6 < vy1) { const vz = t - ya.vzdrog < .4 ? Math.sin((t - ya.vzdrog) * 70) * 8 * (1 - (t - ya.vzdrog) / .4) : 0, dr = zhd ? K.zhdyot.drozh_px * (1 + (S.zh ? S.zh.sila / 40 : 0)) : 0, nat = S.zh ? cl(S.zh.sila / 160) : 0, str = ya.tStr ? cl(1 - (t - ya.tStr) / .5) : 0, vyl = zl && pb < 0 ? .5 + .5 * Math.sin(t * 46) : 0;
      const x = ya.x + vz + (S.R() - .5) * 2 * dr, y = ya.y - ya.r * K.zhdyot.ryvok * Lg + (S.R() - .5) * 2 * dr + (S.zh ? S.zh.ty : 0) - 5 * vyl, r = ya.r + ya.tolch + (zhd ? ya.r * .02 * dyh : 0), kx = 1 - .05 * Lg + .07 * nat, ky = 1 + .1 * Lg - .09 * nat, svz = cl(.25 + .6 * zar + .3 * str);
      mg(SP.m, x, y, r * (2.1 + .35 * zar + .5 * str), .34 + .3 * zar + (zhd ? .12 * dyh : 0) + .3 * str);
      g.save(); g.translate(x, y); g.scale(kx, ky); g.globalAlpha = 1; g.fillStyle = '#061426'; g.beginPath(); g.arc(0, 0, r * .97, 0, 7); g.fill();
      let gr = g.createRadialGradient(0, r * .15, 0, 0, 0, r); gr.addColorStop(0, rgba(C.svet, .1 + .3 * svz)); gr.addColorStop(.6, rgba(C.moj, .3 + .25 * svz)); gr.addColorStop(.93, rgba(C.moj, .95)); gr.addColorStop(1, rgba(C.moj, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      for (let j = 0; j < 6; j++) { const w = (.45 + .16 * j) * (j % 2 ? 1 : -1) * (1 + 2.5 * nat + (zl && pb < 0 ? 3 : 0)), ug = t * w + j * 1.9, ds = r * (.2 + .075 * j) * (1 + .08 * Math.sin(t * 1.3 + j)); mg(SP.s, Math.cos(ug) * ds, Math.sin(ug) * ds * .9 - r * .12 * Lg, r * (.5 - .045 * j), (.16 + .26 * svz) * (j % 3 ? 1 : .7)); }
      g.globalAlpha = 1; g.strokeStyle = rgba(C.svet, .92); g.lineWidth = Math.max(2, r * .03); g.beginPath(); g.arc(0, 0, r * .955, 0, 7); g.stroke();
      const ch = S.faza === 'kopit' ? S.voshlo : 80, aCh = S.faza === 'kopit' || zhd ? 1 : zl ? cl(1 - (t - zl.t) / .28) : 0; if (ch > 0 && aCh > .01) { g.globalAlpha = aCh; g.fillStyle = '#fff'; g.font = `700 ${Math.round(Math.max(18, r * .5))}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(ch), 0, r * .04); }
      g.restore(); g.globalAlpha = 1;
      // подсказка жеста: тишина K.zhdyot.podskazka.cherez_s или первое неверное касание — кольцо света идёт от Ядра вверх, как в первом входе
      { const Pk = K.zhdyot.podskazka; if (zhd && !S.zh && !S.pods && t - S.tFaza >= Pk.cherez_s) S.pods = t; if (zhd && !S.zh && S.pods) { const u = ((t - S.pods) % Pk.period_s) / Pk.dlit_s; if (u < 1) { const e = eo(Math.max(0, (u - Pk.stoit) / (1 - Pk.stoit))), a = Math.min(1, u / .12) * (1 - Math.pow(u, 4)), ky = y - H * Pk.put_H * e, /* кольцо встаёт на Ядро, где ложится палец, и уходит вверх */ kr = lerp(Pk.r0_px, Pk.r1_px, e); g.globalAlpha = a; g.strokeStyle = rgba(C.svet, .95); g.lineWidth = Pk.tolsh_px; g.beginPath(); g.arc(x, ky, kr, 0, 7); g.stroke(); g.globalAlpha = a * .5; og(x, ky, kr * .9, .5); g.globalAlpha = 1; } } }
      for (const k of kas) { const gy = lerp(y - r * .9, yK(k.x) + 6, k.h); og(lerp(x, k.x, k.h), gy, 9 + 7 * k.a, .55 + .45 * k.h); } }
    // искры залпа: закрученными дугами к оболочке, копятся на ней, после разлома летят каждая к своему полю
    if (zl) { g.lineCap = 'round'; const kz = 1 / Math.pow(z, .55), tch = (q, u) => { const hy = yK(q.hx), mx = (q.x0 + q.hx) / 2 + q.zav, my = (q.y0 + hy) / 2, v = 1 - u; return [v * v * q.x0 + 2 * v * u * mx + u * u * q.hx, v * v * q.y0 + 2 * v * u * my + u * u * hy]; };
      for (const q of zl.isk) { if (tw < q.tL) continue; if (tw < q.tHit) { const u = (tw - q.tL) / (q.tHit - q.tL), [x, y] = tch(q, u), [bx, by] = tch(q, Math.max(0, u - .16)), dl = Math.hypot(x - bx, y - by) || 1, nx = -(y - by) / dl * 6.5, ny = (x - bx) / dl * 6.5, gr = g.createLinearGradient(x, y, bx, by); gr.addColorStop(0, rgba(q.posl ? C.tyoplyj : C.svet, .85)); gr.addColorStop(1, rgba(q.posl ? C.tyoplyj : C.moj, 0)); g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.moveTo(x + nx, y + ny); g.lineTo(bx, by); g.lineTo(x - nx, y - ny); g.closePath(); g.fill(); og(x, y, q.posl ? 24 : 17, 1, q.posl); }
        else if (!zl.bylProboj || tw < q.tGo) og(q.hx + (zamF ? 0 : (S.R() - .5) * 5), yK(q.hx) + 5, 15 + 7 * zamF, .95, q.posl);
        else if (tw < q.tGo + q.dur) { const u = (tw - q.tGo) / q.dur, e = eo(u), x = lerp(q.hx, q.tx, e) + Math.sin(u * Math.PI) * q.izg * (1 - u), y = lerp(ob.y0, q.twy, e); og(x, y, (q.posl ? 26 : 16 - 6 * u) * kz, 1, q.posl); } } }
    // — рисунок: экран (без камеры) —
    g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1;
    if (zamF) { g.fillStyle = rgba(C.svet, .1 * zamF); g.fillRect(0, 0, W, H); }
    if (pb >= 0) { const u = pb / Z.vspyshka_s; if (u < 1) { const fx = ekrX(ix), fy = ekrY(ob.y0), r = lerp(90, H * Z.vspyshka_r_H, eo(u)), gr = g.createRadialGradient(fx, fy, 0, fx, fy, r); gr.addColorStop(0, rgba([225, 248, 255], Z.vspyshka_yarko * Math.pow(1 - u, 3))); gr.addColorStop(.45, rgba(C.moj, .3 * Math.pow(1 - u, 2))); gr.addColorStop(.74, rgba(C.moj, .22 * (1 - u))); gr.addColorStop(.86, rgba(C.svet, .6 * (1 - u))); gr.addColorStop(.93, rgba(C.moj, .18 * (1 - u))); gr.addColorStop(1, rgba(C.moj, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); if (u < .2 && Z.vspyshka_zaliv > 0) { /* свет растёт от точки удара; заливка всего экрана выключена числом: светлый кадр во весь экран мешал (слепые судьи 24.12) */ g.fillStyle = `rgba(150,226,255,${Z.vspyshka_zaliv * (1 - u / .2)})`; g.fillRect(0, 0, W, H); } } }
    // итог похода одной строкой над своим Ядром, пока зовёт дальнее поле: после сцены видно, что поход пройден
    if (S.faza === 'zovyot' || S.tV) { const I = K.itog; if (!S.tItog) S.tItog = t; const a = cl((t - S.tItog - I.cherez_s) / I.poyav_s) * (1 - uV); if (a > .01) { g.globalAlpha = a; g.fillStyle = rgba(C.svet, 1); g.font = `600 ${I.razmer_px}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(c.en ? I.en : I.ru, ekrX(S.ya.x), ekrY(S.ya.y) - S.ya.r * S.z - I.nad_px); g.globalAlpha = 1; } }
    // вход в зовущее поле
    if (S.tV) { const zx = ekrX(zv.x), zy = ekrY(zv.wy), x = lerp(zx, W / 2, uV), y = lerp(zy, H / 2, uV), s = lerp(zv.s * z, m, uV), r = lerp(zv.s * 10, H * .9, uV); g.fillStyle = `rgba(4,6,12,${uV})`; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(C.tyoplyj, .75 * (1 - uV))); gr.addColorStop(1, rgba(C.tyoplyj, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); pole(g, zv.f, x, y, s, 1, 0); if (uV >= 1 && t - S.tV > K.vhod_s + .25) { S.faza = 'konec'; cancelAnimationFrame(raf); raf = 0; } }
    g.globalAlpha = 1; if (c.ves) { c.ves.n++; c.ves.ms += performance.now() - v0; }
  }

  function vojti(t, kak) { if (S.tV) return; S.tV = t; S.faza = 'vhod'; S.konec = kak; akkord(K.ton.vhod); try { c.konec && c.konec(kak, { x: ekrX(S.zov.x), y: ekrY(S.zov.wy) }); } catch (_) {} }
  const tNow = () => (performance.now() - T0) / 1000, gde = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  function vniz(e) { if (!S) return; const [x, y] = gde(e), t = tNow(); if (S.faza === 'zhdyot') { if (Math.hypot(x - S.ya.x, y - S.ya.y) <= S.ya.r * 1.25 + 18) { S.zh = { x0: x, y0: y, ax: 0, ay: -1, sila: 0, goden: 0, ty: 0 }; try { el.setPointerCapture(e.pointerId); } catch (_) {} } else { S.ya.vzdrog = t; S.mimo = (S.mimo || 0) + 1; if (!S.pods) S.pods = t; ton(K.ton.slabo[0], K.ton.slabo[1]); /* касание мимо Ядра: Ядро вздрагивает и показывает жест, тишины в ответ нет */ } } else if (S.faza === 'zovyot') { const zv = S.zov; if (Math.hypot(x - ekrX(zv.x), y - ekrY(zv.wy)) < zv.s * S.z * 9 + 24) vojti(t, 'kasanie'); else { zv.tLit = t - .001; S.tKas = t; S.zv2 = { x0: x, y0: y }; try { el.setPointerCapture(e.pointerId); } catch (_) {} } } e.preventDefault(); }
  function dvig(e) { if (!S || !S.zh) return; const [x, y] = gde(e), z = S.zh; let dx = x - z.x0, dy = y - z.y0; const sila = Math.hypot(dx, dy); if (sila < 1) return; if (dy > 0) { dx = -dx; dy = -dy; } z.ax = dx / sila; z.ay = dy / sila; z.sila = sila; z.goden = sila >= K.zhest.min_px && Math.abs(Math.atan2(z.ax, -z.ay)) <= K.zhest.ugol_grad * Math.PI / 180 ? 1 : 0; z.ty = Math.min(18, sila * .1) * (y > z.y0 ? 1 : -1); e.preventDefault(); }
  function vverh(e) { if (S && S.zv2) { const [x, y] = gde(e), dx = x - S.zv2.x0, dy = y - S.zv2.y0, l = Math.hypot(dx, dy); S.zv2 = null; if (S.faza === 'zovyot' && dy < 0 && l >= K.zhest.min_px && Math.abs(Math.atan2(dx, -dy)) <= K.zhest.ugol_grad * Math.PI / 180) vojti(tNow(), 'zhest'); /* жест вверх, которому только что научил залп, тоже ведёт в зовущее поле */ return; } if (!S || !S.zh) return; const z = S.zh, t = tNow(); S.zh = null; if (z.goden) zalp(t, z.ax, z.ay, Math.round(z.sila)); else { S.ya.vzdrog = t; S.slabo++; S.tZhd = t; if (!S.pods) S.pods = t; ton(K.ton.slabo[0], K.ton.slabo[1]); } }

  return {
    pokazat(sost) { if (!el.parentNode) (c.kuda || document.body).appendChild(el); sobrat(sost || {}); T0 = performance.now(); tKadr = -1; el.addEventListener('pointerdown', vniz); el.addEventListener('pointermove', dvig); el.addEventListener('pointerup', vverh); el.addEventListener('pointercancel', vverh); cancelAnimationFrame(raf); raf = requestAnimationFrame(kadr); },
    zakryt() { cancelAnimationFrame(raf); raf = 0; el.removeEventListener('pointerdown', vniz); el.removeEventListener('pointermove', dvig); el.removeEventListener('pointerup', vverh); el.removeEventListener('pointercancel', vverh); el.remove(); S = null; },
    sost() { return S ? { faza: S.faza, voshlo: S.voshlo, vypushcheno: S.vypushcheno, zazhzheno: S.zazhzheno, dalnih: S.far.length, itog: !!S.tItog, slabo: S.slabo, mimo: S.mimo || 0, podskazka: !!S.pods, konec: S.konec, yadro: { x: ekrX(S.ya.x), y: ekrY(S.ya.y), r: S.ya.r * S.z }, zov: { x: ekrX(S.zov.x), y: ekrY(S.zov.wy) }, kraj: ekrY(S.ob.y0), razlom: S.zl ? +(S.zl.tB).toFixed(2) : null, t: +tNow().toFixed(2) } : null; }
  };
}
