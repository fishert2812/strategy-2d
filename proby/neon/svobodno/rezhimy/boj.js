// Правила проб «Разные типы игры» без экрана: поле, рост, залп, полёт, захват, ум компьютера. Числа — rezhimy.json.
// Владелец: 0 ничья, 1 игрок (внизу), 2 соперник (вверху). Правила одни для обеих сторон. Автонаводки нет: искра летит прямо и входит в первую планету на пути.
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const mezh = (a, b, k) => a + (b - a) * k, zazhat = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), dal = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function novyj(K, r_, seed, sila = 0.3, sled = 0, pervyj = false) {
  const r = rng(seed), P = K.pole, pl = [], S = { K, R: r_, r, t: 0, sila, pl, iskry: [], sob: [], itog: 0, nomer: 1, botT: K.bot.start_s, zamahi: [], luch: { 1: 0, 2: 0 } };
  const post = (x, y, tip, vlad, n, q) => pl.push({ id: pl.length, x, y, tip, vlad, n, r: tip === 'hq' ? K.yadro.r : mezh(...K.planeta.r, q), rost: tip === 'hq' ? K.yadro.rost_r?.[r_] ?? K.yadro.rost : mezh(...K.planeta.rost, q), potolok: tip === 'hq' ? K.yadro.potolok : K.planeta.potolok, zar: 0, och: [], udar: 0, zamah: 0, q });
  const yad = K.yadro.start_r?.[r_] ?? K.yadro.start; post(0, -P.hq_y, 'hq', 1, yad, 1); post(0, P.hq_y, 'hq', 2, yad, 1);
  const par = P.par[0] + Math.floor(r() * (P.par[1] - P.par[0] + 1)), centr = r_ === 'sverhnovaya' ? K.sverhnovaya.svobodno : 0;
  const mesto = (x, y) => pl.every(d => Math.hypot(d.x - x, d.y - y) >= P.mezhdu) && Math.hypot(2 * x, 2 * y) >= P.mezhdu && Math.hypot(x, y) >= centr;
  if (pervyj && r_ === 'brosok') { const F = K.brosok.pervoe; for (const [x, y, n] of F.pl) { post(x, y, 'pl', 0, n, 0.5); if (x || y) post(-x, -y, 'pl', 0, n, 0.5); } S.botT = F.start_s; S.sila = F.sila; S.bronYa = F.bronya; S.mir_s = F.mir_s; S.medl = F.medl; pl[1].rost *= F.rost_sopernika; if (F.yadro_sopernika) pl[1].n = F.yadro_sopernika; return S; } // первый бой: поле расставлено рукой, дорога к стене и от стены к Ядру свободна
  for (let i = 0, p = 0; i < par && p < 600; p++) { const x = (r() * 2 - 1) * P.kraj_x, y = -(P.niz_y[0] + r() * (P.niz_y[1] - P.niz_y[0])); if (!mesto(x, y)) continue; const q = r(), n = Math.round(mezh(...P.nichyi, r())); post(x, y, 'pl', 0, n, q); post(-x, -y, 'pl', 0, n, q); i++; }
  if (!centr && r() < 0.5 && mesto(0, 1e-9 + P.mezhdu / 2) !== null && pl.every(d => Math.hypot(d.x, d.y) >= P.mezhdu)) post(0, 0, 'pl', 0, 14, 1);
  if (r_ === 'sverhnovaya') S.zv = { x: 0, y: 0, m: 0, q: 0, gaz: -1, r: K.sverhnovaya.r[0], och: null };
  const med = K[r_]?.medl; if (med) S.medl = mezh(...med, zazhat(sila / K.podstrojka.start, 0, 1)); // слабый соперник ходит реже: новичок успевает увидеть ответ
  if (r_ === 'roj') S.ruki = { 1: ruka(), 2: ruka() };
  if (r_ === 'brosok' && K.brosok.shchit && !otStoroni(S, pl[0], pl[1]) && sled < 400) return novyj(K, r_, (seed + 7919) >>> 0, sila, sled + 1); // от своего Ядра всегда есть чистый отскок в чужое
  return S;
}
const ruka = () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, n: 0, plod: 0 });

export const szhatie = S => { const Z = S.K.szhatie; return zazhat((S.t - Z.s) / Z.za_s); };
// «Бросок» и «Сверхновая»: одна искра снимает единицу всегда, крепость Ядра — только его число и рост (АРИЗ design/rezhimy_2212/ariz_edinica_2312.md).
export const bronya = (S, d) => d.tip === 'hq' && (S.bronYa ?? S.K.yadro.bronya_r[S.R]) !== 1 ? mezh(S.bronYa ?? S.K.yadro.bronya_r[S.R] ?? S.K.yadro.bronya, S.K.szhatie.bronya, szhatie(S)) : 1;
export const zaryad = (S, d) => zazhat(1 - (d.zar - S.t) / S.K.zalp.zaryad_s); // 0 — только что выстрелила, 1 — заряжена
export const vZalpe = (S, d) => Math.floor((d.n - d.och.reduce((s, z) => s + z.ost, 0)) * S.K.zalp.dolya * zaryad(S, d)); // незаряженная бросает сразу, но слабее — как в походе
export const gotova = (S, d) => S.t >= d.zar && !d.och.length; // полный залп; компьютер ждёт его

