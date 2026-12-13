// Проверка правил «Башен» без экрана: node proby/neon/test_bashni.mjs
import { readFileSync, existsSync } from 'node:fs';
import { novayaPartiya, shag, poslat, botHod } from './sim.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), D = JSON.parse(JSON.stringify(RAW)); for (const o of D.opyty) if (o.zakon) delete D[o.k]; delete D.rozhd; delete D.chervo; // законы стола, рождение звёзд и червоточина — только в своих разделах тестов
let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } };
const partiya = (seed, ur, igrok) => { // igrok: период хода нашего бота в секундах, 0 — стоим
  const S = novayaPartiya(D, seed, ur); let tI = 2;
  while (!S.itog && S.t < 600) { shag(S, D, 1 / 30); S.sob.length = 0; if (igrok) { tI -= 1 / 30; if (tI <= 0) { tI = igrok; botHod(S, D, 1, 0); } } }
  return S;
};
// 1. расклады разные и честные
const vidy = new Set();
for (let s = 1; s <= 40; s++) {
  const S = novayaPartiya(D, s, 0); vidy.add(S.doma.map(d => d.tip + Math.round(d.x * 2) + Math.round(d.y * 2)).join());
  ok(S.doma.length >= 6 && S.doma.length <= 10, `расклад ${s}: домов ${S.doma.length}`);
  for (const a of S.doma) { ok(S.doma.some(b => Math.abs(a.x + b.x) < 1e-6 && Math.abs(a.y + b.y) < 1e-6 && a.tip === b.tip), `расклад ${s}: нет пары у дома ${a.id}`); ok(Math.abs(a.x) <= 3.4, 'дом за краем');
    for (const b of S.doma) if (a.id < b.id) ok(Math.hypot(a.x - b.x, a.y - b.y) >= D.pole.mezhdu - 1e-6, `расклад ${s}: дома ${a.id} и ${b.id} слиплись`); }
}
ok(vidy.size >= 38, 'расклады повторяются: разных ' + vidy.size);
// 2. посыл: половина уходит, дом захватывается
{ const S = novayaPartiya(D, 7, 0); const c = S.doma.find(d => d.vlad === 0); c.n = 2; S.botT = 1e9;
  ok(poslat(S, D, 0, c.id) === Math.ceil(D.doma.hq.start / 2), 'уходит не половина'); for (let i = 0; i < 600 && c.vlad !== 1; i++) shag(S, D, 1 / 30); ok(c.vlad === 1, 'дом с 2 защитниками не взят половиной кружки'); }
// 3. стоять нельзя, играть можно
let dl = [], pob = 0, n = 0, stoya = 0;
for (let s = 1; s <= 30; s++) { const a = partiya(s, 0, 0); if (a.itog === 2) stoya++; const b = partiya(s, 0, 1.5); n++; if (b.itog === 1) pob++; dl.push(b.t); }
dl.sort((a, b) => a - b);
let pob5 = 0; for (let s = 1; s <= 30; s++) if (partiya(s, 5, 1.5).itog === 1) pob5++;
console.log(`ПАСПОРТ: неон, раскладов разных ${vidy.size}/40; стоя проигрыш ${stoya}/30; активный игрок побеждает новичка ${pob}/${n}, сильного ${pob5}/30; партия ${dl[0].toFixed(0)}–${dl[dl.length - 1].toFixed(0)} с, середина ${dl[15].toFixed(0)} с`);
ok(stoya === 30, 'стоя на месте не проигрываешь'); ok(pob >= 24, 'активный игрок редко побеждает новичка: ' + pob); ok(dl[15] > 30 && dl[15] < 300, 'партия у быстрого бота не от 30 с до 5 минут: ' + dl[15]);
// 4. опыты: выключатель убирает свой раздел чисел, сводка считает «с ним» и «без»
{ const { vybrat, primenit, svodka, slava, pismo } = await import('./opyty.js'); const v = vybrat(D.opyty, { cep: 'vykl', takt: 'vkl', kombo: 'vykl', rezh: 'vykl', delom: 'vykl' }), P = primenit(D, v), vse = vybrat(D.opyty, {}), P1 = primenit(D, vse);
  ok(!P.cep && !!P.takt && !P.kombo && P.rezh.vkl === false && !!D.cep && D.rezh.vkl === true, 'выключатели опытов не убирают разделы чисел');
  ok(D.opyty.every(o => vse[o.k] === (!o.vykl && !o.zakon)), 'без выбора новинка не включена или закон включился сам');
  // «Понятные башни»: Ферма за 10 с растит не меньше чем в 1,8 раза больше обычной башни; без галочки числа прежние
  { const S = novayaPartiya(P1, 3, 0); S.botT = 1e9; const f = S.doma.find(d => d.tip === 'korzina'); f.vlad = 1; f.n = 0; S.doma[0].n = 0; for (let i = 0; i < 300; i++) shag(S, P1, 1 / 30); ok(f.n >= S.doma[0].n * 1.8 && S.doma[0].n > 9, `Ферма растит не вдвое: ${f.n.toFixed(1)} против ${S.doma[0].n.toFixed(1)}`); ok(P.doma.korzina.rost === D.doma.korzina.rost && !P.delom, 'без галочки Ферма изменилась'); }
  { const vd = {}; ok(slava(vd, 'korzina') && !slava(vd, 'korzina') && slava(vd, 'katushka'), 'секунда славы не один раз на вид'); }
  { const t = pismo(svodka([], D.opyty, 0), D.opyty, vse, { delom: 1, cep: -1 }, 'abc'); ok(t.includes('👍 Понятные планеты: вкл') && t.includes('👎 Цепная реакция') && t.split('\n').length === D.opyty.length + 1, 'письмо с голосами не то: ' + t); }
  const sv = svodka([{ kogda: 0, vkl: { cep: true }, esche: 2, temp: 50 }, { kogda: 10, vkl: { cep: false }, esche: null, temp: 30 }, { kogda: 20, vkl: { cep: true }, esche: 4, temp: 40 }], [{ k: 'cep', imya: 'Цепь' }], 30).opyty[0];
  ok(sv.s.n === 2 && sv.s.esche === 3 && sv.bez.n === 1 && sv.bez.ushel === 1, 'сводка опытов считает не так: ' + JSON.stringify(sv)); }
// 5. лестница: победа поднимает, поражение опускает на одну, щит держит; у каждой ступени имя, эмодзи, нрав, фраза; причуды работают
{ const { sopernik, zvanie, posle, nastroit } = await import('./lestnica.js'); const { primenit, vybrat } = await import('./opyty.js'); const L = D.lestnica, SP = D.soperniki.spisok;
  ok(SP.length === 30 && SP.every(s => s.e && s.imya && s.nrav && s.ur >= 0 && s.ur <= 5 && s.p) && new Set(SP.map(s => s.imya)).size === 30, 'у ступеней 1–30 нет имени, эмодзи, или нрава');
  let s = { stupen: 5, podryad: 0, shchit: false, rekord: 5 }; s = posle(L, s, true).sost; ok(s.stupen === 6 && s.rekord === 6, 'победа не подняла'); s = posle(L, s, false).sost; ok(s.stupen === 5 && s.rekord === 6, 'поражение опустило не на 1');
  for (let i = 0; i < 3; i++) s = posle(L, s, true).sost; ok(s.shchit && s.stupen === 8, 'три победы не дали щит'); const r = posle(L, s, false); ok(r.sost.stupen === 8 && !r.sost.shchit && r.chto === 'shchit_spas', 'щит не спас ступень'); ok(posle(L, { stupen: 1, podryad: 0 }, false).sost.stupen === 1, 'ступень ушла ниже первой');
  ok(zvanie(L, 1) === 'Проблеск' && zvanie(L, 6) === 'Огонёк' && zvanie(L, 99) === 'Солнце', 'звания не те'); const b = sopernik(L, SP, 37); ok(b.imya && b.ur === 99 && Object.keys(b.p).length && sopernik(L, SP, 37).imya === b.imya, 'бесконечная башня не собрана');
  const igra = st => { const P = primenit(D, vybrat(D.opyty, {})), sp = sopernik(L, SP, st), ur = nastroit(P, sp); return { P, S: novayaPartiya(P, 11, ur), sp }; };
  { const { P, S } = igra(7); let hod = 0; for (let i = 0; i < 14 * 30; i++) { shag(S, P, 1 / 30); if (S.voiny.some(w => w.vlad === 2)) hod++; S.sob.length = 0; } ok(hod === 0, 'Диван сходил раньше 14 с'); for (let i = 0; i < 12 * 30; i++) shag(S, P, 1 / 30); ok(S.sob.some(e => e.vlad === 2), 'Диван так и не встал'); }
  { const { S } = igra(11); ok(S.doma[1].n === D.doma.hq.start + 10 && S.doma[0].n === D.doma.hq.start, 'Жадюга без запаса'); }
  { const { S } = igra(18); ok(S.doma.some(d => d.tip === 'katushka' && d.vlad === 2), 'Барон без Пушки'); }
  { const { P, S } = igra(15), B = primenit(D, vybrat(D.opyty, {})), S0 = novayaPartiya(B, 11, 5); S.botT = S0.botT = 1e9; for (let i = 0; i < 150; i++) { shag(S, P, 1 / 30); shag(S0, B, 1 / 30); } ok(S.doma[1].n - 15 > (S0.doma[1].n - 15) * 1.6, 'Трон Котлеты не растёт быстрее'); }
  { const iv = s => +((s.match(/<meta name="neon-versiya" content="(\d+)"/) || [])[1] || 0), html = readFileSync(new URL('./index.html', import.meta.url), 'utf8'); ok(iv(html) === RAW.versiya && iv(html.replace(/content="\d+"(?=><!-- = versiya)/, 'content="1"')) !== RAW.versiya, `test_svezhaya_stranica: в index.html метка версии ${iv(html)} = versiya ${RAW.versiya} в neon.json (иначе старая страница из кэша не узнает, что отстала); самопроверка: метка 1 ловится`); }
  ok(!primenit(D, vybrat(D.opyty, { lestnica: 'vykl', put: 'vykl' })).lestnica, 'галочка не выключает лестницу');
  { const P = primenit(D, vybrat(D.opyty, { lestnica: 'vykl' })); ok(P.lestnica && P.karta && P.sektora, 'test_karta_vsegda: при походе снятая галочка ступеней гасит карту — на главном пустой экран (Роман 05.12)'); }
  let pob = [0, 0, 0]; for (const [k, st] of [[0, 1], [1, 15], [2, 30]]) for (let sd = 1; sd <= 20; sd++) { const P = primenit(D, vybrat(D.opyty, {})), ur = nastroit(P, sopernik(L, SP, st)), S = novayaPartiya(P, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 2.5; botHod(S, P, 1, 0.1); } } if (S.itog === 1) pob[k]++; }
  console.log(`ПАСПОРТ: лестница, ступеней ${SP.length}; игрок с ходом раз в 2,5 с побеждает на ступени 1: ${pob[0]}/20, на 15: ${pob[1]}/20, на 30: ${pob[2]}/20`); ok(pob[0] >= 15 && pob[2] <= pob[0] && pob[2] >= 1, 'лестница не растёт по сложности или вершина непроходима: ' + pob); }
// 6. сшибка на дороге: 20 на 12 — прошли 16 ± 1; 10 на 10 — никто; без галочки воины проходят насквозь
{ const { primenit, vybrat } = await import('./opyty.js'); const boj = (a, b, opyty = {}) => { const P = primenit(D, vybrat(D.opyty, { rezh: 'vykl', cep: 'vykl', kombo: 'vykl', ...opyty })), S = novayaPartiya(P, 7, 0); S.botT = 1e9; S.doma = S.doma.slice(0, 2); S.doma[0].n = a * 2; S.doma[1].n = b * 2; P.doma.hq.potolok = 999; P.doma.hq.rost = 0;
    poslat(S, P, 0, 1); poslat(S, P, 1, 0); let ev = null; for (let i = 0; i < 12 * 30; i++) { shag(S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'sshibka') ev = e; S.sob.length = 0; } return { ev, S }; };
  const r1 = boj(20, 12, { sshibka: 'vkl' }), r2 = boj(10, 10, { sshibka: 'vkl' }), r3 = boj(10, 10); /* Роман 13.12: сшибка по умолчанию выключена — без ручной галочки воины проходят насквозь */
  ok(r1.ev && r1.ev.vlad === 1 && Math.abs(r1.ev.proshlo - 16) <= 1 && r1.ev.a === 20 && r1.ev.b === 12, 'сшибка 20 на 12: ' + JSON.stringify(r1.ev)); ok(Math.abs(r1.S.doma[0].n - 20) < 0.01, 'до Трона игрока дошли чужие, хотя их смяли: ' + r1.S.doma[0].n);
  ok(r2.ev && r2.ev.vlad === 0 && r2.ev.proshlo === 0 && r2.S.doma[1].n === 10 && r2.S.doma[0].n === 10, 'сшибка 10 на 10 не ничья'); ok(!r3.ev && r3.S.doma[0].n < 10, 'без галочки сшибка осталась');
  console.log(`ПАСПОРТ: сшибка, 20 на 12 прошло ${r1.ev && r1.ev.proshlo}, 10 на 10 прошло ${r2.ev && r2.ev.proshlo}`); }
// 7. шляпа законов: каждая третья партия обычная, 👎 и снятая галочка не выпадают, 👍 выпадает чаще; каждый закон играется до конца
{ const { primenit, vybrat, galki } = await import('./opyty.js'); const { shlyapa, razgon } = await import('./zakony.js'); const { vesVoina } = await import('./sim.js'); const SP = RAW.opyty, Z = RAW.zakony, zak = SP.filter(o => o.zakon).map(o => o.k);
  let x = 1; const r = () => (x = (x * 16807) % 2147483647) / 2147483647, g = galki(SP, Object.fromEntries(zak.map(k => [k, k === 'veter' ? 'vykl' : 'vkl']))), sch = {}; let pusto = 0;
  for (let n = 0; n < 900; n++) { const k = shlyapa(SP, g, { kom: 1, razgon: -1 }, n, Z, r); if (n % 3 === 0) { if (k) pusto++; } else sch[k] = (sch[k] || 0) + 1; }
  ok(zak.length >= 7 && pusto === 0 && !sch.veter && !sch.razgon && !sch.null && sch.kom > sch.popkorn * 2 && zak.filter(k => sch[k]).length === zak.length - 2, 'шляпа тянет не так: ' + JSON.stringify(sch));
  ok(razgon(RAW.razgon, 0) === 1 && Math.abs(razgon(RAW.razgon, 31) - 1.44) < 1e-9 && razgon(RAW.razgon, 999) === RAW.razgon.max, 'разгон считает не так');
  const stroki = [];
  for (const k of zak) { const P = primenit(RAW, vybrat(SP, {}, k)); ok(!!P[k] && zak.every(q => q === k || !P[q]), 'в партии не один закон: ' + k); let pob = 0; const dl = [];
    for (let sd = 1; sd <= 20; sd++) { const S = novayaPartiya(P, sd, 2); let t = 2; while (!S.itog && S.t < 400) { shag(S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 2; botHod(S, P, 1, 0.1); } } if (S.itog === 1) pob++; dl.push(S.t); ok(S.itog !== 0, `закон ${k}, расклад ${sd}: партия не кончилась за 400 с`); }
    dl.sort((a, b) => a - b); stroki.push(`${k} ${pob}/20, ${dl[10].toFixed(0)} с`); ok(pob >= 8 && pob <= 20 && dl[10] > 12, `закон ${k}: побед ${pob}/20, середина ${dl[10]}`); }
  { const P = primenit(RAW, vybrat(SP, {}, 'popkorn')); for (let sd = 1; sd <= 10; sd++) { const S = novayaPartiya(P, sd, 0); ok(S.doma.length >= 20, `попкорн ${sd}: башен ${S.doma.length}`); for (const a of S.doma) for (const b of S.doma) if (a.id < b.id) ok(Math.hypot(a.x - b.x, a.y - b.y) >= P.pole.mezhdu - 1e-6, 'попкорн: башни слиплись'); } }
  { const P = primenit(RAW, vybrat(SP, {}, 'kom')); ok(Math.abs(vesVoina(P, { put: 10 }) - 1.8) < 1e-9 && vesVoina(P, { put: 99 }) === P.kom.max && vesVoina(D, { put: 10 }) === 1, 'снежный ком весит не так'); }
  { const P = primenit(RAW, vybrat(SP, { rezh: 'vykl' }, 'obmen')), S = novayaPartiya(P, 4, 0); S.botT = 1e9; S.t = 30; S.doma[0].n = 28; S.doma[1].n = 3; poslat(S, P, 0, 1); let skoro = 0, byl = 0, vPuti = 0; for (let i = 0; i < 30 * 14 && !byl; i++) { shag(S, P, 1 / 30); for (const e of S.sob) { if (e.tip === 'obmen_skoro') skoro++; if (e.tip === 'obmen') { byl++; vPuti = S.voiny.filter(w => w.vlad === 1).length; } } S.sob.length = 0; if (S.itog) break; }
    ok(skoro === 1 && byl === 1 && S.doma[1].n > S.doma[0].n, `обмен не случился или не поменял: скоро ${skoro}, был ${byl}, троны ${S.doma[0].n.toFixed(0)}/${S.doma[1].n.toFixed(0)}`); }
  { const P = primenit(RAW, vybrat(SP, {}, 'syurpriz')), S = novayaPartiya(P, 3, 0); const dar = S.doma.filter(d => d.dar); ok(dar.length === 2 && dar.every(d => d.vlad === 0) && Math.abs(dar[0].x + dar[1].x) < 1e-6, 'подарок не над парой ничьих'); }
  console.log('ПАСПОРТ: законы стола, игрок с ходом раз в 2 с против соперника 2 (побед, середина партии): ' + stroki.join('; ')); }
// 8. со всеми снятыми галочками неон играет ровно как зафиксированная первая версия (proby/bashni): те же числа, тот же исход и та же длина партии
{ const b = await import('../bashni/sim.js'), { primenit, vybrat } = await import('./opyty.js'), DB = JSON.parse(readFileSync(new URL('../bashni/bashni.json', import.meta.url))), P = primenit(RAW, vybrat(RAW.opyty, Object.fromEntries(RAW.opyty.map(o => [o.k, 'vykl']))));
  for (const t of ['hq', 'korzina', 'korobok', 'katushka']) for (const k in DB.doma[t]) if (k !== 'imya') ok(P.doma[t][k] === DB.doma[t][k], `число ${t}.${k} не как в первой версии: ${P.doma[t][k]} и ${DB.doma[t][k]}`);
  ok(JSON.stringify(P.bot) === JSON.stringify(DB.bot) && JSON.stringify(P.voin) === JSON.stringify(DB.voin) && JSON.stringify(P.nichyi) === JSON.stringify(DB.nichyi) && JSON.stringify(P.pole) === JSON.stringify(DB.pole) && P.posyl.dolya === DB.posyl.dolya, 'числа соперника, воина или поля не как в первой версии');
  const igra = (m, Q, ur, sd) => { const S = m.novayaPartiya(Q, sd, ur); let t = 2; while (!S.itog && S.t < 600) { m.shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3; m.botHod(S, Q, 1, 0.15); } } return S.itog + ' ' + S.t.toFixed(2); };
  let ravno = 0; for (let sd = 1; sd <= 12; sd++) { const x = igra(b, DB, sd % 6, sd * 17), y = igra({ novayaPartiya, shag, botHod }, P, sd % 6, sd * 17); if (x === y) ravno++; else console.log(`  расклад ${sd}: первая версия ${x}, неон ${y}`); }
  console.log(`ПАСПОРТ: неон без галочек против первой версии: одинаковых партий ${ravno}/12`); ok(ravno === 12, 'неон без галочек играет не как первая версия'); }
