// Шаг 2: часы поля. node chasy.mjs [поле…] → строки JSON (по паре «откуда → куда»).
// Луч sim.js → luch с S.t = t (пробная искра видит движение камней). t от 0 до 60 с шагом 0,05.
// «На глаз» — тот же луч, но камни заморожены там, где стоят в миг t (так игрок видит прямую через ворота). Упреждение = середина окна «на глаз» − середина настоящего окна.
// Щели: цель сдвинута на ±0,3 клетки поперёк; искра шагает svShag с шагом dt (луч: luch_shag/скорость; роботы 1/30; браузер 1/60);
// пересекла стену кольца (между соседними камнями стены, не в воротах) и не сгорела там — щель.
import { CHASY, sobrat, SIM } from './obshchee.mjs';
export const DT = 0.05, T_END = 60;
export const kopiya = (S, t, zamorozit = false) => ({ ...S, t, kamni: zamorozit ? S.kamni.map(k => { const p = SIM.kamenXY(k, t); return { cx: p.x, cy: p.y, r: k.r }; }) : S.kamni, doma: S.doma.map(d => ({ ...d, ochered: [] })) });
export function vladet(S, kto, ids) { for (const d of S.doma) if (ids.includes(d.id)) d.vlad = kto; }
// окна: [начало, конец) подряд открытых моментов
export function okna(ot) { const w = []; let s = -1; ot.forEach((o, i) => { if (o && s < 0) s = i; if (!o && s >= 0) { w.push([s * DT, i * DT]); s = -1; } }); if (s >= 0) w.push([s * DT, ot.length * DT, 'край']); return w; }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };
export function chasy(S, P, d, c, svoi = false) { // d — откуда (сторона 1), c — цель; svoi: все не-Ядра — стороны 1 (свои пропускают)
  const B = { ...S, doma: S.doma.map(q => ({ ...q, ochered: [], vlad: q.tip === 'hq' ? q.vlad : svoi || q.id === d.id ? 1 : q.vlad })) };
  const dyn = [], st = [], tf = []; const iz = B.doma[d.id];
  for (let i = 0; i * DT < T_END - 1e-9; i++) { const t = i * DT; const a = SIM.luch({ ...B, t }, P, iz, c.x, c.y); dyn.push(a.dom === c.id); if (a.dom === c.id) tf.push(a.t);
    const Z = { ...B, t, kamni: B.kamni.map(k => { const p = SIM.kamenXY(k, t); return { cx: p.x, cy: p.y, r: k.r }; }) }; st.push(SIM.luch(Z, P, iz, c.x, c.y).dom === c.id); }
  const W = okna(dyn), Ws = okna(st), polnye = W.filter(w => !w[2] && w[0] > 0);
  const nach = W.map(w => w[0]).filter(x => x > 0), per = nach.length > 1 ? med(nach.slice(1).map((x, i) => x - nach[i])) : NaN;
  const upr = []; for (const w of polnye) { const m = (w[0] + w[1]) / 2; let best = null; for (const v of Ws) { const mv = (v[0] + v[1]) / 2; if (!best || Math.abs(mv - m) < Math.abs(best - m)) best = mv; } if (best != null) upr.push(best - m); }
  return { dolya: dyn.filter(Boolean).length / dyn.length, dolyaGlaz: st.filter(Boolean).length / st.length, okno: med(polnye.map(w => w[1] - w[0])), okon: W.length, period: per, polet: med(tf), upr: med(upr), W, dyn };
}
// трасса искры с шагом dt: вернёт итог и точки пересечения стен
export function trassa(S, P, d, tx, ty, t0, dt) { const L = Math.hypot(tx - d.x, ty - d.y) || 1, w = { x: d.x, y: d.y, ux: (tx - d.x) / L, uy: (ty - d.y) / L, sk: 0, izId: d.id, vlad: d.vlad, cel: -1, svoi: [] };
  w.sk = SIM.luch(S, P, d, tx, ty).w.sk; const put = [];
  for (let i = 0; i < 2000; i++) { const t = t0 + i * dt; put.push([w.x, w.y, t]); const q = SIM.svShag(S, P, w, dt, t, 0); if (q) { put.push([w.x, w.y, t + dt]); return { konec: q.dom ? 'dom' : q, dom: q.dom ? q.dom.id : -1, put }; } }
  return { konec: 'mimo', dom: -1, put }; }
