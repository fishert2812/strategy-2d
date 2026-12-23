// Сторож «в походе нет Кипятка» (22.12; АРИЗ design/neon_svobodno/ariz_bez_kipyatka_2212.md). Без браузера, секунды.
// Роман 22.12 19:21 и 19:25: «на экране пиздец что происходит ничего не понятно», «что за шары огненные это ? … работают сами по себе почему ?».
// Огненные шары — закон «Кипяток»: полная планета сама стреляла в ближайшую чужую. Проверяет:
// 1) ни один бой похода и ни один страж (оба поля, оба файла уровней, все варианты поля) не поднимает P.kipyatok; 2) полные планеты в бывших боях «Кипятка» сами не стреляют;
// 3) закон стола: блок 12 и страж 4 — «Ком», блоки 13–15 и страж 5 — без закона; 4) слова этих боёв о кипятке молчат; 5) сам закон в игре остался (галочка и дуэль).
// Самопроверка: с возвращённым dop, законом сектора и прежним именем боя те же проверки обязаны дать красное.
// node proby/neon/svobodno/test_svob_bez_kipyatka.mjs
import { RAW, MESTA, J, klyuch, sobrat } from '../../../design/neon_svobodno/polya/pole_ur.mjs';
import { sobrat as kakVIgre, telefon, NASTR } from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
import { shag } from './sim.js'; import { stol, sopernik } from './lestnica.js'; import { stupen } from './blok.js'; import { galki } from './opyty.js';
let oshibok = 0, shagov = 0; const pasp = [], ok = (u, t) => { shagov++; if (!u) { oshibok++; console.log('  ПРОВАЛ: ' + t); } };
const UJ = J('urovni.json'), UK = J('urovni_k.json'), EN = J('en.json'), fazy = b => b.boss ? [0, 1] : [0], BYLI = MESTA.filter(b => b.boss ? b.boss >= 4 : b.blok >= 12), imya = (b, f) => klyuch(b) + (f ? '·2' : '');
// 1. Числа партии каждого места
const polya = (U, varianty) => { const kip = []; let n = 0; for (const b of MESTA) for (const faza of fazy(b)) for (const v of varianty) { n++; if (sobrat(U, { ...b, faza }, 1, { v }).P.kipyatok) kip.push(imya(b, faza) + (v ? ' ' + v : '')); } return { n, kip }; };
const a = polya(UJ, [null]), k = polya(UK, ['myagkij', 'rovnyj', 'tugoj']), zh = []; for (const b of MESTA) for (const faza of fazy(b)) if (kakVIgre({ ...b, faza }, 1, telefon(1), { ...NASTR }).P.kipyatok) zh.push(imya(b, faza));
ok(a.n === 85 && !a.kip.length, `urovni.json: полей ${a.n} (нужно 85), с «Кипятком»: ${a.kip}`); ok(!k.kip.length, `urovni_k.json: с «Кипятком»: ${k.kip}`); ok(!zh.length, `партия с обычными галочками телефона, с «Кипятком»: ${zh}`);
pasp.push(`поля похода с «Кипятком»: заказано 0 — вышло ${a.kip.length} из ${a.n} (urovni.json), ${k.kip.length} из ${k.n} (urovni_k.json), ${zh.length} из 85 с галочками телефона`);
// 2. Делом: все планеты полны, никто не ходит 6 секунд — ни одной искры
const kipit = (b, faza, U = UJ) => { const { S, P } = sobrat(U, { ...b, faza }, 1); S.botT = 1e9; for (const d of S.doma) if (d.vlad) d.n = P.doma[d.tip].potolok; let n = 0; while (S.t < 6 && !S.itog) { shag(S, P, 1 / 30); n += S.sob.filter(e => e.tip === 'kipit').length; S.sob.length = 0; } return n + S.voiny.length; };
const sami = BYLI.flatMap(b => fazy(b).filter(f => kipit(b, f)).map(f => imya(b, f))); ok(!sami.length, `полные планеты стреляют сами: ${sami}`); pasp.push(`бои, где полная планета стреляет сама: заказано 0 из 24 — вышло ${sami.length}`);
// 3. Закон стола
const zakon = b => stol(RAW, galki(RAW.opyty, {}), {}, sopernik(RAW.lestnica, RAW.soperniki.spisok, stupen(b)), {}), stoly = BYLI.map(b => [b, zakon(b)]);
const chuzhie = stoly.filter(([b, z]) => (b.boss === 4 || b.blok === 12 ? z !== 'kom' : z !== null)).map(([b, z]) => klyuch(b) + ':' + z); ok(!chuzhie.length, `закон стола не тот: ${chuzhie}`);
pasp.push(`закон стола: заказано 12.x и с4 — «Ком», 13.1–15.5 и с5 — нет; не тех ${chuzhie.length}`);
// 4. Слова: имена, приколы, темы, уроки, английские имена
const RE = /кип(ит|ят|ящ|е)|кот[её]?л|самовар|пенк|плещ|boil|cauldron|samovar|\bskim/i, slova = U => { const { sv, ...ur } = RAW.uroki.uzly[25], s = [ur.slovo, EN.dannye.uroki.uzly[25].slovo]; for (const [i, b] of U.bloki.entries()) if (i > 10) { s.push(b.imya, b.tema, ...b.urovni.flatMap(u => [u.imya, u.prikol])); const e = EN.urovni.bloki[i]; s.push(e.imya, ...e.urovni); } for (const z of U.strazhi) s.push(z.imya, z.prikol); return s.filter(x => RE.test(x)); };
for (const [f, U] of [['urovni.json', UJ], ['urovni_k.json', UK]]) ok(!slova(U).length, `${f}: слова обещают кипяток: ${slova(U).join(' | ')}`); pasp.push(`слов о кипятке в блоках 12–15 и у стражей: заказано 0 — вышло ${slova(UJ).length + slova(UK).length}`);
// 5. Закон не удалён; подарок боя «Подарок в огне» на месте
ok(RAW.kipyatok && RAW.opyty.some(o => o.k === 'kipyatok' && o.zakon), 'закон «Кипяток» пропал из neon.json: его убирали только из похода'); { const { S } = sobrat(UJ, MESTA.find(b => b.blok === 14 && b.uroven === 3), 1); ok(S.doma.some(d => d.dar), 'бой 14.4 «Подарок в огне» остался без подарка'); }
// Самопроверки
{ const U = structuredClone(UJ); U.bloki[11].urovni[0].dop = ['kipyatok']; U.strazhi[3].dop = ['kipyatok']; const r = polya(U, [null]).kip.join(); ok(r === '12.1,с4,с4·2', `самопроверка: dop вернули в 12.1 и стража 4, поймано «${r}»`); ok(kipit(MESTA[55], 0, U) > 0, 'самопроверка: с dop полная планета обязана стрелять сама');
  U.bloki[11].urovni[4].imya = 'Самовар'; ok(slova(U).length === 1, 'самопроверка: имя «Самовар» обязано быть поймано');
  const G = RAW.sektora.spisok[4], byl = G.zakon; G.zakon = 'kipyatok'; const g = polya(UJ, [null]).kip; G.zakon = byl; ok(g.includes('13.1') && g.includes('15.5') && g.includes('с5'), `самопроверка: закон сектора «Жар» вернули, поймано «${g}»`); pasp.push(`самопроверка: с возвращённым dop красных полей ${r.split(',').length}, с законом сектора ${g.length}`); }
console.log('ПАСПОРТ: ' + pasp.join('; ')); console.log(oshibok ? `test_svob_bez_kipyatka: ПРОВАЛ, ошибок ${oshibok} из ${shagov}` : `test_svob_bez_kipyatka: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
