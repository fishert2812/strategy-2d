// Прицел в чужое Ядро (design/neon_svobodno/ariz_chislo_u_yadra_2212.md): «27✦» и «N✦ из M» у Ядра больше нет.
// Под прицелом цвет стрелка бледной сплошной заливкой заходит в тело Ядра с той стороны, куда войдёт залп, на долю «залп / нужно».
// Залито целиком — залпа хватает. Рядом бледное «−N»: на сколько упадёт число в Ядре; при полной заливке его нет.
// Полная заливка перекрывает и розовый обод (r_poln): середину Ядра закрывает палец, край виден из-под него.
// Тот же образ, что настоящий захват (zaliv.js): новый цвет идёт от точки входа, только до выстрела и бледно.
// Обещание — «если соперник не ответит»: его ход и встречные искры прогноз не знает. Правил боя не трогает.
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
// Круг, дуга фронта от точки входа. Край залитого — живая светящаяся волна; полная заливка — яркий обод цвета стрелка и пульс, середина темнее, чтобы читалось число.
// k: плотность, радиус фронта, мягкий край, —; u: точка входа, —; v: часы, свет фронта, свет обода (растёт с pz), качание волны.
const FRAG = `varying vec2 p; uniform vec3 cvet; uniform vec4 k; uniform vec3 u; uniform vec4 v;
void main() { vec2 q = p - u.xy; float l = length(p), g = atan(q.y, q.x), s = length(q) + v.w * (sin(g * 9.0 + v.x * 3.1) + 0.6 * sin(g * 17.0 - v.x * 4.7)), kr = 1.0 - smoothstep(1.0 - k.z, 1.0, l);
  float z = 1.0 - smoothstep(k.y - 0.03, k.y + 0.03, s), d = (s - k.y) / 0.075, sv = v.y * exp(-d * d), o = (l - 0.88) / 0.1, ob = v.z * exp(-o * o), m = k.x * z * mix(0.62, 1.0, smoothstep(0.1, 0.9, l));
  gl_FragColor = vec4(mix(cvet, vec3(1.0), clamp(0.55 * sv + 0.3 * ob, 0.0, 0.8)), kr * clamp(m + sv + ob, 0.0, 1.0)); }`;

export function sozdat(GS, K) { // GS: THREE, scene, geom (квадрат 1×1), sloj (DOM подписей); K: S(), P(), radius(c), CV, mesto(c, e, zazor в клетках, порядок сторон) → { x, y }, mash(c)
  const kop = []; let m = null, el = null, bel = null, cel = null, pr = null, a = 0, f = 0, pz = 0, zov = false, ch = 0, ux = 0, uy = -1;
  const V = () => { const P = K.P(), B = P && P.svob && P.svob.vid && P.svob.vid.bronya; return B && B.pricel || null; };
  const list = () => { const T = GS.THREE; m = new T.Mesh(GS.geom, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { cvet: { value: new T.Color() }, k: { value: new T.Vector4() }, u: { value: new T.Vector3() }, v: { value: new T.Vector4() } }, vertexShader: VERSH, fragmentShader: FRAG })); m.renderOrder = 6.5; m.frustumCulled = false; m.visible = false; GS.scene.add(m); return m; }; // над телом Ядра и тенями, под щитом (8); число Ядра — подпись поверх поля
  const skryt = () => { a = 0; f = 0; pz = 0; zov = false; cel = null; if (m) m.visible = false; if (el) el.style.display = 'none'; };
  return {
    est: () => !!V(),
    zalp(d, L, k, rb) { const S = K.S(), c = S && L && S.doma[L.dom]; if (!V() || !c || c.tip !== 'hq' || c.vlad !== 2 || d.vlad !== 1 || !(k > 0)) return; kop.push({ c, z: zalpPo(S, K.P(), d, c, L, k, rb, V()) }); }, // только мой прицел и только Ядро соперника
    kadr(zahv, dt) { const G = V(), S = K.S(), P = K.P(); if (!G || !S) { kop.length = 0; skryt(); return false; }
      const moi = S.itog ? [] : kop.filter(q => q.c.id === zahv); kop.length = 0;
      if (moi.length) { const c = moi[0].c; if (c !== cel) { cel = c; f = 0; pz = 0; zov = false; } pr = prognoz(S, P, c, moi.map(q => q.z), G);
        let x = 0, y = 0; for (const q of moi) { x += (q.z.x - c.x) * q.z.k; y += (q.z.y - c.y) * q.z.k; } const L = Math.hypot(x, y); if (L > 1e-6) { ux = x / L; uy = y / L; } }
      a = Math.max(0, Math.min(1, a + (moi.length ? dt / G.vhod_s : -dt / G.uhod_s))); if (!cel || cel.vlad !== 2 || a <= 0) { skryt(); return true; }
      const kuda = pr.hvatit ? 1 : Math.max(G.malo, Math.min(G.pochti, pr.dolya)); if (moi.length) f += (kuda - f) * Math.min(1, dt / G.plavno_s); // заливка догоняет прогноз плавно; «почти» никогда не выглядит полной
      const g = K.mash && K.mash(cel), R = K.radius(cel) * G.r * (g ? g.k : 1), U = (m || list()).material.uniforms, poln = pr.hvatit && f > 0.995; pz = Math.max(0, Math.min(1, pz + (poln ? dt : -dt) / G.vhod_s)); if (poln && moi.length && !zov) { zov = true; if (K.hvatit) K.hvatit(cel); } // хватает: один раз за прицел кольцо и тон — палец закрывает середину Ядра
      m.position.set(cel.x + (g ? g.dx : 0), cel.y + (g ? g.dy : 0), 0); m.scale.setScalar(2 * R * (1 + (G.r_poln / G.r - 1) * pz)); m.visible = true;
      U.cvet.value.setHex(K.CV[1]).lerp(bel || (bel = new GS.THREE.Color(0xffffff)), G.bel); U.k.value.set(a * (poln ? G.a_poln : G.a), poln ? 9 : front(f), G.kraj, 0); U.u.value.set(ux, uy, 0); ch += dt; U.v.value.set(ch, poln ? 0 : a * G.front[0], a * pz * G.obod[0] * (1 + G.obod[1] * Math.sin(ch * 6.283 / G.obod[2])), G.front[1]);
      const N = pr.hvatit ? 0 : Math.min(pr.minus, Math.floor(cel.n + 1e-6) - 1); // «−N» меньше числа Ядра: «−18» против «18» Ядро не берёт
      if (N >= 1 && moi.length && GS.sloj) { if (!el || !el.isConnected) { el = document.createElement('div'); el.className = 'kormetka'; GS.sloj.appendChild(el); }
        el.textContent = '−' + N; el.style.color = G.cvet; el.style.textShadow = `0 0 8px ${G.cvet}`; el.style.fontSize = G.kegl + 'px'; el.style.opacity = G.cifra_a * a; el.style.display = '';
        const q = K.mesto(cel, el, G.zazor, [[0.75, -0.75], [-0.75, -0.75], [0, -1], [1, 0], [-1, 0]]); el.style.left = q.x + 'px'; el.style.top = q.y + 'px'; } // над Ядром сбоку: палец и кисть закрывают низ
      else if (el) el.style.display = 'none';
      return true; },
    vid: () => ({ vidna: !!(m && m.visible), a, f, dolya: pr && cel ? pr.dolya : 0, hvatit: !!(pr && cel && pr.hvatit), minus: el && el.style.display !== 'none' ? el.textContent : '', storona: [ux, uy] }),
  };
}
