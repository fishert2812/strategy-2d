// «Ставка» (svob.stavka, галочка sv_stavka, выключена; АРИЗ design/neon_svobodno/ariz_stavka_1812.md).
// Чужое Ядро берёт только видимая игла: залп, который держали до ширины porog_rb и уже. Веер и хвост оставляют Ядро не ниже min.
// Игла в чужое Ядро с планеты (не с Ядра) — ставка: весь залп долетел или погас, а Ядро стоит — планета-стрелок уходит хозяину Ядра
// с долей ostatok своих искр. Вдвоём снимок поля идёт другу через JSON: в S только числа и id. S.stavki = [[номер залпа, стрелок, Ядро]],
// номер залпа лежит в очереди (o.st) и в каждой его искре (w.st). Сторона не хранится: хозяин Ядра — тот, у кого оно сейчас.
import { pricel, bronya } from './sim.js?b=bb2c7c1';
import { polovina } from './um.js?b=bb2c7c1';
export const vkl = D => { const K = D.svob && D.svob.stavka; return K && K.vkl ? K : null; };
const igla = (K, rb) => rb != null && rb <= K.porog_rb;

// sim.js → poslat: залп встал в очередь (q — запись очереди, c — планета, куда придёт луч)
export function zalp(S, D, iz, q, c) { const K = vkl(D); if (!K || !igla(K, q.rb)) return; q.ig = 1;
  if (!c || c.tip !== 'hq' || !c.vlad || c.vlad === iz.vlad || iz.tip === 'hq') return; /* из своего Ядра — без ставки: бить из дома далеко, защитник успеет */
  q.st = S.stN = (S.stN || 0) + 1; (S.stavki || (S.stavki = [])).push([q.st, iz.id, c.id]); S.sob.push({ tip: 'stavka_on', dom: iz.id, v: c.id, vlad: iz.vlad }); }
// sim.js → svVyhod: искра несёт метку залпа
export const iskra = o => o.ig ? (o.st ? { ig: 1, st: o.st } : { ig: 1 }) : {};
// sim.js → prishel: удар в чужое Ядро не иглой — Ядро не ниже min (n0 — сколько было до удара)
export function zamok(D, w, c, n0, nol = 0) { const K = vkl(D); if (K && c.tip === 'hq' && c.n < nol + 1e-12 && !w.ig && (c.n < 0 || nol)) c.n = Math.max(c.n, Math.min(n0, K.min), nol); }
// sim.js → shag: залп-ставка кончился, а Ядро стоит — стрелок уходит хозяину Ядра
export function shag(S, D, zahvatit) { const K = vkl(D); if (!K || !S.stavki || !S.stavki.length || S.itog) return;
  for (let i = S.stavki.length - 1; i >= 0; i--) { const [k, iz, hq] = S.stavki[i]; if (S.voiny.some(w => w.st === k && !w.ubit) || S.doma.some(d => d.ochered.some(o => o.st === k))) continue;
    S.stavki.splice(i, 1); const a = S.doma[iz], h = S.doma[hq]; if (!a || !h || !h.vlad || !a.vlad || a.vlad === h.vlad) continue;
    const n = Math.floor(a.n * K.ostatok); S.sob.push({ tip: 'stavka', dom: a.id, v: h.id, vlad: h.vlad, byl: a.vlad }); zahvatit(S, D, a, h.vlad, 0); if (!S.itog) a.n = Math.max(a.n, n); } }

// Ум (um.js, natyag.js). Залп в чужое Ядро с планеты — иглой, только если хватает взять с запасом um.zapas (подмога-засада защитника);
// иначе веером: ранит до min и ничего не ставит. Вернёт точку залпа или null (обычный ход).
export function tochka(S, D, ist, c) { const K = vkl(D), d = ist[0]; if (!K || !d || c.tip !== 'hq' || !c.vlad || c.vlad === d.vlad || d.tip === 'hq') return null;
  const k = ist.reduce((s, x) => s + polovina(D, x), 0); if (k >= (Math.max(0, c.n) + K.um.zapas) * bronya(S, D, c)) return null;
  const q = pricel(S, D, d, c); return q ? { ...q, rb: D.svob.fokus.veer } : null; }
// Вес хода защиты: в моё Ядро летит или нацелена видимая игла — подмога туда отнимет у стрелка планету
export function ves(S, D, kto, c) { const K = vkl(D); if (!K || c.tip !== 'hq' || c.vlad !== kto) return 1; const T = S.teleg && S.teleg[3 - kto];
  return (S.stavki || []).some(e => e[2] === c.id) || T && T.cel === c.id && igla(K, T.rb) ? K.um.ves_zashch : 1; }
;(globalThis.__sb || (globalThis.__sb = {}))['bb2c7c1'] = 1;
