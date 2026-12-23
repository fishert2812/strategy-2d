// Турнир «Грозди» без экрана: новичок, стратег, соперник игры и игроки с одним приёмом. Правила берёт из самой игры.
// node turnir_grozd.mjs <папка svobodno> [полей 40] [пары a:b,c:d]; VERS=prezhnee|spelye — прежние правила
// Каждое поле играется дважды, стороны меняются. Партия длиннее PREDEL секунд считается неоконченной.
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [papka, N = '40', PARY = ''] = process.argv.slice(2), dir = path.resolve(papka, 'rezhimy'), L = await import(pathToFileURL(path.join(dir, 'loza.js')));
const K = JSON.parse(fs.readFileSync(path.join(dir, 'rezhimy.json'))), POLYA = JSON.parse(fs.readFileSync(path.join(dir, 'zerna.json'))).grozd, VERS = process.env.VERS || K.loza.vers, PREDEL = +(process.env.PREDEL || 300), DT = 1 / 60;
Object.assign(K.loza, JSON.parse(process.env.LOZA || '{}')); // проба других чисел: LOZA='{"yadro":60}'
const zerno = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const norm = r => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(6.2832 * r()), med = m => m.length ? m.sort((a, b) => a - b)[m.length >> 1] : null;
const kop = S => ({ ...S, vUme: true, r: () => 0.5, pl: S.pl.map(d => ({ ...d, plyt: d.plyt && { ...d.plyt }, letit: d.letit && { ...d.letit }, rana: d.rana && { ...d.rana } })), iskry: S.iskry.map(w => ({ ...w })), sob: [], botT: { ...S.botT }, zam: { 1: null, 2: null }, bezBota: true });
const svoi = (S, k) => S.pl.filter(d => d.vlad === k && L.spela(S, d)), chuzh = (S, k) => S.pl.filter(d => d.vlad !== k && !d.letit), rast = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dostanet = (S, a, c) => rast(a, c) - c.r <= L.dalnost(S) && L.popadanie(S, a, c.x - a.x, c.y - a.y)?.q === c;
// Жест: планеты ist, последняя — откуда вылетает; палец отпущен у цели с промахом ruka (клетки).
const zhest = (S, ist, c, r, ruka) => { const a = S.pl[ist[ist.length - 1]], u = 6.2832 * r(), m = ruka * Math.abs(norm(r)); return L.zalp(S, a.id, c.x + Math.cos(u) * m - a.x, c.y + Math.sin(u) * m - a.y, ist.slice(0, -1)); };
const sily = S => { const m = [0, 0, 0], p = [0, 0, 0]; for (const d of S.pl) { m[d.vlad] += Math.max(0, d.n); if (d.tip !== 'hq') p[d.vlad]++; } for (const w of S.iskry) m[w.vlad]++; return [m, p]; };
const schet = (S, k) => { if (S.itog) return S.itog === k ? 1e4 : -1e4; const [m, p] = sily(S), v = 3 - k; return m[k] - m[v] + 9 * (p[k] - p[v]) + 0.6 * (S.pl[k - 1].n - S.pl[v - 1].n); };
// Собрать к планете a ближайшие свои, пока залп не дойдёт до nado искр.
const sobrat = (S, a, R, nado) => { const ist = [a.id]; let k = L.otdast(S, a); for (const q of R.filter(q => q !== a).sort((p, q) => rast(p, a) - rast(q, a))) { if (k >= nado) break; ist.unshift(q.id); k += L.otdast(S, q); } return [ist, k]; };
// Стратег: для каждой цели — залп ровно на взятие и залп всем, ещё перелив в слабую и «подождать». Каждый ход проигрывает на 3 секунды вперёд, соперник в это время отвечает как в игре.
const strateg = (vpered, otvet = 0.6) => (S, k, r) => { const R = svoi(S, k), hody = [null]; if (!R.length) return;
  for (const c of chuzh(S, k)) { const a = R.filter(a => dostanet(S, a, c)).sort((p, q) => rast(p, c) - rast(q, c))[0]; if (!a) continue; const [i1, k1] = sobrat(S, a, R.filter(d => d.tip !== 'hq'), c.n + 3); if (k1 >= c.n + 1) hody.push([i1, c]); if (c.tip === 'hq' || k1 < c.n + 1) hody.push([sobrat(S, a, R, 1e9)[0], c]); }
  const slab = S.pl.filter(d => d.vlad === k && d.doma).sort((a, b) => a.n - b.n)[0], bog = R.filter(d => d !== slab && d.n >= 14).sort((a, b) => b.n - a.n)[0]; if (slab && bog) hody.push([[bog.id], slab]);
  let b = null, bo = -Infinity; for (const h of hody) { const T = kop(S); T.r = zerno(77); if (h) h[1].vlad === k ? L.pereliv(T, h[0], h[1].id) : zhest(T, h[0], T.pl[h[1].id], T.r, 0); for (let t = 0; t < vpered && !T.itog; t += 1 / 30) { if (otvet != null) L.bot(T, 3 - k, otvet); L.shag(T, 1 / 30); T.sob.length = 0; } const o = schet(T, k) + (h ? 0 : 0.5); if (o > bo) { bo = o; b = h; } }
  if (b) b[1].vlad === k ? L.pereliv(S, b[0], b[1].id) : zhest(S, b[0], S.pl[b[1].id], r, 0.15); };