// Залп планеты: dolya гарнизона по направлению (ux, uy). o: скорость, ширина веера, вес искры.
export function zalp(S, id, ux, uy, o = {}) {
  const d = S.pl[id], Z = S.K.zalp, k = vZalpe(S, d); if (S.itog || !d.vlad || k < 1) return 0; const L = Math.hypot(ux, uy) || 1;
  const z = { nomer: S.nomer++, vlad: d.vlad, ux: ux / L, uy: uy / L, ost: k, k, t: 0, shag: Z.za_s / k, sk: o.sk ?? Z.skor, shir: o.shir ?? Z.shir, ves: o.ves ?? 1, sila: o.sila ?? 0, mimo: o.mimo, gorst: o.gorst, zv: S.zv ? gotovaZv(S) && cvetZv(S) === d.vlad : false };
  d.och.push(z); d.zar = S.t + Z.zaryad_s; S.sob.push({ tip: 'zalp', id, vlad: d.vlad, k, ux: z.ux, uy: z.uy, sila: z.sila, nomer: z.nomer, x: d.x, y: d.y, mimo: z.mimo, gorst: !!z.gorst }); return k;
}
const iskra = (S, z, x, y, r = 0) => { const a = (S.r() + S.r() - 1) * z.shir * 1.6, c = Math.cos(a), s = Math.sin(a), b = (S.r() * 2 - 1) * r, sk = z.sk * (0.95 + S.r() * 0.1), ux = z.ux * c - z.uy * s, uy = z.uy * c + z.ux * s; return { id: S.nomer++, z: z.nomer, vlad: z.vlad, x: x - uy * b, y: y + ux * b, vx: ux * sk, vy: uy * sk, ves: z.ves, sila: z.sila, iz: z.iz, zv: z.zv, mimo: z.mimo, gorst: z.gorst, otsk: 0, put: 0 }; };

// «Бросок»: Ядро закрыто щитом, его берут только искры, отбитые от стены.
export const cherezStenu = (S, d) => S.R === 'brosok' && d.tip === 'hq' && S.K.brosok.shchit;
export const radius = (S, d) => d.r * (cherezStenu(S, d) ? S.K.brosok.shchit_r : 1); // чужая искра бьёт в щит там, где он нарисован
// Искра вошла в планету: своя прибавляет, чужая бьёт (Ядро держит броню). Залп взял планету — proshivka искр остаются, остальные летят дальше по прямой.
function voshla(S, w, d) {
  if (d.vlad === w.vlad) { if (d.vzyal === w.z && d.n >= S.K.zalp.proshivka && S.t - d.vzT < 1.2) { w.skvoz = d.id; return false; } d.n += 1; /* закон похода: сама растёт до предела, свои искры поднимают выше и не пропадают */ S.sob.push({ tip: 'svoj', id: d.id, x: w.x, y: w.y, vlad: w.vlad, vz: w.izZv, z: w.z }); return true; }
  if (cherezStenu(S, d) && !w.otsk) { S.sob.push({ tip: 'shchit', id: d.id, x: w.x, y: w.y, vlad: w.vlad }); return true; }
  d.n -= w.ves / (w.izZv && d.tip === 'hq' ? Math.min(S.K.sverhnovaya.bronya, bronya(S, d)) : bronya(S, d)); d.udar = 0.25; S.sob.push({ tip: 'udar', id: d.id, x: w.x, y: w.y, vlad: w.vlad, ves: w.ves, vx: w.vx, vy: w.vy, vz: w.izZv, z: w.z });
  if (d.n < 1 - 1e-6) { /* ноль значит одно во всех играх: обнулил планету — она твоя */ const byl = d.vlad; d.vlad = w.vlad; d.n = 1; d.och = []; d.zar = S.t + 0.4; d.zamah = 0; d.vzyal = w.z; d.vzT = S.t; S.sob.push({ tip: 'zahvat', id: d.id, vlad: w.vlad, byl, x: w.x, y: w.y, hq: d.tip === 'hq' }); if (d.tip === 'hq') { S.itog = w.vlad; S.sob.push({ tip: 'konec', kto: w.vlad }); } }
  return true;
}

