// Арены игры вдвоём (design/neon_vdvoem/areny_po_ariz.md; Роман 14.12: «над стратегий уровней поработать там до сих пор старые вещи», «бой так и будет линейным»).
// Арена = поле-фигура + закон поля + правило «Нить». Поле честное: каждая планета стоит с зеркальной копией или в самой середине.
// Хозяин выбирает арену партии и шлёт её ключ другу: оба считают одну партию. Числа — neon.json → areny. Чистые функции без экрана.
import { rng } from './sim.js';
// Порядок арен серии: все арены по одному разу в случайном порядке от semya, потом круг повторяется.
export function poryadok(n, semya) { const r = rng(semya >>> 0), p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; }
export const vybrat = (A, semya, raund) => { const p = poryadok(A.spisok.length, semya); return A.spisok[p[raund % p.length]]; };
export const najti = (A, k) => A && A.spisok.find(a => a.k === k) || null;
// Что арена даёт партии: закон, поле и список включённого (baza — то, что включено во «Вдвоём» всегда).
export function sobrat(A, ar, baza) { const vkl = Object.fromEntries(baza.map(k => [k, true])); for (const k of A.vid || []) vkl[k] = true; if (ar.zakon) vkl[ar.zakon] = true; if (ar.chervo) vkl.chervo = true; if (A.nit && !ar.bez_niti) vkl.nit = true;
  return { k: ar.k, zakon: ar.zakon || '', pole: ar.doma ? { doma: ar.doma, chervo: ar.chervo || null } : null, vkl }; }
// Честность поля: список нарушений (пустой — поле честное). Планета без зеркала стоит только в середине и ничья; хозяев на старте нет.
// С числами A (areny) и hq_y — ещё и теснота: планеты и их зеркала не ближе A.mezhdu друг к другу и A.mezhdu_hq к Ядру, не дальше A.kraj_x от оси.
export function chestno(ar, A = null, hq_y = 0) { const n = [], p = hq_y ? [[0, -hq_y], [0, hq_y]] : []; for (const [x, y, , , zerk] of ar.doma || []) { p.push([x, y]); if (zerk) p.push([-x, -y]); if (A && Math.abs(x) > A.kraj_x) n.push(`планета ${x},${y} за краем`); }
  if (A) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) < (hq_y && i < 2 ? A.mezhdu_hq : A.mezhdu)) n.push(`планеты ${p[i]} и ${p[j]} наезжают`); for (const [x, y, , , zerk, vlad = 0] of ar.doma || []) { if (vlad) n.push(`планета ${x},${y} с хозяином`); if (!zerk && (x || y)) n.push(`планета ${x},${y} без зеркала не в середине`); } return n; }
// Поле, где левая и правая половины равны: у каждой планеты (с зеркалами) есть такая же по виду и искрам на месте (−x, y). Только на таком поле «Ветер» честен для обоих.
export function rovnoe(ar) { const p = []; for (const [x, y, tip, n, zerk] of ar.doma || []) { p.push([x, y, tip, n]); if (zerk) p.push([-x, -y, tip, n]); } return p.every(a => p.some(b => Math.abs(b[0] + a[0]) < 0.01 && Math.abs(b[1] - a[1]) < 0.01 && b[2] === a[2] && b[3] === a[3])); }