const blizh = (S, a, k, f = () => true) => chuzh(S, k).filter(c => f(c) && dostanet(S, a, c)).sort((p, q) => rast(p, a) - rast(q, a))[0];
const polnaya = (S, k) => svoi(S, k).filter(d => d.tip !== 'hq').sort((a, b) => b.n - a.n)[0];
const vsem = (f = () => true, skolko = 99) => (S, k, r) => { const R = svoi(S, k).filter(f), v = S.pl[2 - k], a = R.sort((p, q) => rast(p, v) - rast(q, v))[0], c = a && blizh(S, a, k); if (c) zhest(S, sobrat(S, a, R, 1e9)[0].slice(-skolko), c, r, 0.2); };
// [пауза между жестами, с; что делает]
export const IGROKI = {
  // Новичок. Измерено в походе: пауза 2 с с разбросом 0,57 (ln), промах пальца 0,44 клетки. Из партий Романа в прежней «Грозди»: сборный залп — 6 из 44. Выбор цели предположен.
  novichok: [r => 1.8 * Math.exp(0.57 * norm(r)), (S, k, r) => { const R = svoi(S, k).filter(d => L.otdast(S, d) >= 2); let b = null, bo = -Infinity; const sbor = r() < 0.2; for (const a of R) for (const c of chuzh(S, k)) { if (rast(a, c) - c.r > L.dalnost(S)) continue; const [ist, m] = sbor ? sobrat(S, a, R, c.n + 1) : [[a.id], L.otdast(S, a)], o = (m > c.n ? 3 + (c.vlad ? 1 : 0) + (c.tip === 'hq' ? 20 : 0) : 1.5 * m / (c.n + 1)) - 0.3 * rast(a, c) - Math.log(-Math.log(r())); if (o > bo) { bo = o; b = [ist, c]; } } if (b) zhest(S, ...b, r, 0.55); }],
  strateg: [() => 0.9, strateg(3)], strateg_sl: [() => 0.9, strateg(1.5)], strateg_medl: [() => 1.8, strateg(3)],
  // Один приём без мыслей.
  spam: [() => 0.35, (S, k, r) => { const R = svoi(S, k), a = R[Math.floor(r() * R.length)], c = a && blizh(S, a, k); if (c) zhest(S, [a.id], c, r, 0.2); }],
  polnaya: [() => 0.9, (S, k, r) => { const a = polnaya(S, k), c = a && blizh(S, a, k); if (c) zhest(S, [a.id], c, r, 0.2); }],
  v_yadro: [() => 0.9, (S, k, r) => { const v = S.pl[2 - k], R = svoi(S, k).filter(d => d.tip !== 'hq'), a = R.filter(a => dostanet(S, a, v)).sort((p, q) => rast(p, v) - rast(q, v))[0]; if (a) return zhest(S, sobrat(S, a, R, 1e9)[0], v, r, 0.2); const b = R.sort((p, q) => rast(p, v) - rast(q, v))[0], c = b && blizh(S, b, k); if (c) zhest(S, [b.id], c, r, 0.2); }],
  // Собрать всех своих и ударить в ближайшую чужую от той, что ближе к чужому Ядру; пауза в секундах. vsem_bez — без Ядра, vsem_4 — не больше четырёх планет.
  vsem: [() => 2, vsem()], vsem_medl: [() => 4, vsem()], vsem_6s: [() => 6, vsem()], vsem_bez: [() => 2, vsem(d => d.tip !== 'hq')], vsem_4: [() => 2, vsem(() => true, 4)],
  hvatat: [() => 0.9, (S, k, r) => { const R = svoi(S, k); for (const c of chuzh(S, k).sort((a, b) => a.n - b.n)) { const a = R.find(a => L.otdast(S, a) > c.n && dostanet(S, a, c)); if (a) return zhest(S, [a.id], c, r, 0.2); } }],
  kopit: [() => 1, (S, k, r) => { const R = svoi(S, k), p = R.filter(d => d.tip !== 'hq'), v = S.pl[2 - k]; if (p.length < 6 || p.filter(d => d.n >= 18).length < p.length * 0.8) return; const a = p.sort((x, y) => rast(x, v) - rast(y, v))[0], c = dostanet(S, a, v) ? v : blizh(S, a, k); if (c) zhest(S, sobrat(S, a, p, 1e9)[0], c, r, 0.2); }],
  sidit: [() => 5, () => {}],
};
for (const [i, s] of [['um0', 0], ['um03', 0.3], ['um04',0.4],['um05',0.5],['um08',0.8],['um06', 0.6], ['um1', 1]]) IGROKI[i] = [null, s];
function partiya(a, b, seed) { const S = L.novyj(K, seed, 0.5, VERS), r = zerno(seed * 31 + 7), kto = [null, IGROKI[a], IGROKI[b]], T = [0, 1, 1]; S.bezBota = true; let lid = 0, smen = 0, l40 = 0, yama = [0, 0, 0], sled = 0; const zalpov = [0, 0, 0];
  while (!S.itog && S.t < PREDEL) { for (const k of (S.takt % 2 ? [1, 2] : [2, 1])) { const [p, f] = kto[k]; if (!p) L.bot(S, k, f); else if (S.t >= T[k]) { T[k] = S.t + p(r); f(S, k, r); } } for (const e of S.sob) if (e.tip === "zalp") zalpov[e.vlad]++; S.sob.length = 0; L.shag(S, DT); for (const e of S.sob) if (e.tip === 'zalp') zalpov[e.vlad]++; S.sob.length = 0;
    if (S.t >= sled) { sled += 0.5; const [m] = sily(S), p = (m[1] - m[2]) / (m[1] + m[2] || 1); yama[1] = Math.max(yama[1], -p); yama[2] = Math.max(yama[2], p); if (Math.abs(p) >= 0.1) { const l = p > 0 ? 1 : 2; if (lid && l !== lid) smen++; lid = l; } if (!l40 && S.t >= 40) l40 = p > 0 ? 1 : 2; } }
  return { itog: S.itog, t: S.t, smen, l40, yama: yama[S.itog] >= 0.1, zalpov }; }
