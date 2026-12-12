// test_boj_rubezhi: режим боя «Рубежи» (design/neon_rezhimy/rezhimy.md §1.2, А3.3; галочка rubezhi, числа neon.json → rubezhi).
// Роман 11.12: «придумать новые механики именно столкновения… с точки зрения защиты… ядро, оставленное без присмотра, тоже погибает».
// (а) Без галочки игра та же: 50 партий ботов на тех же сидах дают тот же итог, время, захваты и сшибки, что до режима (эталон снят до правки).
// (б) С галочками cena + rubezhi: долгая сшибка живёт, пока в неё влетают, не дольше max_s; застава встаёт дальше min_ot_planety, ловит ближе r_lov,
//     тает 1 искра за taet_s, третья стирает старую, бой у заставы один на один; под ценой сила стороны — сумма весов, застава помнит средний вес искр.
// (в) Компьютер ставит заставу, когда к его Ядру летят чужие искры, и платит за неё цену. «Рубежи» без «Цены» — режима нет.
// Числа партии — из галочек (opyty.js → primenit); для самопроверки раздел rubezhi или cena_osada подменяем сломанным. Сломанные числа обязаны дать красное.
// Запуск: node proby/neon/test_boj_rubezhi.mjs
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, botHod } from './sim.js';
import * as NT from './natyag.js';
import * as RB from './boj_rubezhi.js';
import { primenit, vybrat } from './opyty.js';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url)));
const DT = 1 / 30;
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };

// (а) Эталон снят на коде до режима (ветка boj-rubezhi, 80ed4fc): «итог:время:захватов игрока:сшибок» 50 партий.
// Чётные партии — встроенный бот, нечётные — «Натяжение» (natyag.js); игрок — botHod раз в 1,2 с с ошибкой 0,1. Сид 7000 + 131·i, уровень 3.
const ETALON = '1:32.833:10:4 1:46.700:9:4 1:33.567:6:1 2:65.867:2:7 1:30.633:4:1 1:25.633:5:2 1:36.467:11:4 2:42.267:3:5 1:70.400:18:4 2:41.833:6:1 1:50.833:15:20 1:24.933:8:0 1:26.733:5:1 1:60.767:17:12 2:32.633:1:3 2:47.300:8:6 1:47.267:8:0 1:26.167:10:4 1:72.700:22:22 1:35.833:8:3 1:126.167:34:34 1:30.767:12:13 1:32.600:9:2 1:50.267:10:2 2:40.867:5:3 1:15.967:5:1 1:43.433:10:5 1:31.267:11:8 1:43.300:8:4 2:39.300:4:10 1:28.300:9:6 2:27.700:3:4 1:50.367:21:17 1:46.767:14:5 1:32.900:7:3 1:36.033:7:1 1:27.367:3:1 2:49.333:5:5 2:47.967:10:7 2:20.933:4:2 1:21.433:5:0 1:23.900:10:2 2:25.767:3:4 1:40.200:15:4 1:38.500:11:5 1:44.533:16:12 1:33.200:9:2 1:44.967:7:10 1:53.533:11:8 1:34.300:7:0';
function partii(P, sid0 = 7000) { const out = [];
  for (let i = 0; i < 50; i++) { const S = novayaPartiya(P, sid0 + i * 131, 3), T = i % 2 ? NT.nachalo(NJ, S, P, 0.6) : null; let t1 = 1;
    while (!S.itog && S.t < 200) { shag(S, P, DT); if (T) NT.shag(NJ, T, S, P, DT); t1 -= DT; if (t1 <= 0) { t1 = 1.2; botHod(S, P, 1, 0.1); } S.sob.length = 0; }
    out.push([S.itog, S.t.toFixed(3), S.zahvatov || 0, S.sshibok || 0].join(':')); }
  return out.join(' '); }
const P0 = primenit(D, vybrat(D.opyty, {}));
console.log('(а) Без галочки «Рубежи» партии те же, что до режима');
nado(!P0.rubezhi, 'галочка rubezhi выключена по умолчанию: в числах партии нет раздела rubezhi');
nado(!primenit(D, { ...vybrat(D.opyty, {}), rubezhi: true }).rubezhi, 'rubezhi без cena не включается (opyty.js → primenit)');
const sejchas = partii(P0), razn = sejchas.split(' ').map((q, i) => q === ETALON.split(' ')[i] ? null : `партия ${i}: ${q} вместо ${ETALON.split(' ')[i]}`).filter(Boolean);
nado(!razn.length, `50 партий без галочки: итог, время, захваты, сшибки как в эталоне (отличий ${razn.length})` + (razn.length ? ' — ' + razn.slice(0, 3).join('; ') : ''));