export function shag(S, dt) {
  if (S.itog) return; const K = S.K, P = K.pole, Z = K.zalp; S.t += dt;
  for (const d of S.pl) { if (d.vlad && d.n < d.potolok) d.n = Math.min(d.potolok, d.n + d.rost * dt * (d.tip === 'hq' ? 1 - szhatie(S) : 1)); d.udar = Math.max(0, d.udar - dt); d.zamah = Math.max(0, d.zamah - dt);
    const z = d.och[0]; if (z) { z.t -= dt; while (z.t <= 0 && z.ost > 0 && d.n >= 1) { z.t += z.shag; z.ost--; d.n--; const w = iskra(S, z, d.x, d.y, 0.22); w.iz = d.id; S.iskry.push(w); } if (z.ost <= 0 || d.n < 1) d.och.shift(); } }
  if (S.ruki) rojShag(S, dt); if (S.zv) zvShag(S, dt);
  for (let j = 0, N = S.iskry.length, ob = (S.takt = (S.takt || 0) + 1) % 2; j < N; j++) { const w = S.iskry[ob ? N - 1 - j : j]; if (w.net || S.itog) continue; if (w.roj) continue;
    if (w.dom != null) { const d = S.pl[w.dom], L = dal(w, d) || 1; if (d.vlad !== w.vlad) { w.dom = blizhSvoya(S, w); if (w.dom == null) w.net = true; continue; } w.vx += ((d.x - w.x) / L * 9 - w.vx) * Math.min(1, dt * 6); w.vy += ((d.y - w.y) / L * 9 - w.vy) * Math.min(1, dt * 6); }
    w.x += w.vx * dt; w.y += w.vy * dt; w.put += Math.hypot(w.vx, w.vy) * dt;
    if (w.gorst) { const h = w.gorst, c = S.pl[h.id]; if (c.vlad !== w.vlad) w.gorst = null; else if (dal(w, c) < 0.4) { const l = Math.hypot(h.ux, h.uy) || 1, v = iskra(S, { ux: h.ux / l, uy: h.uy / l, shir: h.shir, sk: h.sk }, c.x, c.y, 0.3); Object.assign(w, { x: v.x, y: v.y, vx: v.vx, vy: v.vy, iz: c.id, vysh: false, gorst: null }); S.sob.push({ tip: 'gorst', id: c.id, vlad: w.vlad }); } } // «Бросок», горсть: искры собранных планет сбегаются в последнюю и летят из неё по руке
    if (Math.abs(w.x) > P.shir / 2) { if (S.R === 'brosok' && w.otsk < 1) { w.otsk++; w.x = Math.sign(w.x) * P.shir - w.x; w.vx = -w.vx * K.brosok.stena; w.vy *= K.brosok.stena; S.sob.push({ tip: 'stena', x: w.x, y: w.y, vlad: w.vlad }); } else { w.net = true; S.sob.push({ tip: 'mimo', x: w.x, y: w.y, vlad: w.vlad }); continue; } }
    if (Math.abs(w.y) > P.vys / 2) { w.net = true; S.sob.push({ tip: 'mimo', x: w.x, y: w.y, vlad: w.vlad }); continue; }
    if (S.zv && S.zv.gaz < 0 && !w.izZv && Math.hypot(w.x, w.y) < S.zv.r && vZvezdu(S, w)) { w.net = true; continue; }
    for (const d of S.pl) { if (d.id === w.skvoz || d.id === w.iz && !w.vysh) { if (d.id === w.iz && dal(w, d) > d.r + 0.05) w.vysh = true; continue; } if (w.mimo && d.vlad === w.vlad && w.mimo.includes(d.id)) continue; /* планеты одного жеста пропускают искры друг друга, как в походе */ if (dal(w, d) >= (d.vlad !== w.vlad ? radius(S, d) : d.r)) continue; if (w.dom != null && d.id !== w.dom && d.vlad === w.vlad) continue; if (S.R === 'roj' && w.dom == null && d.vlad === w.vlad && d.vzyal !== w.z) continue; if (voshla(S, w, d)) w.net = true; break; } }
  S.iskry = S.iskry.filter(w => !w.net); if (!S.itog && !S.bezBota) bot(S, 2, dt);
}
const blizhSvoya = (S, w) => { let b = null, L = 1e9; for (const d of S.pl) if (d.vlad === w.vlad && dal(d, w) < L) { L = dal(d, w); b = d.id; } return b; };

