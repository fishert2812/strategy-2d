// menu.js — «Завтрашняя звезда»: дом, слияние двух ядер, финал, шестой рукав. Поля и бой — pole.js, небо — nebo.js, числа — pary.json.
const NA = window.AudioContext || window.webkitAudioContext; let ZV = null; // один звук на всё: чтобы тумблер глушил и основу
if (NA) window.AudioContext = window.webkitAudioContext = function () { if (!ZV) { ZV = new NA(); const r = ZV.resume.bind(ZV); ZV.resume = () => nast.zvuk ? r() : Promise.resolve(); if (!nast.zvuk) ZV.suspend(); } return ZV; };
const nast = Object.assign({ zvuk: true, drozh: true }, JSON.parse(localStorage.getItem('menu3_a3_nast') || '{}'));
const { zagruzit, holst, svet, planeta, nota, CV } = await import('../osnova/osnova.js');
const N = await import('./nebo.js'), { rodit, poedinok, poleRezhima, dvig, chertaYadra } = await import('./pole.js');
const P = await (await fetch('pary.json')).json(), I = await zagruzit('a3'), H = holst(), x = H.x, S = I.st, D = I.D, $ = s => document.querySelector(s);
document.body.prepend(H.c); const Q = new URLSearchParams(location.search), TEST = Q.get('test') === '1';
const boj1 = k => D.boi.find(b => b.k === k), nomer = k => D.boi.findIndex(b => b.k === k), oz = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, pl = u => { u = oz(u); return u * u * (3 - 2 * u); }, vyl = u => 1 - Math.pow(1 - oz(u), 3), vv = u => Math.pow(oz(u), 3);
const vr = t => Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0');
const drog = m => { if (nast.drozh) try { navigator.vibrate && navigator.vibrate(m); } catch (_) { } };

// ── Память дома ──  zvezdy — рождённые; para — ядра, готовые к слиянию; yadra — ядра сегодняшнего дня; bylo — бои, уже отдавшие ядро
const V = S.svoe; if (!V.zvezdy) {
  const s = P.start[I.kto] || {}, j = k => izBoya(boj1(k), boj1(k).t);
  Object.assign(V, { zvezdy: [], para: s.para ? s.para.map(j) : null, yadra: (s.yadra || []).map(j), bylo: s.para ? s.para.slice() : [], fin: 0, vid: P.rezhimy.filter(r => I.vzyato() > r.s).map(r => r.id), nov: P.rezhimy.filter(r => I.vzyato() === r.s).map(r => r.id), schR: 0 });
  raznyeCveta(V.para || V.yadra); I.zapis();
}
function izBoya(b, t) { return { k: b.k, imya: b.imya, pole: b.pole, cv: P.cveta[b.sektor], t }; }
function raznyeCveta(p) { if (p && p.length === 2 && p[0].cv === p[1].cv) p[1].cv = p[0].cv === '#8fb4ff' ? '#ffcf6b' : '#8fb4ff'; }
const sovet = () => { // пройденный бой, самый долгий в своём секторе и ещё не отдавший ядро
  const l = [4, 3, 2, 1].map(s => D.boi.filter(b => b.sektor === s && !b.strazh && S.zv[b.k] && !V.bylo.includes(b.k) && !V.yadra.some(y => y.k === b.k)).sort((a, c) => c.t - a.t)[0]).filter(Boolean).sort((a, c) => c.t - a.t); return l[0] || D.boi[0];
};
function glavnoe() {
  const sl = I.sled(), nz = V.zvezdy.find(z => !z.vz);
  if (V.para && !(sl && sl.k === 'с5')) return { tip: 'rod', t: V.zvezdy.length ? 'В бой' : I.projden() ? 'Зажечь первую звезду' : 'В бой', p: V.zvezdy.length || !I.projden() ? 'на новой звезде' : 'и сразу в бой', s: 'Сведи два ядра. Родится новая звезда' };
  if (nz) return { tip: 'svoya', z: nz, t: 'Играть', p: 'твоя звезда «' + nz.imya + '»', s: 'Звезда ждёт. Победи, и она встанет в небо' };
  const dva = V.yadra.length === 2, s = dva ? 'Завтра из этих боёв родится звезда' : V.yadra.length ? 'Сыграй ещё бой, и завтра родится звезда' : 'Здесь родится твоя звезда из двух твоих боёв';
  if (sl) return sl.k === 'с5' ? { tip: 'pohod', b: sl, st: 1, t: 'Сердце галактики', p: 'последний бой похода', s: 'Остался один бой' } : { tip: 'pohod', b: sl, t: 'Играть', p: I.vzyato() ? '«' + sl.imya + '»' : '', s };
  const b = sovet(); return { tip: 'staryj', b, t: 'Играть', p: '«' + b.imya + '»', s };
}

// ── Небо: холсты ──
let fon, obl0, obl1, KRST, KOL, ruk = [], rukK = [], shestoj; const kor = {};
const gotovNebo = () => { fon = N.glubina(H.w, H.h); }; gotovNebo(); obl0 = N.oblako(0); obl1 = N.oblako(1); KRST = N.bliks(); KOL = N.kolco();
const vz = q => D.boi.filter(b => b.sektor === q && S.zv[b.k]).length;
const rukavQ = q => { const n = vz(q); if (rukK[q] !== n) { ruk[q] = N.rukav(P.cveta[q], n); rukK[q] = n; } return ruk[q]; };
const koronaCv = c => kor[c] = kor[c] || N.korona(c);
const krest = (X, Y, r, a, rot = 0) => { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot); x.drawImage(KRST, -r, -r, r * 2, r * 2); x.restore(); };
const kolco = (X, Y, r, a) => { if (a <= 0 || r <= 0) return; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha *= a; x.drawImage(KOL, X - r, Y - r, r * 2, r * 2); x.restore(); };

