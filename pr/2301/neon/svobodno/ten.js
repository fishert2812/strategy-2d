// «Тень друга» (design/neon_svobodno/ariz_ten_druga_1712.md): телефон в партии вдвоём сам снимает почерк друга.
// Смотрит только на поле своего симулятора: новые приказы планет друга (жест) и его потерянные планеты (месть).
// Память pam = { zh: [[пауза | −время первого жеста, рук, вид, повтор, из Ядра], …], otv: [потерь, ответов], otvT: [с, …], partij }.
// Числа — neon.json → svob.zhivoj.ten: pamyat — сколько последних жестов помнить, zhestov_min — с какого числа тень годна,
// vmeste_s — приказы ближе этого друг к другу — один жест, mest_s — окно ответа на потерю.
const VID = ['svoya', 'nichya', 'chuzhaya', 'yadro', 'mimo'];
export const nachat = () => ({ vl: [], videl: new WeakSet(), klyuchi: new Set(), zh: [], poteri: [], otv: [0, 0], otvT: [], deb: [], kadry: [], kadrT: 0 });
function zhest(T, S, d, o, drug, Z) { if (o.tx == null || o.pr || T.videl.has(o)) return; /* o.pr — порох (svob.poroh) вылетел сам, это не жест друга */ T.videl.add(o);
    const k = d.id + '|' + o.tx.toFixed(2) + '|' + o.ty.toFixed(2) + '|' + S.t.toFixed(3); if (T.klyuchi.has(k)) return; T.klyuchi.add(k); if (T.deb.length < (Z.debyut_n || 0)) T.deb.push([+S.t.toFixed(2), d.id, o.tx, o.ty, o.cel == null ? -1 : o.cel, o.rb == null ? -1 : o.rb]); // хозяин поправил поле — тот же приказ того же такта создан заново, это не новый жест
    const cel = o.cel >= 0 ? o.cel : o.v, pr = T.zh[T.zh.length - 1]; if (pr && S.t - pr.t < Z.vmeste_s) { pr.ruk++; pr.izYadra = pr.izYadra || d.tip === 'hq'; return; }
    const c = S.doma[cel], vc = c && (T.vl[cel] ?? c.vlad), vid = cel == null || cel < 0 || !c ? 4 : vc === drug ? 0 : vc === 0 ? 1 : c.tip === 'hq' ? 3 : 2, g = { t: S.t, ruk: 1, vid, cel: vid === 4 ? -1 : cel, izYadra: d.tip === 'hq' };
    for (const q of T.poteri) { T.otv[0]++; if (S.t - q.t <= Z.mest_s && g.cel === q.dom) { T.otv[1]++; T.otvT.push(+(S.t - q.t).toFixed(2)); } } T.poteri = []; T.zh.push(g); }
// Приказ друга в миг, когда он лёг в точно известное поле (main.js зовёт из своего poslat): короткий залп живёт меньше кадра.
export function prikaz(T, S, iz, drug, Z) { const d = T && S.doma[iz], o = d && d.vlad === drug && d.ochered[d.ochered.length - 1]; if (o) zhest(T, S, d, o, drug, Z); }
export function smotret(T, S, drug, Z) { if (!T || S.itog) return;
  S.doma.forEach((d, i) => { if (T.vl[i] === drug && d.vlad !== drug) T.poteri.push({ t: S.t, dom: i }); });
  for (const d of S.doma) if (d.vlad === drug) for (const o of d.ochered) zhest(T, S, d, o, drug, Z);
  if (Z.kadr_s && S.t >= T.kadrT && T.kadry.length < 60) { T.kadrT = S.t + Z.kadr_s; const v = S.doma.map(d => d.vlad).join(''); if (v !== T.kadry[T.kadry.length - 1]) T.kadry.push(v); } // кадры партии: чьи планеты, раз в kadr_s — для перемотки
  T.poteri = T.poteri.filter(q => S.t - q.t <= Z.mest_s || (T.otv[0]++, false)); T.vl = S.doma.map(d => d.vlad); }
// Конец партии: жесты партии уходят в память, старые вытесняются.
// inf — о партии: { semya, g: [галочки партии], drug, pobedil: друг победил, S: точно известное поле в конце }. Победа друга кладёт поле в pam.polya.
export function konec(T, pam, Z, inf) { const p = pam && Array.isArray(pam.zh) ? pam : { zh: [], otv: [0, 0], otvT: [], partij: 0 }; if (!T || !T.zh.length) return p;
  const zh = T.zh.map((g, i) => [i ? +(g.t - T.zh[i - 1].t).toFixed(2) : -+g.t.toFixed(2), g.ruk, g.vid, i && g.cel >= 0 ? +(g.cel === T.zh[i - 1].cel) : -1, +g.izYadra]), pole = inf && inf.pobedil && !inf.bezPolya && Z.polej ? zapomnit(T, inf) : null;
  return { zh: [...p.zh, ...zh].slice(-Z.pamyat), otv: [p.otv[0] + T.otv[0], p.otv[1] + T.otv[1]], otvT: [...p.otvT, ...T.otvT].slice(-60), partij: (p.partij || 0) + 1, ps: (p.ps || 0) + (inf ? 1 : 0), pob: (p.pob || 0) + (inf && inf.pobedil ? 1 : 0), ...(p.fora != null ? { fora: p.fora } : {}), ...(p.foraV != null ? { foraV: p.foraV } : {}), polya: pole ? [...(p.polya || []).filter(q => q.s !== pole.s), pole].slice(-Z.polej) : p.polya || [] }; }
