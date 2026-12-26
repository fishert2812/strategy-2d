// osnova.js — общая основа трёх проб меню (конкурс 22.12). Не игра: короткий бой-заместитель и настоящие данные Романа.
// Пробы судят за дом, итог, финал и завтра, поэтому бой у всех один и тот же и короткий (10–25 с).
export const CV = { ya: '#25e0ff', vrag: '#ff3d8b', nich: '#8f86b8', zoloto: '#ffdf9a', fon: '#05030f' };
const Q = new URLSearchParams(location.search);
export const KTO = ['novichok', 'seredina', 'roman', 'finish'].includes(Q.get('kto')) ? Q.get('kto') : 'roman';

// ── Игрок ──  novichok: 0 побед · seredina: 40 · finish: 79, остался последний страж · roman: все 80, поход пройден
export async function zagruzit(imyaProby) {
  const D = await (await fetch(new URL('./dannye.json', import.meta.url))).json();
  const kl = 'menu3_' + imyaProby + '_' + KTO, n = { novichok: 0, seredina: 40, finish: 79, roman: 80 }[KTO];
  let st = null; try { st = JSON.parse(localStorage.getItem(kl)); } catch (_) { }
  if (Q.get('snova') === '1') st = null;
  if (!st) st = { zv: Object.fromEntries(D.boi.slice(0, n).map(b => [b.k, b.zv || 1])), t: Object.fromEntries(D.boi.slice(0, n).map(b => [b.k, b.t || 60])), svoe: {}, sygrano: 0, den: 0 };
  const I = {
    D, st, kto: KTO,
    vzyato: () => D.boi.filter(b => st.zv[b.k]).length,
    zvezd: () => Object.values(st.zv).reduce((a, b) => a + b, 0),
    sled: () => D.boi.find(b => !st.zv[b.k]) || null,             // следующий бой похода; null — поход пройден
    projden: () => !D.boi.some(b => !st.zv[b.k]),
    zapis: () => { try { localStorage.setItem(kl, JSON.stringify(st)); } catch (_) { } },
    // записать итог боя; вернёт, что изменилось
    itog: (k, r) => { const bylo = st.zv[k] || 0, byloT = st.t[k] || 0; st.sygrano++; if (r.pobeda) { st.zv[k] = Math.max(bylo, r.zv); st.t[k] = byloT ? Math.min(byloT, r.t) : r.t; } I.zapis(); return { novaya: !bylo && r.pobeda, zvPlus: Math.max(0, (st.zv[k] || 0) - bylo), rekord: r.pobeda && byloT > r.t }; },
    zavtra: () => { st.den++; I.zapis(); },
    snova: () => { try { localStorage.removeItem(kl); } catch (_) { } location.reload(); }
  };
  return I;
}

// ── Холст ──  dpr не выше 2; w, h — в точках экрана; bez — безопасная зона (вырез и нижняя полоса iPhone)
export function holst() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), H = { c, x, w: 0, h: 0, bez: { verh: 0, niz: 0 } };
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;touch-action:none;display:block';
  document.body.appendChild(c);
  const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; document.body.appendChild(pr);
  const razmer = () => { const d = Math.min(2, devicePixelRatio || 1); H.w = innerWidth; H.h = innerHeight; c.width = H.w * d; c.height = H.h * d; x.setTransform(d, 0, 0, d, 0, 0); const s = getComputedStyle(pr); H.bez = { verh: parseFloat(s.paddingTop) || 0, niz: parseFloat(s.paddingBottom) || 0 }; };
  addEventListener('resize', razmer); razmer(); return H;
}
const svetK = {};
export function svet(x, px, py, r, cv, a = 1) { // мягкий огонь: один спрайт на цвет
  let s = svetK[cv]; if (!s) { s = svetK[cv] = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.12, cv); g.addColorStop(0.4, cv + '55'); g.addColorStop(1, cv + '00'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }
  const g0 = x.globalCompositeOperation, a0 = x.globalAlpha; x.globalCompositeOperation = 'lighter'; x.globalAlpha = a0 * a; x.drawImage(s, px - r, py - r, r * 2, r * 2); x.globalAlpha = a0; x.globalCompositeOperation = g0;
}
let ak = null;
export function nota(f, s = 0.18, g = 0.12, tip = 'sine', cherez = 0) { try { ak = ak || new (window.AudioContext || window.webkitAudioContext)(); if (ak.state === 'suspended') ak.resume(); const t = ak.currentTime + cherez, o = ak.createOscillator(), v = ak.createGain(); o.type = tip; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + s); o.connect(v).connect(ak.destination); o.start(t); o.stop(t + s + 0.02); } catch (_) { } }