// ── Камера: где галактика и где колыбель ──  raz: 0 — пять рукавов поровну, 1 — раздвинулись, место шестому
const oblast = () => { const v = Math.max(H.bez.verh, 8) + 48, n = H.h - Math.max(H.bez.niz, 14) - 178; return [v, n - v]; };
function mestoDoma() {
  const [v, A] = oblast(), R = Math.min(H.w * 0.435, A * 0.3), n = I.vzyato(), pf = I.projden() && V.fin;
  if (!n) return { gx: H.w / 2, gy: v + A * 0.2, R: R * 0.8, sq: 0.8, ga: 0, rot: 0, raz: 0, s6: 0, ox: H.w / 2, oy: v + A * 0.5, ok: 1.28, oa: 1 };
  return { gx: H.w / 2, gy: v + A * 0.33, R, sq: 0.8, ga: 1, rot: 0, raz: pf ? 1 : 0, s6: pf ? 1 : 0, ox: H.w / 2, oy: v + A * 0.815, ok: 1, oa: 1 };
}
const mestoNeba = () => ({ gx: H.w / 2, gy: H.h * 0.365, R: H.w * 0.54, sq: 1, ga: 1, rot: 0, raz: V.fin ? 1 : 0, s6: V.fin ? 1 : 0, ox: H.w / 2, oy: H.h * 1.25, ok: 1, oa: 0 });
let K = mestoDoma(), KC = K, KA = K, kt = 1, kT = 1; const kamera = (c, T = 0.9) => { KA = { ...K }; KC = c; kt = 0; kT = T; };
const naKonce = (q, k) => Math.PI / 2 + mix(Math.PI / 5 + q * Math.PI * 0.4, (q + 1) * Math.PI / 3, k.raz) + k.rot;
const vEkran = (r, a, k) => { a += N.ugol(r); return [k.gx + Math.cos(a) * r * k.R, k.gy + Math.sin(a) * r * k.R * k.sq]; };
const mestoBoya = (i, k = K) => { const r = N.rBoya(i % 16); return vEkran(r + 0.03 * Math.sin(i * 2.7), naKonce(Math.floor(i / 16), k) + 0.075 * Math.sin(i * 4.1 + 1) / Math.sqrt(r), k); }; // звёзды лежат в рукаве россыпью, не ниткой
const mestoSvoej = (i, k = K) => { const n = V.zvezdy.length - 1 - i; const r = (V.fin ? 1.24 : 1.5) - n * 0.075, a = Math.PI / 2 + k.rot + N.ugol(r / 1.22); return [k.gx + Math.cos(a) * r * k.R, k.gy + Math.sin(a) * r * k.R * k.sq]; };
function galaktika(k, T, o = {}) { // o.a[q], o.mas[q], o.kr[q] — финал ведёт рукава по одному; o.zazh — сколько боёв рукава уже горит
  if (k.ga <= 0) return; x.save(); x.globalAlpha = k.ga; const M = k.R / N.ED;
  svet(x, k.gx, k.gy, k.R * 0.62, '#ffd9a0', 0.42 * (o.serd ?? 1));
  const kart = (im, a, m, al) => { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha *= al; x.translate(k.gx, k.gy); x.scale(1, k.sq); x.rotate(a); x.scale(M * m, M * m); x.drawImage(im, -N.NR / 2, -N.NR / 2); x.restore(); };
  if (k.s6 > 0) { shestoj = shestoj || N.rukav(CV.ya, 16, true); const w = k.s6; kart(shestoj, Math.PI / 2 + k.rot - (1 - w) * 1.5, mix(0.35, 1.22, w), 0.95 * w); }
  for (let q = 0; q < 5; q++) { const a = o.a ? o.a[q] : 1; if (a <= 0) continue; const m = o.mas ? o.mas[q] : 1; if (!vz(q) && q * 16 > I.vzyato() + 0) { kart(rukavQ(q), naKonce(q, k), m, 0.8 * a); continue; } kart(rukavQ(q), naKonce(q, k) + (o.kr ? o.kr[q] : 0), m, a * (o.yark || 1)); }
  D.boi.forEach((b, i) => { const q = b.sektor, a = o.a ? o.a[q] : 1; if (a < 0.6 || !S.zv[b.k] || skryt.has(b.k)) return; if (o.zazh && i % 16 >= o.zazh[q]) return; const [X, Y] = mestoBoya(i, k), s = k.R / 168, z = S.zv[b.k]; svet(x, X, Y, (b.strazh ? 10 : 2.4 + z * 1.5) * s * Math.min(1, 0.55 + (i % 16 < 12 ? 1 : 0)), b.strazh ? '#ffe2a8' : z > 2 ? '#ffffff' : N.smes(P.cveta[q], '#ffffff', 0.35), 0.95); if (b.strazh || z > 2) krest(X, Y, (b.strazh ? 22 : 13) * s, 0.75); });
  N.serdce(x, k.gx, k.gy, k.R * 0.058 * (o.sr || 1), (o.serd ?? 1) * (S.zv['с5'] ? 1 : 0.55), T);
  V.zvezdy.forEach((z, i) => { if (!z.vz || skryt.has(z.k)) return; const [X, Y] = mestoSvoej(i, k), s = k.R / 168; svet(x, X, Y, (30 + z.r * 3) * s, z.cv, 0.9); svet(x, X, Y, (13 + z.r) * s, '#ffffff', 1); krest(X, Y, (34 + z.r * 3) * s, 1); });
  x.restore();
}
const skryt = new Set(); let zap = null, zapK = '';
function pokoj(k) { // небо покоя: один раз в холст
  const kl = JSON.stringify([k, H.w, H.h, S.zv, V.zvezdy.map(z => z.vz), [...skryt]]); const x0 = H.c.width / H.w;
  if (kl !== zapK) { const c = zap || document.createElement('canvas'); c.width = H.c.width; c.height = H.c.height; vesFon(k, 1); c.getContext('2d').drawImage(H.c, 0, 0); zap = c; zapK = kl; return; }
  x.drawImage(zap, 0, 0, zap.width / x0, zap.height / x0);
}
function vesFon(k, T, o) { x.drawImage(fon, 0, 0, H.w, H.h); galaktika(k, T, o); }
function kolybel(k, T, szh = 0, tmn = 1) { // szh — облако стягивается к ядрам
  if (k.oa <= 0) return; const w = 400 * k.ok * (1 - szh * 0.25), h = 300 * k.ok * (1 - szh * 0.25), d = 1 + 0.02 * Math.sin(T * 0.9); x.save(); x.translate(k.ox, k.oy); x.globalAlpha = k.oa * Math.min(1, 0.95 * tmn); x.rotate(-0.12 + 0.03 * Math.sin(T * 0.13)); x.drawImage(obl0, -w / 2 * d, -h / 2 * d, w * d, h * d);
  x.globalCompositeOperation = 'lighter'; x.globalAlpha *= 0.8; x.rotate(0.07 * Math.sin(T * 0.21 + 1) + 0.05); x.scale(1 + 0.03 * Math.sin(T * 0.5), 1); x.drawImage(obl1, -w / 2, -h / 2, w, h); x.restore();
}

