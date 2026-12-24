// Конструктор уровней (tehdok.md 4.5, задание К3а): из заготовки urovni.json строит поле с ровным бюджетом ничьих искр, три варианта и паспорт.
// Чистые функции без файлов: их зовут konstruktor.mjs (пишет urovni_k.json) и test_konstruktor.mjs. Числа — neon.json → konstruktor, baza — neon.json → krivaya.baza.
// Планета поля: [x, y, тип, гарнизон, зеркально, хозяин]; зеркальную sim.js ставит дважды, поэтому в бюджете и в паспорте она считается дважды.
const krat = d => d[4] ? 2 : 1, nichya = d => !d[5];
export const sektor = blk => blk.boss || Math.ceil(blk.blok / 3);
// Бюджет ничьих искр ровного варианта на месте blk: по прямой от первого уровня к 75-му, в долях baza сектора; у стража — бюджет последнего уровня сектора × byudzhet_strazh.
export function byudzhet(K, baza, blk) { const q = sektor(blk), n = blk.boss ? 15 * q : 5 * (blk.blok - 1) + blk.uroven + 1;
  return (K.byudzhet[0] + (K.byudzhet[1] - K.byudzhet[0]) * (n - 1) / 74) * K.sektor_k[q - 1] * baza[q - 1] * (blk.boss ? K.byudzhet_strazh : 1); }
export const summa = doma => doma.filter(nichya).reduce((s, d) => s + d[3] * krat(d), 0);
// Раздать бюджет B ничьим планетам в пропорции заготовки: целые гарнизоны не меньше 1, сумма как можно ближе к B.
export function razdat(doma, B) { const S = summa(doma), out = doma.map(d => d.slice()), ni = out.filter(nichya); if (!S) return out;
  for (const d of ni) { d.push(d[3] * B / S); d[3] = Math.max(1, Math.round(d[6])); }
  for (let i = 0; i < 200; i++) { const ost = B - summa(out); let luch = null; // остаток округления отдаём той планете, которой он ближе всего к её доле
    for (const d of ni) { const sh = ost > 0 ? 1 : -1; if (d[3] + sh < 1 || Math.abs(ost - sh * krat(d)) >= Math.abs(ost)) continue; const cena = Math.abs(d[3] + sh - d[6]); if (!luch || cena < luch.cena) luch = { d, sh, cena }; }
    if (!luch) break; luch.d[3] += luch.sh; }
  for (const d of ni) d.length = 6; return out; }
// Все планеты поля с Ядрами, как их поставит sim.js.
export function mesta(doma, hq_y) { const m = [[0, -hq_y], [0, hq_y]]; for (const d of doma) { m.push([d[0], d[1]]); if (d[4]) m.push([-d[0], -d[1]]); } return m; }
// Паспорт поля: бюджет ничьих, число планет (без Ядер), Пушки соперника, наименьшее расстояние между планетами, самая дальняя от центра по x и y.
export function pasport(doma, hq_y) { const m = mesta(doma, hq_y); let mn = 1e9; for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) mn = Math.min(mn, Math.hypot(m[i][0] - m[j][0], m[i][1] - m[j][1]));
  return { byudzhet: summa(doma), planet: m.length - 2, pushek: doma.filter(d => d[2] === 'katushka' && (d[5] === 2 || (d[4] && d[5] === 1))).length, min_mezhdu: +mn.toFixed(2), kraj: [+Math.max(...m.map(p => Math.abs(p[0]))).toFixed(2), +Math.max(...m.map(p => Math.abs(p[1]))).toFixed(2)] }; }
