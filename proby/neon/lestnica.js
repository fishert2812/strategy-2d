// Лестница соперников «Неона»: ступень, щит, звание и причуда соперника. Числа и имена — neon.json (lestnica, soperniki).
// Победа — ступень вверх, поражение — на одну вниз (не в ноль). Три победы подряд дают щит: одно поражение не опускает.
const rnd = n => { let a = (n * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export function sopernik(L, spisok, st) { // выше последней ступени — «Бесконечная башня»: уровень высший, две случайные причуды
  if (st <= spisok.length) return { ...spisok[Math.max(1, st) - 1], st };
  const r = rnd(st), s = spisok.filter(x => Object.keys(x.p || {}).length), a = s[Math.floor(r() * s.length)], b = s[Math.floor(r() * s.length)];
  return { e: a.e, imya: (L.dalshe || 'Ступень') + ' ' + st, nrav: a.nrav + ' ' + b.nrav, zakon: a.zakon, ur: 99, p: { ...a.p, ...b.p }, st };
}
export const boss = (P, st, N) => !!P.put && st <= N && st % P.put.liga === 0; // последняя ступень лиги
export const zvanie = (L, st) => L.zvaniya[Math.min(L.zvaniya.length - 1, Math.floor((st - 1) / L.zvanie_kazhdye))];
export function posle(L, s, pobeda) { // s: { stupen, podryad, shchit, rekord } → новое состояние и что случилось
  const n = { ...s }; let chto;
  if (pobeda) { n.stupen++; n.podryad++; chto = 'vverh'; if (!n.shchit && n.podryad >= L.shchit_pobed) { n.shchit = true; n.podryad = 0; chto = 'vverh_shchit'; } }
  else { n.podryad = 0; if (n.shchit) { n.shchit = false; chto = 'shchit_spas'; } else if (n.stupen > 1 && L.pol && (n.stupen - 1) % L.zvanie_kazhdye === 0) chto = 'pol'; else if (n.stupen > 1) { n.stupen--; chto = 'vniz'; } else chto = 'dno'; } // pol: ниже начала своей лиги не падаешь
  n.rekord = Math.max(n.rekord || 1, n.stupen); return { sost: n, chto };
}
export function nastroit(P, s) { // причуда — это числа бота и стороны соперника; вернёт уровень бота
  const p = s.p || {}, B = P.bot, M = P.lestnica && P.lestnica.myagko, ur = Math.max(0, Math.min(B.dumaet_s.length - 1, s.ur + (M && s.st <= M.do ? M.sdvig : 0)));
  if (p.dumaet_k) B.dumaet_s = B.dumaet_s.map(x => x * p.dumaet_k);
  if (p.oshibka != null) B.oshibka = B.oshibka.map(() => p.oshibka);
  if (p.pervyj_s) B.pervyj_hod_s = p.pervyj_s; if (p.zapas) B.zapas = p.zapas;
  P.sop = { skorost: p.skorost || 1, hq_rost: p.hq_rost || 1, start: (p.start || 0) + (s.boss && P.put ? P.put.boss.start : 0), pushka: p.pushka || 0 };
  return ur;
}
// Своя аномалия: закон, который соперник приносит на партию (или null). g — галочки, golosa — пальцы: закон с 👎 не приносит.
export const stol = (D, g, golosa, s) => g.stol && g.put && g.lestnica && s && s.zakon && s.st >= D.stol.s && !(golosa[s.zakon] < 0) && D.opyty.some(o => o.zakon && o.k === s.zakon) ? s.zakon : null;
export function hozyain(P, zk, vlad = 2) { const h = P.stol && P.stol.hozyain[zk]; if (h && P[zk]) Object.assign(P[zk], P.stol.chisla && P.stol.chisla[zk], { tolko: vlad }); return h || ''; } // перекос в пользу хозяина: закон работает только на его стороне
// Вызов дня: по номеру дня одна и та же система и расклад у всех. Вернёт { den, stupen, semya }.
export function vyzov(V, den) { const r = rnd(den * 7 + 13); return { den, stupen: V.ot + Math.floor(r() * (V.do - V.ot + 1)), semya: V.semya + den }; }