// ── Ядра и слияние ──
const Y = []; let hv = -1, faza = null, fT = 0, svod = null, sblizh = 0, GP = null; // faza: null | 'spiral' | 'tish'
const dom0 = i => { const n = tekYadra().length, k = K.ok; return n === 1 && !I.vzyato() ? [K.ox, K.oy] : [K.ox + (i ? 74 : -76) * k, K.oy + (i ? -34 : 26) * k]; };
const tekYadra = () => V.para || V.yadra;
const gotova = () => !!V.para && !(I.sled() && I.sled().k === 'с5');
function yadraShag(dt, T) {
  const L = tekYadra(); while (Y.length < L.length) { const h = dom0(Y.length); Y.push({ x: h[0], y: h[1], vx: 0, vy: 0, a: 0, iskry: Array.from({ length: 34 }, (_, i) => ({ u: i * 2.4, r: 26 + (i * 37 % 41), v: 0.5 + (i * 13 % 9) / 11, n: 0.45 + (i * 7 % 10) / 20, l: [] })) }); } Y.length = L.length;
  if (faza) return;
  let d = Y.length === 2 ? Math.hypot(Y[0].x - Y[1].x, Y[0].y - Y[1].y) : 999; const g = gotova(), b = g ? pl((200 - d) / 150) : 0; sblizh = mix(sblizh, hv >= 0 || svod ? b : b * 0.4, 1 - Math.exp(-dt * 12));
  Y.forEach((y, i) => {
    y.a = Math.min(1, y.a + dt * 1.6); let [hX, hY] = svod && svod.p ? svod.p[i] : dom0(i); const o = Y[1 - i];
    if (svod) { svod.t += i ? 0 : dt; const p = svod.p || [dom0(0), dom0(1)], u = svod.p ? pl(svod.t / 0.5) : vv(svod.t / 1.15), mx = (p[0][0] + p[1][0]) / 2, my = (p[0][1] + p[1][1]) / 2; hX = mix(hX, mx, u); hY = mix(hY, my, u); y.x = mix(y.x, hX, 1 - Math.exp(-dt * 22)); y.y = mix(y.y, hY, 1 - Math.exp(-dt * 22)); return; }
    let f = 60, z = 9; if (i === hv && GP) { hX = GP[0]; hY = GP[1]; f = 420; z = 34; }
    else if (o && hv >= 0) { const dx = o.x - y.x, dy = o.y - y.y, L = Math.hypot(dx, dy) || 1, s = g ? 78 * Math.pow(oz((230 - L) / 190), 1.6) : -40 * oz((110 - L) / 60); hX += dx / L * s; hY += dy / L * s; f = 150; z = 13; }
    y.vx += ((hX - y.x) * f - y.vx * z) * dt; y.vy += ((hY - y.y) * f - y.vy * z) * dt; y.x += y.vx * dt; y.y += y.vy * dt;
  });
  if (Y.length === 2) { d = Math.hypot(Y[0].x - Y[1].x, Y[0].y - Y[1].y); gul(g && (hv >= 0 || svod) ? sblizh : 0, d); if (g && (hv >= 0 || svod) && d < 66) nachatSpiral(d); else if (!g && hv >= 0 && d < 72) { const s = (72 - d) / d, o = Y[hv], c = Y[1 - hv]; o.x += (o.x - c.x) * s; o.y += (o.y - c.y) * s; } }
}
let osc = null; function gul(a, d) { if (!ZV || !nast.zvuk) return; try { if (!osc) { if (a < 0.02) return; osc = { o: ZV.createOscillator(), o2: ZV.createOscillator(), g: ZV.createGain() }; osc.o2.type = 'triangle'; osc.g.gain.value = 0; osc.o.connect(osc.g); osc.o2.connect(osc.g); osc.g.connect(ZV.destination); osc.o.start(); osc.o2.start(); } const f = 82 + 330 * a * a; osc.o.frequency.setTargetAtTime(f, ZV.currentTime, 0.04); osc.o2.frequency.setTargetAtTime(f * 1.503, ZV.currentTime, 0.04); osc.g.gain.setTargetAtTime(a * 0.11, ZV.currentTime, 0.05); } catch (_) { } }
let SP = null; function nachatSpiral(d) {
  SP = { mx: (Y[0].x + Y[1].x) / 2, my: (Y[0].y + Y[1].y) / 2, r: d / 2, u: Math.atan2(Y[0].y - Y[1].y, Y[0].x - Y[1].x) }; SP.mx = oz(SP.mx, 60, H.w - 60); SP.my = oz(SP.my, H.h * 0.3, H.h * 0.75); faza = 'spiral'; fT = 0; hv = -1; svod = null; drog([12, 40, 14, 30, 18, 20, 22, 14, 30]); ui('sliyanie');
}
function spiralShag(dt) {
  fT += dt; if (faza === 'spiral') { const u = fT / 0.95, r = SP.r * (1 - Math.pow(oz(u), 2.4)); SP.u += dt * (5 + 30 * u * u); sblizh = mix(sblizh, 1, dt * 8); gul(1 + u * 0.35, 0); [0, 1].forEach(i => { const s = i ? -1 : 1; Y[i].x = SP.mx + Math.cos(SP.u) * r * s; Y[i].y = SP.my + Math.sin(SP.u) * r * s; }); if (u >= 1) { faza = 'tish'; fT = 0; gul(0, 0); } }
  else if (fT > 0.16) rozhdenie();
}
const MIN = 6.4;
function yadroRis(y, L, i, T, sila = 1) {
  const g = gotova(), dr = g ? sblizh * sblizh * 5 : 0, X = y.x + (Math.random() - 0.5) * dr, Yy = y.y + (Math.random() - 0.5) * dr, a = y.a * sila * K.oa, m = (1 + 0.05 * Math.sin(T * 1.7 + i * 2) + sblizh * 0.35) * (0.4 + 0.6 * vyl(y.a)), c = koronaCv(L.cv);
  x.save(); x.globalAlpha = a; svet(x, X, Yy, 86 * m, L.cv, 0.5 + 0.12 * sblizh); x.globalCompositeOperation = 'lighter'; x.globalAlpha *= 1 - 0.45 * sblizh;
  for (const [s, v] of [[50, 0.16], [40, -0.23]]) { x.save(); x.translate(X, Yy); x.rotate(T * v * (1 + sblizh * 5) + i * 2); x.drawImage(c, -s * m, -s * m, s * 2 * m, s * 2 * m); x.restore(); }
  svet(x, X, Yy, 19 * m, '#ffffff', 0.95); krest(X, Yy, 50 * m, 0.4 + 0.5 * sblizh); x.restore();
  // планеты этого боя: настоящая расстановка; у ядра с чертой они уже движутся
  const ch = L.cherty ? L.cherty : V.para && i === 1 ? [cherta1] : L.cherta ? [] : [], o = Y[1 - i], t = o ? sblizh : 0, dx = o ? o.x - X : 0, dy = o ? o.y - Yy : 0;
  x.save(); x.globalAlpha = a * (1 - 0.35 * sblizh); for (const p of L.pole) { const [u, w] = dvig(p[0], p[1], p[2], ch, T * 1.6), q = t * 0.16 * (1 + Math.sin(p[0] * 3 + p[1])); svet(x, X + u * MIN * 1.5 + dx * q, Yy - w * MIN + dy * q, p[2] === 'h' ? 10 : 7.5, p[3] === 1 ? CV.ya : p[3] === 2 ? CV.vrag : '#cfc9ff', 0.95); } x.restore();
}
let cherta1 = 'kruzhit', novZ = null; const podgotovit = () => { if (V.para) { let [A, B] = V.para; const r = P.pary.find(q => q.a === B.k && q.b === A.k); if (r || (!P.pary.find(q => q.a === A.k && q.b === B.k) && A.cherta && !B.cherta)) V.para = [B, A]; novZ = rodit(V.para[0], V.para[1], P); cherta1 = novZ.cherty[novZ.cherty.length - 1]; } }; podgotovit();
function pyl(dt, T) { // искры вокруг ядер; рядом с соседом их стягивает мостом
  x.save(); x.globalCompositeOperation = 'lighter'; const L = tekYadra();
  Y.forEach((y, i) => { const o = Y[1 - i]; x.fillStyle = N.smes(L[i].cv, '#ffffff', 0.5); for (const s of y.iskry) { s.u += dt * s.v * (0.5 + sblizh * 5 + (faza ? 8 : 0)); const r = s.r * (1 - 0.35 * sblizh) * (faza ? 0.7 : 1); let X = y.x + Math.cos(s.u) * r, Yy = y.y + Math.sin(s.u) * r * s.n; if (o && sblizh > 0.02) { const w = Math.pow(0.5 + 0.5 * Math.cos(s.u - Math.atan2(o.y - y.y, o.x - y.x)), 3) * sblizh * 0.6; X += (o.x - y.x) * w; Yy += (o.y - y.y) * w; } x.globalAlpha = y.a * K.oa * (0.35 + 0.5 * s.n + sblizh * 0.3); const z = 1.1 + s.n * 0.8; x.fillRect(X, Yy, z, z); } });
  if (Y.length === 2 && sblizh > 0.03) { const [a, b] = Y, d = Math.hypot(a.x - b.x, a.y - b.y), n = Math.max(6, Math.ceil(d / 9)), nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d; for (let i = 1; i < n; i++) { const u = i / n, k = Math.abs(u - 0.5) * 2, r = (15 + 32 * k * k) * (0.35 + sblizh * 0.75), v = Math.sin(u * 9 - T * 14) * 5 * sblizh * (1 - k); svet(x, mix(a.x, b.x, u) + nx * v, mix(a.y, b.y, u) + ny * v, r, u < 0.5 ? L[0].cv : L[1].cv, sblizh * (0.3 + 0.15 * sblizh)); } }
  x.restore();
}
const podpisi = a => { if (a <= 0 || !K.oa) return; x.save(); x.font = '600 14px Inter'; x.textAlign = 'center'; tekYadra().forEach((l, i) => { const y = Y[i]; if (!y) return; x.globalAlpha = a * y.a * K.oa; x.fillStyle = '#04030c'; x.shadowColor = '#04030c'; x.shadowBlur = 8; x.fillText(l.imya, y.x, y.y + 56 * K.ok); x.shadowBlur = 0; x.fillStyle = '#e3e5fb'; x.fillText(l.imya, y.x, y.y + 56 * K.ok); }); x.restore(); };

