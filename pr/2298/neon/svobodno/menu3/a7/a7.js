// a7.js — «Взял — твоё». Одно небо: внизу ты, наверху соперник. Победил — его мир опускается под палец.
import { zagruzit, holst, svet, nota, boj, CV, KTO } from '../osnova/osnova.js';
import { shar, dyra, DK } from './tela.js';
import { tumannost, zvezdy, galaktika, mesto, pyatno, rnd, CVS } from './nebo.js';
const Q = new URLSearchParams(location.search), $ = i => document.getElementById(i);
const [I] = await Promise.all([zagruzit('a7'), ...['700 20px Unbounded', '500 14px Inter'].flatMap(f => ['Игра', '01'].map(t => document.fonts.load(f, t))).map(p => p.catch(() => { }))]);
const H = holst(), X = H.x, D = I.D, BOI = D.boi, S = I.st.svoe, NOM = Object.fromEntries(BOI.map((b, i) => [b.k, i]));
S.dolya = S.dolya || {}; S.por = S.por || {}; S.zol = S.zol || {}; S.br = S.br || 0; S.ro = S.ro || 0; S.ya = S.ya == null ? D.duel.ya : S.ya; S.on = S.on == null ? D.duel.on : S.on; S.dr = S.dr || 0;
const zvz = new Image(96, 96); zvz.src = '../../../ik/round-star.svg'; let zvC = null; zvz.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.drawImage(zvz, 0, 0, 96, 96); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffdf9a'; x.fillRect(0, 0, 96, 96); zvC = c; };

// ── Мелочи ──
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, gl = t => (t = lim(t, 0, 1), t * t * (3 - 2 * t)), mezh = (t, a, b) => gl((t - a) / (b - a));
const tyazh = t => { const s = 1 - Math.pow(1 - t, 1.55); return s * s * s * (s * (6 * s - 15) + 10); };   // тяжёлый разгон, долгая посадка
const plav = t => gl(t), vyhod = t => 1 - Math.pow(1 - t, 3);
const slovo = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const mirov = n => `${n} ${slovo(n, 'твой мир', 'твоих мира', 'твоих миров')}`, vremya = t => `${Math.floor(t / 60)}:${String(Math.round(t) % 60).padStart(2, '0')}`;
const POR = ['', 'первой', 'второй', 'третьей', 'четвёртой', 'пятой', 'шестой', 'седьмой', 'восьмой', 'девятой', 'десятой', 'одиннадцатой', 'двенадцатой'], popyt = n => n >= 3 && n < 12 ? `С ${POR[n + 1]} попытки` : '';
const ROZ = [255, 61, 139], GOL = [37, 224, 255], ZOL = [255, 200, 110], REZH = { brosok: ['Бросок', 'в Бросок'], roj: ['Рой', 'в Рой'], david: [D.duel.drug, 'с Давидом'], snova: ['Поход', 'снова'] };
function txt(s, x, y, r, a = 1, cv = '#fff', sh = 'Unbounded', v = 700, al = 'center', shir = H.w - 40) { if (a < 0.01 || !s) return; X.globalAlpha = Math.min(1, a); X.font = `${v} ${r}px ${sh}, system-ui, sans-serif`; const w = X.measureText(s).width; if (w > shir) X.font = `${v} ${r * shir / w}px ${sh}, system-ui, sans-serif`; X.textAlign = al; X.textBaseline = 'middle'; X.fillStyle = cv; X.fillText(s, x, y); X.globalAlpha = 1; }
const inter = (s, x, y, r, a, cv = '#b9bfe0', v = 500, al) => txt(s, x, y, r, a, cv, 'Inter', v, al);
const zvezda = (x, y, r, a = 1) => { if (!zvC || a < 0.01) return; X.globalAlpha = Math.min(1, a); X.drawImage(zvC, x - r, y - r, r * 2, r * 2); X.globalAlpha = 1; };
// ── Движения ──
let dv = [], skor = 1, skoro = false; const dvig = (o, k, T, e = tyazh, z = 0, f) => { dv = dv.filter(d => d.o !== o || !Object.keys(k).some(q => q in d.k) || (d.z > 0 && z > d.z)); dv.push({ o, k, T, e, z, f, t: 0, s: null }); };
const cherez = (z, f) => dv.push({ o: {}, k: {}, T: 0.001, e: plav, z, f, t: 0, s: null });
function hodDv(dt) { for (const d of dv.slice()) { if ((d.z -= dt) > 0) continue; if (!d.s) d.s = Object.fromEntries(Object.keys(d.k).map(q => [q, d.o[q]])); d.t += dt; const u = Math.min(1, d.t / d.T), e = d.e(u); for (const q in d.k) d.o[q] = d.s[q] + (d.k[q] - d.s[q]) * e; if (u >= 1) { d.vse = true; d.f && d.f(); } } dv = dv.filter(d => !d.vse); }

