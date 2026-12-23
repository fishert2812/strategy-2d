// Станок уровней (книга доводки, блок 7; Роман 12.12: «инструмент создания уровней… не хочу чтобы уровни были похожи», «У каждой системы свое лицо ! Но внутри… Пространство для творчества»).
// Из рецептов recepty.json строит заготовки 15 систем в виде urovni.json: фигура поля растёт от уровня к уровню, у уровня свой поворот. Правила боя не трогает.
// Чистые функции без файлов: их зовут stanok.mjs (пишет urovni_r.json) и test_stanok.mjs. Числа — recepty.json.
const nichya = d => !d[5];
// Один уровень системы: первые v вещей фигуры и поворот уровня. Вернёт { doma, chervo, dop, cel }.
export function pole(fig, u) { let doma = fig.slice(0, u.v).flat().map(d => d.slice());
  if (u.podmena) { const [j, tip, n] = u.podmena; if (doma[j]) doma[j] = [doma[j][0], doma[j][1], tip, n ?? doma[j][3], doma[j][4], doma[j][5]]; }
  if (u.perevertysh) { const ni = doma.filter(nichya), a = ni.reduce((p, d) => d[3] > p[3] ? d : p, ni[0]), b = ni.reduce((p, d) => d[3] < p[3] ? d : p, ni[0]); if (a && b && a !== b) [a[3], b[3]] = [b[3], a[3]]; }
  if (u.zhir) doma = doma.map(d => [d[0], d[1], d[2], Math.round(d[3] * u.zhir), d[4], d[5]]);
  if (u.krepost) { let k = 0; const out = []; // крепость против россыпи (Роман 12.12, развилка 4б): у тебя планет много и они малы, у соперника их вдвое меньше и каждая вдвое богаче
    for (let j = 0; j < doma.length; j++) { const d = doma[j]; if (!d[4] || d[5]) { out.push(d); continue; } const sl = doma.slice(j + 1).find(q => q[4] && !q[5]); out.push([d[0], d[1], d[2], d[3], false, 0]);
      if (k++ % 2 === 0) out.push([-d[0], -d[1], d[2], d[3] + (sl ? sl[3] : 0), false, 0]); } doma = out; }
  for (const j of u.post || []) { const d = doma[j]; if (!d || !d[4]) continue; doma[j] = [d[0], d[1], d[2], d[3], false, 2]; doma.push([-d[0], -d[1], d[2], d[3], false, 1]); } // обмен постами: поле остаётся честным
  return { doma, ...(u.chervo ? { chervo: u.chervo } : {}), ...(u.dop ? { dop: u.dop } : {}), cel: u.cel || null }; }
// Система: рецепт rec и прежний блок staraya (от него — урок первого уровня и norma_s) → блок в виде urovni.json.
export function sistema(R, rec, staraya) { const fig = R.figury[rec.figura];
  return { imya: rec.lico, tema: rec.lico + ' + ' + rec.izyum, urovni: staraya.urovni.map((st, i) => st.urok ? st : { imya: rec.lico + ' ' + (i + 1), prikol: rec.lico + ' + ' + rec.izyum, ...pole(fig, rec.urovni[i]), norma_s: st.norma_s }) }; }
// Весь поход: блоки — из рецептов, стражи — прежние.
export const sobrat = (U, R) => ({ ...U, _: 'Заготовки станка уровней: пишет stanok.js из recepty.json. ' + U._, bloki: U.bloki.map((b, i) => sistema(R, R.sistemy[i], b)) });
// Силуэт системы: сколько планет уровней 2–5 в каждой клетке сетки gx × gy (с зеркальными копиями, без Ядер). Сходство двух силуэтов — косинус, 0…1.
export function siluet(blok, shir, vys, gx = 5, gy = 8) { const v = new Array(gx * gy).fill(0), kl = (x, y) => { v[Math.min(gy - 1, Math.max(0, Math.floor((y + vys / 2) / vys * gy))) * gx + Math.min(gx - 1, Math.max(0, Math.floor((x + shir / 2) / shir * gx)))]++; };
  for (const u of blok.urovni.slice(1)) for (const d of u.doma || []) { kl(d[0], d[1]); if (d[4]) kl(-d[0], -d[1]); } return v; }
export function shodstvo(a, b) { let s = 0, na = 0, nb = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; } return na && nb ? s / Math.sqrt(na * nb) : 0; }
// Сито лица: список нарушений. P — { sosedi, lyubye }: наибольшее сходство соседних и любых двух систем; одна фигура — не больше одного раза.
export function sitoLica(U, R, P, shir, vys) { const n = [], sil = U.bloki.map(b => siluet(b, shir, vys)), fg = R.sistemy.map(s => s.figura);
  fg.forEach((f, i) => { if (fg.indexOf(f) !== i) n.push(`системы ${fg.indexOf(f) + 1} и ${i + 1}: одна фигура ${f}`); });
  for (let i = 0; i < sil.length; i++) for (let j = i + 1; j < sil.length; j++) { const s = shodstvo(sil[i], sil[j]); if (s > (j === i + 1 ? P.sosedi : P.lyubye)) n.push(`системы ${i + 1} и ${j + 1}: силуэты похожи на ${Math.round(s * 100)} %`); }
  return { n, sil }; }
;(globalThis.__sb || (globalThis.__sb = {}))['f5e4c61'] = 1;