// ── Рождение: вспышка, из неё вылетают планеты нового поля, и это уже бой ──
let rez = 'dom', RT = 0, BJ = null, oskol = [];
function rozhdenie() {
  const z = { ...novZ, k: 'z' + (V.zvezdy.length + 1), r: V.para.reduce((s, p) => s + (p.r != null ? 2 : S.zv[p.k] || 1), 0), zv: 0, t: 0, vz: 0, den: S.den }; V.para.forEach(p => { if (!V.bylo.includes(p.k)) V.bylo.push(p.k); }); V.zvezdy.push(z); V.para = null; faza = null; I.zapis();
  drog(90); nota(46, 1.5, 0.5); nota(69, 1.1, 0.28); nota(31, 1.8, 0.4, 'triangle');[784, 1175, 1568, 2349].forEach((f, i) => nota(f, 1.4, 0.05, 'sine', 0.12 + i * 0.07));
  const cv = [z.cv, Y[1] ? P.cveta[1] : z.cv]; oskol = Array.from({ length: 110 }, (_, i) => { const a = Math.random() * 7, v = 90 + Math.random() * 620; return { x: SP.mx, y: SP.my, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 1 + Math.random() * 2.4, c: ['#ffffff', z.cv, '#8fb4ff', cv[1]][i % 4], a: 1 }; });
  vBoj({ tip: 'svoya', z }, [SP.mx, SP.my], 2.35, z.imya, z.slova, true); Y.length = 0; sblizh = 0;
}
function vBoj(delo, ot, T, imya, slova, vsp) {
  const z = delo.z, b = z ? { k: z.k, pole: z.pole } : delo.b, cherty = z ? z.cherty : delo.r ? [delo.r.cherta] : [], pole = delo.r ? { k: 'r', pole: poleRezhima(b.pole, delo.r.cherta) } : b;
  BJ = { delo, ot, T, vsp, E: poedinok(pole, H, cherty, r => { BJ.r = r; BJ.kt = 0; }), cv: z ? z.cv : delo.r ? delo.r.cv : P.cveta[b.sektor] }; if (TEST) { window.__proba.E = BJ.E; window.__proba.konec = k => BJ.E.B.zavershit(k); }
  rez = 'vhod'; RT = 0; ui('vhod'); $('#imya b').textContent = imya; $('#imya small').textContent = slova || ''; setTimeout(() => $('#imya').classList.add('on'), vsp ? 420 : 60); if (!vsp) nota(330, 0.3, 0.08, 'triangle');
}
const fonBoya = a => { x.fillStyle = '#04030c'; x.fillRect(0, 0, H.w, H.h); x.globalAlpha = 0.6 * a; x.drawImage(fon, 0, 0, H.w, H.h); x.globalAlpha = 0.34 * a; x.drawImage(obl0, -H.w * 0.6, H.h * 0.1, H.w * 2.2, H.h * 0.85); x.globalAlpha = 1; svet(x, H.w / 2, H.h * 0.5, H.w * 0.9, BJ.cv, 0.13 * a); };
function risVhod(dt, T) {
  const B = BJ.E.B, u = RT, [ox, oy] = BJ.ot; fonBoya(1); if (u > 0.5) BJ.E.podvinut(dt * oz((u - 0.5) / 1.2));
  if (BJ.vsp) { const l = Math.exp(-u * 2.2); svet(x, ox, oy, 420 * vyl(u / 0.3), BJ.cv, l); svet(x, ox, oy, 210 * vyl(u / 0.16) * (0.25 + l), '#ffffff', Math.min(1, 1.6 * Math.exp(-u * 4.2))); krest(ox, oy, 640 * vyl(u / 0.2), Math.exp(-u * 3.4)); krest(ox, oy, 260, Math.exp(-u * 3), Math.PI / 4); kolco(ox, oy, 560 * vyl(u / 1.0), Math.exp(-u * 3.2)); kolco(ox, oy, 380 * vyl((u - 0.1) / 1.3), 0.7 * Math.exp(-u * 2.6));
    x.save(); x.globalCompositeOperation = 'lighter'; for (const o of oskol) { o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-dt * 2.1); o.vy *= Math.exp(-dt * 2.1); o.a = oz(1.25 - u * 0.75); if (o.a > 0) svet(x, o.x, o.y, o.z * 3.4, o.c, o.a); } x.restore(); }
  const T0 = BJ.vsp ? 0.22 : 0, TT = BJ.vsp ? 0.95 : 0.5;
  B.pl.forEach((p, i) => { const q = B.mesto(p), v = oz((u - T0 - i * 0.035) / TT), e = vyl(v); if (v <= 0) return; const kr = (1 - e) * 2.2 * (BJ.vsp ? 1 : 0), dx = q.x - ox, dy = q.y - oy, X = ox + (dx * Math.cos(kr) - dy * Math.sin(kr)) * e, Yy = oy + (dx * Math.sin(kr) + dy * Math.cos(kr)) * e, c = p.v === 1 ? CV.ya : p.v === 2 ? CV.vrag : CV.nich; if (v < 1 && BJ.vsp) svet(x, X, Yy, q.r * 3 * (1.2 - e), '#ffffff', 1 - e * 0.8); planeta(x, X, Yy, q.r * (0.25 + 0.75 * e), c, e > 0.9 ? p.n : null, p.tip === 'h', Math.min(1, v * 4)); if (v >= 1 && !p.sel) { p.sel = 1; if (BJ.vsp) nota(380 + i * 46, 0.16, 0.05, 'triangle'); } });
  if (BJ.vsp && u < 0.28) { x.globalAlpha = Math.pow(1 - u / 0.28, 1.6); x.fillStyle = N.smes(BJ.cv, '#ffffff', 0.82); x.fillRect(0, 0, H.w, H.h); x.globalAlpha = 1; }
  if (u > BJ.T - 0.3) $('#imya').classList.remove('on'); if (u > BJ.T) { rez = 'boj'; ui('boj'); }
}
function risBoj(dt, T) {
  const E = BJ.E, B = E.B; fonBoya(1); E.shag(dt); if (!B.konec) { E.risovat(x); return; }
  BJ.kt += dt; const u = BJ.kt, pob = BJ.r.pobeda, s = vv((u - 0.55) / 0.65), cx = H.w / 2, cy = H.h * 0.5; if (u < 0.55) { E.risovat(x, false); kolco(cx, cy, 460 * vyl(u / 0.55), 0.5 * (1 - u / 0.55)); return; }
  B.pl.forEach(p => { const q = B.mesto(p), k = s * 2.4, dx = q.x - cx, dy = q.y - cy; planeta(x, cx + (dx * Math.cos(k) - dy * Math.sin(k)) * (1 - s), cy + (dx * Math.sin(k) + dy * Math.cos(k)) * (1 - s), q.r * (1 - s * 0.75), pob ? CV.ya : CV.nich, null, p.tip === 'h', pob ? 1 : 0.6); }); svet(x, cx, cy, 90 * s, pob ? '#ffdf9a' : '#8f86b8', s);
  if (u > 1.2) posleBoya([cx, cy]);
}