// ── Тела ──  vid: mir | dyra;  ukr: '' | brosok | roj | david
const telo = (b, vid = 'mir', ukr = '', q = {}) => ({ i: b ? NOM[b.k] : 0, sek: b ? b.sektor : 0, b, vid, ukr, x: 0, y: 0, r: 10, a: 1, spin: Math.random(), cv: ROZ, kt: 0.42, yark: 1, zarya: 0, moya: 0, t: 0, ...q });
const mestoTela = { x: 0, y: 0 };
function risTelo(o, dt) {
  if (o.a < 0.01 || o.r < 0.4) return; o.t += dt; o.spin += dt * 0.012; X.globalAlpha = o.a; const c = o.cv.map(Math.round), hx = '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  if (o.vid === 'dyra') { const R = o.r * DK; if (o.r > 6) svet(X, o.x, o.y, R * 1.15, '#ff9d4a', 0.2 * o.yark); X.globalCompositeOperation = 'source-over'; X.drawImage(dyra(o, o.r > 90 ? 512 : 384), o.x - R, o.y - R, R * 2, R * 2); X.globalAlpha = 1; return; }
  if (o.r < 5) { X.globalCompositeOperation = 'lighter'; const s = o.r * 4; X.drawImage(pyatno(o.cv === ROZ ? '#ff6ba6' : '#9ff2ff'), o.x - s, o.y - s, s * 2, s * 2); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; return; }
  X.globalCompositeOperation = 'lighter'; const s = o.r * 2.5; X.globalAlpha = o.a * 0.4 * o.yark; const pn = o.cv === ROZ ? '#ff3d8b' : o.cv === ZOL ? '#ffc86e' : '#25e0ff'; X.drawImage(pyatno(pn), o.x - s, o.y - s, s * 2, s * 2); X.globalCompositeOperation = 'source-over'; X.globalAlpha = o.a;
  const kolco = p => { X.save(); X.translate(o.x, o.y); X.rotate(-0.42); X.scale(1, 0.24); const g = X.createLinearGradient(-o.r * 2, 0, o.r * 2, 0); g.addColorStop(0, '#fff0d0'); g.addColorStop(0.5, '#d8a764'); g.addColorStop(1, '#8a6238'); X.strokeStyle = g; const nn = o.r > 34 ? 16 : 5; for (let n = 0; n < nn; n++) { const u = n / (nn - 1); X.globalAlpha = o.a * (u > 0.6 && u < 0.72 ? 0.06 : (0.25 + 0.55 * Math.abs(Math.sin(n * 2.4 + 1))) * (1 - 0.5 * u)); X.lineWidth = o.r * 0.62 / nn + 0.3; X.beginPath(); X.arc(0, 0, o.r * (1.38 + 0.62 * u), p ? 0 : Math.PI, p ? Math.PI : Math.PI * 2); X.stroke(); } X.restore(); };
  const roj = p => { X.globalCompositeOperation = 'lighter'; const r = rnd(o.i + 77); for (let n = 0; n < 46; n++) { const R = o.r * (1.25 + r() * 0.75), w = o.t * (0.35 + r() * 0.5) + r() * 6.3, nk = r() * 3.1, u = Math.cos(w) * R, v = Math.sin(w) * R, z = v * Math.cos(nk * 0.3 + 0.3); if (z > 0 !== p) continue; const px = o.x + u * Math.cos(nk) - v * 0.45 * Math.sin(nk), py = o.y + u * Math.sin(nk) + v * 0.45 * Math.cos(nk), q = Math.max(1.6, o.r * (0.06 + r() * 0.07)); X.globalAlpha = o.a * 0.95; X.drawImage(pyatno('#a8f4ff'), px - q * 1.6, py - q * 1.6, q * 3.2, q * 3.2); } X.globalCompositeOperation = 'source-over'; X.globalAlpha = o.a; };
  if (o.ukr === 'brosok') kolco(false); if (o.ukr === 'roj') roj(false);
  if (o.ukr === 'david') { X.globalCompositeOperation = 'lighter'; const q = o.r * (3.1 + 0.12 * Math.sin(o.t * 1.3)); X.globalAlpha = o.a * 0.8; X.drawImage(pyatno('#ffb648'), o.x - q, o.y - q, q * 2, q * 2); X.globalCompositeOperation = 'source-over'; X.globalAlpha = o.a; }
  X.drawImage(shar(o, o.r > 34 ? 256 : 128), o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
  if (o.ukr === 'brosok') kolco(true); if (o.ukr === 'roj') roj(true); X.globalAlpha = 1;
}

// ── Кто наверху и кто рядом ──
const strazhej = () => BOI.filter(b => b.strazh && I.st.zv[b.k]).length, vzyatye = () => BOI.filter(b => I.st.zv[b.k]);
const gost = m => { const v = vzyatye().slice().sort((a, b) => (b.porazh || 0) - (a.porazh || 0) || NOM[a.k] - NOM[b.k]).slice(0, 24); return v[(I.st.den * 2 + m) % v.length]; };   // самые трудные из взятых, каждый день другой
function sostav() {
  const n = I.vzyato(), str = BOI.filter(b => b.strazh); let gl; const r = [];
  if (!I.projden()) gl = { b: I.sled(), m: 'pohod' }; else if (S.br < 5) gl = { b: str[S.br], m: 'brosok', st: S.br }; else if (S.ro < 5) gl = { b: str[S.ro], m: 'roj', st: S.ro }; else gl = { b: gost(0), m: 'brosok' };
  if (strazhej() >= 1 && gl.m !== 'brosok') r.push({ b: gost(0), m: 'brosok' });
  if (n >= 5) r.push({ b: BOI[0], m: 'david' });
  if (strazhej() >= 3 && gl.m !== 'roj') r.splice(gl.m === 'brosok' ? 0 : 2, 0, { b: gost(1), m: 'roj' });
  return [gl, r];
}
const dyraLi = c => c.m === 'pohod' && c.b.k === 'с5', cvet = c => c.m === 'david' ? ZOL : ROZ;
const novoe = c => Object.assign(telo(c.b, dyraLi(c) ? 'dyra' : 'mir', REZH[c.m] ? c.m : '', { cv: cvet(c), kt: c.m === 'david' ? 0.75 : c.m === 'pohod' ? 0.42 : 0.2, zarya: (c.m === 'pohod' && S.dolya[c.b.k]) || 0 }), { c });
const imya = c => c.m === 'pohod' || c.m === 'snova' ? c.b.imya : c.m === 'david' ? D.duel.drug : REZH[c.m][0];
function podpis(c) {
  if (c.m === 'david') return `${S.ya} : ${S.on}`; if (c.m === 'snova') return [`★ ${I.st.zv[c.b.k]}`, vremya(I.st.t[c.b.k]), popyt(c.b.porazh || S.por[c.b.k])].filter(Boolean).join('  ·  ');
  if (c.m !== 'pohod') return c.st != null ? `${c.b.imya}, ${c.st + 1} из 5` : c.b.imya;
  const d = S.dolya[c.b.k]; if (d) return `Почти. Ты держал ${Math.round(d * 100)}%`;
  if (c.b.k === 'с5') return 'Последний. Возьми его'; if (c.b.strazh) return ['Возьми, и откроется Бросок', '', 'Возьми, и откроется Рой', ''][c.b.sektor] || 'Дальше новый сектор';
  if (!I.vzyato()) return 'Возьми, и он станет твоим'; const o = BOI.slice(NOM[c.b.k]).findIndex(b => b.strazh); return `До Стража ${o} ${slovo(o, 'бой', 'боя', 'боёв')}`;
}

// ── Сцена ──
const K = { p: 0, v: 0, dim: 0, pov: 0.5, ta: 0, luna: 0, gig: 0, gal: 0, boj: 0, pole: 0, itog: 0, neb: 0, luch: 0, nov: 0 }; // p — наклон камеры: 0 дом, 1 всё небо
let rezhim = 'vhod', ya, op, luny = [], padaet = null, B = null, B2 = null, itog = null, F = null, sekt = 0, sektB = 0, sektT = 1, vybor = null, zvPok = I.zvezd(), vspy = [], t0 = 0, ozhid = 0, pal = null, dlg = 0, zvukEst = true;
const G = galaktika(), G2 = galaktika(), RYA = 60, ROP = 68, RDY = 50;
let zvD, zvB, Y = {};
function razmetka() {
  const w = H.w, h = H.h; zvD = zvezdy(w, h, 170, 0.75, 5, 0.75); zvB = zvezdy(w, h, 26, 1.5, 9, 0.9);
  const b = boj(BOI[1], H, null), a = b.mesto({ X: 0, Y: -5.6, r0: 1 }), c = b.mesto({ X: 0, Y: 5.6, r0: 1 });
  Y = { ya: a.y, op: Math.max(c.y + 34, H.bez.verh + 158), niz: h - Math.max(H.bez.niz, 16) - 24, verh: Math.max(H.bez.verh, 8) + 24, gal: a.y + (h - a.y) * 0.62, nebo: H.bez.verh + 74 + w * 0.46, cx: w / 2 }; Y.cp = mix(Y.op, Y.ya, 0.615);
  Y.luna = [[52, mix(Y.op, Y.ya, 0.74)], [w - 52, mix(Y.op, Y.ya, 0.74)], [52, mix(Y.op, Y.ya, 0.42)]];
}
const naMesto = () => { ya.x = Y.cx; ya.y = Y.ya; op.x = Y.cx; op.y = Y.op; luny.forEach((o, n) => { o.x = Y.luna[n][0]; o.y = Y.luna[n][1]; }); };
addEventListener('resize', () => { razmetka(); if (rezhim === 'dom') naMesto(); });
const krasit = () => { G.chisto(); BOI.forEach((b, i) => I.st.zv[b.k] && G.zazhech(i, I.st.zv[b.k])); Object.keys(S.zol).forEach(k => G.zazhech(NOM[k], 3, 0.8, true)); };
const cvYa = b => telo(b, 'mir', '', { cv: GOL, kt: 0.64, yark: 1.05, amb: 0.2, zhar: 0.3 });
const novYa = () => I.projden() ? telo(null, 'dyra', '', { cv: GOL, moya: 1, r: RDY + 6 }) : cvYa(vzyatye().slice(-1)[0] || { k: '1.1', sektor: 2 });
const ryad = (z = 0) => { K.luna = 0; luny = luny.map ? luny : []; luny.forEach((o, n) => { o.x = Y.luna[n][0]; o.y = Y.luna[n][1]; o.r = 21; }); dvig(K, { luna: 1 }, 1.1, vyhod, z); };
function dom(z = 0, vhod) { // собрать дом: новый соперник выходит из глубины
  const [g, r] = sostav(); op = novoe(g); luny = r.map(novoe); B2 = boj(g.b, H, null); Object.assign(op, { x: Y.cx, y: Y.op - 92, r: vhod ? 8 : 1.5, a: 0 }); const T = vhod ? 1.1 : 2.1;
  dvig(op, { y: Y.op, r: op.vid === 'dyra' ? RDY : ROP }, T, tyazh, z); dvig(op, { a: 1 }, T * 0.5, plav, z); K.ta = 0; dvig(K, { ta: 1 }, 0.6, plav, z + T * 0.72); K.pole = 0; dvig(K, { pole: 1 }, 1, plav, z + T * (vhod ? 0.45 : 0.95)); ryad(z + T * 0.45);
  const s = I.projden() ? 5 : g.b.sektor; if (s !== sekt) { sektB = sekt; sekt = s; sektT = 0; } K.gig = 0; dvig(K, { gig: 1 }, T, tyazh, z * 0.6);
}
function ugly() { $('nast').classList.toggle('est', rezhim === 'dom' || rezhim === 'nebo'); $('vyh').classList.toggle('est', rezhim === 'boj'); }
const stat = r => { rezhim = r; ugly(); };

// ── Начать: дом просыпается полем ──
function nachat(o = op) {
  if (!['dom', 'nebo', 'slova'].includes(rezhim)) return; if (rezhim === 'pereezd') dovesti();
  const c = o.c; nota(110, 0.7, 0.16); nota(165, 0.5, 0.08, 'triangle', 0.06); if (rezhim === 'nebo') { dvig(K, { p: 0, neb: 0 }, 1, tyazh); if (vybor) { o = op = Object.assign(novoe(vybor), { x: Y.cx, y: Y.op - 60, r: 3, a: 0 }); } }
  const izLuny = luny.indexOf(o); if (izLuny >= 0) { const s = op; luny[izLuny] = s; op = o; dvig(s, { a: 0 }, 0.3, plav); }
  const cc = o.c || c, dolgo = o.r < 40 ? 0.75 : 0.42; stat('prosyp'); vybor = null; itog = null; B = boj(cc.b, H, r => konecBoya(cc, r)); if (cc.m === 'brosok') B.bezLinii = true; B2 = B; B.t0 = 0;
  const a = B.pl.find(p => p.tip === 'h' && p.v === 1) || B.pl[0], e = B.pl.find(p => p.tip === 'h' && p.v === 2) || B.pl[1], A = B.mesto(a), E = B.mesto(e);
  dvig(K, { ta: 0, luna: 0, nov: 0, itog: 0 }, 0.25, plav); dvig(K, { dim: 1, gig: 0 }, dolgo, plav); dvig(K, { pole: 2 }, dolgo, tyazh); dvig(K, { boj: 1 }, 0.3, plav, dolgo - 0.12, () => stat('boj')); dvig(ya, { x: A.x, y: A.y, r: ya.vid === 'dyra' ? A.r * 0.9 : A.r }, dolgo, tyazh); dvig(op, { x: E.x, y: E.y, r: op.vid === 'dyra' ? E.r * 0.9 : E.r, a: 1 }, dolgo, tyazh);
}
function vyjti() { if (rezhim !== 'boj') return; B.konec = 9; dvig(K, { boj: 0, dim: 0, gig: 1 }, 0.5, plav); domoj(0.1); }
function domoj(z) { // вернуть те же тела на места дома
  stat('pereezd'); dvig(ya, { x: Y.cx, y: Y.ya, r: I.projden() ? RDY + 6 : RYA }, 0.9, tyazh, z); if (op.c.m === 'snova') { dvig(op, { a: 0 }, 0.4, plav, z); cherez(z + 0.4, () => { dom(0); }); cherez(z + 1.6, () => stat('dom')); return; }
  dvig(op, { x: Y.cx, y: Y.op, r: op.vid === 'dyra' ? RDY : ROP }, 0.9, tyazh, z); dvig(K, { pole: 1 }, 0.9, tyazh, z); dvig(K, { ta: 1 }, 0.5, plav, z + 0.6); ryad(z + 0.4); cherez(z + 0.7, () => stat('dom'));
}
// ── Конец боя ──
function konecBoya(c, r) {
  const k = c.b.k, B0 = B; dvig(K, { boj: 0 }, 0.4, plav, 0.08); dvig(K, { dim: 0 }, 1, plav, 0.3); const bylo = strazhej(), n = NOM[k];
  if (!r.pobeda) { // поражение: твой свет остаётся на его мире
    if (c.m === 'david') S.on++; else if (c.m === 'pohod') { S.por[k] = (S.por[k] || 0) + 1; } I.itog(k, r); op.cv = cvet(c); stat('pereezd'); if (c.m === 'pohod') { const d = lim(r.luchshaya, 0.03, 0.97), s = S.dolya[k] || 0; S.dolya[k] = Math.max(d, s); op.zarya = s; dvig(op, { zarya: S.dolya[k] }, 1.6, tyazh, 0.8); } I.zapis(); dvig(K, { gig: 1 }, 0.9, tyazh, 0.6); domoj(0.45); return; }
  let q = {}; const bylZv = I.zvezd(), por = S.por[k] || 0; if (c.m === 'pohod' || c.m === 'snova') q = I.itog(k, r); else { I.st.sygrano++; if (c.m === 'david') { S.ya++; S.dr++; } else { S.zol[k] = 1; if (c.st != null) c.m === 'brosok' ? S.br++ : S.ro++; } } delete S.dolya[k]; I.zapis();
  if (c.m === 'pohod' && I.projden()) { final(); return; }
  const otkr = c.m === 'pohod' && strazhej() > bylo ? { 1: 'Теперь твой и Бросок', 3: 'Теперь твой и Рой' }[strazhej()] : c.m === 'pohod' && I.vzyato() === 5 ? 'Теперь можно вдвоём' : '';
  itog = { zv: r.zv, t: r.t, s: otkr || (q.novaya && popyt(por)) || (q.rekord && 'Быстрее, чем раньше') || (c.m === 'david' && `${S.ya} : ${S.on}`) || '', por: q.novaya && por >= 3 ? por : 0, zv0: bylZv, zv1: I.zvezd() };
  stat('pereezd'); pereezd(c, n, q.novaya);
}
function pereezd(c, n, nov) {
  const st = ya, vz = op, dy = st.vid === 'dyra', z = 0.38; K.itog = 0; dvig(K, { itog: 1 }, 0.45, vyhod, 0.25); dvig(K, { itog: 2 }, 0.6, plav, 2.75);
  vz.cv = GOL; vz.zarya = 0; vspy.push({ x: vz.x, y: vz.y, r: 210, t: 0, T: 0.9, cv: '#25e0ff' }); dvig(vz, { kt: 0.64, yark: 1.05 }, 0.6, plav); vz.amb = 0.2; vz.zhar = 0.3; if (vz.ukr === 'david') vz.cv = ZOL;
  dvig(K, { v: K.v + H.h * 0.62 }, 2.1, tyazh, z); dvig(K, { pole: 3 }, 1.5, tyazh, 0.42);
  const cel = G.tochka(n, Y.cx, Y.gal, H.w * 0.8, 0.27, K.pov), vsp = () => { G.zazhech(n, I.st.zv[c.b.k] || 2, 1, !!S.zol[c.b.k]); vspy.push({ x: cel[0], y: cel[1], r: 120, t: 0, T: 1.1, cv: c.m === 'pohod' ? CVS[c.b.sektor] : '#ffd98a' }); nota(880, 0.6, 0.06, 'triangle'); };
  if (dy) { // твоя — дыра: взятый мир падает в неё светом
    dvig(st, { x: Y.cx, y: Y.ya, r: RDY + 6 }, 1.1, tyazh, 0.1); dvig(vz, { y: Y.ya - 14 }, 1.75, t => t * t * (0.4 + 0.6 * t), z); dvig(vz, { x: Y.cx + 46 }, 0.9, plav, z); dvig(vz, { x: Y.cx }, 0.8, plav, z + 0.95); dvig(vz, { r: 58 }, 0.8, plav, z); dvig(vz, { r: 1 }, 0.75, t => t * t, z + 1.0); padaet = vz; cherez(z + 1.72, () => { padaet = null; vspy.push({ x: Y.cx, y: Y.ya, r: 230, t: 0, T: 1.1, cv: '#ffc27a' }); st.yark = 1.9; dvig(st, { yark: 1 }, 1.6, vyhod); vsp(); });
  } else { // взятый мир опускается под палец; прежний уходит вниз, в твою галактику
    padaet = st; padaet.pod = true; dvig(st, { x: cel[0], y: cel[1] }, 1.45, tyazh, 0.42); dvig(st, { r: 2.2 }, 1.35, plav, 0.42); cherez(1.85, () => { padaet = null; vsp(); });
    ya = vz; ya.ukr = vz.ukr === 'david' ? '' : vz.ukr; dvig(vz, { y: Y.ya }, 1.95, tyazh, z); dvig(vz, { x: Y.cx - 30 }, 0.95, plav, z); dvig(vz, { x: Y.cx }, 1.15, plav, z + 0.95); dvig(vz, { r: RYA * 1.42 }, 1.05, plav, z); dvig(vz, { r: RYA }, 1.0, plav, z + 1.05); cherez(z + 1.8, () => { nota(98, 0.8, 0.13); ya.ukr = ''; if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) { } }); dvig(vz, { spin: vz.spin + 0.3 }, 2.1, tyazh, z);
  }
  op = telo(c.b, 'mir', '', { a: 0 }); op.c = c; K.ta = 0; K.luna = 0; cherez(z + 0.55, () => dom(0)); cherez(z + 2.35, () => stat('dom'));
}
const dovesti = () => { skor = 5; };