// ── «Рой в ладони» ── рука держит рой: свои планеты рядом отдают ему искры, рой плодится; чужие планеты рядом его едят. Отпустил на ходу — рой летит, отпустил стоя — искры идут домой.
export function derzhi(S, kto, x, y) { const h = S.ruki[kto], P = S.K.pole; if (S.itog) return; if (!h.on) { h.on = true; h.vx = h.vy = 0; h.nomer = S.nomer++; h.plod = 0; S.sob.push({ tip: 'ladon', vlad: kto, x, y }); } h.x = zazhat(x, -P.shir / 2, P.shir / 2); h.y = zazhat(y, -P.vys / 2, P.vys / 2); }
export function pusti(S, kto, vx, vy) { const h = S.ruki[kto], K = S.K.roj; if (!h.on) return 0; h.on = false; const v = Math.hypot(vx, vy), roj = S.iskry.filter(w => w.roj && w.vlad === kto), brosil = v >= K.ruka_min, f = zazhat((v - K.ruka[0]) / (K.ruka[1] - K.ruka[0])), sk = mezh(...K.brosok, f), z = S.nomer++;
  for (const w of roj) { w.roj = false; w.z = z; w.iz = undefined; if (brosil) { const a = Math.atan2(vy, vx) + (S.r() + S.r() - 1) * K.shir * 1.6, s = sk * (0.94 + S.r() * 0.12); w.vx = Math.cos(a) * s; w.vy = Math.sin(a) * s; w.put = 0; } else w.dom = blizhSvoya(S, w); }
  h.n = 0; if (roj.length) S.sob.push({ tip: brosil ? 'roj_brosok' : 'roj_domoj', vlad: kto, x: h.x, y: h.y, k: roj.length, ux: vx / (v || 1), uy: vy / (v || 1), sila: f, nomer: z }); return brosil ? roj.length : 0; }
function rojShag(S, dt) { const K = S.K.roj; for (const kto of [1, 2]) { const h = S.ruki[kto]; const roj = S.iskry.filter(w => w.roj && w.vlad === kto && !w.net); h.n = roj.length; if (!h.on) continue;
  for (const d of S.pl) { const L = dal(d, h); if (d.vlad === kto && L < K.ladon + d.r && d.n > K.ostavit + 1 && h.n < K.maks) { d.tok = (d.tok || 0) + dt * (d.n * K.potok_k + K.potok); while (d.tok >= 1 && d.n > K.ostavit + 1) { d.tok--; d.n--; const a = Math.atan2(h.y - d.y, h.x - d.x) + (S.r() - 0.5) * 1.6; S.iskry.push({ id: S.nomer++, z: h.nomer, vlad: kto, x: d.x + Math.cos(a) * d.r * 0.8, y: d.y + Math.sin(a) * d.r * 0.8, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, ves: 1, sila: 0, otsk: 0, put: 0, roj: true, vr: S.r() }); h.n++; } }
    else if (d.vlad && d.vlad !== kto && roj.length) { const c = roj.filter(w => !w.net && dal(w, d) < d.r + K.kus_r); if (c.length) { d.est = (d.est || 0) + dt * (d.tip === 'hq' ? K.kus_yadra : K.kus); while (d.est >= 1 && c.length) { d.est--; const w = c.splice(Math.floor(S.r() * c.length), 1)[0]; w.net = true; S.sob.push({ tip: 'kus', id: d.id, x: w.x, y: w.y, vlad: d.vlad }); } } } }
  if (h.n >= K.plod_ot && h.n < K.maks) { h.plod += dt * h.n * (h.y * (kto === 1 ? 1 : -1) > 0 ? K.plod : K.plod_doma); while (h.plod >= 1) { h.plod--; const m = roj[Math.floor(S.r() * roj.length)]; if (m) { S.iskry.push({ ...m, id: S.nomer++, vx: m.vx * 0.6 - m.vy * 0.5, vy: m.vy * 0.6 + m.vx * 0.5, vr: S.r() }); h.n++; S.sob.push({ tip: 'plod', vlad: kto, x: m.x, y: m.y, n: h.n }); } } }
  const R = 0.28 + Math.sqrt(h.n) * 0.13; for (const w of roj) { if (w.net) continue; const dx = h.x - w.x, dy = h.y - w.y, L = Math.hypot(dx, dy) || 1e-3, cel = R * (0.35 + 0.65 * Math.sqrt(w.vr)), f = (L - cel) * K.pruzh, v = K.vihr * Math.min(1, 1.6 / (L + 0.6)); w.vx += (dx / L * f - w.vx * K.tren - dy / L * v * 4) * dt; w.vy += (dy / L * f - w.vy * K.tren + dx / L * v * 4) * dt; const s = Math.hypot(w.vx, w.vy), m = K.skor_maks; if (s > m) { w.vx *= m / s; w.vy *= m / s; } w.x += w.vx * dt; w.y += w.vy * dt; } } }

