// Турнир «Заговора» без экрана: новичок, стратег и игроки с одним приёмом. Правила берёт из самой игры, своих не держит.
// node turnir_zagovor.mjs <папка svobodno> [полей 40] [сила поля 0.5] [пары a:b,c:d]
// Каждое поле играется дважды, стороны меняются. Новичок здесь ПРЕДПОЛОЖЕН: живых партий мало, сверить не с чем.
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const [papka, N = '40', SILA = '0.5', PARY = ''] = process.argv.slice(2);
const dir = path.resolve(papka, 'rezhimy'), Z = await import(pathToFileURL(path.join(dir, 'zagovor.js')));
let K = JSON.parse(fs.readFileSync(path.join(dir, 'rezhimy.json')));
// Свод правил берётся тот, что включён в игре; SVOD=prezhnee — прежние правила. Поля — отобранные игрой.
const fs_svod = path.join(dir, 'zagovor_svod.js'), SVOD = process.env.SVOD === 'prezhnee' ? null : K.zagovor.svod; if (fs.existsSync(fs_svod)) K = (await import(pathToFileURL(fs_svod))).primenit(K, SVOD);
const fz = path.join(dir, 'zerna.json'), ZR = fs.existsSync(fz) ? JSON.parse(fs.readFileSync(fz)) : {}, POLYA = ZR['zagovor_' + SVOD] || ZR.zagovor || null;
const { hody, hoditi, snimok, novyj, um } = Z;
const kop = S => ({ ...S, ...snimok(S), r: () => 0.5 }), posle = (S, h) => { const T = kop(S); T.zv = hoditi(T, h) || []; return T; };
const zhech = h => h.a == null && !h.mimo, ya = (S, k) => S.pl[k - 1], sluch = (m, r) => m[Math.floor(r() * m.length)];
const luchshij = (m, f) => { let b = null, bo = -Infinity; for (const x of m) { const o = f(x); if (o > bo) { bo = o; b = x; } } return b; };
// Счёт, который видит игрок: жизнь Ядра и искры на планетах; у стратега ещё и сами планеты.
const VES = { yadro: 1.3, planeta: 7, iskra: 1, ...JSON.parse(process.env.VES || '{}') };
export const schet = (S, k, V = VES) => { if (S.itog) return S.itog === k ? 1e4 - S.hod : S.hod - 1e4; let o = 0; for (const d of S.pl) if (d.vlad) o += (d.vlad === k ? 1 : -1) * (d.tip === 'hq' ? V.yadro * d.n : V.planeta + V.iskra * d.n); return o; };
// Положение глазами стратега: счёт и лучший выстрел каждой стороны прямо сейчас. Без этого поворот взгляда выглядит пустым ходом.
const udar = (S, k, V) => { let m = 0; const byl = schet(S, k, V); for (const d of S.pl) if (d.vlad === k) { const T = kop(S); T.chej = k; if (!Z.mozhno(T, d.id, true)) continue; Z.volna(T, k, d.id); m = Math.max(m, T.itog === k ? 60 : schet(T, k, V) - byl); } return m; };
const polozh = (S, k, V) => S.itog ? schet(S, k, V) : schet(S, k, V) + udar(S, k, V) * (S.chej === k ? 0.9 : 0.5) - udar(S, 3 - k, V) * (S.chej === k ? 0.5 : 0.9);
// Стратег: свой ход, ответ, снова свой ход и так далее; на каждом шаге смотрит только лучшие shir ходов.
function poisk(S, k, glub, shir, a, b, V) { if (S.itog) return schet(S, k, V); if (!glub) return polozh(S, k, V); const moj = S.chej === k;
  const d = hody(S).map(h => { const T = posle(S, h); return [polozh(T, k, V), T]; }).sort((x, y) => moj ? y[0] - x[0] : x[0] - y[0]); if (!d.length) return schet(S, k, V);
  if (glub === 1) return d[0][0]; let o = moj ? -Infinity : Infinity;
  for (const [, T] of d.slice(0, shir)) { const v = poisk(T, k, glub - 1, shir, a, b, V); if (moj) { o = Math.max(o, v); a = Math.max(a, o); } else { o = Math.min(o, v); b = Math.min(b, o); } if (a >= b) break; } return o; }
