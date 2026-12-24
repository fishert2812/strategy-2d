// Рука — одна на все игры, без экрана. Жесты похода (../main.js): потянул и отпустил — залп; прошёл по своим — бьют все; отпустил на другой своей — перелив; вернулся на первую — отмена; коснулся планеты, потом цели — тот же залп.
// Игра говорит только, какие планеты может взять палец, и получает готовое «кто, куда». Каждое касание кончается ответом: chto — что вышло, pochemu — почему не вышло. Молчаливого отказа нет.
// АРИЗ: design/rezhimy_2212/ariz_ruka_obshchaya_2312.md
import { naPuti } from './boj.js?b=177e221';

// Кривая между редкими точками пальца — та же, что в походе (../zalp.js → splajn); сам zalp.js тянет за собой весь поход, поэтому здесь копия.
const splajn = (a, b, c, d, shag) => { const n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / shag)), o = [b]; for (let i = 1; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } return o; };

// o: pl() — планеты; moya(d) — своя, её касание начинает жест; mozhet(d) — у неё есть чем стрелять; odna — игра ходит одной планетой, сбора нет; zapas(скорость) — запас под палец у своей планеты-цели; chisla — rezhimy.json → ruka
export function sozdat({ pl, moya, mozhet = () => true, odna = false, zapas = () => C.zapas, chisla: C }) {
  const R = { palec: null, vybrany: [], moya, mozhet }, dal = (d, p) => Math.hypot(d.x - p.x, d.y - p.y);
  const podPalcem = (p, zapas, f) => { let b = null, L = 1e9; for (const d of pl()) { const l = dal(d, p) - d.r; if (f(d) && l < zapas && l < L) { L = l; b = d; } } return b; };
  // Палец на другой своей планете — она цель перелива. Чужая под пальцем важнее.
  R.kuda = (q, p, sk = 0) => odna || q.vybr && !q.ist.length || podPalcem(p, 0, d => !moya(d)) ? null : podPalcem(p, zapas(sk), d => moya(d) && d !== q.ist[0]);
  R.sbros = () => { R.palec = null; R.vybrany = []; };
  // Палец лёг. nelzya — своя, но стрелять ей нечем; pusto — мимо своих, и ничего не выбрано.
  R.vniz = (p, t, id) => { const d = podPalcem(p, C.kas, moya), byl = !!d && R.vybrany.includes(d);
    if (!d && !R.vybrany.length) return { chto: 'pusto' }; if (d && !mozhet(d)) return { chto: 'nelzya', d };
    R.palec = { id, ist: d ? [d] : R.vybrany, x: p.x, y: p.y, x0: p.x, y0: p.y, h: [{ ...p, t }], byl, vyshel: !d, vybr: !d, posl: d || R.vybrany.at(-1), t0: t }; R.vybrany = []; return { chto: d ? 'vzyal' : 'cel', d }; };
  // Палец идёт. tochki — все точки, что дал браузер. Точка одна — между кадрами палец шёл по кривой, а не по прямой. Вернёт новых в жесте.
  R.vedi = (tochki, t) => { const q = R.palec, bylo = q.h.length, nov = []; for (const p of tochki) q.h.push({ x: p.x, y: p.y, t: p.t ?? t }); if (q.h.length > 60) q.h.splice(0, 20); const e = q.h.at(-1); q.x = e.x; q.y = e.y;
    q.dvig = q.dvig || Math.hypot(q.x - q.x0, q.y - q.y0) > C.dvig; const d0 = q.ist[0]; q.vyshel = q.vyshel || dal(d0, q) > d0.r * C.vyhod; if (q.vybr || odna) return nov;
    const h = q.h, n = h.length, tk = i => [h[Math.max(0, i)].x, h[Math.max(0, i)].y], put = tochki.length > 1 || n < 3 ? h.slice(-tochki.length - 1).map(p => [p.x, p.y]) : splajn(tk(n - 3), tk(n - 2), tk(n - 1), tk(n - 1), C.shag);
    for (const d of naPuti(pl(), put)) if (q.ist.includes(d)) q.posl = d; else if (moya(d) && mozhet(d)) { q.ist.push(d); q.posl = d; nov.push(d); } return nov; };
  // Планету отняли посреди жеста — она выпадает; отняли последнюю — жеста нет.
  R.proverit = () => { R.vybrany = R.vybrany.filter(moya); const q = R.palec; if (!q) return null; const byla = q.ist[0]; q.ist = q.ist.filter(moya); if (!q.ist.includes(q.posl)) q.posl = q.ist.at(-1); if (q.ist.length) return null; R.palec = null; return byla; };
  // Скорость руки за последние okno_ms.
  R.skorost = (q, t, okno_ms = 90) => { const p = q.h.at(-1); let a = p; for (const e of q.h) if (t - e.t <= okno_ms) { a = e; break; } const dt = Math.max(0.012, (t - a.t) / 1000), vx = (p.x - a.x) / dt, vy = (p.y - a.y) / dt; return { vx, vy, sk: Math.hypot(vx, vy) }; };
  // Палец ушёл. zalp: ist стреляют в точку x, y (tochka); pereliv: ist шлют в свою kuda; vybor: планета ждёт второго касания; otmena: вернул палец. vx, vy — скорость руки за okno_ms.
  R.vverh = (p, t, sorvan = false, okno_ms = 90) => { const q = R.palec; R.palec = null; if (!q) return { chto: 'net' }; if (sorvan) return { chto: 'otmena', pochemu: 'sistema', d: q.ist[0], q }; q.x = p.x; q.y = p.y; q.h.push({ ...p, t });
    const O = { q, d: q.ist[0], ...R.skorost(q, t, okno_ms) }; q.dvig = q.dvig || Math.hypot(p.x - q.x0, p.y - q.y0) > C.dvig;
    if (odna && !q.dvig && Math.hypot(p.x - q.x0, p.y - q.y0) > C.tyk) return { ...O, chto: 'otmena', pochemu: 'malo_povernul' }; /* сдвинул чуть-чуть: не касание и ещё не поворот — хода нет, кольцо отвечает */
    if (!q.vybr && !q.dvig) { if (!q.byl && !odna) R.vybrany = [O.d]; return { ...O, chto: odna ? 'tyk' : q.byl ? 'snyal' : 'vybor' }; }
    if (odna ? Math.hypot(p.x - q.x0, p.y - q.y0) < C.dvig * 0.8 : dal(O.d, p) < O.d.r * (q.vyshel ? C.vyhod : 0.9)) return { ...O, chto: 'otmena', pochemu: 'vernul' };
    const kuda = R.kuda(q, p, O.sk); if (kuda) { const ist = q.ist.filter(d => d !== kuda); return { ...O, chto: 'pereliv', ist, kuda }; }
    return { ...O, chto: 'zalp', ist: q.ist, x: p.x, y: p.y, posl: q.posl }; };
  return R; }
;(globalThis.__sb || (globalThis.__sb = {}))['177e221'] = 1;