// ── «Сверхновая» ── ничья Звезда в середине: искры обеих сторон кормят её и красят в свой цвет. Полная дрожит; прицельный залп в дрожащую Звезду своего цвета взрывает её: вся масса уходит по прямой залпа.
export const gotovaZv = S => !!S.zv && S.zv.gaz < 0 && S.zv.m >= S.K.sverhnovaya.predel * S.K.sverhnovaya.zapal;
export const cvetZv = S => S.zv.q > 0 ? 1 : S.zv.q < 0 ? 2 : 0;
const skvozZv = (w, r) => { const v = Math.hypot(w.vx, w.vy) || 1; return -(w.x * w.vx + w.y * w.vy) / v > -r && Math.abs(w.x * w.vy - w.y * w.vx) / v < r; };
function zvShag(S, dt) { const V = S.zv, K = S.K.sverhnovaya; if (V.och) { const z = V.och; z.t -= dt; while (z.t <= 0 && z.ost > 0) { z.t += z.shag; z.ost--; const w = iskra(S, z, z.ux * 0.3, z.uy * 0.3, 0.42); w.izZv = true; S.iskry.push(w); } if (z.ost <= 0) V.och = null; }
  if (V.gaz >= 0) { V.gaz -= dt; if (V.gaz <= 0 && K.zhdet && S.iskry.some(w => !w.net && skvozZv(w, K.r[0]))) V.gaz = 1e-6; /* Звезда не возвращается в залп, который уже летит через её место */ if (V.gaz <= 0) { V.gaz = -1; V.m = 0; V.q = 0; S.sob.push({ tip: 'zv_rodilas', x: 0, y: 0 }); } return; }
  const b = gotovaZv(S); V.m = Math.min(K.predel, V.m + K.rost * dt); V.r = mezh(...K.r, V.m / K.predel); if (!b && gotovaZv(S)) S.sob.push({ tip: 'zv_gotova', x: 0, y: 0, vlad: cvetZv(S) }); }
function vZvezdu(S, w) { const V = S.zv, K = S.K.sverhnovaya, zn = w.vlad === 1 ? 1 : -1;
  if (w.zv && gotovaZv(S) && V.q * zn > 0) { const k = Math.floor(V.m), s = Math.hypot(w.vx, w.vy); V.och = { nomer: S.nomer++, vlad: w.vlad, ux: w.vx / s, uy: w.vy / s, ost: k, k, t: 0, shag: K.za_s / k, sk: K.skor, shir: K.shir, ves: 1, sila: 1, zv: false }; V.gaz = K.pauza_s; S.luch[w.vlad]++; S.sob.push({ tip: 'vzryv', x: 0, y: 0, vlad: w.vlad, k, ux: V.och.ux, uy: V.och.uy, nomer: V.och.nomer }); return true; }
  if (K.syta && gotovaZv(S)) return false; // готовая Звезда больше не ест: её не перекрасить горстью, и лишние искры летят дальше
  const b = gotovaZv(S); V.m = Math.min(K.predel, V.m + 1); const q0 = Math.sign(V.q); V.q = zazhat(V.q + zn, -K.zaryad_maks, K.zaryad_maks); S.sob.push({ tip: 'zv_est', x: w.x, y: w.y, vlad: w.vlad, z: w.z }); if (q0 !== Math.sign(V.q) && V.q) S.sob.push({ tip: 'zv_cvet', x: 0, y: 0, vlad: w.vlad }); if (!b && gotovaZv(S)) S.sob.push({ tip: 'zv_gotova', x: 0, y: 0, vlad: cvetZv(S) }); return true; }

// ── Ум компьютера ── видит то же, что игрок. Сила меняет паузу и дрожь руки, правил не меняет.
const krest = (a, b, c) => { const L = dal(a, b) || 1, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, s = (c.x - a.x) * ux + (c.y - a.y) * uy; return s > 0 && s < L ? Math.abs((c.x - a.x) * uy - (c.y - a.y) * ux) : 1e9; }; // как близко прямая a → b проходит к c
export const vidno = (S, a, b, svoiMeshayut = true) => S.pl.every(c => c === a || c === b || !svoiMeshayut && c.vlad === a.vlad || krest(a, b, c) > c.r + 0.12) && !(S.zv && S.zv.gaz < 0 && b !== S.zv && krest(a, b, S.zv) < S.zv.r + 0.1);
// Куда бросить, чтобы попасть в c отскоком: отражение цели за стеной. Обе половины дороги должны быть свободны.
export function otStoroni(S, a, c) { const W = S.K.pole.shir; let b = null, L = 1e9; for (const z of [1, -1]) { const m = { x: z * W - c.x, y: c.y }, k = (z * W / 2 - a.x) / (m.x - a.x || 1e-6), u = { x: z * W / 2, y: a.y + (m.y - a.y) * k }, l = dal(a, m); if (l < L && S.pl.every(q => q === a || q === c || Math.min(krest(a, u, q), krest(u, c, q)) > q.r + 0.12)) { L = l; b = { ...m, u }; } } return b; }
// Свои планеты, по кругу которых прошёл палец: put — точки пути [[x, y], …]. То же правило, что в походе (zalp.js → sbor).
export const naPuti = (pl, put) => { const o = []; for (let i = 1; i < put.length; i++) { const [px, py] = put[i - 1], ax = put[i][0] - px, ay = put[i][1] - py, l2 = ax * ax + ay * ay, tut = []; for (const q of pl) { if (q.vlad !== 1 || o.includes(q)) continue; const f = l2 ? zazhat(((q.x - px) * ax + (q.y - py) * ay) / l2) : 0; if (Math.hypot(px + ax * f - q.x, py + ay * f - q.y) < q.r) tut.push([f, q]); } tut.sort((a, b) => a[0] - b[0]); for (const t of tut) o.push(t[1]); } return o; }; // порядок — как шёл палец, а не как стоят планеты в списке: на быстром жесте один отрезок накрывает сразу несколько
// Дорога броска из d по направлению (ux, uy) для следа на поле: отрезки, в «Броске» с одним отскоком.
export function doroga(S, d, ux, uy, mimo = []) { const P = S.K.pole, L0 = Math.hypot(ux, uy) || 1, o = []; let x = d.x, y = d.y; ux /= L0; uy /= L0;
  for (let i = 0; i < 2; i++) { const sx = ux ? (Math.sign(ux) * P.shir / 2 - x) / ux : 1e9, sy = uy ? (Math.sign(uy) * P.vys / 2 - y) / uy : 1e9; let L = Math.min(sx, sy), c = null;
    for (const q of S.pl) { if (q === d && !i || q.vlad === d.vlad && mimo.includes(q.id)) continue; const s = (q.x - x) * ux + (q.y - y) * uy, p = Math.abs((q.x - x) * uy - (q.y - y) * ux), r = q.vlad === d.vlad ? q.r : radius(S, q); if (s > 0 && p < r && s - Math.sqrt(r * r - p * p) < L) { L = s - Math.sqrt(r * r - p * p); c = q; } }
    o.push({ x, y, x2: x + ux * L, y2: y + uy * L }); if (c || sy < sx || S.R !== 'brosok') break; x += ux * L; y += uy * L; ux = -ux; }
  return o; }
