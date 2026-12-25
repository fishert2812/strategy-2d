// Уровни блоков (тред «Спроектировать уровни блоков», 05.12): у каждого из 75 уровней и 5 стражей своё постоянное поле,
// закон-приправа и цель. Данные — urovni.json (собирает design/neon_urovni/sobrat.py), разбор — design/neon_urovni.md.
// Поле — список планет как у узлов-уроков: [x, y, тип, гарнизон, зеркально, хозяин]. Механику игры уровни не меняют: только поле, закон из тех, что есть, и цель.
export function uroven(U, blk, v) { // blk — состояние блока (blok.js): { blok, uroven, boss }; v — вариант поля конструктора (myagkij | rovnyj | tugoj), без него — тот, что развёрнут в U
  if (!U || !U.bloki || !blk) return null; const var_ = s => s && v && s.varianty && s.varianty[v] ? { ...s, ...s.varianty[v], konstr: true } : s;
  if (blk.boss) { const s = var_(U.strazhi && U.strazhi[blk.boss - 1] || null); if (s && s.strazh && blk.faza) return { ...s, norma_s: s.norma2_s || s.norma_s }; /* вторая жизнь стража (strazhi.js) — то же поле, норма времени своя */ return s && blk.faza && s.doma2 ? { ...s, doma: s.doma2, norma_s: s.norma2_s || s.norma_s, ...('sv2' in s ? { sv: s.sv2 } : {}) } : s; } // sv2 — камни и порталы второго поля (свободный выстрел) // второе поле стража: он отступил, Ядро и закон те же
  const b = U.bloki[blk.blok - 1]; return var_(b && b.urovni[blk.uroven] || null);
}
// Файл конструктора (urovni_k.json: у уровня varianty и pasport) → тот же вид, что urovni.json: doma и doma2 варианта v лежат прямо в уровне. Все, кто читает u.doma (партия, малое поле в звезде), работают как раньше.
export function razvernut(U, v = 'rovnyj') { const r = s => s.varianty && s.varianty[v] ? { ...s, ...s.varianty[v], konstr: true } : s; return !U || !U.bloki ? U : { ...U, bloki: U.bloki.map(b => ({ ...b, urovni: b.urovni.map(r) })), strazhi: (U.strazhi || []).map(r) }; }
// Числа партии под уровень: поле, закон-приправа (dop) и цель.
// D — исходные числа (neon.json), P — числа партии после primenit. Погода сектора остаётся своей: её выбирает stol() в lestnica.js.
export function vUroven(P, D, U, u, blk, zapas = 0) {
  if (!u) return P;
  if (u.doma) P.ur = { doma: u.doma, chervo: u.chervo || null }; else delete P.ur;
  { const Uc = P.svob && P.svob.bot && P.svob.bot.uchenik; if (Uc && blk && !blk.boss && blk.blok <= Uc.blok_do) P.uchenik = Uc.zhdet_s; else delete P.uchenik; if (P.uchenik != null && Uc.pristrel) P.pristrel = Uc.pristrel; else delete P.pristrel; } // «Соперник учится у тебя»: на уроках блоков до blok_do соперник не целит в Ядро игрока, пока игрок сам не ударил в его Ядро (natyag.js → shag)
  const P17 = P.svob && P.svob.pravila17, net17 = k => !!(P17 && P17.dop && P17.dop[k]) && !(blk && P17.dop[k].includes(klyuch(blk))); // «Правила 17 декабря»: правила стражей и законы dop, которых тогда не было, молчат; поля прежние
  if (u.strazh && !P17) { const Ob = P.svob && P.svob.strazh_obratno; P.strazh = { ...u.strazh, faza: blk && blk.faza || 0, obratno: u.strazh.obratno && Ob && Ob.vkl ? Ob : null }; } else delete P.strazh; // правило стража и его вторая жизнь (strazhi.js)
  if ('sv' in u) P.svUr = u.sv; else delete P.svUr; // свободный выстрел: камни и порталы уровня ставит автор (sv, design/neon_svobodno/polya/polya.md); sv: null — поле чистое
  for (const k of u.dop || []) if (k !== 'popkorn' && !net17(k) && D[k] && !P[k]) P[k] = JSON.parse(JSON.stringify(D[k]));
  if (u.obmen && P.obmen) P.obmen = { ...P.obmen, ...u.obmen }; // свой порог обмена у боя (страж 3, design/neon_svobodno/ariz_strazh3_2212.md): числа закона те же по именам, что neon.json → obmen; метки на полосе сил читают их же
  for (const k of [].concat(u.zakon || [])) if (P.svob && P.svob[k] && !P.svob.pravila17 /* «Правила 17 декабря»: закона, которого тогда не было, нет и в уровне */) P.svob[k] = { ...P.svob[k], vkl: true }; // закон боя (design/neon_svobodno/ariz_urovni_metodika_1812.md): бой включает у себя один закон «Свободного выстрела» из выключенных (ryad, poroh…) — поле построено под него; P — копия чисел партии, в следующую партию и вдвоём закон не уходит
  if ('cel' in u) { delete P.cel; const c = u.cel; if (c && P[c.tip]) { const { _, ...o } = P[c.tip]; P.cel = { ...o, ...c }; if (c.tip === 'uspej' && blk && U.uspej_myagche) P.cel.n = Math.max(U.uspej_myagche.min, c.n - Math.floor((blk.proigr || 0) / U.uspej_myagche.kazhdye)); } } // «Успей»: после каждых двух поражений подряд — на планету меньше
  if (u.konstr && P.sop) P.sop = { ...P.sop, hq_rost: 1, ...(u.pasport && u.pasport.prep ? { pushka: 0 } : {}) }; // поле задаёт конструктор: причуды «быстрое Ядро» и «Пушка с начала» тут не действуют — Пушки на пути ставит сам конструктор (pasport.prep, tehdok.md 4.5)
  if (P.krivaya && blk) { const q = start(P.krivaya, blk, P.cel && P.cel.tip === 'derzhis', zapas); P.doma.hq.start = q.svoj; P.sop = { ...P.sop, start: q.sop - q.svoj, hq_rost: rostSop(P.krivaya, (P.sop && P.sop.hq_rost) || 1, q.rost) }; if (P.cel && P.cel.tip === 'derzhis') P.cel.k = 1; } // кривая силы: старт Ядер задаёт место уровня, а не причуда и не множитель цели (sim.js: Ядро соперника = doma.hq.start + sop.start)
  return P;
}
// Кривая силы (neon.json → krivaya, tehdok.md 4.4): старт своего Ядра и Ядра соперника на месте blk. derzhis — цель уровня «Продержись»; zapas — запас «Мерки», в счёт идёт не больше ±zapas_max.
export function start(K, blk, derzhis = false, zapas = 0) { const q = blk.boss || Math.ceil(blk.blok / 3), baza = K.baza[q - 1], k = blk.boss ? K.boss[q - 1] : derzhis ? K.boss[q - 1] + K.derzhis : K.ur[blk.uroven] + ((blk.blok - 1) % 3) * K.v_bloke + (q - 1) * K.v_sektore;
  const vid = Math.max(-K.zapas_max, Math.min(K.zapas_max, zapas || 0)), R = K.rost; // vid — видимая часть запаса; остаток запаса уходит в невидимый рычаг: рост Ядра соперника
  return { svoj: baza, k, sop: Math.max(K.min, Math.round(baza * k) + vid), rost: R ? Math.max(R.min, Math.min(R.max, 1 + R.k * ((zapas || 0) - vid))) : 1 }; }
