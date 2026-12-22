// nebo.js — модель неба: искры, звёзды из них, место в галактике. Координаты в долях радиуса неба, центр (0,0).
export const SEK = ['#8f8cff', '#ff9d5c', '#3fd6b0', '#ffcf70', '#ff5d8f'], CVR = { drug: '#ff4fa0', brosok: '#8fe6ff', roj: '#c4adff', noch: '#ffffff' };
export const ZAZH = 5, POLNA = 14; // искр до рождения звезды и до предела роста
export const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const gaus = r => Math.sqrt(-2 * Math.log(1 - r() * 0.9999)) * Math.cos(6.2832 * r());
const KR = 2.5, RN = 0.2; // закрутка рукавов
export const skrut = r => KR * Math.log(Math.max(r, 0.1) / RN);
// Рука: плавная линия по небу. Ею «посеяно» прошлое в пробе и ею же искры льются сами, если палец не пришёл.
export function ruka(u) { const t = 6.2832 * u - 3.5, x = 0.80 * Math.cos(t), y = 0.60 * Math.sin(2 * t + 0.35), c = Math.cos(-0.5), s = Math.sin(-0.5); return ogran(x * c - y * s, x * s + y * c); }
export function ogran(x, y, mn = 0.25, mx = 0.9) { const r = Math.hypot(x, y) || 0.001, k = r < mn ? mn / r : r > mx ? mx / r : 1; x *= k; y *= k; const d = Math.hypot(x, y - 1); if (mx < 1 && d < 0.4) { const q = 0.4 / (d || 0.01); x *= q; y = 1 + (y - 1) * q; } return [x, y]; } // у разрыва кольца небо оставляем чистым