const VSE = ['strateg:novichok', 'strateg:um1', 'strateg:um06', 'strateg:strateg_sl', 'novichok:um0', 'novichok:um03', 'novichok:um06', 'novichok:um1', 'novichok:novichok', 'strateg:strateg', 'um06:um06', ...['spam', 'polnaya', 'v_yadro', 'vsem', 'hvatat', 'kopit', 'sidit'].flatMap(p => [`${p}:novichok`, `${p}:um06`, `${p}:strateg`])];
for (const para of PARY ? PARY.split(',') : VSE) { const [a, b] = para.split(':'), P = [], t0 = Date.now(); for (let i = 0; i < +N; i++) { const s = POLYA[i * 7 % POLYA.length]; const p = partiya(a, b, s), q = partiya(b, a, s); P.push({ ...p, a: p.itog === 1, b: p.itog === 2, z: p.zalpov[1] }, { ...q, a: q.itog === 2, b: q.itog === 1, z: q.zalpov[2] }); }
  const n = P.length, G = P.filter(p => p.itog), w = P.filter(p => p.a).length / n, d = (m, f) => m.length ? Math.round(100 * m.filter(f).length / m.length) : null, q = G.filter(p => p.t > 40);
  console.log(JSON.stringify({ para, partij: n, vzyal: Math.round(w * 100), proigral: d(P, p => p.b), ne_konchil: d(P, p => !p.itog), razbros: Math.round(196 * Math.sqrt(Math.max(w * (1 - w), 1 / n) / n)), sekund: Math.round(med(G.map(p => p.t))), smen_lidera: +(P.reduce((s, p) => s + p.smen, 0) / n).toFixed(1), bez_smen: d(P, p => !p.smen), otygral: d(G, p => p.yama), lider_40s_vzyal: d(q, p => p.l40 === p.itog), nizhnij_vzyal: d(G, p => p.itog === 1), zalpov: Math.round(med(P.map(p => p.z))), schital_s: Math.round((Date.now() - t0) / 1000) })); }