// ── Итог приходит домой светом ──
let polety = [], vspy = [], itogT = 0, posl = null;
const letit = (ot, k, T, cv, r, gotovo, zad = 0) => polety.push({ ot, k, t: -zad, T, cv, r, gotovo, l: [] });
const vspysh = (X, Yy, cv, s = 1) => vspy.push({ x: X, y: Yy, cv, s, t: 0 });
function posleBoya(ot) {
  const { delo, r } = BJ, b = delo.b, z = delo.z; let slova = '', novR = null; posl = r.pobeda ? null : delo;
  const bylPohod = I.projden(), doV = I.vzyato(); let novaya = false;
  if (z) { if (r.pobeda) { novaya = !z.vz; z.zv = Math.max(z.zv, r.zv); z.t = z.t ? Math.min(z.t, r.t) : r.t; } S.sygrano++; }
  else if (!delo.r) { const q = I.itog(b.k, r); novaya = q.novaya; if (q.rekord) slova = 'Быстрее, чем раньше'; } else S.sygrano++;
  // ядро дня: два самых долгих боя; поражение годится, если половина сил хоть раз была твоей
  let Yd = null; if ((r.pobeda || r.luchshaya >= 0.5) && !(b && b.k === 'с5' && !delo.r)) { const n = z ? { k: z.k, imya: z.imya, pole: z.pole, cv: z.cv, cherty: z.cherty, r: z.r, t: r.t } : delo.r ? { k: 'r' + delo.r.id + ++V.schR, imya: delo.r.imya, pole: b.pole, cv: delo.r.cv, cherta: delo.r.cherta, t: r.t } : { ...izBoya(b, r.t) }, e = V.yadra.findIndex(q => q.k === n.k); if (e >= 0) { if (V.yadra[e].t < n.t) V.yadra[e].t = n.t; } else if (V.yadra.length < 2) Yd = n; else { const m = V.yadra[0].t < V.yadra[1].t ? 0 : 1; if (V.yadra[m].t < n.t) { V.yadra.splice(m, 1); Yd = n; } } }
  rez = 'dom'; const fin = !bylPohod && I.projden();
  if (fin) { if (V.yadra.length === 2 && !V.para) { V.para = V.yadra; V.yadra = []; podgotovit(); } I.zapis(); nachatFinal(ot); return; }
  P.rezhimy.forEach(q => { if (doV < q.s && I.vzyato() >= q.s) { novR = q; V.nov.push(q.id); } });
  K = mestoDoma(); KC = K; kt = 1; ruk.length = rukK.length = 0; const it = $('#itog'); it.innerHTML = r.pobeda ? `<b>Победа</b><div>${[1, 2, 3].map(i => `<i class="${i <= r.zv ? '' : 'n'}"></i>`).join('')}</div><small>${vr(r.t)}${slova ? ' · ' + slova : ''}</small>` : `<b>Не взял</b><small>В лучший миг у тебя было ${Math.round(r.luchshaya * 100)}% сил</small>`;
  if (Yd) { V.yadra.push(Yd); raznyeCveta(V.yadra); } if (z && novaya) z.vz = 1; I.zapis(); ui('prihod'); it.classList.add('on'); itogT = 6;
  let T = 0.15; if (z && r.pobeda) { if (novaya) skryt.add(z.k); const m = mestoSvoej(V.zvezdy.indexOf(z)); letit(ot, () => m, 1.25, z.cv, 26, () => { skryt.delete(z.k); vspysh(...m, z.cv, 2.2); drog(40); nota(196, 1.2, 0.2);[587, 880, 1175].forEach((f, i) => nota(f, 0.9, 0.07, 'sine', i * 0.1)); if (novaya) skazat(V.fin ? '«' + z.imya + '» теперь в твоём рукаве' : '«' + z.imya + '» твоя навсегда'); }, T); T += 0.9; }
  else if (!delo.r && r.pobeda && I.vzyato()) { if (novaya) skryt.add(b.k); const m = mestoBoya(nomer(b.k)); letit(ot, () => m, 1.0, P.cveta[b.sektor], 17, () => { skryt.delete(b.k); vspysh(...m, P.cveta[b.sektor], 1.2); drog(20); nota(660, 0.6, 0.1); nota(990, 0.8, 0.06, 'sine', 0.08); }, T); T += 0.7; }
  if (Yd) { Y.length = 0; const i = V.yadra.length - 1; if (!V.para) { yadraShag(0, 0); Y[i].a = 0; Y[i].zhd = 1; if (i) Y[0].a = 1; } letit(ot, () => V.para ? [K.ox + (i ? 34 : -34), K.oy + 88] : [Y[i].x, Y[i].y], 1.15, Yd.cv, 24, () => { if (Y[i]) Y[i].zhd = 0; vspysh(V.para ? K.ox : Y[i].x, V.para ? K.oy + 88 : Y[i].y, Yd.cv, 1.3); drog(26); nota(147, 0.8, 0.16); nota(440, 0.7, 0.07); skazat(!r.pobeda ? 'Этот бой войдёт в завтрашнюю звезду' : V.para || delo.r ? `«${Yd.imya}» войдёт в завтрашнюю звезду` : null); }, T); T += 1; }
  setTimeout(() => { if (rez === 'dom') { ui('dom'); if (novR) skazat(novR.novoe); } }, TEST ? 900 : Math.min(1500, T * 700));
}
function risPolety(dt) {
  for (const p of polety) { p.t += dt; if (p.t < 0) { svet(x, p.ot[0], p.ot[1], p.r * 1.8, p.cv, 1); continue; } const k = p.k(), sx = (k[1] < p.ot[1] ? 1 : -1) * 62, dx = k[0] - p.ot[0], dy = k[1] - p.ot[1], L = Math.hypot(dx, dy) || 1;
    for (let n = 0; n < 22; n++) { const u = pl(p.t / p.T * 1.5 - (n * 13 % 22) * 0.0225); if (u >= 1) continue; const b = Math.sin(u * Math.PI), o = Math.sin(n * 5.1) * 42 * b + Math.sin(p.t * 9 + n * 2) * 3; svet(x, p.ot[0] + dx * u + b * sx - dy / L * o, p.ot[1] + dy * u + dx / L * o, p.r * (0.3 + 0.26 * ((n * 7) % 5) / 5), n % 3 ? p.cv : '#ffffff', 0.95); }
    const got = oz(p.t / p.T * 1.5 - 1) / 0.5; if (got > 0) svet(x, k[0], k[1], p.r * 1.7 * got, p.cv, got); if (p.t >= p.T) { p.vse = 1; p.gotovo(); } }
  polety = polety.filter(p => !p.vse); for (const v of vspy) { v.t += dt; const u = v.t / 0.8; svet(x, v.x, v.y, 80 * v.s * vyl(u * 2), v.cv, oz(1 - u)); svet(x, v.x, v.y, 30 * v.s, '#ffffff', oz(1 - u * 1.4)); kolco(v.x, v.y, 74 * v.s * vyl(u), oz(1 - u)); krest(v.x, v.y, 90 * v.s, oz(1 - u)); } vspy = vspy.filter(v => v.t < 0.8);
}