// стены: кольца (камни на одном круге) и балки (камни вокруг (0,0) на одной прямой)
export function steny(S) { const G = new Map(); for (const k of S.kamni) { if (!k.R) continue; const key = [k.cx, k.cy, k.R].join(); (G.get(key) || G.set(key, []).get(key)).push(k); } const kol = [];
  for (const [, A] of G) if (A.length >= 4) { const ug = A.map(k => ((k.f % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).sort((a, b) => a - b), dl = ug.map((a, i) => ((ug[(i + 1) % ug.length] - a) + 2 * Math.PI) % (2 * Math.PI)); kol.push({ tip: 'kolco', cx: A[0].cx, cy: A[0].cy, R: A[0].R, w: A[0].w, r: A[0].r, A, shag: Math.min(...dl) }); }
  const bal = S.kamni.filter(k => !k.cx && !k.cy); if (bal.length >= 3 && !kol.length) kol.push({ tip: 'balka', A: bal, dl: Math.max(...bal.map(k => k.R || 0)), w: bal.find(k => k.R).w, f: bal.find(k => k.R).f });
  return kol; }
// искра прошла сквозь стену? (не через ворота). Вернёт число пересечений стены и сколько из них — насквозь
export function skvozStenu(S, P, tr, stena) { let cross = 0, skvoz = 0; const p = tr.put;
  for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1, t] = p[i];
    if (stena.tip === 'kolco') { const r0 = Math.hypot(x0 - stena.cx, y0 - stena.cy) - stena.R, r1 = Math.hypot(x1 - stena.cx, y1 - stena.cy) - stena.R; if (Math.sign(r0) === Math.sign(r1)) continue;
      const th = Math.atan2(y1 - stena.cy, x1 - stena.cx), ug = stena.A.map(k => ((k.f + k.w * t - th) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)).sort((a, b) => a - b);
      const vp = ug[0], nz = 2 * Math.PI - ug[ug.length - 1]; if (vp + nz > stena.shag * 1.3) continue; // между этими соседями — ворота
      cross++; const sgorela = tr.konec === 'kamen' && Math.hypot(p[p.length - 1][0] - x1, p[p.length - 1][1] - y1) < 2 * stena.r + 0.25; if (!sgorela) skvoz++; }
    else { const a = stena.f + stena.w * t, ex = Math.cos(a), ey = Math.sin(a), c0 = x0 * ey - y0 * ex, c1 = x1 * ey - y1 * ex; if (Math.sign(c0) === Math.sign(c1)) continue; const s = x1 * ex + y1 * ey; if (Math.abs(s) > stena.dl) continue;
      cross++; const r = stena.A[0].r, sgorela = tr.konec === 'kamen' && Math.hypot(p[p.length - 1][0] - x1, p[p.length - 1][1] - y1) < 2 * r + 0.25; if (!sgorela) skvoz++; } }
  return { cross, skvoz }; }
export function shcheli(S, P, d, c, dt) { const B = { ...S, doma: S.doma.map(q => ({ ...q, ochered: [], vlad: q.id === d.id ? 1 : q.vlad })) }, iz = B.doma[d.id], St = steny(S), L = Math.hypot(c.x - iz.x, c.y - iz.y), nx = -(c.y - iz.y) / L, ny = (c.x - iz.x) / L; let cross = 0, skvoz = 0;
  for (let i = 0; i * DT < T_END - 1e-9; i++) for (const s of [-0.3, 0.3]) { const tr = trassa({ ...B, t: i * DT }, P, iz, c.x + nx * s, c.y + ny * s, i * DT, dt ?? P.svob.luch_shag / SIM.luch(B, P, iz, c.x, c.y).w.sk); for (const st of St) { const q = skvozStenu(B, P, tr, st); cross += q.cross; skvoz += q.skvoz; } }
  return { cross, skvoz }; }
export const imya = (d) => d.tip === 'hq' ? (d.vlad === 1 ? 'Ядро1' : 'Ядро2') : `${d.n}(${d.x};${d.y})`;
export function pary(S) { const H2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), H1 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1);
  const ot = [H1, ...S.doma.filter(d => d.tip !== 'hq' && d.n < 14 && d.y < 0)], kuda = [...S.doma.filter(d => d.tip !== 'hq' && d.n >= 14), H2]; return { ot, kuda, H1, H2 }; }
if (import.meta.url === `file://${process.argv[1]}`) {
  const K = process.argv.slice(2).length ? process.argv.slice(2) : CHASY.spisok.map(p => p.k);
  for (const k of K) { const { S, P } = sobrat(k), { ot, kuda, H2 } = pary(S);
    for (const d of ot) for (const c of kuda) for (const svoi of c === H2 ? [false, true] : [false]) { const r = chasy(S, P, d, c, svoi);
      const sh = { luch: shcheli(S, P, d, c), d30: shcheli(S, P, d, c, 1 / 30), d60: shcheli(S, P, d, c, 1 / 60) };
      console.log(JSON.stringify({ k, ot: imya(d), kuda: imya(c) + (svoi ? ' (середина своя)' : ''), dolya: +r.dolya.toFixed(3), dolyaGlaz: +r.dolyaGlaz.toFixed(3), okno: r.okno, okon: r.okon, period: r.period, polet: r.polet, upr: r.upr, sh, W: r.W.slice(0, 6).map(w => w.slice(0, 2).map(x => +x.toFixed(2))) })); } }
}