const strateg = (glub, shir, V) => (S, r) => { const k = S.chej, m = hody(S).map(h => { const T = posle(S, h); return [h, T, polozh(T, k, V)]; }).sort((a, b) => b[2] - a[2]).slice(0, shir * 2);
  let a = -Infinity, best = null; for (const [h, T] of m) { const v = poisk(T, k, glub - 1, shir, a, Infinity, V) + r() * 0.01; if (v > a || !best) { a = Math.max(a, v); best = h; } } return best; };
const VID = { yadro: 1, planeta: 7, iskra: 0.5 }, CHEL = { vystrel: 0.713, dobycha: 0.109, povorot: 0.025, pobeda: 0.502, ...JSON.parse(process.env.CHEL || '{}') };
export const IGROKI = {
  strateg: strateg(4, 6),
  s_plan: strateg(4, 6, { yadro: 1, planeta: 16, iskra: 1 }), s2: strateg(2, 12), s3: strateg(3, 8), s6: strateg(6, 5), s_yadro: strateg(4, 6, { yadro: 2, planeta: 7, iskra: 1 }),
  // Новичок: выбирает ход как живые люди в журналах (82 хода, 9 партий, двое): видит исход своего выстрела, ответа соперника не видит.
  // Веса CHEL подобраны по этим ходам: подгонка в README, раздел «Заговор». Людей двое, поэтому это грубая мера.
  novichok: (S, r) => { const k = S.chej, b0 = schet(S, k, VID), bb = udar(S, k, VID); return luchshij(hody(S), h => { const T = posle(S, h); if (T.itog === k) return CHEL.pobeda + CHEL.dobycha * 60 - Math.log(-Math.log(r())); T.chej = k; const f = zhech(h);
    return (f ? CHEL.vystrel : 0) + CHEL.dobycha * (schet(T, k, VID) - b0) + (f ? 0 : CHEL.povorot * (udar(T, k, VID) - bb)) - Math.log(-Math.log(r())); }); },
  // Растяпа: видит два звена волны и каждый пятый ход делает наугад. Нижняя граница, придуман.
  rastyapa: (S, r) => { const m = hody(S), k = S.chej; if (r() < 0.2) return sluch(m, r); return luchshij(m, h => { const T = posle(S, h), zv = T.zv.slice(0, 2); if (T.itog === k && T.zv.length <= 2) return 1e4; let o = zhech(h) ? 2 : 0; for (const z of zv) o += z.chto === 'vzyal' ? 12 : z.chto === 'bej' && z.do === 2 - k ? 8 : z.chto === 'mimo' ? -10 : z.chto === 'svoj' ? 2 : 0; return o + (r() - 0.5) * 14; }); },
  naugad: (S, r) => sluch(hody(S), r),
  // Один приём без мыслей.
  polnaya: (S, r) => { const m = hody(S).filter(h => zhech(h) && h.id > 1); return m.length ? luchshij(m, h => S.pl[h.id].n + r() * 0.1) : sluch(hody(S), r); },
  yadrom: (S, r) => { const h = hody(S).filter(h => zhech(h) && h.id === S.chej - 1)[0]; return h || IGROKI.polnaya(S, r); },
  v_yadro: (S, r) => { const k = S.chej, v = 3 - k, m = hody(S), byl = ya(S, v).n; const b = luchshij(m, h => { const T = posle(S, h); return (byl - ya(T, v).n) * 10 + (T.itog === k ? 1e5 : 0); }); if (posle(S, b).itog === k || byl > ya(posle(S, b), v).n) return b; const p = m.filter(h => h.a != null && Z.kuda(S, S.pl[h.id], h.a)?.id === v - 1); return p.length ? luchshij(p, h => S.pl[h.id].n) : IGROKI.polnaya(S, r); },
  hvatat: (S, r) => luchshij(hody(S), h => { const T = posle(S, h); return (T.itog === S.chej ? 1e4 : 0) + T.zv.filter(z => z.chto === 'vzyal').length * 10 + (zhech(h) ? 1 : 0) + r() * 0.5; }),
  kopit: (S, r) => { const m = hody(S), p = m.filter(zhech).filter(h => S.pl[h.id].n >= 20 && h.id > 1); return p.length ? luchshij(p, h => S.pl[h.id].n) : sluch(m.filter(h => h.a != null).length ? m.filter(h => h.a != null) : m, r); },
  um0: S => um(S, 0), um016: S => um(S, 0.16), um03: S => um(S, 0.3), um06: S => um(S, 0.6), um1: S => um(S, 1),
};
const zerno = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Отыгрался — победитель до этого проигрывал: на десятую долю искр (otygral) или на две планеты (otygral_2_planety).
// Лидер — у кого больше жизни и искр вместе. Смена засчитана, когда перевес перешёл к другому и стал не меньше десятой доли всего.
function partiya(a, b, seed) { const S = novyj(K, seed, +SILA), r = zerno(seed * 31 + 7), kto = [0, a, b]; let lid = 0, smen = 0, yama = [0, 0, 0], plan = [0, 0, 0], vz = 0, yad = 0, zh = 0; 
  while (!S.itog && S.hod < 300) { const k = S.chej, h = IGROKI[kto[k]](S, r) || { mimo: true }; if (zhech(h)) { zh++; if (h.id < 2) yad++; } const zv = hoditi(S, h) || []; if (!vz && zv.some(z => z.chto === 'vzyal')) vz = k;
    const m = [0, 0, 0]; for (const d of S.pl) m[d.vlad] += d.n; const p = (m[1] - m[2]) / (m[1] + m[2] || 1); yama[1] = Math.max(yama[1], -p); yama[2] = Math.max(yama[2], p); { const q = [0, 0, 0]; for (const d of S.pl) if (d.id > 1) q[d.vlad]++; plan[1] = Math.max(plan[1], q[2] - q[1]); plan[2] = Math.max(plan[2], q[1] - q[2]); } if (Math.abs(p) >= 0.1) { const l = p > 0 ? 1 : 2; if (lid && l !== lid) smen++; lid = l; } }
  return { itog: S.itog, hod: S.hod, smen, vz, yad, zh, iz_yamy: yama[S.itog] >= 0.1, iz_minus2: plan[S.itog] >= 2 }; }
