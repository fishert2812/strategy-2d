// utro.js — «Утро»: сеть помнит вчерашний бой и утром возвращает его миг, но с другой стороны (АРИЗ design/neon_svobodno/utro_2312/ariz_utro_2312.md).
// Здесь только правило: снять миг, повернуть поле, хранить день. Экрана модуль не касается. Числа — neon.json → svob.utro.
const KEY = 'neon_utro';
export const dolya = S => { let a = 0, b = 0; for (const d of S.doma) if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; for (const w of S.voiny) if (!w.ubit) { if (w.vlad === 1) a++; else if (w.vlad === 2) b++; } return a + b ? a / (a + b) : 0.5; };
const o2 = x => Math.round(x * 100) / 100;
// Поле в этот миг: чьи планеты и сколько искр. Искры в полёте возвращаются в планеты, из которых вылетели, поровну на свою сторону.
export function snyat(S) {
  const n = S.doma.map(d => Math.max(0, d.n)), let_ = [0, 0, 0]; for (const w of S.voiny) if (!w.ubit && w.vlad) let_[w.vlad]++;
  for (const v of [1, 2]) { const m = S.doma.filter(d => d.vlad === v); for (const d of m) n[d.id] += let_[v] / m.length; }
  return { d: S.doma.map((d, i) => [o2(d.x), o2(d.y), d.tip, d.vlad, Math.max(1, Math.round(n[i])), d.para == null ? -1 : d.para]), t: Math.round(S.t),
    k: (S.kamni || []).map(k => k.R ? { cx: o2(k.cx), cy: o2(k.cy), r: k.r, R: k.R, f: o2((k.f + k.w * S.t) % (Math.PI * 2)), w: k.w } : { cx: o2(k.cx), cy: o2(k.cy), r: k.r }), p: (S.portaly || []).map(p => ({ ...p, x: o2(p.x), y: o2(p.y) })), z: (S.zerkala || []).map(z => ({ ...z })) };
}
// То же поле глазами соперника: поворот вокруг середины, стороны меняются, Ядра остаются первыми двумя.
export function povernut(m) {
  const nov = i => i === 0 ? 1 : i === 1 ? 0 : i, d = []; m.d.forEach(([x, y, tip, v, n, para], i) => { d[nov(i)] = [-x + 0, -y + 0, tip, v ? 3 - v : 0, n, para < 0 ? -1 : nov(para)]; });
  return { ...m, d, k: m.k.map(k => ({ ...k, cx: -k.cx + 0, cy: -k.cy + 0, ...(k.R ? { f: k.f + Math.PI } : {}) })), p: m.p.map(p => ({ ...p, x: -p.x + 0, y: -p.y + 0 })), z: m.z.map(z => ({ ...z, s: -z.s, y0: -z.y1 + 0, y1: -z.y0 + 0 })) };
}
// Положить миг в только что собранную партию: планеты, камни, порталы и зеркала берутся из мига, часы боя идут с нуля.
export function postavit(S, m) {
  S.doma.length = 0; m.d.forEach(([x, y, tip, vlad, n, para], id) => S.doma.push({ id, x, y, tip, vlad, n, ochered: [], strel: 0, udar: 0, ...(para < 0 ? {} : { para }) }));
  S.voiny.length = 0; S.kamni = m.k.map(k => ({ ...k })); S.portaly = m.p.map(p => ({ ...p })); S.zerkala = m.z.map(z => ({ ...z })); S.t = 0; delete S.posevy; return S;
}
// Наблюдатель боя: раз в shag_s секунд снимает поле. Перелом выбирается в конце, когда известно, кто победил.
// H — чьими были планеты в каждую снятую секунду: этим утром бой пробегает перед глазами.
export const nachat = () => ({ sl: 0, L: [], H: [] });
export function smotret(T, S, V) {
  if (S.itog || S.t < T.sl) return; T.sl = S.t + V.shag_s; const vz = S.doma.filter(d => d.tip !== 'hq' && d.vlad), svoi = vz.filter(d => d.vlad === 1).length, h = S.doma.map(d => d.vlad).join(''); if (h !== T.H.at(-1)) T.H.push(h); if (S.t < V.ot_s || vz.length < V.planet_min || !svoi || svoi === vz.length) return;
  T.L.push({ q: o2(dolya(S)), m: snyat(S), h: T.H.length }); if (T.L.length > V.kadrov) T.L.splice(1, 1);
}
// Ядру стороны v столько искр, чтобы её доля сил стала не меньше dolya
export function podnyat(m, v, dolya) {
  const sum = q => m.d.reduce((a, d) => a + (d[3] === q ? d[4] : 0), 0), nado = Math.ceil(sum(3 - v) * dolya / (1 - dolya)) - sum(v); return nado > 0 ? { ...m, d: m.d.map((d, i) => i === v - 1 ? d.with(4, d[4] + nado) : d) } : m;
}
// Перелом: последняя секунда, когда силы победителя были между dolya_ot и dolya, то есть у проигравшего ещё был честный шанс.
// Не было такой — самая слабая для победителя секунда не выше dolya_do. Решённые мигом поля не берём: у обоих Ядер не меньше hq_min искр, планет у сторон почти поровну (raznica).
export function perelom(T, pobedil, V) {
  const L = T.L.map(x => ({ ...x, p: pobedil === 1 ? x.q : 1 - x.q })), hq = m => m.d[0][4] >= V.hq_min && m.d[1][4] >= V.hq_min, plan = (m, v) => m.d.filter(d => d[3] === v).length;
  const god = (x, ust = 0) => x.p >= V.dolya_ot && hq(x.m) && Math.abs(plan(x.m, 1) - plan(x.m, 2)) <= V.raznica + ust; let r = null;
  for (const x of L) if (x.p <= V.dolya && god(x)) r = x;
  if (!r) for (const x of L) if (x.p <= V.dolya_do && god(x, 1) && (!r || x.p < r.p)) r = x;
  if (!r) for (const x of L) if (x.p <= V.dolya_legko && x.m.d[1][4] >= V.hq_legko && x.m.d[0][4] >= V.hq_legko && (!r || x.p < r.p)) r = { ...x, legko: 1 }; // лёгкая победа: самая неясная её секунда, чтобы утро не было пустым
  if (!r) return null;
  if (r.legko) r.m = podnyat(r.m, pobedil === 1 ? 2 : 1, V.dolya_ot); // проигравшему сил почти поровну: иначе утром стена 23 против 72
  const nazad = []; let p = r.p; for (let i = r.legko ? -1 : L.indexOf(r) - 1; i >= 0 && nazad.length < V.nazad; i--) if (L[i].p <= p - V.nazad_shag && hq(L[i].m)) { nazad.push(L[i].m); p = L[i].p; } // миги пораньше: там проигравший ещё был сильнее
  const H = (T.H || []).slice(0, r.h), ot = H.length - V.hod_max; return { p: r.p, q: r.q, m: r.m, nazad, hod: ot > 0 ? [H[0], ...H.slice(ot + 1)] : H }; // начало боя и его последние перемены до мига
}
export const klyuch = KEY;
// Ход боя глазами соперника: Ядра меняются местами, стороны тоже
export const povernutHod = H => (H || []).map(h => (h[1] + h[0] + h.slice(2)).replace(/[12]/g, v => 3 - v));
// ── Память дней ── K: { V → числа svob.utro, hran(ключ, значение?), chas() → мс }.
// o.vec — миги, ждущие своего утра; o.sp — миг, что зовёт сейчас: ключ боя, заход n, день прихода; o.vz — { ключ: сколько заходов взято }; o.ruka — почерк игрока (ten.js).
export function sozdat(K) {
  const sut = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000 - K.V().granica_ch * 3600000) / 86400000), seg = () => sut(K.chas());
  const chit = () => { const o = K.hran(KEY) || {}; return { vec: Array.isArray(o.vec) ? o.vec : [], sp: o.sp || null, vz: o.vz || {}, ruka: o.ruka || null, fora: +(o.fora ?? K.V().fora[2]), nd: Array.isArray(o.nd) ? o.nd : [], cep: o.cep || null, ob: o.ob || '' }; }, pisat = o => K.hran(KEY, o);
  // Обещанный на доме миг, а без обещания — самый острый из прошлых дней, сначала новые места. Сегодняшние ждут утра
  const luchshij = (o, d) => o.vec.filter(x => x.d < d).sort((a, b) => (b.k === o.ob) - (a.k === o.ob) || (o.vz[a.k] || 0) - (o.vz[b.k] || 0) || b.nak - a.nak)[0] || null;
  const polozhit = (o, x) => { o.vec = [...o.vec.filter(q => q.k !== x.k), x].sort((a, c) => c.d - a.d || c.nak - a.nak).slice(0, K.V().pomnit); };
  // Утро: миг, не давшийся вдвое больше posle_popytok раз вчера или раньше, уступает место другому
  function utro() { const o = chit(), d = seg(); let izm = false; if (o.sp && o.sp.pop >= 2 * K.V().posle_popytok && o.sp.pd < d) { o.sp = null; izm = true; } if (!o.sp) { const s = luchshij(o, d); if (s) { o.vec = o.vec.filter(x => x !== s); o.sp = { n: 1, ...s, d, db: s.d, pop: 0 }; o.ob = ''; izm = true; } } if (izm) pisat(o); return o; }
  return {
    // Миг, который ждёт сейчас; null — звать некуда. pob: 1 — вчера победил игрок (зовём с той стороны), 2 — проиграл (верни этот миг)
    tochka() { const s = utro().sp; return s && { k: s.k, n: s.n, pop: s.pop, m: s.m, b: s.b, pl: s.pl || s.k, zk: s.zk, zakon: s.zakon, semya: s.semya, pob: s.pob, imya: s.imya, hod: s.hod, vchera: s.db === seg() - 1 }; },
    zavtra() { const o = utro(), s = o.sp ? null : luchshij(o, seg() + 1); if (s && o.ob !== s.k) { o.ob = s.k; pisat(o); } /* показали — значит обещали */ return s && { k: s.k, n: s.n || 1, m: s.m, pob: s.pob, imya: s.imya }; }, // что придёт завтра, если сегодня звать больше некуда
    // «Четыре подряд»: n — сколько мигов уже собрано, cep — готовая цепочка: { migi, i — с какого мига продолжать, t — лучшее время, s — сколько уже шёл недоигранный бой, igral }
    nedelya: () => { const o = chit(); return { n: o.nd.length, cep: o.cep }; },
    zveno(i, pobeda, t) { const o = chit(), f = o.cep; if (!f) return; f.igral = 1; f.i = pobeda ? 0 : i; f.s = pobeda ? 0 : Math.round(t); if (pobeda && (!f.t || t < f.t)) f.t = Math.floor(t); pisat(o); },
    vzyatye: () => chit().vz, ruka: () => chit().ruka, fora: () => chit().fora,
    // Обычный бой кончился: L — перелом (perelom), r — почерк после боя
    boj(b, L, r, pob) { const o = chit(); if (r) o.ruka = r; if (pob === 1 && o.sp && o.sp.k === b.k && o.sp.pob === 2) o.sp = null; /* отыгрался в обычном бою — возвращать нечего */ if (L && !(o.sp && o.sp.k === b.k)) { const byl = o.vec.find(q => q.k === b.k); if (!byl || byl.nak <= L.nak || byl.pob === 2 && L.pob === 1) polozhit(o, { ...b, m: L.m, nazad: L.nazad, hod: L.hod, pob: L.pob, nak: o2(L.nak), d: seg() }); } pisat(o); },
    // Утренний бой кончился. Взял с первого захода — перелом этой победы ляжет в запас: завтра его можно взять уже за другую сторону. Заходов не больше zahodov
    itog(pobeda, L) {
      const V = K.V(), o = chit(), s = o.sp; if (!s) return null; o.fora = o2(Math.max(V.fora[0], Math.min(V.fora[1], o.fora + V.shag * (pobeda ? 1 - V.dolya_igroka : -V.dolya_igroka))));
      if (!pobeda) { s.pop++; s.pd = seg(); if (s.pop % V.posle_popytok === 0) s.m = s.nazad && s.nazad.length ? s.nazad.shift() : podnyat(s.m, 1, Math.min(0.7, sila(s.m) + V.podmoga)); /* не выходит — миг отступает раньше, туда, где ты был сильнее; раньше некуда — моему Ядру больше искр */ pisat(o); return { vzyal: false, k: s.k, n: s.n }; }
      o.vz[s.k] = Math.max(o.vz[s.k] || 0, s.n); const Vn = V.nedelya, sobrano = o.nd.push({ k: s.k, m: s.m, hod: s.hod, b: s.b, zk: s.zk, zakon: s.zakon, semya: s.semya }) >= Vn.migov; if (sobrano) { o.cep = { migi: o.nd, t: 0, i: 0 }; o.nd = []; } o.sp = null; const otvet = !!L && s.n < V.zahodov; if (otvet) { const { pd, ...b } = s; polozhit(o, { ...b, m: povernut(L.m), nazad: L.nazad.map(povernut), hod: povernutHod(L.hod), pob: 1, n: s.n + 1, nak: o2(L.nak || 0), d: seg() }); } pisat(o); return { vzyal: true, k: s.k, n: s.n, otvet, sobrano };
    },
  };
}
const sila = m => { let a = 0, b = 0; for (const d of m.d) if (d[3] === 1) a += d[4]; else if (d[3] === 2) b += d[4]; return a / Math.max(1, a + b); };
// Накал перелома: чем позже он случился и чем слабее был победитель, тем острее бой
export const nakal = (L, t) => L.m.t / Math.max(1, t) + (0.5 - L.p);