// Поле для сцен: Ядра в (0, −6) и (0, 6), бот соперника молчит.
function pole(P, planety = []) { const S = novayaPartiya(P, 1, 0); S.botT = 1e9;
  const dom = (x, y, tip, vlad, n) => ({ id: S.doma.length, x, y, tip, vlad, n, ochered: [], strel: 0, udar: 0 });
  S.doma = []; for (const [x, y, tip, vlad, n] of [[0, -6, 'hq', 1, 15], [0, 6, 'hq', 2, 15], ...planety]) S.doma.push(dom(x, y, tip, vlad, n)); return S; }
const iskra = (S, P, vlad, x, y, v) => { const w = { id: S.sled++, vlad, x, y, v, bok: 0, iz: 'korzina', sk: P.voin.skorost }; S.voiny.push(w); return w; };
const zastava = (S, P, vlad, x, y, n) => { const z = { id: (S.zastId = (S.zastId || 0) + 1), vlad, x, y, n, vPuti: 0, rozhd: S.t, taet: P.rubezhi.zastava.taet_s, uzel: null }; RB.zast(S).push(z); return z; };
const idti = (S, P, sek, kazhdyj) => { const sob = []; for (let t = 0; t < sek - 1e-9; t += DT) { if (kazhdyj) kazhdyj(S); shag(S, P, DT); for (const e of S.sob) sob.push({ ...e, t: S.t }); S.sob.length = 0; } return sob; };