const VSE = ['strateg:strateg', 'novichok:novichok', 'strateg:novichok', 'strateg:um1', 'strateg:um06', 'novichok:um0', 'novichok:um016', 'novichok:um03', 'novichok:um06', 'novichok:um1', ...['polnaya', 'yadrom', 'v_yadro', 'hvatat', 'kopit', 'naugad'].flatMap(p => [`${p}:novichok`, `${p}:um06`, `${p}:strateg`])];
const med = m => m.sort((a, b) => a - b)[m.length >> 1];
for (const para of PARY ? PARY.split(',') : VSE) { const [a, b] = para.split(':'), P = [], t0 = Date.now();
  for (let i = 0; i < +N; i++) { const s = POLYA ? POLYA[i * 7 % POLYA.length] : 5000 + i * 97; const p = partiya(a, b, s), q = partiya(b, a, s); P.push({ ...p, a: p.itog === 1 }, { ...q, a: q.itog === 2 }); }
  const n = P.length, w = P.filter(p => p.a).length / n, sr = f => P.reduce((s, p) => s + f(p), 0) / n, z = P.filter(p => p.vz);
  console.log(JSON.stringify({ para, partij: n, pobed_pervogo: Math.round(w * 100), razbros: Math.round(196 * Math.sqrt(Math.max(w * (1 - w), 1 / n) / n)), hodov: med(P.map(p => p.hod)), smen_lidera: +sr(p => p.smen).toFixed(1), bez_smen: Math.round(100 * sr(p => p.smen === 0)), otygral: Math.round(100 * sr(p => p.iz_yamy)), otygral_2_planety: Math.round(100 * sr(p => p.iz_minus2)), nachal_vzyal: Math.round(100 * sr(p => p.itog === 1)), pervyj_zahvat: Math.round(100 * z.filter(p => p.vz === p.itog).length / (z.length || 1)), s_yadra: Math.round(100 * sr(p => p.yad / (p.zh || 1))), ne_konchil: P.filter(p => !p.itog).length, sek: Math.round((Date.now() - t0) / 1000) })); }
