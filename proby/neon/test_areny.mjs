// Сторож арен игры вдвоём (areny.js, neon.json → areny, правило «Нить» в sim.js; design/neon_vdvoem/areny_po_ariz.md).
// Без адреса — счёт без экрана: поля честные и по цене, порядок серии, правило «Нить» не течёт в обычную игру, партия арены переживает откат (всё состояние — в поле),
// замер роботами держит пороги areny.porog. С адресом /neon/ — два окна: хозяин с ?areny=1 зовёт друга, у обоих одна арена, нить и ветер у друга повёрнуты, поле совпадает такт в такт, реванш — другая арена.
// Самопроверки: кривое поле ловится; обычный «Вдвоём» порог руки не проходит; щит без правила не работает.
// Запуск: node proby/neon/test_areny.mjs [адрес /neon/]; PARTIJ — партий на пару в замере (по умолчанию 50).
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, mnozhShchit, nitVkl } from './sim.js';
import { primenit, galki, vybrat as vybratGalki } from './opyty.js';
import { poryadok, vybrat, najti, sobrat, chestno, rovnoe } from './areny.js';
import { konfig, zamer } from './progon_areny.mjs';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), A = D.areny, plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const adres = process.argv[2];
if (!adres) {
  // 1. данные арен
  const zakony = new Set(D.opyty.filter(o => o.zakon).map(o => o.k)), kl = A.spisok.map(a => a.k);
  nado(new Set(kl).size === kl.length && kl.length >= 8, `арен ${kl.length}, ключи разные`);
  const nech = A.spisok.flatMap(a => chestno(a, A, D.pole.hq_y).map(n => a.k + ': ' + n)); nado(!nech.length, `каждое поле честное: планета с зеркалом или в середине, хозяев на старте нет, круги не наезжают (не ближе ${A.mezhdu})` + (nech.length ? ': ' + nech.join('; ') : ''));
  nado(chestno({ doma: [[1, -2, 'korzina', 5, false, 0]] }).length === 1 && chestno({ doma: [[1, -2, 'korzina', 5, true, 2]] }).length === 1 && chestno({ doma: [[0.5, -0.5, 'korzina', 5, true, 0]] }, A, D.pole.hq_y).length === 1, 'самопроверка: планета без зеркала, планета с хозяином и наехавшие круги ловятся');
  const C = A.cena, cena = A.spisok.flatMap(a => (a.doma || []).filter(d => d[1] < C.dom_y ? d[3] < C.dom[0] || d[3] > C.dom[1] : d[3] < C.spor).map(d => `${a.k} ${d[0]},${d[1]}: ${d[3]}`));
  nado(!cena.length, `цена планет: домашние ${C.dom[0]}–${C.dom[1]} искр, спорные от ${C.spor}` + (cena.length ? ': ' + cena.join('; ') : ''));
  nado(A.spisok.every(a => !a.zakon || zakony.has(a.zakon)) && A.spisok.every(a => (a.doma || []).every(d => D.doma[d[2]])), 'законы и виды планет арен есть в игре');
  { const v = A.spisok.filter(a => a.zakon === 'veter'); nado(v.length >= 2 && v.every(rovnoe) && !rovnoe(najti(A, 'dve_dorogi')), `«Ветер» стоит только на полях с равными половинами (${v.map(a => a.k).join(', ')}): ветер не помогает одной стороне; самопроверка: поле «Две дороги» равным не считается`); }
  nado(!D.opyty.find(o => o.k === 'areny' && !o.vykl) && !D.opyty.find(o => o.k === 'nit' && !o.vykl), 'галочки «Вдвоём: арены» и «Нить» выключены по умолчанию: обычная игра не меняется');
  // 2. порядок серии
  const p = poryadok(kl.length, 12345), ser = kl.map((_, r) => vybrat(A, 12345, r).k);
  nado(p.slice().sort((a, b) => a - b).every((v, i) => v === i) && new Set(ser).size === kl.length && vybrat(A, 12345, kl.length).k === ser[0] && JSON.stringify(poryadok(kl.length, 12345)) === JSON.stringify(p), `серия: ${kl.length} партий — ${kl.length} разных арен, порядок от числа серии один и тот же у обоих`);
  nado([1, 2, 3, 4, 5, 6].some(s => vybrat(A, s, 0).k !== vybrat(A, 1, 0).k), 'у разных серий первая арена разная');
  // 3. «Нить» не течёт в обычную игру
  const obych = primenit(D, vybratGalki(D.opyty, {})), vdvoem = primenit(D, Object.fromEntries(D.onlajn.vkl.map(k => [k, true])));
  nado(!obych.nit && !vdvoem.nit && !nitVkl(D) && obych.doma.hq.bronya === D.doma.hq.bronya, 'без галочки правила «Нить» нет: ни в походе, ни в обычном «Вдвоём», ни в сырых числах');
  const ar0 = sobrat(A, najti(A, 'stena'), D.onlajn.vkl), Pa = konfig(najti(A, 'stena'));
  nado(ar0.vkl.nit && ar0.vkl.veter && ar0.pole.doma.length && nitVkl(Pa) && Pa.veter && !Pa.kom && Pa.doma.hq.bronya === 2.5 && A.vid.every(k => ar0.vkl[k]), 'арена включает своё: поле, закон, «Нить» (броня Ядра 2,5), вид как в походе');
  const pl = { x: 0, y: 0, vlad: 1, tip: 'korzina', lx: 0, ly: 1 };
  nado(mnozhShchit(Pa, pl, 0, 3) === 1 / D.nit.shchit && mnozhShchit(Pa, pl, 0, -3) === 1 && mnozhShchit(Pa, { ...pl, tip: 'hq' }, 0, 3) === 1 && mnozhShchit(vdvoem, pl, 0, 3) === 1, `щит нити: удар со стороны нити слабее в ${D.nit.shchit} раза, со спины — полный, у Ядра щита нет; самопроверка: без правила щита нет`);
  // 4. партия арены переживает откат: копия поля на середине, тот же ход дальше — то же поле
  const gsch = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return S; }; // как в onlajn.js: генератор живёт в поле
  const klon = S => { const { r, sob, ...o } = S; const k = structuredClone(o); k.sob = []; return gsch(k); }, otp = S => S.doma.map(d => d.vlad + ':' + d.n.toFixed(3) + ':' + (d.nit ?? '-')).join(' ') + ' | ' + S.voiny.length;
  const hod = (S, P, t) => { const kto = t % 2 + 1, moi = S.doma.filter(d => d.vlad === kto && d.n >= 2), ch = S.doma.filter(d => d.vlad !== kto); if (moi.length && ch.length) poslat(S, P, moi[t % moi.length].id, ch[(t * 7) % ch.length].id); };
  let otkat = [];
  for (const a of A.spisok) { const P = konfig(a), S = gsch(novayaPartiya(P, 777)); S.rs = 777; S.botT = 1e12; let K = null;
    for (let t = 1; t <= 900; t++) { if (t % 20 === 0) hod(S, P, t / 20); shag(S, P, 1 / 30); S.sob.length = 0; if (t === 450) K = klon(S); }
    for (let t = 451; t <= 900; t++) { if (t % 20 === 0) hod(K, P, t / 20); shag(K, P, 1 / 30); K.sob.length = 0; }
    if (otp(S) !== otp(K)) otkat.push(a.k); }
  nado(!otkat.length, 'откат: копия поля на 15-й секунде и те же ходы дают то же поле на 30-й (нить, щит и закон живут в поле)' + (otkat.length ? ': разошлись ' + otkat.join(', ') : ''));
  // 5. замер роботами
  const n = +(process.env.PARTIJ || 50), G = A.porog, z = A.spisok.map(a => ({ k: a.k, ...zamer(konfig(a), n) })), sr = m => z.reduce((s, q) => s + q[m], 0) / z.length, pc = x => Math.round(x * 100) + ' %';
  console.log(`ПАСПОРТ: замер арен — заказано ${n} партий на пару на ${A.spisok.length} аренах; вышло ${z.length} арен, средняя длина ${sr('dlina').toFixed(0)} с`);
  nado(sr('ruka') <= G.ruka, `быстрая рука побеждает в ${pc(sr('ruka'))} (порог не больше ${pc(G.ruka)})`);
  nado(sr('um') >= G.um, `думающий медленный побеждает торопливого быстрого в ${pc(sr('um'))} (порог не меньше ${pc(G.um)})`);
  nado(sr('znanie') >= G.znanie, `знающий правило арены побеждает в ${pc(sr('znanie'))} (порог не меньше ${pc(G.znanie)})`);
  nado(sr('smen') >= G.smen, `смен лидера за партию ${sr('smen').toFixed(2)} (порог не меньше ${G.smen})`);
  const kr = z.filter(q => q.dlina < G.dlina_s[0] || q.dlina > G.dlina_s[1] || q.nichya > G.nichya).map(q => `${q.k}: ${q.dlina.toFixed(0)} с, ничьих ${pc(q.nichya)}`);
  nado(!kr.length, `на каждой арене партия ${G.dlina_s[0]}–${G.dlina_s[1]} с, ничьих не больше ${pc(G.nichya)}` + (kr.length ? ': ' + kr.join('; ') : ''));
  nado(sr('storona') >= G.storona[0] && sr('storona') <= G.storona[1], `стороны равны: нижний при равных роботах побеждает в ${pc(sr('storona'))} (порог ${pc(G.storona[0])}–${pc(G.storona[1])})`);
  const seichas = zamer(konfig(null), n * 3, ['ruka']); nado(seichas.ruka > G.ruka, `самопроверка: обычный «Вдвоём» порог руки не проходит — быстрая рука ${pc(seichas.ruka)}`);
} else {
  const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), U = adres + '?svyaz=vkladki&test=1';
  const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
  const ctx = await b.newContext(), Ah = await ctx.newPage(), Bg = await ctx.newPage(), osh = []; await Ah.setViewportSize({ width: 390, height: 844 }); await Bg.setViewportSize({ width: 390, height: 844 });
  for (const [im, p] of [['хозяин', Ah], ['друг', Bg]]) p.on('pageerror', e => osh.push(im + ': ' + e.message));
  const sost = (p, f, a) => p.evaluate(f, a), oba = f => Promise.all([Ah, Bg].map(p => sost(p, f)));
  await Ah.goto(U + '&profil=a&areny=1'); await Ah.waitForSelector('button[data-m="drug"]', { timeout: 20000 }); await Ah.click('button[data-m="drug"]'); await Ah.click('button[data-m="d_pozvat"]');
  await Ah.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await sost(Ah, () => window.__onlajn.sost().kod);
  await Bg.goto(U + '&profil=b&drug=' + kod); // у друга галочки нет: арену задаёт хозяин
  const idet = () => Promise.all([Ah, Bg].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 15 && window.__neon && window.__neon.P, null, { timeout: 30000 })));
  await idet();
  const chto = () => oba(() => { const N = window.__neon, K = window.__onlajn.sost().K; return { nit: !!(N.P.nit && N.P.nit.vkl), zakon: N.zakon ? N.zakon.k : '', bronya: N.P.doma.hq.bronya, pole: K.doma.map(d => [d.x, d.y, d.tip].join(',')).join(';'), set: !!N.P.set, neyron: !!N.P.neyron }; });
  const c1 = await chto(), ar1 = A.spisok.find(a => (a.zakon || '') === c1[0].zakon && c1[0].pole.split(';').length === 2 + a.doma.reduce((s, d) => s + (d[4] ? 2 : 1), 0));
  console.log(`ПАСПОРТ: арены вдвоём — заказана партия на арене у хозяина с ?areny=1; вышло: закон «${c1[0].zakon || 'нет'}», планет ${c1[0].pole.split(';').length}, арена ${ar1 ? ar1.k : 'не найдена'}`);
  nado(!!ar1 && JSON.stringify(c1[0]) === JSON.stringify(c1[1]) && c1[0].nit && c1[0].bronya === 2.5 && c1[0].set && c1[0].neyron, 'у хозяина и у друга одна арена: то же поле, тот же закон, правило «Нить», вид как в походе');
  // ход каждого: нить появилась, у друга она смотрит в другую сторону
  const hod = p => sost(p, () => { const o = window.__onlajn, V = o.sost().V, iz = V.doma.find(d => d.tip === 'hq' && d.vlad === 1), v = V.doma.filter(d => d.vlad === 0).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y))[0]; return o.ON.poslat(V, window.__neon.P, iz.id, v.id); });
  const posl = [await hod(Ah), await hod(Bg)]; await Promise.all([Ah, Bg].map(p => p.waitForFunction(() => window.__onlajn.sost().V.doma.filter(d => d.nit != null).length === 2, null, { timeout: 4000 }).catch(() => 0))); /* ход друга идёт по связи: ждём его, а не срок на глаз */
  const niti = await oba(() => { const s = window.__onlajn.sost(); return { V: s.V.doma.filter(d => d.nit != null).map(d => [d.id, d.nit, +d.ly.toFixed(2)]) }; });
  nado(posl.every(k => k > 0) && niti[0].V.length === 2 && niti[1].V.length === 2 && niti[0].V.every((q, i) => q[2] === -niti[1].V[i][2] && q[2] !== 0), `после жеста каждого у обоих две нити; у друга нить повёрнута вместе с полем: ${JSON.stringify(niti.map(q => q.V))}`);
  await Ah.waitForTimeout(2500);
  const sled = await oba(() => window.__onlajn.sost().sled); let vse = 0, raz = 0; for (const k in sled[0]) if (sled[1][k]) { vse++; if (sled[0][k] !== sled[1][k]) raz++; }
  nado(vse > 30 && raz === 0, `поле у обоих одно такт в такт: совпало ${vse - raz} из ${vse}`);
  await Ah.screenshot({ path: 'out/areny_hozyain.png' }).catch(() => {}); await Bg.screenshot({ path: 'out/areny_drug.png' }).catch(() => {});
  // конец партии и реванш: арена другая
  const bot = (p, ms) => sost(p, ms => { window.__bot = setInterval(() => { const o = window.__onlajn, s = o.sost(); if (!s.igra) return; const V = s.V, moi = V.doma.filter(d => d.vlad === 1 && d.n >= 4).sort((a, b) => b.n - a.n), hq = V.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!moi.length || !hq) return; const iz = moi[0], nich = V.doma.filter(d => d.vlad !== 1 && d !== hq && d.n < iz.n / 2 - 1).sort((a, b) => a.n - b.n)[0]; o.ON.poslat(V, window.__neon.P, iz.id, (nich || hq).id); }, ms); }, ms);
  await bot(Ah, 350); await bot(Bg, 2500); const t0 = Date.now(); let kon = null;
  while (Date.now() - t0 < 240000) { await Ah.waitForTimeout(1000); const q = await oba(() => document.querySelector('#konec').classList.contains('on')); if (q[0] && q[1]) { kon = q; break; } }
  nado(!!kon, `партия на арене дошла до конца у обоих за ${Math.round((Date.now() - t0) / 1000)} с`);
  await oba(() => clearInterval(window.__bot)); await Bg.click('#esche', { force: true }); await Ah.waitForTimeout(600); await Ah.click('#esche', { force: true }); await idet().catch(() => {});
  await Ah.waitForFunction(() => window.__onlajn.sost().tik < 400 && window.__onlajn.sost().igra, null, { timeout: 20000 }).catch(() => {});
  const c2 = await chto(); nado(JSON.stringify(c2[0]) === JSON.stringify(c2[1]) && c2[0].pole !== c1[0].pole && c2[0].nit, `реванш идёт на другой арене, у обоих она одна: закон «${c2[0].zakon || 'нет'}», планет ${c2[0].pole.split(';').length}`);
  nado(!osh.length, 'ошибок скрипта нет' + (osh.length ? ': ' + osh.join(' | ') : ''));
  // обычный «Вдвоём» не изменился: без галочки арены нет
  { const c = await b.newContext(), H = await c.newPage(), G = await c.newPage(); await H.goto(U + '&profil=oh'); await H.waitForSelector('button[data-m="drug"]', { timeout: 20000 }); await H.click('button[data-m="drug"]'); await H.click('button[data-m="d_pozvat"]'); await H.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 });
    await G.goto(U + '&profil=og&drug=' + await sost(H, () => window.__onlajn.sost().kod)); await Promise.all([H, G].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 15, null, { timeout: 30000 })));
    const q = await Promise.all([H, G].map(p => sost(p, () => ({ nit: !!window.__neon.P.nit, zakon: window.__neon.zakon ? window.__neon.zakon.k : '', ur: !!window.__neon.P.ur, bronya: window.__neon.P.doma.hq.bronya })))); nado(q.every(x => !x.nit && !x.zakon && !x.ur && x.bronya === D.doma.hq.bronya), 'обычный «Вдвоём» без галочки прежний: поле по случаю, без закона и без «Нити»: ' + JSON.stringify(q[0])); await c.close(); }
  // арена с ветром по ключу в адресе: у друга ветер дует в обратную сторону (его поле повёрнуто)
  { const c = await b.newContext(), H = await c.newPage(), G = await c.newPage(); for (const p of [H, G]) await p.setViewportSize({ width: 390, height: 844 }); await H.goto(U + '&profil=vh&areny=stena'); await H.waitForSelector('button[data-m="drug"]', { timeout: 20000 }); await H.click('button[data-m="drug"]'); await H.click('button[data-m="d_pozvat"]'); await H.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 });
    await G.goto(U + '&profil=vg&drug=' + await sost(H, () => window.__onlajn.sost().kod)); await Promise.all([H, G].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 60, null, { timeout: 30000 })));
    const q = await Promise.all([H, G].map(p => sost(p, () => { const s = window.__onlajn.sost(); return { zakon: window.__neon.zakon ? window.__neon.zakon.k : '', K: s.Ks.veter || 0, V: s.V.veter || 0, planet: s.K.doma.length }; })));
    nado(q.every(x => x.zakon === 'veter' && x.planet === 14 && x.K !== 0) && q[0].V === q[0].K && q[1].V === -q[1].K, `?areny=stena: арена «Стена» с ветром у обоих; у друга ветер на экране дует в обратную сторону: ${JSON.stringify(q)}`);
    for (const p of [H, G]) await sost(p, () => { const o = window.__onlajn, V = o.sost().V, iz = V.doma.find(d => d.tip === 'hq' && d.vlad === 1), v = V.doma.filter(d => d.vlad === 0).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y))[0]; o.ON.poslat(V, window.__neon.P, iz.id, v.id); });
    await H.waitForTimeout(2200); await H.screenshot({ path: 'out/areny_stena_hozyain.png' }).catch(() => {}); await G.screenshot({ path: 'out/areny_stena_drug.png' }).catch(() => {}); await c.close(); }
  await b.close();
}
console.log(plokho.length ? `ИТОГ арен: ПРОВАЛ (${plokho.length})` : 'ИТОГ арен: всё зелёное'); process.exit(plokho.length ? 1 : 0);