// Числа документа (rezhimy.md А3.3), с которыми сверяем игру: числа neon.json поправили — тест краснеет, пока документ и тест не сверены.
const ZHDEM = { tishina_s: 1.0, max_s: 6, min_ot_planety: 1.0, r_lov: 0.8, taet_s: 3, max: 2, cena: 1 }; // cena — rezhimy.md А3.1
// Правила (б), (в) на числах G. Вернёт список нарушенных правил (пустой — всё держится).
const PG = primenit(D, vybrat(D.opyty, { cena: 'vkl', rubezhi: 'vkl' }));
function pravila(G, C = PG.cena_osada) {
  const P = primenit(D, vybrat(D.opyty, { cena: 'vkl', rubezhi: 'vkl' })); P.rubezhi = G; P.cena_osada = C; delete P.rozhd; const Q = G.zastava, n = [];
  n.vse = []; const ok = (uslovie, imya) => { n.vse.push([!!uslovie, imya]); if (!uslovie) n.push(imya); };
  // Б1. Подкидывают раз в 0,5 с — сшибка живёт дольше tishina_s; бросили — гаснет через tishina_s.
  { const S = pole(P); iskra(S, P, 1, 0, 0, 1); iskra(S, P, 2, 0, 0.1, 0); let t = 0, posl = 0;
    const sob = idti(S, P, 4.5, S => { t += DT; if (t < 3 && Math.floor(t / 0.5) !== Math.floor((t - DT) / 0.5)) { iskra(S, P, 1, 0, -0.2, 1); posl = S.t; } });
    const e = sob.find(e => e.tip === 'sshibka'); ok(e && e.zhizn > 2.5 && Math.abs(e.t - posl - ZHDEM.tishina_s) < 0.15, `Б1 долгая сшибка живёт, пока подкидывают (прожила ${e ? e.zhizn.toFixed(2) : '—'} с), и гаснет через ${e ? (e.t - posl).toFixed(2) : '—'} с после последней подмоги`); if (0) ok(0, 'Б1 долгая сшибка живёт, пока подкидывают, и гаснет через tishina_s'); }
  // Б2. Подкидывают всё время — сшибка всё равно кончается к max_s.
  { const S = pole(P); iskra(S, P, 1, 0, 0, 1); iskra(S, P, 2, 0, 0.1, 0); let t = 0;
    const sob = idti(S, P, ZHDEM.max_s + 2, S => { t += DT; if (Math.floor(t / 0.4) !== Math.floor((t - DT) / 0.4)) iskra(S, P, t % 0.8 < 0.4 ? 1 : 2, 0, 0.15, t % 0.8 < 0.4 ? 1 : 0); });
    const e = sob.find(e => e.tip === 'sshibka'); ok(e && e.zhizn <= ZHDEM.max_s + DT + 1e-6 && e.zhizn >= ZHDEM.max_s - 0.2, `Б2 долгая сшибка не дольше max_s ${ZHDEM.max_s} с (прожила ${e ? e.zhizn.toFixed(2) : '—'})`); }
  // Б3. Застава встаёт только дальше min_ot_planety от центра любой планеты; ближе — отряд не уходит.
  { const S = pole(P, [[0, -3, 'korzina', 1, 20]]), bliz = RB.poslatZ(S, P, 2, 0.95, -3), ochBliz = S.doma[2].ochered.length, dal = RB.poslatZ(S, P, 2, 1.05, -3);
    ok(bliz === 0 && ochBliz === 0 && dal > 0 && RB.zast(S).length === 1, `Б3 застава в 0,95 клетки от планеты не встаёт (ушло ${bliz}), в 1,05 встаёт (ушло ${dal})`); }
  // Б4. Застава ловит чужую искру ближе r_lov, дальше — нет.
  for (const [r, lovit] of [[0.85, false], [0.75, true]]) { const S = pole(P); zastava(S, P, 1, 0, 0, 5); iskra(S, P, 2, r, 0, 0); idti(S, P, DT);
    ok(S.uzly.some(u => u.zast != null) === lovit, `Б4 чужая искра в ${r} клетки от заставы: ${lovit ? 'поймана' : 'летит мимо'}`); }
  // Б5. Застава теряет 1 искру раз в taet_s.
  { const S = pole(P); const z = zastava(S, P, 1, 0, 0, 5); idti(S, P, 2.9); const n1 = z.n; idti(S, P, 0.2); ok(n1 === 5 && z.n === 4, `Б5 застава 5: через 2,9 с ${n1}, через 3,1 с ${z.n} (тает 1 за ${ZHDEM.taet_s} с)`); }
  // Б6. У стороны не больше max застав: третья стирает самую старую.
  { const S = pole(P, [[0, -3, 'korzina', 1, 60]]); RB.poslatZ(S, P, 2, -2, 0); idti(S, P, 0.5); RB.poslatZ(S, P, 2, 2, 0); idti(S, P, 0.5); const pervaya = RB.zast(S)[0].id; RB.poslatZ(S, P, 2, 0, 1);
    const svoi = RB.zast(S).filter(z => z.vlad === 1); ok(svoi.length === ZHDEM.max && !svoi.some(z => z.id === pervaya), `Б6 третья застава: застав ${svoi.length}, старшая стёрта ${!svoi.some(z => z.id === pervaya)}`); }
  // Б7. Бой у заставы один на один: 5 против 3 — у заставы 2 (по корню было бы 4); 3 против 5 — проходят 2 чужие.
  { const S = pole(P); const z = zastava(S, P, 1, 0, 0, 5); for (const dx of [-0.05, 0, 0.05]) iskra(S, P, 2, dx, 0.7, 0); idti(S, P, G.tishina_s + 0.5);
    const S2 = pole(P); zastava(S2, P, 1, 0, 0, 3); for (const dx of [-0.1, -0.05, 0, 0.05, 0.1]) iskra(S2, P, 2, dx, 0.7, 0); idti(S2, P, G.tishina_s + 0.5);
    const chuzhie = S2.voiny.filter(w => w.vlad === 2).length; ok(z.n === 2 && chuzhie === 2 && !RB.zast(S2).length, `Б7 застава 5 против 3: осталось ${z.n} (ждём 2); застава 3 против 5: прошло ${chuzhie} (ждём 2), застава пала`); }
  // Б8. Под ценой сила — веса: 5 искр прошли 15,5 клетки (вес 0,5) и вошли в заставу — застава помнит вес 0,5; против 3 полных искр (3,0 > 2,5) проходит 1.
  { const S = pole(P), z = zastava(S, P, 1, 0, 0, 0); for (let i = 0; i < 5; i++) RB.prishelZ(S, P, { z: z.id, put: 15.5 }); const ves = z.ves;
    for (const dx of [-0.05, 0, 0.05]) iskra(S, P, 2, dx, 0.7, 0); idti(S, P, G.tishina_s + 0.5); const chuzhie = S.voiny.filter(w => w.vlad === 2).length;
    ok(Math.abs(ves - 0.5) < 1e-9 && chuzhie === 1 && !RB.zast(S).length, `Б8 застава из 5 дальних искр помнит вес ${ves.toFixed(2)} (ждём 0,50); против 3 полных прошла ${chuzhie} (ждём 1), застава пала`); }
  // В. Компьютер: 4 чужие искры летят в его Ядро — ставит заставу на их пути (встроенный бот и «Натяжение»). 2 искры — не ставит.
  const ugroza = (k, kak) => { const S = pole(P, [[1.5, 4.4, 'korzina', 2, 20]]); for (let i = 0; i < k; i++) iskra(S, P, 1, i * 0.1, -0.5, 1);
    if (kak === 'bot') botHod(S, P, 2, 0); else { const T = NT.nachalo(NJ, S, P, 0.6); T.hodT = 0; NT.shag(NJ, T, S, P, DT); }
    return RB.zast(S).filter(z => z.vlad === 2).length; };
  { const S = pole(P, [[1.5, 4.4, 'korzina', 2, 20]]); for (let i = 0; i < 4; i++) iskra(S, P, 1, i * 0.1, -0.5, 1); botHod(S, P, 2, 0); const hq = S.doma[1];
    ok(RB.zast(S).length === 1 && hq.n === 15 - ZHDEM.cena && (hq.cz || []).length === 1, `В застава компьютера платит цену жеста: Ядро 15 → ${hq.n} (ждём ${15 - ZHDEM.cena}), оплат в окне ${(hq.cz || []).length}`); }
  ok(ugroza(4, 'bot') === 1 && ugroza(4, 'natyag') === 1 && ugroza(2, 'bot') === 0, `В компьютер ставит заставу против 4 искр к Ядру (бот ${ugroza(4, 'bot')}, «Натяжение» ${ugroza(4, 'natyag')}), против 2 — нет (${ugroza(2, 'bot')})`);
  { const S = pole(P, [[1.5, 4.4, 'korzina', 2, 20]]); for (let i = 0; i < 4; i++) iskra(S, P, 1, i * 0.1, -0.5, 1); idti(S, P, 0.1, S => { if (S.t < DT) botHod(S, P, 2, 0); }); const sob = idti(S, P, 6);
    ok(sob.some(e => e.tip === 'sshibka' && e.zast), 'В застава компьютера встречает чужой отряд боем'); }
  return n;
}
console.log('(б, в) С галочками cena + rubezhi: долгая сшибка, застава, вес искр, компьютер');
nado(!!PG.rubezhi && !!PG.cena_osada, 'галочки cena + rubezhi: в числах партии есть разделы cena_osada и rubezhi');
const n0 = pravila(D.rubezhi);
for (const [uslovie, imya] of n0.vse) nado(uslovie, imya);

