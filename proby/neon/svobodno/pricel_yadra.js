// Прицел в чужое Ядро (design/neon_svobodno/ariz_chislo_u_yadra_2212.md): «27✦» и «N✦ из M» у Ядра больше нет.
// Под прицелом цвет стрелка бледной сплошной заливкой заходит в тело Ядра с той стороны, куда войдёт залп, на долю «залп / нужно».
// Залито целиком — залпа хватает. Рядом всегда мой урон «−N»: на сколько упадёт число в Ядре. При неполной заливке N строго меньше числа Ядра;
// при полной — «−» и всё число Ядра (Ядро 9 → «−9»), почти белое и чуть крупнее: число в голубом круге — Ядра, а не моё.
// Остаток лист не перерисовывает: под прицелом видно то же живое тело Ядра, что в покое. Неполная заливка идёт по волнистому контуру тела (r_nep) и наружу не светит. Полная растёт до внешнего края обода (r): середину Ядра закрывает палец, край виден из-под него.
// Тот же образ, что настоящий захват (zaliv.js): новый цвет идёт от точки входа, только до выстрела и бледно.
// Обещание — «если соперник не ответит»: его ход и встречные искры прогноз не знает. Правил боя не трогает.
// Числа — neon.json → svob.vid.bronya.pricel; без ключа у Ядра всё как раньше. Сторож — test_svob_pricel_yadra.mjs.
import { bronya, porogNol, vesVoina, dogon, szhatie, rPop, gotova, perezaryadVkl, zasadaVkl, zalpS, vesPromaha, vesFinala } from './sim.js';

// Планету q уже берут: чужих искр, что летят в неё и ждут в очередях, больше её гарнизона с бронёй.
const padet = (S, P, q) => { let u = 0; for (const w of S.voiny) if (!w.ubit && w.vlad !== q.vlad && (w.cel ?? w.v) === q.id) u += vesVoina(P, w, q); for (const d of S.doma) if (d.vlad && d.vlad !== q.vlad) for (const o of d.ochered || []) if (o.v === q.id) u += o.ost; return u > Math.max(0, q.n) * bronya(S, P, q); };

// Залп одной планеты d по лучу прицела L (sim.js → luch) в планету c: k искр из залпа войдёт в цель, rb — ширина веера залпа.
// Вернёт { k — сколько войдёт (меньше, если у пути стоит планета), vsego — сколько уйдёт с планеты, t — секунд до первой искры, shag — между искрами, ves — вес искры, x, y — точка входа, pushki: [[id Пушки, с какой секунды, до какой залп в её круге]] }.
export function zalpPo(S, P, d, c, L, k, rb = 0, G = {}) { const C = P.svob, Tt = C.tetiva, Kr = C.koridor, vsego = Math.max(k, zalpS(S, P, d)), zp = vesPromaha(P, d, vsego) * vesFinala(S, P, d), ob = L.usil || 1, put = L.w.put || 0;
  const us = zp > 1 ? (ob > 1 ? Math.min(C.usil.max, zp * ob) : zp) : ob, hq = c.tip === 'hq' && us > 1 && !(zp > 1) && L.w.vert == null && C.usil.hq || 1, v0 = vesVoina(P, { ...L.w, usil: us, kor: -1 }, c) * hq, vK = vesVoina(P, { ...L.w, usil: us }, c) * hq; // обход, «Снежный ком», коридор — как sim.js → prishel
  const vKor = vK > v0 && c.kor ? Math.min(1, (Kr.pole + (c.kor.rb || 0) * (rPop(P, c) + Kr.pole)) / (rb * put + C.razbros)) * (G.koridor ?? 1) : 0, ves = v0 + (vK - v0) * vKor; // вес коридора — только доле веера, что уместится в клин у стрелка
  const zhdat = perezaryadVkl(P) && !gotova(S, P, d) && !(Tt && Tt.vkl) ? Math.max(0, (d.zar || 0) - (S.t - d.vystT)) : 0, e = L.tochki[L.tochki.length - 1]; // планета в перезарядке выстрелит, когда зарядится
  const e0 = L.tochki[L.tochki.length - 2] || d, le = Math.hypot(e.x - e0.x, e.y - e0.y) || 1; // с какой стороны залп войдёт в цель — для «Клещей»
  const shag = Math.min(P.voin.vyhod_s, (C.zalp_s || 99) / Math.max(1, vsego)), Tk = P.doma.katushka, sk = L.w.sk || P.voin.skorost, pushki = []; let zadenet = 0;
  for (const q of S.doma) { if (q === d || q === c) continue; const pushka = q.tip === 'katushka' && q.vlad && q.vlad !== d.vlad && Tk, stoit = !(C.svoi_propuskayut && q.vlad === d.vlad) || padet(S, P, q); if (!pushka && !stoit) continue; // свою планету на пути уже берут чужие искры — она залп не пропустит
    const Rq = pushka ? Tk.radius + rb * Math.hypot(q.x - d.x, q.y - d.y) + C.razbros : 0, Rp = rPop(P, q); let l = 0, do_ = 0, vhod = -1; // чужая Пушка на пути: когда залп идёт через её круг (веер шире — круг шире)
    for (let i = 1; i < L.tochki.length; i++) { const a = L.tochki[i - 1], b = L.tochki[i]; if (b.razryv) continue; const dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1e-9, s = ((q.x - a.x) * dx + (q.y - a.y) * dy) / dl, bok = Math.sqrt(Math.max(0, (q.x - a.x) ** 2 + (q.y - a.y) ** 2 - s * s));
      if (pushka && bok < Rq) { const h = Math.sqrt(Rq * Rq - bok * bok), s0 = Math.max(0, s - h), s1 = Math.min(dl, s + h); if (s1 > s0) { if (vhod < 0) vhod = do_ + s0; l += s1 - s0; } }
      if (stoit && s > 0 && s < dl) { const hw = rb * (do_ + s) + C.razbros; zadenet = Math.max(zadenet, Math.max(0, Math.min(hw, bok + Rp) - Math.max(-hw, bok - Rp)) / (2 * hw)); } // планета у самого пути: край веера и разброс искр сядут в неё (лучи веера идут без разброса)
      do_ += dl; }
    if (l > 0) pushki.push([q.id, zhdat + vhod / sk, zhdat + (vhod + l) / sk + (vsego - 1) * shag]); }
  return { k: Math.min(k, vsego * (1 - zadenet)), vsego, t: zhdat + L.t, shag, ves, x: e.x, y: e.y, ux: (e.x - e0.x) / le, uy: (e.y - e0.y) / le, iz: d.id, pushki }; }