// 9. наборы чисел: кнопка ставит группу галочек разом, каждая правка меняет своё число и ничего больше, а «Лёгкий неон» и вправду легче
{ const { primenit, vybrat, galki, nabor, postavitNabor } = await import('./opyty.js'), { nastroit, sopernik } = await import('./lestnica.js'), ch = RAW.opyty.filter(o => o.gruppa === 'chisla' && !o.vne).map(o => o.k), bez = k => { const P = primenit(D, vybrat(D.opyty, { kombo: 'vkl', ...(k ? { [k]: 'vkl' } : {}) })); return P; };
  ok(ch.length === 6 && nabor(RAW, {}) === 'original', 'без выбора стоит не оригинал: ' + nabor(RAW, {})); const r = postavitNabor(RAW, {}, 'legkij'); ok(nabor(RAW, r) === 'legkij' && ch.every(k => galki(RAW.opyty, r)[k] === RAW.nabory.spisok[1].vkl.includes(k)), 'кнопка «Лёгкий неон» не поставила все галочки');
  ok(nabor(RAW, { ...r, cep: 'vykl' }) === 'svoi' && nabor(RAW, postavitNabor(RAW, r, 'original')) === 'original', 'свой набор или возврат к оригиналу не распознан');
  const P0 = bez(), raz = k => { const P = bez(k), o = []; for (const q of new Set([...Object.keys(P0), ...Object.keys(P)])) if (JSON.stringify(P0[q]) !== JSON.stringify(P[q])) o.push(q); return o.join(); };
  ok(raz('myag_sop') === 'bot' && bez('myag_sop').bot.dumaet_s[0] === 6, 'правка соперника: ' + raz('myag_sop')); ok(raz('myag_tron') === 'doma' && bez('myag_tron').doma.hq.potolok === 30 && bez('myag_tron').doma.hq.bronya === 2.5, 'правка Трона: ' + raz('myag_tron'));
  ok(raz('myag_lest') === 'lestnica' && raz('seriya_moya') === 'kombo' && raz('rezh') === 'rezh' && raz('cep') === 'cep', 'правка задела чужой раздел');
  ok(!primenit(D, vybrat(D.opyty, { seriya_moya: 'vkl', kombo: 'vykl' })).kombo, 'правка серий вернула выключенные серии');
  { const P = bez('myag_lest'), Q = bez(); ok(nastroit(P, sopernik(P.lestnica, D.soperniki.spisok, 1)) === 0 && nastroit(Q, sopernik(Q.lestnica, D.soperniki.spisok, 1)) === 1 && nastroit(bez('myag_lest'), sopernik(P.lestnica, D.soperniki.spisok, 19)) === nastroit(bez(), sopernik(Q.lestnica, D.soperniki.spisok, 19)), 'разбег лестницы не тот'); }
  { const seriya = k => { let n = 0; for (let sd = 1; sd <= 6; sd++) { const P = bez(k), S = novayaPartiya(P, sd, 5); for (let i = 0; i < 40 * 30 && !S.itog; i++) { shag(S, P, 1 / 30); n += S.sob.filter(e => e.tip === 'kombo' && e.vlad === 2).length; S.sob.length = 0; } } return n; };
    const a = seriya(), b = seriya('seriya_moya'); ok(a >= 1 && b === 0, `серия соперника: в оригинале ${a}, при «только у тебя» ${b}`); }
  const dolya = ruch => { let p = 0; for (let sd = 1; sd <= 30; sd++) { const P = primenit(D, vybrat(D.opyty, ruch)), ur = nastroit(P, sopernik(P.lestnica, D.soperniki.spisok, 5)), S = novayaPartiya(P, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3.5; botHod(S, P, 1, 0.15); } } if (S.itog === 1) p++; } return p; };
  const or = dolya({}), le = dolya(postavitNabor(RAW, {}, 'legkij')); console.log(`ПАСПОРТ: наборы чисел, правок ${ch.length}; робот с ходом раз в 3,5 с на ступени 5 побеждает в оригинале ${or}/30, в лёгком неоне ${le}/30`); ok(le > or, 'лёгкий неон не легче оригинала'); }
// 10. дорога к Императору: босс на каждой пятой ступени крепче, ниже начала лиги не падаешь, без галочек всё по-старому
{ const { primenit, vybrat } = await import('./opyty.js'), { nastroit, sopernik, posle, boss } = await import('./lestnica.js'), SP = D.soperniki.spisok, P = primenit(D, vybrat(D.opyty, { sektora: 'vykl' })), B = primenit(D, vybrat(D.opyty, { put: 'vykl', myagkoe: 'vykl' })); // без секторов: лиги по пять; с секторами — раздел 22
  ok(P.put && P.lestnica.pol && !B.put && !B.lestnica.pol, 'галочки дороги не включают или не выключают её'); ok([5, 10, 30].every(n => boss(P, n, SP.length)) && ![1, 4, 6, 31, 35].some(n => boss(P, n, SP.length)) && !boss(B, 5, SP.length), 'боссы не на пятых ступенях');
  { const s = sopernik(P.lestnica, SP, 5); s.boss = true; const Q = primenit(D, vybrat(D.opyty, {})); nastroit(Q, s); ok(Q.sop.start === P.put.boss.start, 'у босса нет прибавки на Троне: ' + Q.sop.start); }
  const pad = (L, st) => posle(L, { stupen: st, podryad: 0, shchit: false, rekord: st }, false);
  ok(pad(P.lestnica, 6).chto === 'pol' && pad(P.lestnica, 6).sost.stupen === 6 && pad(P.lestnica, 7).sost.stupen === 6 && pad(P.lestnica, 1).chto === 'dno', 'мягкое падение: с 6-й упал или с 7-й не упал');
  ok(pad(B.lestnica, 6).sost.stupen === 5 && pad(B.lestnica, 6).chto === 'vniz', 'без галочки падение не как раньше');
  console.log(`ПАСПОРТ: дорога, боссов ${SP.filter((_, i) => boss(P, i + 1, SP.length)).length} из ${SP.length} ступеней; с 6-й ступени при поражении остаёшься на ${pad(P.lestnica, 6).sost.stupen}, без галочки на ${pad(B.lestnica, 6).sost.stupen}`); }
// 11. «Натяжение» галочкой: числа партии не трогает, встроенный бот молчит, соперник всё равно ходит, сила после победы растёт
if (!existsSync(new URL('./natyag.js', import.meta.url))) console.log('ПАСПОРТ: подстройка — модуля natyag.js в этой сборке нет, игра идёт без галочки'); else { const NT = await import('./natyag.js'), NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url))), { primenit, vybrat } = await import('./opyty.js');
  ok(JSON.stringify(primenit(D, vybrat(D.opyty, { natyag: 'vkl' }))) === JSON.stringify(primenit(D, vybrat(D.opyty, {}))) && vybrat(D.opyty, {}).natyag === true && (await import('./opyty.js')).nabor(RAW, { natyag: 'vykl' }) === 'original', 'галочка подстройки меняет числа партии, выключена или сбивает набор сложности');
  const P = primenit(D, vybrat(D.opyty, { natyag: 'vkl' })), S = novayaPartiya(P, 3, 0), T = NT.nachalo(NJ, S, P, NT.novoe(NJ).s); let hodov = 0;
  for (let i = 0; i < 40 * 30 && !S.itog; i++) { shag(S, P, 1 / 30); NT.shag(NJ, T, S, P, 1 / 30); if (S.voiny.some(w => w.vlad === 2)) hodov++; S.sob.length = 0; }
  const s0 = NT.novoe(NJ), s1 = NT.posle(NJ, s0, true, 0.2), s2 = NT.posle(NJ, s0, false, 0.2);
  console.log(`ПАСПОРТ: подстройка, за 40 с без игрока кадров с воинами соперника ${hodov}; сила ${s0.s.toFixed(2)} → после победы ${s1.s.toFixed(2)}, после поражения ${s2.s.toFixed(2)}`); ok(S.botT === Infinity && hodov > 0 && s1.s > s0.s && s2.s < s0.s, 'подстройка не ходит или сила не движется'); }
// 12. свита и шаг по дороге — только вид: числа партии и сама партия с ними и без них одинаковы; у каждого соперника есть фраза свиты
{ const { primenit, vybrat } = await import('./opyty.js'), cl = P => { const Q = JSON.parse(JSON.stringify(P)); delete Q.svita; delete Q.shag; return JSON.stringify(Q); }, A = primenit(D, vybrat(D.opyty, { svita: 'vkl' })), B = primenit(D, vybrat(D.opyty, { svita: 'vykl', shag: 'vykl' }));
  ok(A.svita && A.shag && !B.svita && !B.shag && cl(A) === cl(B), 'свита или шаг меняют числа партии'); ok(!vybrat(D.opyty, {}).svita && D.soperniki.spisok.every(s => !s.fraza && !s.fraza_svity && s.imya.length <= 18) && !D.lestnica.repliki && new Set(D.soperniki.spisok.map(s => s.e)).size === 30, 'спутники включены сами, у систем остались реплики или значки повторяются');
  const igra = P => { const S = novayaPartiya(P, 9, 2); let t = 2; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 2.5; botHod(S, P, 1, 0.1); } } return S.itog + ' ' + S.t.toFixed(2) + ' ' + S.poslano; };
  const x = igra(A), y = igra(B); console.log(`ПАСПОРТ: спутники, говорящих систем ${D.soperniki.spisok.filter(s => s.fraza || s.fraza_svity).length}; партия со спутниками «${x}», без них «${y}»`); ok(x === y, 'партия со свитой идёт иначе'); }
