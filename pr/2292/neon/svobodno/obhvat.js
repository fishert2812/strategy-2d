// «Обхват» (23.12, design/neon_svobodno/ariz_obhvat_2312.md; Роман 22.12 19:21: «на экране … ничего не понятно»).
// Свет нападающего обнимает планету снаружи с той стороны, откуда летит залп. Длина дуги — какую долю гарнизона он снимет.
// Сомкнулся — планету возьмут. Подмога размыкает обхват. Цвет самой планеты и её число говорят только о хозяине.
// Прогноз тот же, что у числа (ishod.js → potoki, um.js → prognoz); только вид, правил и прицела модуль не меняет.
// Числа — neon.json → opyty, sv_obhvat.pravka → svob.vid.obhvat; раздела нет — вид прежний.
import { prognoz } from './um.js';
import { potoki } from './ishod.js';

export const vkl = P => !!(P && P.svob && P.svob.vid && P.svob.vid.obhvat);

// Угроза каждой планете: { id: { kto, f, bez, u } } — чей залп, доля снятого гарнизона (1 — возьмут), гарнизон без нападения, угол, с которого летят.
// ref — гарнизон в начале нападения по номеру планеты: искры уже бьют и число тает, а доля от этого не уменьшается.
export function ugrozy(S, D, ref = {}) {
  const P = potoki(S, D), o = {}, vek = {};
  const v = (id, kto, x, y, k) => { const q = vek[id + ':' + kto] || (vek[id + ':' + kto] = [0, 0]), c = S.doma[id], dx = x - c.x, dy = y - c.y, L = Math.hypot(dx, dy) || 1; q[0] += dx / L * k; q[1] += dy / L * k; };
  for (const w of S.voiny) { const id = w.sv ? w.cel : w.v; if (!w.ubit && S.doma[id]) v(id, w.vlad, w.x, w.y, 1); }
  for (const d of S.doma) for (const q of d.ochered || []) { const id = q.cel >= 0 ? q.cel : q.v; if (S.doma[id] && id !== d.id) v(id, d.vlad, d.x, d.y, q.ost); }
  for (const d of S.doma) {
    const sob = P[d.id], chuzh = sob && !d.vol && d.tip !== 'zvezda' ? sob.filter(e => e.vlad !== d.vlad) : []; if (!chuzh.length) { delete ref[d.id]; continue; }
    let T = 0, minus = 0; for (const e of sob) T = Math.max(T, e.t); for (const q of d.ochered || []) minus += Math.min(q.ost, Math.max(0, Math.floor(d.n)));
    const r = prognoz(D, d, sob, T + 0.01, minus, S), bez = prognoz(D, d, sob.filter(e => e.vlad === d.vlad), T + 0.01, minus, S).n, ves = [0, 0, 0]; for (const e of chuzh) ves[e.vlad] += e.k;
    const kto = r.vlad !== d.vlad ? r.vlad : ves[1] > ves[2] ? 1 : 2, R = ref[d.id] = ref[d.id] && ref[d.id].vlad === d.vlad ? ref[d.id] : { vlad: d.vlad, n: 0 }; R.n = Math.max(R.n, bez, 1);
    const q = vek[d.id + ':' + kto] || [0, 1]; o[d.id] = { kto, f: r.vlad !== d.vlad ? 1 : Math.max(0, Math.min(1, 1 - r.n / R.n)), u: Math.atan2(q[1], q[0]) };
  }
  return o;
}

