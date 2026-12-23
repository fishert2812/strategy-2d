// ЖИВОЙ ЖЕСТ: путь пальца, каким тянет человек, а не прямая через центры. Для проверок пальцем в любом режиме.
//   import { zhest, sygrat, VIDY, sluchaj } from '…/zhivoj_zhest.mjs';
//   const g = zhest({ put: [{x,y,r}, …], kl, vid: 'roman', rnd: sluchaj(7) });  // точки экрана: откуда, через какие планеты, куда; r — радиус планеты, kl — точек в клетке
//   await sygrat(cdp, g);                                                         // cdp = await context.newCDPSession(page): настоящие касания, не мышь
// g.tochki — [{ t (мс), x, y }], первая — палец лёг, последняя — отпустил; g.pasport — что вышло: длительность, промахи, кривизна.
// ИЗМЕРЕНО по 150 жестам Романа 23.12 (iPhone 16, поход, версии 310–315) — RUKA.konec и RUKA.stoit. ПРЕДПОЛОЖЕНО — всё остальное: путь пальца журнал не пишет (README, «Живой жест»).
export const sluchaj = n => { let z = (n * 2654435761 + 12345) >>> 0; return () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), kvant = (Q, u) => { const i = Math.min(Q.length - 2, Math.floor(u * (Q.length - 1))), f = u * (Q.length - 1) - i; return Q[i] + (Q[i + 1] - Q[i]) * f; };
export const RUKA = {
  konec: { vdol: [-1.0, -0.70, -0.30, -0.01, 0.36, 0.69, 1.0], poperek: [-0.7, -0.45, -0.27, -0.07, 0.07, 0.24, 0.45], u: [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1] }, // измерено (10/25/50/75/90 %), края дотянуты на глаз; клетки, вдоль — плюс перелёт. Сюда входит и нарочное упреждение, поэтому это верхняя граница промаха
  stoit: [0, 0, 60, 125, 250], // мс палец стоит перед отпусканием: 10/25/50/75/90 %, выведено из ширины веера в журнале (svob.fokus)
  nachalo: 0.35,   // предположено: разброс точки, куда лёг палец, в радиусах планеты
  skorost: [90, 130], // предположено: время пути a + b·log2(длина / радиус цели + 1), мс (закон Фиттса)
  duga: 0.07,      // предположено: выгиб дуги, доля длины
  drozh: 0.7,      // предположено: дрожь, точек экрана
  gc: 60 };        // касаний в секунду
