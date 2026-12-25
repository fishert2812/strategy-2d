// posled_liniya.js — путь решающего залпа для итога боя (описание игры, раздел 06_itog). Только наблюдает: партию S не меняет, случай не трогает.
// const L = sozdatLiniyu({ luch }); luch — из sim.js, тем же модулем, что ведёт бой: им дочерчиваются искры решающего жеста, не успевшие долететь. Нет luch — такие планеты линии не получают.
// L.shag(S, P) — каждый кадр после шага движка и ДО того, как очищен S.sob; L.itog(S, P) — когда S.itog уже стоит:
// { kto, yadro — id взятого Ядра, strelyali: [id планет], puti: [{ iz, reshil, tochki: [{ x, y, razryv? }] }], blizhe — наименьшее число в чужом Ядре (null — ни разу не попал), ostalos — число в нём сейчас }
// razryv: сюда искру перенёс портал или парная планета, отрезок от прошлой точки не рисуется. Путь — в клетках поля, в сторону полёта.
const CEL = 1e-6, klyuch = t => `${t.iz}|${t.zalp}`;
export const rPlanety = (P, d) => d.rk != null ? P.svob.r_pop * d.rk : d.tip === 'hq' ? P.svob.r_hq : P.svob.r_pop;
export function sozdatLiniyu({ luch } = {}) {
  let Sx = null, sled = new Map(), popali = new Map(), yadra = [], blizhe = Infinity, popal = false;
  const chislo = d => Math.max(0, Math.floor(d.n + CEL));
  function nov(S) { Sx = S; sled = new Map(); popali = new Map(); yadra = S.doma.filter(d => d.tip === 'hq' && d.vlad).map(d => ({ d, vlad: d.vlad })); blizhe = Infinity; popal = false; }
  function nachat(S, w) { const d = S.doma[w.izId], t = { w, iz: w.izId, zalp: d.vystT, otsk: 0, port: null, ux: w.ux, uy: w.uy, x: d.x, y: d.y, sch: 0, toc: [{ x: d.x, y: d.y }] };
    if (w.vysh && Math.hypot(w.x - d.x, w.y - d.y) > 1.5 && d.para != null) { t.toc.push({ x: w.x, y: w.y, razryv: true }); t.x = w.x; t.y = w.y; } sled.set(w, t); return t; } // парная планета: искра вышла сразу у второй
  function vesti(S, P, t) { const w = t.w;
    if ((w.otsk || 0) > t.otsk) { const X = -Math.sign(w.ux) * P.pole.shir / 2; t.toc.push({ x: X, y: w.y + w.uy * (X - w.x) / w.ux }); t.otsk = w.otsk; } // отскок: точка на самом краю
    else if (w.port != null && w.port >= 0 && t.port == null) { const q = S.portaly[w.port], p = S.portaly[q.para], r = P.svob.portal.r, pp = w.vert != null, vx = pp ? t.ux : w.ux, vy = pp ? t.uy : w.uy /* портал-пушка уже повернула искру: вошла она прежним ходом */, ax = p.x - t.x, ay = p.y - t.y, f = ax * vx + ay * vy, k = Math.max(0, f - Math.sqrt(Math.max(0, r * r - ax * ax - ay * ay + f * f))), x = t.x + vx * k, y = t.y + vy * k, bok = (y - p.y) * vx - (x - p.x) * vy; t.port = w.port; t.toc.push({ x, y }, pp ? { x: q.x - w.uy * bok, y: q.y + w.ux * bok, razryv: true } /* на выходе искра сбоку настолько же, как на входе (vertushka.js → vyhod) */ : { x: x + q.x - p.x, y: y + q.y - p.y, razryv: true }); } // край портала, где искра вошла
    else if (Math.abs(w.ux - t.ux) + Math.abs(w.uy - t.uy) > 1e-4) t.toc.push({ x: t.x, y: t.y }); // повернула сама: последняя точка прежнего пути
    else if (w.vet && ++t.sch % 6 === 0) t.toc.push({ x: w.x, y: w.y }); // ветер гнёт путь
    t.ux = w.ux; t.uy = w.uy; t.x = w.x; t.y = w.y; }
  const put = t => [...t.toc, { x: t.x, y: t.y }];
  function shag(S, P) { if (!S || !P || !P.svob) return; if (S !== Sx) nov(S);
    const k = S.itog && S.sob.find(q => q.tip === 'zahvat' && q.isk != null && S.doma[q.dom].tip === 'hq'), isk = k ? k.isk : -1; // искра, что взяла Ядро: другая из того же залпа её не вытеснит
    for (const w of S.voiny) if (w.sv && !sled.has(w) && S.doma[w.izId]) nachat(S, w);
    for (const [w, t] of sled) { vesti(S, P, t); if (!w.ubit) continue; sled.delete(w);
      for (const y of yadra) if (y.vlad !== w.vlad && Math.hypot(w.x - y.d.x, w.y - y.d.y) < rPlanety(P, y.d) + .05) { const b = popali.get(klyuch(t)); if (!b || b.id !== isk) popali.set(klyuch(t), { t, yadro: y.d.id, vlad: w.vlad, id: w.id, S: S.t }); if (w.vlad === 1) popal = true; } }
    for (const y of yadra) if (y.vlad === 2 && y.d.vlad === 2) blizhe = Math.min(blizhe, chislo(y.d)); }
  function itog(S, P) { shag(S, P); const kto = S.itog, c = yadra.find(y => y.vlad !== kto && y.d.vlad === kto), ego = yadra.find(y => y.vlad === 2), chisla = { blizhe: popal && blizhe < Infinity ? blizhe : null, ostalos: ego && ego.d.vlad === 2 ? chislo(ego.d) : 0 };
    const pusto = { kto, yadro: c ? c.d.id : -1, strelyali: [], puti: [], ...chisla }; if (!c) return pusto;
    const sob = S.sob.find(q => q.tip === 'zahvat' && q.dom === c.d.id && q.isk != null), vse = [...popali.values()].filter(q => q.yadro === c.d.id && q.vlad === kto), r = sob && vse.find(q => q.id === sob.isk) || vse.sort((a, b) => b.S - a.S || b.id - a.id)[0]; if (!r) return pusto;
    const puti = [{ iz: r.t.iz, reshil: true, tochki: put(r.t) }], est = new Set([r.t.iz]), svoj = t => !est.has(t.iz) && Math.abs(t.zalp - r.t.zalp) < 1e-6; // один жест — один миг выстрела
    for (const q of vse) if (svoj(q.t)) { est.add(q.t.iz); puti.push({ iz: q.t.iz, tochki: put(q.t) }); }
    if (luch) for (const [w, t] of sled) if (w.vlad === kto && svoj(t)) { const L = luch(S, P, S.doma[w.izId], 0, 0, c.d.id, { ...w, cel: c.d.id, svoi: [] }); if (L.dom === c.d.id) { est.add(t.iz); puti.push({ iz: t.iz, tochki: [...put(t), ...L.tochki.slice(1)] }); } }
    return { ...pusto, strelyali: puti.map(q => q.iz), puti }; }
  return { shag, itog };
}
// Поле в миг конца для экрана итога: r — радиус планеты на экране боя в клетках
export const snimok = (S, r) => ({ doma: S.doma.map(d => ({ id: d.id, x: d.x, y: d.y, r: r(d), tip: d.tip, vlad: d.vlad })) });
;(globalThis.__sb || (globalThis.__sb = {}))['36ed110'] = 1;