// ── Финал ──  путь вспыхивает рукав за рукавом, наматывается на дыру, дыра опускается к тебе и проходит сквозь экран
const F_R = 1.12, F_N = 1.7, F_V = F_N + 5 * F_R + 0.15, F_K = { vit: F_V + 1.7, sk: F_V + 3.0, son: F_V + 3.1, kon: F_V + 5.1 };
function final(povtor) {
  stat('final'); const h0 = op && op.vid === 'dyra' && op.a > 0.5 ? { x: op.x, y: op.y, r: op.r } : { x: Y.cx, y: Y.op, r: RDY }; F = { t: 0, h: telo(null, 'dyra', '', { ...h0, moya: 0 }), h0, gor: -1, ya0: ya && ya.vid !== 'dyra' ? ya : null, povtor };
  G2.chisto(); krasit(); BOI.forEach((b, i) => i < 79 && G2.zazhech(i, 1, 0.16)); K.ta = K.luna = K.pole = K.itog = 0; K.gig = 0; K.neb = 0; dvig(K, { dim: 0 }, 0.6, plav); dv = dv.filter(d => d.o !== ya); op && (op.a = 0); padaet = null;
  if (F.ya0) { const c = G.tochka(78, Y.cx, V0(), H.w * 0.46, 1, K.pov + 0.1); dvig(F.ya0, { x: c[0], y: c[1], r: 1 }, 1.5, tyazh, 0.1); }
  F.trud = [0, 1, 2, 3, 4].map(s => { const v = BOI.filter(b => b.sektor === s).sort((a, b) => (b.porazh || 0) - (a.porazh || 0))[0]; return popyt(v.porazh) ? `${v.imya}: ${popyt(v.porazh).toLowerCase()}` : 'Все 16 миров твои'; }); nota(65, 2.4, 0.16);
}
const V0 = () => Math.max(Y.nebo + 24, H.h * 0.41);
function risFinal(dt) {
  const f = F, t = f.t += dt, R = H.w * 0.46, gy = V0(), h = f.h, W = H.w, V = H.h; h.t += dt; K.pov += dt * 0.09;
  for (; f.gor < 79 && t > F_N + Math.floor((f.gor + 1) / 16) * F_R + (((f.gor + 1) % 16) / 15) * F_R * 0.85;) { const i = ++f.gor, b = BOI[i], tr = (b.porazh || 0) >= 3; G2.zazhech(i, I.st.zv[b.k] || 1, 0.82); const [x, y] = G.tochka(i, 0, 0, 1, 1, 0); vspy.push({ m: [x, y], r: b.strazh ? 95 : tr ? 80 : 30, t: 0, T: b.strazh || tr ? 0.9 : 0.45, cv: tr ? '#ff5c9b' : CVS[b.sektor], cv2: tr && '#ffdf9a' }); if (i % 2 === 0 || b.strazh) nota(196 * Math.pow(2, i / 34), b.strazh ? 0.7 : 0.22, b.strazh ? 0.12 : 0.045, 'triangle'); }
  const p = tyazh(lim(t / 1.7, 0, 1)), vit = Math.pow(lim((t - F_V - 0.75) / (F_K.vit - F_V + 0.75), 0, 1), 1.4), na = 1 + 0.05 * lim((t - F_N) / 6, 0, 1), vs = 1 + 0.3 * mezh(t, F_V - 0.1, F_V + 0.35) * (1 - mezh(t, F_V + 0.5, F_V + 1.4));
  if (t < F_K.sk) {
    fon(dt, 0, 0.35 * p);
    const cy = mix(Y.gal, gy, p); f.par = [W / 2, cy, mix(W * 0.8, R, p) * na, mix(0.27, 1, p), K.pov]; G2.ris(X, W / 2, cy, f.par[2], f.par[3], K.pov, mix(0.6, 1, p) * vs * (1 - mezh(vit, 0.85, 1)), vit);
    vspyshki(dt, f.par); if (f.ya0 && t < 1.7) risTelo(f.ya0, dt);
    // дыра: сперва уходит вглубь, в середину рукавов; потом опускается к тебе, как все миры до неё, и не останавливается
    const s = lim((t - F_V - 0.8) / (F_K.sk - F_V - 0.8), 0, 1), k = Math.pow(s, 1.12); h.x = W / 2; h.r = mix(f.h0.r, 9, p) * Math.pow(V * 1.55 / 9, k); h.y = mix(mix(f.h0.y, gy, p), Y.ya, gl(s * 1.35)); h.yark = 0.85 + 0.5 * vit + 0.4 * (vs - 1); h.moya = 0.6 * mezh(s, 0.3, 0.9);
    risDyru(h); if (h.r > 60) luchi(t, h, gl((h.r - 60) / 240));
    const n = Math.floor((t - F_N) / F_R), q = (t - F_N) / F_R - n, ty = gy + R + 62;
    if (t >= F_N && n < 5) { const a = mezh(q, 0, 0.14) * (1 - mezh(q, 0.9, 1)); txt(D.sektora[n], W / 2, ty + 8 * (1 - gl(q * 5)), 34, a, CVS[n], 'Unbounded', 800); inter(f.trud[n], W / 2, ty + 38, 17, a, '#fff', 500); }
    const a2 = mezh(t, F_V - 0.05, F_V + 0.2) * (1 - mezh(t, F_V + 1.15, F_V + 1.6)); txt('Весь путь твой', W / 2, ty + 10, 30, a2, '#fff3d8', 'Unbounded', 800);
  } else {
    if (!f.dom) { f.dom = true; K.p = 0; ya = novYa(); ya.x = Y.cx; ya.y = Y.ya; const [g, r] = sostav(); op = novoe(g); luny = r.map(novoe); B2 = boj(g.b, H, null); op.a = 0; sekt = sektB = 5; sektT = 1; K.gal = 1; nota(55, 1.6, 0.2); }
    // по ту сторону: дыра сжимается до твоего мира под пальцем и открывает небо, где весь путь горит
    const s = tyazh(lim((t - F_K.son) / (F_K.kon - F_K.son), 0, 1)); h.r = V * 1.55 * Math.pow((RDY + 6) / (V * 1.55), s); h.x = W / 2; h.y = Y.ya; h.moya = mix(0.6, 1, s); h.yark = 1.35 - 0.35 * s;
    fon(dt, 0, 0); G.ris(X, W / 2, Y.gal, W * 0.8 * (1 + 1.2 * (1 - s)), 0.27, K.pov, 1.25); vspyshki(dt);
    risDyru(h); luchi(t, h, 1 - mezh(t, F_K.son + 0.5, F_K.son + 1.25));
    f.slova = mezh(t, F_K.son + 0.75, F_K.son + 1.6); slovaFinala(f.slova, mezh(t, F_K.kon - 0.1, F_K.kon + 0.6), dt);
    if (t > F_K.kon + 0.5) { S.final = 1; I.zapis(); zvPok = I.zvezd(); Object.assign(ya, { r: h.r, t: h.t }); K.slova = 1; K.nov = 1; F = null; Object.assign(op, { x: Y.cx, y: Y.op - 76, r: 2, a: 0 }); dvig(op, { y: Y.op - 24, r: 48, a: 1 }, 2, tyazh); stat('slova'); }
  }
}
function luchi(t, h, l) { // внутри дыры видно, как летишь сквозь неё
  if (l < 0.01) return; const V = H.h; X.save(); X.beginPath(); X.arc(h.x, h.y, h.r * 0.95, 0, 7); X.clip(); X.globalCompositeOperation = 'lighter'; const r = rnd(3), tt = t - F_V, y0 = mix(h.y, V * 0.46, gl((h.r - 200) / 500));
  const sr = Math.min(h.r * 0.9, 420); X.globalAlpha = 0.42 * l; X.drawImage(pyatno('#4fa8ff'), h.x - sr, y0 - sr, sr * 2, sr * 2); X.globalAlpha = 0.7 * l; X.drawImage(pyatno('#e8f6ff'), h.x - sr * 0.16, y0 - sr * 0.16, sr * 0.32, sr * 0.32); X.lineCap = 'round';
  for (let n = 0; n < 190; n++) { const an = r() * 6.283, v = 90 + r() * 420, d = 14 + (v * tt + r() * 620) % (V * 0.72), L = 3 + d * 0.2; X.globalAlpha = l * lim(d / 130, 0, 1) * (0.35 + 0.6 * r()); X.strokeStyle = r() < 0.6 ? '#bfeaff' : '#ffdcae'; X.lineWidth = 0.6 + d / 300; const c = Math.cos(an), q = Math.sin(an); X.beginPath(); X.moveTo(h.x + c * d, y0 + q * d); X.lineTo(h.x + c * (d + L), y0 + q * (d + L)); X.stroke(); }
  X.restore(); X.globalAlpha = 1;
}
function risDyru(h) { const R = h.r * DK; X.globalAlpha = 1; if (h.r > 5) svet(X, h.x, h.y, Math.min(R, H.h) * 1.1, '#ff9d4a', 0.25 * h.yark); const kr = gl((h.r - 130) / 190); if (kr < 1) { X.globalAlpha = 1 - kr * 0.999; X.drawImage(dyra(h, h.r > 60 ? 512 : 384), h.x - R, h.y - R, R * 2, R * 2); X.globalAlpha = 1; }
  if (kr > 0) { X.save(); X.globalAlpha = kr; X.fillStyle = '#020107'; X.beginPath(); X.arc(h.x, h.y, h.r, 0, 7); X.fill(); const g = X.createRadialGradient(h.x, h.y, h.r * 0.93, h.x, h.y, h.r * 1.75); [[0, '#ff9a3c00'], [0.05, '#ffb35c55'], [0.085, '#fff6e2'], [0.115, '#ffdf9a'], [0.2, '#ff9d4a99'], [0.3, '#ffb35c66'], [0.36, '#7fd8ff55'], [0.6, '#25a0ff22'], [1, '#25a0ff00']].forEach(q => g.addColorStop(...q)); X.globalCompositeOperation = 'lighter'; X.fillStyle = g; X.beginPath(); X.arc(h.x, h.y, h.r * 1.75, 0, 7); X.fill(); X.restore(); } }
