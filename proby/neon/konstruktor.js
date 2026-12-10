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
// Уровень конструктора из заготовки zag на месте blk. N — { K: neon.json → konstruktor, baza: krivaya.baza, hq_y: pole.hq_y }. Урок без поля возвращается как есть.
export function postroit(zag, blk, N) { if (!zag.doma) return zag; const B = byudzhet(N.K, N.baza, blk), { doma, doma2, ...ost } = zag, polya = { doma, ...(doma2 ? { doma2 } : {}) }, rov = {}, var_ = { myagkij: {}, rovnyj: rov, tugoj: {} };
  for (const k in polya) { rov[k] = razdat(polya[k], B); var_.myagkij[k] = razdat(polya[k], B * N.K.varianty.myagkij); var_.tugoj[k] = razdat(polya[k], B * N.K.varianty.tugoj); } // мягкий и тугой — тот же расклад с бюджетом × varianty (на крошечных планетах Пояса множитель гарнизона ничего бы не менял)
  return { ...ost, varianty: var_, pasport: { cel: +B.toFixed(1), ...pasport(rov.doma, N.hq_y), ...(rov.doma2 ? { doma2: pasport(rov.doma2, N.hq_y) } : {}) } }; }
// Весь файл urovni_k.json из urovni.json.
export function sobratVse(U, N) { return { ...U, _: U._ + ' ЭТОТ ФАЙЛ пишет конструктор (node proby/neon/konstruktor.mjs, числа neon.json → konstruktor): у уровня вместо doma / doma2 — varianty { myagkij, rovnyj, tugoj } и pasport ровного варианта (cel — бюджет по формуле, byudzhet — сумма ничьих искр, planet, pushek, min_mezhdu, kraj). Руками не править.',
  bloki: U.bloki.map((b, i) => ({ ...b, urovni: b.urovni.map((u, j) => postroit(u, { blok: i + 1, uroven: j, boss: 0 }, N)) })), strazhi: U.strazhi.map((s, q) => postroit(s, { blok: 3 * q + 4, uroven: 0, boss: q + 1 }, N)) }; }