const SEG = 48, MEST = 24;
export function sozdat(GS, K) { // GS: THREE, scene, holst; K: radius(d), CV
  const T = GS.THREE, c = new T.Color(), bel = new T.Color(0xffffff); let G = null, L = null, par = null, st = {}, ref = {}, tPr = -9, u = {}, n = 0, zhar = 0;
  function sdelat() {
    G = new T.BufferGeometry(); const N = MEST * (SEG + 1) * 2, uv = new Float32Array(N * 2), ix = [];
    for (let m = 0; m < MEST; m++) for (let i = 0; i <= SEG; i++) { const a = (m * (SEG + 1) + i) * 2; uv.set([0.5, 0, 0.5, 1], a * 2); if (i < SEG) ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    G.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); G.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); G.setIndex(ix);
    const map = GS.holst(4, 64, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); for (const [p, a] of [[0, 0], [0.22, 0.16], [0.36, 0.95], [0.64, 0.95], [0.78, 0.16], [1, 0]]) s.addColorStop(p, `rgba(255,255,255,${a})`); g.fillStyle = s; g.fillRect(0, 0, w, h); }); // срез дуги: мягкий свет, плотная середина
    L = new T.Mesh(G, new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); L.frustumCulled = false; GS.scene.add(L);
  }
  return {
    // Доля яркости того, что в горячую секунду руке не нужно (порталы): летят залпы — тише, палец целится — в полную силу.
    fon: P => vkl(P) ? 1 - (1 - P.svob.vid.obhvat.fon) * zhar : 1,
    kadr(S, P, dt, celitsya, chas) {
      n = 0; const V = vkl(P) && P.svob.vid.obhvat; if (!V || !S) { if (L) L.visible = false; return; }
      if (par !== S) { par = S; st = {}; ref = {}; u = {}; tPr = -9; }
      zhar += ((!celitsya && !S.itog && S.voiny.length >= V.zhar_iskr ? 1 : 0) - zhar) * Math.min(1, dt / V.fon_s);
      if (S.itog) u = {}; else if (S.t < tPr || S.t - tPr >= V.kazhd_s) { tPr = S.t; u = ugrozy(S, P, ref); }
      if (!L) sdelat(); L.renderOrder = V.poryadok; const ps = G.attributes.position.array, cs = G.attributes.color.array;
      for (const d of S.doma) {
        const q = u[d.id], z = st[d.id] || (q ? st[d.id] = { f: 0, a: 0, u: q.u, kto: q.kto } : null); if (!z) continue;
        const est = q && q.kto !== d.vlad && q.f >= V.ot; // планету уже взяли — обхват уходит сразу, не ждёт нового прогноза
        if (est) { if (z.kto !== q.kto) { z.kto = q.kto; z.f = 0; z.u = q.u; } const s = Math.atan2(Math.sin(q.u - z.u), Math.cos(q.u - z.u)); z.u += s * Math.min(1, dt / V.povorot_s); const cel = q.f >= 1 ? 1 : V.min + (V.pochti - V.min) * q.f; z.f += (cel - z.f) * Math.min(1, dt / V.plavno_s); if (cel === 1 && z.f > 0.985) z.f = 1; z.a = Math.min(1, z.a + dt / V.vhod_s); }
        else { z.a -= dt / V.uhod_s; if (z.a <= 0) { delete st[d.id]; continue; } }
        if (n >= MEST) continue;
        const vse = z.f >= 1, r = K.radius(d) * V.r[d.tip === 'hq' ? 2 : d.vlad === 2 ? 1 : 0], w = V.tolsh * (vse ? V.vzyat[0] : 1), pol = Math.PI * z.f, a = z.a * (vse ? V.vzyat[1] + V.vzyat[2] * Math.sin(chas * 6.283 / V.vzyat[3]) : V.a);
        c.setHex(K.CV[z.kto]).lerp(bel, vse ? V.bel : 0);
        for (let i = 0; i <= SEG; i++) { const t = i / SEG * 2 - 1, ug = z.u + t * pol, h = vse ? w : w * Math.min(1, Math.sqrt(Math.max(0, (1 - Math.abs(t)) * pol / V.nos))), k = (n * (SEG + 1) + i) * 2, ya = a * (1 - V.spad * (0.5 - 0.5 * Math.cos(t * pol))); // концы дуги сходят на нет; ярче всего там, откуда летит залп
          for (let b = 0; b < 2; b++) { const R = r + (b ? h : -h), j = (k + b) * 3; ps[j] = d.x + Math.cos(ug) * R; ps[j + 1] = d.y + Math.sin(ug) * R; cs[j] = c.r * ya; cs[j + 1] = c.g * ya; cs[j + 2] = c.b * ya; } }
        n++;
      }
      L.visible = n > 0; if (n) { G.setDrawRange(0, n * SEG * 6); G.attributes.position.needsUpdate = true; G.attributes.color.needsUpdate = true; }
    },
    vid: () => ({ n, zhar: +zhar.toFixed(2), ugrozy: Object.fromEntries(Object.entries(u).map(([id, q]) => [id, [q.kto, +q.f.toFixed(2)]])) }), // для сторожа и файла правды
  };
}