// Окно на стене: отрезок, от которого искра из a придёт в c. Показываем в первых боях, руку не ведём. s — сторона (1 правая, −1 левая).
export function okno(S, a, c, s) { const X = s * S.K.pole.shir / 2, rc = radius(S, c) * 0.9; let y0 = null, y1 = null; for (let y = -S.K.pole.vys / 2; y < S.K.pole.vys / 2; y += 0.1) { const u = { x: X, y }, v = { x: X - (X - a.x) * 3, y: y + (y - a.y) * 3 }; if (krest(u, v, c) < rc && S.pl.every(q => q === a || q === c || krest(a, u, q) > q.r + 0.1 && (krest(u, v, q) > q.r + 0.1 || dal(u, q) > dal(u, c)))) { if (y0 == null) y0 = y; y1 = y; } else if (y0 != null) break; } return y0 == null || y1 - y0 < 0.25 ? null : { x: X, y0, y1 }; }
const letit = (S, d) => { let s = 0; for (const w of S.iskry) { if (w.roj) continue; const v = Math.hypot(w.vx, w.vy) || 1, ax = d.x - w.x, ay = d.y - w.y, p = (ax * w.vx + ay * w.vy) / v; if (w.dom === d.id || p > 0 && p < 7 && Math.abs(ax * w.vy - ay * w.vx) / v < d.r * 0.9) s += (w.vlad === d.vlad ? 1 : -1) * w.ves; } return s; }; // что летит в планету: свои плюс, чужие минус
export const sily = S => { const s = { 1: 0, 2: 0 }; for (const d of S.pl) if (d.vlad) s[d.vlad] += d.n; for (const w of S.iskry) s[w.vlad] += 1; return s; };
export const nuzhno = (S, c, kto, t) => (Math.max(0, c.n) + (c.vlad ? c.rost * t : 0)) * bronya(S, c) + 1 + (c.vlad === kto ? 0 : letit(S, c) * (c.vlad ? 1 : -1) * (c.vlad ? 1 : 1));
export const cena = (S, c, kto) => (c.tip === 'hq' ? 26 : 6 + c.rost * 7) * (c.vlad ? 1.35 : 1);
function bot(S, kto, dt) { const B = S.K.bot, s = sily(S), ved = zazhat((s[3 - kto] - s[kto]) / (s[1] + s[2] + 1), -1, 1); if (S.ruki) return botRoj(S, kto, dt, ved);
  for (const p of S.zamahi) if (p.kto === kto && S.t >= p.t) { p.net = true; const d = S.pl[p.id]; if (d.vlad === kto) strelyaj(S, d, p.cel, S.sila); } S.zamahi = S.zamahi.filter(p => !p.net);
  const T = kto === 2 ? 'botT' : 'botT' + kto; if (S.t < (S[T] ?? B.start_s)) return; S[T] = S.t + mezh(...B.pauza, S.sila) * (0.7 + S.r() * 0.6) * (1 - B.vedet * ved) * (kto === 2 && S.medl || 1); // ведёт человек — компьютер торопится, проигрывает человек — даёт вздохнуть
  for (const x of hod(S, kto)) { x.d.zamah = B.pokaz_s; S.zamahi.push({ kto, id: x.d.id, cel: { x: (x.cel || x.c).x, y: (x.cel || x.c).y }, t: S.t + B.pokaz_s }); S.sob.push({ tip: 'zamah', id: x.d.id, vlad: kto }); } }
