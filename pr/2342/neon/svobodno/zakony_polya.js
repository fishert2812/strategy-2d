// Закон поля «Двойник»: зеркальная пара ничьих планет — одна планета в двух местах. Число одно, хозяин один, стрелять можно с любого конца.
// АРИЗ design/neon_svobodno/ariz_zakony_polya_2312.md. Числа — neon.json → svob.dvojnik; галочка sv_dvojnik, выключена. Вид — zakony_polya_vid.js.
// Без экрана: роботы и сито полей зовут то же правило через sim.js. Поля планеты: dv — номер второго конца, dn и dvl — общее число и хозяин.
// События: «dvojnik» (dom — дальний конец, сменивший хозяина, iz — конец, по которому ударили), «dvojnik_udar» (залп бьёт по одному концу, пара устояла).
const razdel = D => { const q = D.svob && D.svob.dvojnik; return q && q.vkl ? q : null; };
const zerkalo = (a, b) => Math.abs(b.x + a.x) < 1e-6 && Math.abs(b.y + a.y) < 1e-6;

// Пара — самая далёкая друг от друга; пушка в пару идёт, только если других нет: её стрельба прячет закон.
export function start(S, D) {
  const T = razdel(D); if (!T) return;
  const ok = d => !d.vlad && d.tip !== 'hq' && d.tip !== 'chervo' && Math.abs(d.y) <= T.y_max, P = [];
  for (const a of S.doma) { const b = ok(a) && S.doma.find(d => d.id > a.id && ok(d) && d.tip === a.tip && zerkalo(a, d)); if (b) P.push([a, b]); }
  const ves = ([a, b]) => Math.hypot(b.x - a.x, b.y - a.y) - (a.tip === 'pushka' ? 100 : 0);
  P.sort((p, q) => ves(q) - ves(p));
  for (const [a, b] of P.slice(0, T.par)) { a.dv = b.id; b.dv = a.id; a.dn = b.dn = a.n = b.n = Math.max(a.n, b.n); a.dvl = b.dvl = a.vlad; }
}

function vzyata(S, T, k, o, byl) { // k взяли — o в тот же миг меняет хозяина
  Object.assign(o, { vlad: k.vlad, ochered: [], plan: null, zas: null, kor: null, prosh: null });
  k.n = o.n = k.dn = o.dn = Math.max(k.n, k.vlad ? T.vzyat_n : 0); k.dvl = o.dvl = k.vlad; if (!o.vlad) return;
  const z = S.sob.findLast(e => e.tip === 'zahvat' && e.dom === k.id), q = z && z.x != null;
  S.sob.push({ tip: 'dvojnik', dom: o.id, iz: k.id, vlad: k.vlad, byl, ...(q ? { x: o.x + z.x - k.x, y: o.y + z.y - k.y } : {}) }); // дальний конец заливает с той же стороны
}

function udar(S, T, k, o) { // удар по k виден на обоих концах; событие — раз на залп
  if (o.udar <= 0) o.udar = 0.3;
  if (S.t - (k.dvT ?? -9) > T.udar_s) S.sob.push({ tip: 'dvojnik_udar', dom: o.id, iz: k.id, vlad: k.vlad });
  k.dvT = o.dvT = S.t;
}

// После удара и роста каждого шага: сводит число и хозяина пары.
export function posle(S, D, dt) {
  const T = razdel(D); if (!T) return;
  for (const a of S.doma) {
    if (a.dv == null || a.dv < a.id) continue;
    const b = S.doma[a.dv], v = a.dvl;
    if (a.vlad !== v) { vzyata(S, T, a, b, v); continue; }
    if (b.vlad !== v) { vzyata(S, T, b, a, v); continue; }
    const C = D.doma[a.tip], rost = a.vlad && a.dn < C.potolok ? C.rost * dt : 0; // растёт одна планета, а не две; 1.2 — отметка удара этого шага (sim.js, prishel)
    if (a.udar >= 1.2 && a.n < a.dn) udar(S, T, a, b);
    if (b.udar >= 1.2 && b.n < b.dn) udar(S, T, b, a);
    a.n = b.n = a.dn = b.dn = Math.max(0, a.n + b.n - a.dn - rost);
  }
}

// Прогноз (um.js, ishod.js): что летит в один конец, летит в оба.
export function svesti(S, P) {
  for (const a of S.doma) if (a.dv > a.id) { const o = [...(P[a.id] || []), ...(P[a.dv] || [])]; if (o.length) P[a.id] = P[a.dv] = o; }
  return P;
}
;(globalThis.__sb || (globalThis.__sb = {}))['a6be508'] = 1;
