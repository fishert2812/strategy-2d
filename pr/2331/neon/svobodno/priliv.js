// «Прилив» (23.12, design/neon_svobodno/ariz_priliv_2312.md; Роман 22.12 19:21: «на экране … ничего не понятно»).
// Планету, которую возьмёт то, что уже летит, выдаёт её сердцевина: она загорается цветом нападающего. Не возьмут — планета прежняя.
// Тело и край остаются цвета хозяина. Новых фигур вокруг планеты нет: кольцо судьи путали со щитом, заливка от края путала, чья планета.
// Прогноз тот же, что у числа (ishod.js → potoki, um.js → prognoz); только вид, правил и прицела модуль не меняет.
// Числа — neon.json → opyty, sv_priliv.pravka → svob.vid.priliv; раздела нет — вид прежний.
import { prognoz } from './um.js?b=19a45d2';
import { potoki } from './ishod.js?b=19a45d2';

// Видна ли сердцевина у планеты радиуса r: на крошке «Попкорна» от хозяина остался бы тонкий ободок, там судьбу говорит цвет числа (ishod.js).
export const vidna = (P, r) => vkl(P) && r >= P.svob.vid.priliv.ot_r;
export const vkl = P => !!(P && P.svob && P.svob.vid && P.svob.vid.priliv);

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

// Выдержка, чтобы сердцевина не мигала: загорается, когда прогноз держится zazh_s, гаснет, когда его нет derzhit_s. Планету взяли — гаснет сразу. z — память планеты { est, da, net }.
export function vyderzhka(z, est, vzyali, dt, V) {
  z.da = est ? (z.da || 0) + dt : 0; z.net = est ? 0 : (z.net || 0) + dt;
  return z.est = !vzyali && (z.est ? z.net < V.derzhit_s : est && z.da >= V.zazh_s);
}

const SEG = 48, MEST = 24;
export function sozdat(GS, K) { // GS: THREE, scene, holst; K: radius(d), CV
  const T = GS.THREE, c = new T.Color(); let G = null, L = null, par = null, st = {}, ref = {}, tPr = -9, u = {}, n = 0, zhar = 0;
  function sdelat() {
    G = new T.BufferGeometry(); const N = MEST * (SEG + 1) * 2, uv = new Float32Array(N * 2), ix = [];
    for (let m = 0; m < MEST; m++) for (let i = 0; i <= SEG; i++) { const a = (m * (SEG + 1) + i) * 2; uv.set([0.5, 0, 0.5, 1], a * 2); if (i < SEG) ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    G.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); G.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); G.setIndex(ix);
    const map = GS.holst(4, 64, (g, w, h) => { const s = g.createLinearGradient(0, h, 0, 0); for (const [p, c, a] of [[0, 150, 1], [0.7, 165, 1], [0.86, 255, 1], [0.92, 255, 0.55], [1, 255, 0]]) s.addColorStop(p, `rgba(${c},${c},${c},${a})`); g.fillStyle = s; g.fillRect(0, 0, w, h); }); // от середины (темнее: белое число читается) к светлому краю
    L = new T.Mesh(G, new T.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide })); L.frustumCulled = false; GS.scene.add(L);
  }
  return {
    // Доля яркости того, что в горячую секунду руке не нужно (порталы): летят залпы — тише, палец целится — в полную силу.
    fon: P => vkl(P) ? 1 - (1 - P.svob.vid.priliv.fon) * zhar : 1,
    // Яркость искры: залп, который возьмёт цель, ярче; тот, что не дожмёт, и подмога тише. Два залпа в перекрестье различаются сами.
    iskra(w, P) { const V = vkl(P) && P.svob.vid.priliv; if (!V) return 1; const q = u[w.sv ? w.cel : w.v]; return q && q.f >= 1 && q.kto === w.vlad ? V.iskra[0] : V.iskra[1]; },
    kadr(S, P, dt, celitsya, chas) {
      n = 0; const V = vkl(P) && P.svob.vid.priliv; if (!V || !S) { if (L) L.visible = false; return; }
      if (par !== S) { par = S; st = {}; ref = {}; u = {}; tPr = -9; }
      zhar += ((!celitsya && !S.itog && S.voiny.length >= V.zhar_iskr ? 1 : 0) - zhar) * Math.min(1, dt / V.fon_s);
      if (S.itog) u = {}; else if (S.t < tPr || S.t - tPr >= V.kazhd_s) { tPr = S.t; u = ugrozy(S, P, ref); }
      if (!L) sdelat(); L.renderOrder = V.poryadok; const ps = G.attributes.position.array, cs = G.attributes.color.array;
      for (const d of S.doma) {
        const q = u[d.id], z = st[d.id] || (q ? st[d.id] = { a: 0, u: q.u, kto: q.kto } : null); if (!z) continue;
        const da = !!(q && q.kto !== d.vlad && q.f >= 1 && vidna(P, K.radius(d))), est = vyderzhka(z, da, z.kto === d.vlad, dt, V); // планету уже взяли — гаснет сразу, не ждёт нового прогноза
        if (est) { if (da && z.kto !== q.kto) { z.kto = q.kto; z.a = 0; z.u = q.u; } if (q) { const s = Math.atan2(Math.sin(q.u - z.u), Math.cos(q.u - z.u)); z.u += s * Math.min(1, dt / V.povorot_s); } z.a = Math.min(1, z.a + dt / V.vhod_s); }
        else { z.a = Math.max(0, z.a - dt / V.uhod_s); if (z.a <= 0 && !da) { delete st[d.id]; continue; } }
        if (n >= MEST) continue;
        const r = K.radius(d) * V.r * z.a * (1 + V.udar[0] * Math.sin(chas * 6.283 / V.udar[1])); c.setHex(K.CV[z.kto]).multiplyScalar(V.yarko);
        for (let i = 0; i <= SEG; i++) { const t = i / SEG * 6.2832, h = Math.max(0, Math.cos(t - z.u)), k = (n * (SEG + 1) + i) * 2, R = r * (1 + V.nos * h * h * h * h); // сердцевина чуть вытянута к стрелку
          for (let b = 0; b < 2; b++) { const j = (k + b) * 3; ps[j] = d.x + (b ? Math.cos(t) * R : 0); ps[j + 1] = d.y + (b ? Math.sin(t) * R : 0); cs[j] = c.r; cs[j + 1] = c.g; cs[j + 2] = c.b; } }
        n++;
      }
      L.visible = n > 0; if (n) { G.setDrawRange(0, n * SEG * 6); G.attributes.position.needsUpdate = true; G.attributes.color.needsUpdate = true; }
    },
    vid: () => ({ n, zhar: +zhar.toFixed(2), ugrozy: Object.fromEntries(Object.entries(u).map(([id, q]) => [id, [q.kto, +q.f.toFixed(2)]])) }), // для сторожа и файла правды
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['19a45d2'] = 1;
