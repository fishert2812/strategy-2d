// zhdet.js — начатый бой режима ждёт: ушёл домой, свернул или закрыл игру — вернулся в тот же миг боя (АРИЗ design/neon_dom/ariz_rezhim_zhdet_2312.md).
// Пишет пауза, стирает конец боя и «Заново». На каждый режим один бой; бой по готовому полю (seed, случайный бой) — рядом, отдельно.
// Правила и числа (K, Z) в запись не идут: берутся свежие. Они изменились — старый бой не открываем, он был по другим правилам.
import { rng } from './boj.js';

const kluch = 'neon_rezhimy_boj', NE = ['K', 'Z', 'r', 'sob'];
const vse = () => { try { return JSON.parse(localStorage.getItem(kluch)) || {}; } catch { return {}; } }, slozhit = o => { try { localStorage.setItem(kluch, JSON.stringify(o)); return true; } catch { return false; } };
const mesto = (k, seed) => seed ? k + '#' : k;
export const podpis = (...chto) => { let h = 2166136261; for (const c of JSON.stringify(chto, (k, v) => k === 'napomnit' ? undefined : v) /* «napomnit» — только слова: с ним подпись стала бы новой, и начатая партия прежней версии пропала бы (проверка 31.12) */) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36); };

// Партия → строка. Внутри боя бывают ссылки на планету («рука соперника идёт к этой»): пишем номер, чтобы после чтения это была та же планета, а не её копия.
export const upakovat = S => JSON.stringify(S, function (i, v) { if (this === S && NE.includes(i)) return undefined; return v && typeof v === 'object' && this !== S.pl && S.pl.includes(v) ? { planeta: v.id } : v; });
// Строка → партия поверх новой S: чего в записи нет, остаётся новым.
export function raspakovat(S, t) {
  const o = JSON.parse(t), pl = o.pl, idti = q => { for (const i in q) { const v = q[i]; if (!v || typeof v !== 'object') continue; if (v.planeta != null) q[i] = pl[v.planeta]; else idti(v); } };
  idti(o); Object.assign(S, o); S.sob = []; S.r = rng((S.nomer || S.hod || 1) * 7919 + Math.round((S.t || 0) * 1000)); return S;
}

export const zapisat = (k, seed, z) => slozhit({ ...vse(), [mesto(k, seed)]: { ...z, seed } });
export const steret = (k, seed) => { const o = vse(); if (o[mesto(k, seed)]) { delete o[mesto(k, seed)]; slozhit(o); } };
export const dostat = (k, seed, p) => { const z = vse()[mesto(k, seed)]; return z && z.p === p && z.seed === seed && typeof z.S === 'string' ? z : null; };
