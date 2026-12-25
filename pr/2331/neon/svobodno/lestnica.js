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
  P.sop = { skorost: Math.min(p.skorost || 1, P.soperniki && P.soperniki.skorost_do || 9), hq_rost: p.hq_rost || 1, start: (p.start || 0) + (s.boss && P.put ? P.put.boss.start : 0), pushka: p.pushka || 0 };
  return ur;
}
// Своя аномалия: закон, который соперник приносит на партию (или null). g — галочки, golosa — пальцы: закон с 👎 не приносит.
// Сектор: po узлов подряд с одной погодой (законом) и своим способом роста поля. Узел на месте osobyj.mesto — особый, со своим законом. Вернёт { n, mesto, imya, zakon, rost, e } или null за последним сектором.
export function sektor(Sk, st) { const i = Math.floor((st - 1) / Sk.po), s = Sk.spisok[i]; if (!s || st < 1) return null; const mesto = (st - 1) % Sk.po + 1, os = Sk.osobyj && s.zakon && mesto === Sk.osobyj.mesto; return { n: i + 1, mesto, imya: s.imya, e: s.e, zakon: os ? Sk.osobyj.zakon : s.zakon || null, rost: s.rost || null }; }
// Способ роста поля в партии: P.rost = 'sshibka' | 'zhar' | 'pochka' | 'posev'; сектор без роста — рождения нет; способ со снятой галочкой заменяется звездой из сшибки.
// После узла 30 сеть учится на игроке (Ш8, вторая часть; галочка uchitsya): узел берёт закон пройденного сектора, и чаще тот, где игрок чаще гас.
// uch: { закон: [партий, поражений] }; вес закона — доля поражений с запасом (p + 1) / (i + 2), выбор постоянен для узла при тех же весах. Вернёт сектор с uchitsya: true.
export function sektorDalshe(Sk, st, uch) { if (st <= Sk.po * Sk.spisok.length) return null; const s = Sk.spisok.filter(x => x.zakon), v = s.map(x => { const [i, p] = uch[x.zakon] || [0, 0]; return (p + 1) / (i + 2); });
  let a = rnd(st * 31 + 7)() * v.reduce((x, y) => x + y, 0), j = 0; while (j < s.length - 1 && (a -= v[j]) > 0) j++; return { n: Sk.spisok.indexOf(s[j]) + 1, mesto: 0, imya: s[j].imya, e: s[j].e, zakon: s[j].zakon, rost: s[j].rost || null, uchitsya: true }; }
export const uchest = (uch, zk, pobeda) => { const [i, p] = uch[zk] || [0, 0]; return { ...uch, [zk]: [i + 1, p + (pobeda ? 0 : 1)] }; }; // партия с законом zk: +1 партия, поражение +1
export function rostSektora(P, sek) { if (!sek) return P.rost = 'sshibka'; if (!sek.rost) { delete P.rozhd; return P.rost = null; } return P.rost = sek.rost !== 'sshibka' && !P[sek.rost] ? 'sshibka' : sek.rost; }
export const stol = (D, g, golosa, s, uch) => { if (!(g.stol && g.put && s)) return null; /* закон сектора не зависит от галочки «30 узлов»: поход (put) сам держит ступени (opyty.js), а с выключенной вручную lestnica все партии похода шли без закона (логи Романа 13.12: 159 партий) */ const sk = g.sektora && D.sektora && (sektor(D.sektora, s.st) || g.uchitsya && D.uchitsya && sektorDalshe(D.sektora, s.st, uch || {})), zk = sk ? sk.zakon : s.st >= D.stol.s ? s.zakon : null; return zk && !(golosa[zk] < 0) && D.opyty.some(o => o.zakon && o.k === zk) ? zk : null; };
export function hozyain(P, zk, vlad = 2) { const h = P.stol && P.stol.hozyain[zk]; if (h && P[zk]) Object.assign(P[zk], P.stol.chisla && P.stol.chisla[zk], { tolko: vlad }); return h || ''; } // перекос в пользу хозяина: закон работает только на его стороне
// Вызов дня: по номеру дня одна и та же система и расклад у всех. Вернёт { den, stupen, semya }.
export function vyzov(V, den) { const r = rnd(den * 7 + 13); return { den, stupen: V.ot + Math.floor(r() * (V.do - V.ot + 1)), semya: V.semya + den }; }
// Червоточина появляется не с первого узла: сначала игрок учится простому полю (числа — neon.json, chervo).
// Узлы-уроки (галочка uroki): на узлах 1–3 поле построено нарочно и учит без текста — жест, сшибка, Ядро. P.urok читает sim.js.
export function urokUzla(P, st) { const u = P.uroki && P.uroki.uzly[st]; if (u) P.urok = u; else delete P.urok; return !!u; }
export function chervoUzla(P, st) { if (P.chervo && st < P.chervo.s_uzla) delete P.chervo; return !!P.chervo; }
// Звёзды за узел (числа zvezdy): 1 — зажёг узел; +1 — не отдал сопернику ни одной своей планеты; +1 — успел быстрее нормы сектора.
// Силы не дают: только повод переиграть узел лучше. Вернёт { n, bez_poter, bystro, norma }.
export function zvezdy(Z, sek, t, poteryano) { const norma = Z.norma_s[Math.max(0, (sek || 1) - 1)] ?? Z.norma_s[0], bez_poter = !poteryano, bystro = t <= norma;
  return { n: 1 + (bez_poter ? 1 : 0) + (bystro ? 1 : 0), bez_poter, bystro, norma }; }
export const zvStroka = n => '★'.repeat(n) + '☆'.repeat(3 - n);
// Цель узла (числа uspej и derzhis, места — sektora.spisok[].uspej / .derzhis). «Успей»: прорыв открыт t_s секунд, зажги n планет — победа, не успел — поражение.
// «Продержись»: в Ядре соперника в k раз больше, твоё Ядро цело t_s секунд — победа.
// Ядро соперника по-прежнему даёт победу. На других узлах цели нет.
export function celUzla(P, Sk, st) { const s = Sk && Sk.spisok[Math.floor((st - 1) / Sk.po)], mesto = (st - 1) % (Sk ? Sk.po : 1) + 1;
  delete P.cel; if (!s) return null; for (const tip of ['uspej', 'derzhis']) { if (!P[tip] || !s[tip] || !s[tip].mesta.includes(mesto)) continue; const { mesta, ...u } = s[tip], { _, ...o } = P[tip]; return P.cel = { tip, ...o, ...u }; } return null; } // P.cel — цель этой партии, её и читает sim.js
;(globalThis.__sb || (globalThis.__sb = {}))['19a45d2'] = 1;