// «Клещи» до выстрела (design/neon_svobodno/ponyatno_2212): то же правило, что в бою (sim.js → prishel), по ожидаемым прилётам. L — удары, что ещё ждут пары; вернёт долю угла g (0 — пары нет) и вынет пару из L.
export function para(Kl, L, t, q) { const c0 = Math.cos(Kl.ugol_min * Math.PI / 180); for (let i = L.length - 1; i >= 0; i--) if (t - L[i].t > Kl.okno_s) L.splice(i, 1);
  let bi = -1, bg = 0; for (let i = 0; i < L.length; i++) { const e = L[i]; if (e.iz === q.iz) continue; const g = (c0 - (q.ux * e.ux + q.uy * e.uy)) / (c0 + 1); if (g > bg) { bg = g; bi = i; } }
  if (bi < 0) { L.push({ t, iz: q.iz, ux: q.ux, uy: q.uy }); return null; } const e = L[bi]; L.splice(bi, 1); return { g: bg, a: Math.atan2(q.uy - e.uy, q.ux - e.ux) }; }
const klVes = (C, g, v0) => Math.max(1, Math.min(1 + (C.kleshchi.ves - 1) * g, Math.max(C.kleshchi.ves, C.usil.max || 0) / v0));
// Залпы жеста (zalpPo) и мои искры, что уже летят в c с другой стороны: сомкнутся ли. Вернёт { g — самый широкий угол, a — ось сжатия, k — во сколько раз тяжелее ударит жест } или null.
// Без залпов жеста (zalpy пуст) — только то, что уже летит от стороны ya: цель остаётся сжатой до самого удара.
export function kleshchi(S, P, c, zalpy, ya = 1) { const C = P.svob, Kl = C && C.kleshchi; if (!Kl || !Kl.vkl || !c) return null; const R = rPop(P, c), sob = [];
  for (const z of zalpy) for (let i = 0, n = Math.ceil(z.k); i < n; i++) sob.push({ t: z.t + ((i + 0.5) * z.vsego / n - 0.5) * z.shag, z, v: z.k / n });
  for (const w of S.voiny) { if (w.ubit || w.vlad !== ya || !w.sv || w.ux == null) continue; const al = (c.x - w.x) * w.ux + (c.y - w.y) * w.uy; if (al < 0 || Math.abs((c.x - w.x) * w.uy - (c.y - w.y) * w.ux) > R) continue; // летит в эту цель
    if (S.doma.some(q => { if (q === c || q.id === w.izId || q.vlad === ya && C.svoi_propuskayut) return false; const s = (q.x - w.x) * w.ux + (q.y - w.y) * w.uy; return s > 0 && s < al && Math.abs((q.x - w.x) * w.uy - (q.y - w.y) * w.ux) < rPop(P, q); })) continue; sob.push({ t: Math.max(0, al - R) / (w.sk || P.voin.skorost), z: { iz: w.izId, ux: w.ux, uy: w.uy } }); }
  for (const d of S.doma) if (d.vlad === ya) for (const o of d.ochered || []) { const Lo = Math.hypot(o.tx - d.x, o.ty - d.y) || 1, ux = (o.tx - d.x) / Lo, uy = (o.ty - d.y) / Lo, al = (c.x - d.x) * ux + (c.y - d.y) * uy; if (o.v !== c.id || al < 0) continue; // залп ещё выходит ручейком: хвост в очереди тоже прилетит
    for (let i = 0; i < o.ost + (o.dar || 0); i++) sob.push({ t: i * (o.shag || P.voin.vyhod_s) + Math.max(0, al - R) / ((C.skorost_k || 1) * P.voin.skorost), z: { iz: d.id, ux, uy } }); }
  // k — во сколько раз тяжелее этот залп: вместе с тем, что он добавит своим же искрам в пути (ручьи идут вперемежку)
  sob.sort((a, b) => a.t - b.t); let vs = 0, g = 0, a = 0; for (const e of sob) vs += e.v || 0;
  const schet = (s, vse) => { const L = []; let u = 0; for (const e of s) { const p = para(Kl, L, e.t, e.z); u += (e.v || 1) * (p ? klVes(C, p.g, e.z.ves || 1) : 1); if (vse && p && p.g > g) { g = p.g; a = p.a; } } return u; };
  const u = schet(sob, true) - schet(sob.filter(e => !e.v), false);
  return g > 0 ? { g, a, k: vs ? u / vs : 1 } : null; }

