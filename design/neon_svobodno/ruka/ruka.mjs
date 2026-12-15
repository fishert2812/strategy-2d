// Замер «рука с дрожью»: сколько искр залпа приходит в цель у человека, а не у робота с точным прицелом.
// ZA=1 — палец можно вести за цель (жест не короче g даже к ближней цели); без ZA палец останавливается на цели.
// node ruka.mjs [полей=60] — печатает таблицу: длина жеста × время удержания → доля искр в цели.
// Рука: палец стоит в g пикселях от своей планеты в сторону цели, дрожь пальца σ = drozh px (угол ошибки atan(σ/g)),
// при отрыве палец съезжает на otryv px (если держал меньше замка stoit_s — сдвиг идёт в выстрел, иначе его убирает «Замок»).
// Ширина залпа — фокус игры (svob.fokus) за время удержания. Доля искр — по 41 лучу веера через luch() самой игры.
import { novayaPartiya, luch, rng, vidno } from '../../../proby/neon/svobodno/sim.js';
import { konfig } from '../zamer/zamer.mjs';
const P = konfig('svob'), F = P.svob.fokus, Z = P.svob.zamok, PX = 390 / P.pole.shir, N = +(process.argv[2] || 60);
const drozh = +(process.env.DROZH || 5), otryv = +(process.env.OTRYV || 12); // px, iPhone: дрожь пальца 3–6 px, съезд при отрыве 8–15 px (наше, по опыту тач-игр)
const fok = h => F.veer + (F.igla - F.veer) * Math.min(1, h / F.s);
const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
function dolya(S, d, c, ang, w) { const n = 41; let pop = 0; const L = Math.hypot(c.x - d.x, c.y - d.y), u0 = Math.atan2(c.y - d.y, c.x - d.x) + ang;
  for (let j = 0; j < n; j++) { const ug = w * (2 * j / (n - 1) - 1), a = u0 + Math.atan(ug); if (luch(S, P, d, d.x + Math.cos(a) * L, d.y + Math.sin(a) * L).dom === c.id) pop++; } return pop / n; }
const G = [60, 120, 200], H = [0.1, 0.3, 0.5, 0.8, 1.2], tab = {}, r = rng(7); let pary = 0;
for (let f = 0; f < N; f++) { const S = novayaPartiya(P, 900 + f); S.botT = 1e12; const moi = S.doma.filter(d => d.vlad === 1);
  for (const d of moi) for (const c of S.doma) { if (c.vlad === 1 || !vidno(S, P, d, c)) continue; const L = Math.hypot(c.x - d.x, c.y - d.y); if (luch(S, P, d, c.x, c.y, c.id).dom !== c.id) continue; pary++; const dal = L > 6 ? 'дальняя' : 'ближняя';
    for (const g of G) for (const h of H) { let s = 0; const k = 6; for (let i = 0; i < k; i++) { let off = gauss(r) * drozh; if (h < Z.stoit_s) off += gauss(r) * otryv; s += dolya(S, d, c, Math.atan(off / (process.env.ZA ? g : Math.min(g, L * PX))), fok(h)); } const kl = dal + ' ' + g + ' ' + h; tab[kl] = tab[kl] || [0, 0]; tab[kl][0] += s / k; tab[kl][1]++; } } }
console.log(`полей ${N}, пар «своя → чужая с прямым путём» ${pary}; дрожь ${drozh} px, съезд при отрыве ${otryv} px; фокус ${F.veer} → ${F.igla} за ${F.s} с; замок с ${Z.stoit_s} с`);
for (const dal of ['ближняя', 'дальняя']) { console.log(`\n${dal} цель (${dal === 'ближняя' ? '≤' : '>'} 6 клеток): доля искр в цели, %`); console.log('жест px \\ держит с  ' + H.map(h => String(h).padStart(6)).join(''));
  for (const g of G) console.log(String(g).padStart(8) + '            ' + H.map(h => { const q = tab[dal + ' ' + g + ' ' + h]; return String(q ? Math.round(q[0] / q[1] * 100) : '—').padStart(6); }).join('')); }