const D0 = new Date(BOI[0].kogda), D1 = new Date(BOI[79].kogda);
function slovaFinala(a, b, dt) {
  const y = mix(Y.op, Y.ya, 0.37), m = 1 - 0.06 * (1 - a); X.save(); X.translate(Y.cx, y); X.scale(m, m); txt('Ты прошёл', 0, -26, 42, a, '#fff', 'Unbounded', 800); txt('поход', 0, 26, 42, a, '#ffdf9a', 'Unbounded', 800); X.restore();
  inter(`80 из 80   ·   ★ ${I.zvezd()}   ·   ${D0.getDate()}–${D1.getDate()} декабря`, Y.cx, y + 82, 16, a, '#dfe4ff'); const c = op.c; if (c.st != null) inter(c.m === 'brosok' ? 'Стражи вернулись. Теперь без прицела.' : 'Стражи вернулись. Собери рой.', Y.cx, Y.ya - 124, 16, b, '#fff', 500);
  yarlyk(b); K.nov = b;
}
// ── Небо ──
function fon(dt, a, tem) {
  const w = H.w, h = H.h; X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; if (sektT < 1) sektT = Math.min(1, sektT + dt / 1.6); const zz = 1.2, ris = s => X.drawImage(tumannost(s), -w * 0.1, -h * 0.1 + Math.sin(K.v / 900) * h * 0.04, w * zz, h * zz); ris(sektT < 1 ? sektB : sekt); if (sektT < 1) { X.globalAlpha = gl(sektT); ris(sekt); } X.globalAlpha = 1;
  for (const [c, k, q] of [[zvD, 0.16, 0.9], [zvB, 0.5, 1]]) { const y = ((K.v * k + K.p * 90 * k) % h + h) % h; X.globalAlpha = q; X.drawImage(c, 0, y, w, h); X.drawImage(c, 0, y - h, w, h); }
  if (tem > 0.01) { X.globalAlpha = tem; X.fillStyle = '#04030c'; X.fillRect(0, 0, w, h); } X.globalAlpha = 1;
}
function vspyshki(dt, par) { for (const v of vspy) { v.t += dt; const u = v.t / v.T; if (u >= 1) continue; let { x, y } = v; if (v.m) { if (!par) continue; const s = Math.sin(par[4]), c = Math.cos(par[4]); x = par[0] + (v.m[0] * c - v.m[1] * s) * par[2]; y = par[1] + (v.m[0] * s + v.m[1] * c) * par[2] * par[3]; } const a = Math.pow(1 - u, 1.7), r = v.r * (0.35 + 0.65 * vyhod(u)); svet(X, x, y, r, v.cv2 && u > 0.3 ? v.cv2 : v.cv, a); } vspy = vspy.filter(v => v.t < v.T); X.globalAlpha = 1; }
let gigC = {}; function gigant(s) { if (gigC[s]) return gigC[s]; const n = 640, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), R = n / 2 - 40, cv = s === 4 ? '#ffb25e' : CVS[s]; for (let i = 0; i < 3; i++) { x.globalAlpha = 0.1; x.shadowColor = cv; x.shadowBlur = 10 + i * 14; x.fillStyle = cv; x.beginPath(); x.arc(n / 2, n / 2, R - 1, 0, 7); x.fill(); } x.shadowBlur = 0; x.globalAlpha = 1; x.fillStyle = '#060411'; x.beginPath(); x.arc(n / 2, n / 2, R, 0, 7); x.fill(); x.clip(); const g = x.createRadialGradient(n / 2, n / 2 - R * 0.16, R * 0.86, n / 2, n / 2 - R * 0.16, R * 1.165); g.addColorStop(0, cv + '00'); g.addColorStop(0.55, cv + '1c'); g.addColorStop(0.85, cv + '77'); g.addColorStop(1, '#fff6ea'); x.fillStyle = g; x.fillRect(0, 0, n, n); return gigC[s] = c; }
let sharM = null; function shariki() { if (sharM) return sharM; return sharM = [[37, 224, 255], [160, 150, 215], [255, 61, 139]].map((c, k) => { const o = { i: k * 9 + 3, sek: 0, cv: c, kt: 0.8, yark: 0.75, amb: 0.16 }; const q = document.createElement('canvas'); q.width = q.height = 128; q.getContext('2d').drawImage(shar(o, 128), 0, 0); return q; }); }
function polePolya(a, m) { if (!B2 || a < 0.01) return; const M = shariki(); for (const p of B2.pl) { if (p.tip === 'h') continue; const q = B2.mesto(p), x = mix(Y.cx, q.x, m), y = mix(Y.cp, q.y, m) - (1 - m) * 0, r = q.r * m; X.globalAlpha = a; X.drawImage(M[p.v === 1 ? 0 : p.v === 2 ? 2 : 1], x - r, y - r, r * 2, r * 2); } X.globalAlpha = 1; }
function yarlyk(a) { // слово «Играть» — часть твоего мира
  if (a < 0.01) return; const c = rezhim === 'nebo' && vybor ? vybor : op.c, s = c && REZH[c.m] ? REZH[c.m][1] : '', y = ya.y - (s ? 11 : 0) - (ya.vid === 'dyra' ? 11 : 0); X.globalAlpha = 0.5 * a; if (ya.vid !== 'dyra') X.drawImage(pyatno('#00222e'), ya.x - 74, ya.y - 40, 148, 80); X.globalAlpha = 1; txt('Играть', ya.x, y + 1, 20, a, '#fff', 'Unbounded', 800, 'center', 100); if (s) inter(s, ya.x, y + 21, 14, a, '#fff', 600);
}
function kadr(dt) {
  if (F) { risFinal(dt); return; }
  const w = H.w, h = H.h, c = op.c; K.pov += dt * 0.012; fon(dt, 0, 0.42 * K.dim); const p = K.p, dp = 1 - gl(p * 1.6);
  if (c.m === 'pohod' && op.vid !== 'dyra' && !c.b.strazh || rezhim === 'pereezd') { const b = I.sled(); if (b && !b.strazh && K.gig > 0) { const o = BOI.slice(NOM[b.k]).findIndex(q => q.strazh), bl = 1 - o / 16, R = mix(150, 330, bl), niz = Y.verh + mix(8, 128, bl) - (1 - K.gig) * 150 - p * 300; X.globalAlpha = 0.85 * lim(K.gig, 0, 1) * (b.sektor || o < 15 || I.vzyato() ? 1 : 0.8); const q = R * 640 / 560; X.drawImage(gigant(b.sektor), w / 2 - q, niz - R - q, q * 2, q * 2); X.globalAlpha = 1; } }
  const gy = mix(Y.gal, Y.nebo, p), gr = mix(w * 0.8, w * 0.46, p), gs = mix(0.27, 1, p); K.par = [w / 2, gy, gr, gs, K.pov]; const ng = I.vzyato(); if (ng) G.ris(X, w / 2, gy, gr, gs, K.pov, (0.85 + 0.35 * p) * K.gal * (1 - 0.65 * K.dim));
  if (ng && p < 0.98) { /* твоё сияние снизу */ svet(X, w / 2, Y.gal, w * 0.75, '#25e0ff', 0.1 * K.gal * (1 - p)); }
  const pp = K.pole, ma = pp <= 1 ? pp * 0.36 : pp <= 2 ? mix(0.36, 1, pp - 1) : 1 - gl((pp - 2) * 1.3), mm = pp <= 1 ? 0.46 : pp <= 2 ? mix(0.46, 1, pp - 1) : 1; if (pp <= 2) polePolya(ma * dp * (rezhim === 'boj' ? 0 : 1), mm); else if (B2) { X.save(); const u = pp - 2; X.translate(0, u * (Y.gal - h * 0.45)); X.translate(Y.cx, h * 0.45); X.scale(1 - 0.9 * u, (1 - 0.9 * u)); X.translate(-Y.cx, -h * 0.45); polePolya(ma, 1); X.restore(); }
  vspyshki(dt, K.par);
  const y0 = op.y, x0 = op.x; op.y -= p * 420; const vz = K.luch && pal && pal.cel === op; if (padaet && padaet.pod) risTelo(padaet, dt);
  if (c.m === 'pohod' && !op.zarya && op.vid !== 'dyra' && rezhim === 'dom') op.yark = 0.96 + 0.05 * Math.sin(t0 * 1.5); if (p < 0.95) risTelo(op, dt); op.y = y0; op.x = x0;
  luny.forEach((o, n) => { const l = K.luna * dp, s = o === (pal && pal.cel); if (o === op || l < 0.01) return; const X0 = o.x, a = o.a; o.x += (o.x < w / 2 ? -1 : 1) * (1 - l) * 110; o.r = mix(o.r, s ? 27 : 21, 0.2); o.a = a * l; o.y += Math.sin(t0 * 0.7 + n * 2) * 0.04; risTelo(o, dt); o.a = a; if (a > 0.5) { txt(o.c.m === 'pohod' ? 'Поход' : imya(o.c), o.x, o.y + 48, 13, l, '#fff', 'Unbounded', 600, 'center', 100); o.c.m === 'david' ? txt(podpis(o.c), o.x, o.y + 68, 14, l, '#ffd28a', 'Unbounded', 600) : txt(o.c.b.imya, o.x, o.y + 67, 12, l, '#a9b0d6', 'Inter', 500, 'center', 96); } o.x = X0; });
  if (rezhim === 'dom' && !pal) { const u = (t0 % 3.4) / 1.5; if (u < 1) klin(ya.x, ya.y - ya.r * 0.8, ya.x, ya.y - ya.r - 40 - 120 * vyhod(u), Math.sin(u * Math.PI) * (ng ? 0.16 : 0.34), 26); }
  if (pal && pal.ot && K.luch > 0.01) { const q = pal.cel || { x: pal.x, y: pal.y }; klin(ya.x, ya.y, q.x, q.y, 0.75 * K.luch, 22); }
  if (padaet && !padaet.pod) { risTelo(ya, dt); risTelo(padaet, dt); } else risTelo(ya, dt);
  if (K.boj > 0.01) { X.save(); X.globalAlpha = K.boj; const pt = B.put; if (B.bezLinii) B.put = null; if (rezhim !== 'boj' && rezhim !== 'prosyp' && B.konec) B.iskry.length = 0; B.risovat(X, B.konec !== 9 && !B.konec); B.put = pt; X.restore(); X.globalAlpha = 1; }
  // слова
  const ta = K.ta * dp, oy = op.y + (op.vid === 'dyra' ? op.r + 54 : op.r + 36); if (rezhim !== 'slova') { txt(imya(c), Y.cx, oy, 22, ta, '#fff', 'Unbounded', 700); inter(podpis(c), Y.cx, oy + 27, 15, ta, c.m === 'pohod' && S.dolya[c.b.k] ? '#7fe9ff' : '#ffdf9a'); }
  const kto = I.projden() ? 'Поход пройден' : D.sektora[(I.sled() || c.b).sektor]; inter(kto, Y.cx, Y.verh, 15, ta * 0.95, '#c9d0f2', 600);
  if (rezhim !== 'slova') { const za = Math.max(ta, K.neb, K.itog > 0 && K.itog < 3 && rezhim === 'pereezd' ? 1 : 0) * (1 - K.dim * (rezhim === 'pereezd' ? 0 : 1)); if (I.zvezd() && za > 0.01) { txt(String(zvPok), w - 20, Y.verh, 16, za, '#ffdf9a', 'Unbounded', 700, 'right'); X.font = '700 16px Unbounded'; zvezda(w - 32 - X.measureText(String(zvPok)).width, Y.verh - 1, 9, za); }
    yarlyk(Math.max(ta, K.neb)); if (!ng) inter('Это ты', Y.cx, ya.y + RYA + 26, 16, ta, '#9fefff', 600); else { X.globalAlpha = 0.7 * Math.max(ta, K.neb); X.drawImage(pyatno('#04030c'), Y.cx - 130, Y.niz - 26, 260, 52); inter(p > 0.5 ? 'Назад' : mirov(ng + 0), Y.cx, Y.niz, 15, Math.max(ta, K.neb) * (p > 0.5 ? gl(p * 2 - 1) : gl(1 - p * 2)), '#fff', 600); } }
  if (K.itog > 0 && K.itog < 2 && itog) risItog();
  if (K.neb > 0.01) risNebo(K.neb);
  if (rezhim === 'slova') { slovaFinala(K.slova, 1, dt); }
}
function klin(x1, y1, x2, y2, a, sh) { const an = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return; X.save(); X.translate(x1, y1); X.rotate(an); X.globalCompositeOperation = 'lighter'; X.globalAlpha = lim(a, 0, 1); X.drawImage(pyatno('#5fe9ff'), 32, 0, 32, 64, 0, -sh, L, sh * 2); X.drawImage(pyatno('#ffffff'), 32, 0, 32, 64, 0, -sh * 0.3, L * 0.9, sh * 0.6); X.restore(); }
function risItog() {
  const k = K.itog, a = k <= 1 ? k : 1, u = lim(k - 1, 0, 1), o = padaet && !padaet.pod && padaet.r > 20 ? padaet : ya, yc = Math.max(H.bez.verh + 124, o.y - o.r - 36), n = itog.zv, t = 1 - gl(u * 2); itog.y = itog.y == null ? yc : mix(itog.y, yc, 0.16); itog.x = itog.x == null ? o.x : mix(itog.x, o.x, 0.16); const y = itog.y, cx = itog.x; if (itog.por && k < 1) for (let q = 0; q < itog.por; q++) svet(X, cx + (q - (itog.por - 1) / 2) * 24, y - 100, 26 * Math.sin(k * Math.PI), '#ff3d8b', 0.9);
  for (let i = 0; i < 3; i++) { const est = i < n, f = lim((a * 3.2 - i * 0.7), 0, 1), x0 = cx + (i - 1) * 50, y0 = y + (i === 1 ? -9 : 0), e = est && itog.zv1 > itog.zv0 ? tyazh(lim(u * 1.5 - i * 0.2, 0, 1)) : 0, x = mix(x0, H.w - 60, e), yy = mix(y0, Y.verh, e) - Math.sin(e * Math.PI) * 30; if (est) { svet(X, x, yy, 46 * f * (1 - e * 0.6), '#ffc86e', 0.55 * (e ? 1 - e * 0.5 : t)); zvezda(x, yy, mix(21, 9, e) * (2 - vyhod(f)), f * (e ? 1 - mezh(e, 0.92, 1) : t)); } else zvezda(x0, y0, 19, 0.14 * f * t); }
  txt(vremya(itog.t), cx, y - 50, 24, a * t, '#fff', 'Unbounded', 700); inter(itog.s, cx, y - 80, 17, a * t, '#ffdf9a', 600); if (u > 0.7) zvPok = itog.zv1;
}
function risNebo(a) {
  const y = Y.nebo + H.w * 0.46 + 34; if (vybor && K.par) { const [x, yy] = G.tochka(NOM[vybor.b.k], ...K.par); svet(X, x, yy, 34 + 3 * Math.sin(t0 * 3), '#ffffff', 0.9 * a); const o = vybor.telo; o.x = x; o.y = yy; o.r = 15 * vyhod(lim((vybor.t += 0.05), 0, 1)); o.a = a; risTelo(o, 0.02); txt(vybor.b.imya, Y.cx, y + 6, 22, a); inter(podpis(vybor), Y.cx, y + 34, 15, a, '#ffdf9a'); }
  else { txt('Твоё небо', Y.cx, y + 6, 22, a); inter('Коснись любого мира', Y.cx, y + 34, 15, a); }
  if (I.projden()) inter('Пройти путь снова', Y.cx, Y.verh, 15, a, '#ffdf9a', 600); else inter(mirov(I.vzyato()), Y.cx, Y.verh, 15, a, '#c9d0f2', 600);
}
// ── Палец ──
const blizko = (o, x, y, r) => Math.hypot(o.x - x, o.y - y) < r;
function nebo(da) { if (da) { stat('nebo'); vybor = null; nota(147, 0.9, 0.08); dvig(K, { p: 1 }, 1.25, tyazh); dvig(K, { neb: 1 }, 0.5, plav, 0.75); dvig(K, { ta: 0, luna: 0 }, 0.3, plav); } else { stat('dom'); nota(110, 0.7, 0.08); dvig(K, { p: 0 }, 1.15, tyazh); dvig(K, { neb: 0 }, 0.3, plav); dvig(K, { ta: 1, luna: 1 }, 0.5, plav, 0.7); vybor = null; } }
function vzglyad(x, y) { let l = null, m = 34; BOI.forEach((b, i) => { if (!I.st.zv[b.k]) return; const q = G.tochka(i, ...K.par), d = Math.hypot(q[0] - x, q[1] - y); if (d < m) { m = d; l = b; } }); if (l && (!vybor || vybor.b !== l)) { vybor = { b: l, m: 'snova', t: 0, telo: telo(l, l.k === 'с5' ? 'dyra' : 'mir', '', { cv: GOL, kt: 0.15, amb: 0.3 }) }; nota(420 + NOM[l.k] * 6, 0.18, 0.05, 'triangle'); } return l; }
function podnyat(o) { // сосед всплывает наверх, прежний соперник занимает его место
  const n = luny.indexOf(o), s = op; if (n < 0) return; const [x, y] = Y.luna[n]; luny[n] = s; op = o; nota(196, 0.5, 0.08); nota(294, 0.5, 0.06, 'sine', 0.12); K.ta = 0; dvig(K, { ta: 1 }, 0.4, plav, 0.75); dvig(o, { x: Y.cx }, 0.95, plav); dvig(o, { y: Y.op }, 0.95, tyazh); dvig(o, { r: o.vid === 'dyra' ? RDY : ROP }, 0.95, tyazh); dvig(s, { x }, 0.95, plav); dvig(s, { y }, 0.95, tyazh); dvig(s, { r: s.vid === 'dyra' ? 10 : 21 }, 0.95, tyazh); K.pole = 0; dvig(K, { pole: 1 }, 0.8, plav, 0.5); B2 = boj(o.c.b, H, null); s.a = 1; ozhid = 0.8; }