// Пушки соперника на поле: [x, y] каждой (с зеркальными копиями своих Пушек игрока с флагом «зеркально»).
const pushkiSop = doma => doma.flatMap(d => d[2] !== 'katushka' ? [] : d[5] === 2 ? [[d[0], d[1]]] : d[4] && d[5] === 1 ? [[-d[0], -d[1]]] : []);
// Ничьи Пушки заготовки на пути в половине соперника: он берёт их первым, и они стреляют по дороге к его Ядру — конструктор считает их за препятствие.
const pushkiNich = (doma, pol) => doma.flatMap(d => d[2] !== 'katushka' || d[5] ? [] : [[d[0], d[1]], ...(d[4] ? [[-d[0], -d[1]]] : [])]).filter(p => p[1] > 0 && Math.abs(p[0]) <= pol);
// Препятствия (tehdok.md 4.5, шаги 4 и 8; задание К3б): добавляет Пушки соперника на пути «Ядро — Ядро», пока их не станет n. Пушка — новая планета, бюджет ничьих не трогает.
// Место: от точки (x0, hq_y − pushka_ot_yadra) сдвиг x по 0,25 вправо-влево внутри полосы; нет места — на 0,25 к центру. Первая — на оси, вторая (перекрёсток) — с края полосы, где нет первой.
// Пушка всегда одна, без зеркальной копии игроку (отступ от шага 8): с копией препятствие помогало бы ему же — на зеркальных полях доля побед росла на 10–25 п. (замер К3б П5).
export function prepyatstviya(doma, n, N) { const K = N.K, out = doma.map(d => d.slice());
  const svob = (x, y, z) => mesta(out, N.hq_y).every(q => Math.hypot(x - q[0], y - q[1]) >= z) && pushkiSop(out).every(q => Math.hypot(x - q[0], y - q[1]) >= Math.min(K.pushka_mezhdu || 0, z + 0.9)) && Math.hypot(x, N.hq_y - y) >= K.pushka_ot_yadra - 0.01; // от другой Пушки соперника — pushka_mezhdu: между ними виден проход
  const ryad = (x0, pol, sh, z) => { for (let y = N.hq_y - K.pushka_ot_yadra; y >= -1; y -= sh) for (let i = 0; i < 100; i++) { const x = +(x0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * sh).toFixed(2); if (Math.abs(x) <= pol && svob(x, y, z)) return [x, +y.toFixed(2)]; } return null; };
  for (let k = pushkiSop(out).length + (K.nichyi_v_schet ? pushkiNich(out, K.polosa).length : 0); k < n; k++) { const na = pushkiSop(out).filter(p => Math.abs(p[0]) < N.radius), x0 = !na.length ? 0 : (na[na.length - 1][0] > 0 ? -1 : 1) * K.polosa * (na.length % 2 ? 1 : 0.5);
    let t = null; for (const z of [K.pushka_zazor, ...(K.zazor_lestnica || []), K.min_mezhdu]) { t = ryad(x0, K.polosa, 0.25, z) || ryad(x0, N.radius - 0.1, 0.1, z); if (t) break; } if (!t) break; // сначала место с зазором pushka_zazor (кружки на экране не касаются); на тесном поле (Пояс) полоса шире — до радиуса Пушки, прямую она всё ещё накрывает, — и зазор меньше
    out.push([t[0], t[1], 'katushka', K.pushka_n, false, 2]);
    if (K.raschistka) for (let r = 0; r < (K.raschistka_max || 2); r++) { const bl = (d, x, y) => Math.min(Math.hypot(d[0] - x, d[1] - y), d[4] ? Math.hypot(-d[0] - x, -d[1] - y) : 9), j = out.reduce((b, d, i) => nichya(d) && d[2] !== 'katushka' && Math.hypot(d[0], d[1]) >= 1 && bl(d, t[0], t[1]) < K.raschistka && (b < 0 || bl(d, t[0], t[1]) < bl(out[b], t[0], t[1])) ? i : b, -1); if (j < 0) break; out.splice(j, 1); } } // тесное поле (Пояс): ничьи крошки вплотную к Пушке уходят с поля, их искры по бюджету получают остальные
  return out; }
// Паспорт препятствий: сколько Пушек у соперника и ничьих на пути в его половине (vsego, с Пушками заготовки; nichyih — из них ничьих) и сколько из них накрывают прямую «Ядро — Ядро» (pushek), есть ли перекрёсток (круги двух Пушек пересекаются над прямой), ближняя к Ядру соперника.
export function pasportPrep(doma, N) { const nich = pushkiNich(doma, N.K.polosa), vse = [...pushkiSop(doma), ...nich], p = vse.filter(q => Math.abs(q[0]) < N.radius); let per = false; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) < 2 * N.radius) per = true;
  return { vsego: vse.length, nichyih: nich.length, pushek: p.length, perekrestok: per, ot_yadra: p.length ? +Math.min(...p.map(q => Math.hypot(q[0], N.hq_y - q[1]))).toFixed(2) : null }; }