// Прогноз: какую долю нужного даст залп zalpy ([zalpPo, …]) планете c на миг прилёта, если соперник не ответит.
// Идёт по времени шагами G.shag_s: Ядро растёт (Догон, Осада, Сжатие, потолок), броня берётся на миг каждого удара, свежая подмога гасит удар («Засада»),
// подмога, что уже летит в c, идёт в счёт целиком, чужие искры в полёте и в очередях — долей G.v_polete (их ещё собьют Пушки и заслонят планеты); чужая Пушка сбивает по искре раз в pauza, пока залпы жеста идут через её круг.
// Запас осторожности: G.zapas — вес чужих искр считаем на эту долю меньше; G.sigma — из искр залпа вычитаем столько разбросов числа попавших (веер случаен).
// Вернёт { dolya 0…1, hvatit, minus — на сколько упадёт число в c к концу залпа (с ростом за время полёта), t — секунд до последней искры }.
export function prognoz(S, P, c, zalpy, G = {}) { const C = P.svob, T = P.doma[c.tip], hq = c.tip === 'hq', zap = 1 - (G.zapas || 0), dt0 = G.shag_s || 0.05, R = rPop(P, c), ya = 3 - c.vlad, sob = []; let tK = 0, ushlo = 0;
  const Tk = P.doma.katushka, pu = {}, sbito = new Map(); for (const z of zalpy) for (const q of z.pushki || []) (pu[q[0]] || (pu[q[0]] = [])).push([q[1], q[2], z]);
  for (const id in pu) { const r = pu[id].sort((a, b) => a[0] - b[0]); let dl = 0, kon = -1e9; for (const [a, b] of r) { dl += Math.max(0, b - Math.max(a, kon)); kon = Math.max(kon, b); } const n = 1 + Math.floor(dl / Tk.pauza); for (let i = 0; i < n; i++) { const z = r[i % r.length][2]; sbito.set(z, (sbito.get(z) || 0) + z.k / z.vsego); } } // Пушка одна на все залпы жеста; сбитая искра попала бы с долей k / vsego
  for (const z of zalpy) { ushlo += z.vsego; const p = z.k / Math.max(1, z.vsego), kE = Math.max(0, z.k - (sbito.get(z) || 0) - (G.sigma || 0) * Math.sqrt(z.vsego * p * (1 - p))) * (G.mnozh ?? 1); for (let i = 0, n = Math.ceil(z.k); i < n; i++) { const t = z.t + (i + 0.5) * z.vsego / n * z.shag; /* вошедшие искры — равномерно по всему залпу */ sob.push({ t, v: z.ves * kE / n, moj: 1, z }); tK = Math.max(tK, t); } }
  if (!sob.length) return { dolya: 0, hvatit: false, minus: 0, t: 0 };
  const let_ = (w, t0) => t0 + Math.max(0, Math.hypot(w.x - c.x, w.y - c.y) - R) / ((w.sk || P.voin.skorost) * (w.kor >= 0 && C.koridor ? C.koridor.skor : 1)), vP = G.v_polete || 0, chuzh = w => vesVoina(P, w, c) * (hq && (w.usil || 1) > 1 && !w.zp && w.vert == null && C.usil && C.usil.hq || 1);
  const mimo = w => { if (!w.sv || w.ux == null) return false; const al = (c.x - w.x) * w.ux + (c.y - w.y) * w.uy, ta = al / (w.sk || 1); if (al < 0 || Math.hypot(w.x + w.ux * al + (w.vet || 0) * ta - c.x, w.y + w.uy * al - c.y) > R) return true; // свободная искра летит по прямой: край веера пройдёт мимо
    for (const q of S.doma) { if (q === c) continue; const s = (q.x - w.x) * w.ux + (q.y - w.y) * w.uy, bok = Math.abs((q.x - w.x) * w.uy - (q.y - w.y) * w.ux), pushka = q.tip === 'katushka' && q.vlad && q.vlad !== w.vlad && P.doma.katushka; if (s > -1 && s < al && (pushka ? bok < pushka.radius : bok < rPop(P, q) && s > 0 && !(C.svoi_propuskayut && q.vlad === w.vlad) && q.id !== w.izId)) return true; } return false; }; // на прямой стоит планета или круг чужой Пушки — в счёт не идёт
  for (const w of S.voiny) if (!w.ubit && (w.cel ?? w.v) === c.id) { if (w.vlad === c.vlad) sob.push({ t: let_(w, 0), v: 0 }); else if (vP && !mimo(w)) sob.push({ t: let_(w, 0), v: chuzh(w) * vP, z: w.sv && w.ux != null ? { iz: w.izId, ux: w.ux, uy: w.uy, ves: chuzh(w) } : null }); } // уже летят: свои Ядру — подмога (v 0), чужие — удар
  for (const d of S.doma) { let t0 = 0; for (const o of d.ochered || []) { const sh = o.shag || P.voin.vyhod_s; if (o.v === c.id && d !== c && (vP || d.vlad === c.vlad)) for (let i = 0; i < o.ost; i++) sob.push({ t: let_({ x: d.x, y: d.y, sk: P.voin.skorost * (C.skorost_k || 1) * (P.doma[d.tip].skorost || 1) }, t0 + (i + 1) * sh), v: d.vlad === c.vlad ? 0 : vP }); t0 += o.ost * sh; } } // очереди, что ещё выходят
  sob.sort((a, b) => a.t - b.t);
  const dogonPosle = () => { const Dg = C.dogon; if (!Dg.vkl) return 1; let r = 0; for (const d of S.doma) if (d.vlad && d.tip !== 'hq') r += (padet(S, P, d) ? 3 - d.vlad : d.vlad) === c.vlad ? -1 : 1; return Math.min(Dg.max, 1 + Dg.za_planetu * Math.max(0, r + (G.dogon_zapas || 0))); }; // Догон после захватов, что уже летят: потеряет планету — Ядро растёт быстрее
  const O = C.osada && C.osada.vkl ? C.osada : null, os = S.osada ? [...S.osada] : [0, 0, 0], sily = [0, 0, 0]; for (const d of S.doma) if (d.vlad) sily[d.vlad] += Math.max(0, d.n);
  sily[ya] -= ushlo; sily[c.vlad] -= Math.max(0, c.n); const zas = zasadaVkl(P) && c.zas ? c.zas.map(e => ({ ...e })) : [], Zs = C.zasada, kR = T.rost * (P.sop && c.vlad === 2 && hq ? P.sop.hq_rost : 1) * (c.vlad === 2 && S.rezhim === 'zlost' && P.rezh ? P.rezh.zlost_rost : 1) * (c.vlad === 2 && S.hod2 ? S.hod2 : 1) * (hq && C.dogon ? Math.max(dogon(S, P, c.vlad), dogonPosle()) : 1);
  const Kl = C.kleshchi && C.kleshchi.vkl ? C.kleshchi : null, klL = []; let n = c.n, t = 0, i = 0, vkl = 0; const n0 = Math.floor(c.n + 1e-6);
  while (i < sob.length && sob[i].t <= tK + 1e-9) { const e = sob[i], dt = Math.min(dt0, e.t - t), o = hq ? os[c.vlad] || 0 : 0; // до удара Ядро растёт, Осада идёт
    if (dt > 1e-9) { t += dt; if (c.vlad && n < T.potolok) n = Math.min(T.potolok, n + kR * dt * (o && O ? 1 - o * (1 - O.rost) : 1) * (hq && szhatie(P, (S.zhdet ? 0 : S.t - (S.tObmen || S.tSon || 0)) + t) ? 0 : 1));
      if (O) { const s = [0, 0, 0]; s[ya] = sily[ya]; s[c.vlad] = sily[c.vlad] + Math.max(0, n); for (const k of [1, 2]) os[k] = Math.max(0, Math.min(1, os[k] + (s[k] < O.dolya * s[3 - k] ? dt : -dt) / O.s)); if (O.uchenik === false && P.uchenik != null) os[1] = 0; }
      if (e.t - t > 1e-9) continue; }
    i++; if (!e.v) { n += 1; if (zasadaVkl(P)) zas.push({ t: S.t + t, k: Zs.ves - 1 }); continue; } // подмога Ядру: +1 и свежая «Засада»
    const b = bronya({ t: S.t + t, osada: os }, P, c); let u = e.v * zap / b; if (Kl && e.z) { const p = para(Kl, klL, t, e.z); if (p) u *= klVes(C, p.g, e.z.ves || 1); } /* «Клещи»: удар с другой стороны тяжелее */ for (const q of zas) { if (u <= 0) break; if (S.t + t - q.t >= Zs.okno_s || q.k <= 0) continue; const m = Math.min(u, q.k); q.k -= m; u -= m; }
    n -= u; if (e.moj) vkl += u; if (n < porogNol(P)) return { dolya: 1, hvatit: true, minus: n0, t: tK }; }
  return { dolya: vkl / (vkl + Math.max(0, n) + 1e-6), hvatit: false, minus: vkl > 0 ? Math.max(0, n0 - Math.floor(n + 1e-6)) : 0, t: tK }; }