// Поле партии, где друг победил: s — семя, g — галочки, d — длина, k — чьи планеты в конце, h — первые приказы друга [t, из, x, y, своя цель, ширина]. z — запись повёрнута (игрок был гостем), r — кадры партии (чьи планеты) для перемотки.
// Всё повёрнуто так, чтобы игрок был стороной 1 (как в партии с компьютером): у гостя — через центр поля, стороны меняются. Поле без пары у планеты — не пишем.
function zapomnit(T, inf) { const D = inf.S.doma, gost = inf.drug === 1, m = D.map(a => gost ? D.findIndex(b => Math.abs(b.x + a.x) < 1e-6 && Math.abs(b.y + a.y) < 1e-6) : a.id), z = gost ? -1 : 1; if (m.includes(-1)) return null;
  const vid = vl => { const k = []; D.forEach((_, i) => { const v = +vl[i]; k[m[i]] = gost && v ? 3 - v : v; }); return k.join(''); }, k = vid(D.map(d => d.vlad));
  return { s: inf.semya, g: inf.g, d: +inf.S.t.toFixed(1), k, z: +gost, r: T.kadry.filter(v => v.length === D.length).map(vid), h: T.deb.map(([t, iz, x, y, cel, rb]) => [t, m[iz], +(z * x).toFixed(3), +(z * y).toFixed(3), cel >= 0 ? m[cel] : -1, rb < 0 ? -1 : +rb.toFixed(4)]) }; }
// Поля тени для «Полей того вечера»: новые первыми. dop — галочки и дебют поля по семени.
export function polya(pam) { const sp = pam && Array.isArray(pam.polya) ? pam.polya.slice().reverse() : []; return sp.length ? { spisok: sp.map(q => q.s), konec: Object.fromEntries(sp.map(q => [q.s, q.k])), dop: Object.fromEntries(sp.map(q => [q.s, { g: q.g, h: q.h, z: q.z, r: q.r }])) } : null; }
// Почерк из памяти — в том же виде, что zhivye.json; обр — образец (средняя рука) для долей, которых партия вдвоём не даёт. Мало жестов — null.
export function pocherk(pam, Z, obr) { if (!pam || !Array.isArray(pam.zh) || pam.zh.length < Z.zhestov_min) return null; const zh = pam.zh, pz = zh.filter(g => g[0] > 0).map(g => g[0]).sort((a, b) => a - b), perv = zh.filter(g => g[0] <= 0).map(g => -g[0]).sort((a, b) => a - b);
  const kv = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))], dol = f => zh.filter(f).length / zh.length, okr = x => +x.toFixed(3), mimo = dol(g => g[2] === 4), pov = zh.filter(g => g[3] >= 0);
  const x = [], y = []; for (let i = 1; i < zh.length; i++) if (zh[i][0] > 0 && zh[i - 1][0] > 0) { x.push(zh[i - 1][0]); y.push(zh[i][0]); } const sr = a => a.reduce((s, q) => s + q, 0) / (a.length || 1), mx = sr(x), my = sr(y); let sxy = 0, sxx = 0, syy = 0; x.forEach((q, i) => { sxy += (q - mx) * (y[i] - my); sxx += (q - mx) ** 2; syy += (y[i] - my) ** 2; });
  return { tochno: true, partij: pam.partij, zhestov: zh.length, pervyj_s: perv.length ? kv(perv, 0.5) : obr.pervyj_s, kvantili: Array.from({ length: 21 }, (_, i) => kv(pz, Math.min(0.999, i / 20))), svyaz_pauz: okr(Math.max(0, sxy / Math.sqrt(sxx * syy || 1))),
    ruki: [1, 2, 3].map(n => okr(dol(g => n < 3 ? g[1] === n : g[1] >= 3))), vid: Object.fromEntries(VID.slice(0, 4).map((k, i) => [k, okr(dol(g => g[2] === i) / (1 - mimo || 1))])), mimo: okr(mimo), povtor: pov.length ? okr(pov.filter(g => g[3] === 1).length / pov.length) : obr.povtor,
    otvet: pam.otv[0] >= Z.poter_min ? okr(pam.otv[1] / pam.otv[0]) : obr.otvet, otvet_s: pam.otvT.length ? kv(pam.otvT.slice().sort((a, b) => a - b), 0.5) : obr.otvet_s, iz_yadra: okr(dol(g => g[4] === 1)), raschet: obr.raschet }; }
// Сила тени (design/neon_svobodno/ariz_sila_teni_1712.md): тень побеждает игрока так же часто, как живой друг. Числа — svob.zhivoj.ten.sila.
// dolya — доля побед игрока над другом в партиях вдвоём (ps — партий со счётом, pob — победы друга; partij старой памяти счёта не знает); мало партий — sila.dolya. Пределы dolya_ot…dolya_do.
export const dolya = (pam, Z) => { const C = Z.sila, n = pam && pam.ps || 0; return n >= C.partij_min ? Math.max(C.dolya_ot, Math.min(C.dolya_do, 1 - (pam.pob || 0) / n)) : C.dolya; };
// Фора Ядра тени в долях svob.zhivoj.fora.v_sek. kl — какая лестница: 'fora' — обычные партии, 'foraV' — поля, где друг победил (они труднее, счёт свой).
export const fora = (pam, Z, kl = 'fora') => pam && pam[kl] != null ? pam[kl] : Z.sila.nachalo;
// Лестница: игрок победил тень — фора растёт на shag × (1 − доля), проиграл — падает на shag × доля. Встаёт там, где игрок берёт свою долю.
export const sila = (pam, pobedil, Z, kl = 'fora') => { const C = Z.sila, p = dolya(pam, Z); return +Math.max(C.ot, Math.min(C.do, fora(pam, Z, kl) + C.shag * (pobedil ? 1 - p : -p))).toFixed(3); };
;(globalThis.__sb || (globalThis.__sb = {}))['b55caef'] = 1;