// ── Планета ──  одна на все пробы
export function planeta(x, px, py, r, cv, chislo, hq, a = 1) {
  const a0 = x.globalAlpha; x.globalAlpha = a0 * a; svet(x, px, py, r * 2.1, cv, 0.42);
  const g = x.createRadialGradient(px - r * 0.3, py - r * 0.35, r * 0.1, px, py, r); g.addColorStop(0, cv + 'cc'); g.addColorStop(0.75, cv + '55'); g.addColorStop(1, cv + '99');
  x.beginPath(); x.arc(px, py, r, 0, 7); x.fillStyle = '#07051a'; x.fill(); x.fillStyle = g; x.fill(); x.lineWidth = hq ? 3 : 2; x.strokeStyle = cv; x.stroke();
  if (chislo != null) { x.fillStyle = '#fff'; x.font = `800 ${Math.max(11, r * 0.72)}px Unbounded, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(Math.floor(chislo), px, py + 1); }
  x.globalAlpha = a0;
}

// ── Бой-заместитель ──  B.shag(dt); B.risovat(x, preob); B.palec('vniz'|'hod'|'vverh', px, py)
// Расстановка настоящая. Жест: палец на свою планету, вести к цели, отпустить; по дороге можно подобрать другие свои.
export function boj(b, H, gotovo, opts = {}) {
  const pole = b.pole && b.pole.length > 5 && b.k !== "1.1" ? b.pole : [[0, -5.6, 'h', 1, 15], [0, 5.6, 'h', 2, 12], [-2.4, -2, 'k', 0, 6], [2.4, -1, 'k', 0, 6], [0, 1.4, 'k', 0, 8], [-2.2, 3.4, 'k', 2, 8]];
  const pl = pole.map(([X, Y, tip, v, n], i) => ({ i, X, Y, tip, v, n: Math.min(n, v ? 14 : 8), vsp: 0, r0: tip === 'h' ? 0.95 : 0.66 }));
  const B = { b, pl, iskry: [], t: 0, konec: 0, poteri: 0, put: null, cel: null, hod: [], vT: 2.4, opts };
  const M = () => { const niz = 96 + H.bez.niz, verh = 74 + H.bez.verh, S = Math.min(H.w / 9.2, (H.h - niz - verh) / 13); return { S, cx: H.w / 2, cy: verh + (H.h - niz - verh) / 2 }; };
  B.mesto = p => { const m = M(); return { x: m.cx + p.X * m.S, y: m.cy - p.Y * m.S, r: p.r0 * m.S }; };
  const blizh = (px, py, k, f) => { let l = null, ld = 1e9; for (const p of pl) { if (!f(p)) continue; const q = B.mesto(p), d = Math.hypot(q.x - px, q.y - py); if (d < Math.max(26, q.r * k) && d < ld) { l = p; ld = d; } } return l; };
  const zalp = (ot, k, v) => { const n = Math.floor(ot.n * 0.7); if (n < 1 || ot === k) return; ot.n -= n; for (let i = 0; i < n; i++) B.iskry.push({ ot, k, v, t: -i * 0.035, T: Math.hypot(ot.X - k.X, ot.Y - k.Y) / 7.5, sd: (Math.random() - 0.5) * 1.1 }); if (v === 1) nota(520 + Math.random() * 60, 0.12, 0.06, 'triangle'); };
  B.sily = () => { let a = 0, c = 0; for (const p of pl) { if (p.v === 1) a += p.n; if (p.v === 2) c += p.n; } for (const q of B.iskry) q.v === 1 ? a++ : c++; return [a, c]; };
  B.palec = (chto, px, py) => {
    if (B.konec) return false;
    if (chto === 'vniz') { const p = blizh(px, py, 1.5, p => p.v === 1); B.put = p ? [p] : null; B.pal = [px, py]; B.cel = null; return !!p; }
    if (!B.put) return false; B.pal = [px, py];
    if (chto === 'hod') { const p = blizh(px, py, 1.15, () => true); if (p && p.v === 1 && !B.put.includes(p)) B.put.push(p); B.cel = p && p !== B.put[0] ? p : null; return true; }
    let c = B.cel; if (!c) { const o = B.mesto(B.put[0]), ax = px - o.x, ay = py - o.y, L = Math.hypot(ax, ay); if (L > 30) { let l = 0.3; for (const p of pl) { if (B.put.includes(p)) continue; const q = B.mesto(p), dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy), s = Math.abs(ax * dy - ay * dx) / L / d; if (ax * dx + ay * dy > 0 && s < l) { l = s; c = p; } } } }
    if (c) for (const p of B.put) if (p !== c) zalp(p, c, 1); B.put = null; B.cel = null; return true;
  };
  B.shag = dt => {
    if (B.konec) { B.konecT = (B.konecT || 0) + dt; for (const p of pl) p.vsp = Math.max(0, p.vsp - dt * 2); return; }
    B.t += dt; for (const p of pl) { if (p.v) p.n = Math.min(p.tip === 'h' ? 40 : 26, p.n + dt * (p.v === 1 ? 1.5 : 0.85) * (p.tip === 'h' ? 1.4 : 0.8)); p.vsp = Math.max(0, p.vsp - dt * 2); }
    for (const q of B.iskry) { q.t += dt; if (q.t >= q.T) { q.vse = true; const p = q.k; if (p.v === q.v) p.n++; else { p.n--; if (p.n < 0) { if (p.v === 1) B.poteri++; p.v = q.v; p.n = 1; p.vsp = 1; nota(q.v === 1 ? 660 : 220, 0.25, 0.1, 'triangle'); } } } }
    B.iskry = B.iskry.filter(q => !q.vse);
    if ((B.vT -= dt) < 0) { B.vT = 2.2; const s = pl.filter(p => p.v === 2 && p.n > 7).sort((a, c) => c.n - a.n)[0]; if (s) { const c = pl.filter(p => p.v !== 2).sort((a, c) => (a.n * 0.35 + Math.hypot(a.X - s.X, a.Y - s.Y)) - (c.n * 0.35 + Math.hypot(c.X - s.X, c.Y - s.Y)))[0]; if (c) zalp(s, c, 2); } }
    const [a, c] = B.sily(); if (!B.hod.length || B.t - B.hodT > 0.5) { B.hod.push(a / Math.max(1, a + c)); B.hodT = B.t; }
    const hq = v => pl.some(p => p.tip === 'h' && p.v === v), est = v => pl.some(p => p.v === v);
    if (!est(2) || !hq(2) && pl.find(p => p.tip === 'h' && p.Y > 0).v === 1) B.zavershit(1); else if (!est(1) || pl.find(p => p.tip === 'h' && p.Y < 0).v === 2) B.zavershit(2);
  };
  B.zavershit = k => { if (B.konec) return; B.konec = k; B.put = null; const r = { pobeda: k === 1, t: Math.max(1, Math.round(B.t)), zv: k === 1 ? 1 + (B.poteri ? 0 : 1) + (B.t < 25 ? 1 : 0) : 0, hod: B.hod.slice(), luchshaya: Math.max(0, ...B.hod) }; B.rez = r; if (k === 1) [523, 659, 784].forEach((f, i) => nota(f, 0.5, 0.1, 'triangle', i * 0.09)); else nota(180, 0.6, 0.1); gotovo && gotovo(r); };
  B.risovat = (x, shkala = true) => {
    const ya = CV.ya, vr = CV.vrag; if (B.put) { x.lineCap = 'round'; for (const p of B.put) { const o = B.mesto(p), k = B.cel ? B.mesto(B.cel) : { x: B.pal[0], y: B.pal[1] }, g = x.createLinearGradient(o.x, o.y, k.x, k.y); g.addColorStop(0, ya + 'cc'); g.addColorStop(1, ya + '11'); x.strokeStyle = g; x.lineWidth = 5; x.beginPath(); x.moveTo(o.x, o.y); x.lineTo(k.x, k.y); x.stroke(); } }
    for (const p of pl) { const q = B.mesto(p); planeta(x, q.x, q.y, q.r * (1 + p.vsp * 0.18), p.v === 1 ? ya : p.v === 2 ? vr : CV.nich, p.n, p.tip === 'h'); }
    for (const q of B.iskry) { if (q.t < 0) continue; const a = B.mesto(q.ot), c = B.mesto(q.k), t = q.t / q.T, d = Math.sin(t * Math.PI) * q.sd * 16, L = Math.hypot(c.x - a.x, c.y - a.y) || 1; svet(x, a.x + (c.x - a.x) * t - (c.y - a.y) / L * d, a.y + (c.y - a.y) * t + (c.x - a.x) / L * d, 8, q.v === 1 ? ya : vr); }
    if (shkala) { const [a, c] = B.sily(), w = Math.min(200, H.w * 0.5), y = H.bez.verh + 22, x0 = (H.w - w) / 2, k = a / Math.max(1, a + c); x.lineWidth = 7; x.lineCap = 'round'; x.strokeStyle = vr; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + w, y); x.stroke(); x.strokeStyle = ya; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + w * k, y); x.stroke(); }
  };
  if (Q.get('test') === '1') (window.__proba = window.__proba || {}).konec = k => B.zavershit(k);
  return B;
}