// «Нужно» для числа «N✦ из M» (без ключа pricel; neon.json → svob.vid.bronya.nuzhno): сколько искр ЭТОГО залпа должно войти в c, чтобы взять её, —
// тот же прогноз, что у заливки: рост цели за время полёта, броня на миг удара, вес искры (обход, ответ по следу «×2»), порог «ровно столько не берёт».
// n — число, что стоит перед «из» (искры залпа, что войдут). N ≥ M ровно тогда, когда прогноз говорит «возьмёт». Больше G.max не считаем.
export function nuzhno(S, P, c, zalpy, n, G = {}) { const max = G.max || 999; if (!zalpy.length || !(n > 0)) return null; const da = m => prognoz(S, P, c, zalpy, { ...G, mnozh: m / n }).hvatit;
  let a = 0, b = Math.max(1, Math.round(n)); while (b < max && !da(b)) { a = b; b = Math.min(max, b * 2); } if (!da(b)) return max; while (b - a > 1) { const m = (a + b) >> 1; if (da(m)) b = m; else a = m; } return b; }

// Фронт заливки — дуга с центром в точке входа на краю круга (как фронт настоящего захвата в zaliv.js): какого радиуса (0…2 радиуса Ядра) она должна быть,
// чтобы залитая часть круга была долей f его площади.
export function front(f) { if (f <= 0) return 0; if (f >= 1) return 2; let a = 0, b = 2; for (let i = 0; i < 24; i++) { const r = (a + b) / 2; if ((r * r * Math.acos(r / 2) + Math.acos(1 - r * r / 2) - 0.5 * r * Math.sqrt(4 - r * r)) / Math.PI < f) a = r; else b = r; } return (a + b) / 2; }