// 13. сторож: строчный комментарий в main.js не должен съедать код за собой (так в «Неон 6–7» пропала карточка системы перед партией)
{ const m = readFileSync(new URL('./main.js', import.meta.url), 'utf8'); ok(/^\s*S\.kasaniy = 0; pokazatSop\(\);/m.test(m) && !m.split('\n').some(l => /\/\/ [^'"`]*; [a-zA-Z.]+\(\);/.test(l)), 'в main.js код спрятан за комментарием'); }
{ const t = readFileSync(new URL('./test_neon.mjs', import.meta.url), 'utf8'); ok(!t.split('\n').some(l => /\); \/\/ [^'"`]*; (console\.log|ok)\(/.test(l)), 'в test_neon.mjs код спрятан за комментарием'); }
// 14. своя аномалия: системы 1–4 без закона, с 5-й у каждой свой (без Разгона и Обмена, без двух одинаковых подряд); 👎 и снятая галочка — не приносит; ком и кипяток только у хозяина
{ const { primenit, vybrat, galki } = await import('./opyty.js'), { nastroit, sopernik, stol, hozyain } = await import('./lestnica.js'), { vesVoina } = await import('./sim.js'), SP = RAW.soperniki.spisok, g = galki(RAW.opyty, { sektora: 'vykl' }), z = n => stol(RAW, g, {}, sopernik(RAW.lestnica, SP, n)); // прежняя раскладка аномалий; сектора — раздел 22
  ok([1, 2, 3, 4].every(n => !z(n)) && SP.every((s, i) => i < 4 || (z(i + 1) && !['razgon', 'obmen'].includes(z(i + 1)) && z(i + 1) !== z(i))), 'аномалии по системам не те'); ok(z(30) === 'kom' && z(9) === 'kom' && z(35), 'аномалия 30-й, 9-й или дальнего космоса не та');
  ok(!stol(RAW, g, { kom: -1 }, sopernik(RAW.lestnica, SP, 9)) && !stol(RAW, galki(RAW.opyty, { stol: 'vykl' }), {}, sopernik(RAW.lestnica, SP, 9)) && !stol(RAW, galki(RAW.opyty, { put: 'vykl' }), {}, sopernik(RAW.lestnica, SP, 9)), 'закон с 👎 или при снятой галочке всё равно принесён');
  const P = primenit(RAW, vybrat(RAW.opyty, {}, 'kom')); ok(hozyain(P, 'kom') && vesVoina(P, { put: 10, vlad: 2 }) > 1.2 && vesVoina(P, { put: 10, vlad: 1 }) === 1, 'в системе с комом комом катятся не только воины хозяина'); ok(hozyain(primenit(RAW, vybrat(RAW.opyty, {}, 'veter')), 'veter') === '', 'ветер стал перекошенным');
  { const K = primenit(RAW, vybrat(RAW.opyty, {}, 'kipyatok')); hozyain(K, 'kipyatok'); const S = novayaPartiya(K, 4, 0); S.botT = 1e9; S.doma[0].n = 59; S.doma[1].n = 59; let moi = 0, ego = 0; for (let i = 0; i < 90; i++) { shag(S, K, 1 / 30); for (const e of S.sob) if (e.tip === 'kipit') e.vlad === 1 ? moi++ : ego++; S.sob.length = 0; } ok(moi === 0 && ego > 0, `кипяток хозяина: кипели мои ${moi}, его ${ego}`); }
  const dolya = (st, svoj) => { let p = 0; for (let sd = 1; sd <= 20; sd++) { const s = sopernik(RAW.lestnica, SP, st), zk = svoj ? z(st) : null, Q = primenit(RAW, vybrat(RAW.opyty, {}, zk)); s.boss = st % 5 === 0; const ur = nastroit(Q, s); if (zk) hozyain(Q, zk); const S = novayaPartiya(Q, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3.5; botHod(S, Q, 1, 0.15); } } if (S.itog === 1) p++; } return p; };
  console.log('ПАСПОРТ: своя аномалия, систем с ней ' + SP.filter((_, i) => z(i + 1)).length + ' из 30; робот (ход раз в 3,5 с) побед из 20 без неё → с ней: ' + [5, 6, 7, 8, 9, 10, 13, 14].map(n => `${n} ${z(n)} ${dolya(n, false)}→${dolya(n, true)}`).join('; ')); }
// 15. вызов дня: в один день одна система и расклад, в разные дни разные; система от ot до do со своей аномалией; галочка убирает раздел
{ const { primenit, vybrat } = await import('./opyty.js'), { vyzov, sopernik } = await import('./lestnica.js'), V = RAW.vyzov, dni = Array.from({ length: 60 }, (_, i) => vyzov(V, 20800 + i));
  ok(JSON.stringify(vyzov(V, 20800)) === JSON.stringify(vyzov(V, 20800)) && dni.every(v => v.stupen >= V.ot && v.stupen <= V.do && sopernik(RAW.lestnica, RAW.soperniki.spisok, v.stupen).zakon) && new Set(dni.map(v => v.semya)).size === 60 && new Set(dni.map(v => v.stupen)).size >= 12, 'вызов дня: система или расклад не те');
  ok(primenit(RAW, vybrat(RAW.opyty, {})).vyzov && !primenit(RAW, vybrat(RAW.opyty, { vyzov: 'vykl' })).vyzov, 'галочка вызова дня не работает'); console.log(`ПАСПОРТ: вызов дня, за 60 дней разных систем ${new Set(dni.map(v => v.stupen)).size}, от ${Math.min(...dni.map(v => v.stupen))} до ${Math.max(...dni.map(v => v.stupen))}`); }
// 16. чистка по голосам Романа 03.12: всё с 👎 выключено по умолчанию
{ const { galki } = await import('./opyty.js'), g = galki(RAW.opyty, {}); ok(['myag_sop', 'myag_tron', 'myag_lest', 'seriya_moya', 'cep', 'svita', 'slava', 'takt', 'kombo', 'golos'].every(k => g[k] === false) && !g.sshibka && g.stol && RAW.chistka >= 11, 'новинка с пальцем вниз включена сама'); }
// 17. вселенная растёт: сшибки греют её, набралось iskr — рядом рождается ничья планета; не в тесноте, не чаще pauza_s, не больше max; без сшибки и без галочки не рождает
{ const { primenit, vybrat } = await import('./opyty.js'), { nastroit, sopernik } = await import('./lestnica.js'), { rodit } = await import('./sim.js'), Q = () => primenit(RAW, vybrat(RAW.opyty, {})), P = Q(), R = P.rozhd;
  ok(R && !P.sshibka && R.boj > 0 && !primenit(RAW, vybrat(RAW.opyty, { rozhd: 'vykl' })).rozhd && primenit(RAW, vybrat(RAW.opyty, { sshibka: 'vkl' })).sshibka, 'галочка рождения не работает или сшибка включена сама');
  { /* test_zvezda_iz_boya (Роман 13.12: сшибка выключена): вселенную греет бой у планеты соперника; удар в ничью не греет; самопроверка: без числа boj звезда не родится */
    const boj = (vlad, lomat) => { const B = Q(); if (lomat) delete B.rozhd.boj; B.doma.hq.rost = 0; const S = novayaPartiya(B, 3, 0), n0 = S.doma.length, c = S.doma.find(d => d.vlad === 0); S.botT = 1e9; c.vlad = vlad; c.n = 200; S.doma[0].n = 4 * Math.ceil(B.rozhd.iskr / B.rozhd.boj); poslat(S, B, 0, c.id); for (let i = 0; i < 30 * 40; i++) { shag(S, B, 1 / 30); S.sob.length = 0; } return S.doma.length - n0; };
    const a = boj(2), b = boj(0), l = boj(2, true); ok(a >= 1 && b === 0 && l === 0, `звезда из боя: удар в планету соперника родил ${a} (надо ≥ 1), в ничью ${b} (надо 0), без boj ${l} (надо 0)`); console.log(`ПАСПОРТ: звезда из боя — заказано: рождение от ${Math.ceil(R.iskr / R.boj)} ударов в планету соперника; вышло: родилось ${a}, от ударов в ничью ${b}, без числа boj ${l}`); }
  { const S = novayaPartiya(P, 3, 0), n0 = S.doma.length; ok(rodit(S, P, 0.3, 0.2, R.iskr - 1) === null && S.doma.length === n0, 'звезда родилась раньше срока'); const d = rodit(S, P, 0.3, 0.2, 1);
    ok(d && d.vlad === 0 && S.doma.length === n0 + 1 && d.id === n0 && S.doma.every(q => q === d || Math.hypot(q.x - d.x, q.y - d.y) >= R.mezhdu - 1e-9) && Math.abs(d.x) <= P.pole.shir / 2 - R.kraj && S.sob.some(e => e.tip === 'rozhd' && e.dom === d.id && e.ot), 'звезда не родилась, не ничья или в тесноте: ' + JSON.stringify(d));
    ok(rodit(S, P, 0.3, 0.2, 99) === null, 'вторая звезда родилась без паузы'); S.t += R.pauza_s; const d2 = rodit(S, P, S.doma[0].x, S.doma[0].y, 99); ok(d2 && Math.hypot(d2.x - S.doma[0].x, d2.y - S.doma[0].y) >= R.mezhdu - 1e-9, 'звезда у Гнезда не отлетела на свободное место');
    for (let i = 0; i < 9; i++) { S.t += R.pauza_s; rodit(S, P, 0, 0, 99); } ok(S.rozhdeno === R.max, 'звёзд за партию больше max: ' + S.rozhdeno); }
  let rod = 0, bez = 0, mx = 0, T = []; const N = 40; for (let sd = 1; sd <= N; sd++) { const B = Q(), ur = nastroit(B, sopernik(B.lestnica, RAW.soperniki.spisok, 1 + sd % 12)), S = novayaPartiya(B, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, B, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 2.5; botHod(S, B, 1, 0.15); } } rod += S.rozhdeno || 0; if (!S.rozhdeno) bez++; mx = Math.max(mx, S.doma.length); T.push(S.t); }
  T.sort((a, b) => a - b); console.log(`ПАСПОРТ: звезда из боя, 40 партий робота: рождений на партию ${(rod / N).toFixed(2)}, партий без рождения ${bez}, планет на поле не больше ${mx}, партия ${Math.round(T[0])}–${Math.round(T[N - 1])} с, середина ${Math.round(T[N / 2])} с`);
  ok(rod / N >= 0.8 && bez <= N / 3 && mx <= R.planet_max && T[N - 1] < 600 && T[N / 2] > 20 && T[N / 2] < 120, 'звёзды рождаются слишком редко, поле переполнено или партии не той длины'); }
// 18. живая сеть: только вид (партия с ней и без неё один в один), у каждого узла есть нить, нити не длиннее daleko, всё влезает в запас квадратов даже на поле попкорна с рождёнными звёздами; галочка убирает
{ const { primenit, vybrat } = await import('./opyty.js'), { sozdatSet } = await import('./set.js'), { rodit } = await import('./sim.js'), A = primenit(RAW, vybrat(RAW.opyty, {})), B = primenit(RAW, vybrat(RAW.opyty, { set: 'vykl' })), V = RAW.set;
  ok(A.set && !B.set, 'галочка живой сети не работает'); const igra = P => { const S = novayaPartiya(P, 9, 2); let t = 2; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 2.5; botHod(S, P, 1, 0.1); } } return S.itog + ' ' + S.t.toFixed(2) + ' ' + S.poslano; }; ok(igra(A) === igra(B), 'живая сеть меняет партию');
  class At { constructor(a) { this.array = a; } } const geo = { attributes: {}, n: 0 }, T3 = { BufferGeometry: class { constructor() { this.attributes = geo.attributes; } setAttribute(k, a) { this.attributes[k] = a; } setIndex() {} setDrawRange(a, n) { geo.n = n / 6; } }, BufferAttribute: At, Mesh: class {}, MeshBasicMaterial: class {}, AdditiveBlending: 1 };
  const set = sozdatSet(T3, { add() {} }, null, V), CV = [0x8888aa, 0x22ddff, 0xff3377]; let mxq = 0, mxL = 0, odinok = 0, reber = [];
  for (const zk of [null, 'popkorn']) for (let sd = 1; sd <= 12; sd++) { const P = primenit(RAW, vybrat(RAW.opyty, {}, zk)), S = novayaPartiya(P, sd, 1); for (let i = 0; i < 3; i++) { S.t += 99; rodit(S, P, 0, i - 1, 99); } for (let i = 0; i < 400; i++) set.obnovit(S, P, i / 30, 1 / 30, CV);
    const E = set.rebra(); reber.push(E.length); mxq = Math.max(mxq, geo.n); for (const e of E) mxL = Math.max(mxL, Math.hypot(S.doma[e.a].x - S.doma[e.b].x, S.doma[e.a].y - S.doma[e.b].y)); odinok += S.doma.filter(d => !E.some(e => e.a === d.id || e.b === d.id)).length; }
  console.log(`ПАСПОРТ: живая сеть, 24 поля (12 обычных, 12 попкорн, по 3 рождённые звезды): нитей ${Math.min(...reber)}–${Math.max(...reber)}, квадратов не больше ${mxq} из ${V.kvadratov}, самая длинная нить ${mxL.toFixed(1)}, узлов без нити ${odinok}`);
  ok(mxq > 100 && mxq < V.kvadratov * 0.9 && mxL <= V.daleko && odinok <= 2 && [...geo.attributes.position.array.slice(0, mxq * 12)].every(Number.isFinite), 'живая сеть: нити не строятся, не влезают в запас или узлы висят без нитей'); }
// 19. узлы врастают в сеть: галочка убирает отростки, не трогая сеть; нить к рождённой звезде растёт от старого узла (rost 0 → 1 за rost_s), отростков на кадре столько, сколько заказано
{ const { primenit, vybrat } = await import('./opyty.js'), { sozdatSet } = await import('./set.js'), { rodit } = await import('./sim.js'), A = primenit(RAW, vybrat(RAW.opyty, {})), B = primenit(RAW, vybrat(RAW.opyty, { usiki: 'vykl' })), U = RAW.set.usiki;
  ok(A.set.usiki && B.set && !B.set.usiki && !primenit(RAW, vybrat(RAW.opyty, { set: 'vykl' })).set, 'галочка отростков не работает или гасит всю сеть');
  class At { constructor(a) { this.array = a; } } const geo = { n: 0 }, T3 = { BufferGeometry: class { constructor() { this.attributes = {}; } setAttribute(k, a) { this.attributes[k] = a; } setIndex() {} setDrawRange(a, n) { geo.n = n / 6; } }, BufferAttribute: At, Mesh: class {}, MeshBasicMaterial: class {}, AdditiveBlending: 1 }, CV = [0x8888aa, 0x22ddff, 0xff3377];
  const kv = P => { const set = sozdatSet(T3, { add() {} }, null, RAW.set), S = novayaPartiya(P, 3, 1); for (let i = 0; i < 90; i++) set.obnovit(S, P, i / 30, 1 / 30, CV); return [geo.n, set, S]; }, [qa, set, S] = kv(A), [qb] = kv(B);
  const Ue = A.neyron && A.neyron.usiki ? { ...U, ...A.neyron.usiki } : U, naUsik = Ue.segmentov + (Ue.vetka ? 2 * (Ue.vetki || [0.5]).length : 0) + (Ue.konchik ? 1 : 0); // живой узел: свои отростки с веткой
  ok(Math.abs(qa - qb - S.doma.length * Ue.n * naUsik) <= 2 * set.rebra().length, `отростков не столько: разница ${qa - qb}, планет ${S.doma.length}`); // сигналы на нитях случайны: по 2 квадрата на нить
  S.t += 99; const d = rodit(S, A, 0, 0, 99); set.obnovit(S, A, 4, 1 / 30, CV); const nov = set.rebra().filter(e => e.b === d.id), star = set.rebra().filter(e => e.b !== d.id);
  ok(nov.length > 0 && nov.every(e => e.rost < 0.1) && star.every(e => e.rost === 1), 'нить к рождённой звезде не растёт или старые нити сбросились'); for (let i = 0; i < Math.ceil(U.rost_s * 30) + 2; i++) set.obnovit(S, A, 4, 1 / 30, CV); ok(nov.every(e => e.rost === 1), 'нить к звезде не доросла за rost_s');
  console.log(`ПАСПОРТ: узлы врастают в сеть, отростков на планету ${U.n} (на тесном поле ${U.n_mnogo}), квадратов с ними ${qa}, без них ${qb}; нитей к новой звезде ${nov.length}, растут ${U.rost_s} с`); }
// 20. карта-сеть: 30 узлов в границах и не слипаются, сеть связна и гуще бус; свои нити горят только между взятыми; нить к только что взятой растёт; галочка возвращает список
{ const { primenit, vybrat } = await import('./opyty.js'), { mesta, niti, kartaSvg } = await import('./karta.js'), K = RAW.karta, SP = RAW.soperniki.spisok, M = mesta(K, SP.length), E = niti(K, M); let mn = 1e9; for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) mn = Math.min(mn, Math.hypot(M[i].x - M[j].x, M[i].y - M[j].y));
  ok(M.length === 30 && M.every(p => p.x >= K.r * 2 && p.x <= K.shir - K.r * 2 && p.y >= K.r * 2 && p.y <= K.vys - K.r * 2) && mn >= K.r * 2.6 && M[0].y > M[29].y + K.vys / 2, `узлы карты за краем или слиплись: ближайшие на ${mn.toFixed(1)}`); ok(E.length >= 40 && E.length <= 70 && M.every((_, i) => i === 0 || E.some(e => e[1] === i && e[0] === i - 1)), 'сеть карты не связна или не та по густоте: ' + E.length);
  const sv = (tr, st, nov) => kartaSvg(K, SP, tr, st, nov, 5), n = (t, re) => (t.match(re) || []).length, t0 = sv([], 1, 0), t7 = sv([1, 2, 3, 4, 5, 6, 7], 8, 7), svoi = E.filter(e => e[1] < 7).length;
  ok(n(t0, /class="kn s/g) === 0 && n(t0, /class="ku0 tut/g) === 1 && n(t0, /class="ku0 moj/g) === 0, 'пустая карта уже горит'); ok(n(t7, /class="kn s/g) === svoi && n(t7, /class="ku0 moj/g) === 7 && /data-n="8"/.test(t7.match(/<g class="ku0 tut[^>]*>/)[0]) && n(t7, /class="kn s rost"/g) === E.filter(e => e[1] === 6 && e[0] < 7).length && n(sv([1, 2, 3, 4, 5, 6, 7], 8, 0), / rost"/g) === 0, 'свои нити, узлы или растущая нить на карте не те');
  ok(!/dasharray|stroke-dash/.test(t7), 'на карте пунктир'); ok(n(t0, /<g class="ku0/g) === 1 + K.vidno + 1 && n(t7, /<g class="ku0/g) === 7 + 1 + K.vidno + 1 && n(sv(SP.map((_, i) => i + 1), 31, 0), /<g class="ku0 moj/g) === 30, 'сеть карты не вырастает с победами: узлов видно не столько'); ok(primenit(RAW, vybrat(RAW.opyty, {})).karta && !primenit(RAW, vybrat(RAW.opyty, { karta: 'vykl' })).karta && !primenit(RAW, vybrat(RAW.opyty, { put: 'vykl' })).karta, 'галочка карты не работает');
  console.log(`ПАСПОРТ: карта-сеть, узлов ${M.length}, нитей ${E.length}, ближайшие узлы на ${mn.toFixed(1)} при радиусе ${K.r}; при 7 взятых горит нитей ${svoi}, растёт ${n(t7, /class="kn s rost"/g)}`); }
// 21. тема «живая сеть»: в словах, которые видит игрок, нет роя, Гнезда, воинов и «системы»; слова «нейросеть» в игре нет; имена узлов короткие и разные
{ const vid = JSON.stringify(RAW, (k, v) => k === '_' ? undefined : v), m = readFileSync(new URL('./main.js', import.meta.url), 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).map(l => l.replace(/\/\/ .*$/, '')).join('\n'), stroki = (m.match(/(['"`])(?:(?!\1)[^\\\n]|\\.)*\1/g) || []).join(' '), plohie = /(^|[^а-яё])(ро[йяюе]м?|гнезд[а-яё]*|воин[а-яё]*|систем[а-яё]*|нейро[а-яё]*)(?![а-яё])/gi;
  const a = vid.match(plohie) || [], b = stroki.match(plohie) || []; ok(a.length === 0 && b.length === 0, 'в игре остались слова старой темы: ' + [...new Set([...a, ...b])].join(', '));
  const im = RAW.soperniki.spisok.map(s => s.imya); ok(new Set(im).size === 30 && im.every(x => x.length <= 18) && im.slice(0, 29).every(x => / узел$/.test(x)) && im[29] === 'Сердце галактики' && RAW.kak_igrat.every(x => x.length <= 110) && RAW.put.lor.length <= 110, 'имена узлов или тексты длиннее заказанного'); }
// 22. пять секторов: по 6 узлов, у сектора одна погода из законов с 👍 (4-й узел особый), в первом секторе нет ни закона, ни рождения звёзд, босс — каждый шестой; каждый из 30 узлов средний робот (ход раз в 1,5 с) проходит не реже 20 % партий и, кроме «Пояса», не чаще 90 %; галочка возвращает прежнее
{ const { primenit, vybrat, galki } = await import('./opyty.js'), { nastroit, sopernik, stol, hozyain, sektor, boss, posle, rostSektora, chervoUzla } = await import('./lestnica.js'), Sk = RAW.sektora, SP = RAW.soperniki.spisok, g = galki(RAW.opyty, {}), z = n => stol(RAW, g, {}, sopernik(RAW.lestnica, SP, n)), P0 = primenit(RAW, vybrat(RAW.opyty, {})), zak = RAW.opyty.filter(o => o.zakon).map(o => o.k);
  ok(Sk.po * Sk.spisok.length === SP.length && Sk.spisok.every((s, i) => (i === 0 ? !s.zakon && !s.rost : zak.includes(s.zakon) && s.rost) && s.imya && s.e) && new Set(Sk.spisok.map(s => s.zakon)).size === 5 && sektor(Sk, 31) === null && sektor(Sk, 7).n === 2 && sektor(Sk, 12).mesto === 6, 'сектора собраны не так');
  ok(SP.every((_, i) => { const n = i + 1, sk = sektor(Sk, n); return z(n) === sk.zakon && (sk.n === 1 ? z(n) === null : sk.mesto === Sk.osobyj.mesto ? z(n) === Sk.osobyj.zakon : z(n) === Sk.spisok[sk.n - 1].zakon); }) && stol(RAW, g, { veter: -1 }, sopernik(RAW.lestnica, SP, 13)) === null, 'погода секторов не та или закон с 👎 принесён');
  { const gB = galki(RAW.opyty, { lestnica: 'vykl' }), zB = n => stol(RAW, gB, {}, sopernik(RAW.lestnica, SP, n)); ok(!gB.lestnica && SP.every((_, k) => zB(k + 1) === z(k + 1)) && zB(13) === sektor(Sk, 13).zakon && !!zB(13), 'закон сектора в походе тот же при выключенной вручную галочке «30 узлов» (у Романа она выключена: 159 партий шли без закона)'); ok(stol(RAW, galki(RAW.opyty, { lestnica: 'vykl', put: 'vykl' }), {}, sopernik(RAW.lestnica, SP, 13)) === null, 'самопроверка: без похода (put выключен) закона сектора нет — проверка различает галочки'); }
  ok(P0.sektora && P0.put.liga === 6 && [6, 12, 30].every(n => boss(P0, n, 30)) && ![5, 10, 31].some(n => boss(P0, n, 30)) && posle(P0.lestnica, { stupen: 7, podryad: 0, shchit: false, rekord: 7 }, false).chto === 'pol' && !primenit(RAW, vybrat(RAW.opyty, { sektora: 'vykl' })).sektora && primenit(RAW, vybrat(RAW.opyty, { sektora: 'vykl' })).put.liga === 5 && !primenit(RAW, vybrat(RAW.opyty, { put: 'vykl' })).sektora, 'лиги секторов или галочка не работают');
  const dolya = st => { let p = 0, T = 0; const N = 20; for (let sd = 1; sd <= N; sd++) { const s = sopernik(RAW.lestnica, SP, st), zk = z(st), Q = primenit(RAW, vybrat(RAW.opyty, {}, zk)), sk = sektor(Sk, st); s.boss = boss(Q, st, 30); const ur = nastroit(Q, s); if (zk) hozyain(Q, zk); rostSektora(Q, sk); chervoUzla(Q, st); const S = novayaPartiya(Q, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = ROBOT; botHod(S, Q, 1, 0.1); } } if (S.itog === 1) p++; T += S.t; rozhd[sk.n - 1] += S.rozhdeno || 0; if (!sk.rost && S.rozhdeno) return [-1, 0]; } return [p, Math.round(T / N)]; }, rozhd = [0, 0, 0, 0, 0];
  const ROBOT = 1.5, R = SP.map((_, i) => dolya(i + 1)); console.log('ПАСПОРТ: рост поля по секторам, рождений на партию: ' + Sk.spisok.map((s, i) => `${s.imya} (${s.rost || 'нет'}) ${(rozhd[i] / 120).toFixed(2)}`).join('; ')); ok(rozhd[0] === 0 && rozhd.slice(2).every(x => x / 120 >= 0.5 && x / 120 <= 3), 'в секторе с ростом (кроме «Пояса»: поле Попкорна и так полное, звёзды там редки) поле почти не растёт или в первом растёт'); console.log('ПАСПОРТ: сектора, побед среднего робота из 20 и секунд на партию: ' + Sk.spisok.map((s, i) => `${s.imya} [${R.slice(i * 6, i * 6 + 6).map(r => r[0] + '/' + r[1] + 'с').join(' ')}]`).join('; '));
  const ploh = (r, i) => r[0] < 4 || r[1] > 150 || (r[0] > 18 && sektor(Sk, i + 1).n !== 2); // «Пояс» (Попкорн) робот берёт почти всегда: это отмечено в VERSIONS как слабость, стеной он не бывает
  ok(!R.some(ploh), 'узел — стена (меньше 20 % побед среднего робота), подарок (больше 90 %), партия дольше 150 с или в первом секторе родилась звезда: ' + R.map((r, i) => ploh(r, i) ? `${i + 1}: ${r[0]}/${r[1]}с` : '').filter(Boolean).join(', ')); }
// 23. способы роста секторов: «где жарко» рождает планету в самой горячей клетке не раньше срока и не у планет; «почкование» — у планеты, что держит ot искр, и берёт с неё цену; оба ничьи, в пределах rozhd; галочки возвращают звезду из сшибки
{ const { primenit, vybrat } = await import('./opyty.js'), { rostSektora, sektor } = await import('./lestnica.js'), { zharko, pochki } = await import('./sim.js'), Q = r => primenit(RAW, vybrat(RAW.opyty, r || {})), P = Q(), Z = P.zhar, C = P.pochka, R = P.rozhd;
  ok(rostSektora(Q(), sektor(RAW.sektora, 14)) === 'zhar' && rostSektora(Q(), sektor(RAW.sektora, 20)) === 'pochka' && rostSektora(Q({ zhar: 'vykl' }), sektor(RAW.sektora, 14)) === 'sshibka' && rostSektora(Q({ pochka: 'vykl' }), sektor(RAW.sektora, 20)) === 'sshibka' && rostSektora(Q(), sektor(RAW.sektora, 8)) === 'sshibka' && rostSektora(Q(), null) === 'sshibka', 'способ роста сектора выбран не тот');
  { const A = Q(), a = rostSektora(A, sektor(RAW.sektora, 2)); ok(a === null && !A.rozhd, 'в первом секторе осталось рождение'); }
  { const S = novayaPartiya(P, 3, 0), n0 = S.doma.length, w = { x: 0.1, y: 0.2, vlad: 1 }; S.voiny = [w]; let d = null; for (let i = 0; i < Z.pervyj_s * 30 - 5; i++) { S.t += 1 / 30; d = d || zharko(S, P, 1 / 30); } ok(!d && S.doma.length === n0, 'узел в жаркой клетке родился раньше срока'); for (let i = 0; i < 30 && !d; i++) { S.t += 1 / 30; d = zharko(S, P, 1 / 30); }
    ok(d && d.vlad === 0 && S.doma.length === n0 + 1 && Math.hypot(d.x - 0.1, d.y - 0.2) <= R.daleko + Z.kletka && S.doma.every(q => q === d || Math.hypot(q.x - d.x, q.y - d.y) >= R.mezhdu - 1e-9) && S.sob.some(e => e.tip === 'rozhd' && e.dom === d.id), 'узел там, где жарко, не родился или не там: ' + JSON.stringify(d));
    S.voiny = []; let e = null; for (let i = 0; i < 40 * 30; i++) { S.t += 1 / 30; e = e || zharko(S, P, 1 / 30); } ok(!e, 'остывшее поле без искр родило узел'); }
  { const S = novayaPartiya(P, 3, 0), n0 = S.doma.length, h = S.doma[0]; h.n = C.ot + 8; const bylo = h.n; let d = null; for (let i = 0; i < C.derzhit_s * 30 - 3; i++) { S.t += 1 / 30; d = d || pochki(S, P, 1 / 30); } ok(!d, 'почка выросла раньше срока'); for (let i = 0; i < 10 && !d; i++) { S.t += 1 / 30; d = pochki(S, P, 1 / 30); }
    ok(d && d.vlad === 0 && d.n >= C.garnizon[0] && d.n <= C.garnizon[1] && h.n === bylo - Math.round(bylo * C.cena) && Math.hypot(d.x - h.x, d.y - h.y) <= C.ryadom + R.daleko && S.doma.every(q => q === d || Math.hypot(q.x - d.x, q.y - d.y) >= R.mezhdu - 1e-9) && S.sob.some(e => e.tip === 'rozhd' && e.ot.x === h.x), 'почка не выросла, не ничья или планета не заплатила: ' + JSON.stringify(d));
    for (const q of S.doma) if (q.vlad) q.n = C.ot - 5; let e = null; for (let i = 0; i < 20 * 30; i++) { S.t += 1 / 30; e = e || pochki(S, P, 1 / 30); } ok(!e, 'неполная планета выпустила почку'); } }
/* 24. червоточина: пара зеркальная и встаёт вместо обычной пары; искры из одной в парную выходят сразу у цели, в другие планеты летят как обычно; до узла s_uzla и со снятой галочкой её нет */
{ const { primenit, vybrat } = await import('./opyty.js'), { chervoUzla } = await import('./lestnica.js'), P = primenit(RAW, vybrat(RAW.opyty, {})), C = P.chervo, B = primenit(RAW, vybrat(RAW.opyty, { chervo: 'vykl' })); delete P.rozhd;
  ok(C && !B.chervo && P.doma.chervo.cena > 0 && RAW.opyty.find(o => o.k === 'chervo').gruppa === 'vsel', 'галочка червоточины не работает');
  let s = 0, bez = 0, skok = 0, obych = 0, N = 60; for (let sd = 1; sd <= N; sd++) { const S = novayaPartiya(P, sd, 0), ch = S.doma.filter(d => d.tip === 'chervo'), S0 = novayaPartiya(B, sd, 0); if (S0.doma.some(d => d.tip === 'chervo')) bez++; if (!ch.length) continue; s++;
    const [a, b] = ch; ok(ch.length === 2 && a.para === b.id && b.para === a.id && Math.abs(a.x + b.x) < 1e-9 && Math.abs(a.y + b.y) < 1e-9 && a.vlad === 0 && a.n === b.n && a.n >= C.garnizon[0] && a.n <= C.garnizon[1] && Math.abs(a.y) >= C.y[0] - 1e-9 && Math.abs(a.y) <= C.y[1] + 1e-9, `расклад ${sd}: червоточина не зеркальная пара`); ok(S.doma.length <= 10 && S.doma.every(q => q === a || Math.hypot(q.x - a.x, q.y - a.y) >= P.pole.mezhdu - 1e-9), `расклад ${sd}: червоточина слиплась или планет стало больше`);
    if (s > 6) continue; S.botT = 1e9; const moya = a.y < 0 ? a : b, ta = moya === a ? b : a, dr = S.doma.find(d => d.vlad === 0 && d.tip !== 'chervo'); moya.vlad = 1; moya.n = 30; ta.n = 3; poslat(S, P, moya.id, ta.id); shag(S, P, 1 / 30);
    const w = S.voiny.find(q => q.vlad === 1); if (w && Math.hypot(w.x - ta.x, w.y - ta.y) <= C.vyhod + P.voin.razbros + 0.05 && S.sob.some(e => e.tip === 'skachok' && e.iz === moya.id && e.v === ta.id)) skok++; for (let i = 0; i < 90 && ta.vlad !== 1; i++) shag(S, P, 1 / 30); ok(ta.vlad === 1, `расклад ${sd}: парная не взята прыжком за 3 с`);
    S.voiny = []; S.sob.length = 0; moya.ochered = []; moya.n = 30; if (dr) { poslat(S, P, moya.id, dr.id); shag(S, P, 1 / 30); const q = S.voiny.find(x => x.v === dr.id); if (q && Math.hypot(q.x - moya.x, q.y - moya.y) < 1 && !S.sob.some(e => e.tip === 'skachok')) obych++; } }
  const Q = primenit(RAW, vybrat(RAW.opyty, {})); ok(!chervoUzla(Q, C.s_uzla - 1) && !Q.chervo && chervoUzla(primenit(RAW, vybrat(RAW.opyty, {})), C.s_uzla), 'червоточина на раннем узле или её нет на своём');
  console.log(`ПАСПОРТ: червоточина, раскладов с ней ${s} из ${N} (шанс ${C.shans}), без галочки ${bez}; прыжков к парной ${skok} из 6, обычных вылетов к другой планете ${obych} из 6; в походе с узла ${C.s_uzla}`);
  ok(s >= N * C.shans * 0.6 && s <= N * Math.min(1, C.shans * 1.4) && bez === 0 && skok === 6 && obych >= 5, 'червоточина не встаёт, встаёт без галочки или прыжок не работает'); }
/* 25. «сигнал сеет узел» (сектор «Жар»): большой отряд на дальнем пути оставляет посередине ничей узел, когда там пролетает середина отряда; малый отряд, близкий путь и прыжок через червоточину не сеют; пределы rozhd; галочка возвращает звезду из сшибки */
{ const { primenit, vybrat } = await import('./opyty.js'), { rostSektora, sektor } = await import('./lestnica.js'), Q = r => primenit(RAW, vybrat(RAW.opyty, r || {})), sk = sektor(RAW.sektora, 26), P = Q(); delete P.chervo; delete P.kipyatok; const C = P.posev, R = P.rozhd;
  ok(sk.imya === 'Жар' && rostSektora(P, sk) === 'posev' && rostSektora(Q({ posev: 'vykl' }), sk) === 'sshibka' && RAW.opyty.find(o => o.k === 'posev').gruppa === 'vsel', 'способ роста «Жара» или галочка не те');
  const S = novayaPartiya(P, 3, 0), a = S.doma[0], b = S.doma[1], n0 = S.doma.length; S.botT = 1e9; a.n = 2 * C.iskr + 2; const L = Math.hypot(a.x - b.x, a.y - b.y), k = poslat(S, P, a.id, b.id), srok = L / 2 / P.voin.skorost + k * P.voin.vyhod_s / 2; ok(L >= C.dal && k >= C.iskr && S.posevy && S.posevy.length === 1, 'большой дальний отряд не посеял');
  let kogda = null, d = null; for (let i = 0; i < (srok + 3) * 30 && !d; i++) { shag(S, P, 1 / 30); if (S.doma.length > n0) { d = S.doma[S.doma.length - 1]; kogda = S.t; } }
  ok(d && d.vlad === 0 && d.n >= C.garnizon[0] && d.n <= C.garnizon[1] && kogda >= srok - 0.05 && kogda <= srok + 0.2 && Math.hypot(d.x - (a.x + b.x) / 2, d.y - (a.y + b.y) / 2) <= R.daleko + 1e-9 && S.doma.every(q => q === d || Math.hypot(q.x - d.x, q.y - d.y) >= R.mezhdu - 1e-9), 'узел посева не ничей, не посередине пути или не в срок: ' + JSON.stringify([kogda, srok]));
  { const T = novayaPartiya(P, 3, 0), h = T.doma[0]; T.botT = 1e9; h.n = 2 * C.iskr - 4; poslat(T, P, h.id, T.doma[1].id); const bl = T.doma.filter(q => q !== h).sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y))[0]; h.ochered = []; h.n = 40; if (Math.hypot(bl.x - h.x, bl.y - h.y) < C.dal) poslat(T, P, h.id, bl.id); ok(!T.posevy || !T.posevy.length, 'малый отряд или близкий путь посеяли узел'); }
  { const B = Q({ posev: 'vykl' }); rostSektora(B, sk); delete B.chervo; const T = novayaPartiya(B, 3, 0); T.doma[0].n = 40; poslat(T, B, 0, 1); ok(!T.posevy, 'без галочки отряд сеет'); }
  console.log(`ПАСПОРТ: сигнал сеет узел, отряд ${k} искр на путь ${L.toFixed(1)}: узел через ${kogda == null ? '—' : kogda.toFixed(2)} с (срок ${srok.toFixed(2)}), гарнизон ${d ? d.n : '—'}, планет ${n0} → ${S.doma.length}`); }
/* 26. звёзды за узел: 1 — зажёг, +1 — не отдал ни одной своей планеты, +1 — быстрее нормы сектора; потеря планеты считается; галочка убирает.
   У среднего робота звёзды разные: три бывают, но не всегда — есть повод переиграть узел лучше. */
{ const { primenit, vybrat, galki } = await import('./opyty.js'), { nastroit, sopernik, stol, hozyain, sektor, boss, rostSektora, chervoUzla, zvezdy, zvStroka } = await import('./lestnica.js'), Sk = RAW.sektora, SP = RAW.soperniki.spisok, g = galki(RAW.opyty, {}), Z = RAW.zvezdy;
  ok(zvezdy(Z, 1, 30, 0).n === 3 && zvezdy(Z, 1, 30, 2).n === 2 && zvezdy(Z, 1, Z.norma_s[0] + 1, 0).n === 2 && zvezdy(Z, 2, Z.norma_s[1] + 1, 1).n === 1 && zvezdy(Z, 2, Z.norma_s[0] + 1, 0).bystro && zvStroka(2) === '★★☆', 'звёзды считаются не так');
  ok(primenit(RAW, vybrat(RAW.opyty, {})).zvezdy && !primenit(RAW, vybrat(RAW.opyty, { zvezdy: 'vykl' })).zvezdy && !primenit(RAW, vybrat(RAW.opyty, { put: 'vykl' })).zvezdy, 'галочка звёзд не работает');
  { const S = novayaPartiya(D, 4, 0), moja = S.doma.find(d => d.vlad === 0), chuzh = S.doma.find(d => d.vlad === 2); S.botT = 1e9; moja.vlad = 1; moja.n = 1; chuzh.n = 40; poslat(S, D, chuzh.id, moja.id); for (let i = 0; i < 30 * 15 && moja.vlad === 1; i++) shag(S, D, 1 / 30); ok(moja.vlad === 2 && S.poteryano >= 1, 'потеря своей планеты не посчитана'); }
  const po = [0, 0, 0, 0], sekZ = Sk.spisok.map(() => [0, 0, 0, 0]);
  for (const hod of [1.5, 0.9]) for (const st of [2, 4, 8, 10, 14, 16, 20, 22, 26, 28]) for (let sd = 1; sd <= 10; sd++) { /* два робота: средний (ход раз в 1,5 с) и быстрый (0,9 с). Без сшибки (Роман 13.12) удар соперника всегда доходит, и среднему «не отдал ни одной» даётся редко; у Романа в логах 12–13.12 без потерь 18 побед из 51 */ const s = sopernik(RAW.lestnica, SP, st), zk = stol(RAW, g, {}, s), Q = primenit(RAW, vybrat(RAW.opyty, {}, zk)), sk = sektor(Sk, st); s.boss = boss(Q, st, 30); const ur = nastroit(Q, s); if (zk) hozyain(Q, zk); rostSektora(Q, sk); chervoUzla(Q, st);
    const S = novayaPartiya(Q, sd * 7, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = hod; botHod(S, Q, 1, 0.1); } }
    if (S.itog !== 1) continue; const n = zvezdy(Q.zvezdy, sk.n, S.t, S.poteryano).n; po[n]++; sekZ[sk.n - 1][n]++; }
  const pob = po[1] + po[2] + po[3]; console.log(`ПАСПОРТ: звёзды за узел, средний и быстрый роботы, побед ${pob} из 200: ★ ${po[1]}, ★★ ${po[2]}, ★★★ ${po[3]}; по секторам ★★★ ${sekZ.map((x, i) => Sk.spisok[i].imya + ' ' + x[3] + '/' + (x[1] + x[2] + x[3])).join(', ')}; нормы ${Z.norma_s.join('/')} с`);
  ok(po[3] >= pob * 0.05 /* было 0,1 со сшибкой: робот не переливает искры на атакованную планету и без сшибки теряет планеты чаще человека */ && po[3] <= pob * 0.6 && po[1] + po[2] >= pob * 0.4, `три звезды слишком редки или слишком часты: ★ ${po[1]}, ★★ ${po[2]}, ★★★ ${po[3]}`);
  ok(sekZ.every(x => x[3] > 0 && x[3] < x[1] + x[2] + x[3]), 'в каком-то секторе три звезды недостижимы или даются всегда'); }
/* 27. цель «Успей»: на своих узлах прорыв открыт t_s секунд, n зажжённых планет — победа, не успел — поражение.
   «Пояс» с целью идёт вдвое короче, а узлы с целью остаются проходимыми, но не подарком. */
{ const { primenit, vybrat, galki } = await import('./opyty.js'), { nastroit, sopernik, stol, hozyain, sektor, boss, rostSektora, chervoUzla, celUzla } = await import('./lestnica.js'), Sk = RAW.sektora, SP = RAW.soperniki.spisok, g = galki(RAW.opyty, {});
  const est = (st, r) => (celUzla(primenit(RAW, vybrat(RAW.opyty, r || {})), Sk, st) || {}).tip === 'uspej';
  ok([8, 10, 11, 15, 21, 27].every(n => est(n)) && ![1, 3, 9, 12, 16, 30].some(n => est(n)) && !est(8, { uspej: 'vykl' }) && !est(8, { put: 'vykl' }), 'цель «Успей» стоит не на тех узлах или галочка не работает');
  { const Q = primenit(RAW, vybrat(RAW.opyty, {})); celUzla(Q, Sk, 15); Q.cel.n = 1; const S = novayaPartiya(Q, 5, 0), c = S.doma.find(d => d.vlad === 0), moj = S.doma.find(d => d.vlad === 1); S.botT = 1e9; moj.n = 40; poslat(S, Q, moj.id, c.id); let k = null; for (let i = 0; i < 30 * 20 && !S.itog; i++) { shag(S, Q, 1 / 30); k = k || S.sob.find(e => e.tip === 'konec'); S.sob.length = 0; } ok(S.itog === 1 && k && k.uspel && S.t < 20, 'зажёг сколько надо — а победы нет'); }
  { const Q = primenit(RAW, vybrat(RAW.opyty, {})); celUzla(Q, Sk, 15); const S = novayaPartiya(Q, 5, 0); S.botT = 1e9; for (let i = 0; i < 30 * (Q.cel.t_s + 2) && !S.itog; i++) shag(S, Q, 1 / 30); ok(S.itog === 2 && S.neUspel && Math.abs(S.t - Q.cel.t_s) < 0.1, 'время вышло — а поражения нет'); }
  const igra = (st, r) => { let p = 0, T = 0; const N = 10; for (let sd = 1; sd <= N; sd++) { const s = sopernik(RAW.lestnica, SP, st), zk = stol(RAW, g, {}, s), Q = primenit(RAW, vybrat(RAW.opyty, r || {}, zk)), sk = sektor(Sk, st); s.boss = boss(Q, st, 30); const ur = nastroit(Q, s); if (zk) hozyain(Q, zk); rostSektora(Q, sk); chervoUzla(Q, st); celUzla(Q, Sk, st);
    const S = novayaPartiya(Q, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 1.5; botHod(S, Q, 1, 0.1); } } if (S.itog === 1) p++; T += S.t; } return [p, Math.round(T / N)]; };
  const R = [8, 11, 15, 21, 27].map(st => [st, igra(st), igra(st, { uspej: 'vykl' })]);
  console.log('ПАСПОРТ: цель «Успей», средний робот, побед из 10 и секунд с целью / без: ' + R.map(([st, a, b]) => `${st}: ${a[0]}/${a[1]}с — ${b[0]}/${b[1]}с`).join('; '));
  ok(R.filter(([st]) => sektor(Sk, st).n === 2).every(([, a, b]) => a[1] <= b[1] * 0.5 && a[0] >= 5), '«Пояс» с целью не стал вдвое короче или стал стеной');
  ok(R.every(([, a]) => a[0] >= 2 && a[0] <= 10), 'узел с целью — стена'); }
/* 28. цель «Продержись»: в Ядре соперника в k раз больше; твоё Ядро цело t_s секунд — победа. Узел 9 «Пояса» с ней вдвое короче, узлы с ней проходимы. */
{ const { primenit, vybrat, galki } = await import('./opyty.js'), { nastroit, sopernik, stol, hozyain, sektor, boss, rostSektora, chervoUzla, celUzla } = await import('./lestnica.js'), Sk = RAW.sektora, SP = RAW.soperniki.spisok, g = galki(RAW.opyty, {});
  const tip = (st, r) => (celUzla(primenit(RAW, vybrat(RAW.opyty, r || {})), Sk, st) || {}).tip;
  ok([9, 17, 23, 29].every(n => tip(n) === 'derzhis') && ![1, 8, 10, 12, 16, 30].some(n => tip(n) === 'derzhis') && tip(9, { derzhis: 'vykl' }) !== 'derzhis', 'цель «Продержись» стоит не на тех узлах или галочка не работает');
  { const Q = primenit(RAW, vybrat(RAW.opyty, {})), B = primenit(RAW, vybrat(RAW.opyty, { derzhis: 'vykl' })); celUzla(Q, Sk, 9); celUzla(B, Sk, 9); const S = novayaPartiya(Q, 5, 0), S0 = novayaPartiya(B, 5, 0); ok(S.doma[1].n === Math.round(S0.doma[1].n * Q.cel.k) && S.doma[0].n === S0.doma[0].n, 'в Ядре соперника не в k раз больше');
    S.botT = 1e9; let k = null; for (let i = 0; i < 30 * (Q.cel.t_s + 2) && !S.itog; i++) { shag(S, Q, 1 / 30); k = k || S.sob.find(e => e.tip === 'konec'); S.sob.length = 0; } ok(S.itog === 1 && S.uderzhal && k && k.uderzhal && Math.abs(S.t - Q.cel.t_s) < 0.1, 'продержался — а победы нет'); }
  const igra = (st, r) => { let p = 0, T = 0; const N = 10; for (let sd = 1; sd <= N; sd++) { const s = sopernik(RAW.lestnica, SP, st), zk = stol(RAW, g, {}, s), Q = primenit(RAW, vybrat(RAW.opyty, r || {}, zk)), sk = sektor(Sk, st); s.boss = boss(Q, st, 30); const ur = nastroit(Q, s); if (zk) hozyain(Q, zk); rostSektora(Q, sk); chervoUzla(Q, st); celUzla(Q, Sk, st);
    const S = novayaPartiya(Q, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 1.5; botHod(S, Q, 1, 0.1); } } if (S.itog === 1) p++; T += S.t; } return [p, Math.round(T / N)]; };
  const R = [9, 10, 17, 23, 29].map(st => [st, igra(st), igra(st, { derzhis: 'vykl', uspej: 'vykl' })]);
  console.log('ПАСПОРТ: «Продержись» (и «Успей» на узле 10 «Пояса»), средний робот, побед из 10 и секунд с целью / без целей: ' + R.map(([st, a, b]) => `${st}: ${a[0]}/${a[1]}с — ${b[0]}/${b[1]}с`).join('; '));
  ok(R.filter(([st]) => st < 13).every(([st, a, b]) => (st !== 9 || a[1] <= b[1] * 0.6) && a[0] >= 5), 'узел 9 «Пояса» с целью не стал короче, или узлы 9 и 10 стали стеной');
  ok(R.every(([, a]) => a[0] >= 2), 'узел с «Продержись» — стена'); }
/* 29. итог в одну кнопку: после победы «Дальше ›», после поражения «Реванш», после повтора и вызова дня «Ещё раз»;
   на итоге ровно одна главная кнопка и не больше двух строк текста, даже когда случилось всё сразу. */
{ const IT = await import('./itog.js'), itogKnopki = o => IT.itogKnopki(o, RAW.tekst), itogStroki = o => IT.itogStroki(o, RAW.tekst), lim = RAW.itog1.strok;
  const k = o => itogKnopki(o).gl.t; ok(k({ pobeda: true }) === 'Дальше ›' && k({ pobeda: false }) === 'Реванш' && k({ pobeda: true, tren: true }) === 'Ещё раз' && k({ pobeda: false, vyzov: 5 }) === 'Ещё раз', 'главная кнопка итога не то слово');
  ok([{ pobeda: true }, { pobeda: false }, { tren: true }].every(o => !itogKnopki(o).vtor.some(b => /Настрой|меню/.test(b.t))), 'на итоге остались «Настройки» или «В меню»');
  const vse = { pobeda: true, zv: '★★☆', zvPodsk: '☆ до 45 с', zvanie: 'Искра', sobytie: 'Узел 10 зажжён', rekord: 'самая быстрая победа', stat: 'За 38 с' }, L = itogStroki(vse);
  ok(L.length <= lim && L.every(x => !/<br>/.test(x)) && L[0].includes('★★☆') && L[1].includes('☆ до 45 с'), 'на итоге победы больше двух строк или нет звёзд и подсказки: ' + JSON.stringify(L));
  const Lp = itogStroki({ pobeda: false, zv: '★', sobytie: 'Откат на узел 9', stat: 'За 20 с' }); ok(Lp.length <= lim && Lp[0] === 'Откат на узел 9', 'итог поражения: ' + JSON.stringify(Lp));
  ok(!('itog1' in (await import('./opyty.js')).primenit(RAW, { itog1: false })), 'галочка «Итог в одну кнопку» не выключается'); }
/* 30. переигровка и честный реванш: недобранную звезду узла 3 можно взять переигровкой, узел и серия при этом не двигаются;
   реванш на том же поле засчитывается как обычная партия; после победы меньше чем на три звезды есть «↻ Ещё раз». */
{ const { schet, luchshe, itogKnopki: ik0 } = await import('./itog.js'), itogKnopki = o => ik0(o, RAW.tekst), { zvezdy } = await import('./lestnica.js'), { primenit } = await import('./opyty.js');
  const pere = schet({ stupen: 3, pere: 1 }), zv0 = { 3: 2 }, n = zvezdy(RAW.zvezdy, 1, 10, 0).n, zv1 = pere.zvezdy ? luchshe(zv0, 3, n) : zv0;
  ok(!pere.put && pere.zvezdy && n === 3 && zv1[3] === 3 && zv0[3] === 2, 'переигровка узла 3 не дала недобранную звезду или сдвинула узел');
  ok(luchshe(zv1, 3, 1)[3] === 3, 'переигровка хуже прежней отняла звёзды');
  ok(schet({ stupen: 3, semya: 7 }).put && schet(null).put && !schet({ vyzov: 5 }).zvezdy && !schet({ povtor: 1 }).put, 'реванш не засчитывается или вызов дня и старый повтор двигают узел');
  ok(itogKnopki({ pobeda: true, zvezd: 2, pere: true }).vtor[0].t === '↻ Ещё раз' && itogKnopki({ pobeda: true, zvezd: 3, pere: true }).vtor.length === 1 && itogKnopki({ pobeda: false, zvezd: 2, pere: true }).vtor.length === 1, '«↻ Ещё раз» после победы не там');
  ok(itogKnopki({ pobeda: true, tren: true }).gl.t === 'Ещё раз', 'после переигровки главная кнопка не «Ещё раз»');
  ok(!('pere' in primenit(RAW, { pere: false, put: true })) && !('pere' in primenit(RAW, { pere: true, put: false })) && primenit(RAW, { pere: true, put: true }).pere.kasanie_px >= 22, 'галочка «Переигровка» не выключается или палец ловится слишком узко'); }
/* 32. партия ждёт: снимок посреди партии возвращает то же поле — у кого сколько планет и искр, время, цель; проигрышная остаётся
   проигрышной и доигрывается дальше; доигранная и старая партии не воскресают. */
{ const { snimok, vernut } = await import('./sohran.js'), { rng } = await import('./sim.js'), { primenit, vybrat } = await import('./opyty.js'), Q = primenit(RAW, vybrat(RAW.opyty, {}));
  const S = novayaPartiya(Q, 11, 2); let t = 2; while (S.t < 12 && !S.itog) { shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3; botHod(S, Q, 1, 0.4); } } // игрок слабее соперника
  S.teplo = new Map([[3, 1.5]]); const vid = X => X.doma.map(d => d.vlad + ':' + Math.round(d.n)).join(' ') + ' | ' + X.voiny.length + ' | ' + X.t.toFixed(2);
  const sn = JSON.parse(JSON.stringify(snimok(S, { semya: 11, stupen: 6 }))), V = vernut(sn, rng, 99, RAW.sohr.srok_ch);
  ok(V && vid(V) === vid(S) && V.teplo.get(3) === 1.5 && sn.partiya.stupen === 6 && typeof V.r === 'function', 'снимок вернул не то поле: ' + (V && vid(V)) + ' вместо ' + vid(S));
  const moi = X => X.doma.filter(d => d.vlad === 1).length; ok(moi(V) === moi(S), 'после возврата у игрока другое число планет');
  try { for (let i = 0; i < 300 && !V.itog; i++) { shag(V, Q, 1 / 30); botHod(V, Q, 1, 0.4); } } catch (e) { ok(false, 'возвращённая партия не играется: ' + e.message); }
  ok(!vernut(sn, rng, 1, RAW.sohr.srok_ch, sn.kogda + (RAW.sohr.srok_ch + 1) * 3600000), 'старая партия воскресла');
  ok(!vernut(snimok({ ...S, itog: 2 }, {}), rng, 1, 24) && !vernut(null, rng, 1, 24), 'доигранная партия воскресла');
  ok(!('sohr' in primenit(RAW, { sohr: false })), 'галочка «Партия ждёт» не выключается'); }
/* 33. лаборатория отдельно: в окне игрока только звук, как играть, сброс и выход — ни галочек, ни голосов, ни метрик подстройки. */
{ const IG = await import('./igrok.js'), oknoIgroka = (a, b, c) => IG.oknoIgroka(a, b, c, RAW.tekst), { primenit } = await import('./opyty.js'), O = [oknoIgroka(false), oknoIgroka(true, true)], txt = O.flat().map(b => b.t).join(' ');
  ok(O.every(o => o.length <= 4 && o.filter(b => b.gl).length === 1 && o.some(b => b.k === 'zakr')), 'в окне игрока не одна главная кнопка или нет выхода');
  ok(!/подстрой|натяж|галоч|голос|побед|напряж|партий|сил/i.test(txt), 'в окне игрока видна кухня лаборатории: ' + txt);
  ok(oknoIgroka(true)[0].t !== oknoIgroka(false)[0].t, 'кнопка звука не показывает, включён ли он');
  ok(!('lab' in primenit(RAW, { lab: false })) && primenit(RAW, { lab: true }).lab.derzhat_ms >= 400, 'галочка «Лаборатория отдельно» не выключается или окно открывается от случайного касания'); }
/* 34. победа на карте: победа в походе уходит на карту, где звёзды падают на только что зажжённый узел; поражение, переигровка и
   вызов дня остаются окном итога. */
{ const { naKarte } = await import('./itog.js'), { kartaSvg } = await import('./karta.js'), b = { itogk: {}, pobeda: true, sop: { st: 5 }, karta: {} };
  ok(naKarte(b) && !naKarte({ ...b, pobeda: false }) && !naKarte({ ...b, tren: true }) && !naKarte({ ...b, vyzov: 3 }) && !naKarte({ ...b, itogk: undefined }) && !naKarte({ ...b, karta: undefined }), 'победа на карте показывается не тогда');
  const svg = kartaSvg(RAW.karta, RAW.soperniki.spisok, [1, 2, 3, 4, 5], 6, 5, 6, { 5: 2, 4: 3 }); ok(/class="kz nov"[^>]*>★★☆/.test(svg) && (svg.match(/kz nov/g) || []).length === 1, 'звёзды нового узла на карте не падают'); }
/* 35. узлы карты разведены: любые два узла не ближе karta.razvesti (не меньше 44 точек — палец попадает в нужный), путь идёт снизу вверх,
   все узлы внутри карты. Раньше узлы 2 и 3 стояли в 15 точках друг от друга. */
{ const { mesta } = await import('./karta.js'), K = RAW.karta, M = mesta(K, RAW.soperniki.spisok.length); let mn = 1e9;
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) mn = Math.min(mn, Math.hypot(M[i].x - M[j].x, M[i].y - M[j].y));
  ok(K.razvesti >= 44 && mn >= K.razvesti - 0.5, `узлы карты ближе ${K.razvesti}: ${mn.toFixed(1)}`);
  ok(M.every((p, i) => i + 3 >= M.length || M[i + 3].y < p.y) && M.every(p => p.x >= K.pole - 0.01 && p.x <= K.shir - K.pole + 0.01 && p.y >= K.pole - 0.01 && p.y <= K.vys - K.pole + 0.01), 'после разведения путь не идёт вверх или узел вылез за карту'); }
/* 36. первая партия новичка — победа: с умной подстройкой новый игрок начинает с мягкого соперника (natyag umno.s_start). Робот-новичок
   (ход раз в 8 с, часто ошибается) на узле 1 выигрывает первую партию почти всегда; со старым началом проигрывал 3 из 4. */
if (existsSync(new URL('./natyag.js', import.meta.url))) { const NT = await import('./natyag.js'), NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url))), { primenit, vybrat } = await import('./opyty.js'), { sopernik, nastroit } = await import('./lestnica.js');
  const pervaya = (s, seed) => { const P = primenit(RAW, vybrat(RAW.opyty, {})); for (const o of RAW.opyty) if (o.zakon) delete P[o.k]; if (P.rezh) P.rezh.vkl = false; delete P.cel;
    const sop = sopernik(P.lestnica, RAW.soperniki.spisok, 1), S = novayaPartiya(P, seed, nastroit(P, sop)), T = NT.nachalo(NJ, S, P, s, true); if (sop.p.dumaet_k) T.b.dumaet_s *= sop.p.dumaet_k;
    let t = 2; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); NT.shag(NJ, T, S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 8; botHod(S, P, 1, 0.4); } } return S.itog === 1; };
  const nov = NT.novoe(NJ, true).s, star = NT.novoe(NJ, false).s, R = s => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(sd => pervaya(s, sd * 131)).length, a = R(nov), b = R(star);
  console.log(`ПАСПОРТ: первая партия робота-новичка на узле 1, побед из 10: с мягким началом ${a}, со старым ${b}`);
  ok(nov < star && a >= 7 && a > b, `первая партия новичка не стала победой: ${a} из 10 (было ${b})`); }