// Дорогая середина (шаги 5–7): ничья планета ближе 1 клетки к центру получает seredina_k × baza искр (не хватает бюджета — половину его), остаток бюджета делят остальные ничьи в пропорции заготовки.
export function razdatS(doma, B, ser) { const i = doma.reduce((b, d, j) => nichya(d) && Math.hypot(d[0], d[1]) < 1 && (b < 0 || Math.hypot(d[0], d[1]) < Math.hypot(doma[b][0], doma[b][1])) ? j : b, -1), ost = doma.filter((d, j) => j !== i && nichya(d)); if (i < 0 || !ost.length) return razdat(doma, B);
  const d = doma[i], min = ost.reduce((s, o) => s + krat(o), 0); let g = Math.round(ser); if (g * krat(d) > B - min) g = Math.max(1, Math.floor(B / 2 / krat(d)));
  const out = razdat(doma.filter((o, j) => j !== i), B - g * krat(d)); out.splice(i, 0, [...d.slice(0, 3), g, ...d.slice(4)]); return out; }
// Сколько Пушек соперника положено на месте blk: prep блока на уровнях 2–5, у стража — prep_strazh его сектора; N.bez_prep — ни одной сверх заготовки.
export const skolkoPrep = (K, blk, bez) => bez || !K.prep ? 0 : blk.boss ? K.prep_strazh[blk.boss - 1] : Math.max(0, (blk.uroven > 0 ? K.prep[blk.blok - 1] : 0) + (K.prep_popravka && K.prep_popravka[blk.blok + '.' + (blk.uroven + 1)] || 0)); // prep_popravka — поправка по замеру: уровню-пустышке Пушка добавляется, уровню-стене убирается
// Уровень конструктора из заготовки zag на месте blk. N — { K: neon.json → konstruktor, baza: krivaya.baza, hq_y: pole.hq_y }. Урок без поля возвращается как есть.
export function postroit(zag, blk, N) { if (!zag.doma) return zag; const B = byudzhet(N.K, N.baza, blk), { doma, doma2, ...ost } = zag, polya = { doma, ...(doma2 ? { doma2 } : {}) }, rov = {}, var_ = { myagkij: {}, rovnyj: rov, tugoj: {} };
  const q = sektor(blk), ser = N.K.seredina_k * N.baza[q - 1], np = skolkoPrep(N.K, blk, N.bez_prep);
  for (const k in polya) { const p = prepyatstviya(polya[k], np, N); rov[k] = razdatS(p, B, ser); var_.myagkij[k] = razdatS(p, B * N.K.varianty.myagkij, ser * N.K.varianty.myagkij); var_.tugoj[k] = razdatS(p, B * N.K.varianty.tugoj, ser * N.K.varianty.tugoj); } // мягкий и тугой — тот же расклад с бюджетом × varianty (на крошечных планетах Пояса множитель гарнизона ничего бы не менял)
  return { ...ost, varianty: var_, pasport: { cel: +B.toFixed(1), ...pasport(rov.doma, N.hq_y), prep: { nado: np, ...pasportPrep(rov.doma, N) }, ...(rov.doma2 ? { doma2: { ...pasport(rov.doma2, N.hq_y), prep: { nado: np, ...pasportPrep(rov.doma2, N) } } } : {}) } }; }
// Весь файл urovni_k.json из urovni.json.
export function sobratVse(U, N) { return { ...U, _: U._ + ' ЭТОТ ФАЙЛ пишет конструктор (node proby/neon/konstruktor.mjs, числа neon.json → konstruktor): у уровня вместо doma / doma2 — varianty { myagkij, rovnyj, tugoj } и pasport ровного варианта (cel — бюджет по формуле, byudzhet — сумма ничьих искр, planet, pushek, min_mezhdu, kraj). Руками не править.',
  bloki: U.bloki.map((b, i) => ({ ...b, urovni: b.urovni.map((u, j) => postroit(u, { blok: i + 1, uroven: j, boss: 0 }, N)) })), strazhi: U.strazhi.map((s, q) => postroit(s, { blok: 3 * q + 4, uroven: 0, boss: q + 1 }, N)) }; }
;(globalThis.__sb || (globalThis.__sb = {}))['66bef53'] = 1;