const VERSH = 'varying vec2 p; void main() { p = position.xy * 2.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
// Один лист шире Ядра (k.w радиусов заливки). Остаток лист не рисует: под ним видно настоящее живое тело Ядра. Лист кладёт голубое только на залитую часть,
// и край листа у неполной заливки повторяет волнистый контур тела (main.js → Tsoma: две волны по углу, поворот тела и номер формы — o.x, o.y; размах w.x), у полной — ровный круг до внешнего края обода.
// Залитое — как своя планета на поле: тёмная сочная середина, светящийся край тела (t.x, t.y), лёгкое течение от точки входа (t.z), свет у волны (v.y, t.w). У неполной голубой край тусклее (w.w): яркий обод — только «хватит».
// Граница залитого — одна живая волна; чем меньше радиус фронта, тем меньше её качание (малая доля — ровная дуга, а не рваный край). Наружу за тело неполная заливка не светит.
// У «почти» по краю остатка поверх тела горит и бьётся жаркий свет цвета соперника (o.z, o.w): «ещё не всё».
// «Хватит» — раскалённый белый обод и дышащее свечение цвета стрелка наружу (v.z, w.y), в миг наступления вспышка (u.z). У своих планет белого обода и свечения нет.
// k: плотность середины, радиус фронта, мягкий край, ширина листа; u: точка входа, вспышка; v: часы, свет фронта, обод «хватит», качание волны; w: размах волн контура тела, свечение наружу, его спад, яркость голубого края; t: яркость середины, откуда светится край, течение, свет за волной; o: поворот тела, номер его формы, жар края остатка, доля белого в жаре.
const FRAG = `varying vec2 p; uniform vec3 cvet; uniform vec3 vrag; uniform vec4 k; uniform vec3 u; uniform vec4 v; uniform vec4 w; uniform vec4 t; uniform vec4 o;
void main() { vec2 b = p * k.w, q = b - u.xy; float fi = o.x - atan(b.y, b.x), l = length(b) / (1.0 + w.x * (0.035 * sin(3.0 * fi + o.y * 2.1) + 0.02 * sin(5.0 * fi + o.y * 1.3))), r = length(q), g = atan(q.y, q.x);
  float mal = min(1.0, k.y), s = r + v.w * mal * mal * (sin(g * 9.0 + v.x * 3.1) + 0.6 * smoothstep(0.7, 1.3, k.y) * sin(g * 17.0 - v.x * 4.7)), kr = 1.0 - smoothstep(1.0 - k.z, 1.0, l);
  float z = 1.0 - smoothstep(k.y - 0.03, k.y + 0.03, s), d = (s - k.y) / 0.08, sv = v.y * mal * exp(-d * d) * kr, e = smoothstep(t.y, 0.93, l), kraj = e * e, tech = sin(r * 10.0 - v.x * 2.4 + 1.6 * sin(g * 3.0 + v.x * 0.8));
  float za = t.w * exp(-max(k.y - s, 0.0) * 5.0), m = z * kr * mix(k.x, 1.0, kraj), gl = mix(t.x * (1.0 + t.z * tech) + za, w.w, kraj);
  float zo = (l - 0.955) / 0.075, zh = clamp(o.z * exp(-zo * zo), 0.0, 1.0) * (1.0 - z); // жар — кромка по контуру остатка: само тело под листом не тронуто
  float o2 = (l - 0.97) / (0.075 + 0.1 * u.z), ob = v.z * exp(-o2 * o2), ha = v.z * w.y * exp(-max(l - 1.0, 0.0) * w.z) * smoothstep(0.9, 1.0, l) * (1.0 - smoothstep(0.7 * k.w, k.w, l)), vs = u.z * kr * 1.2;
  float osn = m + sv + zh + ha; vec3 c = (cvet * (m * gl + ha) + mix(cvet, vec3(1.0), 0.7) * sv + mix(vrag, vec3(1.0), o.w) * zh) / max(osn, 0.001);
  c = mix(c, mix(cvet, vec3(1.0), 0.88), clamp(ob + vs, 0.0, 1.0)); float sum = osn + ob + vs; // белый обод «хватит» и вспышка — поверх светящегося края тела
  gl_FragColor = vec4(c, clamp(sum, 0.0, 1.0)); }`;

