// Прицел в чужое Ядро (design/neon_svobodno/ariz_chislo_u_yadra_2212.md): «27✦» и «N✦ из M» у Ядра больше нет.
// Под прицелом цвет стрелка бледной сплошной заливкой заходит в тело Ядра с той стороны, куда войдёт залп, на долю «залп / нужно».
// Залито целиком — залпа хватает. Рядом всегда мой урон «−N»: на сколько упадёт число в Ядре. При неполной заливке N строго меньше числа Ядра;
// при полной — «−» и всё число Ядра (Ядро 9 → «−9»), почти белое и чуть крупнее: число в голубом круге — Ядра, а не моё.
// Остаток лист не перерисовывает: под прицелом видно то же живое тело Ядра, что в покое. Неполная заливка идёт по волнистому контуру тела (r_nep) и наружу не светит. Полная растёт до внешнего края обода (r): середину Ядра закрывает палец, край виден из-под него.
// Тот же образ, что настоящий захват (zaliv.js): новый цвет идёт от точки входа, только до выстрела и бледно.
// Обещание — «если соперник не ответит»: его ход и встречные искры прогноз не знает. Правил боя не трогает.
// Палец на Ядре закрывает его число (design/neon_svobodno/ariz_pricel_yadra_palec_2212.md): заливка выталкивает это же живое число (подпись main.js, не копию) из-под пальца к краю Ядра —
// в сторону от входа залпа, но выше пальца; чем больше залито, тем дальше; залито целиком — число за краем и цвета стрелка. «−N» стоит с другой стороны. Палец издалека — число в Ядре.
// У точки входа снаружи — короткий мягкий язык света цвета стрелка, он втягивается в заливку: видно, откуда войдёт залп (луч прицела остаётся коротким).
// Числа — neon.json → svob.vid.bronya.pricel; без ключа у Ядра всё как раньше. Сторож — test_svob_pricel_yadra.mjs.
import { bronya, vesVoina, dogon, szhatie, rPop, gotova, perezaryadVkl, zasadaVkl, zalpS, vesPromaha, vesFinala } from './sim.js';

// Планету q уже берут: чужих искр, что летят в неё и ждут в очередях, больше её гарнизона с бронёй.
const padet = (S, P, q) => { let u = 0; for (const w of S.voiny) if (!w.ubit && w.vlad !== q.vlad && (w.cel ?? w.v) === q.id) u += vesVoina(P, w, q); for (const d of S.doma) if (d.vlad && d.vlad !== q.vlad) for (const o of d.ochered || []) if (o.v === q.id) u += o.ost; return u > Math.max(0, q.n) * bronya(S, P, q); };

