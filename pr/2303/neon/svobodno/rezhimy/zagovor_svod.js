// «Заговор», своды правил: что остаётся в захваченной, как растут планеты, чем платит Ядро. Числа — rezhimy.json → zagovor.svody, действующий — zagovor.svod.
// «Перекраска»: искры взятой планеты не гибнут, а меняют цвет — число то же, хозяин новый; волна теряет столько же и летит дальше.
// «Живое Ядро»: смотрит и стреляет, как планета, но платит своей жизнью (zalp); волна в своё Ядро её возвращает.
// Разбор и замеры — design/rezhimy_2212/ariz_zagovor_pravila_2312.md. Проверка — test_svob_zagovor_svod.mjs
export function primenit(K, imya) { const Z = K.zagovor, s = Z.svody[imya]; if (s) Object.assign(Z, s, { um: { ...Z.um, ...s.um }, svodImya: imya }); else Z.svodImya = null; return K; }
export const est = S => !!S.K.zagovor.svodImya;
// Сколько искр вылетит. Дома у планеты всегда остаются doma, Ядро отдаёт ровно zalp и только пока жизни больше.
export const vylet = (S, d) => { const Z = S.K.zagovor; return d.tip === 'hq' ? (d.n > Z.zalp ? Z.zalp : 0) : Math.max(0, d.n - Z.doma); };

// Звенья те же, что у прежней волны (zagovor.js), и ещё: ostat — сколько осталось в планете, из которой вылетело, dom — сколько искр во взятой.
// Закон для всех игр: свои искры не исчезают. Потолка у Ядра нет, мимо планет волна не улетает.
export function volna(S, kto, id, glub, kuda) { const Z = S.K.zagovor, zv = [], gorel = new Set([id]); let d = S.pl[id], k = vylet(S, d); d.n -= k;
  while (k > 0) { const c = kuda(S, d); if (!c) { d.n += k; const p = zv[zv.length - 1]; if (p && p.chto === 'vzyal') p.dom = d.n; break; } /* лететь некуда — вся волна остаётся здесь: свои искры не пропадают */
    const z = { ot: d.id, do: c.id, k, a: d.a, ostat: d.n }; zv.push(z); if (zv.length > glub) { z.chto = 'bej'; break; }
    if (c.vlad === kto) { if (c.tip === 'hq') { c.n += k; z.chto = 'yadro_svoe'; break; }
      const vse = c.n + k; if (gorel.has(c.id) || vse <= Z.doma) { c.n = vse; z.chto = 'gorela'; break; }
      c.n = Z.doma; k = vse - c.n; gorel.add(c.id); z.chto = 'svoj'; z.ost = k; d = c; continue; }
    if (c.tip === 'hq') { if (k < c.n) { c.n -= k; z.chto = 'bej'; z.ost = c.n; } else { c.n = 0; z.chto = 'pobeda'; S.itog = kto; } break; }
    if (k <= c.n) { c.n -= k; z.chto = 'bej'; z.ost = c.n; break; }
    k -= c.n; z.byl = c.vlad; c.vlad = kto; { const m = Math.min(k, Math.max(0, Z.doma - c.n)); c.n += m; k -= m; } /* взятая не бывает пустой: недостающее до doma оставляет волна */ z.chto = 'vzyal'; z.ost = k; z.dom = c.n; gorel.add(c.id); d = c; }
  return zv; }

// Каждая планета растёт сама: больше планет — больше искр. Предела нет.
export function rost(S) { const Z = S.K.zagovor; for (const d of S.pl) if (d.vlad && d.tip !== 'hq') d.n += Z.dohod; }
// Ходить нечем: планет нет, а в Ядре только неприкосновенный остаток.
export const bezHoda = (S, kto) => !S.pl.some(d => d.vlad === kto && (d.tip !== 'hq' || vylet(S, d) > 0));
// Начальный взгляд Ядра — на ближнюю свою планету, у соперника зеркально.
export function vzglyadYader(S, videnie) { const [a, b] = S.pl, v = videnie(S, a).filter(d => d.vlad === 1).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (!v) return false; a.a = Math.atan2(v.y - a.y, v.x - a.x); b.a = a.a + Math.PI; return true; }
// Видит ли Ядро чужое Ядро хоть под каким-то углом. Такое поле не годится: дуэль двух Ядер в упор решила бы партию без планет. Середину закрывает пара серых (seredina — их отступ от оси).
export function pryamo(S, kuda) { const [a, b] = S.pl, L = b.y - a.y; for (let i = -20; i <= 20; i++) if (kuda(S, a, Math.atan2(L, i / 20 * b.r * 1.05)) === b) return true; return false; }
;(globalThis.__sb || (globalThis.__sb = {}))['43bc2b8'] = 1;