// Рост Ядра соперника: причуда × рычаг, но рычаг не поднимает рост выше причуды и выше rost.max (быстрое Ядро с рычагом вместе — стена).
export const rostSop = (K, prichuda, rychag) => K.rost ? Math.max(K.rost.min, Math.min(Math.max(K.rost.max, prichuda), prichuda * rychag)) : prichuda;
// Имя и прикол уровня для экранов: «Блок 4 · Островки».
export const imya = (U, blk) => { const u = uroven(U, blk); return u ? { imya: u.imya, prikol: u.prikol } : null; };
// Звёзды уровня (design/neon_urovni.md, раздел 5, Роман 05.12: «оценки за каждый уровень а потом среднее выводить… 2,33 звезды»):
// ключ уровня «4.2» (страж — «с1»), норма третьей звезды — norma_s уровня; блок — среднее лучших звёзд пяти уровней, один знак.
export const klyuch = blk => blk.boss ? 'с' + blk.boss : blk.blok + '.' + (blk.uroven + 1);
export const normaZvezd = (Z, u) => u && u.norma_s ? { ...Z, norma_s: [u.norma_s] } : Z;
export const srednyaya = (zv, blok) => Math.round([1, 2, 3, 4, 5].reduce((s, j) => s + (zv[blok + '.' + j] || 0), 0) / 5 * 10) / 10;
// Проба «поле растёт» (галочка etalon, design/kniga_dovodki/01_put_po_bloku.md): уровни из urovni_et.json ложатся поверх своих мест в блоке. Поле одно на все варианты Режиссёра; en — английские имена.
export function nalozhitEt(U, E, en = false) { if (!U || !U.bloki || !E) return U; for (const [b, ur] of Object.entries(E.bloki || {})) { const B = U.bloki[b - 1]; if (B) B.urovni = B.urovni.map((u, i) => { if (!ur[i]) return u; const { varianty, pasport, ...o } = u; return { ...o, ...ur[i], imya: en && ur[i].imya_en || ur[i].imya, konstr: true, et: true }; }); } return U; }
// «Поля 17 декабря» (urovni_17.json, галочка sv_pravila17): уровни, уроки и их слова ложатся целиком поверх нынешних; чего в файле нет, остаётся как есть.
export function nalozhit17(U, D, F, en = false) { const cel = (o, n) => { for (const k in o) delete o[k]; const { imya_en, ...q } = n; Object.assign(o, q); if (en && imya_en) o.imya = imya_en; }; if (U && U.bloki) for (const b in F.bloki) for (const u in F.bloki[b]) cel(U.bloki[b - 1].urovni[u - 1], F.bloki[b][u]); if (U && U.strazhi) for (const i in F.strazhi) { const im = U.strazhi[i - 1].imya; cel(U.strazhi[i - 1], F.strazhi[i]); U.strazhi[i - 1].imya = im; } if (U && U.strazhi) for (const q of U.strazhi) delete q.strazh; /* 17 декабря у стража два боя на двух полях, второй жизни внутри боя нет */
  D.uroki.uzly = F.uzly; if (en) for (const k in F.uzly_en) if (D.uroki.uzly[k]) D.uroki.uzly[k].slovo = F.uzly_en[k]; D.svob.uroki_slova = { ...F.slova, ...(en ? F.slova_en : {}) }; D.svob.uroki_slova_do = F.slova_do; return U; }
;(globalThis.__sb || (globalThis.__sb = {}))['5e80320'] = 1;