/* 37. «Пояс» без стен: на узлах с «Успей» (зажги 15 планет) робот, что ходит раз в 3 с, выигрывает хоть иногда. При 30 с это была стена:
   в прогоне похода с подстройкой узел 8 брали с 20-й попытки, узел 11 — с 30-й. */
{ const { primenit, vybrat } = await import('./opyty.js'), { nastroit, sopernik, sektor, boss, rostSektora, chervoUzla, celUzla } = await import('./lestnica.js');
  const igra = (st, t_s) => { let p = 0; for (let sd = 1; sd <= 8; sd++) { const s = sopernik(RAW.lestnica, RAW.soperniki.spisok, st), Q = primenit(RAW, vybrat(RAW.opyty, {}, '')); for (const o of RAW.opyty) if (o.zakon) delete Q[o.k]; if (t_s) Q.sektora.spisok[1].uspej.t_s = t_s;
    s.boss = boss(Q, st, 30); const ur = nastroit(Q, s); rostSektora(Q, sektor(Q.sektora, st)); chervoUzla(Q, st); celUzla(Q, Q.sektora, st);
    const S = novayaPartiya(Q, sd * 17, ur); let t = 2; while (!S.itog && S.t < 300) { shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3; botHod(S, Q, 1, 0.15); } } p += S.itog === 1; } return p; };
  const seichas = [8, 11].map(st => igra(st)), bylo = [8, 11].map(st => igra(st, 30));
  console.log(`ПАСПОРТ: «Пояс», «Успей», робот раз в 3 с, побед из 8 на узлах 8 и 11: сейчас ${seichas.join(' и ')}, при 30 с было ${bylo.join(' и ')}`);
  ok(seichas.every(x => x >= 2) && seichas[0] + seichas[1] > bylo[0] + bylo[1], '«Успей» в «Поясе» — стена для неспешного игрока'); }