export function Nebo(I) {
  const N = { I, s: I.st.svoe }, B = I.D.boi, S = N.s;
  N.cvet = b => typeof b === 'string' ? CVR[b] : b < 0 ? '#5fe4ff' : SEK[B[b].sektor];
  N.novoe = () => { Object.assign(S, { iskry: [], ob: [], zhdut: [], tuman: [], final: 0 }); };
  N.zarabotano = n => { const r = [-1, -1]; for (let i = 0; i < n; i++) for (let j = 0; j < (I.st.zv[B[i].k] || 0); j++) r.push(i); return r; };
  // бросить одну искру: сразу записана, полёт рисует vid
  N.brosit = (b, x, y, gal) => {
    let l = null, ld = 0.15; for (const o of S.ob) { if (o.n >= POLNA || o.noch) continue; const [ox, oy] = gal ? [o.gx, o.gy] : [o.x, o.y], d = Math.hypot(ox - x, oy - y); if (d < ld) { ld = d; l = o; } }
    if (!l) { l = { x, y, n: 0, b: [] }; if (gal) { l.gx = x; l.gy = y; const r = Math.hypot(x, y), a = Math.atan2(y, x) - skrut(r); l.x = r * Math.cos(a); l.y = r * Math.sin(a); } S.ob.push(l); }
    else if (l.n < ZAZH) { const k = 1 / (l.n + 1); if (gal) { l.gx += (x - l.gx) * k; l.gy += (y - l.gy) * k; } else { l.x += (x - l.x) * k; l.y += (y - l.y) * k; } }
    l.n++; l.b.push(b); const q = { b, x, y, c: S.ob.indexOf(l) }; if (gal) q.g = 1; S.iskry.push(q); return { q, o: l, i: S.iskry.length - 1, zazhglas: l.n === ZAZH };
  };
  // тяготение: незажжённые облачка рядом сходятся
  N.sojtis = () => {
    const D = S.iskry.length < 14 ? 0.62 : 0.31, F = o => S.final ? [o.gx, o.gy] : [o.x, o.y];
    let l = null, ld = D; for (let i = 0; i < S.ob.length; i++) for (let j = i + 1; j < S.ob.length; j++) { const a = S.ob[i], c = S.ob[j]; if (!a.n || !c.n || a.n >= ZAZH || c.n >= ZAZH) continue; const [ax, ay] = F(a), [cx, cy] = F(c), d = Math.hypot(ax - cx, ay - cy); if (d < ld) { ld = d; l = [i, j]; } }
    if (!l) return null; const [i, j] = l, a = S.ob[i], c = S.ob[j], k = c.n / (a.n + c.n);
    a.x += (c.x - a.x) * k; a.y += (c.y - a.y) * k; [a.x, a.y] = ogran(a.x, a.y); if (S.final) { a.gx += (c.gx - a.gx) * k; a.gy += (c.gy - a.gy) * k; }
    a.n += c.n; a.b.push(...c.b); c.n = 0; c.b = []; for (const q of S.iskry) if (q.c === j) q.c = i;
    return { o: a, iz: c, zazhglas: a.n >= ZAZH };
  };
  // зажжённые звёзды мягко расходятся, чтобы тесный посев не слился в пятно
  N.razojtis = () => { if (S.final) return; const z = S.ob.filter(o => o.n >= ZAZH && !o.noch); for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) { const a = z[i], c = z[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01; if (d < 0.2) { const k = (0.2 - d) * 0.12 / d; a.x -= dx * k; a.y -= dy * k; c.x += dx * k; c.y += dy * k; [a.x, a.y] = ogran(a.x, a.y); [c.x, c.y] = ogran(c.x, c.y); } } };
  N.gusto = (q, i) => { let n = 0; for (let j = 0; j < i; j++) { const p = S.iskry[j]; if (S.final) { const a = S.ob[p.c], c = S.ob[q.c]; if (Math.hypot(a.gx - c.gx, a.gy - c.gy) < 0.2) n++; } else if (Math.hypot(p.x - q.x, p.y - q.y) < 0.2) n++; } return 1 / (1 + n * 0.16); };
  N.zvezdy = () => S.ob.filter(o => o.n >= ZAZH || o.noch);
  N.pochti = () => S.ob.filter(o => o.n > 0 && o.n < ZAZH && !o.noch).sort((a, c) => c.n - a.n)[0] || null;
  N.cvZv = o => { if (o.noch) return CVR.noch; const m = {}; let l = null; for (const b of o.b) { const c = N.cvet(b); m[c] = (m[c] || 0) + (typeof b === 'number' && b < 0 ? 0.5 : 1); if (!l || m[c] > m[l]) l = c; } return l; };
  N.boiZv = o => [...new Set(o.b.filter(b => typeof b === 'number' && b >= 0))];
  // пара, которая сойдётся ночью: две ближайшие звезды, у которых ещё нет общей
  N.para = () => { const z = S.ob.filter(o => o.n >= ZAZH && !o.para && N.boiZv(o).length); let l = null, ld = 9; for (let i = 0; i < z.length; i++) for (let j = i + 1; j < z.length; j++) { const a = z[i], c = z[j], d = S.final ? Math.hypot(a.gx - c.gx, a.gy - c.gy) : Math.hypot(a.x - c.x, a.y - c.y); if (d < 0.36) continue; const F = o => S.final ? [o.gx, o.gy] : [o.x, o.y], mx = (F(a)[0] + F(c)[0]) / 2, my = (F(a)[1] + F(c)[1]) / 2; if (S.ob.some(o => o.n && o !== a && o !== c && Math.hypot(F(o)[0] - mx, F(o)[1] - my) < 0.17) || Math.hypot(mx, my) < 0.26) continue; if (d < ld) { ld = d; l = [a, c]; } } return l; };
  N.noch = () => { const p = N.para(); if (!p) return null; const [a, c] = p, f = o => { const z = N.boiZv(o); return z[z.length - 1]; }, A = f(a); let C = f(c); if (A === C) C = N.boiZv(c)[0]; a.para = c.para = 1; const o = { noch: 1, nov: 1, n: 9, b: [A, C], ot: [S.ob.indexOf(a), S.ob.indexOf(c)] }; [o.x, o.y] = ogran((a.x + c.x) / 2, (a.y + c.y) / 2); if (S.final) { o.gx = (a.gx + c.gx) / 2; o.gy = (a.gy + c.gy) / 2; } S.ob.push(o); return o; };
  // место каждой звезды в галактике: порядок и сторона прежние, рука закручена
  N.zakrutit = () => {
    const z = S.ob.filter(o => o.n).map(o => ({ o, r: Math.hypot(o.x, o.y), a: Math.atan2(o.y, o.x) })).sort((p, q) => p.r - q.r), n = z.length;
    const ug = z.slice().sort((p, q) => p.a - q.a); // рукавов всегда два и они равны, как бы ни посеял
    const pol = Math.ceil(n / 2); for (const [ruk, v] of [ug.slice(0, pol), ug.slice(pol)].entries()) { const r1 = v.slice().sort((p, q) => p.r - q.r); v.forEach((p, k) => { const r = 0.24 + 0.80 * (0.15 * p.r + 0.85 * Math.pow((r1.indexOf(p) + 0.6) / v.length, 0.85)), a = (ruk + 0.5) * Math.PI + (k / Math.max(1, v.length - 1) - 0.5) * 0.6 + skrut(r); p.o.gx = r * Math.cos(a); p.o.gy = r * Math.sin(a); }); }
  };
  // пыль искры i: где лежит на небе и где в галактике
  N.pyl = (q, i, kol = 24) => {
    const r = rnd(i * 7919 + 13), o = S.ob[q.c], c = N.cvet(q.b), v = [], ga = o.gx != null ? Math.atan2(o.gy, o.gx) : 0, gr = o.gx != null ? Math.hypot(o.gx, o.gy) : 0;
    for (let k = 0; k < kol; k++) { const w = k % 6 === 5 ? 2.4 : 1, dx = gaus(r) * 0.062 * w, dy = gaus(r) * 0.062 * w, tn = gaus(r) * 0.46, rr = gr * Math.exp(tn / KR) + gaus(r) * 0.045 * w, aa = ga + tn + gaus(r) * 0.05, cv = r() < 0.62 ? c : r() < 0.6 ? '#ffffff' : '#ffe2b8';
      const bx = q.g ? o.x : q.x, by = q.g ? o.y : q.y; v.push({ x: bx + dx, y: by + dy, gx: rr * Math.cos(aa), gy: rr * Math.sin(aa), cv, a: 0.2 + r() * r() * 0.8, w: 0.6 + r() * r() * 1.3, b: q.b }); }
    return v;
  };
  // посеять список «рукой»: горстями вдоль плавной линии
  N.gorsti = v => { const G = [6, 5, 8, 5, 7, 5, 11, 6, 5, 9, 5, 6], r = []; let i = 0, g = 0; while (i < v.length) { const k = Math.min(G[g++ % G.length], v.length - i); for (let j = 0; j < k; j++) r.push(i); i += k; } return r; };
  N.rukoj = v => { const g = N.gorsti(v), r = rnd(5); v.forEach((b, i) => { const u = (typeof b === 'number' ? Math.max(0, b === -1 ? 0 : v[g[i]]) : 40) / 80, [x, y] = ruka(u), q = ogran(x + gaus(r) * 0.045, y + gaus(r) * 0.045); N.brosit(b, q[0], q[1]); }); while (N.sojtis()); };
  if (!S.iskry) {
    N.novoe(); const n = I.vzyato();
    if (I.kto === 'roman') S.zhdut = N.zarabotano(80);
    else if (!n) S.zhdut = [-1, -1];
    else { const v = N.zarabotano(n), post = I.kto === 'seredina' ? I.st.zv[B[n - 1].k] : 0, sejat = v.slice(0, v.length - post); S.zhdut = v.slice(v.length - post); const c4 = post ? sejat.splice(-4) : []; N.rukoj(sejat); for (const [i, b] of c4.entries()) N.brosit(b, -0.36 + i % 2 * 0.05, 0.42 + (i >> 1) * 0.05); S.umeet = 1; }
  }
  return N;
}
