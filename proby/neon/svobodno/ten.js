// «Тень друга» (design/neon_svobodno/ariz_ten_druga_1712.md): телефон в партии вдвоём сам снимает почерк друга.
// Смотрит только на поле своего симулятора: новые приказы планет друга (жест) и его потерянные планеты (месть).
// Память pam = { zh: [[пауза | −время первого жеста, рук, вид, повтор, из Ядра], …], otv: [потерь, ответов], otvT: [с, …], partij }.
// Числа — neon.json → svob.zhivoj.ten: pamyat — сколько последних жестов помнить, zhestov_min — с какого числа тень годна,
// vmeste_s — приказы ближе этого друг к другу — один жест, mest_s — окно ответа на потерю.
const VID = ['svoya', 'nichya', 'chuzhaya', 'yadro', 'mimo'];
export const nachat = () => ({ vl: [], videl: new WeakSet(), klyuchi: new Set(), zh: [], poteri: [], otv: [0, 0], otvT: [] });
function zhest(T, S, d, o, drug, Z) { if (o.tx == null || T.videl.has(o)) return; T.videl.add(o);
    const k = d.id + '|' + o.tx.toFixed(2) + '|' + o.ty.toFixed(2) + '|' + S.t.toFixed(3); if (T.klyuchi.has(k)) return; T.klyuchi.add(k); // хозяин поправил поле — тот же приказ того же такта создан заново, это не новый жест
    const cel = o.cel >= 0 ? o.cel : o.v, pr = T.zh[T.zh.length - 1]; if (pr && S.t - pr.t < Z.vmeste_s) { pr.ruk++; pr.izYadra = pr.izYadra || d.tip === 'hq'; return; }
    const c = S.doma[cel], vc = c && (T.vl[cel] ?? c.vlad), vid = cel == null || cel < 0 || !c ? 4 : vc === drug ? 0 : vc === 0 ? 1 : c.tip === 'hq' ? 3 : 2, g = { t: S.t, ruk: 1, vid, cel: vid === 4 ? -1 : cel, izYadra: d.tip === 'hq' };
    for (const q of T.poteri) { T.otv[0]++; if (S.t - q.t <= Z.mest_s && g.cel === q.dom) { T.otv[1]++; T.otvT.push(+(S.t - q.t).toFixed(2)); } } T.poteri = []; T.zh.push(g); }
// Приказ друга в миг, когда он лёг в точно известное поле (main.js зовёт из своего poslat): короткий залп живёт меньше кадра.
export function prikaz(T, S, iz, drug, Z) { const d = T && S.doma[iz], o = d && d.vlad === drug && d.ochered[d.ochered.length - 1]; if (o) zhest(T, S, d, o, drug, Z); }
export function smotret(T, S, drug, Z) { if (!T || S.itog) return;
  S.doma.forEach((d, i) => { if (T.vl[i] === drug && d.vlad !== drug) T.poteri.push({ t: S.t, dom: i }); });
  for (const d of S.doma) if (d.vlad === drug) for (const o of d.ochered) zhest(T, S, d, o, drug, Z);
  T.poteri = T.poteri.filter(q => S.t - q.t <= Z.mest_s || (T.otv[0]++, false)); T.vl = S.doma.map(d => d.vlad); }
// Конец партии: жесты партии уходят в память, старые вытесняются.
export function konec(T, pam, Z) { const p = pam && Array.isArray(pam.zh) ? pam : { zh: [], otv: [0, 0], otvT: [], partij: 0 }; if (!T || !T.zh.length) return p;
  const zh = T.zh.map((g, i) => [i ? +(g.t - T.zh[i - 1].t).toFixed(2) : -+g.t.toFixed(2), g.ruk, g.vid, i && g.cel >= 0 ? +(g.cel === T.zh[i - 1].cel) : -1, +g.izYadra]);
  return { zh: [...p.zh, ...zh].slice(-Z.pamyat), otv: [p.otv[0] + T.otv[0], p.otv[1] + T.otv[1]], otvT: [...p.otvT, ...T.otvT].slice(-60), partij: (p.partij || 0) + 1 }; }
// Почерк из памяти — в том же виде, что zhivye.json; обр — образец (средняя рука) для долей, которых партия вдвоём не даёт. Мало жестов — null.
export function pocherk(pam, Z, obr) { if (!pam || !Array.isArray(pam.zh) || pam.zh.length < Z.zhestov_min) return null; const zh = pam.zh, pz = zh.filter(g => g[0] > 0).map(g => g[0]).sort((a, b) => a - b), perv = zh.filter(g => g[0] <= 0).map(g => -g[0]).sort((a, b) => a - b);
  const kv = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))], dol = f => zh.filter(f).length / zh.length, okr = x => +x.toFixed(3), mimo = dol(g => g[2] === 4), pov = zh.filter(g => g[3] >= 0);
  const x = [], y = []; for (let i = 1; i < zh.length; i++) if (zh[i][0] > 0 && zh[i - 1][0] > 0) { x.push(zh[i - 1][0]); y.push(zh[i][0]); } const sr = a => a.reduce((s, q) => s + q, 0) / (a.length || 1), mx = sr(x), my = sr(y); let sxy = 0, sxx = 0, syy = 0; x.forEach((q, i) => { sxy += (q - mx) * (y[i] - my); sxx += (q - mx) ** 2; syy += (y[i] - my) ** 2; });
  return { tochno: true, partij: pam.partij, zhestov: zh.length, pervyj_s: perv.length ? kv(perv, 0.5) : obr.pervyj_s, kvantili: Array.from({ length: 21 }, (_, i) => kv(pz, Math.min(0.999, i / 20))), svyaz_pauz: okr(Math.max(0, sxy / Math.sqrt(sxx * syy || 1))),
    ruki: [1, 2, 3].map(n => okr(dol(g => n < 3 ? g[1] === n : g[1] >= 3))), vid: Object.fromEntries(VID.slice(0, 4).map((k, i) => [k, okr(dol(g => g[2] === i) / (1 - mimo || 1))])), mimo: okr(mimo), povtor: pov.length ? okr(pov.filter(g => g[3] === 1).length / pov.length) : obr.povtor,
    otvet: pam.otv[0] >= Z.poter_min ? okr(pam.otv[1] / pam.otv[0]) : obr.otvet, otvet_s: pam.otvT.length ? kv(pam.otvT.slice().sort((a, b) => a - b), 0.5) : obr.otvet_s, iz_yadra: okr(dol(g => g[4] === 1)), raschet: obr.raschet }; }