const celZhesta = (x, y) => { const an = Math.atan2(y - ya.y, x - ya.x); let l = null, m = 0.3; for (const o of [op, ...luny]) { const d = Math.abs(Math.atan2(o.y - ya.y, o.x - ya.x) - an); if (d < m) { m = d; l = o; } } return l; };
H.c.onpointerdown = e => {
  const x = e.clientX, y = e.clientY; dlg = 0; try { H.c.setPointerCapture(e.pointerId); } catch (_) { }
  if (rezhim === 'boj') { B.palec('vniz', x, y); return; } if (rezhim === 'pereezd') { dovesti(); pal = { x, y, x0: x, y0: y, rano: (K.itog >= 1 || !itog && B && B.konecT > 0.6) && blizko({ x: Y.cx, y: Y.ya }, x, y, 90) }; return; }
  if (rezhim === 'dom' || rezhim === 'nebo' || rezhim === 'slova') { pal = { x, y, x0: x, y0: y, ot: blizko(ya, x, y, ya.r + 14), t: performance.now() }; if (pal.ot) { nota(82, 0.35, 0.12); } else if (rezhim === 'nebo') vzglyad(x, y); }
};
H.c.onpointermove = e => { const x = e.clientX, y = e.clientY; if (rezhim === 'boj') { B.palec('hod', x, y); return; } if (!pal) return; pal.x = x; pal.y = y; if (pal.ot && rezhim === 'dom') { const d = Math.hypot(x - ya.x, y - ya.y); K.luch = lim((d - 34) / 40, 0, 1); pal.cel = d > 60 ? celZhesta(x, y) : null; } else if (rezhim === 'nebo' && !pal.ot) vzglyad(x, y); };
H.c.onpointerup = e => {
  const x = e.clientX, y = e.clientY; if (rezhim === 'boj') { B.palec('vverh', x, y); return; } const q = pal; pal = null; K.luch = 0; if (!q) return; if (q.rano) { skoro = true; return; } const dx = x - q.x0, dy = y - q.y0, tap = Math.hypot(dx, dy) < 14;
  if (rezhim === 'slova') { if (q.ot) nachat(); else if (tap) { stat('dom'); K.ta = 0; dvig(op, { y: Y.op, r: ROP, a: 1 }, 1.3, tyazh); dvig(K, { ta: 1 }, 0.6, plav, 0.8); K.pole = 0; dvig(K, { pole: 1 }, 1, plav, 0.8); ryad(0.7); } return; }
  if (rezhim === 'dom' && ozhid <= 0) { if (q.ot) { if (tap || !q.cel) { if (tap || dy < -30) nachat(); } else nachat(q.cel); return; } const o = luny.find(o => K.luna > 0.5 && Math.hypot(o.x - q.x0, o.y + 18 - q.y0) < 46); if (tap && o) return podnyat(o); if (tap && blizko(op, x, y, op.r + 18)) return nachat(); if (I.vzyato() && ((tap && y > ya.y + 74) || dy > 60)) nebo(true); return; }
  if (rezhim === 'nebo') { if (q.ot) return nachat(); if (tap && I.projden() && y < Y.verh + 34 && Math.abs(x - Y.cx) < 110) { dvig(K, { neb: 0 }, 0.2, plav); return final(true); } if (tap && y > Y.niz - 34 || dy < -90 && !vybor) nebo(false); }
};
H.c.onpointercancel = () => { pal = null; K.luch = 0; if (B) B.put = null; };
$('vyh').onclick = vyjti; $('nast').onclick = () => { $('sht').classList.add('est'); podZvuk(); }; const zakryt = () => $('sht').classList.remove('est'); $('zakr').onclick = zakryt; $('sht').onclick = e => e.target === $('sht') && zakryt();
const podZvuk = () => { document.querySelector('#zvuk b').textContent = zvukEst ? 'включён' : 'выключен'; }, AC = (window.AudioContext || window.webkitAudioContext || function () { }).prototype, bazaCo = window.BaseAudioContext ? BaseAudioContext.prototype : AC, osc = bazaCo.createOscillator;
$('zvuk').onclick = () => { zvukEst = !zvukEst; bazaCo.createOscillator = zvukEst ? osc : () => { throw 0; }; podZvuk(); nota(330, 0.4, 0.12); };
$('zanovo').onclick = () => { if (Q.get('snova')) { Q.delete('snova'); try { localStorage.removeItem('menu3_a7_' + KTO); } catch (_) { } location.search = Q; } else I.snova(); };
$('zavtra').onclick = () => { zakryt(); if (rezhim === 'nebo') nebo(false); I.zavtra(); stat('pereezd'); /* ночь: небо поворачивается, приходят новые гости */ dvig(K, { ta: 0, luna: 0, pole: 0 }, 0.4, plav); dvig(K, { v: K.v - H.h * 0.9, pov: K.pov + 1.6 }, 2.6, tyazh); dvig(ya, { spin: ya.spin + 0.7 }, 2.6, tyazh); dvig(op, { a: 0, r: 4, y: Y.op - 80 }, 0.9, tyazh); cherez(1.1, () => dom(0)); cherez(3.2, () => stat('dom')); };