// ── Финал: пять рукавов слетаются, раздвигаются, и видно пустой шестой ──
let F = null; const TR = 1.0, T5 = 1.0 + 5 * TR;
const trudny = [0, 1, 2, 3, 4].map(q => { const b = D.boi.filter(b => b.sektor === q).sort((a, c) => c.porazh - a.porazh || c.t - a.t)[0]; return `«${b.imya}» взят с ${b.porazh + 1}-й попытки`.replace(/«(Спираль|Стена|Косая)([^»]*)» взят/, '«$1$2» взята').replace(/«(Страж[^»]*|Коридор[^»]*)» взята/, '«$1» взят').replace(/«Песочные часы([^»]*)» взят/, '«Песочные часы$1» взяты'); });
function nachatFinal(ot) { rez = 'final'; F = { t: 0, ot: ot || [H.w / 2, H.h * 0.42], sh: -1, pov: V.fin }; hv = -1; Y.length = 0; polety = []; vspy = []; ruk.length = rukK.length = 0; ui('final'); $('#final').style.cssText = `transform:translateY(${H.h * 0.7}px)`; $('#final').classList.remove('on'); }
function risFinal(dt, T) {
  F.t += dt; const t = F.t, dm = { ...mestoDoma(), raz: 1, s6: 1 }, e = pl((t - 10.4) / 1.5), R0 = Math.min(H.w * 0.47, H.h * 0.27), sp = t < T5 ? 0 : 0.5 * Math.sin(oz((t - T5) / 3) * Math.PI);
  const zum = mix(1.5, 1, pl(t / T5)); K = { gx: H.w / 2, gy: mix(H.h * 0.41, dm.gy, e), R: mix(R0, dm.R, e) * (1 + 0.05 * sp), sq: mix(0.94, dm.sq, e), ga: 1, rot: (1 - pl(t / 8.6)) * -1.5, raz: pl((t - 8.6) / 1.3), s6: pl((t - 9.1) / 1.3), ox: dm.ox, oy: dm.oy, ok: dm.ok, oa: pl((t - 10.9) / 1.2) };
  const a = [], mas = [], kr = [], zazh = []; for (let q = 0; q < 5; q++) { const u = (t - 1.0 - q * TR) / TR; a[q] = oz(u * 3); mas[q] = 1 + (1 - vyl(u)) * 2.6; kr[q] = (1 - vyl(u)) * -1.9; zazh[q] = Math.floor(oz((u - 0.5) / 0.6) * 16.01); }
  const ud = t > T5 + 0.5 ? Math.exp(-(t - T5 - 0.5) * 2) : 0, serd = vyl(t / 0.8);
  vesFon(K, T, { a, mas, kr, zazh, serd, sr: mix(3.4, 1.25, pl(t / T5)) * mix(1, 0.8, e), yark: 1 });
  if (t < 1) { svet(x, mix(F.ot[0], K.gx, pl(t)), mix(F.ot[1], K.gy, pl(t)), 200 * (1 - t) + 40, '#ffdf9a', 1 - t); }
  for (let q = 0; q < 5; q++) { const u = t - 1.0 - (q + 0.78) * TR; if (u > 0 && u < 0.7) kolco(K.gx, K.gy, K.R * 1.2 * vyl(u / 0.7), 0.55 * (1 - u / 0.7)); }
  if (ud > 0.01) { svet(x, K.gx, K.gy, K.R * 2.6, '#ffdf9a', ud); svet(x, K.gx, K.gy, K.R * 1.1, '#ffffff', ud); krest(K.gx, K.gy, H.w * 1.1, ud); kolco(K.gx, K.gy, H.h * 0.6 * (1 - ud), ud); }
  const q = Math.floor((t - 1.05) / TR), s = $('#sektor'); if (q !== F.sh && q >= 0 && q <= 5) { F.sh = q; if (q < 5) { s.style.top = H.h * 0.76 + 'px'; s.children[0].style.fontSize = ''; s.children[0].textContent = D.sektora[q]; s.children[0].style.color = N.smes(P.cveta[q], '#ffffff', 0.25); s.children[1].textContent = trudny[q]; s.style.transition = 'none'; s.classList.remove('on'); void s.offsetWidth; s.style.transition = ''; s.classList.add('on'); nota([196, 220, 262, 294, 330][q], 1.3, 0.16, 'triangle'); drog(18); } else s.classList.remove('on'); }
  if (t > T5 + 0.5 && !F.b1) { F.b1 = 1; const f = $('#final'); f.children[1].textContent = `80 боёв, 5 стражей, ${I.zvezd()} ★`; f.style.transition = 'opacity .25s'; f.style.transform = `translateY(${H.h * 0.7}px)`; f.classList.add('on'); drog(80); nota(49, 1.6, 0.45);[392, 523, 659, 784].forEach((h, i) => nota(h, 1.8, 0.09, 'triangle', i * 0.05)); }
  if (t > 8.5 && !F.b2) { F.b2 = 1; $('#prop').classList.remove('on'); const f = $('#final'); f.style.transition = ''; f.style.transformOrigin = '50% 0'; f.children[1].style.opacity = 0; f.style.transform = `translateY(${Math.max(H.bez.verh, 8) + 4}px) scale(.62)`; s.children[0].style.color = '#9ff3ff'; s.children[0].style.fontSize = '27px'; s.children[0].textContent = 'Шестой рукав пуст'; s.children[1].textContent = 'Он твой. В нём будут звёзды из твоих боёв'; nota(110, 2, 0.16); }
  if (t > 9.0 && !F.b3) { F.b3 = 1; s.style.top = H.h * 0.77 + 'px'; s.classList.add('on'); }
  if (t > 11.7 && !F.b5) { F.b5 = 1; s.classList.remove('on'); }
  if (K.oa > 0) { kolybel(K, T); if (V.para && t > 11.9) { if (!F.b4) { F.b4 = 1; yadraShag(0, T); V.para.forEach((p, i) => { Y[i].a = 0; Y[i].zhd = 1; const m = mestoBoya(nomer(p.k)); if (nomer(p.k) >= 0) { vspysh(...m, p.cv, 0.7); letit(m, () => dom0(i), 1.1, p.cv, 20, () => { Y[i].zhd = 0; vspysh(...dom0(i), p.cv, 1.2); nota(i ? 440 : 330, 0.9, 0.1); }, i * 0.18); } else Y[i].zhd = 0; }); } dvigYadra(dt, T); } risPolety(dt); }
  if (t > 13.5) konecFinala();
}
function konecFinala() { V.fin = 1; I.zapis(); rez = 'dom'; K = mestoDoma(); KC = K; kt = 1; polety = []; Y.forEach(y => y.zhd = 0); F = null; $('#sektor').classList.remove('on'); ui('dom'); $('#rezh').style.visibility = 'hidden'; $('#final').classList.add('on'); $('#final').style.transform = `translateY(${Math.max(H.bez.verh, 8) + 4}px) scale(.62)`; $('#final').style.transformOrigin = '50% 0'; $('#final').children[1].style.opacity = 0; $('#zv').style.opacity = 0; }