/* 38. вызов дня на карте: на узле дня вспыхивает солнце, его можно коснуться (ловится как узел); без вызова солнца нет; галочка выключается. */
{ const { kartaSvg } = await import('./karta.js'), { primenit } = await import('./opyty.js'), a = kartaSvg(RAW.karta, RAW.soperniki.spisok, [1, 2, 3, 4, 5], 6, 0, 6, null, 9), b = kartaSvg(RAW.karta, RAW.soperniki.spisok, [1, 2, 3, 4, 5], 6, 0, 6, null, 0);
  ok((a.match(/class="kvz" data-vz="9"/g) || []).length === 1 && a.includes('☀️') && !b.includes('kvz'), 'солнце вызова дня на карте не там или лишнее');
  ok(!('vzk' in primenit(RAW, { vzk: false, vyzov: true, karta: true })) && !('vzk' in primenit(RAW, { vzk: true, vyzov: false, karta: true })) && primenit(RAW, { vzk: true, vyzov: true, karta: true, put: true }).vzk.kasanie_px >= 22, 'галочка «Вызов дня на карте» не выключается'); }
/* 39. Последний узел сектора — без цели «Успей»: там и так сильнейший соперник сектора. Прогон похода роботом «ход раз в 3 с»: узел 12 с «Успей»
   брали с 10-й попытки (другие последние узлы — со 2-й), без неё — со 2–3-й. «Успей» перенесено на узел 10. */
{ const { primenit, vybrat } = await import('./opyty.js'), { celUzla } = await import('./lestnica.js'), Sk = RAW.sektora, NS = RAW.soperniki.spisok.length, L = NS / Sk.spisok.length;
  const s = n => (celUzla(primenit(RAW, vybrat(RAW.opyty, {})), Sk, n) || {}).tip, posl = Array.from({ length: Sk.spisok.length }, (_, i) => (i + 1) * L);
  console.log(`ПАСПОРТ: цель на последних узлах секторов ${posl.join(', ')}: ${posl.map(n => s(n) || 'нет').join(', ')}`);
  ok(posl.every(n => s(n) !== 'uspej') && s(10) === 'uspej', 'на последнем узле сектора опять «Успей»'); }
/* 40. Дом в один экран: галочка domUgol живёт только вместе с «Лабораторией отдельно» (без неё «Как играть» некуда деть). */
{ const { primenit } = await import('./opyty.js');
  ok('domUgol' in primenit(RAW, { domUgol: true, lab: true }) && !('domUgol' in primenit(RAW, { domUgol: true, lab: false })) && !('domUgol' in primenit(RAW, { domUgol: false, lab: true })), 'галочка «Дом в один экран» не выключается или живёт без лаборатории'); }
/* 41. Партия похода ждёт: галочка otlozh живёт только вместе с «Сохранением партии». Само поведение — пальцем в test_otlozh (main.js). */
{ const { primenit } = await import('./opyty.js');
  ok('otlozh' in primenit(RAW, { otlozh: true, sohr: true }) && !('otlozh' in primenit(RAW, { otlozh: true, sohr: false })) && !('otlozh' in primenit(RAW, { otlozh: false, sohr: true })), 'галочка «Партия похода ждёт» не выключается или живёт без сохранения'); }
/* 42. Журнал партий: паузы между касаниями копятся в партии, строка несёт узел, итог, время, долю сил и паузы; текст для чата — шапка и не больше strok строк. */
{ const { kasanie, polya, zhurnalTekst } = await import('./zhurnal.js'), { primenit } = await import('./opyty.js');
  const S = { kasaniy: 0 }; for (const t of [1, 3, 8, 9]) { S.kasaniy++; kasanie(S, t); } const p = polya(S, { minDol: 0.214, maxDol: 0.81 });
  ok(p.pauzaSr === 2.7 && p.pauzaMax === 5 && p.dolMin === 0.21 && p.dolMax === 0.81 && polya({ kasaniy: 1 }, null).pauzaSr === null, `паузы или доля сил в журнале посчитаны не так: ${JSON.stringify(p)}`);
  const N = RAW.zhurnal.strok, zh = Array.from({ length: N + 50 }, (_, i) => ({ kogda: 1.7e9 + i * 60, stupen: 3, itog: i % 2 ? 1 : 2, dlit: 40, kasaniy: 12, ...p })), t = zhurnalTekst(zh, N, 'версия 41').split('\n');
  ok(t.length === N + 2 && t[2].includes('узел 3') && t[2].includes('0.21–0.81') && t[2].includes('2.7/5') && N <= 200, `текст журнала: строк ${t.length}, первая «${t[2]}»`);
  ok(!('zhurnal' in primenit(RAW, { zhurnal: false })) && primenit(RAW, { zhurnal: true }).zhurnal.strok === N, 'галочка «Журнал партий» не выключается'); }
/* 43. Узлы-уроки 1–3: поле постоянно (одно и то же при любом зерне), соперник на уроке 1 спит дольше, над полем одно слово;
   робот-новичок (ход раз в 3 с) берёт каждый из узлов 1–3 не дольше чем со 2-й попытки в 90 % серий. На узле 4 урока нет. */
{ const { primenit, vybrat } = await import('./opyty.js'), { urokUzla, nastroit, sopernik, chervoUzla } = await import('./lestnica.js');
  const pole = (st, sd) => { const Q = primenit(RAW, vybrat(RAW.opyty, {}, '')); const s = sopernik(RAW.lestnica, RAW.soperniki.spisok, st); nastroit(Q, s); chervoUzla(Q, st); urokUzla(Q, st); return [Q, novayaPartiya(Q, sd, 0)]; };
  const vid = S => S.doma.map(d => d.tip + d.x + ',' + d.y + ':' + d.n).join(' ');
  ok([1, 2, 3].every(st => vid(pole(st, 1)[1]) === vid(pole(st, 99)[1])) && vid(pole(4, 1)[1]) !== vid(pole(4, 99)[1]), 'поле узла-урока меняется от зерна или урок попал на узел 4');
  ok([1, 2, 3].every(st => { const [Q, S] = pole(st, 5); return Q.urok.slovo.length <= RAW.uroki.dlina && S.botT === Q.urok.son_s; }) && RAW.uroki.uzly[1].temp_k > 1, 'подсказка урока длиннее строки, соперник просыпается не вовремя или на уроке 1 нет темпа «чуть медленнее игрока»');
  ok(!('uroki' in primenit(RAW, { uroki: false, put: true })) && !('uroki' in primenit(RAW, { uroki: true, put: false })), 'галочка «Узлы-уроки» не выключается');
  const igra = (st, sd) => { const [Q, S] = pole(st, sd); let t = 2; while (!S.itog && S.t < 300) { shag(S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3; botHod(S, Q, 1, 0.15); } } return S.itog === 1; };
  let horosho = 0; const N = 10; for (let k = 0; k < N; k++) if ([1, 2, 3].every(st => igra(st, k * 2 + 1) || igra(st, k * 2 + 2))) horosho++;
  console.log(`ПАСПОРТ: уроки 1–3, робот раз в 3 с без подстройки: все три узла не дольше 2 попыток в ${horosho} сериях из ${N}`);
  ok(horosho >= 9, 'робот-новичок застревает на узлах-уроках'); }