console.log('Самопроверка: сломанные числа и чужой эталон обязаны дать красное');
{ const G = D.rubezhi, Z = G.zastava, slom = (imya, G2, zhdem) => { const n = pravila(G2); nado(n.some(q => q.startsWith(zhdem)), `${imya} — красное по ${zhdem} (${n.length} нарушений)`); };
  slom('tishina_s 0,3 (обычная сшибка)', { ...G, tishina_s: 0.3 }, 'Б1');
  slom('max_s 99', { ...G, max_s: 99 }, 'Б2');
  slom('min_ot_planety 0,5', { ...G, zastava: { ...Z, min_ot_planety: 0.5 } }, 'Б3');
  slom('r_lov 1,0', { ...G, zastava: { ...Z, r_lov: 1.0 } }, 'Б4');
  slom('taet_s 1', { ...G, zastava: { ...Z, taet_s: 1 } }, 'Б5');
  slom('max 3', { ...G, zastava: { ...Z, max: 3 } }, 'Б6');
  slom('ugroza 9', { ...G, komp: { ...G.komp, ugroza: 9 } }, 'В');
  { const C = PG.cena_osada, n1 = pravila(G, { ...C, ostyv: { ...C.ostyv, shag: 0 } }), n2 = pravila(G, { ...C, cena: 0 });
    nado(n1.some(q => q.startsWith('Б8')), `вес искры всегда 1 (ostyv.shag 0) — красное по Б8 (${n1.length} нарушений)`); nado(n2.some(q => q.startsWith('В застава компьютера платит')), `цена жеста 0 — красное по «застава платит цену» (${n2.length} нарушений)`); }
  const chuzhoj = partii(P0, 7001); nado(chuzhoj !== ETALON, 'эталон на других сидах не совпадает — сверка различает партии'); }

console.log(`ПАСПОРТ test_boj_rubezhi: заказано 50 партий без галочки против эталона, галочки cena + rubezhi, 10 правил «Рубежей» под ценой и 10 самопроверок; вышло замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length ? 1 : 0);