// ── Кнопки и слова ──
const vkl = l => { for (const i of ['verh', 'niz', 'put', 'karta', 'vyh', 'prop', 'itog', 'final', 'sektor', 'imya']) if (!l.includes(i)) $('#' + i).classList.remove('on'); l.forEach(i => $('#' + i).classList.add('on')); };
let G = null, slT = 0; const skazat = s => { if (!s) { $('#slovo').textContent = glavnoe().s; return; } $('#slovo').textContent = s; slT = 4.5; };
function ui(r) {
  if (r === 'dom' || r === 'prihod') { if (r === 'prihod') { vkl([]); return; }
    G = posl ? { ...glavnoe(), tip: 'eshche', t: 'Ещё раз', p: posl.z ? '«' + posl.z.imya + '»' : posl.r ? posl.r.imya : '«' + posl.b.imya + '»' } : glavnoe(); podgotovit();
    const g = $('#gl'); g.className = G.st ? 'st' : ''; g.children[0].textContent = G.t; g.children[1].textContent = G.p; if (slT <= 0) $('#slovo').textContent = G.s; $('#zv').style.opacity = ''; $('#zv').innerHTML = I.zvezd() ? '<i></i>' + I.zvezd() : '';
    $('#rezh').style.visibility = ''; $('#rezh').innerHTML = P.rezhimy.filter(q => I.vzyato() >= q.s).map(q => `<button class="kn ${V.nov.includes(q.id) ? 'nov' : ''}" data-r="${q.id}" style="--c:${q.cv};--i:url(../../ik/${q.ik}.svg)">${q.imya}<small>${V.nov.includes(q.id) ? 'новое' : q.pod}</small></button>`).join('');
    const sl = I.sled(), p = $('#put'), n = 80 - I.vzyato(), est = I.vzyato() > 0 && (G.tip === 'rod' || G.tip === 'eshche' || G.tip === 'svoya') && sl; p.textContent = est ? `Поход: «${sl.imya}» ›` : I.vzyato() && sl && sl.k !== 'с5' ? `${D.sektora[sl.sektor]}. До Сердца ${n} ${n % 10 === 1 && n % 100 !== 11 ? 'бой' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'боя' : 'боёв'}` : ''; const m = mestoDoma(); p.style.top = Math.min(m.gy + m.R * m.sq * 0.97, m.oy - 118) + 'px';
    vkl(['verh', 'niz', ...(p.textContent && est ? ['put'] : p.textContent ? ['put'] : []), ...(itogT > 0 ? ['itog'] : [])]); p.dataset.b = est ? 1 : ''; if (itogT > 0) $('#zv').style.opacity = 0; }
  else if (r === 'final') { vkl([]); setTimeout(() => F && F.t < 8 && $('#prop').classList.add('on'), F && F.pov ? 300 : 3000); }
  else if (r === 'boj') vkl(['vyh']); else if (r === 'nebo') vkl(['karta', 'vyh']); else vkl([]);
}
const nachat = (g, ot) => {
  itogT = 0; slT = 0; posl = null; if (faza || svod) return; if (ZV === null && NA) nota(1, 0.02, 0.0001);
  if (g.tip === 'rod') { svod = { t: 0 }; Y.forEach(y => { y.vx = y.vy = 0; }); ui('sliyanie'); return; }
  if (g.r) V.nov = V.nov.filter(i => i !== g.r.id); vBoj(g, ot || [H.w / 2, H.h * 0.8], g.r ? 1.5 : g.tip === 'svoya' ? 1.2 : 0.75, g.z ? g.z.imya : g.r ? g.r.imya : g.b.imya, g.z ? g.z.slova : g.r ? g.r.kak : '');
};
$('#gl').onclick = () => { if (G.tip === 'eshche') { const d = posl; nachat(d.r ? { ...d, tip: 'rezhim' } : d.z ? { ...d, tip: 'svoya' } : d); } else nachat(G); };
$('#put').onclick = () => { if ($('#put').dataset.b) nachat({ tip: 'pohod', b: I.sled() }, mestoBoya(nomer(I.sled().k))); else otkrNebo(); };
$('#rezh').onclick = e => { const k = e.target.closest('.kn'); if (!k) return; const r = P.rezhimy.find(q => q.id === k.dataset.r), l = D.boi.filter(b => S.zv[b.k] && !b.strazh && b.pole.length > 6 && b.pole.length < 11), q = k.getBoundingClientRect(); nachat({ tip: 'rezhim', r, b: l[(V.schR * 7 + 3) % l.length] }, [q.x + q.width / 2, q.y + 20]); };
$('#vyh').onclick = () => { if (rez === 'boj') { rez = 'dom'; K = mestoDoma(); KC = K; kt = 1; BJ = null; ui('dom'); } else domoj(); };
$('#prop').onclick = () => { if (rez === 'final') { if (!V.para) Y.length = 0; konecFinala(); } };
$('#shest').onclick = () => { $('#sht').classList.add('on'); $('#sfin').style.display = I.projden() ? '' : 'none'; document.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('v', nast[b.dataset.t])); };
$('#sht').onclick = e => { const b = e.target.closest('button'); if (e.target.id === 'sht' || b && b.id === 'sgot') return $('#sht').classList.remove('on'); if (!b) return; if (b.dataset.t) { nast[b.dataset.t] = !nast[b.dataset.t]; localStorage.setItem('menu3_a3_nast', JSON.stringify(nast)); b.classList.toggle('v'); if (ZV) nast.zvuk ? ZV.resume() : ZV.suspend(); if (nast[b.dataset.t]) b.dataset.t === 'zvuk' ? nota(660, 0.3, 0.1) : drog(30); return; } if (b.dataset.k) { location.search = '?kto=' + b.dataset.k + '&snova=1'; return; } $('#sht').classList.remove('on'); if (b.id === 'sfin') nachatFinal(); if (b.id === 'szav') zavtra(); };
function zavtra() { I.zavtra(); posl = null; itogT = 0; slT = 0; if (!V.para && V.yadra.length === 2) { V.para = V.yadra; V.yadra = []; podgotovit(); } I.zapis(); Y.length = 0; ui('dom'); }

// ── Небо крупно: коснулся звезды — играешь этот бой ──
let NB = null; function otkrNebo() { if (!I.vzyato()) return; rez = 'nebo'; NB = { v: 0, vyb: null }; kamera(mestoNeba(), 0.8); const s = I.sled(); vybrat(s ? { b: s } : V.zvezdy.length ? { z: V.zvezdy[V.zvezdy.length - 1] } : { b: D.boi[79] }); itogT = 0; ui('nebo'); }
function vybrat(v) { NB.vyb = v; const k = $('#karta'), b = v.b, z = v.z; k.children[0].textContent = z ? z.imya : b.imya; k.children[1].textContent = z ? z.slova + (z.t ? `\nЛучшее время ${vr(z.t)}` : '') : S.zv[b.k] ? `${D.sektora[b.sektor]}. ${'★'.repeat(S.zv[b.k])}, лучшее время ${vr(S.t[b.k])}` + (b.porazh ? `\nВзято с ${b.porazh + 1}-й попытки` : '') : `${D.sektora[b.sektor]}. Следующий бой похода`; nota(520, 0.12, 0.05); }
function domoj() { rez = 'dom'; const r = K.rot; K.rot = Math.atan2(Math.sin(r), Math.cos(r)); kamera(mestoDoma(), 0.8); NB = null; Y.length = 0; ui('dom'); }
$('#kdom').onclick = domoj; $('#kigr').onclick = () => { const v = NB.vyb; NB = null; K = mestoDoma(); KC = K; kt = 1; nachat(v.z ? { tip: 'svoya', z: v.z } : { tip: 'staryj', b: v.b }, [H.w / 2, H.h * 0.4]); };
const zvezdaNeba = (X, Yy) => { let l = null, ld = 34; const sl = I.sled(); D.boi.forEach((b, i) => { if (!S.zv[b.k] && b !== sl) return; const m = mestoBoya(i), d = Math.hypot(m[0] - X, m[1] - Yy); if (d < ld) { ld = d; l = { b }; } }); V.zvezdy.forEach((z, i) => { const m = mestoSvoej(i), d = Math.hypot(m[0] - X, m[1] - Yy) - 8; if (d < ld) { ld = d; l = { z }; } }); return l; };