/* 44. Финал: победа на последнем узле зажигает всю твою сеть волной от Сердца — чем дальше узел, тем позже; без победы на 30 волны нет;
   после 30 поход идёт дальше (узел 31 — соперник из тех же причуд). Галочка выключается. */
{ const { kartaSvg } = await import('./karta.js'), { primenit } = await import('./opyty.js'), { sopernik } = await import('./lestnica.js'), N = RAW.soperniki.spisok.length, vse = Array.from({ length: N }, (_, i) => i + 1);
  const a = kartaSvg(RAW.karta, RAW.soperniki.spisok, vse, N + 1, N), z = [...a.matchAll(/data-n="(\d+)"/g)].length, d = [...a.matchAll(/fin" style="animation-delay:([\d.]+)s" data-n="(\d+)"/g)].map(m => [+m[2], +m[1]]);
  const dN = d.find(([n]) => n === N), d1 = d.find(([n]) => n === 1);
  ok(d.length === N && z === N && dN && d1 && dN[1] < d1[1], `финал: узлов с волной ${d.length} из ${N}, Сердце ${dN && dN[1]} с, узел 1 ${d1 && d1[1]} с`);
  ok(!kartaSvg(RAW.karta, RAW.soperniki.spisok, vse.slice(0, -1), N, N - 1).includes(' fin"') && !kartaSvg(primenit(RAW, { fin: false, karta: true, put: true }).karta, RAW.soperniki.spisok, vse, N + 1, N).includes(' fin"'), 'волна финала без победы на последнем узле или галочка не выключается');
  const s31 = sopernik(RAW.lestnica, RAW.soperniki.spisok, N + 1); ok(s31.st === N + 1 && s31.imya, 'после последнего узла поход не идёт дальше'); }
/* 31. экранный код разбирается: main.js тест не загружает, и ошибка синтаксиса в нём (дважды объявленное имя, оборванная строка)
   проходила все проверки и ломала игру целиком. */
{ const { execFileSync } = await import('node:child_process'), { writeFileSync, mkdtempSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path'), dir = mkdtempSync(join(tmpdir(), 'neon-'));
  for (const f of ['main.js', 'karta.js', 'itog.js', 'sohran.js', 'zhurnal.js', 'igrok.js', 'onlajn.js', 'set.js', 'muzyka.js', 'svyaz.js', 'fon.js', 'zvuki.js', 'kopiya.js', 'teksty.js', 'otlov.js', 'druzya.js']) { const k = join(dir, f.replace('.js', '.mjs')); writeFileSync(k, readFileSync(new URL('./' + f, import.meta.url)));
    try { execFileSync(process.execPath, ['--check', k], { stdio: 'pipe' }); } catch (e) { ok(false, f + ' не разбирается: ' + String(e.stderr).split('\n').slice(0, 5).join(' ')); } }
  for (const f of ['main.js', 'onlajn.js']) readFileSync(new URL('./' + f, import.meta.url), 'utf8').split('\n').forEach((l, i) => { const m = l.match(/ \/\/ [А-ЯЁа-яё«].*$/); // комментарий съел код: после него на той же строке вызов
    if (m && /(\bif \(|\);|\) \{|\bconst |\blet )/.test(m[0])) ok(false, `${f}:${i + 1}: после комментария на той же строке код — он не выполнится: ${m[0].slice(0, 90)}`); }); }
// 32. Фон-паутина (галочка pautina): по умолчанию включена, без галочки раздела нет; с ней длинные лучи через весь экран не рисуются
{ const { vybrat, primenit } = await import('./opyty.js'), { sozdatSet } = await import('./set.js'), o = RAW.opyty.find(q => q.k === 'pautina');
  ok(o && !o.vykl && !o.zakon, 'нет галочки «Космическая паутина» или она выключена'); ok(!!primenit(D, vybrat(D.opyty, {})).pautina && !primenit(D, vybrat(D.opyty, { pautina: 'vykl' })).pautina, 'галочка pautina не убирает свой раздел');
  const V = RAW.pautina; ok(V.volokna.yarko <= 0.25 && V.voloski.yarko <= 0.2 && V.gaz.yarko <= 0.25 && V.melko <= 1, 'фон слишком яркий: связи игры потеряются: ' + JSON.stringify([V.volokna.yarko, V.voloski.yarko, V.gaz.yarko, V.melko]));
  class G { setAttribute() {} setIndex() {} setDrawRange(a, n) { this.n = n; } } const geo = [], T3 = { BufferGeometry: class extends G { constructor() { super(); geo.push(this); } }, BufferAttribute: class {}, MeshBasicMaterial: class {}, Mesh: class { constructor(g) { this.geometry = g; } }, AdditiveBlending: 1 };
  const S = { doma: [{ id: 0, x: 0, y: -4, vlad: 1, n: 5 }, { id: 1, x: 0, y: 4, vlad: 2, n: 5 }], t: 5 }, set = sozdatSet(T3, { add() {} }, null, RAW.set), CV = [0x888888, 0x19e3ff, 0xff3d7f];
  const geom = geo[0]; geom.attributes = { position: {}, color: {} }; const Pb = { set: RAW.set }, Ps = { set: RAW.set, pautina: V };
  set.obnovit(S, Pb, 1, 0.016, CV); const bez = geom.n; set.obnovit(S, Ps, 1, 0.016, CV); const s = geom.n, luchej = RAW.set.fon.n * RAW.set.fon.segmentov * 6;
  console.log(`ПАСПОРТ: фон-паутина, отрезков сети без неё ${bez / 6}, с ней ${s / 6} (дальних лучей убрано ${luchej / 6}); узлов ${V.uzly.n}, волокон в пучке до ${V.volokna.n}, яркость волокна ${V.volokna.yarko}`);
  ok(bez - s === luchej, `с паутиной дальние лучи остались: ${bez / 6} → ${s / 6}`); }
// 33. Планеты-нейроны (галочка neyron): по умолчанию включены, без галочки раздела нет; тело не ярче своего цвета, обод приглушён, а не убран у чужих совсем
{ const { vybrat, primenit } = await import('./opyty.js'), o = RAW.opyty.find(q => q.k === 'neyron'), N = RAW.neyron;
  ok(o && !o.vykl && !o.zakon, 'нет галочки «Живые узлы» или она выключена'); ok(!!primenit(D, vybrat(D.opyty, {})).neyron && !primenit(D, vybrat(D.opyty, { neyron: 'vykl' })).neyron, 'галочка neyron не убирает свой раздел');
  ok(N.yarko <= 1 && N.yarko_nichej <= N.yarko && N.znak_nichej >= 0.6 && N.obod > 0 && N.obod < 1, 'нейрон: ничья планета ярче своей, значок ничьей бледный или обод не приглушён: ' + JSON.stringify(N));
  const m = readFileSync(new URL('./main.js', import.meta.url), 'utf8'); ok(/rgba\((\d{2}),\1,\1,0\.9\d\)/.test(m.slice(m.indexOf('const Tsoma'), m.indexOf('const Tkolco'))), 'у тела нейрона середина не тёмная — цифра не прочтётся');
  { const { vdolSvyazi } = await import('./set.js'), src = readFileSync(new URL('./set.js', import.meta.url), 'utf8'), m = N.usiki.mimo; // отросток в сторону соседа короткий: связь не тонет в отростках
    ok(m > 0 && vdolSvyazi(0.1, [0], m) < 0.5 && vdolSvyazi(Math.PI, [0], m) === 1 && vdolSvyazi(-0.1, [6.2], m) < 0.5 && vdolSvyazi(1, [], m) === 1 && vdolSvyazi(0, [0], 0) === 1, 'правило «отросток вдоль связи короткий» считает не так');
    ok(/L = \(.*\) \* vdolSvyazi\(f, svyazi, U\.mimo\)/.test(src), 'отростки в set.js не укорачиваются вдоль связи'); }
  console.log(`ПАСПОРТ: планеты-нейроны, яркость тела ${N.yarko} (ничьей ${N.yarko_nichej}), обод ×${N.obod}`); }
// 34. Звуковой язык (галочка zvuk8): шум молчит, своё громче чужого, потеря громче всех мелочей
{ const { gromkost, imyaZvuka } = await import('./zvuki.js'), { vybrat, primenit } = await import('./opyty.js'), Z = RAW.zvuk8, o = RAW.opyty.find(q => q.k === 'zvuk8');
  ok(o && !o.vykl && !!primenit(D, vybrat(D.opyty, {})).zvuk8 && !primenit(D, vybrat(D.opyty, { zvuk8: 'vykl' })).zvuk8, 'галочка «Звуки по важности» не работает');
  ok(imyaZvuka('bah3') === 'bah' && imyaZvuka('m0523') === 'm' && imyaZvuka('udar2') === 'udar', 'имя звука с номером не сводится к общему');
  const m = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), imena = new Set([...m.matchAll(/zvuk\('([a-z]+)/g)].map(x => x[1]));
  for (const k of Object.keys(Z.gromkost)) ok(imena.has(k) || k === 'm', `в таблице громкости звук «${k}», которого нет в игре`);
  for (const k of ['vyhod', 'podmoga', 'udar']) ok(gromkost(Z, k + '2') === 0, `шум «${k}» звучит`);
  for (const k of ['vzyal', 'posyl', 'sshibka', 'poteryal', 'm']) ok(gromkost(Z, k) >= 0.8, `важный звук «${k}» тихий`);
  ok(gromkost(Z, 'poteryal') > gromkost(Z, 'chuzhoj') && gromkost(Z, 'poteryal') >= Math.max(...Object.values(Z.gromkost)), 'потеря своей планеты не громче остального');
  ok(gromkost(null, 'vyhod') === 1, 'без галочки громкость звуков изменилась');
  const molchit = Object.entries(Z.gromkost).filter(([, v]) => !v).map(([k]) => k);
  console.log(`ПАСПОРТ: звуки по важности, в таблице ${Object.keys(Z.gromkost).length}, молчат: ${molchit.join(', ')}; потеря ×${Z.gromkost.poteryal}, чужая мелочь ×${Z.gromkost.chuzhoj}`); }
// 35. Главный экран на паутине (pautina): дуги карты убраны, за картой та же паутина, что на поле, и растянута на весь экран
{ const { vybrat, primenit } = await import('./opyty.js'), src = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), f = readFileSync(new URL('./fon.js', import.meta.url), 'utf8');
  const s = primenit(JSON.parse(JSON.stringify(D)), vybrat(D.opyty, {})), b = primenit(JSON.parse(JSON.stringify(D)), vybrat(D.opyty, { pautina: 'vykl' }));
  ok(s.karta.fon === 0 && b.karta.fon > 0, 'дуги фона карты: с паутиной ' + s.karta.fon + ', без неё ' + b.karta.fon);
  ok(/function menu\(v\) \{ if \(v === 'dom' && vdvoem && !ON\.idet\(\)\) novaya\(\);/.test(src) && /vdvoem = !!\(pov && pov\.onlajn\)/.test(src), 'после игры вдвоём главный экран без карты похода');
  ok(/function menu\(v\)[^\n]*\(v === 'dom' \|\| v === 'itog'\) && !!P\.pautina[^\n]*backgroundSize = dfon \? 'cover'[^\n]*pautFon\.kartinka\(/.test(src), 'главный экран не берёт картинку паутины или не растягивает её');
  ok(/kartinka\(W, H\)[^\n]*toDataURL/.test(f), 'fon.js не отдаёт картинку для главного экрана');
  console.log(`ПАСПОРТ: главный экран на паутине, дуг карты с паутиной ${s.karta.fon}, без неё ${b.karta.fon}`); }
// 36. Паутина живая и не спорит с игрой: скопления вокруг крупных узлов, мосты между ними, на поле тише, у планет и связей ядер нет
{ const V = RAW.pautina, f = readFileSync(new URL('./fon.js', import.meta.url), 'utf8');
  ok(V.uzly.skoplenie > 0.3 && V.uzly.mosty >= 1, 'нет скоплений или мостов: ' + JSON.stringify([V.uzly.skoplenie, V.uzly.mosty]));
  ok(V.pole_yarko > 0.3 && V.pole_yarko < 1 && V.dom.yarko > 1, 'на поле паутина должна быть тише, на главном экране ярче: ' + JSON.stringify([V.pole_yarko, V.dom.yarko]));
  ok(V.zapret.planeta >= 40 && V.zapret.svyaz >= 20, 'пустая зона у планет и связей мала: ' + JSON.stringify(V.zapret));
  ok(/narisovat\(w, h, zapretIz\(kluch/.test(f) && /est = [^\n]*zapret\.pl\.some[^\n]*zapret\.pary\.some/.test(f), 'фон не обходит планеты и связи');
  console.log(`ПАСПОРТ: паутина, скопление ${V.uzly.skoplenie}, мостов от крупного узла ${V.uzly.mosty}, на поле ×${V.pole_yarko}, на главном ×${V.dom.yarko}, пусто у планеты ${V.zapret.planeta} px и у связи ${V.zapret.svyaz} px`); }
// 37. Прогресс не пропадает (kopiya): код читается, копия переносит все ключи прогресса и только их, на экран зовём после узла 3 и один раз
{ const KM = await import('./kopiya.js'), { vybrat, primenit } = await import('./opyty.js'), IG = await import('./igrok.js'), oknoIgroka = (a, b, c) => IG.oknoIgroka(a, b, c, RAW.tekst), K = RAW.kopiya, o = RAW.opyty.find(q => q.k === 'kopiya');
  ok(o && !o.vykl && !!primenit(D, vybrat(D.opyty, {})).kopiya && !primenit(D, vybrat(D.opyty, { kopiya: 'vykl' })).kopiya, 'галочка kopiya не включена или не убирает свой раздел');
  const kod = KM.novyjKod(); ok(/^[a-z2-9]{12}$/.test(kod) && !/[ilo01]/.test(kod), 'код не из 12 понятных знаков: ' + kod);
  ok(KM.chistyj(KM.krasivo(kod)) === kod && KM.krasivo(kod).length === 14 && KM.chistyj(' ' + KM.krasivo(kod).toLowerCase() + ' ') === kod, 'код с дефисами и пробелами не читается обратно');
  const mem = m => ({ m, getItem: k => k in m ? m[k] : null, setItem(k, v) { m[k] = String(v); } });
  const st = mem({ neon_lestnica: '{"stupen":7,"rekord":7}', neon_zvezdy: '{"3":2}', neon_sohr: '{"igra":1}', neon_zhurnal: '[1,2]', neon_kopiya: 'abc' }), nov = mem({});
  for (const k of ['neon_lestnica', 'neon_zvezdy', 'neon_natyag', 'neon_natyag_ist', 'neon_ya', 'neon_druzya']) ok(K.klyuchi.includes(k), 'копия не берёт ' + k);
  ok(!K.klyuchi.includes('neon_sohr') && !K.klyuchi.includes('neon_kopiya'), 'копия не должна нести начатую партию и сам код');
  ok(KM.pusto(mem({ neon_ya: '{}', neon_trofei: '[]', neon_opyty: '{}' }), K.pusto_po) && !KM.pusto(st, K.pusto_po), 'пустой телефон не узнаётся: при запуске игра сама пишет номер и трофеи');
  const n = KM.vernut(nov, K.klyuchi, JSON.parse(JSON.stringify(KM.snimok(st, K.klyuchi))));
  ok(n === 2 && nov.m.neon_lestnica === st.m.neon_lestnica && nov.m.neon_zvezdy === st.m.neon_zvezdy && !('neon_sohr' in nov.m), 'перенос через ящик потерял или лишнее унёс: ' + JSON.stringify(nov.m));
  ok(!KM.zvatNaEkran(K, { rekord: 3 }, false, false) && KM.zvatNaEkran(K, { rekord: 4 }, false, false) && !KM.zvatNaEkran(K, { rekord: 9 }, true, false) && !KM.zvatNaEkran(K, { rekord: 9 }, false, true), 'на экран зовём не после узла 3 или зовём повторно');
  ok(oknoIgroka(false, false, true).some(b => b.k === 'kopiya') && !oknoIgroka(false).some(b => b.k === 'kopiya') && oknoIgroka(false, true, true)[2].k === 'sbros', 'кнопки «Перенос прогресса» нет в настройках или сброс сдвинулся');
  const src = readFileSync(new URL('./main.js', import.meta.url), 'utf8');
  ok(src.indexOf("Q.get('kopiya') && KP.pusto()") > 0 && src.indexOf("Q.get('kopiya') && KP.pusto()") < src.indexOf("lest = hran('neon_lestnica')"), 'ссылка-перенос читается после того, как прогресс уже прочитан');
  ok(/hran\('neon_lestnica', lest\); if \(P\.kopiya\) setTimeout\(KP\.sohranit/.test(src), 'копия не уходит после партии');
  { const kp = readFileSync(new URL('./kopiya.js', import.meta.url), 'utf8'); ok(RAW.tekst.kop.est_kod === 'Есть код с другого устройства?' && kp.includes("TX('est_kod')") && !/[А-Яа-яЁё]/.test(kp.split('\n').filter(l => !/^\s*\/\//.test(l)).map(l => l.replace(/ \/\/ .*$/, '')).join('\n')), 'окно переноса: подпись ввода кода не по вычитке копирайтера'); }
  console.log(`ПАСПОРТ: прогресс не пропадает, ключей в копии ${K.klyuchi.length}, код ${KM.krasivo(kod)}, на экран после узла ${K.na_ekran_posle}, ждём ящик ${K.zhdat_s} с`); }
// 45. Рука роботов из журнала (Ш7): текст «Отправить журнал» даёт ход робота — середину пауз, и живые победы по узлам; без пауз руки нет
{ const { zhurnalTekst, ruka } = await import('./zhurnal.js');
  const zh = [[3, 1, 2.0], [3, 2, 1.2], [4, 1, 0.8], [0, 2, null], [5, 0, 3.1]].map(([stupen, itog, p], i) => ({ kogda: 1.7e9 + i * 60, stupen, itog, dlit: 50, kasaniy: 9, dolMin: 0.3, dolMax: 0.7, pauzaSr: p, pauzaMax: p && p * 2 }));
  const r = ruka(zhurnalTekst(zh, 200, 'версия 1') + '\n' + 'посторонний текст из чата');
  ok(r && r.hod_s === 2 && r.partij === 4, 'рука из журнала: ход — середина пауз (ждали 2 с по 4 партиям): ' + JSON.stringify(r));
  ok(r && r.uzly[3].pobed === 1 && r.uzly[3].popytok === 2 && r.uzly[4].pobed === 1 && !r.uzly[5], 'живые победы по узлам из журнала (недоигранная не в счёт): ' + JSON.stringify(r && r.uzly));
  ok(ruka(zhurnalTekst(zh.map(z => ({ ...z, pauzaSr: null })), 200, 'версия 1')) === null && ruka('') === null, 'самопроверка: журнал без пауз — руки нет');
  console.log(`ПАСПОРТ: рука из журнала — ход ${r && r.hod_s} с по ${r && r.partij} партиям, узлов с живыми попытками ${r ? Object.keys(r.uzly).length : 0}`); }
// 38. Понятно новичку (вычитка копирайтера 04.12): узел словом, подписи полосы на первых узлах, круг Пушки виден в миг выстрела; победа на карте — на паутине
{ const { vybrat, primenit } = await import('./opyty.js'), N = RAW.novichku, src = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  ok(!!primenit(D, vybrat(D.opyty, {})).novichku && !primenit(D, vybrat(D.opyty, { novichku: 'vykl' })).novichku, 'галочка novichku не включена или не убирает раздел');
  ok(/P\.novichku \? TX\('menu\.uzel_p'\) : '🪜'/.test(src) && RAW.tekst.menu.uzel_p === 'узел ', 'в углу боя нет «узел N»');
  ok(N.podpisi_do >= 2 && N.podpisi_do <= 6 && /<b class="vp ty" data-tx="menu.ty"><\/b><b class="vp on" data-tx="menu.on"><\/b>/.test(html) && RAW.tekst.menu.ty === 'ты' && RAW.tekst.menu.on === 'соперник' && src.includes("querySelectorAll('[data-tx]')") && (src.match(/classList\.toggle\('verhpodp'/g) || []).length === 2, 'нет подписей «ты / соперник» на полосе или они не на первых узлах');
  ok(N.zona_vystrel >= 3 * N.zona_pokoj && /P\.novichku \? \(d\.strel > 0 \? P\.novichku\.zona_vystrel : d\.vlad \? P\.novichku\.zona_pokoj : 0\)/.test(src), 'круг Пушки виден не по выстрелу или у ничьей Пушки');
  console.log(`ПАСПОРТ: понятно новичку, подписи полосы до узла ${N.podpisi_do}, круг Пушки в покое ${N.zona_pokoj}, при выстреле ${N.zona_vystrel}`); }
// 39. Узлы без имён-характеров (Роман 03.12: «очень мне не нравиться тема с этими именами»; вычитка копирайтера 04.12): игрок видит «Узел N», имя только у Сердца
{ const src = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), sp = JSON.parse(JSON.stringify(RAW.soperniki.spisok));
  ok(RAW.soperniki.bez_imen === true && /if \(D\.soperniki\.bez_imen\) D\.soperniki\.spisok\.forEach/.test(src), 'имена узлов не заменены на «Узел N»');
  sp.forEach((x, i) => { if (i < sp.length - 1) { x.imya = 'Узел ' + (i + 1); x.bezImeni = true; } });
  ok(sp.slice(0, -1).every((x, i) => x.imya === 'Узел ' + (i + 1)) && sp[sp.length - 1].imya === 'Сердце галактики', 'после замены имена не «Узел N» или Сердце потеряло имя');
  ok((src.match(/s\.bezImeni \? '' : TX\('menu\.uzel_m', \{ n \}\)/g) || []).length === 2 && /sop\.bezImeni && sop\.st <= N \? TX\('menu\.iz', \{ n: N \}\)/.test(src), 'на карточке и карте номер узла повторяется дважды');
  console.log(`ПАСПОРТ: узлы без имён, «${sp[0].imya}» … «${sp[sp.length - 2].imya}», последний «${sp[sp.length - 1].imya}»`); }
// 40. Нити-отрезки без плоского среза и показ жеста каплей, не кольцом-указкой (сверка кадров 04.12: «столбик с плоским срезом», «кольцо-указка»); сеть поля на своей нити, без пунктира
{ const src = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), V = RAW.vid_nit;
  ok(V && V.konec >= 0.1 && V.konec <= 0.4 && V.palec >= 1, 'числа vid_nit вне разумного: ' + JSON.stringify(V));
  ok(/nitki\[i\] = list\(TnitK, 8\)/.test(src) && /palec = list\(D\.vid_nit \? Tsvet : Tkolco, 12\)/.test(src), 'отрезки или показ жеста не на новых текстурах');
  ok(/const Tnit = holst\(8, 32,[^\n]*\}\);$/m.test(src), 'нить сети поля изменилась: тающие концы на повторе дали бы пунктир');
  console.log(`ПАСПОРТ: нити-отрезки, тает ${V.konec * 100}% длины с каждого конца, капля жеста ×${V.palec}`); }
/* 46. Уроки секторов (Ш5б): Червоточина (5), первый узел каждого сектора (7, 13, 19, 25), первые «Успей» (8) и «Продержись» (9).
   Поле постоянно при любом зерне, над полем одно слово, закон сектора, цель и Червоточина на месте, соперник прежней силы (не спит).
   Робот-новичок с подстройкой, как в игре, берёт каждый такой узел не дольше чем со 2-й попытки в 90 % серий. */
if (existsSync(new URL('./natyag.js', import.meta.url))) { const { primenit, vybrat } = await import('./opyty.js'), L = await import('./lestnica.js'), NT = await import('./natyag.js'), NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url)));
  const UZ = Object.keys(RAW.uroki.uzly).map(Number).filter(n => n > 3);
  const pole = (st, sd, urok = true) => { const sk = L.sektor(RAW.sektora, st), Q = primenit(RAW, vybrat(RAW.opyty, {}, sk && sk.zakon || '')), s = L.sopernik(RAW.lestnica, RAW.soperniki.spisok, st); s.boss = L.boss(Q, st, RAW.soperniki.spisok.length);
    const ur = L.nastroit(Q, s); L.rostSektora(Q, sk); L.chervoUzla(Q, st); if (urok) L.urokUzla(Q, st); else delete Q.urok; L.celUzla(Q, Q.sektora, st); return [Q, novayaPartiya(Q, sd, ur), sk]; };
  const vid = S => S.doma.map(d => d.tip + d.vlad + d.x + ',' + d.y + ':' + d.n).join(' ');
  ok(UZ.join() === '5,7,8,9,13,19,25', 'уроки секторов не на тех узлах: ' + UZ.join());
  ok(UZ.every(st => vid(pole(st, 1)[1]) === vid(pole(st, 77)[1])), 'поле урока сектора меняется от зерна');
  ok(UZ.every(st => { const [Q, S, sk] = pole(st, 3); return Q.urok.slovo.length <= RAW.uroki.dlina && Q.urok.son_s == null && S.botT === Q.bot.pervyj_hod_s && (!sk.zakon || !!Q[sk.zakon]); }), 'подсказка урока сектора длиннее строкиго слова, соперник спит или закона сектора нет');
  ok(pole(5, 3)[1].doma.filter(d => d.tip === 'chervo' && d.para != null).length === 2 && pole(8, 3)[0].cel.tip === 'uspej' && pole(9, 3)[0].cel.tip === 'derzhis', 'на уроке нет Червоточины или цели «Успей»/«Продержись»');
  ok(pole(9, 3)[1].doma.some(d => d.vlad === 1 && d.tip === 'katushka') && pole(25, 3)[1].doma.some(d => d.vlad === 1 && d.n >= RAW.kipyatok.potolok), 'на уроках «Держись» и «Кипит» нет своей Пушки или полной планеты');
  const igra = (st, sd, nts) => { const [Q, S] = pole(st, sd), nt = NT.nachalo(NJ, S, Q, nts.s, true); let t = 2; while (!S.itog && S.t < 300) { shag(S, Q, 1 / 30); NT.shag(NJ, nt, S, Q, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3; botHod(S, Q, 1, 0.15); } }
    const win = S.itog === 1; return [win, NT.posle(NJ, nts, win, nt.minDol, { maxDol: nt.maxDol, t: S.t, umno: true })]; };
  const N = 10, horosho = {}; for (const st of UZ) { horosho[st] = 0; for (let k = 0; k < N; k++) { let nts = NT.novoe(NJ, true), w; [w, nts] = igra(st, k * 2 + 1, nts); if (!w) [w] = igra(st, k * 2 + 2, nts); horosho[st] += w; } }
  console.log('ПАСПОРТ: уроки секторов, робот раз в 3 с с подстройкой — серий из ' + N + ' со взятием не дольше 2-й попытки: ' + UZ.map(st => `${st} «${RAW.uroki.uzly[st].slovo}» ${horosho[st]}`).join(', '));
  ok(UZ.every(st => horosho[st] >= 9), 'робот-новичок застревает на уроке сектора'); }
/* 47. Сеть учится на тебе (Ш8, вторая часть; план: «после узла 30 соперник берёт законы, на которых ты чаще проигрывал»).
   До узла 30 ничего не меняется; после — закон одного из пяти секторов, при пустом счёте вровень, а закон, под которым игрок гас, приходит заметно чаще. */
{ const L = await import('./lestnica.js'), Sk = RAW.sektora, NS = Sk.po * Sk.spisok.length, zk = Sk.spisok.filter(x => x.zakon).map(x => x.zakon), dol = (uch, k) => { let n = 0; for (let st = NS + 1; st <= NS + 400; st++) n += L.sektorDalshe(Sk, st, uch).zakon === k; return n / 400; };
  ok(L.sektorDalshe(Sk, NS, {}) === null && L.sektorDalshe(Sk, 7, {}) === null, 'сеть учится раньше узла 31');
  ok(zk.every(k => Math.abs(dol({}, k) - 1 / zk.length) < 0.08), 'при пустом счёте законы после 30 идут не вровень: ' + zk.map(k => k + ' ' + dol({}, k)).join(', '));
  let uch = {}; for (const k of zk) for (let i = 0; i < 10; i++) uch = L.uchest(uch, k, k !== zk[2] || i < 2); // под третьим законом 8 поражений из 10, под остальными — ни одного
  const d = dol(uch, zk[2]); ok(d > 0.5 && zk.every(k => k === zk[2] || dol(uch, k) < d / 3), 'закон, под которым игрок гаснет, не приходит чаще: ' + d);
  const s = L.sektorDalshe(Sk, NS + 1, uch); ok(s.uchitsya && s.rost !== undefined && Sk.spisok[s.n - 1].zakon === s.zakon, 'узел после 30 без сектора и роста');
  ok(!/pochemu|slovo/.test(JSON.stringify(RAW.uchitsya)), 'у тихой подстройки после 30 снова надписи');
  const g = { stol: 1, put: 1, lestnica: 1, sektora: 1, uchitsya: 1 }, so = L.sopernik(RAW.lestnica, RAW.soperniki.spisok, NS + 5); ok(L.stol(RAW, g, {}, so, uch) === L.sektorDalshe(Sk, NS + 5, uch).zakon, 'закон стола после 30 не от сети');
  ok(RAW.kopiya.klyuchi.includes('neon_uchitsya'), 'счёт сети не переезжает с прогрессом');
  console.log('ПАСПОРТ: сеть учится — после 30 при пустом счёте ' + zk.map(k => k + ' ' + dol({}, k).toFixed(2)).join(', ') + '; гас под ' + zk[2] + ' — он приходит в ' + d.toFixed(2) + ' узлов'); }
/* 48. Удержание в журнале (Ш16а: «вторая партия сразу, партий за сеанс, вернулся ли завтра»): строка в конце «Отправить журнал».
   1 декабря два сеанса (3 и 2 партии), 2-го одна партия, 4-го одна: сеансов 4, «ещё сразу» у 3 из 7, назавтра 1 из 2 дней; рука роботов строку не читает. */
{ const { uderzhanie, zhurnalTekst, ruka } = await import('./zhurnal.js'), U = RAW.zhurnal.uderzh, ch = (d, h, m) => new Date(2026, 11, d, h, m).getTime() / 1000;
  const r = (kogda, esche = null, brosil = false) => ({ kogda, esche, brosil, itog: brosil ? 0 : 1, stupen: 4, dlit: 50, kasaniy: 10, pauzaSr: 2, pauzaMax: 4, dolMin: 0.3, dolMax: 0.6 });
  const zh = [r(ch(1, 10, 1), 4), r(ch(1, 10, 3), 7), r(ch(1, 10, 5)), r(ch(1, 13, 0), 200), r(ch(1, 13, 2), 3), r(ch(2, 9, 0)), r(ch(4, 9, 0), null, true), r(ch(4, 9, 5))];
  const u = uderzhanie(zh, U); ok(u.seansov === 4 && u.zaSeans === 2 && u.srazu === 43 && u.nazavtra === 1 && u.dnej === 2, 'удержание посчитано не так: ' + JSON.stringify(u));
  const t = zhurnalTekst(zh, 200, 'версия 1', U).split('\n'); ok(t.length === zh.length + 3 && /^Удержание: сеансов 4, партий за сеанс 2, ещё сразу 43 %, назавтра 1 из 2 дн\.$/.test(t.at(-1)), 'нет строки удержания: ' + t.at(-1));
  ok(ruka(t.join('\n')).partij === zh.length && uderzhanie([], U) === null && zhurnalTekst([], 200, 'в', U).split('\n').length === 2, 'строка удержания ломает руку или пустой журнал');
  console.log('ПАСПОРТ: удержание — ' + t.at(-1)); }
/* 49. Прыжок через Червоточину виден (Роман 04.12: «я до сих пор не понимаю как работает червоточина… и вообще ли работает ли она»):
   у входа всплеск, у выхода всплеск сильнее и кольцо, обе спирали вздрагивают заметно; подсказка урока 5 говорит, что делать, а не одно слово. */
{ const V = RAW.chervo.vid, src = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), sk = src.slice(src.indexOf("e.tip === 'skachok'"), src.indexOf("e.tip === 'skachok'") + 700);
  ok(V && V.vyhod_iskr > V.vhod_iskr && V.vhod_iskr >= 6 && V.kolco > 1 && V.tolchok >= 0.4, 'прыжок Червоточины почти не виден: ' + JSON.stringify(V));
  ok(/vzryv\(a\.x/.test(sk) && /vzryv\(b\.x/.test(sk) && /kolco\(b\.x/.test(sk), 'у прыжка нет вспышки на входе или на выходе');
  ok(/спирал/.test(RAW.uroki.uzly[5].slovo) && RAW.uroki.uzly[5].slovo.split(' ').length > 3, 'подсказка урока Червоточины не объясняет, что делать: ' + RAW.uroki.uzly[5].slovo);
  console.log('ПАСПОРТ: прыжок Червоточины — вход ' + V.vhod_iskr + ' искр, выход ' + V.vyhod_iskr + ' и кольцо ' + V.kolco + '; урок 5: «' + RAW.uroki.uzly[5].slovo + '»'); }
/* 50. Парная спираль зовёт (обещано Роману 04.12 после «не понимаю как работает червоточина»): пока тянешь из своей спирали, вторая ярче,
   крутится быстрее и вокруг пульсирует кольцо твоего цвета; у ничьей пары и без пальца — ничего. */
{ const V = RAW.chervo.vid, src = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), f = src.match(/const zovPara = (d => [^;]*);/);
  ok(V.zov_yarko > 0.5 && V.zov_vrash > 1.6 && V.zov_puls > 0.08, 'парная спираль зовёт не ярче обычного: ' + JSON.stringify(V));
  const zp = f && new Function('D', 'S', 'drag', 'vybran', 'return ' + f[1]), S = { doma: [{ id: 0, tip: 'chervo', para: 1, vlad: 1 }, { id: 1, tip: 'chervo', para: 0, vlad: 2 }, { id: 2, tip: 'korzina', vlad: 1 }] }, nic = new Set();
  ok(zp && zp(RAW, S, { ist: new Set([0]) }, nic)(S.doma[1]) && !zp(RAW, S, null, nic)(S.doma[1]) && !zp(RAW, S, { ist: new Set([2]) }, nic)(S.doma[1]) && zp(RAW, S, null, new Set([0]))(S.doma[1]) && !zp(RAW, { doma: [{ ...S.doma[0], vlad: 0 }, S.doma[1]] }, { ist: new Set([0]) }, nic)(S.doma[1]), 'парная спираль зовёт не тогда, когда тянешь из своей');
  ok(/zov \? CV\[1\]/.test(src) && /zovPara\(d\)\) \{ v\.znak/.test(src), 'зов парной спирали не рисуется'); }
/* 51. Строки поля и итога — в neon.json → tekst (Ш10, вторая часть: «в коде нет русских строк вне файла текстов»).
   Каждый ключ TX('…') из main.js есть в tekst; русских строк в main.js не больше прежнего (храповик: следующие части только уменьшают число); подстановка работает. */
{ const { tx } = await import('./teksty.js'), src = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), kl = [...src.matchAll(/TX\((?:'([\w.]+)'|[^)]*?\? '([\w.]+)' : '([\w.]+)')/g)].flatMap(m => m.slice(1).filter(Boolean));
  const fl = f => readFileSync(new URL('./' + f, import.meta.url), 'utf8'), onl = fl('onlajn.js'), kluchi = [...new Set([...(src + fl('otlov.js') + fl('druzya.js')).matchAll(/'((?:pole|itog|vdvoem|otchet|lab)\.\w+)'/g)].map(m => m[1]).concat([...onl.matchAll(/TX\(([^)]*)\)/g)].flatMap(m => [...('(' + m[1]).matchAll(/(?:\(|\? |: )'([a-z_0-9]+)'/g)].map(q => 'vdvoem.' + q[1]))))];
  const net = kluchi.filter(k => tx(RAW.tekst, k) === k);
  ok(kl.length >= 30 && kluchi.length >= 100 && !net.length, 'в tekst нет строк для ключей: ' + net.join(', '));
  const ruF = t => t.split('\n').map(l => l.replace(/(^|[^:'"`])\/\/.*$/, '$1')).join('\n').match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g).filter(x => /[А-Яа-яЁё]/.test(x)).length, ru = src.split('\n').map(l => l.replace(/(^|[^:'"`])\/\/.*$/, '$1')).join('\n').match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g).filter(x => /[А-Яа-яЁё]/.test(x)).length, PREDEL = 30;
  const HR = { 'onlajn.js': 52, 'otlov.js': 20, 'druzya.js': 0, 'itog.js': 0, 'igrok.js': 0, 'kopiya.js': 0 }; for (const f in HR) ok(ruF(fl(f)) <= HR[f], `в ${f} русских строк ${ruF(fl(f))}, больше храповика ${HR[f]} (остались только служебные метки журнала): слова игрока клади в neon.json → tekst`);
  ok(ru <= PREDEL, `в main.js русских строк ${ru}, больше храповика ${PREDEL}: новые строки клади в neon.json → tekst`);
  ok(tx(RAW.tekst, 'pole.smyali', { n: 7 }) === 'Смяли! Уцелело 7' && tx(RAW.tekst, 'itog.za_min', { m: 1, s: 5, n: 3 }) === 'За 1 мин 5 с · захватов 3' && tx(RAW.tekst, 'net.takogo') === 'net.takogo', 'подстановка строк tekst не та');
  ok(!/'(?:ПОБЕДА!|Ядро погасло!|Твоя!|Отняли!|Родилась звезда!)'/.test(src + onl) && !/ВДВОЁМ|Позвать друга|Выдели всё/.test(onl + fl('otlov.js') + fl('druzya.js')), 'строки поля, итога, «Вдвоём» или отчёта снова в коде');
  console.log('ПАСПОРТ: тексты — строк поля ' + Object.keys(RAW.tekst.pole).length + ', итога ' + Object.keys(RAW.tekst.itog).length + ', «Вдвоём» ' + Object.keys(RAW.tekst.vdvoem).length + ', отчёта ' + Object.keys(RAW.tekst.otchet).length + ', лаборатории ' + Object.keys(RAW.tekst.lab).length + '; русских строк в main.js ' + ru + ' (храповик ' + PREDEL + ')'); }
/* 51а. Английский (en.json, yazyk.js): у каждой строки tekst с русскими буквами есть английская с теми же подстановками {n};
   в en.json нет кириллицы; имена блоков, уровней и стражей переведены все; нет английской строки — остаётся русская.
   Самопроверка: убранный ключ, русская буква и потерянная подстановка дают красное. */
{ const YZ = await import('./yazyk.js'), syr = readFileSync(new URL('./en.json', import.meta.url), 'utf8'), EN = JSON.parse(syr), UJ = JSON.parse(readFileSync(new URL('./urovni.json', import.meta.url))), ph = x => (x.match(/\{\w+\}/g) || []).sort().join();
  const dyry = (T, E, s) => { const bad = []; (function w(a, b, p) { for (const k in a) { if (k === '_') continue; const q = p ? p + '.' + k : k; if (typeof a[k] === 'string') { if (/[А-Яа-яЁё]/.test(a[k]) && !(b && typeof b[k] === 'string')) bad.push('нет ' + q); else if (b && typeof b[k] === 'string' && ph(a[k]) !== ph(b[k])) bad.push('подстановки ' + q); } else if (a[k] && typeof a[k] === 'object') w(a[k], b && b[k], q); } })(T, E, ''); if (/[А-Яа-яЁё]/.test(s)) bad.push('кириллица в en.json'); return bad; };
  const bad = dyry(RAW.tekst, EN.tekst, syr); ok(!bad.length, 'en.json: ' + bad.slice(0, 8).join(', '));
  const bez = JSON.parse(syr); delete bez.tekst.itog.pobeda; bez.tekst.karta.uzel = 'Node'; ok(dyry(RAW.tekst, bez.tekst, syr).sort().join() === 'нет itog.pobeda,подстановки karta.uzel' && dyry(RAW.tekst, EN.tekst, syr + 'ё').join() === 'кириллица в en.json', 'самопроверка: убранный ключ, потерянная подстановка или русская буква в en.json не ловятся');
  const ls = v => ({ getItem: () => v }); ok(YZ.yazyk(ls(null), 'ru-RU') === 'ru' && YZ.yazyk(ls(null), 'en-US') === 'en' && YZ.yazyk(ls(null), 'de-DE') === 'en' && YZ.yazyk(ls(null), undefined) === 'en' && YZ.yazyk(ls('"en"'), 'ru-RU') === 'en' && YZ.yazyk(ls('ru'), 'en-GB') === 'ru' && YZ.yazyk(ls('"xx"'), 'ru') === 'ru', 'язык: «ru…» — русский, остальным английский, выбор игрока neon_yazyk главнее');
  const Dn = YZ.nalozhit(JSON.parse(JSON.stringify(RAW)), { ...bez, tekst: { ...bez.tekst, karta: { igrat: 'Play' } } });
  ok(Dn.tekst.karta.igrat === 'Play' && Dn.tekst.itog.pobeda === RAW.tekst.itog.pobeda && Dn.tekst.karta.karta === RAW.tekst.karta.karta && Dn.tekst.znachki.zamok[0] === RAW.tekst.znachki.zamok[0], 'перевод не лёг или пропавшая английская строка не осталась русской');
  const De = YZ.nalozhit(JSON.parse(JSON.stringify(RAW)), EN), vid = JSON.stringify([De.tekst, De.kak_igrat, De.sektora.spisok.map(q => q.imya), De.soperniki.spisok.map(q => [q.imya, q.nrav]), De.uroki, De.put.lor, De.put.final, De.lestnica.zvaniya, De.opyty.filter(o => o.zakon).map(o => [o.imya, o.chto])], (k, v) => k === '_' ? undefined : v);
  ok(!/[А-Яа-яЁё]/.test(vid), 'после перевода в словах игрока осталась кириллица: ' + (vid.match(/[^"]*[А-Яа-яЁё][^"]*/) || [''])[0]);
  ok(De.sektora.spisok.length === RAW.sektora.spisok.length && De.sektora.spisok[0].e === RAW.sektora.spisok[0].e && De.pole === undefined === (RAW.pole === undefined) && JSON.stringify(De.merka) === JSON.stringify(RAW.merka) && De.versiya === RAW.versiya, 'перевод тронул числа игры');
  const Ue = YZ.nalozhitUrovni(JSON.parse(JSON.stringify(UJ)), EN.urovni), im = [...Ue.bloki.flatMap(b => [b.imya, ...b.urovni.map(u => u.imya)]), ...Ue.strazhi.map(s => s.imya)];
  ok(EN.urovni.bloki.length === UJ.bloki.length && EN.urovni.strazhi.length === UJ.strazhi.length && im.every(s => s && !/[А-Яа-яЁё]/.test(s)) && JSON.stringify(Ue.bloki[3].urovni[2].doma) === JSON.stringify(UJ.bloki[3].urovni[2].doma), 'имена блоков, уровней или стражей переведены не все: ' + im.filter(s => /[А-Яа-яЁё]/.test(s || 'ё')).slice(0, 3).join(', '));
  ok(Object.keys(RAW.yazyki).filter(k => k !== '_').join() === YZ.YAZYKI.join() && /data-m="yazyk"/.test(readFileSync(new URL('./main.js', import.meta.url), 'utf8')), 'в настройках игрока нет выбора языка');
  console.log(`ПАСПОРТ: английский — заказано все строки tekst; вышло строк ${(JSON.stringify(EN.tekst).match(/":"/g) || []).length}, пропусков ${bad.length}, имён уровней и стражей ${im.length}, языки ${YZ.YAZYKI.join('/')}`); }
/* 52. путь с развилками (галочка velk, karta2.js; Роман 04.12 23:44 «Сделай путь не линейным с развилками»): в секторах 2–5 после входа нить расходится
   на свою и дикую по 4 узла и сходится в боссе; на развилке до выбора твой бой на обоих узлах; дикая нить — свой закон, та же сила; спящая нить пройденного сектора открыта. */
{ const KV = await import('./karta2.js'), { primenit, galki } = await import('./opyty.js'), P = primenit(RAW, galki(RAW.opyty, {})), Sk = P.sektora, G = KV.graf(P.karta, Sk, 30), dik = G.uz.filter(u => u.dik);
  ok(P.karta.velk && !primenit(RAW, { ...galki(RAW.opyty, {}), velk: false }).karta.velk, 'галочка «Карта на весь экран» не выключается');
  ok(G.uz.length === 46 && dik.length === 16 && dik.every(u => u.st % 6 >= 2 && u.st % 6 <= 5 && u.st > 6), 'дикие нити не там: узлов ' + G.uz.length + ', диких ' + dik.length);
  const vhod = (a, b) => G.E.some(e => e[0] === a && e[1] === b); ok(vhod(7, 8) && vhod(7, 122) && vhod(125, 12) && vhod(11, 12) && !vhod(6, 122), 'развилка не расходится от входа и не сходится в боссе');
  ok(JSON.stringify(KV.tekushchie(Sk, 8, {})) === '[8,122]' && JSON.stringify(KV.tekushchie(Sk, 9, { 2: 'd' })) === '[123]' && JSON.stringify(KV.tekushchie(Sk, 9, {})) === '[9]' && JSON.stringify(KV.tekushchie(Sk, 3, {})) === '[3]', 'твой бой на развилке не тот');
  ok(KV.dikSt(Sk, 123) === 9 && KV.dikZakon(Sk, 123) === 'razgon' && Sk.spisok.slice(1).every(s => s.dikaya && s.dikaya.zakon !== s.zakon && RAW.opyty.some(o => o.zakon && o.k === s.dikaya.zakon)), 'у дикой нити не своя погода или другая сила');
  ok(!KV.otkryt(Sk, 123, 12) && KV.otkryt(Sk, 123, 13) && KV.otkryt(Sk, 9, 13), 'спящая нить пройденного сектора не открыта для звёзд');
  const svg = KV.kartaSvg2(P.karta, G, Sk.spisok.map(s => s.imya), { lit: [1, 2, 3, 4, 5, 6, 7], cur: [8, 122] }); ok((svg.match(/class="ku0[^"]*tut[^"]*vyb/g) || []).length === 2 && (svg.match(/data-n="/g) || []).length === 46 && !/dasharray/.test(svg), 'на карте развилка не зовёт выбрать или узлов не 46');
  const u = id => G.po(id); ok(KV.nevybrana(Sk, u(9), { 2: 'd' }, 9, 9) && !KV.nevybrana(Sk, u(123), { 2: 'd' }, 9, 9) && KV.nevybrana(Sk, u(123), {}, 9, 9) && !KV.nevybrana(Sk, u(123), {}, 8, 8) && !KV.nevybrana(Sk, u(9), { 2: 'd' }, 13, 13), 'невыбранная нить не гаснет или гаснет после босса');
  const mj = readFileSync(new URL('./main.js', import.meta.url), 'utf8'); ok(/e\.innerHTML = shtorka \? dom\(\) \+ `<button class="ten" data-m="dom"[^`]*<div class="shtorka">/.test(mj) && /const shtorka = [^;]*v === 'uzel'[^;]*v === 'vzk'/.test(mj), 'карточка узла не шторкой поверх карты');
  console.log(`ПАСПОРТ: путь с развилками — узлов ${G.uz.length} (диких ${dik.length}), нитей ${G.E.length}, звёзд ${G.uz.length * 3}; дикие законы ${Sk.spisok.slice(1).map(s => s.dikaya.zakon).join(', ')}`); }
/* 53. Неон 75: на узлах-уроках поле построено руками — планеты не налезают друг на друга телами (радиус как в main.js, с запасом 0,1 клетки).
   Самопроверка: нарочно сдвинутая планета обязана дать налезание. */
{ const { primenit, vybrat } = await import('./opyty.js'), L = await import('./lestnica.js');
  const pole = st => { const sk = L.sektor(RAW.sektora, st), Q = primenit(RAW, vybrat(RAW.opyty, {}, sk && sk.zakon || '')), s = L.sopernik(RAW.lestnica, RAW.soperniki.spisok, st); s.boss = L.boss(Q, st, RAW.soperniki.spisok.length);
    const ur = L.nastroit(Q, s); L.rostSektora(Q, sk); L.chervoUzla(Q, st); L.urokUzla(Q, st); L.celUzla(Q, Q.sektora, st); return [Q, novayaPartiya(Q, 3, ur)]; };
  const rad = (Q, d) => ((d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045) * (Q.popkorn && d.tip !== 'hq' ? Q.popkorn.razmer : 1);
  const nalez = (Q, S) => { const v = []; for (const a of S.doma) for (const b of S.doma) if (a.id < b.id && Math.hypot(a.x - b.x, a.y - b.y) < rad(Q, a) + rad(Q, b) + 0.1) v.push(`${a.tip}${a.n}(${a.x},${a.y})~${b.tip}${b.n}(${b.x},${b.y})`); return v; };
  const UZ = Object.keys(RAW.uroki.uzly).map(Number), plohie = UZ.map(st => { const [Q, S] = pole(st); const v = nalez(Q, S); return v.length ? `узел ${st}: ${v.join(', ')}` : ''; }).filter(Boolean);
  ok(!plohie.length, 'на уроке планеты налезают друг на друга: ' + plohie.join('; '));
  const [Q1, S1] = pole(13); S1.doma[3].x = S1.doma[2].x + 0.5; S1.doma[3].y = S1.doma[2].y; ok(nalez(Q1, S1).length > 0, 'самопроверка: нарочное налезание не поймано');
  console.log('ПАСПОРТ: уроки без налезания планет — узлов ' + UZ.length + ', налезает ' + plohie.length); }
/* 54. test_urok1_sopernik_spit (проверка по блокам 05.12): на узлах-уроках 1–3 с подстройкой (галочка natyag, обычной и умной) соперник
   делает первый ход не раньше son_s урока — на узле 1 новичок успевает прочитать строку, пока соперник спит. Раньше подстройка брала
   общий первый ход (5 с) и на 6-й секунде забирала планету у Ядра. Самопроверка: с общим первым ходом соперник обязан пойти раньше. */
if (existsSync(new URL('./natyag.js', import.meta.url))) { const NT = await import('./natyag.js'), NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url))), { primenit, vybrat } = await import('./opyty.js'), L = await import('./lestnica.js');
  const pervyj = (st, umno, lomat) => { const Q = primenit(RAW, vybrat(RAW.opyty, {}, '')), s = L.sopernik(RAW.lestnica, RAW.soperniki.spisok, st); const ur = L.nastroit(Q, s); L.urokUzla(Q, st);
    const S = novayaPartiya(Q, 5, ur), T = NT.nachalo(NJ, S, Q, NT.novoe(NJ, umno).s, umno); if (lomat) T.hodT = Q.bot.pervyj_hod_s;
    while (S.t < 40 && !S.voiny.some(w => w.vlad === 2)) { shag(S, Q, 1 / 30); NT.shag(NJ, T, S, Q, 1 / 30); S.sob.length = 0; } return [S.t, Q.urok.son_s]; };
  const vse = [1, 2, 3].flatMap(st => [false, true].map(u => [st, u, ...pervyj(st, u)])), rano = vse.filter(([, , t, son]) => t < son - 0.05);
  ok(!rano.length, 'на уроке соперник ходит раньше son_s: ' + rano.map(([st, u, t, son]) => `узел ${st}${u ? ' умная' : ''} ${t.toFixed(1)} с < ${son} с`).join(', '));
  ok(pervyj(2, false, true)[0] < RAW.uroki.uzly[2].son_s - 2, 'самопроверка: общий первый ход на уроке 2 не пойман');
  console.log('ПАСПОРТ: уроки с подстройкой — первый ход соперника ' + vse.map(([st, u, t, son]) => `узел ${st}${u ? ' умн.' : ''} ${t.toFixed(1)} с (son_s ${son})`).join(', ')); }
/* 55. test_celi_chestnye (проверка по блокам 05.12, блок 3). «Успей»: на узле без Попкорна (особый узел 10 Пояса, где по сектору
   «15 планет») цель не больше ничьих и чужих планет на поле; на Попкорне 15 остаётся. «Продержись»: третья звезда достижима
   (захвати zv_zahvatov планет), за бездействие трёх звёзд нет. Самопроверка: без cel.js «Успей» на узле 10 просит больше, чем есть на поле. */
{ const { primenit, vybrat } = await import('./opyty.js'), L = await import('./lestnica.js'), C = await import('./cel.js');
  const pole = (st, zakon, sd = 5) => { const Q = primenit(RAW, vybrat(RAW.opyty, {}, zakon)), s = L.sopernik(RAW.lestnica, RAW.soperniki.spisok, st); const ur = L.nastroit(Q, s); L.celUzla(Q, Q.sektora, st); const S = novayaPartiya(Q, sd, ur); return [Q, S]; };
  const est = S => S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').length;
  const [Q10, S10] = pole(10, 'syurpriz'), byl = Q10.cel && Q10.cel.n; C.celPolya(Q10, S10);
  ok(Q10.cel && Q10.cel.tip === 'uspej' && byl > est(S10) && Q10.cel.n <= est(S10), `«Успей» на узле 10 без Попкорна: просит ${Q10.cel && Q10.cel.n}, на поле ${est(S10)} (было ${byl})`);
  const [Qp, Sp] = pole(11, 'popkorn'); C.celPolya(Qp, Sp); ok(Qp.cel && Qp.cel.n === RAW.sektora.spisok[1].uspej.n, '«Успей» на Попкорне перестал просить ' + RAW.sektora.spisok[1].uspej.n + ': ' + (Qp.cel && Qp.cel.n));
  const st9 = 9, [Q9] = pole(st9, ''), zv = (zahv, pot) => C.zvezdyCeli(L.zvezdy(RAW.zvezdy, 2, Q9.cel.t_s, pot), Q9.cel, { zahvatov: zahv });
  ok(Q9.cel && Q9.cel.tip === 'derzhis' && zv(0, 0).n < 3 && zv(RAW.derzhis.zv_zahvatov, 0).n === 3 && zv(RAW.derzhis.zv_zahvatov, 1).n === 2 && zv(0, 0).tretya.k === 'itog.zv_zahvati', '«Продержись»: звёзды ' + [zv(0, 0).n, zv(RAW.derzhis.zv_zahvatov, 0).n].join('/') + ' (бездействие / захватил и выстоял)');
  ok(!!RAW.tekst.itog.zv_zahvati && C.zvezdyCeli({ n: 1, norma: 45, bystro: false, bez_poter: false }, null, {}).tretya.k === 'itog.zv_do', 'строка третьей звезды «Продержись» не в текстах или сломан обычный узел');
  ok(byl > est(S10), 'самопроверка: без cel.js узел 10 должен просить больше, чем планет на поле');
  console.log(`ПАСПОРТ: цели по полю — узел 10 «Успей» ${byl} → ${Q10.cel.n} (на поле ${est(S10)}), Попкорн узел 11: ${Qp.cel.n}; «Продержись» узел 9: бездействие ${zv(0, 0).n}★, захватил ${RAW.derzhis.zv_zahvatov} — ${zv(RAW.derzhis.zv_zahvatov, 0).n}★`); }
/* 56. test_urok1_temp_igroka (Роман 05.12 11:36: «Пусть просто ходит медленно. Чтобы время хода! Должно быть как то соответствовать игроку - чуть медленне !»).
   На уроке 1 соперник с подстройкой ходит чуть реже игрока: робот шлёт раз в 2 с — соперник примерно раз в 2·temp_k с, раз в 5 с — раз в 5·temp_k с.
   Самопроверка: без temp_k соперник ходит в своём темпе, и от игрока он не зависит. */
if (existsSync(new URL('./natyag.js', import.meta.url))) { const NT = await import('./natyag.js'), NJ = JSON.parse(readFileSync(new URL('./natyag.json', import.meta.url))), { primenit, vybrat } = await import('./opyty.js'), L = await import('./lestnica.js');
  const temp = (kazhd, bez) => { const Q = primenit(RAW, vybrat(RAW.opyty, {}, '')), s = L.sopernik(RAW.lestnica, RAW.soperniki.spisok, 1); const ur = L.nastroit(Q, s); L.urokUzla(Q, 1); if (bez) delete Q.urok.temp_k;
    const S = novayaPartiya(Q, 5, ur), T = NT.nachalo(NJ, S, Q, NT.novoe(NJ).s); let sled = 1, hody = [], bylo = T.hodT;
    while (S.t < 40 && !S.itog) { shag(S, Q, 1 / 30); NT.shag(NJ, T, S, Q, 1 / 30); if (T.hodT > bylo) hody.push(S.t); bylo = T.hodT; S.sob.length = 0; // ход соперника — заново заведённые часы подстройки
      if (S.t >= sled) { sled += kazhd; const m = S.doma.filter(d => d.vlad === 1).sort((a, q) => q.n - a.n)[0], c = S.doma.filter(d => d.vlad !== 1).sort((a, q) => a.n - q.n)[0]; if (m && c && m.n > 2) poslat(S, Q, m.id, c.id); else S.poslano++; } }
    const t = hody.filter(x => x > 12), sh = t.slice(1).map((x, i) => x - t[i]); return sh.length ? sh.reduce((a, b) => a + b, 0) / sh.length : 99; };
  const k = RAW.uroki.uzly[1].temp_k, b2 = temp(2), b5 = temp(5), s2 = temp(2, true), s5 = temp(5, true);
  ok(b2 > 2 * 0.95 && b2 < 2 * k * 1.6 && b5 > 5 * 0.95 && b5 < 5 * k * 1.6 && b5 > b2 * 1.6, `урок 1: соперник ходит не «чуть медленнее игрока» — игрок раз в 2 с: соперник раз в ${b2.toFixed(1)} с, раз в 5 с: ${b5.toFixed(1)} с`);
  ok(Math.abs(s5 - s2) < Math.abs(b5 - b2) * 0.5, `самопроверка: без temp_k темп соперника не должен идти за игроком (${s2.toFixed(1)} / ${s5.toFixed(1)} с)`);
  console.log(`ПАСПОРТ: урок 1, темп соперника — игрок раз в 2 с: соперник раз в ${b2.toFixed(1)} с; игрок раз в 5 с: ${b5.toFixed(1)} с (temp_k ${k}); без темпа ${s2.toFixed(1)} / ${s5.toFixed(1)} с`); }
// test_posylka: журнал уходит к нам сам (Роман 08.12: «Журнал ошибок то не для меня для тебя !»). В письме партии — события только этой партии,
// не больше sob_max, время от конца партии, уровень и итог; включено по умолчанию. Самопроверка: письмо из всего чёрного ящика ловится.
{ const { pismo } = await import('./posylka.js'), K = RAW.posylka, t = 1e6, L = [[t - 9000, 'партия', 'узел 3'], [t - 8000, 'ход', 'a'], [t - 5000, 'конец', 'победа'], [t - 4000, 'партия', 'узел 4'], [t - 3000, 'ОШИБКА', 'x'], [t, 'конец', 'поражение']];
  const p = pismo(K, { t, id: 'abc', v: 1, ur: '4.2', itog: 2, dlit: 30, kasaniy: 12, L, oshibok: 1, ua: '' }), dlinnoe = pismo(K, { t, L: Array.from({ length: K.sob_max * 2 }, (_, i) => [t - i, 'ход', '']).concat([[t, 'партия', '']]).reverse() });
  const nado = p => p.sob.length === 3 && p.sob[0][1] === 'партия' && p.sob[0][0] === -4000 && p.ur === '4.2' && p.itog === 2;
  ok(K && K.vkl && nado(p) && dlinnoe.sob.length <= K.sob_max, `письмо партии: событий ${p.sob.length} (нужно 3: с последней «партии»), первое ${JSON.stringify(p.sob[0])}, длинная партия ${dlinnoe.sob.length} ≤ ${K && K.sob_max}; включено ${K && K.vkl}`);
  ok(!nado({ ...p, sob: L.map(e => [e[0] - t, e[1], e[2]]) }), 'самопроверка: письмо из всего чёрного ящика (прошлые партии) должно ловиться');
  const { plavnost, uderzhanie } = await import('./posylka.js'), pl = plavnost([...Array(90).fill(16.7), ...Array(10).fill(60)]), pl0 = plavnost([]);
  ok(pl && pl.kadrov === 100 && pl.dolshe34 === 10 && pl.dolshe50 === 10 && pl.ser_ms === 16.7 && pl.p95_ms === 60 && pl0 === null, `плавность: 90 кадров по 16,7 мс и 10 по 60 мс — ${JSON.stringify(pl)}`);
  const ud = uderzhanie({ a: new Set([10, 11, 17]), b: new Set([10]), c: new Set([20]) }, 20);
  ok(ud.D1.igrokov === 2 && ud.D1.vernulos === 1 && ud.D7.igrokov === 2 && ud.D7.vernulos === 1, `удержание: a играл 10, 11, 17; b только 10; c начал сегодня — ${JSON.stringify(ud)}`);
  ok(JSON.stringify(uderzhanie({ a: new Set([10]), b: new Set([10]) }, 20).D1) !== JSON.stringify(ud.D1), 'самопроверка: без возвращений D1 другое');
  console.log(`ПАСПОРТ: журнал сам — заказано письмо одной партии; вышло событий ${p.sob.length}, уровень ${p.ur}, итог ${p.itog}; длинная партия обрезана до ${dlinnoe.sob.length}`); }
// test_tormoz_ne_ot_svorachivaniya: свёрнутая игра — не «тормоз» (журнал 09.12: «тормоз 6900 мс» сразу после «вернулся» при 60 к/с в бою).
// Самопроверка: долгий кадр без сворачивания обязан записаться.
{ const sl = {}, G = globalThis, bylo = { window: G.window, document: G.document, localStorage: G.localStorage, screen: G.screen }; let ms = 0;
  G.window = { addEventListener() {} }; G.document = { hidden: false, addEventListener: (k, f) => { sl[k] = f; } };
  G.localStorage = { getItem: () => null, setItem() {} }; G.screen = { width: 1, height: 1 }; const pn = performance.now; performance.now = () => ms; const ce = console.error;
  const { sozdatOtlov } = await import('./otlov.js'), O = sozdatOtlov(RAW.otlov, 0), torm = () => O.spisok().filter(e => e[1] === 'тормоз').length;
  O.kadr(); ms += 17; O.kadr(); G.document.hidden = true; sl.visibilitychange(); ms += 6900; G.document.hidden = false; sl.visibilitychange(); O.kadr(); ms += 17; O.kadr();
  const posle = torm(); ms += 600; O.kadr(); const sam = torm() - posle;
  performance.now = pn; console.error = ce; Object.assign(G, bylo);
  ok(posle === 0, `свернул на 6,9 с и вернулся — записано «тормозов» ${posle}, нужно 0`); ok(sam === 1, `самопроверка: кадр 600 мс без сворачивания — «тормозов» ${sam}, нужен 1`);
  console.log(`ПАСПОРТ: тормоз — свёрнуто 6900 мс: ${posle} записей; кадр 600 мс в игре: ${sam}`); }
// Искры соперника не быстрее искр игрока (Роман 13.12: «у него передвигаются быстрее снаряды»): причуда skorost выше потолка soperniki.skorost_do не действует
{ const { sopernik, nastroit } = await import('./lestnica.js'), { primenit, vybrat } = await import('./opyty.js'); let mx = 0, bez = 0;
  for (let st = 1; st <= D.soperniki.spisok.length + 20; st++) { const P = primenit(D, vybrat(D.opyty, {})); nastroit(P, sopernik(D.lestnica, D.soperniki.spisok, st)); mx = Math.max(mx, P.sop.skorost); const Q = primenit(D, vybrat(D.opyty, {})); delete Q.soperniki.skorost_do; nastroit(Q, sopernik(D.lestnica, D.soperniki.spisok, st)); bez = Math.max(bez, Q.sop.skorost); }
  ok(mx <= 1, `искры соперника быстрее искр игрока: скорость до ×${mx}, нужно не больше ×1`); ok(bez > 1, `самопроверка: без потолка скорость ×${bez}, нужно больше 1`);
  console.log(`ПАСПОРТ: скорость искр соперника — ступени 1–${D.soperniki.spisok.length + 20}: самая большая ×${mx}; без потолка ×${bez}`); }
process.exit(ploho ? 1 : 0);
