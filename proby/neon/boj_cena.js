// Режим боя «Цена и Осада» (галочка cena, числа neon.json → cena_osada; разбор design/neon_rezhimy/rezhimy.md А3.1).
// Всё действует только при D.cena_osada: без раздела zhest просто зовёт f, вес искры 1, бот не ждёт — игра прежняя.
const yadro = (S, kto) => S.doma.find(d => d.tip === 'hq' && d.vlad === kto);
// Цена жеста стороны kto сейчас: cena + shtraf × (её оплаченные жесты за последние okno_s с). Время оплат хранит само Ядро (hq.cz): так их видит и повёрнутое поле друга.
export function cenaZhesta(S, D, kto) { const C = D.cena_osada; if (!C) return 0; const hq = yadro(S, kto); let n = 0; for (const t of hq && hq.cz || []) if (t > S.t - C.okno_s) n++; return C.cena + C.shtraf * n; }
export const mozhet = (S, D, kto) => { if (!D.cena_osada) return true; const hq = yadro(S, kto); return !!hq && hq.n >= cenaZhesta(S, D, kto); }; // в Ядре хватает искр на цену
// Жест: f шлёт отряды (один или много poslat) и отдаёт число искр. Цена снимается с Ядра до расчёта отряда (шлёт из Ядра — отряд берёт половину остатка).
// В Ядре меньше цены — жест не идёт. Отряда нет — цена возвращается, окно не растёт.
export function zhest(S, D, kto, f) {
  if (!D.cena_osada) return f();
  const hq = yadro(S, kto), n = cenaZhesta(S, D, kto); if (!hq || hq.n < n) return 0;
  const bylo = hq.n; hq.n -= n; const k = f();
  if (!k) { hq.n = bylo; return k; }
  hq.cz = (hq.cz || []).filter(t => t > S.t - D.cena_osada.okno_s).concat(S.t); S.sob.push({ tip: 'cena', dom: hq.id, vlad: kto, n }); return k;
}
// «Осада»: вес искры по пройденному пути (клетки): max(min, 1 − shag × max(0, путь − d0)). Идёт в удар (sim.js → vesVoina) и в сшибку.
export const vesPuti = (D, put) => { const O = D.cena_osada && D.cena_osada.ostyv; return O ? Math.max(O.min, 1 - O.shag * Math.max(0, put - O.d0)) : 1; };
export const vesStorony = (D, ws) => ws.reduce((q, w) => q + vesPuti(D, w.put || 0), 0); // сила стороны в сшибке — сумма весов (её зовут и «Рубежи»)
// Исход сшибки в весах: побеждает большая сумма, уцелевших √(a² − b²) весов, в искрах — по среднему весу победителя.
export function ishodSshibki(D, A, B) {
  const a = vesStorony(D, A), b = vesStorony(D, B), pob = a > b + 1e-9 ? 1 : b > a + 1e-9 ? 2 : 0; if (!pob) return { pob, k: 0 };
  const my = pob === 1 ? A : B, s = pob === 1 ? a : b; return { pob, k: Math.min(my.length, Math.round(Math.sqrt(Math.abs(a * a - b * b)) / (s / my.length))) };
}
// Компьютер под ценой: отряд не меньше bot_min искр; ждёт, пока цена жеста не станет bot_zhdet.
export const botNado = (D, nado) => D.cena_osada ? Math.max(nado, D.cena_osada.bot_min) : nado;
export const botZhdet = (S, D, kto) => !!D.cena_osada && cenaZhesta(S, D, kto) > D.cena_osada.bot_zhdet;
// Вид: кольцо окна на ободе Ядра m (кольцо такта планеты). Видно, пока следующий жест дороже базовой цены: больше и ярче с ценой, гаснет к концу окна.
// derzhit — палец держит свою планету: кольцо видно и при базовой цене, игрок видит цену до жеста.
export function vidOkna(m, S, D, d, r, cvet, derzhit) {
  const C = D.cena_osada, V = C.vid, n = cenaZhesta(S, D, d.vlad) - C.cena, ost = Math.max(0, 1 - (S.t - Math.max(-99, ...(d.cz || []))) / C.okno_s);
  m.visible = n > 0 && ost > 0 || derzhit; if (!m.visible) return;
  m.position.set(d.x, d.y, 0); m.scale.setScalar(r * (V.razmer + V.za_shag * n)); m.material.color.copy(cvet); m.material.opacity = Math.min(1, derzhit ? V.derzhit + V.yarche * n : (V.yarko + V.yarche * n) * ost);
}
// Вид «Остывание»: тепло искры 0…1 по весу пути (1 — свежая у своей планеты, 0 — остыла до ostyv.min). main.js красит искру: белее и ярче, пока тёплая.
export const teplo = (D, put) => { const O = D.cena_osada.ostyv; return Math.max(0, Math.min(1, (vesPuti(D, put) - O.min) / (1 - O.min))); };
// Вид «Голос цены»: щелчки при касании своей планеты — n щелчков (не больше max), каждый ниже прошлого в nizhe раз; в Ядре меньше цены — один глухой net.
export const zvukCeny = (D, n, est = true) => { const V = D.cena_osada.vid.zvuk; if (!est) return [{ f0: V.net[0], f1: V.net[1], dl: V.net[2], t: 0, net: true }]; return Array.from({ length: Math.min(V.max, Math.max(1, n)) }, (_, i) => ({ f0: V.f0 * V.nizhe ** i, f1: V.f1 * V.nizhe ** i, dl: 0.05, t: i * V.tik_s })); };
