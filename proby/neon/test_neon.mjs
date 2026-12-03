// Проверка правил «Башен» без экрана: node proby/neon/test_bashni.mjs
import { readFileSync, existsSync } from 'node:fs';
import { novayaPartiya, shag, poslat, botHod } from './sim.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), D = JSON.parse(JSON.stringify(RAW)); for (const o of D.opyty) if (o.zakon) delete D[o.k]; delete D.rozhd; // законы стола и рождение звёзд — только в своих разделах тестов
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
  ok(zvanie(L, 1) === 'Искра' && zvanie(L, 6) === 'Стая' && zvanie(L, 99) === 'Буря', 'звания не те'); const b = sopernik(L, SP, 37); ok(b.imya && b.ur === 99 && Object.keys(b.p).length && sopernik(L, SP, 37).imya === b.imya, 'бесконечная башня не собрана');
  const igra = st => { const P = primenit(D, vybrat(D.opyty, {})), sp = sopernik(L, SP, st), ur = nastroit(P, sp); return { P, S: novayaPartiya(P, 11, ur), sp }; };
  { const { P, S } = igra(7); let hod = 0; for (let i = 0; i < 14 * 30; i++) { shag(S, P, 1 / 30); if (S.voiny.some(w => w.vlad === 2)) hod++; S.sob.length = 0; } ok(hod === 0, 'Диван сходил раньше 14 с'); for (let i = 0; i < 12 * 30; i++) shag(S, P, 1 / 30); ok(S.sob.some(e => e.vlad === 2), 'Диван так и не встал'); }
  { const { S } = igra(11); ok(S.doma[1].n === D.doma.hq.start + 10 && S.doma[0].n === D.doma.hq.start, 'Жадюга без запаса'); }
  { const { S } = igra(18); ok(S.doma.some(d => d.tip === 'katushka' && d.vlad === 2), 'Барон без Пушки'); }
  { const { P, S } = igra(15), B = primenit(D, vybrat(D.opyty, {})), S0 = novayaPartiya(B, 11, 5); S.botT = S0.botT = 1e9; for (let i = 0; i < 150; i++) { shag(S, P, 1 / 30); shag(S0, B, 1 / 30); } ok(S.doma[1].n - 15 > (S0.doma[1].n - 15) * 1.6, 'Трон Котлеты не растёт быстрее'); }
  ok(!primenit(D, vybrat(D.opyty, { lestnica: 'vykl' })).lestnica, 'галочка не выключает лестницу');
  let pob = [0, 0, 0]; for (const [k, st] of [[0, 1], [1, 15], [2, 30]]) for (let sd = 1; sd <= 20; sd++) { const P = primenit(D, vybrat(D.opyty, {})), ur = nastroit(P, sopernik(L, SP, st)), S = novayaPartiya(P, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 2.5; botHod(S, P, 1, 0.1); } } if (S.itog === 1) pob[k]++; }
  console.log(`ПАСПОРТ: лестница, ступеней ${SP.length}; игрок с ходом раз в 2,5 с побеждает на ступени 1: ${pob[0]}/20, на 15: ${pob[1]}/20, на 30: ${pob[2]}/20`); ok(pob[0] >= 15 && pob[2] <= pob[0] && pob[2] >= 1, 'лестница не растёт по сложности или вершина непроходима: ' + pob); }