// Залп одной планеты d по лучу прицела L (sim.js → luch) в планету c: k искр из залпа войдёт в цель, rb — ширина веера залпа.
// Вернёт { k — сколько войдёт (меньше, если у пути стоит планета), vsego — сколько уйдёт с планеты, t — секунд до первой искры, shag — между искрами, ves — вес искры, x, y — точка входа, pushki: [[id Пушки, с какой секунды, до какой залп в её круге]] }.
export function zalpPo(S, P, d, c, L, k, rb = 0, G = {}) { const C = P.svob, Tt = C.tetiva, Kr = C.koridor, vsego = Math.max(k, zalpS(S, P, d)), zp = vesPromaha(P, d, vsego) * vesFinala(S, P, d), ob = L.usil || 1, put = L.w.put || 0;
  const us = zp > 1 ? (ob > 1 ? Math.min(C.usil.max, zp * ob) : zp) : ob, hq = c.tip === 'hq' && us > 1 && !(zp > 1) && C.usil.hq || 1, v0 = vesVoina(P, { ...L.w, usil: us, kor: -1 }, c) * hq, vK = vesVoina(P, { ...L.w, usil: us }, c) * hq; // обход, «Снежный ком», коридор — как sim.js → prishel
  const vKor = vK > v0 && c.kor ? Math.min(1, (Kr.pole + (c.kor.rb || 0) * (rPop(P, c) + Kr.pole)) / (rb * put + C.razbros)) * (G.koridor ?? 1) : 0, ves = v0 + (vK - v0) * vKor; // вес коридора — только доле веера, что уместится в клин у стрелка
  const zhdat = perezaryadVkl(P) && !gotova(S, P, d) && !(Tt && Tt.vkl) ? Math.max(0, (d.zar || 0) - (S.t - d.vystT)) : 0, e = L.tochki[L.tochki.length - 1]; // планета в перезарядке выстрелит, когда зарядится
  const shag = Math.min(P.voin.vyhod_s, (C.zalp_s || 99) / Math.max(1, vsego)), Tk = P.doma.katushka, sk = L.w.sk || P.voin.skorost, pushki = []; let zadenet = 0;
  for (const q of S.doma) { if (q === d || q === c) continue; const pushka = q.tip === 'katushka' && q.vlad && q.vlad !== d.vlad && Tk, stoit = !(C.svoi_propuskayut && q.vlad === d.vlad) || padet(S, P, q); if (!pushka && !stoit) continue; // свою планету на пути уже берут чужие искры — она залп не пропустит
    const Rq = pushka ? Tk.radius + rb * Math.hypot(q.x - d.x, q.y - d.y) + C.razbros : 0, Rp = rPop(P, q); let l = 0, do_ = 0, vhod = -1; // чужая Пушка на пути: когда залп идёт через её круг (веер шире — круг шире)
    for (let i = 1; i < L.tochki.length; i++) { const a = L.tochki[i - 1], b = L.tochki[i]; if (b.razryv) continue; const dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1e-9, s = ((q.x - a.x) * dx + (q.y - a.y) * dy) / dl, bok = Math.sqrt(Math.max(0, (q.x - a.x) ** 2 + (q.y - a.y) ** 2 - s * s));
      if (pushka && bok < Rq) { const h = Math.sqrt(Rq * Rq - bok * bok), s0 = Math.max(0, s - h), s1 = Math.min(dl, s + h); if (s1 > s0) { if (vhod < 0) vhod = do_ + s0; l += s1 - s0; } }
      if (stoit && s > 0 && s < dl) { const hw = rb * (do_ + s) + C.razbros; zadenet = Math.max(zadenet, Math.max(0, Math.min(hw, bok + Rp) - Math.max(-hw, bok - Rp)) / (2 * hw)); } // планета у самого пути: край веера и разброс искр сядут в неё (лучи веера идут без разброса)
      do_ += dl; }
    if (l > 0) pushki.push([q.id, zhdat + vhod / sk, zhdat + (vhod + l) / sk + (vsego - 1) * shag]); }
  return { k: Math.min(k, vsego * (1 - zadenet)), vsego, t: zhdat + L.t, shag, ves, x: e.x, y: e.y, pushki }; }