const shum = S => S.r() + S.r() + S.r() - 1.5; // дрожь руки: колокол от −1,5 до 1,5
export function strelyaj(S, d, c, sila, drozh = null) { const B = S.K.bot, dr = (drozh ?? mezh(...B.drozh, sila)), a = Math.atan2(c.y - d.y, c.x - d.x), Br = S.K.brosok; if (S.R !== 'brosok') { const q = a + shum(S) * dr; return zalp(S, d.id, Math.cos(q), Math.sin(q)); }
  const f = zazhat(1.15 - dal(d, c) / 12 + (S.r() - 0.5) * 0.5, 0, 1), q = a + shum(S) * dr * (0.6 + f * 1.1); return zalp(S, d.id, Math.cos(q), Math.sin(q), brosokChisla(S.K, f)); } // чем сильнее бросок, тем труднее попасть
export const brosokChisla = (K, f) => ({ sk: mezh(...K.brosok.skor, f), shir: mezh(...K.brosok.shir, f), ves: mezh(...K.brosok.ves, f), sila: f });
// Лучший ход: взять планету одной или несколькими своими, спасти свою, кормить или взорвать Звезду.
// Звезда вот-вот станет чужой пушкой: Ядро не тратит запас, которым переживёт взрыв вместе с залпом чужого Ядра. Слабая рука об этом забывает.
// «Бросок»: пока чужое Ядро может ударить от стены, своё не отдаёт половину, если после этого его погасят (АРИЗ design/rezhimy_2212/ariz_sila_igr_2312.md).
const beregiBrosok = (S, d, kto) => { const b = S.K.bot.beregi_yadro; if (S.R !== 'brosok' || !b || d.tip !== 'hq' || S.r() > mezh(...b, S.sila)) return false; const h = S.pl.find(q => q.tip === 'hq' && q.vlad === 3 - kto); return !!h && d.n - vZalpe(S, d) < vZalpe(S, h) * S.K.bot.beregi_zapas * (1 - zazhat((S.t - S.K.bot.beregi_s[0]) / (S.K.bot.beregi_s[1] - S.K.bot.beregi_s[0]), 0, 1)) + letit(S, d); }; // осторожность тает, иначе двое бережливых не кончают бой
const beregi = (S, d, kto) => { if (beregiBrosok(S, d, kto)) return true; if (!S.zv || d.tip !== 'hq' || S.zv.gaz >= 0 || S.zv.q * (kto === 1 ? 1 : -1) >= 0 || S.r() > 0.4 + S.sila) return false; const h = S.pl.find(q => q.tip === 'hq' && q.vlad === 3 - kto), udar = S.zv.m + (h ? vZalpe(S, h) : 0); return d.n - vZalpe(S, d) < udar + 3; };
export function hod(S, kto) { const B = S.K.bot, Z = S.K.zalp, moi = S.pl.filter(d => d.vlad === kto && gotova(S, d) && vZalpe(S, d) >= 2 && !S.zamahi.some(p => p.id === d.id) && !beregi(S, d, kto)), sv = S.R === 'brosok'; let best = null, bo = 0; const zap = mezh(...B.zapas, S.sila);
  for (const c of S.pl) { const ug = c.vlad === kto ? letit(S, c) : 0; if (c.vlad === kto && c.n + ug > 0.5 || c.tip === 'hq' && c.vlad !== kto && kto === 2 && S.t < S.mir_s) continue; /* первый бой: соперник сперва берёт планеты, в Ядро идёт позже */
    const st = cherezStenu(S, c), vid = moi.filter(d => d !== c && (st ? otStoroni(S, d, c) : vidno(S, d, c, sv))).sort((a, b) => dal(a, c) - dal(b, c)), nab = []; let n = 0; for (const d of vid) { const t = dal(d, c) / Z.skor, nado = c.vlad === kto ? -(c.n + ug) + 2 : nuzhno(S, c, kto, t) * zap; if (n >= nado) break; nab.push({ d, c, cel: st ? otStoroni(S, d, c) : c }); n += vZalpe(S, d) * (sv ? 1.3 : 1); if (n >= nado) { const o = cena(S, c, kto) * (c.vlad === kto ? 1.4 : 1) / (nado + 3 + dal(d, c) * 0.5 + nab.length) * (0.8 + S.r() * 0.4); if (o > bo) { bo = o; best = nab.slice(); } break; } if (nab.length >= 4) break; } }
  if (S.zv && S.zv.gaz < 0) { const zn = kto === 1 ? 1 : -1, c = S.zv; for (const d of moi) { if (!vidno(S, d, c, false)) continue; const L = dal(d, c) || 1, ux = (c.x - d.x) / L, uy = (c.y - d.y) / L; let o = 0; if (gotovaZv(S) && c.q * zn > 0) { const v = { x: ux * 12, y: uy * 12 }, p = S.pl.filter(q => q.vlad !== kto && q !== d && krest(c, v, q) < q.r).sort((a, b) => dal(a, c) - dal(b, c))[0]; if (p) o = 1.2 * cena(S, p, kto) / 8 * (c.m >= nuzhno(S, p, kto, 1) ? 1 : 0.35); } else if (S.r() < 0.55 && !(S.K.sverhnovaya.syta && gotovaZv(S))) o = (gotovaZv(S) ? 1.5 : 0.5 + 0.7 * c.m / S.K.sverhnovaya.predel) * (vZalpe(S, d) <= 9 ? 1 : 0.7); if (o > bo) { bo = o; best = [{ d, c }]; } } }
  if (!best && moi.length) { const d = moi.reduce((a, b) => b.n > a.n ? b : a); if (d.n > d.potolok * 0.6) { const c = S.pl.filter(q => q.vlad !== kto && !(q.tip === 'hq' && kto === 2 && S.t < S.mir_s) && (cherezStenu(S, q) ? otStoroni(S, d, q) : vidno(S, d, q, sv))).sort((a, b) => a.n * bronya(S, a) - b.n * bronya(S, b))[0]; if (c) best = [{ d, c, cel: cherezStenu(S, c) ? otStoroni(S, d, c) : c }]; } }
  return best || []; }
