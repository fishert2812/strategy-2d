// test_stanok: станок уровней (книга доводки, блок 7; Роман 12.12: «не хочу чтобы уровни были похожи»). Запуск: node proby/neon/test_stanok.mjs.
// Сверяет urovni_r.json с рецептами recepty.json: файл свежий, поле растёт внутри системы, планеты на поле и не налезают, сито лица чистое.
// Самопроверки: две одинаковые системы подряд, планета за полем и планеты вплотную обязаны дать красное.
import { readFileSync } from 'node:fs';
import * as ST from './stanok.js';
import { postroit } from './stanok.mjs';
import { tekst } from './konstruktor.mjs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), D = J('neon.json'), U = J('urovni.json'), R = J('recepty.json'), PG = J('recepty_podgonka.json'), K = D.konstruktor;
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
// Все нарушения рецептов R: список строк. Пустой список — рецепты годны.
function narush(R) { const n = [], Z = ST.sobrat(U, R), F = postroit(D, U, R, PG);
  if (R.sistemy.length !== 15) n.push(`систем ${R.sistemy.length}, надо 15`);
  n.push(...ST.sitoLica(Z, R, D.stanok.sito_lica, D.pole.shir, D.pole.vys).n);
  R.sistemy.forEach((s, i) => { if (!R.figury[s.figura]) n.push(`система ${i + 1}: нет фигуры ${s.figura}`); else for (let j = 1; j < 5; j++) if (s.urovni[j].v < s.urovni[j - 1].v - 1 || s.urovni[j].v > R.figury[s.figura].length) n.push(`система ${i + 1}, уровень ${j + 1}: вещей ${s.urovni[j].v} — поле не растёт или вещей нет в фигуре`); });
  F.bloki.forEach((b, i) => b.urovni.forEach((u, j) => { if (!u.pasport) return; const p = u.pasport, kl = `${i + 1}.${j + 1}`;
    if (p.kraj[0] > D.pole.shir / 2 || p.kraj[1] > D.pole.vys / 2) n.push(`${kl}: планета за полем (${p.kraj})`);
    if (p.min_mezhdu < K.min_mezhdu) n.push(`${kl}: планеты ближе ${K.min_mezhdu} (${p.min_mezhdu})`);
    if (p.prep.vsego < p.prep.nado) n.push(`${kl}: Пушек на пути ${p.prep.vsego}, надо ${p.prep.nado}`); }));
  return { n, F }; }
const q = narush(R), polej = q.F.bloki.flatMap(b => b.urovni).filter(u => u.varianty).length;
nado(!q.n.length, 'рецепты годны: 15 систем, поле растёт, планеты на поле, сито лица чистое' + (q.n.length ? ' — ' + q.n.slice(0, 6).join('; ') : ''));
nado(tekst(q.F) === readFileSync(new URL('./urovni_r.json', import.meta.url), 'utf8'), 'urovni_r.json свежий: совпадает с тем, что станок строит из recepty.json (иначе: node proby/neon/stanok.mjs)');
nado(new Set(R.sistemy.map(s => s.figura)).size === 15, 'у каждой системы своя фигура');
nado(q.F.strazhi.length === 5 && U.bloki.every((b, i) => b.urovni.every((u, j) => !u.urok || q.F.bloki[i].urovni[j].urok)), 'стражи и уроки первых уровней остались прежними');
// Самопроверки: испорченные рецепты обязаны дать красное.
const isp = f => { const C = JSON.parse(JSON.stringify(R)); f(C); return narush(C).n.join('; '); };
nado(/одна фигура|похожи/.test(isp(C => { C.sistemy[7] = { ...C.sistemy[6], lico: 'Двойник' }; })), 'самопроверка: две одинаковые системы подряд — красное');
nado(/за полем/.test(isp(C => { C.figury.koridor[1][0][0] = 5.2; })), 'самопроверка: планета за полем — красное');
nado(/ближе/.test(isp(C => { C.figury.pereval[1][0] = [0.3, 0.2, 'korzina', 4, true, 0]; })), 'самопроверка: планеты вплотную — красное');
nado(/не растёт/.test(isp(C => { C.sistemy[0].urovni[3].v = 1; })), 'самопроверка: поле уменьшилось внутри системы — красное');
console.log(`ПАСПОРТ test_stanok: заказано 15 систем и 4 самопроверки; вышло систем ${R.sistemy.length}, полей станка ${polej}, замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length || !polej ? 1 : 0);