// Прогноз: какую долю нужного даст залп zalpy ([zalpPo, …]) планете c на миг прилёта, если соперник не ответит.
// Идёт по времени шагами G.shag_s: Ядро растёт (Догон, Осада, Сжатие, потолок), броня берётся на миг каждого удара, свежая подмога гасит удар («Засада»),
// подмога, что уже летит в c, идёт в счёт целиком, чужие искры в полёте и в очередях — долей G.v_polete (их ещё собьют Пушки и заслонят планеты); чужая Пушка сбивает по искре раз в pauza, пока залпы жеста идут через её круг.
// Запас осторожности: G.zapas — вес чужих искр считаем на эту долю меньше; G.sigma — из искр залпа вычитаем столько разбросов числа попавших (веер случаен).
// Вернёт { dolya 0…1, hvatit, minus — на сколько упадёт число в c к концу залпа (с ростом за время полёта), t — секунд до последней искры }.
export function prognoz(S, P, c, zalpy, G = {}) { const C = P.svob, T = P.doma[c.tip], hq = c.tip === 'hq', zap = 1 - (G.zapas || 0), dt0 = G.shag_s || 0.05, R = rPop(P, c), ya = 3 - c.vlad, sob = []; let tK = 0, ushlo = 0;
  const Tk = P.doma.katushka, pu = {}, sbito = new Map(); for (const z of zalpy) for (const q of z.pushki || []) (pu[q[0]] || (pu[q[0]] = [])).push([q[1], q[2], z]);
  for (const id in pu) { const r = pu[id].sort((a, b) => a[0] - b[0]); let dl = 0, kon = -1e9; for (const [a, b] of r) { dl += Math.max(0, b - Math.max(a, kon)); kon = Math.max(kon, b); } const n = 1 + Math.floor(dl / Tk.pauza); for (let i = 0; i < n; i++) { const z = r[i % r.length][2]; sbito.set(z, (sbito.get(z) || 0) + z.k / z.vsego); } } // Пушка одна на все залпы жеста; сбитая искра попала бы с долей k / vsego
  for (const z of zalpy) { ushlo += z.vsego; const p = z.k / Math.max(1, z.vsego), kE = Math.max(0, z.k - (sbito.get(z) || 0) - (G.sigma || 0) * Math.sqrt(z.vsego * p * (1 - p))); for (let i = 0, n = Math.ceil(z.k); i < n; i++) { const t = z.t + (i + 0.5) * z.vsego / n * z.shag; /* вошедшие искры — равномерно по всему залпу */ sob.push({ t, v: z.ves * kE / n, moj: 1 }); tK = Math.max(tK, t); } }
  if (!sob.length) return { dolya: 0, hvatit: false, minus: 0, t: 0 };
  const let_ = (w, t0) => t0 + Math.max(0, Math.hypot(w.x - c.x, w.y - c.y) - R) / ((w.sk || P.voin.skorost) * (w.kor >= 0 && C.koridor ? C.koridor.skor : 1)), vP = G.v_polete || 0, chuzh = w => vesVoina(P, w, c) * (hq && (w.usil || 1) > 1 && !w.zp && C.usil && C.usil.hq || 1);
  const mimo = w => { if (!w.sv || w.ux == null) return false; const al = (c.x - w.x) * w.ux + (c.y - w.y) * w.uy, ta = al / (w.sk || 1); if (al < 0 || Math.hypot(w.x + w.ux * al + (w.vet || 0) * ta - c.x, w.y + w.uy * al - c.y) > R) return true; // свободная искра летит по прямой: край веера пройдёт мимо
    for (const q of S.doma) { if (q === c) continue; const s = (q.x - w.x) * w.ux + (q.y - w.y) * w.uy, bok = Math.abs((q.x - w.x) * w.uy - (q.y - w.y) * w.ux), pushka = q.tip === 'katushka' && q.vlad && q.vlad !== w.vlad && P.doma.katushka; if (s > -1 && s < al && (pushka ? bok < pushka.radius : bok < rPop(P, q) && s > 0 && !(C.svoi_propuskayut && q.vlad === w.vlad) && q.id !== w.izId)) return true; } return false; }; // на прямой стоит планета или круг чужой Пушки — в счёт не идёт
  for (const w of S.voiny) if (!w.ubit && (w.cel ?? w.v) === c.id) { if (w.vlad === c.vlad) sob.push({ t: let_(w, 0), v: 0 }); else if (vP && !mimo(w)) sob.push({ t: let_(w, 0), v: chuzh(w) * vP }); } // уже летят: свои Ядру — подмога (v 0), чужие — удар
  for (const d of S.doma) { let t0 = 0; for (const o of d.ochered || []) { const sh = o.shag || P.voin.vyhod_s; if (o.v === c.id && d !== c && (vP || d.vlad === c.vlad)) for (let i = 0; i < o.ost; i++) sob.push({ t: let_({ x: d.x, y: d.y, sk: P.voin.skorost * (C.skorost_k || 1) * (P.doma[d.tip].skorost || 1) }, t0 + (i + 1) * sh), v: d.vlad === c.vlad ? 0 : vP }); t0 += o.ost * sh; } } // очереди, что ещё выходят
  sob.sort((a, b) => a.t - b.t);
  const dogonPosle = () => { const Dg = C.dogon; if (!Dg.vkl) return 1; let r = 0; for (const d of S.doma) if (d.vlad && d.tip !== 'hq') r += (padet(S, P, d) ? 3 - d.vlad : d.vlad) === c.vlad ? -1 : 1; return Math.min(Dg.max, 1 + Dg.za_planetu * Math.max(0, r + (G.dogon_zapas || 0))); }; // Догон после захватов, что уже летят: потеряет планету — Ядро растёт быстрее
  const O = C.osada && C.osada.vkl ? C.osada : null, os = S.osada ? [...S.osada] : [0, 0, 0], sily = [0, 0, 0]; for (const d of S.doma) if (d.vlad) sily[d.vlad] += Math.max(0, d.n);
  sily[ya] -= ushlo; sily[c.vlad] -= Math.max(0, c.n); const zas = zasadaVkl(P) && c.zas ? c.zas.map(e => ({ ...e })) : [], Zs = C.zasada, kR = T.rost * (P.sop && c.vlad === 2 && hq ? P.sop.hq_rost : 1) * (c.vlad === 2 && S.rezhim === 'zlost' && P.rezh ? P.rezh.zlost_rost : 1) * (hq && C.dogon ? Math.max(dogon(S, P, c.vlad), dogonPosle()) : 1);
  let n = c.n, t = 0, i = 0, vkl = 0; const n0 = Math.floor(c.n + 1e-6);
  while (i < sob.length && sob[i].t <= tK + 1e-9) { const e = sob[i], dt = Math.min(dt0, e.t - t), o = hq ? os[c.vlad] || 0 : 0; // до удара Ядро растёт, Осада идёт
    if (dt > 1e-9) { t += dt; if (c.vlad && n < T.potolok) n = Math.min(T.potolok, n + kR * dt * (o && O ? 1 - o * (1 - O.rost) : 1) * (hq && szhatie(P, S.t + t) ? 0 : 1));
      if (O) { const s = [0, 0, 0]; s[ya] = sily[ya]; s[c.vlad] = sily[c.vlad] + Math.max(0, n); for (const k of [1, 2]) os[k] = Math.max(0, Math.min(1, os[k] + (s[k] < O.dolya * s[3 - k] ? dt : -dt) / O.s)); if (O.uchenik === false && P.uchenik != null) os[1] = 0; }
      if (e.t - t > 1e-9) continue; }
    i++; if (!e.v) { n += 1; if (zasadaVkl(P)) zas.push({ t: S.t + t, k: Zs.ves - 1 }); continue; } // подмога Ядру: +1 и свежая «Засада»
    const b = bronya({ t: S.t + t, osada: os }, P, c); let u = e.v * zap / b; for (const q of zas) { if (u <= 0) break; if (S.t + t - q.t >= Zs.okno_s || q.k <= 0) continue; const m = Math.min(u, q.k); q.k -= m; u -= m; }
    n -= u; if (e.moj) vkl += u; if (n < 0) return { dolya: 1, hvatit: true, minus: n0, t: tK }; }
  return { dolya: vkl / (vkl + Math.max(0, n) + 1e-6), hvatit: false, minus: vkl > 0 ? Math.max(0, n0 - Math.floor(n + 1e-6)) : 0, t: tK }; }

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
// y: язык у точки входа — яркость, длина и полуширина в радиусах заливки, скорость ряби.
// k: плотность середины, радиус фронта, мягкий край, ширина листа; u: точка входа, вспышка; v: часы, свет фронта, обод «хватит», качание волны; w: размах волн контура тела, свечение наружу, его спад, яркость голубого края; t: яркость середины, откуда светится край, течение, свет за волной; o: поворот тела, номер его формы, жар края остатка, доля белого в жаре.
const FRAG = `varying vec2 p; uniform vec3 cvet; uniform vec3 vrag; uniform vec4 k; uniform vec3 u; uniform vec4 v; uniform vec4 w; uniform vec4 t; uniform vec4 o; uniform vec4 y;
void main() { vec2 b = p * k.w, q = b - u.xy; float fi = o.x - atan(b.y, b.x), l = length(b) / (1.0 + w.x * (0.035 * sin(3.0 * fi + o.y * 2.1) + 0.02 * sin(5.0 * fi + o.y * 1.3))), r = length(q), g = atan(q.y, q.x);
  float mal = min(1.0, k.y), s = r + v.w * mal * mal * (sin(g * 9.0 + v.x * 3.1) + 0.6 * smoothstep(0.7, 1.3, k.y) * sin(g * 17.0 - v.x * 4.7)), kr = 1.0 - smoothstep(1.0 - k.z, 1.0, l);
  float z = 1.0 - smoothstep(k.y - 0.03, k.y + 0.03, s), d = (s - k.y) / 0.08, sv = v.y * mal * exp(-d * d) * kr, e = smoothstep(t.y, 0.93, l), kraj = e * e, tech = sin(r * 10.0 - v.x * 2.4 + 1.6 * sin(g * 3.0 + v.x * 0.8));
  float za = t.w * exp(-max(k.y - s, 0.0) * 5.0), m = z * kr * mix(k.x, 1.0, kraj), gl = mix(t.x * (1.0 + t.z * tech) + za, w.w, kraj);
  float zo = (l - 0.955) / 0.075, zh = clamp(o.z * exp(-zo * zo), 0.0, 1.0) * (1.0 - z); // жар — кромка по контуру остатка: само тело под листом не тронуто
  float o2 = (l - 0.97) / (0.075 + 0.1 * u.z), ob = v.z * exp(-o2 * o2), ha = v.z * w.y * exp(-max(l - 1.0, 0.0) * w.z) * smoothstep(0.9, 1.0, l) * (1.0 - smoothstep(0.7 * k.w, k.w, l)), vs = u.z * kr * 1.2;
  float yr = dot(b, u.xy) - 1.0, yb = u.x * b.y - u.y * b.x, yt = clamp(yr / y.y, 0.0, 1.0), yw = y.z * (1.0 - 0.7 * yt); // язык у точки входа: снаружи тела, сужается к кончику, рябь бежит внутрь
  float yaz = y.x * smoothstep(-0.08, 0.02, yr) * (1.0 - yt * yt) * exp(-yb * yb / (yw * yw)) * (0.86 + 0.14 * sin(yr * 14.0 + v.x * y.w)) * smoothstep(0.9, 1.0, l);
  float osn = m + sv + zh + ha + yaz; vec3 c = (cvet * (m * gl + ha) + mix(cvet, vec3(1.0), 0.7) * sv + mix(vrag, vec3(1.0), o.w) * zh + mix(cvet, vec3(1.0), 0.3) * yaz) / max(osn, 0.001);
  c = mix(c, mix(cvet, vec3(1.0), 0.88), clamp(ob + vs, 0.0, 1.0)); float sum = osn + ob + vs; // белый обод «хватит» и вспышка — поверх светящегося края тела
  gl_FragColor = vec4(c, clamp(sum, 0.0, 1.0)); }`;