// Рука компьютера в «Рое»: собирает у своих планет, ведёт рой к броску и бросает издали. Её рой виден, как рука друга.
export function botRoj(S, kto, dt, ved, drozh = null) { const K = S.K.roj, B = S.K.bot, h = S.ruki[kto], m = S['um' + kto] || (S['um' + kto] = { chto: 'zhdet', t: B.start_s * (kto === 2 ? 1 : 0.5), x: 0, y: 0 }), moi = S.pl.filter(d => d.vlad === kto); if (!moi.length) return;
  const v = mezh(...K.ruka_bota, S.sila), idti = (x, y, k = 1) => { const L = Math.hypot(x - m.x, y - m.y), s = Math.min(L, v * k * dt); if (L > 1e-3) { m.x += (x - m.x) / L * s; m.y += (y - m.y) / L * s; } return L < 0.15; };
  if (m.chto === 'zhdet') { if (S.t < m.t) return; let b = null, bn = 0; for (const d of moi) for (const e of moi) { const x = (d.x + e.x) / 2, y = (d.y + e.y) / 2, n = moi.reduce((s, q) => s + (Math.hypot(q.x - x, q.y - y) < K.ladon ? Math.max(0, q.n - 2) : 0), 0) * (0.85 + S.r() * 0.3); if (n > bn) { bn = n; b = { x, y }; } } if (!b || bn < 7) { m.t = S.t + 0.5; return; } Object.assign(m, { chto: 'sbor', x: b.x, y: b.y, t0: S.t, cel: null }); }
  if (m.chto === 'sbor') { const svob = S.pl.filter(c => c.vlad !== kto).map(c => { const nado = nuzhno(S, c, kto, 0.8) * mezh(...B.zapas, S.sila) * 1.15 + 2; return { c, nado, o: cena(S, c, kto) / (nado + 5 + dal(c, m) * 0.6) }; }).sort((a, b) => b.o - a.o), hv = svob.find(q => h.n >= q.nado); m.x += Math.sin(S.t * 2.1) * dt * 0.5; m.y += Math.cos(S.t * 1.7) * dt * 0.4;
    const zh = mezh(2.6, 0.9, S.sila) * (1 - B.vedet * ved); if (hv && S.t - m.t0 > zh) { m.chto = 'idet'; m.cel = hv.c; m.t1 = S.t; } else if (S.t - m.t0 > 6) { if (h.n >= 8) { m.chto = 'idet'; m.cel = svob[0].c; m.t1 = S.t; } else { h.on && pusti(S, kto, 0, 0); m.chto = 'zhdet'; m.t = S.t + 1; return; } } }
  if (m.chto === 'idet') { const c = m.cel, L = dal(m, c), d0 = c.r + K.kus_r + 1.4; const tuda = L <= d0 || idti(c.x + (m.x - c.x) / L * d0, c.y + (m.y - c.y) / L * d0); if (tuda || S.t - m.t1 > 1.6) { const a = Math.atan2(c.y - m.y, c.x - m.x) + shum(S) * (drozh ?? mezh(...B.drozh, S.sila)) * 1.6; derzhi(S, kto, m.x, m.y); pusti(S, kto, Math.cos(a) * 24, Math.sin(a) * 24); m.chto = 'zhdet'; m.t = S.t + mezh(...B.pauza, S.sila) * (0.45 + S.r() * 0.5) * (1 - B.vedet * ved); return; } }
  derzhi(S, kto, m.x, m.y); }
export { bot };