// 6. сшибка на дороге: 20 на 12 — прошли 16 ± 1; 10 на 10 — никто; без галочки воины проходят насквозь
{ const { primenit, vybrat } = await import('./opyty.js'); const boj = (a, b, opyty = {}) => { const P = primenit(D, vybrat(D.opyty, { rezh: 'vykl', cep: 'vykl', kombo: 'vykl', ...opyty })), S = novayaPartiya(P, 7, 0); S.botT = 1e9; S.doma = S.doma.slice(0, 2); S.doma[0].n = a * 2; S.doma[1].n = b * 2; P.doma.hq.potolok = 999; P.doma.hq.rost = 0;
    poslat(S, P, 0, 1); poslat(S, P, 1, 0); let ev = null; for (let i = 0; i < 12 * 30; i++) { shag(S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'sshibka') ev = e; S.sob.length = 0; } return { ev, S }; };
  const r1 = boj(20, 12), r2 = boj(10, 10), r3 = boj(10, 10, { sshibka: 'vykl' });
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
{ const { primenit, vybrat } = await import('./opyty.js'), { nastroit, sopernik, posle, boss } = await import('./lestnica.js'), SP = D.soperniki.spisok, P = primenit(D, vybrat(D.opyty, {})), B = primenit(D, vybrat(D.opyty, { put: 'vykl', myagkoe: 'vykl' }));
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
// 14. своя аномалия: системы 1–4 без закона, с 5-й у каждой свой (без Разгона и Обмена, без двух одинаковых подряд); 👎 и снятая галочка — не приносит; ком и кипяток только у хозяина
{ const { primenit, vybrat, galki } = await import('./opyty.js'), { nastroit, sopernik, stol, hozyain } = await import('./lestnica.js'), { vesVoina } = await import('./sim.js'), SP = RAW.soperniki.spisok, g = galki(RAW.opyty, {}), z = n => stol(RAW, g, {}, sopernik(RAW.lestnica, SP, n));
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
{ const { galki } = await import('./opyty.js'), g = galki(RAW.opyty, {}); ok(['myag_sop', 'myag_tron', 'myag_lest', 'seriya_moya', 'cep', 'svita', 'slava', 'takt', 'kombo', 'golos'].every(k => g[k] === false) && g.sshibka && g.stol && RAW.chistka >= 11, 'новинка с пальцем вниз включена сама'); }
// 17. вселенная растёт: сшибки греют её, набралось iskr — рядом рождается ничья планета; не в тесноте, не чаще pauza_s, не больше max; без сшибки и без галочки не рождает
{ const { primenit, vybrat } = await import('./opyty.js'), { nastroit, sopernik } = await import('./lestnica.js'), { rodit } = await import('./sim.js'), Q = () => primenit(RAW, vybrat(RAW.opyty, {})), P = Q(), R = P.rozhd;
  ok(R && !primenit(RAW, vybrat(RAW.opyty, { rozhd: 'vykl' })).rozhd && !primenit(RAW, vybrat(RAW.opyty, { sshibka: 'vykl' })).rozhd, 'галочка рождения или связь со сшибкой не работает');
  { const S = novayaPartiya(P, 3, 0), n0 = S.doma.length; ok(rodit(S, P, 0.3, 0.2, R.iskr - 1) === null && S.doma.length === n0, 'звезда родилась раньше срока'); const d = rodit(S, P, 0.3, 0.2, 1);
    ok(d && d.vlad === 0 && S.doma.length === n0 + 1 && d.id === n0 && S.doma.every(q => q === d || Math.hypot(q.x - d.x, q.y - d.y) >= R.mezhdu - 1e-9) && Math.abs(d.x) <= P.pole.shir / 2 - R.kraj && S.sob.some(e => e.tip === 'rozhd' && e.dom === d.id && e.ot), 'звезда не родилась, не ничья или в тесноте: ' + JSON.stringify(d));
    ok(rodit(S, P, 0.3, 0.2, 99) === null, 'вторая звезда родилась без паузы'); S.t += R.pauza_s; const d2 = rodit(S, P, S.doma[0].x, S.doma[0].y, 99); ok(d2 && Math.hypot(d2.x - S.doma[0].x, d2.y - S.doma[0].y) >= R.mezhdu - 1e-9, 'звезда у Гнезда не отлетела на свободное место');
    for (let i = 0; i < 9; i++) { S.t += R.pauza_s; rodit(S, P, 0, 0, 99); } ok(S.rozhdeno === R.max, 'звёзд за партию больше max: ' + S.rozhdeno); }
  let rod = 0, bez = 0, mx = 0, T = []; const N = 40; for (let sd = 1; sd <= N; sd++) { const B = Q(), ur = nastroit(B, sopernik(B.lestnica, RAW.soperniki.spisok, 1 + sd % 12)), S = novayaPartiya(B, sd, ur); let t = 2; while (!S.itog && S.t < 600) { shag(S, B, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 2.5; botHod(S, B, 1, 0.15); } } rod += S.rozhdeno || 0; if (!S.rozhdeno) bez++; mx = Math.max(mx, S.doma.length); T.push(S.t); }
  T.sort((a, b) => a - b); console.log(`ПАСПОРТ: звезда из сшибки, 40 партий робота: рождений на партию ${(rod / N).toFixed(2)}, партий без рождения ${bez}, планет на поле не больше ${mx}, партия ${Math.round(T[0])}–${Math.round(T[N - 1])} с, середина ${Math.round(T[N / 2])} с`);
  ok(rod / N >= 0.8 && bez <= N / 3 && mx <= R.planet_max && T[N - 1] < 600 && T[N / 2] > 20 && T[N / 2] < 120, 'звёзды рождаются слишком редко, поле переполнено или партии не той длины'); }
process.exit(ploho ? 1 : 0);