// ── Палец ──
let vniz = null; const pal = (chto, e) => {
  const X = e.clientX, Yy = e.clientY; if (chto === 'vniz') { try { H.c.setPointerCapture(e.pointerId); } catch (_) { } }
  if (rez === 'boj') return BJ.E.palec(chto, X, Yy);
  if (rez === 'nebo') { if (chto === 'vniz') { vniz = [X, Yy, K.rot, 0]; NB.v = 0; NB.pa = null; } else if (chto === 'hod' && vniz) { const a = Math.atan2(Yy - K.gy, X - K.gx); if (NB.pa != null) { let d = a - NB.pa; d = Math.atan2(Math.sin(d), Math.cos(d)); vniz[3] += Math.hypot(X - vniz[0], Yy - vniz[1]) > 8 ? 1 : 0; if (vniz[3]) { K.rot += d; NB.v = d * 60; } } NB.pa = a; } else if (chto === 'vverh' && vniz) { if (!vniz[3]) { const z = zvezdaNeba(X, Yy); if (z) vybrat(z); else if (Yy > H.h * 0.72) domoj(); } vniz = null; } return; }
  if (rez !== 'dom' || faza || svod) return;
  if (chto === 'vniz') { vniz = [X, Yy]; let l = -1, ld = 64; Y.forEach((y, i) => { const d = Math.hypot(y.x - X, y.y - Yy); if (d < ld) { ld = d; l = i; } }); if (l >= 0) { hv = l; GP = [X, Yy]; nota(gotova() ? 220 : 160, 0.3, 0.1); drog(10); if (itogT > 0) itogT = 0.01; } }
  if (chto === 'hod' && hv >= 0) GP = [X, Yy];
  if (chto === 'vverh' && vniz) { const d = Math.hypot(X - vniz[0], Yy - vniz[1]); if (hv >= 0) { if (gotova() && Math.hypot(Y[0].x - Y[1].x, Y[0].y - Y[1].y) < 125) { svod = { t: 0, p: Y.map(y => [y.x, y.y]) }; ui('sliyanie'); } else if (d < 8) skazat(gotova() ? 'Тяни одно ядро к другому' : Y.length < 2 ? 'Этому ядру нужна пара: сыграй ещё бой' : 'День не кончен. Звезда родится завтра'); hv = -1; gul(0, 0); } else if (d < 12 && K.ga && Math.hypot(X - K.gx, (Yy - K.gy) / K.sq) < K.R * 1.1) { if (I.projden() && Math.hypot(X - K.gx, Yy - K.gy) < 26) nachatFinal(); else otkrNebo(); } vniz = null; }
};
H.c.addEventListener('pointerdown', e => pal('vniz', e)); H.c.addEventListener('pointermove', e => pal('hod', e)); H.c.addEventListener('pointerup', e => pal('vverh', e)); H.c.addEventListener('pointercancel', e => { hv = -1; gul(0, 0); vniz = null; if (rez === 'boj' && BJ.E.B.put) BJ.E.B.put = null; });
addEventListener('resize', () => { gotovNebo(); zapK = ''; K = rez === 'nebo' ? mestoNeba() : mestoDoma(); KC = K; kt = 1; Y.length = 0; if (rez === 'dom') ui('dom'); });

// ── Кадр ──
function dvigYadra(dt, T) { yadraShag(dt, T); Y.forEach(y => { if (y.zhd) y.a = 0; }); pyl(dt, T); tekYadra().forEach((l, i) => Y[i] && yadroRis(Y[i], l, i, T)); podpisi(faza || svod ? 0 : 1 - sblizh * 2.5); }
function risDom(dt, T) {
  if (kt < 1) { kt = Math.min(1, kt + dt / kT); const u = pl(kt); for (const k in KC) K[k] = mix(KA[k], KC[k], u); if (kt === 1) K = { ...KC }; vesFon(K, T); } else pokoj(K);
  const tm = faza ? oz(sblizh) : sblizh * 0.75; if (tm > 0.01) { x.fillStyle = `rgba(3,2,10,${tm * 0.86})`; x.fillRect(0, 0, H.w, H.h); }
  kolybel(K, T, sblizh, 1 - sblizh * 0.25);
  const sl = I.sled(); if (sl && K.ga > 0.5 && !polety.length) { const m = mestoBoya(nomer(sl.k)), p = 0.5 + 0.5 * Math.sin(T * 3), st = sl.k === 'с5'; x.save(); x.globalAlpha = (K.ga - 0.5) * 2 * (1 - sblizh); if (st) { svet(x, K.gx, K.gy, 46 + 14 * p, '#ff3d8b', 0.5); kolco(K.gx, K.gy, 22 + 46 * (T * 0.5 % 1), 0.8 * (1 - T * 0.5 % 1)); N.serdce(x, K.gx, K.gy, K.R * 0.09, 1, T); } else { svet(x, ...m, 17 + 5 * p, CV.ya, 0.95); krest(...m, 30 + 9 * p, 0.95); kolco(...m, 8 + 20 * (T * 0.6 % 1), 0.8 * (1 - T * 0.6 % 1)); } x.restore(); }
  if (faza) { spiralShag(dt); if (rez !== 'dom') return; } 
  if (V.para && V.yadra.length) V.yadra.forEach((l, i) => { const X = K.ox + (i ? 34 : -34), Yy = K.oy + 88 + 2 * Math.sin(T + i * 2); if (!polety.length) { svet(x, X, Yy, 15, l.cv, 0.9 * (1 - sblizh)); } });
  if (faza === 'tish') { x.fillStyle = '#020108'; x.globalAlpha = 0.8; x.fillRect(0, 0, H.w, H.h); x.globalAlpha = 1; svet(x, SP.mx, SP.my, 26 * (1 - fT / 0.2) + 5, '#ffffff', 1); } else dvigYadra(dt, T);
  if (!Y.length && I.vzyato() === 0) [0, 1].forEach(i => { const X = K.ox + (i ? 78 : -80), Yy = K.oy + (i ? -36 : 30), p = 0.5 + 0.5 * Math.sin(T * 1.3 + i * 2); svet(x, X, Yy, 74 + 10 * p, i ? '#8fb4ff' : '#ff8fc0', 0.34 + 0.12 * p); svet(x, X, Yy, 13, '#ffffff', 0.35 + 0.25 * p); }); // два места, где зажгутся ядра
  risPolety(dt); if (slT > 0 && (slT -= dt) <= 0 && G) $('#slovo').textContent = G.s; if (itogT > 0 && (itogT -= dt) <= 0) { $('#itog').classList.remove('on'); $('#zv').style.opacity = ''; }
}
function risNebo(dt, T) { if (kt < 1) { kt = Math.min(1, kt + dt / kT); const u = pl(kt); for (const k in KC) K[k] = mix(KA[k], KC[k], u); } else if (!vniz && NB) { K.rot += NB.v * dt; NB.v *= Math.exp(-dt * 2.4); } x.fillStyle = '#04030c'; vesFon(K, T); if (!NB || !NB.vyb) return; const v = NB.vyb, m = v.z ? mestoSvoej(V.zvezdy.indexOf(v.z)) : mestoBoya(nomer(v.b.k)), p = 0.5 + 0.5 * Math.sin(T * 4); svet(x, ...m, 24 + 4 * p, '#ffffff', 0.95); krest(...m, 52 + 8 * p, 1); kolco(...m, 26 + 3 * p, 0.7); }
let pr = 0, nak = 0; function kadr(t) {
  requestAnimationFrame(kadr); if (document.hidden) { pr = t; return; } const d0 = (t - pr) / 1000; const zhiv = rez !== 'dom' && !(rez === 'nebo' && kt >= 1 && !vniz && Math.abs(NB ? NB.v : 0) < 0.02) || hv >= 0 || faza || svod || polety.length || vspy.length || kt < 1 || sblizh > 0.02; if (!zhiv && d0 < 0.03) return; pr = t; const dt = Math.min(0.05, d0), T = t / 1000; if (!H.w) return;
  RT += dt; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (rez === 'dom') risDom(dt, T); else if (rez === 'final') risFinal(dt, T); else if (rez === 'vhod') risVhod(dt, T); else if (rez === 'boj') risBoj(dt, T); else if (rez === 'nebo') risNebo(dt, T);
}
if (TEST) { window.__proba = Object.assign(window.__proba || {}, { I, P, D, V, Y, rodit, poedinok, H, zavtra, izBoya, nachatFinal, sost: () => ({ rez, faza, sblizh, t: F && F.t, RT }), konec: () => { } }); }
await document.fonts.load('800 20px Unbounded').catch(() => { }); await document.fonts.load('600 14px Inter').catch(() => { });
if (I.projden() && !V.fin) nachatFinal(); else ui('dom'); requestAnimationFrame(kadr);
