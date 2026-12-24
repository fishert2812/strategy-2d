// «Мерка»: подстройка соперника для блока из 5 уровней. Числа — merka.json, разбор и прогон — design/neon_podstroika_dofamin.md.
// Игра меряет навык игрока th (Эло с поправкой «насколько было на грани»); сила соперника в партии — по кривой блока,
// а не по накопленной серии, поэтому серии побед не уносят соперника в «лютого». Бот не быстрее игрока: пауза от темпа игрока.
// Ходы делает natyag.shag (удар в лоб, жадность) с выключенным ускорением «собран».
import { bot } from './natyag.js?b=7272a4c';
const sig = x => 1 / (1 + Math.exp(-x)), lg = p => Math.log(p / (1 - p)), cl = (x, a, b) => Math.max(a, Math.min(b, x));
export const novoe = M => ({ th: M.th0, n: 0, temp: M.temp.start_s });
// Партия вне похода — переигровка звезды и ссылка «Побей моё время» (АРИЗ design/neon_svobodno/ariz_sila_pereigrovki_2212.md): сила соперника идёт
// по мере игрока, как в походе. Чью меру берёт партия: pohod — мера похода с телефона (neon_merka), gost — мера гостя (KLYUCH_VNE).
// Есть мера похода — партия её только читает (klyuch пуст): переигровка знакомого поля не сбивает поход. Меры похода нет — телефон ведёт меру гостя
// от vne.th0; первые vne.partij партий её шаг вверх шире в vne.shag_k раз: сильного гостя видно по первой победе, держать его на мягком сопернике незачем.
// Вниз шаг обычный, как в походе: одно поражение не возвращает гостю мягкого соперника.
export const KLYUCH_VNE = 'neon_merka_vne';
export const vne = (M, pohod, gost) => pohod ? { sost: pohod, klyuch: null } : { sost: gost || { ...novoe(M), th: M.vne.th0 }, klyuch: KLYUCH_VNE };
export const posleVne = (M, bylo, stalo) => ({ ...stalo, th: cl(bylo.th + (stalo.th > bylo.th && bylo.n < M.vne.partij ? M.vne.shag_k : 1) * (stalo.th - bylo.th), M.xMin, M.xMax) });
// Поражения подряд вне похода (АРИЗ design/neon_svobodno/ariz_schet_vne_2312.md): в походе их помнит место на карте, а у «Завтрашней звезды», переигровки
// и ссылки места нет. Счёт свой у каждого боя (kl): проиграл или сдался — на один больше, взял — забыт. Помним не больше SCHET_BOEV последних боёв.
export const KLYUCH_SCHET = 'neon_proigr_vne', SCHET_BOEV = 20;
export const klyuchVne = (kl, zavtra) => zavtra ? zavtra.k : kl;
export const proigrVne = (schet, kl) => schet && schet[kl] || 0;
export const posleSchet = (schet, kl, pobeda) => { const { [kl]: n = 0, ...o } = schet || {}; if (!pobeda) o[kl] = n + 1; return Object.fromEntries(Object.entries(o).slice(-SCHET_BOEV)); };
// Трудность узла st для уровня: vid — 'u' урок, 'p' обычный, 'c' с целью, 'b' босс.
// kl — ключ уровня блока («5.3», страж «с2»): трудность, замеренная роботами на авторском поле (izmerit_urovni.mjs → trudnost_ur), важнее трудности узла.
export const trudnost = (M, st, vid, kl) => { const u = kl && M.trudnost_ur ? M.trudnost_ur[kl] : null; return u != null ? cl(u, -M.bMaxUr, M.bMaxUr) * M.sz : cl(M.trudnost[st + vid] ?? M.trudnost[st + 'p'] ?? 0, -M.bMax, M.bMax) * M.sz; };
// Натяг соперника: uroven — 0..4 или 'boss', proigr — поражений на этом уровне подряд.
// Лестница походом (Роман 08.12: «должны усложняться чуть чуть с продвижением»): целевая доля побед ниже на spusk за каждый блок после первого,
// не больше max и не ниже min. blok — номер блока 1..15 (страж сектора q считается блоком 3q). L — merka.json или dirizher.json → lestnica.
export const blokNomer = blk => !blk ? 1 : blk.boss ? 3 * blk.boss : blk.blok;
export const vLestnice = (L, p, blok) => !L ? p : Math.max(Math.min(p, L.min), p - Math.min(L.max, L.spusk * Math.max(0, (blok || 1) - 1)));
export function natyag(M, th, uroven, b, proigr = 0, blok = 1) {
  const p = vLestnice(M.lestnica, uroven === 'boss' ? M.celBoss : M.cel[Math.max(0, Math.min(M.cel.length - 1, +uroven || 0))], blok);
  return cl(th - lg(p) - M.alfa * b - Math.min(M.myMax, M.myagche * proigr), M.xMin, M.xMax);
}
// Рычаги при натяге x: пауза бота (с), запас искр в его Ядре, доля ошибок. NJ — natyag.json (шкала ошибок).
export function rychagi(M, NJ, x, temp) {
  return { dumaet_s: temp * cl(Math.exp(-x / M.beta), M.rMin, M.rMax), zapas: Math.round(cl(M.gamma * x, M.zMin, M.zMax)), oshibka: bot(NJ, cl(0.3 * x, -0.8, 2), true).oshibka };
}
// Касание игрока: копим паузы между касаниями (длинные раздумья не считаем) — из них темп.
export function kas(M, S) { if (S.mkL != null) { const p = S.t - S.mkL; if (p > 0.05 && p <= M.temp.dlinnee_s) (S.mkP = S.mkP || []).push(p); } S.mkL = S.t; }
const mediana = a => { const b = a.slice().sort((x, y) => x - y), i = b.length >> 1; return b.length % 2 ? b[i] : (b[i - 1] + b[i]) / 2; };
// После партии: новая мера и темп. p — { pobeda, minDol, maxDol, x, b }.
export function posle(M, sost, p, S) {
  const pr = sig(sost.th - p.x - p.b), soft = p.pobeda ? 0.5 + 0.5 * cl((p.minDol - 0.3) / 0.3, 0, 1) : 0.5 * cl((p.maxDol - 0.4) / 0.25, 0, 1);
  const y = (1 - M.w) * (p.pobeda ? 1 : 0) + M.w * soft, K = Math.max(M.Kmin, M.K0 / Math.sqrt(1 + sost.n / M.n0));
  const n = { ...sost, n: sost.n + 1, th: cl(sost.th + cl(K * (y - pr), -M.D, M.D), M.xMin, M.xMax) };
  const P = S && S.mkP || []; if (P.length >= M.temp.min_kasanij) n.temp = cl((1 - M.temp.novoe) * sost.temp + M.temp.novoe * mediana(P), M.temp.ot, M.temp.do);
  return n;
}
;(globalThis.__sb || (globalThis.__sb = {}))['7272a4c'] = 1;