export function sozdat(GS, K) { // GS: THREE, scene, geom (квадрат 1×1), sloj (DOM подписей); K: S(), P(), radius(c), CV, mesto(c, e, zazor в клетках, порядок сторон) → { x, y }, mash(c), telo(c) → [поворот тела, номер формы]
  const kop = [], klk = [], bez = []; let m = null, el = null, bel = null, cel = null, pr = null, a = 0, f = 0, pz = 0, vsp = 0, zov = false, ch = 0, ux = 0, uy = -1, chE = null;
  const V = () => { const P = K.P(), B = P && P.svob && P.svob.vid && P.svob.vid.bronya; return B && B.pricel || null; };
  const Vn = () => { const P = K.P(), B = P && P.svob && P.svob.vid && P.svob.vid.bronya; return B && !B.pricel && B.nuzhno || null; }; // без заливки: честное «нужно» в числе «N✦ из M»
  const list = () => { const T = GS.THREE; m = new T.Mesh(GS.geom, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { cvet: { value: new T.Color() }, vrag: { value: new T.Color() }, k: { value: new T.Vector4() }, u: { value: new T.Vector3() }, v: { value: new T.Vector4() }, w: { value: new T.Vector4() }, t: { value: new T.Vector4() }, o: { value: new T.Vector4() } }, vertexShader: VERSH, fragmentShader: FRAG })); m.renderOrder = 5.5; m.frustumCulled = false; m.visible = false; GS.scene.add(m); return m; }; // над телом и ободом Ядра (4, 5), под его звездой (6): звезда под заливкой не бледнеет; число Ядра — подпись поверх поля
  const chislo = on => { if (!on && !chE) return; const G = V(); if (on && !chE && GS.sloj) { const e = GS.sloj.querySelectorAll('.metka.hq.v2'); if (e.length === 1) { chE = e[0]; chE.style.textShadow = `0 0 8px ${G.obv}, 0 0 2px ${G.ten}`; } } else if (!on) { chE.style.textShadow = ''; chE = null; } }; // залпа хватает: свет у числа Ядра — цвета стрелка, а не соперника
  const skryt = () => { a = 0; f = 0; pz = 0; vsp = 0; zov = false; cel = null; chislo(false); if (m) m.visible = false; if (el) el.style.display = 'none'; };
  return {
    est: () => !!V(),
    zalp(d, L, k, rb) { const S = K.S(), P = K.P(), c = S && L && S.doma[L.dom], Kl = P && P.svob && P.svob.kleshchi; if (Kl && Kl.vkl && c && d.vlad === 1 && c.vlad !== 1 && k > 0) klk.push({ c, z: zalpPo(S, P, d, c, L, k, rb, V() || {}) }); if (!c || c.tip !== 'hq' || c.vlad !== 2 || d.vlad !== 1 || !(k > 0)) return; if (!V()) { const Gn = Vn(); if (Gn) { if (bez.length > 64) bez.length = 0; bez.push({ c, z: zalpPo(S, P, d, c, L, k, rb, Gn) }); } return; } kop.push({ c, z: zalpPo(S, K.P(), d, c, L, k, rb, V()) }); }, // только мой прицел и только Ядро соперника
    polet(ya) { const S = K.S(), P = K.P(), Kl = P && P.svob && P.svob.kleshchi, r = []; if (!Kl || !Kl.vkl || !S || S.itog || new Set(S.voiny.filter(w => w.vlad === ya).map(w => w.izId)).size < 2) return r; for (const c of S.doma) if (c.vlad !== ya) { const p = kleshchi(S, P, c, [], ya); if (p) r.push([c.id, p]); } return r; }, // залпы с двух сторон ещё летят: какие планеты они сожмут
    kleshchi(zahv) { const S = K.S(), z = klk.filter(q => q.c.id === zahv).map(q => q.z); klk.length = 0; return S && !S.itog && z.length ? kleshchi(S, K.P(), S.doma[zahv], z) : null; }, // сомкнётся ли жест на цели: сжатие цели до выстрела
    nuzhno(zahv, n) { const G = Vn(), S = K.S(), z = bez.filter(q => q.c.id === zahv).map(q => q.z); bez.length = 0; return G && S && !S.itog && z.length ? nuzhno(S, K.P(), S.doma[zahv], z, n, G) : null; }, // M для «N✦ из M»: зови раз в кадр после залпов жеста; null — считать нечем, число прежнее
    kadr(zahv, dt) { const G = V(), S = K.S(), P = K.P(); if (!G || !S) { kop.length = 0; skryt(); return false; }
      const moi = S.itog ? [] : kop.filter(q => q.c.id === zahv); kop.length = 0;
      if (moi.length) { const c = moi[0].c; if (c !== cel) { cel = c; f = 0; pz = 0; vsp = 0; zov = false; } pr = prognoz(S, P, c, moi.map(q => q.z), G);
        let x = 0, y = 0; for (const q of moi) { x += (q.z.x - c.x) * q.z.k; y += (q.z.y - c.y) * q.z.k; } const L = Math.hypot(x, y); if (L > 1e-6) { ux = x / L; uy = y / L; } }
      a = Math.max(0, Math.min(1, a + (moi.length ? dt / G.vhod_s : -dt / G.uhod_s))); if (!cel || cel.vlad !== 2 || a <= 0) { skryt(); return true; }
      const kuda = pr.hvatit ? 1 : Math.max(G.malo, Math.min(G.pochti, pr.dolya)); if (moi.length) f += (kuda - f) * Math.min(1, dt / G.plavno_s); // заливка догоняет прогноз плавно; «почти» никогда не выглядит полной
      const g = K.mash && K.mash(cel), U = (m || list()).material.uniforms, poln = pr.hvatit && f > 0.995; pz = Math.max(0, Math.min(1, pz + (poln ? dt : -dt) / G.vhod_s)); const tl = K.telo && K.telo(cel), rN = tl ? G.r_nep : G.r_krug || G.r_nep, R = K.radius(cel) * (rN + (G.r - rN) * pz) * (g ? g.k : 1); /* неполная — по контуру тела (tl — поворот и форма живого тела; без него тело — ровный круг), полная — до края обода */ if (poln && moi.length && !zov) { zov = true; vsp = 1; if (K.hvatit) K.hvatit(cel); } vsp = Math.max(0, vsp - dt / G.vspyshka_s); chislo(poln); // хватает: один раз за прицел кольцо и тон — палец закрывает середину Ядра
      m.position.set(cel.x + (g ? g.dx : 0), cel.y + (g ? g.dy : 0), 0); const Sh = G.oreol[1], Os = G.ostatok, zhar = poln ? 0 : Math.max(0, Math.min(1, (f - Os[3]) / (G.pochti - Os[3]))); m.scale.setScalar(2 * R * Sh); /* лист шире Ядра: свечение «хватит» уходит наружу, за палец */ m.visible = true;
      U.cvet.value.setHex(K.CV[1]).lerp(bel || (bel = new GS.THREE.Color(0xffffff)), G.bel); U.vrag.value.setHex(K.CV[2]); U.o.value.set(tl ? tl[0] : 0, tl ? tl[1] : 0, a * zhar * zhar * Os[0] * (1 + Os[1] * Math.sin(ch * 6.283 / Os[2])), Os[4]); U.k.value.set(a * (poln ? G.a_poln : G.a), poln ? 9 : front(f), G.kraj, Sh); U.u.value.set(ux, uy, vsp); U.t.value.set(...G.telo); U.w.value.set(tl ? 1 - pz : 0, G.oreol[0] * (1 + G.oreol[3] * vsp), G.oreol[2], G.telo[4] + (1 - G.telo[4]) * pz); ch += dt; U.v.value.set(ch, poln ? 0 : a * G.front[0], a * pz * G.obod[0] * (1 + G.obod[1] * Math.sin(ch * 6.283 / G.obod[2])), G.front[1]);
      const nY = Math.floor(cel.n + 1e-6), N = pr.hvatit ? nY : Math.min(pr.minus, nY - 1), cv = pr.hvatit ? G.cvet_poln : G.cvet; // рядом всегда мой урон: не хватает — «−N» меньше числа Ядра («−18» против «18» Ядро не берёт), хватает — «−» и всё число Ядра
      if (N >= 1 && moi.length && GS.sloj) { if (!el || !el.isConnected) { el = document.createElement('div'); el.className = 'kormetka'; GS.sloj.appendChild(el); }
        el.textContent = '−' + N; el.style.color = cv; el.style.textShadow = `0 0 ${G.ten_px}px ${G.ten}, 0 0 ${G.ten_px}px ${G.ten}, 0 0 ${G.ten_px * 2}px ${G.ten}, 0 0 ${G.ten_px * 2}px ${G.ten}, 0 0 ${G.ten_px * 4}px ${cv}`; /* тёмный ореол под знаками: розовые искры рядом не съедают минус */ el.style.fontSize = (pr.hvatit ? G.kegl_poln : G.kegl) + 'px'; el.style.opacity = G.cifra_a * a; el.style.display = '';
        const q = K.mesto(cel, el, G.zazor, [[0.75, -0.75], [-0.75, -0.75], [0, -1], [1, 0], [-1, 0]]); el.style.left = q.x + 'px'; el.style.top = q.y + 'px'; } // над Ядром сбоку: палец и кисть закрывают низ
      else if (el) el.style.display = 'none';
      return true; },
    vid: () => ({ vidna: !!(m && m.visible), a, f, dolya: pr && cel ? pr.dolya : 0, hvatit: !!(pr && cel && pr.hvatit), minus: el && el.style.display !== 'none' ? el.textContent : '', storona: [ux, uy] }),
  };
}