// ── Ход времени ──
razmetka(); krasit(); ya = novYa(); ya.x = Y.cx; ya.y = Y.ya; const rYa = ya.r = I.projden() ? RDY + 6 : RYA; sekt = sektB = I.projden() ? 5 : I.sled().sektor;
if (I.projden() && !S.final) { dom(0); dv = []; op.a = 0; K.gal = 1; final(); } else { ya.r = rYa * 0.6; ya.a = 0; dvig(ya, { r: rYa, a: 1 }, 0.7, vyhod); dvig(K, { gal: 1 }, 1, plav, 0.15); dom(0.1, true); stat('pereezd'); cherez(0.9, () => stat('dom')); }
let pr = 0, posl = 0; ugly(); addEventListener('pointerdown', () => { dlg = 0; }, true);
function krug(t) {
  requestAnimationFrame(krug); if (document.hidden) { pr = t; return; } const pokoj = !dv.length && !vspy.length && !pal && !F && ['dom', 'nebo', 'slova'].includes(rezhim), sh = pokoj ? (dlg > 12 ? 1000 / 15 : 1000 / 26) : 0; if (t - posl < sh - 6) return; posl = t;
  let dt = Math.min(0.05, (t - pr) / 1000); pr = t; dlg += dt; t0 += dt; ozhid = Math.max(0, ozhid - dt); hodDv(dt * skor); if (skoro && rezhim === 'dom') { skoro = false; nachat(); } if (rezhim === 'boj') skoro = false; const n0 = performance.now(); if (rezhim !== 'pereezd') skor = 1; if (rezhim === 'boj') B.shag(dt); else if (B && B.konec && K.boj > 0) B.shag(dt); kadr(dt); window.__kadrov = (window.__kadrov || 0) + 1; window.__ms = (window.__ms || 0) * 0.95 + (performance.now() - n0) * 0.05;
}
requestAnimationFrame(krug);
Object.defineProperties(window.__proba = window.__proba || {}, Object.getOwnPropertyDescriptors({ get rezhim() { return rezhim; }, get B() { return B; }, get F() { return F && F.t; }, I, Y, K, get op() { return op; }, get ya() { return ya; }, get luny() { return luny; } }));