// Виды: чем этот жест отличается от обычного. Все обязаны либо послать искры, либо показать на поле, почему нет.
export const VIDY = { roman: {}, bystryj: { bystro: 0.4, stoit: 0 }, medlennyj: { bystro: 3, stoit: 600 }, drozhit: { drozh: 4 }, krivoj: { duga: 0.3 }, mimo_centra: { nachalo: 0.85, konec: 0.8 }, perelyot: { za: 0.8 }, nedolyot: { za: -0.8 }, shchelchok: { bystro: 0.25, stoit: 0, tochek: 3 }, peredumal: { zigzag: 1 }, s_kraya: { kraj: 1 } };
export function zhest({ put, kl, vid = 'roman', rnd = sluchaj(1), ruka = RUKA, ekran = null }) { const V = VIDY[vid]; if (!V) throw Error('нет вида жеста ' + vid); if (put.length < 2) throw Error('нужны хотя бы откуда и куда');
  const a0 = put[0], z = put[put.length - 1], krug = (r, k) => { const u = 2 * Math.PI * rnd(), q = Math.min(1.6, Math.abs(gauss(rnd))) * k * r; return [Math.cos(u) * q, Math.sin(u) * q]; };
  const s0 = V.nachalo ? (u => [Math.cos(u) * V.nachalo * a0.r, Math.sin(u) * V.nachalo * a0.r])(2 * Math.PI * rnd()) : krug(a0.r, ruka.nachalo), uz = [{ x: a0.x + s0[0], y: a0.y + s0[1] }];
  for (const p of put.slice(1, -1)) { const d = krug(p.r, ruka.nachalo); uz.push({ x: p.x + d[0], y: p.y + d[1] }); }
  const pr = put[put.length - 2], L0 = Math.hypot(z.x - pr.x, z.y - pr.y) || 1, ux = (z.x - pr.x) / L0, uy = (z.y - pr.y) / L0, qu = (Q, w) => { const i = ruka.konec.u.findIndex((x, i) => w >= x && w <= ruka.konec.u[i + 1]); const f = (w - ruka.konec.u[i]) / (ruka.konec.u[i + 1] - ruka.konec.u[i]); return Q[i] + (Q[i + 1] - Q[i]) * f; };
  let vd = qu(ruka.konec.vdol, rnd()) * kl, pp = qu(ruka.konec.poperek, rnd()) * kl; if (V.konec) { const u = 2 * Math.PI * rnd(); vd = Math.cos(u) * V.konec * z.r; pp = Math.sin(u) * V.konec * z.r; } if (V.za) { vd = V.za * z.r; pp *= 0.3; }
  const kon = { x: z.x + ux * vd - uy * pp, y: z.y + uy * vd + ux * pp }; if (V.zigzag) uz.push({ x: (pr.x + z.x) / 2 - uy * L0 * 0.35, y: (pr.y + z.y) / 2 + ux * L0 * 0.35 }); if (V.kraj && ekran) kon.x = kon.x < ekran[0] / 2 ? 1 : ekran[0] - 2; uz.push(kon);
  const T = [{ t: 0, x: uz[0].x, y: uz[0].y }], shag = 1000 / ruka.gc; let t = 40 + 40 * rnd(), zn = rnd() < 0.5 ? -1 : 1; const dr = V.drozh ?? ruka.drozh, dg = V.duga ?? ruka.duga * (0.5 + rnd());
  for (let i = 1; i < uz.length; i++) { const A = uz[i - 1], B = uz[i], L = Math.hypot(B.x - A.x, B.y - A.y), ms = (ruka.skorost[0] + ruka.skorost[1] * Math.log2(L / (put[Math.min(i, put.length - 1)].r || 20) + 1)) * (V.bystro ?? 1) * Math.exp(0.2 * gauss(rnd)), n = V.tochek || Math.max(2, Math.round(ms / shag)); zn = -zn;
    for (let k = 1; k <= n; k++) { const s = k / n, e = s * s * s * (10 - 15 * s + 6 * s * s), b = 4 * e * (1 - e) * dg * L * zn, nx = -(B.y - A.y) / (L || 1), ny = (B.x - A.x) / (L || 1), d = k === n && i === uz.length - 1 ? 0 : dr; T.push({ t: t + ms * s, x: A.x + (B.x - A.x) * e + nx * b + d * gauss(rnd), y: A.y + (B.y - A.y) * e + ny * b + d * gauss(rnd) }); } t += ms; }
  const st = V.stoit ?? kvant(ruka.stoit, rnd()); for (let q = shag; q <= st; q += shag) T.push({ t: t + q, x: kon.x + dr * 0.5 * gauss(rnd), y: kon.y + dr * 0.5 * gauss(rnd) });
  if (ekran) for (const p of T) { p.x = Math.max(1, Math.min(ekran[0] - 2, p.x)); p.y = Math.max(1, Math.min(ekran[1] - 2, p.y)); }
  const o = p => +p.toFixed(1); return { vid, tochki: T.map(p => ({ t: Math.round(p.t), x: o(p.x), y: o(p.y) })), pasport: { ms: Math.round(T.at(-1).t), tochek: T.length, stoit_ms: Math.round(st), start_ot_centra_r: +(Math.hypot(T[0].x - a0.x, T[0].y - a0.y) / a0.r).toFixed(2), konec_ot_centra_r: +(Math.hypot(T.at(-1).x - z.x, T.at(-1).y - z.y) / z.r).toFixed(2) } }; }
// Настоящие касания через протокол Chromium. Время каждого касания своё (timestamp): скорость руки в игре не зависит от тормозов машины. palec — номер пальца: второй палец кладут вторым вызовом с другим номером.
export async function sygrat(cdp, g, { palec = 0, bystree = 1, otpustit = true } = {}) { const t0 = Date.now(), T = g.tochki, dal = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y, id: palec, radiusX: 11, radiusY: 13, force: 0.5 }] : [], timestamp: (t0 + (p || T.at(-1)).t) / 1000 });
  await dal('touchStart', T[0]); for (const p of T.slice(1)) { const zhd = t0 + p.t / bystree - Date.now(); if (zhd > 1) await new Promise(r => setTimeout(r, zhd)); await dal('touchMove', p); } if (otpustit) await dal('touchEnd'); }