export function sozdat(GS, K) { // GS: THREE, scene, geom (квадрат 1×1), sloj (DOM подписей); K: S(), P(), radius(c), CV, mesto(c, e, zazor в клетках, порядок сторон) → { x, y }, mash(c), telo(c) → [поворот тела, номер формы]
  const kop = []; let m = null, el = null, bel = null, cel = null, pr = null, a = 0, f = 0, pz = 0, vsp = 0, zov = false, ch = 0, ux = 0, uy = -1, chE = null, chC = false, nak = false, nakT = 0, vs = 0, ks = 0, st = null, bok = 0, vert = false, sdv = [0, 0];
  const V = () => { const P = K.P(), B = P && P.svob && P.svob.vid && P.svob.vid.bronya; return B && B.pricel || null; };
  const list = () => { const T = GS.THREE; m = new T.Mesh(GS.geom, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { cvet: { value: new T.Color() }, vrag: { value: new T.Color() }, k: { value: new T.Vector4() }, u: { value: new T.Vector3() }, v: { value: new T.Vector4() }, w: { value: new T.Vector4() }, t: { value: new T.Vector4() }, o: { value: new T.Vector4() }, y: { value: new T.Vector4() } }, vertexShader: VERSH, fragmentShader: FRAG })); m.renderOrder = 5.5; m.frustumCulled = false; m.visible = false; GS.scene.add(m); return m; }; // над телом и ободом Ядра (4, 5), под его звездой (6): звезда под заливкой не бледнеет; число Ядра — подпись поверх поля
  const chNajti = () => { if (chE && !(chE.isConnected && chE.classList.contains('v2'))) chBros(); if (!chE && GS.sloj) { const e = GS.sloj.querySelectorAll('.metka.hq.v2'); if (e.length === 1) chE = e[0]; } return chE; }; // живая подпись Ядра соперника: она на поле одна
  const chBros = () => { if (chE) { chE.style.textShadow = ''; chE.style.color = ''; chE.style.translate = ''; } chE = null; chC = false; nak = false; nakT = 0; vs = 0; sdv = [0, 0]; };
  const chislo = on => { if (on === chC) return; const G = V(); if (on) { if (!chNajti()) return; chE.style.textShadow = `0 0 8px ${G.obv}, 0 0 2px ${G.ten}`; if (G.ch_cvet) chE.style.color = G.ch_cvet; } else if (chE) { chE.style.textShadow = ''; chE.style.color = ''; } chC = on; }; // залпа хватает: число Ядра и свет у него берут ch_cvet и obv, а не соперника
  // Число под пальцем всплывает. akt — мой прицел сейчас на Ядре cel. Палец «на Ядре» ближе nakryl[0] радиусов от центра, «ушёл» — дальше nakryl[1] дольше ch_zaderzhka_s (разные пороги: на границе не дрожит).
  // Сторона st — раз за прицел: от входа залпа, но не ниже ch_verh вверх; место за краем выбирает K.mesto (соседние планеты, край экрана). Путь: доля ch_put[0]…ch_put[1] этого места по заливке, полная — всё место; под кругом пальца ch_palec_px число не стоит.
  const plav = (dt, akt) => { const G = V(); if (!G || !G.nakryl || !K.px || !K.palec) return; if (chE && !(chE.isConnected && chE.classList.contains('v2'))) chBros(); const p = akt ? K.palec() : null;
    if (!p && !vs && !nak) return; let c = null, R = 0, F = null;
    if (cel) { c = K.px(cel.x, cel.y); R = Math.abs(K.px(cel.x + K.radius(cel), cel.y)[0] - c[0]) || 1; if (!bok && akt) { const e = K.px(cel.x + ux, cel.y + uy); bok = e[0] - c[0] >= 0 ? 1 : -1; vert = Math.abs(e[0] - c[0]) < 0.45 * Math.hypot(e[0] - c[0], e[1] - c[1]) && e[1] > c[1]; } /* раз за прицел: с какого бока вход и не снизу ли он (тогда число всплывёт прямо вверх) */ }
    if (p && c) { F = K.px(p.x, p.y); const s = Math.hypot(F[0] - c[0], F[1] - c[1]) / R; if (s < G.nakryl[0]) { nak = true; nakT = 0; } else if (s > G.nakryl[1]) { nakT += dt; if (nakT > G.ch_zaderzhka_s) nak = false; } else nakT = 0; } else nak = false;
    if (nak && !chNajti()) nak = false;
    if (nak && !st) { const e = K.px(cel.x + ux, cel.y + uy), l = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1; let ax = -(e[0] - c[0]) / l, ay = -(e[1] - c[1]) / l; if (ay > -G.ch_verh) { ay = -G.ch_verh; ax = -bok * Math.sqrt(1 - ay * ay); }
      const n = String(chE.textContent || '').length || 2, w = n * G.ch_razmer[0], h = G.ch_razmer[1], q = K.mesto(cel, { offsetWidth: w, offsetHeight: h }, G.ch_zazor, [[ax, ay], [0, -1], [-bok * 0.7, -0.7], [-bok, 0], [bok * 0.7, -0.7]]); st = { x: q.x - c[0], y: q.y - c[1], w, h }; ks = -1; }
    if (nak) { let k = chC ? 1 : G.ch_put[0] + (G.ch_put[1] - G.ch_put[0]) * Math.min(1, f / G.pochti); const pod = k => { const x = c[0] + st.x * k, y = c[1] + st.y * k; return Math.hypot(Math.max(Math.abs(F[0] - x) - st.w / 2, 0), Math.max(Math.abs(F[1] - y) - st.h / 2, 0)) < G.ch_palec_px; };
      for (let i = 0; i < 10 && pod(k); i++) k += 0.06; ks = ks < 0 ? k : ks + (k - ks) * Math.min(1, dt / G.ch_plavno_s); }
    vs = Math.max(0, Math.min(1, vs + (nak ? dt / G.ch_vsplyv_s : -dt / (akt ? G.ch_vozvrat_s : G.ch_vystrel_s)))); /* выстрел или прицел ушёл с Ядра — число возвращается быстро, до первого удара */ if (!chE || !st || !c) { vs = 0; return; }
    const e = vs * vs * (3 - 2 * vs), R3 = R * 0.3; sdv = [st.x * ks * e, (st.y * ks - R3) * e]; chE.style.translate = vs > 0 ? `${sdv[0].toFixed(1)}px ${sdv[1].toFixed(1)}px` : ''; // число в покое стоит на 0,3 радиуса ниже центра (main.js)
    if (vs > 0 && K.zanyato) K.zanyato([c[0] + sdv[0] - st.w / 2, c[1] + R3 + sdv[1] - st.h / 2, st.w, st.h]); if (!vs && !chC) chE = null; };
  const skryt = () => { a = 0; f = 0; pz = 0; vsp = 0; zov = false; chislo(false); if (!vs) { cel = null; st = null; bok = 0; if (chE) chBros(); } if (m) m.visible = false; if (el) el.style.display = 'none'; };
  return {
    est: () => !!V(),
    zalp(d, L, k, rb) { const S = K.S(), c = S && L && S.doma[L.dom]; if (!V() || !c || c.tip !== 'hq' || c.vlad !== 2 || d.vlad !== 1 || !(k > 0)) return; kop.push({ c, z: zalpPo(S, K.P(), d, c, L, k, rb, V()) }); }, // только мой прицел и только Ядро соперника
    kadr(zahv, dt) { const G = V(), S = K.S(), P = K.P(); if (!G || !S) { kop.length = 0; chBros(); st = null; bok = 0; skryt(); cel = null; return false; }
      const moi = S.itog ? [] : kop.filter(q => q.c.id === zahv); kop.length = 0;
      if (moi.length) { const c = moi[0].c; if (c !== cel) { chislo(false); chBros(); cel = c; f = 0; pz = 0; vsp = 0; zov = false; st = null; bok = 0; } pr = prognoz(S, P, c, moi.map(q => q.z), G);
        let x = 0, y = 0; for (const q of moi) { x += (q.z.x - c.x) * q.z.k; y += (q.z.y - c.y) * q.z.k; } const L = Math.hypot(x, y); if (L > 1e-6) { ux = x / L; uy = y / L; } }
      a = Math.max(0, Math.min(1, a + (moi.length ? dt / G.vhod_s : -dt / G.uhod_s))); if (cel && cel.vlad !== 2) { chBros(); cel = null; } if (!cel || a <= 0) { plav(dt, false); skryt(); return true; }
      const kuda = pr.hvatit ? 1 : Math.max(G.malo, Math.min(G.pochti, pr.dolya)); if (moi.length) f += (kuda - f) * Math.min(1, dt / G.plavno_s); // заливка догоняет прогноз плавно; «почти» никогда не выглядит полной
      const g = K.mash && K.mash(cel), U = (m || list()).material.uniforms, poln = pr.hvatit && f > 0.995; pz = Math.max(0, Math.min(1, pz + (poln ? dt : -dt) / G.vhod_s)); const tl = K.telo && K.telo(cel), rN = tl ? G.r_nep : G.r_krug || G.r_nep, R = K.radius(cel) * (rN + (G.r - rN) * pz) * (g ? g.k : 1); /* неполная — по контуру тела (tl — поворот и форма живого тела; без него тело — ровный круг), полная — до края обода */ if (poln && moi.length && !zov) { zov = true; vsp = 1; if (K.hvatit) K.hvatit(cel); } vsp = Math.max(0, vsp - dt / G.vspyshka_s); chislo(poln && moi.length > 0); // хватает: один раз за прицел кольцо и тон — палец закрывает середину Ядра
      m.position.set(cel.x + (g ? g.dx : 0), cel.y + (g ? g.dy : 0), 0); const Sh = G.oreol[1], Os = G.ostatok, zhar = poln ? 0 : Math.max(0, Math.min(1, (f - Os[3]) / (G.pochti - Os[3]))); m.scale.setScalar(2 * R * Sh); /* лист шире Ядра: свечение «хватит» уходит наружу, за палец */ m.visible = true;
      U.cvet.value.setHex(K.CV[1]).lerp(bel || (bel = new GS.THREE.Color(0xffffff)), G.bel); U.vrag.value.setHex(K.CV[2]); U.o.value.set(tl ? tl[0] : 0, tl ? tl[1] : 0, a * zhar * zhar * Os[0] * (1 + Os[1] * Math.sin(ch * 6.283 / Os[2])), Os[4]); U.k.value.set(a * (poln ? G.a_poln : G.a), poln ? 9 : front(f), G.kraj, Sh); U.u.value.set(ux, uy, vsp); U.t.value.set(...G.telo); U.w.value.set(tl ? 1 - pz : 0, G.oreol[0] * (1 + G.oreol[3] * vsp), G.oreol[2], G.telo[4] + (1 - G.telo[4]) * pz); ch += dt; { const Y = G.yazyk; if (Y) U.y.value.set(a * Y[0] * (1 - pz * (1 - (Y[4] ?? 1))), Y[1], Y[2], Y[3]); else U.y.value.set(0, 1, 1, 0); } plav(dt, moi.length > 0); U.v.value.set(ch, poln ? 0 : a * G.front[0], a * pz * G.obod[0] * (1 + G.obod[1] * Math.sin(ch * 6.283 / G.obod[2])), G.front[1]);
      const nY = Math.floor(cel.n + 1e-6), N = pr.hvatit ? nY : Math.min(pr.minus, nY - 1), cv = pr.hvatit ? G.cvet_poln : G.cvet; // рядом всегда мой урон: не хватает — «−N» меньше числа Ядра («−18» против «18» Ядро не берёт), хватает — «−» и всё число Ядра
      if (N >= 1 && moi.length && GS.sloj) { if (!el || !el.isConnected) { el = document.createElement('div'); el.className = 'kormetka'; GS.sloj.appendChild(el); }
        el.textContent = '−' + N; el.style.color = cv; el.style.textShadow = `0 0 ${G.ten_px}px ${G.ten}, 0 0 ${G.ten_px}px ${G.ten}, 0 0 ${G.ten_px * 2}px ${G.ten}, 0 0 ${G.ten_px * 2}px ${G.ten}, 0 0 ${G.ten_px * 4}px ${cv}`; /* тёмный ореол под знаками: розовые искры рядом не съедают минус */ el.style.fontSize = (pr.hvatit ? G.kegl_poln : G.kegl) + 'px'; el.style.opacity = G.cifra_a * a; el.style.display = '';
        const b = st ? (st.x > 0 ? -1 : 1) : bok || 1, q = K.mesto(cel, el, G.zazor, vert ? [[b, 0], [-b, 0], [0.95 * b, -0.55], [-0.95 * b, -0.55]] : [[0.75 * b, -0.75], [0.95 * b, -0.55], [b, 0], [0, -1], [-0.75 * b, -0.75], [-b, 0]]); /* вход снизу — число уйдёт вверх, «−N» встаёт сбоку: строка «21 −13» читалась бы как пример */ el.style.left = q.x + 'px'; el.style.top = q.y + 'px'; } // над Ядром сбоку, со стороны входа залпа: число Ядра всплывает с другой; палец и кисть закрывают низ
      else if (el) el.style.display = 'none';
      return true; },
    vid: () => ({ vidna: !!(m && m.visible), a, f, dolya: pr && cel ? pr.dolya : 0, hvatit: !!(pr && cel && pr.hvatit), minus: el && el.style.display !== 'none' ? el.textContent : '', storona: [ux, uy], chislo: { nakryto: nak, vsplylo: vs, sdvig: sdv, bok: st ? [st.x, st.y] : null, cvet: chC } }),
  };
}
